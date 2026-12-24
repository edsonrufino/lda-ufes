/**
 * Confere src/styles/temas.css sempre que o site é gerado ("npm run build" ou "npm run dev").
 * É o arquivo que se edita à mão para mudar a identidade do livro, então o erro precisa aparecer na hora:
 * chave ou ponto e vírgula esquecidos, cor que falta em um tema e contraste abaixo do mínimo.
 * Com LDA_ESTRITO=1 (testes no GitHub) os avisos viram erros e o site não é gerado.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ARQUIVO = "src/styles/temas.css";
const TEMAS = [
  ["claro", /:root\s*\{([^{}]*)\}/],
  ["escuro", /html\[data-cores="escuro"\]\s*\{([^{}]*)\}/],
  ["contraste", /html\[data-cores="contraste"\]\s*\{([^{}]*)\}/],
];
// [mínimo, letra ou marca, fundos em que ela aparece]
const TEXTO = 7; // WCAG 1.4.6 (AAA), decisão D15
const MARCA = 3; // WCAG 1.4.11
const PARES = [
  [TEXTO, "tinta", ["fundo", "superficie", "nota", "atividade", "realce-frase"]],
  [TEXTO, "tinta-suave", ["fundo", "superficie", "nota", "atividade"]],
  [TEXTO, "primaria", ["fundo", "superficie", "nota", "atividade", "ponteiro"]],
  [TEXTO, "secundaria", ["fundo"]],
  [TEXTO, "sobre-primaria", ["primaria"]],
  [TEXTO, "tinta-realce", ["realce-palavra", "realce-busca-atual"]],
  [TEXTO, "tinta-busca", ["realce-busca"]],
  [MARCA, "borda", ["fundo", "superficie"]],
  [MARCA, "foco", ["fundo", "superficie", "nota", "atividade"]],
  [MARCA, "atencao", ["nota"]],
  [MARCA, "sucesso", ["nota"]],
  [MARCA, "secundaria", ["atividade"]],
];

function luminancia(cor) {
  const h = cor.slice(1);
  const seis = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(seis.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contraste(a, b) {
  const [x, y] = [luminancia(a), luminancia(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Devolve a lista de problemas encontrados no texto de temas.css. */
export function conferirTemas(css) {
  const problemas = [];
  if ((css.match(/\/\*/g) ?? []).length !== (css.match(/\*\//g) ?? []).length) problemas.push("Há um comentário sem fim: falta */ em algum lugar.");
  const limpo = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (limpo.split("{").length !== limpo.split("}").length) problemas.push("Falta abrir ou fechar uma chave: o número de { e de } é diferente.");

  const listas = {};
  for (const [tema, padrao] of TEMAS) {
    const bloco = limpo.match(padrao)?.[1];
    if (bloco === undefined) {
      problemas.push(`Não encontrei as cores do tema "${tema}". Confira se o começo do bloco não foi apagado.`);
      continue;
    }
    listas[tema] = {};
    for (const linha of bloco.split(";").map((l) => l.trim()).filter(Boolean)) {
      const par = linha.match(/^(--[\w-]+|color-scheme)\s*:\s*([\s\S]+)$/);
      if (!par || /--[\w-]+\s*:/.test(par[2])) problemas.push(`Tema "${tema}": não entendi "${linha.split("\n")[0]}". Cada linha é --nome: valor; (com ponto e vírgula no fim).`);
      else listas[tema][par[1].slice(2)] = par[2].trim();
    }
  }
  if (problemas.length) return problemas; // sem isso, os avisos seguintes confundiriam

  const claro = listas.claro;
  const ehCor = (v) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v ?? "");
  const coloridos = Object.keys(claro).filter((n) => ehCor(claro[n]));
  for (const tema of ["escuro", "contraste"]) {
    for (const n of coloridos) if (!(n in listas[tema])) problemas.push(`Tema "${tema}": falta a cor --${n}. Sem ela, o tema usaria a cor do tema claro.`);
    for (const n of Object.keys(listas[tema])) if (!(n in claro)) problemas.push(`Tema "${tema}": --${n} não existe no tema claro. Confira se o nome está certo.`);
  }
  for (const [tema] of TEMAS) {
    const lista = { ...claro, ...listas[tema] };
    const cor = (n) => {
      let v = lista[n];
      for (let i = 0; i < 5 && /^var\(--[\w-]+\)$/.test(v ?? ""); i++) v = lista[v.slice(6, -1)];
      return v;
    };
    const citadas = new Set(PARES.flatMap(([, a, fundos]) => [a, ...fundos]));
    for (const n of citadas) {
      if (cor(n) === undefined) problemas.push(`Tema "${tema}": falta a cor --${n}.`);
      else if (!ehCor(cor(n))) problemas.push(`Tema "${tema}": --${n}: ${cor(n)} não é uma cor no formato #rrggbb.`);
    }
    for (const [minimo, a, fundos] of PARES) {
      for (const f of fundos) {
        if (!ehCor(cor(a)) || !ehCor(cor(f))) continue;
        const c = contraste(cor(a), cor(f));
        if (c < minimo) problemas.push(`Tema "${tema}": --${a} (${cor(a)}) sobre --${f} (${cor(f)}) tem contraste ${c.toFixed(1).replace(".", ",")}:1. O mínimo é ${String(minimo).replace(".", ",")}:1.`);
      }
    }
  }
  return problemas;
}

/** Integração do Astro que mostra os problemas no terminal, ao gerar o site e a cada vez que o arquivo é salvo. */
export default function conferirTemasAoGerar() {
  let raiz;
  const conferir = (logger, editando = false) => {
    const problemas = conferirTemas(readFileSync(new URL(ARQUIVO, raiz), "utf8"));
    if (!problemas.length) {
      if (editando) logger.info(`${ARQUIVO}: nenhum problema encontrado.`);
      return;
    }
    const texto = `Problemas em ${fileURLToPath(new URL(ARQUIVO, raiz))}:\n${problemas.map((p) => `  - ${p}`).join("\n")}`;
    if (process.env.LDA_ESTRITO === "1" && !editando) throw new Error(texto);
    logger.warn(texto);
  };
  return {
    name: "lda-conferir-temas",
    hooks: {
      "astro:config:done": ({ config }) => { raiz = config.root; },
      "astro:build:start": ({ logger }) => conferir(logger),
      "astro:server:setup": ({ server, logger }) => {
        conferir(logger, true);
        server.watcher.on("change", (arquivo) => { if (arquivo.replaceAll("\\", "/").endsWith(ARQUIVO)) conferir(logger, true); });
      },
    },
  };
}
