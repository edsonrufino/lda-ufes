/**
 * remark-lda
 *
 * 1. Compatibilidade: converte componentes de título usados no projeto original
 *    (<Subtitle>, <H2>, <H3>, <ChapterTitle>, <References>) em títulos Markdown reais,
 *    para que entrem no sumário e recebam âncoras únicas.
 * 2. Verificações de acessibilidade do conteúdo: avisa no terminal sobre imagens sem
 *    texto alternativo, níveis de título pulados, links com texto genérico etc.
 *    Com a variável LDA_ESTRITO=1 os avisos viram erros e interrompem o build.
 */
import path from "node:path";

const TEXTO_LINK_GENERICO = /^(clique aqui|aqui|link|saiba mais|leia mais|veja|acesse)$/i;
const TITULO_COMPONENTE = { Subtitle: 2, H2: 2, H3: 3, ChapterTitle: 2 };

function textoDe(node) {
  if (!node) return "";
  if (typeof node.value === "string") return node.value;
  return (node.children || []).map(textoDe).join("");
}

function atributo(node, nome) {
  const a = (node.attributes || []).find((x) => x.type === "mdxJsxAttribute" && x.name === nome);
  if (!a) return undefined;
  if (a.value === null || a.value === undefined) return true;
  return typeof a.value === "string" ? a.value : "{expressão}";
}

/** Percorre a árvore permitindo substituir um nó por uma lista de nós. */
function percorrer(node, visitar, pai = null, indice = 0) {
  const substituto = visitar(node, pai, indice);
  if (substituto) {
    pai.children.splice(indice, 1, ...substituto);
    return substituto.length;
  }
  if (node.children) {
    for (let i = 0; i < node.children.length; ) {
      const n = percorrer(node.children[i], visitar, node, i);
      i += typeof n === "number" ? n : 1;
    }
  }
  return 1;
}

export default function remarkLda() {
  return (tree, file) => {
    const arquivo = path.relative(process.cwd(), file.path || file.history?.[0] || "arquivo");
    const estrito = process.env.LDA_ESTRITO === "1";
    const problemas = [];
    const avisar = (node, msg) => {
      const linha = node?.position?.start?.line;
      problemas.push(`${arquivo}${linha ? `:${linha}` : ""}  ${msg}`);
    };

    // 1. Componentes de título -> títulos Markdown
    percorrer(tree, (node) => {
      if (node.type !== "mdxJsxFlowElement" && node.type !== "mdxJsxTextElement") return;
      if (node.name in TITULO_COMPONENTE) {
        if (node.name === "ChapterTitle") {
          avisar(node, "<ChapterTitle> dentro do texto foi convertido em título de seção (##). O título do capítulo vem do campo 'title'.");
        }
        const nivel = Number(atributo(node, "nivel")) || TITULO_COMPONENTE[node.name];
        const filhos = node.children.length === 1 && node.children[0].type === "paragraph"
          ? node.children[0].children
          : node.children;
        return [{ type: "heading", depth: nivel, children: filhos, position: node.position }];
      }
      if (node.name === "References") {
        return [
          { type: "heading", depth: 2, children: [{ type: "text", value: "Referências" }], position: node.position },
          ...node.children,
        ];
      }
    });

    // 2. Verificações
    let nivelAnterior = 1;
    percorrer(tree, (node) => {
      if (node.type === "heading") {
        if (node.depth === 1) {
          avisar(node, `Título de nível 1 ("# ${textoDe(node)}") convertido em nível 2. O título do capítulo já vem do campo 'title'.`);
          node.depth = 2;
        }
        if (node.depth > nivelAnterior + 1) {
          avisar(node, `O título "${textoDe(node)}" pulou do nível ${nivelAnterior} para o ${node.depth}. Use ${"#".repeat(nivelAnterior + 1)} para manter a hierarquia.`);
        }
        nivelAnterior = node.depth;
      }
      if (node.type === "image" && !node.alt) {
        avisar(node, `Imagem "${node.url}" sem texto alternativo. Descreva-a em ![descrição](arquivo). Se for apenas decorativa, ignore este aviso.`);
      }
      if (node.type === "link") {
        const t = textoDe(node).trim();
        if (!t) avisar(node, `Link para "${node.url}" sem texto.`);
        else if (TEXTO_LINK_GENERICO.test(t)) avisar(node, `Link com texto genérico ("${t}"). Diga para onde o link leva.`);
      }
      if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
        if (["Figure", "Figura"].includes(node.name) && atributo(node, "alt") === undefined) {
          avisar(node, `<${node.name}> sem o atributo alt. Descreva a imagem (ou use alt="" se for decorativa).`);
        }
        if (["Equation", "Equacao"].includes(node.name) && atributo(node, "imgSrc") && !atributo(node, "alt")) {
          avisar(node, `<${node.name}> com imagem e sem alt. Escreva como a equação deve ser lida (ou use LaTeX: $$ ... $$).`);
        }
        if (node.name === "img" && atributo(node, "alt") === undefined) {
          avisar(node, "<img> sem o atributo alt.");
        }
      }
    });

    if (problemas.length) {
      const msg = `\n[LDA] Verificação de acessibilidade do conteúdo:\n  - ${problemas.join("\n  - ")}\n`;
      if (estrito) throw new Error(msg);
      console.warn(msg);
    }
  };
}
