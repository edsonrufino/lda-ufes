/** Glossário do livro (conteudo/glossario.yaml, opcional). Usado pelo texto (:termo[...]) e pelas páginas. */
import { existsSync, readFileSync } from "node:fs";
import { parse } from "yaml";

const ARQUIVO = "conteudo/glossario.yaml";
const chave = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, " ");

export function lerGlossario() {
  if (!existsSync(ARQUIVO)) return [];
  const lista = parse(readFileSync(ARQUIVO, "utf8")) ?? [];
  if (!Array.isArray(lista) || lista.some((v) => !v?.termo || !v?.definicao)) {
    throw new Error(`[LDA] ${ARQUIVO}: cada item precisa de "termo" e "definicao".`);
  }
  return lista.map((v) => ({
    termo: String(v.termo),
    definicao: String(v.definicao),
    id: "g-" + chave(v.termo).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  }));
}

export function acharTermo(nome) {
  return lerGlossario().find((v) => chave(v.termo) === chave(nome));
}
