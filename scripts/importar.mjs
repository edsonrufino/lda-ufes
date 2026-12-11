/**
 * Importador de capítulos
 *
 *   npm run importar -- caminho/do/arquivo.docx
 *   npm run importar -- caminho/do/arquivo.md --nome leis-de-newton
 *
 * Converte o manuscrito do autor (Word .docx ou Markdown exportado do Google Docs) em um
 * capítulo do livro, no "Markdown do LDA":
 *   1. converte o .docx com o Pandoc (equações do Word viram LaTeX; notas de rodapé, tabelas e
 *      texto alternativo das imagens são preservados);
 *   2. copia as imagens para conteudo/imagens, com nomes previsíveis;
 *   3. reconhece legendas "Figura N – ..." e "Tabela N – ..." e cria os blocos :::figura e
 *      :::tabela (a numeração passa a ser automática);
 *   4. grava conteudo/capitulos/<nome>.md e acrescenta o capítulo ao sumario.yaml;
 *   5. lista as pendências que o editor precisa resolver (imagem sem texto alternativo,
 *      título pulando nível, link "clique aqui" etc.).
 *
 * Opções:
 *   --nome <nome>     nome do arquivo do capítulo (padrão: criado a partir do título)
 *   --substituir      sobrescreve um capítulo que já existe
 *   --sem-sumario     não mexe no conteudo/sumario.yaml
 *
 * Depois da importação, o .md é o texto oficial: as correções seguintes são feitas nele.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkDirective from "remark-directive";
import remarkStringify from "remark-stringify";
import GithubSlugger from "github-slugger";

const RAIZ = process.cwd();
const PASTA_CAPITULOS = path.join(RAIZ, "conteudo", "capitulos");
const PASTA_IMAGENS = path.join(RAIZ, "conteudo", "imagens");
const SUMARIO = path.join(RAIZ, "conteudo", "sumario.yaml");

const LEGENDA_FIGURA = /^\s*(figura|fig\.?|imagem|gráfico|quadro)\s*\d+(\.\d+)*\s*[–—:.\-]?\s*/i;
const LEGENDA_TABELA = /^\s*tabela\s*\d+(\.\d+)*\s*[–—:.\-]?\s*/i;
const FONTE = /^\s*fonte\s*:/i;
const PREFIXO_CAPITULO = /^\s*cap[ií]tulo\s+\d+\s*[–—:.\-]\s*/i;
const TEXTO_LINK_GENERICO = /^(clique aqui|aqui|link|saiba mais|leia mais|veja|acesse)$/i;

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

function sair(msg) {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}

function argumentos() {
  const args = process.argv.slice(2);
  const opcoes = { substituir: false, sumario: true };
  const posicionais = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--nome") opcoes.nome = args[++i];
    else if (args[i] === "--substituir") opcoes.substituir = true;
    else if (args[i] === "--sem-sumario") opcoes.sumario = false;
    else if (args[i] === "--ajuda" || args[i] === "-h") opcoes.ajuda = true;
    else posicionais.push(args[i]);
  }
  opcoes.entrada = posicionais[0];
  return opcoes;
}

const textoDe = (n) => (typeof n.value === "string" ? n.value : (n.children || []).map(textoDe).join(""));
const semAcentos = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");
const nomeDeArquivo = (t) =>
  semAcentos(t)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "capitulo";

/** Remove um prefixo (ex.: "Figura 1 – ") do início de uma lista de nós de texto. */
function tirarPrefixo(filhos, regex) {
  const copia = structuredClone(filhos);
  const primeiro = copia.find((n) => n.type === "text");
  if (primeiro) primeiro.value = primeiro.value.replace(regex, "");
  return copia.filter((n) => !(n.type === "text" && n.value === ""));
}

const ehParagrafoDeImagem = (n) =>
  n?.type === "paragraph" &&
  n.children.some((c) => c.type === "image") &&
  n.children.every((c) => c.type === "image" || (c.type === "text" && !c.value.trim()) || c.type === "break");

const ehParagrafo = (n, regex) => n?.type === "paragraph" && regex.test(textoDe(n));

function pandocDisponivel() {
  try {
    execFileSync("pandoc", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Conversão
// ---------------------------------------------------------------------------

function lerEntrada(entrada, pastaTemporaria) {
  const extensao = path.extname(entrada).toLowerCase();
  if (extensao === ".docx") {
    if (!pandocDisponivel()) {
      sair(
        "O Pandoc não está instalado. Ele é necessário para importar arquivos do Word.\n" +
          "  Baixe em https://pandoc.org/installing.html e rode o comando de novo.",
      );
    }
    // gfm-raw_html: imagens como ![texto alternativo](arquivo), sem HTML solto.
    const md = execFileSync(
      "pandoc",
      [path.resolve(entrada), "-f", "docx", "-t", "gfm-raw_html", "--wrap=none", "--extract-media=."],
      { cwd: pastaTemporaria, encoding: "utf8", maxBuffer: 1024 * 1024 * 200 },
    );
    return { md, pastaImagens: pastaTemporaria };
  }
  if (extensao === ".md" || extensao === ".markdown" || extensao === ".txt") {
    return { md: readFileSync(entrada, "utf8"), pastaImagens: path.dirname(path.resolve(entrada)) };
  }
  sair(`Formato "${extensao}" não aceito. Use um arquivo .docx (Word) ou .md (Google Docs: Arquivo → Fazer download → Markdown).`);
}

// Marcadores que o autor escreve no Word: [ATIVIDADE: Título] ... [FIM DA ATIVIDADE]
const MARCADORES = {
  ATIVIDADE: "atividade",
  NOTA: "nota",
  ATENCAO: "atencao",
  CITACAO: "citacao",
  "SAIBA MAIS": "informacao",
};
const MARCADOR_INICIO = /^\[\s*(ATIVIDADE|NOTA|ATEN[ÇC][AÃ]O|CITA[ÇC][AÃ]O|SAIBA MAIS)\s*(?::\s*(.*?))?\s*\]$/i;
const MARCADOR_FIM = /^\[\s*FIM\s+D[AO]\s+(ATIVIDADE|NOTA|ATEN[ÇC][AÃ]O|CITA[ÇC][AÃ]O|SAIBA MAIS)\s*\]$/i;
const tipoDoMarcador = (t) => MARCADORES[semAcentos(t.toUpperCase()).replace(/\s+/g, " ")];

function agruparMarcadores(nos, pendencia) {
  const saida = [];
  for (let i = 0; i < nos.length; i++) {
    const n = nos[i];
    const m = n.type === "paragraph" && textoDe(n).trim().match(MARCADOR_INICIO);
    if (!m) {
      if (n.type === "paragraph" && MARCADOR_FIM.test(textoDe(n).trim())) {
        pendencia(`"${textoDe(n).trim()}" sem o marcador de início correspondente. Confira.`);
        continue;
      }
      saida.push(n);
      continue;
    }
    const tipo = tipoDoMarcador(m[1]);
    const fim = nos.findIndex((x, j) => j > i && x.type === "paragraph" && MARCADOR_FIM.test(textoDe(x).trim()));
    if (fim === -1) {
      pendencia(`O marcador "${textoDe(n).trim()}" não tem "[FIM DA ...]". O bloco não foi criado.`);
      saida.push(n);
      continue;
    }
    const filhos = agruparMarcadores(nos.slice(i + 1, fim), pendencia);
    if (tipo === "citacao") {
      saida.push({ type: "containerDirective", name: tipo, attributes: m[2] ? { fonte: m[2] } : {}, children: filhos });
      if (!m[2]) pendencia("Citação sem fonte. Acrescente {fonte=\"Autor, ano\"} depois de :::citacao.");
      i = fim;
      continue;
    }
    const rotulo = m[2] ? [{ type: "paragraph", data: { directiveLabel: true }, children: [{ type: "text", value: m[2] }] }] : [];
    if (tipo === "atividade" && !m[2]) pendencia("Atividade sem título. Escreva o título em :::atividade[Título].");
    saida.push({ type: "containerDirective", name: tipo, attributes: {}, children: [...rotulo, ...filhos] });
    i = fim;
  }
  return saida;
}

const processador = () => unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkDirective);

function converter(md, { pastaImagens, nome: nomePedido, entrada, conferirNome }) {
  const arvore = processador().parse(md);
  const pendencias = [];
  const pendencia = (msg) => pendencias.push(msg);

  // 1. Título do capítulo ------------------------------------------------------
  const titulos1 = arvore.children.filter((n) => n.type === "heading" && n.depth === 1);
  let titulo;
  if (arvore.children[0]?.type === "heading" && arvore.children[0].depth === 1 && titulos1.length === 1) {
    titulo = textoDe(arvore.children.shift());
  } else {
    titulo = path.basename(entrada, path.extname(entrada));
    pendencia(`Não encontrei um único título principal (estilo "Título 1"). Usei o nome do arquivo: "${titulo}". Confira o campo titulo.`);
  }
  titulo = titulo.replace(PREFIXO_CAPITULO, "").trim();

  // Níveis de título: o menor nível do texto passa a ser ## (o # é o título do capítulo).
  const niveis = arvore.children.filter((n) => n.type === "heading").map((n) => n.depth);
  const deslocamento = niveis.length ? 2 - Math.min(...niveis) : 0;
  if (deslocamento) arvore.children.forEach((n) => n.type === "heading" && (n.depth = Math.min(6, n.depth + deslocamento)));

  const nome = nomePedido ?? nomeDeArquivo(titulo);
  conferirNome(nome); // antes de copiar qualquer imagem

  // 2. Imagens ---------------------------------------------------------------
  const definicoes = new Map();
  arvore.children = arvore.children.filter((n) => {
    if (n.type !== "definition") return true;
    definicoes.set(n.identifier, n);
    return false;
  });
  const copiadas = new Map();
  let contador = 0;
  const imagens = [];
  const trazerImagem = (url) => {
    if (copiadas.has(url)) return copiadas.get(url);
    let destinoNome;
    if (url.startsWith("data:")) {
      // Google Docs exporta as imagens dentro do próprio .md, em base64.
      const m = url.match(/^data:image\/([\w+.-]+);base64,(.*)$/s);
      if (!m) return undefined;
      const ext = m[1].replace("jpeg", "jpg").replace("svg+xml", "svg");
      destinoNome = `${nome}-${++contador}.${ext}`;
      mkdirSync(PASTA_IMAGENS, { recursive: true });
      writeFileSync(path.join(PASTA_IMAGENS, destinoNome), Buffer.from(m[2].replace(/\s/g, ""), "base64"));
    } else if (/^[a-z]+:/i.test(url)) {
      return undefined; // imagem da internet: fica como está
    } else {
      const origem = path.resolve(pastaImagens, decodeURIComponent(url));
      if (!existsSync(origem)) {
        pendencia(`Imagem "${url}" não encontrada. Copie o arquivo para conteudo/imagens e corrija o nome no capítulo.`);
        return undefined;
      }
      destinoNome = `${nome}-${++contador}${path.extname(origem).toLowerCase()}`;
      mkdirSync(PASTA_IMAGENS, { recursive: true });
      copyFileSync(origem, path.join(PASTA_IMAGENS, destinoNome));
    }
    copiadas.set(url, destinoNome);
    return destinoNome;
  };
  const visitarImagens = (node) => {
    (node.children || []).forEach((filho, i) => {
      if (filho.type === "imageReference") {
        const def = definicoes.get(filho.identifier);
        node.children[i] = filho = { type: "image", url: def?.url ?? "", alt: filho.alt ?? "", position: filho.position };
      }
      if (filho.type === "image") {
        const novo = trazerImagem(filho.url);
        if (novo) filho.url = novo;
        imagens.push(filho);
      }
      visitarImagens(filho);
    });
  };
  visitarImagens(arvore);
  for (const img of imagens) {
    if (!img.alt?.trim()) {
      pendencia(`Imagem "${img.url}" sem texto alternativo. Descreva-a entre os colchetes: ![descrição](${img.url}). Se for decorativa, deixe vazio.`);
    }
  }

  // 3. Equações em destaque: "$$...$$" sozinho num parágrafo vira bloco de equação ---------
  arvore.children = arvore.children.map((n) => {
    if (n.type === "paragraph" && n.children.length === 1 && n.children[0].type === "inlineMath") {
      const trecho = md.slice(n.position?.start?.offset ?? 0, n.position?.end?.offset ?? 0).trim();
      if (trecho.startsWith("$$")) return { type: "math", value: n.children[0].value };
    }
    return n;
  });

  // 4. Legendas de figuras e tabelas -----------------------------------------
  const filhos = arvore.children;
  const resultado = [];
  const usados = new Set();
  const legendaDe = (n, regex) => tirarPrefixo(n.children, regex);
  for (let i = 0; i < filhos.length; i++) {
    if (usados.has(i)) continue;
    const n = filhos[i];

    if (ehParagrafoDeImagem(n)) {
      let iLegenda = [i - 1, i + 1].find((j) => !usados.has(j) && ehParagrafo(filhos[j], LEGENDA_FIGURA) && j >= 0);
      if (iLegenda !== undefined) {
        const rotulo = legendaDe(filhos[iLegenda], LEGENDA_FIGURA);
        const proximo = Math.max(i, iLegenda) + 1;
        if (ehParagrafo(filhos[proximo], FONTE)) {
          // Mesmo padrão do guia: "Legenda. Fonte: ...". Sem o ponto, o leitor de tela emenda as duas frases.
          const ultimo = rotulo.at(-1);
          const termina = textoDe({ children: rotulo }).trim();
          if (!/[.!?:]$/.test(termina)) {
            if (ultimo?.type === "text") ultimo.value = ultimo.value.trimEnd() + ".";
            else rotulo.push({ type: "text", value: "." });
          }
          rotulo.push({ type: "text", value: " " }, ...filhos[proximo].children);
          usados.add(proximo);
        }
        if (iLegenda === i - 1) resultado.pop();
        usados.add(iLegenda);
        resultado.push({
          type: "containerDirective",
          name: "figura",
          attributes: {},
          children: [{ type: "paragraph", data: { directiveLabel: true }, children: rotulo }, n],
        });
        continue;
      }
    }

    if (n.type === "table") {
      const iTitulo = [i - 1, i + 1].find((j) => !usados.has(j) && j >= 0 && ehParagrafo(filhos[j], LEGENDA_TABELA));
      const corpo = [n];
      const iFonte = iTitulo === i + 1 ? i + 2 : i + 1;
      if (ehParagrafo(filhos[iFonte], FONTE)) {
        corpo.push(filhos[iFonte]);
        usados.add(iFonte);
      }
      if (iTitulo !== undefined) {
        if (iTitulo === i - 1) resultado.pop();
        usados.add(iTitulo);
      } else {
        pendencia(`Tabela sem título (a que começa com "${textoDe(n.children[0]).slice(0, 40)}..."). Escreva o título em :::tabela[Título].`);
      }
      resultado.push({
        type: "containerDirective",
        name: "tabela",
        attributes: {},
        children: [
          ...(iTitulo !== undefined
            ? [{ type: "paragraph", data: { directiveLabel: true }, children: legendaDe(filhos[iTitulo], LEGENDA_TABELA) }]
            : [{ type: "paragraph", data: { directiveLabel: true }, children: [{ type: "text", value: "TÍTULO DA TABELA" }] }]),
          ...corpo,
        ],
      });
      continue;
    }

    resultado.push(n);
  }
  arvore.children = agruparMarcadores(resultado, pendencia);

  // 5. Outras pendências -------------------------------------------------------
  let nivelAnterior = 1;
  const visitar = (node) => {
    if (node.type === "heading") {
      if (node.depth > nivelAnterior + 1) {
        pendencia(`O título "${textoDe(node)}" pula do nível ${nivelAnterior} para o ${node.depth}. No Word, confira os estilos de título.`);
      }
      nivelAnterior = node.depth;
    }
    if (node.type === "link" && TEXTO_LINK_GENERICO.test(textoDe(node).trim())) {
      pendencia(`Link com texto genérico ("${textoDe(node).trim()}"). Diga para onde o link leva.`);
    }
    if (node.type === "paragraph") {
      const t = textoDe(node).trim();
      if (node.children.length === 1 && node.children[0].type === "strong" && t.length > 0 && t.length <= 100) {
        pendencia(`"${t}" está todo em negrito e parece um título. Se for, use ## ou ### (no Word, o estilo Título 2 ou 3).`);
      }
      if (LEGENDA_FIGURA.test(t) || LEGENDA_TABELA.test(t)) {
        pendencia(`"${t.slice(0, 60)}" parece uma legenda, mas não está junto de uma imagem ou tabela. Confira.`);
      }
    }
    (node.children || []).forEach(visitar);
  };
  arvore.children.forEach(visitar);

  const corpo = unified()
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkDirective)
    .use(remarkStringify, { bullet: "-", emphasis: "_", strong: "*", fences: true, rule: "-", listItemIndent: "one" })
    .stringify(arvore);

  return { titulo, nome, corpo, pendencias, imagens: [...copiadas.values()] };
}

// ---------------------------------------------------------------------------

function main() {
  const opcoes = argumentos();
  if (opcoes.ajuda || !opcoes.entrada) {
    console.log(readFileSync(new URL(import.meta.url), "utf8").match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, ""));
    process.exit(opcoes.ajuda ? 0 : 1);
  }
  if (!existsSync(opcoes.entrada)) sair(`Arquivo não encontrado: ${opcoes.entrada}`);
  if (opcoes.nome && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(opcoes.nome)) {
    sair(`Nome "${opcoes.nome}" inválido. Use letras minúsculas sem acento, números e hífens. Exemplo: leis-de-newton`);
  }

  const temporaria = mkdtempSync(path.join(tmpdir(), "lda-importar-"));
  try {
    const { md, pastaImagens } = lerEntrada(opcoes.entrada, temporaria);
    let destino;
    const conferirNome = (nome) => {
      destino = path.join(PASTA_CAPITULOS, `${nome}.md`);
      if (existsSync(destino) && !opcoes.substituir) {
        sair(`Já existe o capítulo conteudo/capitulos/${nome}.md.\n  Use --nome para outro nome ou --substituir para sobrescrever.`);
      }
    };
    const { titulo, nome, corpo, pendencias, imagens } = converter(md, { pastaImagens, nome: opcoes.nome, entrada: opcoes.entrada, conferirNome });
    mkdirSync(PASTA_CAPITULOS, { recursive: true });
    writeFileSync(destino, `---\ntitulo: ${JSON.stringify(titulo)}\n---\n\n${corpo}`);

    let noSumario = false;
    if (opcoes.sumario && existsSync(SUMARIO)) {
      const sumario = readFileSync(SUMARIO, "utf8");
      if (!new RegExp(`^\\s*-?\\s*${nome}\\s*$`, "m").test(sumario)) {
        appendFileSync(SUMARIO, `${sumario.endsWith("\n") ? "" : "\n"}- ${nome}\n`);
        noSumario = true;
      }
    }

    console.log(`\n✓ Capítulo importado: conteudo/capitulos/${nome}.md`);
    console.log(`  Título: ${titulo}`);
    if (imagens.length) console.log(`  Imagens copiadas para conteudo/imagens: ${imagens.join(", ")}`);
    if (noSumario) console.log(`  Acrescentado ao fim de conteudo/sumario.yaml. Mude de lugar se precisar.`);
    if (pendencias.length) {
      console.log(`\n⚠ ${pendencias.length} pendência(s) para resolver no capítulo:`);
      pendencias.forEach((p, i) => console.log(`  ${i + 1}. ${p}`));
    } else {
      console.log("\n  Nenhuma pendência encontrada.");
    }
    console.log(
      "\n  Próximos passos: abra o capítulo, resolva as pendências, confira na prévia (npm run dev)\n" +
        "  e acrescente notas, caixas, atividades e citações. A partir de agora, o .md é o texto oficial.\n",
    );
  } finally {
    rmSync(temporaria, { recursive: true, force: true });
  }
}

main();
