/**
 * Definição das coleções de conteúdo.
 * Autores não precisam editar este arquivo: todo o conteúdo fica na pasta /conteudo.
 *
 * Este arquivo é o "contrato" do formato do livro: diz quais campos existem, quais são
 * obrigatórios e mostra mensagens de erro em português quando algo está faltando ou errado.
 * Qualquer outra fonte de conteúdo no futuro (importador, CMS) deve seguir estes esquemas.
 */
import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { parse } from "yaml";

/** Lê um arquivo YAML como uma única entrada da coleção. */
const yamlUnico = (caminho: string, id: string) =>
  file(caminho, { parser: (texto) => ({ [id]: { valor: parse(texto) ?? null } }) });

// ---------------------------------------------------------------------------
// Capítulos: conteudo/capitulos/*.md
// ---------------------------------------------------------------------------

const CAMPOS_CAPITULO = ["titulo", "subtitulo", "tipo", "capa", "capaAlt", "rascunho"];
/** Nomes usados no modelo anterior, com o nome atual (para uma mensagem de erro útil). */
const CAMPOS_ANTIGOS: Record<string, string> = {
  title: "titulo",
  subtitle: "subtitulo",
  template: "tipo",
  cover: "capa",
  coverAlt: "capaAlt",
  draft: "rascunho",
  order: "a ordem fica em conteudo/sumario.yaml",
};

const capitulos = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./conteudo/capitulos" }),
  schema: z
    .object({
      // Obrigatório: conferido em superRefine, junto com os campos do modelo anterior.
      titulo: z.string().optional(),
      subtitulo: z.string().optional(),
      tipo: z
        .enum(["capitulo", "pagina"], {
          error: "O campo 'tipo' aceita apenas 'capitulo' (numerado) ou 'pagina' (sem número).",
        })
        .default("capitulo"),
      capa: z.string().optional(),
      capaAlt: z.string().optional(),
      rascunho: z.boolean({ error: "O campo 'rascunho' aceita apenas true ou false." }).default(false),
    })
    .passthrough()
    .superRefine((dados, ctx) => {
      if (typeof dados.titulo !== "string" || !dados.titulo.trim()) {
        ctx.addIssue({ code: "custom", path: ["titulo"], message: "Informe o título do capítulo no campo 'titulo'." });
      }
      for (const campo of Object.keys(dados)) {
        if (CAMPOS_CAPITULO.includes(campo)) continue;
        const dica = CAMPOS_ANTIGOS[campo];
        ctx.addIssue({
          code: "custom",
          path: [campo],
          message: dica
            ? `O campo '${campo}' é do modelo anterior. Use: ${dica}.`
            : `Campo '${campo}' desconhecido. Os campos aceitos são: ${CAMPOS_CAPITULO.join(", ")}.`,
        });
      }
    })
    .transform((dados) => dados as typeof dados & { titulo: string }),
});

// ---------------------------------------------------------------------------
// Ordem do livro: conteudo/sumario.yaml
// ---------------------------------------------------------------------------

const nomeCapitulo = z.string({ error: "Cada item do sumário deve ser o nome de um arquivo de capítulo (sem .md)." });
const sumario = defineCollection({
  loader: yamlUnico("conteudo/sumario.yaml", "sumario"),
  schema: z.object({
    valor: z.array(
      z.union([
        nomeCapitulo,
        z.object({
          parte: z.string({ error: "Informe o título da parte em 'parte'." }),
          capitulos: z.array(nomeCapitulo, { error: "Liste os capítulos da parte em 'capitulos'." }),
        }),
      ]),
      { error: "O sumario.yaml deve ser uma lista de capítulos (uma linha começando com - para cada um)." },
    ),
  }),
});

// ---------------------------------------------------------------------------
// Dados gerais: conteudo/livro.yaml
// ---------------------------------------------------------------------------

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
    /** Resumo curto para buscadores e redes sociais. Se vazio, usa o início da apresentação. */
    descricao: z.string().optional(),
    capa: z.string().optional(),
    capaAlt: z.string().optional(),
    rodape: z.string().optional(),

    // Metadados de publicação (também usados por EPUB e PDF no futuro).
    isbn: z.string().optional(),
    editora: z.string().optional(),
    local: z.string().optional(),
    edicao: z.string().optional(),
    licenca: z
      .object({
        nome: z.string(),
        url: z.string().url({ error: "Informe um endereço completo em licenca.url (começando com https://)." }).optional(),
      })
      .optional(),
    acessibilidade: z
      .object({
        /** Texto que descreve, em linguagem simples, os recursos de acessibilidade do livro. */
        resumo: z.string().optional(),
        /** Mostra "Ver em Libras" (VLibras) nas palavras do glossário. */
        vlibras: z.boolean({ error: "Em acessibilidade.vlibras, escreva true ou false." }).default(true),
      })
      .prefault({}),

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

export const collections = { capitulos, sumario, livro };
