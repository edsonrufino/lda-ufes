import { getCollection, getEntry, render, type CollectionEntry } from "astro:content";

export type Capitulo = CollectionEntry<"capitulos">;

export interface Secao {
  id: string;
  titulo: string;
  nivel: number;
}

export interface ItemSumario {
  id: string;
  titulo: string;
  subtitulo?: string;
  template: "chapter" | "page";
  /** Número do capítulo (somente template "chapter"). */
  numero?: number;
  href: string;
  secoes: Secao[];
  entrada: Capitulo;
}

export async function obterLivro() {
  const livro = await getEntry("livro", "livro");
  if (!livro) throw new Error("[LDA] Arquivo conteudo/livro.yaml não encontrado.");
  return livro.data;
}

let cache: ItemSumario[] | undefined;

/** Capítulos e páginas em ordem, com as seções (## e ###) de cada um. */
export async function obterSumario(): Promise<ItemSumario[]> {
  if (cache) return cache;
  const entradas = (await getCollection("capitulos", ({ data }) => import.meta.env.DEV || !data.draft)).sort(
    (a, b) => a.data.order - b.data.order,
  );

  const ordens = new Map<number, string>();
  for (const e of entradas) {
    const outro = ordens.get(e.data.order);
    if (outro) console.warn(`[LDA] "${e.id}" e "${outro}" usam o mesmo 'order: ${e.data.order}'.`);
    ordens.set(e.data.order, e.id);
  }

  let contador = 0;
  const numeros = entradas.map((e) => (e.data.template === "chapter" ? ++contador : undefined));
  cache = await Promise.all(
    entradas.map(async (entrada, i) => {
      const { headings } = await render(entrada);
      const numero = numeros[i];
      return {
        id: entrada.id,
        titulo: entrada.data.title,
        subtitulo: entrada.data.subtitle,
        template: entrada.data.template,
        numero,
        href: `/${entrada.id}/`,
        secoes: headings
          .filter((h) => h.depth >= 2 && h.depth <= 3)
          .map((h) => ({ id: h.slug, titulo: h.text, nivel: h.depth })),
        entrada,
      } satisfies ItemSumario;
    }),
  );
  return cache;
}
