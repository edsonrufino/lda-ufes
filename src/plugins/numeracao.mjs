/**
 * Numeração de figuras, tabelas e equações do livro inteiro.
 *
 * Cada capítulo é convertido separadamente, mas uma referência como @fig-ciclo pode apontar
 * para outro capítulo. Por isso, antes de converter, este módulo lê o sumario.yaml e todos os
 * capítulos, e numera os blocos :::figura, :::tabela e :::equacao na ordem do livro:
 *   - em capítulos numerados: Figura 2.1, Figura 2.2... (número do capítulo + ordem);
 *   - em páginas sem número: Figura 1, Figura 2...
 *
 * O resultado fica em memória e é refeito quando algum arquivo muda.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

const RAIZ = path.join(process.cwd(), "conteudo");
const PASTA_CAPITULOS = path.join(RAIZ, "capitulos");
const SUMARIO = path.join(RAIZ, "sumario.yaml");

export const ROTULOS = { figura: "Figura", tabela: "Tabela", equacao: "Equação" };
export const PREFIXOS = { fig: "figura", tab: "tabela", eq: "equacao" };

const BLOCO = /^\s*:{3,}\s*(figura|tabela|equacao)\b[^{\n]*(?:\{([^}]*)\})?/;
const CERCA_CODIGO = /^\s*(```|~~~)/;

function arquivosDeCapitulo(pasta = PASTA_CAPITULOS) {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta, { withFileTypes: true }).flatMap((e) => {
    const completo = path.join(pasta, e.name);
    if (e.isDirectory()) return arquivosDeCapitulo(completo);
    return /\.mdx?$/.test(e.name) ? [completo] : [];
  });
}

/** Nome do capítulo como o Astro o identifica (caminho relativo, sem extensão). */
const idDe = (arquivo) => path.relative(PASTA_CAPITULOS, arquivo).replace(/\.mdx?$/, "").split(path.sep).join("/").toLowerCase();

function lerCabecalho(texto) {
  const m = texto.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  try {
    return (m && parse(m[1])) || {};
  } catch {
    return {};
  }
}

function ordemDoLivro(ids) {
  if (!existsSync(SUMARIO)) return [...ids].sort();
  try {
    const itens = parse(readFileSync(SUMARIO, "utf8")) || [];
    return itens.flatMap((i) => (typeof i === "string" ? [i] : i?.capitulos ?? [])).filter((id) => ids.includes(id));
  } catch {
    return [...ids].sort();
  }
}

/** Blocos numerados de um capítulo, na ordem em que aparecem (fora de blocos de código). */
function blocosDe(texto) {
  const blocos = [];
  let emCodigo = false;
  for (const linha of texto.split("\n")) {
    if (CERCA_CODIGO.test(linha)) emCodigo = !emCodigo;
    if (emCodigo) continue;
    const m = linha.match(BLOCO);
    if (m) blocos.push({ tipo: m[1], id: m[2]?.match(/#([\w-]+)/)?.[1] });
  }
  return blocos;
}

let cache = { chave: "", indice: undefined };

/**
 * Índice do livro:
 *   porCapitulo: id do capítulo -> lista de { tipo, id, rotulo } na ordem do texto
 *   porId: "fig-ciclo" -> { tipo, rotulo, capitulo }
 *   repetidos: identificadores usados mais de uma vez no livro
 */
export function indiceDoLivro() {
  const arquivos = arquivosDeCapitulo();
  const chave = [SUMARIO, ...arquivos]
    .filter(existsSync)
    .map((a) => `${a}:${statSync(a).mtimeMs}`)
    .join("|");
  if (cache.chave === chave && cache.indice) return cache.indice;

  const producao = process.env.NODE_ENV === "production";
  const porArquivo = new Map(arquivos.map((a) => [idDe(a), a]));
  const porCapitulo = new Map();
  const porId = new Map();
  const repetidos = new Set();
  let numeroCapitulo = 0;

  for (const id of ordemDoLivro([...porArquivo.keys()])) {
    const texto = readFileSync(porArquivo.get(id), "utf8");
    const cabecalho = lerCabecalho(texto);
    if (producao && cabecalho.rascunho === true) continue;
    const numerado = (cabecalho.tipo ?? "capitulo") === "capitulo";
    if (numerado) numeroCapitulo++;

    const contadores = { figura: 0, tabela: 0, equacao: 0 };
    const blocos = blocosDe(texto).map((b) => {
      const n = ++contadores[b.tipo];
      const numero = numerado ? `${numeroCapitulo}.${n}` : String(n);
      const item = { ...b, numero, rotulo: `${ROTULOS[b.tipo]} ${numero}`, capitulo: id };
      if (b.id && porId.has(b.id)) repetidos.add(b.id);
      if (b.id) porId.set(b.id, item);
      return item;
    });
    porCapitulo.set(id, blocos);
  }

  cache = { chave, indice: { porCapitulo, porId, repetidos } };
  return cache.indice;
}

/** Id do capítulo a partir do caminho do arquivo que está sendo convertido. */
export function capituloDoArquivo(arquivo) {
  return arquivo ? idDe(path.resolve(arquivo)) : undefined;
}
