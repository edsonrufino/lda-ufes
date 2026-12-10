/**
 * Definição das coleções de conteúdo.
 * Autores não precisam editar este arquivo: todo o conteúdo fica na pasta /conteudo.
 * Os esquemas abaixo validam o frontmatter e o livro.yaml e mostram mensagens de erro
 * em português quando algum campo estiver faltando ou errado.
 */
import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { parse } from "yaml";

const capitulos = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./conteudo/capitulos" }),
  schema: z.object({
    title: z.string({ error: "Informe o título do capítulo no campo 'title'." }),
    order: z.number({
      error: "Informe a posição do capítulo no sumário no campo 'order' (um número, ex.: order: 1).",
    }),
    template: z
      .enum(["chapter", "page"], {
        error: "O campo 'template' aceita apenas 'chapter' (capítulo numerado) ou 'page' (página simples).",
      })
      .default("chapter"),
    subtitle: z.string().optional(),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const autor = z.object({ nome: z.string() });

const livro = defineCollection({
  loader: file("conteudo/livro.yaml", {
    parser: (texto) => ({ livro: parse(texto) as Record<string, unknown> }),
  }),
  schema: z.object({
    titulo: z.string({ error: "Informe o título do livro em 'titulo' (conteudo/livro.yaml)." }),
    subtitulo: z.string().default("Livro Digital"),
    ano: z.union([z.string(), z.number()]).transform(String),
    idioma: z.string().default("pt-BR"),
    autores: z.array(autor).default([]),
    apresentacao: z.string().default(""),
    capa: z.string().optional(),
    capaAlt: z.string().optional(),
    rodape: z.string().optional(),
    fichaCatalografica: z
      .object({
        cabecalho: z.array(z.string()).default([]),
        autor: z.string().optional(),
        codigo: z.string().optional(),
        detalhes: z.array(z.string()).default([]),
        linkAcesso: z.string().optional(),
        textoLinkAcesso: z.string().default("Link para o recurso online"),
        assuntos: z.string().optional(),
        cdu: z.string().optional(),
        elaboradoPor: z.string().optional(),
      })
      .optional(),
    analytics: z.object({ clarity: z.string().optional() }).default({}),
  }),
});

export const collections = { capitulos, livro };
