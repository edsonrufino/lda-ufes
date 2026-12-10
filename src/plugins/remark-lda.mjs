/**
 * remark-lda
 *
 * Verificações de acessibilidade do conteúdo: avisa no terminal sobre imagens sem texto
 * alternativo, níveis de título pulados, links com texto genérico e problemas nas marcações
 * ::: (estes vindos de remark-diretivas). Com a variável LDA_ESTRITO=1 os avisos viram erros
 * e interrompem a geração do livro.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

const TEXTO_LINK_GENERICO = /^(clique aqui|aqui|link|saiba mais|leia mais|veja|acesse)$/i;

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

/**
 * Nos arquivos .md, o texto chega aqui sem o cabeçalho (---). Este é o número de linhas que
 * precisam ser somadas para que o aviso aponte a linha certa do arquivo.
 */
function linhasDoCabecalho(arquivo, corpo) {
  try {
    const original = readFileSync(arquivo, "utf8");
    if (original === corpo || !original.startsWith("---")) return 0;
    const fim = original.indexOf("\n---", 3);
    if (fim < 0) return 0;
    const antes = original.slice(0, original.indexOf("\n", fim + 1) + 1);
    const resto = original.slice(antes.length);
    const deslocamento = antes.split("\n").length - 1;
    // O corpo pode ter perdido linhas em branco do início.
    const branco = resto.length - resto.trimStart().length;
    const linhasBranco = resto.slice(0, branco).split("\n").length - 1;
    return corpo.trimStart() === corpo ? deslocamento + linhasBranco : deslocamento;
  } catch {
    return 0;
  }
}

export default function remarkLda() {
  return (tree, file) => {
    const arquivo = path.relative(process.cwd(), file.path || file.history?.[0] || "arquivo");
    const estrito = process.env.LDA_ESTRITO === "1";
    const problemas = [];
    const extra = file.path ? linhasDoCabecalho(file.path, String(file.value ?? "")) : 0;
    const local = (linha) => (linha ? `:${linha + extra}` : "");
    const avisar = (node, msg) => problemas.push(`${arquivo}${local(node?.position?.start?.line)}  ${msg}`);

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
        avisar(node, `Imagem "${path.basename(node.url)}" sem texto alternativo. Descreva-a em ![descrição](arquivo). Se for apenas decorativa, ignore este aviso.`);
      }
      if (node.type === "link") {
        const t = textoDe(node).trim();
        if (!t) avisar(node, `Link para "${node.url}" sem texto.`);
        else if (TEXTO_LINK_GENERICO.test(t)) avisar(node, `Link com texto genérico ("${t}"). Diga para onde o link leva.`);
      }
      if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
        if (node.name === "img" && atributo(node, "alt") === undefined) {
          avisar(node, "<img> sem o atributo alt.");
        }
      }
    });

    for (const { linha, msg } of file.data.avisosLda || []) {
      problemas.push(`${arquivo}${local(linha)}  ${msg}`);
    }

    if (problemas.length) {
      const msg = `\n[LDA] Verificação de acessibilidade do conteúdo:\n  - ${problemas.join("\n  - ")}\n`;
      if (estrito) throw new Error(msg);
      console.warn(msg);
    }
  };
}
