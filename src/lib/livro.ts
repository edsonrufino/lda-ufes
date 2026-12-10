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
  tipo: "capitulo" | "pagina";
  /** Número do capítulo (somente tipo "capitulo"). */
  numero?: number;
  /** Título da parte a que o capítulo pertence (se o sumario.yaml usar partes). */
  parte?: string;
  href: string;
  secoes: Secao[];
  entrada: Capitulo;
}

export interface GrupoSumario {
  parte?: string;
  itens: ItemSumario[];
}

export async function obterLivro() {
  const livro = await getEntry("livro", "livro");
  if (!livro) throw new Error("[LDA] Arquivo conteudo/livro.yaml não encontrado.");
  return livro.data;
}

/** Lista [nome do capítulo, parte] na ordem do conteudo/sumario.yaml. */
async function lerOrdem(disponiveis: string[]): Promise<[string, string | undefined][]> {
  const entrada = await getEntry("sumario", "sumario");
  if (!entrada) {
    console.warn("[LDA] conteudo/sumario.yaml não encontrado: os capítulos aparecem em ordem alfabética.");
    return [...disponiveis].sort().map((id) => [id, undefined]);
  }
  const ordem: [string, string | undefined][] = [];
  for (const item of entrada.data.valor) {
    if (typeof item === "string") ordem.push([item, undefined]);
    else for (const id of item.capitulos) ordem.push([id, item.parte]);
  }

  const faltando = ordem.filter(([id]) => !disponiveis.includes(id)).map(([id]) => id);
  if (faltando.length) {
    throw new Error(
      `[LDA] conteudo/sumario.yaml cita capítulo(s) que não existe(m) em conteudo/capitulos: ${faltando.join(", ")}.\n` +
        `      Capítulos disponíveis: ${disponiveis.join(", ")}.`,
    );
  }
  const repetidos = ordem.map(([id]) => id).filter((id, i, l) => l.indexOf(id) !== i);
  if (repetidos.length) throw new Error(`[LDA] conteudo/sumario.yaml cita mais de uma vez: ${[...new Set(repetidos)].join(", ")}.`);

  const fora = disponiveis.filter((id) => !ordem.some(([o]) => o === id));
  if (fora.length) {
    console.warn(`[LDA] Capítulo(s) fora do conteudo/sumario.yaml, que não serão publicados: ${fora.join(", ")}.`);
  }
  return ordem;
}

let cache: ItemSumario[] | undefined;

/** Capítulos e páginas na ordem do sumario.yaml, com as seções (## e ###) de cada um. */
export async function obterSumario(): Promise<ItemSumario[]> {
  // Durante a escrita (npm run dev) o sumário é recalculado a cada página, para refletir as mudanças.
  if (cache && !import.meta.env.DEV) return cache;

  const todas = await getCollection("capitulos");
  const porId = new Map(todas.map((e) => [e.id, e]));
  const ordem = (await lerOrdem([...porId.keys()])).filter(
    ([id]) => import.meta.env.DEV || !porId.get(id)!.data.rascunho,
  );

  let contador = 0;
  const numeros = ordem.map(([id]) => (porId.get(id)!.data.tipo === "capitulo" ? ++contador : undefined));
  cache = await Promise.all(
    ordem.map(async ([id, parte], i) => {
      const entrada = porId.get(id)!;
      const { headings } = await render(entrada);
      return {
        id,
        titulo: entrada.data.titulo,
        subtitulo: entrada.data.subtitulo,
        tipo: entrada.data.tipo,
        numero: numeros[i],
        parte,
        href: `/${id}/`,
        secoes: headings
          .filter((h) => h.depth >= 2 && h.depth <= 3 && !h.slug.startsWith("lda-atividade-"))
          .map((h) => ({ id: h.slug, titulo: h.text, nivel: h.depth })),
        entrada,
      } satisfies ItemSumario;
    }),
  );
  return cache;
}

/** Agrupa os itens consecutivos de uma mesma parte (para exibir "Parte I", "Parte II"...). */
export function agruparPorParte(itens: ItemSumario[]): GrupoSumario[] {
  const grupos: GrupoSumario[] = [];
  for (const item of itens) {
    const ultimo = grupos.at(-1);
    if (ultimo && ultimo.parte === item.parte) ultimo.itens.push(item);
    else grupos.push({ parte: item.parte, itens: [item] });
  }
  return grupos;
}
