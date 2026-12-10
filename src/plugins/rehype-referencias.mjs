/**
 * Coloca o título "Referências" antes da lista gerada pelas citações [@chave]
 * (a lista vem de rehype-citation, no padrão ABNT), para que ela entre no sumário
 * e seja encontrada por quem navega pelos títulos.
 *
 * Se o autor já escreveu "## Referências" logo antes de [^ref], o título não é repetido.
 */
const textoDe = (n) => (n.type === "text" ? n.value : (n.children || []).map(textoDe).join(""));

export default function rehypeReferencias() {
  return (tree) => {
    const visitar = (pai) => {
      const filhos = pai.children || [];
      const i = filhos.findIndex((n) => n.type === "element" && n.properties?.id === "refs");
      if (i < 0) return filhos.forEach(visitar);
      const lista = filhos[i];
      lista.properties.className = [...(lista.properties.className || []), "lda-referencias"];
      const anterior = filhos.slice(0, i).reverse().find((n) => n.type === "element");
      if (anterior && /^h[2-6]$/.test(anterior.tagName) && /refer[eê]ncias/i.test(textoDe(anterior))) return;
      filhos.splice(i, 0, {
        type: "element",
        tagName: "h2",
        properties: { id: "referencias" },
        children: [{ type: "text", value: "Referências" }],
      });
    };
    visitar(tree);
  };
}
