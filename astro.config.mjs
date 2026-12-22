// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import tailwindcss from "@tailwindcss/vite";
import { loadEnv } from "vite";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import remarkDirective from "remark-directive";
import remarkLda from "./src/plugins/remark-lda.mjs";
import remarkDiretivas, { rehypeLegendaTabela } from "./src/plugins/remark-diretivas.mjs";
import rehypeIds from "./src/plugins/rehype-ids.mjs";
import rehypeCitation from "rehype-citation";
import rehypeReferencias from "./src/plugins/rehype-referencias.mjs";
import { existsSync } from "node:fs";

/**
 * Endereço de publicação.
 * - LDA_SITE: domínio onde o livro será publicado (ex.: https://usuario.github.io)
 * - LDA_BASE: subpasta (ex.: /meu-livro/). Use "/" quando o livro ficar na raiz do domínio.
 * Na publicação pelo GitHub Pages, o fluxo em .github/workflows/publicar.yml preenche os dois sozinho.
 */
// Lê também as variáveis LDA_* gravadas em .env (as do terminal têm prioridade).
Object.assign(process.env, { ...loadEnv("production", process.cwd(), "LDA_"), ...process.env });

// Citações [@chave] no padrão ABNT, a partir de conteudo/referencias.bib (se existir).
const BIBLIOGRAFIA = "conteudo/referencias.bib";
/** @type {NonNullable<NonNullable<Parameters<typeof unified>[0]>["rehypePlugins"]>} */
const citacoes = existsSync(BIBLIOGRAFIA)
  ? [
      [
        rehypeCitation,
        {
          bibliography: BIBLIOGRAFIA,
          csl: "src/citacao/abnt.csl",
          lang: "src/citacao/locales-pt-BR.xml",
          path: process.cwd(),
          linkCitations: true,
          inlineBibClass: [],
        },
      ],
      rehypeReferencias,
    ]
  : [];

const site = process.env.LDA_SITE || undefined;
const base = process.env.LDA_BASE || "/";

export default defineConfig({
  site,
  base,
  trailingSlash: "ignore",
  build: { format: "directory" },
  markdown: {
    // - remark-directive + remark-diretivas: blocos :::nota, :::figura etc. (o "Markdown do LDA")
    // - remark-math + rehype-katex: equações em LaTeX ($...$, $$...$$) viram MathML + KaTeX
    // - remark-lda: verificações de acessibilidade do conteúdo
    // - rehype-citation + rehype-referencias: citações [@chave] e lista de referências ABNT
    processor: unified({
      remarkPlugins: [remarkMath, remarkDirective, remarkDiretivas, remarkLda],
      rehypePlugins: [rehypeLegendaTabela, ...citacoes, rehypeIds, [rehypeKatex, { output: "htmlAndMathml", strict: false }]],
    }),
  },
  integrations: [mdx()],
  vite: { plugins: [tailwindcss()] },
});
