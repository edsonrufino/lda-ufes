import type { ImageMetadata } from "astro";

/** Todas as imagens da pasta conteudo/imagens, indexadas pelo caminho relativo. */
const arquivos = import.meta.glob<{ default: ImageMetadata }>(
  "/conteudo/imagens/**/*.{png,jpg,jpeg,webp,avif,gif,svg}",
  { eager: true },
);

const PREFIXO = "/conteudo/imagens/";

/**
 * Resolve o nome de uma imagem (ex.: "grafico.png" ou "capitulo-1/grafico.png")
 * para o arquivo correspondente em conteudo/imagens.
 * Aceita também os caminhos antigos do projeto ("/covers/x.svg", "./x.svg").
 */
export function resolverImagem(nome: string): ImageMetadata {
  const limpo = nome.replace(/^\.?\/+/, "").replace(/^(public\/)?(covers|imagens)\//, "");
  const encontrado = arquivos[PREFIXO + limpo] ?? Object.entries(arquivos).find(([k]) => k.endsWith("/" + limpo))?.[1];
  if (!encontrado) {
    const disponiveis = Object.keys(arquivos).map((k) => k.replace(PREFIXO, "")).join(", ");
    throw new Error(
      `[LDA] Imagem "${nome}" não encontrada em conteudo/imagens. Arquivos disponíveis: ${disponiveis || "(nenhum)"}`,
    );
  }
  return encontrado.default;
}
