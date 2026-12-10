/** Monta um endereço interno respeitando a subpasta de publicação (LDA_BASE). */
export function url(caminho = ""): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
  const limpo = caminho.replace(/^\/+/, "");
  return `${base}/${limpo}`;
}
