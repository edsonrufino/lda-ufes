/**
 * Índice de busca gerado no build: uma entrada por seção de cada capítulo.
 * A busca roda no navegador (src/scripts/busca.ts), sem servidor.
 */
import type { APIRoute } from "astro";
import { obterSumario } from "../lib/livro";

const TITULO_MD = /^(#{1,6})\s+(.*)$/;

function limpar(texto: string): string {
  return texto
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/^\s*(import|export)\s.*$/gm, "")
    .replace(/^\s*:{3,}[^\n]*$/gm, " ") // linhas de abertura e fechamento dos blocos :::
    .replace(/:[a-z]+\[([^\]]*)\](\{[^}]*\})?/g, "$1") // :destaque[texto] -> texto
    .replace(/<[^>]+>/g, " ")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#|~]/g, " ")
    .replace(/^-{3,}$/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const GET: APIRoute = async () => {
  const sumario = await obterSumario();
  const entradas: { capitulo: string; secao?: string; href: string; texto: string }[] = [];

  for (const item of sumario) {
    const linhas = (item.entrada.body ?? "").split("\n");
    const secoes = [...item.secoes];
    let atual: { titulo?: string; id?: string; linhas: string[] } = { linhas: [] };
    const fechar = () => {
      const texto = limpar(atual.linhas.join("\n"));
      if (texto || atual.titulo) {
        entradas.push({
          capitulo: item.titulo,
          secao: atual.titulo,
          href: item.href + (atual.id ? `#${atual.id}` : ""),
          texto,
        });
      }
    };
    let emCodigo = false;
    for (const linha of linhas) {
      // Linhas dentro de blocos de código (```) nunca são títulos.
      if (/^\s*(```|~~~)/.test(linha)) emCodigo = !emCodigo;
      const md = emCodigo ? null : linha.match(TITULO_MD);
      if (md) {
        const nivel = md[1].length;
        fechar();
        // As seções do sumário (níveis 2 e 3) seguem a mesma ordem dos títulos no texto
        const secao = nivel >= 2 && nivel <= 3 ? secoes.shift() : undefined;
        atual = { titulo: secao?.titulo ?? limpar(md[2]), id: secao?.id, linhas: [] };
        continue;
      }
      atual.linhas.push(linha);
    }
    fechar();
  }
  return new Response(JSON.stringify(entradas), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
