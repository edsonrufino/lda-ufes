/**
 * Índice de busca gerado no build: uma entrada por seção de cada capítulo.
 * A busca roda no navegador (src/scripts/busca.ts), sem servidor.
 */
import type { APIRoute } from "astro";
import { obterSumario } from "../lib/livro";

const TITULO_MD = /^(#{1,6})\s+(.*)$/;
const TITULO_JSX = /^\s*<(Subtitle|H2|H3|ChapterTitle)[^>]*>(.*?)<\/\1>\s*$/;
const REFERENCIAS = /^\s*<References[\s>]/;

function limpar(texto: string): string {
  return texto
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/^\s*(import|export)\s.*$/gm, "")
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
    for (const linha of linhas) {
      const md = linha.match(TITULO_MD);
      const jsx = linha.match(TITULO_JSX);
      const ref = REFERENCIAS.test(linha);
      if (md || jsx || ref) {
        const nivel = md ? md[1].length : jsx?.[1] === "H3" ? 3 : 2;
        fechar();
        // As seções do sumário (níveis 2 e 3) seguem a mesma ordem dos títulos no texto
        const secao = nivel >= 2 && nivel <= 3 ? secoes.shift() : undefined;
        atual = { titulo: secao?.titulo ?? limpar(md?.[2] ?? jsx?.[2] ?? "Referências"), id: secao?.id, linhas: [] };
        continue;
      }
      atual.linhas.push(linha);
    }
    fechar();
  }
  return new Response(JSON.stringify(entradas), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
