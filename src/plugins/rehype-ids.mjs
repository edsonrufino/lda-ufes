/**
 * Gera âncoras únicas e sem acentos para os títulos (ex.: "Subseção 1.2" -> "subsecao-12").
 * Antes, os números eram removidos e "Subseção 1.1" e "Subseção 1.2" viravam o mesmo id.
 */
import GithubSlugger from "github-slugger";

const textoDe = (n) => (n.type === "text" ? n.value : (n.children || []).map(textoDe).join(""));

export default function rehypeIds() {
  return (tree) => {
    const slugger = new GithubSlugger();
    const visitar = (node) => {
      if (node.type === "element" && /^h[1-6]$/.test(node.tagName)) {
        node.properties ||= {};
        const base = node.properties.id || textoDe(node);
        node.properties.id = slugger.slug(String(base).normalize("NFD").replace(/[̀-ͯ]/g, ""));
      }
      (node.children || []).forEach(visitar);
    };
    visitar(tree);
  };
}
