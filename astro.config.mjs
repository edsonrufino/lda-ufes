// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import tailwindcss from "@tailwindcss/vite";
import { loadEnv } from "vite";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import remarkLda from "./src/plugins/remark-lda.mjs";
import rehypeIds from "./src/plugins/rehype-ids.mjs";

/**
 * Endereço de publicação.
 * - LDA_SITE: domínio onde o livro será publicado (ex.: https://usuario.github.io)
 * - LDA_BASE: subpasta (ex.: /meu-livro/). Use "/" quando o livro ficar na raiz do domínio.
 * Na publicação pelo GitHub Pages, o fluxo em .github/workflows/publicar.yml preenche os dois sozinho.
 */
// Lê também as variáveis LDA_* gravadas em .env (as do terminal têm prioridade).
Object.assign(process.env, { ...loadEnv("production", process.cwd(), "LDA_"), ...process.env });

const site = process.env.LDA_SITE || undefined;
const base = process.env.LDA_BASE || "/";

export default defineConfig({
  site,
  base,
  trailingSlash: "ignore",
  build: { format: "directory" },
  markdown: {
    // Equações em LaTeX ($...$, $$...$$) viram MathML + KaTeX; remark-lda faz as verificações de acessibilidade.
    processor: unified({
      remarkPlugins: [remarkMath, remarkLda],
      rehypePlugins: [rehypeIds, [rehypeKatex, { output: "htmlAndMathml", strict: false }]],
    }),
  },
  integrations: [mdx()],
  vite: { plugins: [tailwindcss()] },
});
