/**
 * remark-diretivas
 *
 * Transforma as marcações do "Markdown do LDA" em HTML acessível, já na conversão do texto
 * (e não em componentes visuais). Assim, o mesmo resultado pode ser aproveitado por outros
 * formatos no futuro (EPUB, PDF).
 *
 * Blocos (três dois-pontos no início e no fim):
 *   :::nota                        observação complementar
 *   :::informacao / :::atencao / :::sucesso / :::cuidado
 *   :::atividade[Atividade 1]      atividade com título
 *   :::citacao{fonte="Autor, ano"} citação longa
 *   :::figura[Legenda]{#fig-id}    imagem + legenda (+ descrição detalhada opcional)
 *   :::tabela[Título]{#tab-id}     tabela com título
 *   :::equacao{#eq-id}             equação em destaque
 *
 * No meio do texto:
 *   :destaque[texto]               ênfase na cor do livro
 *   :semquebra[NBR 9050]           trecho que não quebra de linha em telas maiores
 *
 * Também permite usar só o nome da imagem: ![texto alternativo](ciclo.svg) procura o arquivo
 * em conteudo/imagens.
 *
 * As classes CSS usadas aqui (lda-*) ficam em src/styles/global.css.
 */
import path from "node:path";
import GithubSlugger from "github-slugger";

const PASTA_IMAGENS = path.join(process.cwd(), "conteudo", "imagens");

const CAIXAS = {
  informacao: "Informação",
  atencao: "Atenção",
  sucesso: "Sucesso",
  cuidado: "Cuidado",
};

export const BLOCOS = ["nota", ...Object.keys(CAIXAS), "atividade", "citacao", "figura", "tabela", "equacao"];
export const TRECHOS = ["destaque", "semquebra"];

const textoDe = (n) => (typeof n.value === "string" ? n.value : (n.children || []).map(textoDe).join(""));
const semAcentos = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Nó mdast que vira um elemento HTML qualquer. */
const elemento = (tag, children = [], props = {}) => ({
  type: "lda",
  data: { hName: tag, hProperties: props },
  children,
});
const paragrafo = (tag, children, props = {}) => ({ type: "paragraph", data: { hName: tag, hProperties: props }, children });
const texto = (value) => ({ type: "text", value });

/** Separa o rótulo ([...]) do restante do conteúdo do bloco. */
function separarRotulo(node) {
  const [primeiro, ...resto] = node.children;
  if (primeiro?.data?.directiveLabel) return { rotulo: primeiro.children, corpo: resto };
  return { rotulo: undefined, corpo: node.children };
}

/** Texto original de uma marcação desconhecida, para não sumir com o conteúdo. */
function comoTexto(node) {
  const rotulo = node.children?.length ? `[${textoDe(node)}]` : "";
  return texto(`:${node.name}${rotulo}`);
}

function corrigirCaminhoImagem(node, arquivo) {
  const url = node.url || "";
  if (!url || /^([a-z]+:|\/|\.\.?\/|#)/i.test(url) || !arquivo) return;
  const destino = path.join(PASTA_IMAGENS, url.replace(/^(conteudo\/)?imagens\//, ""));
  node.url = path.relative(path.dirname(arquivo), destino).split(path.sep).join("/");
}

export default function remarkDiretivas() {
  return (tree, file) => {
    const arquivo = file.path || file.history?.[0];
    const nomeArquivo = arquivo ? path.relative(process.cwd(), arquivo) : "arquivo";
    const slugger = new GithubSlugger();
    const avisos = (file.data.avisosLda ||= []);
    const avisar = (node, msg) => avisos.push({ linha: node?.position?.start?.line, msg });

    const visitar = (node, pai, indice) => {
      if (node.type === "image") corrigirCaminhoImagem(node, arquivo);

      if (node.type === "textDirective" || node.type === "leafDirective") {
        if (node.type === "textDirective" && node.name === "destaque") {
          node.data = { hName: "strong", hProperties: { className: ["lda-destaque"] } };
        } else if (node.type === "textDirective" && node.name === "semquebra") {
          node.data = { hName: "span", hProperties: { className: ["lda-sem-quebra"] } };
        } else {
          // Algo como "10:30" ou "nota:exemplo" no meio do texto: devolve como texto comum.
          if (node.type === "leafDirective") avisar(node, `Marcação "::${node.name}" desconhecida. Ela foi mantida como texto.`);
          pai.children[indice] =
            node.type === "leafDirective" ? { type: "paragraph", children: [texto(`::${node.name}`)] } : comoTexto(node);
          return;
        }
      }

      if (node.type === "containerDirective") {
        const id = node.attributes?.id;
        const { rotulo, corpo } = separarRotulo(node);
        let novo;

        if (node.name === "nota") {
          const titulo = rotulo ?? [texto("Nota")];
          novo = elemento("aside", [paragrafo("p", titulo, { className: ["lda-titulo-bloco"] }), ...corpo], {
            className: ["lda-nota"],
            ariaLabel: textoDe({ children: titulo }),
          });
        } else if (node.name in CAIXAS) {
          const titulo = rotulo ?? [texto(CAIXAS[node.name])];
          novo = elemento("div", [paragrafo("p", titulo, { className: ["lda-titulo-bloco"] }), ...corpo], {
            className: ["lda-caixa", `lda-caixa-${node.name}`],
            role: "note",
          });
        } else if (node.name === "atividade") {
          const titulo = rotulo ?? [texto("Atividade")];
          // O prefixo "lda-atividade-" tira o título da atividade do sumário (ver src/lib/livro.ts).
          const idTitulo = `lda-atividade-${id ?? slugger.slug(semAcentos(textoDe({ children: titulo })))}`;
          novo = elemento(
            "section",
            [paragrafo("h3", titulo, { id: idTitulo, className: ["lda-atividade-titulo"] }), elemento("div", corpo, { className: ["lda-atividade-corpo"] })],
            { className: ["lda-atividade"], ariaLabelledBy: idTitulo },
          );
        } else if (node.name === "citacao") {
          const fonte = node.attributes?.fonte;
          novo = elemento(
            "figure",
            [elemento("blockquote", corpo), ...(fonte ? [paragrafo("figcaption", [texto(`— ${fonte}`)])] : [])],
            { className: ["lda-citacao"] },
          );
        } else if (node.name === "figura") {
          // A primeira imagem é a figura; o restante do conteúdo é a descrição detalhada.
          let imagem;
          const descricao = [];
          for (const filho of corpo) {
            const img = filho.type === "paragraph" && filho.children.find((c) => c.type === "image");
            if (!imagem && img) {
              imagem = img;
              corrigirCaminhoImagem(img, arquivo);
            } else descricao.push(filho);
          }
          if (node.attributes?.descricao) descricao.push({ type: "paragraph", children: [texto(node.attributes.descricao)] });
          if (!imagem) avisar(node, ":::figura sem imagem. Coloque a imagem dentro do bloco: ![texto alternativo](arquivo.png)");
          novo = elemento(
            "figure",
            [
              ...(imagem ? [imagem] : []),
              ...(descricao.length
                ? [elemento("details", [paragrafo("summary", [texto("Ver descrição detalhada da imagem")]), ...descricao], { className: ["lda-descricao"] })]
                : []),
              ...(rotulo ? [paragrafo("figcaption", rotulo, { className: ["lda-legenda"] })] : []),
            ],
            { className: ["lda-figura"], id },
          );
          node.data = { ...node.data, figura: true };
        } else if (node.name === "tabela") {
          const idLegenda = id ? `${id}-titulo` : undefined;
          if (!corpo.some((c) => c.type === "table")) avisar(node, ":::tabela sem tabela dentro do bloco.");
          if (!rotulo) avisar(node, ":::tabela sem título. Escreva o título entre colchetes: :::tabela[Título da tabela]");
          novo = elemento(
            "div",
            [...(rotulo ? [paragrafo("caption", rotulo, { id: idLegenda, className: ["lda-legenda"] })] : []), ...corpo],
            {
              className: ["lda-tabela"],
              id,
              tabIndex: 0,
              role: "region",
              ...(idLegenda ? { ariaLabelledBy: idLegenda } : { ariaLabel: "Tabela" }),
              dataLdaTabela: "",
            },
          );
        } else if (node.name === "equacao") {
          if (!corpo.some((c) => c.type === "math")) avisar(node, ":::equacao sem fórmula. Escreva a fórmula entre $$ e $$ dentro do bloco.");
          novo = elemento("figure", [elemento("div", corpo, { className: ["lda-equacao-formula"] })], { className: ["lda-equacao"], id });
        } else {
          avisar(node, `Bloco ":::${node.name}" desconhecido. Os blocos disponíveis são: ${BLOCOS.join(", ")}.`);
          novo = elemento("div", corpo);
        }

        novo.position = node.position;
        novo.attributes = node.attributes;
        novo.name = node.name;
        pai.children[indice] = novo;
        node = novo;
      }

      (node.children || []).forEach((filho, i) => visitar(filho, node, i));
    };

    tree.children.forEach((filho, i) => visitar(filho, tree, i));
    file.data.arquivoLda = nomeArquivo;
  };
}

/**
 * Coloca o título de cada :::tabela dentro da própria <table>, como <caption>
 * (no Markdown não há como escrevê-lo lá dentro).
 */
export function rehypeLegendaTabela() {
  return (tree) => {
    const visitar = (node) => {
      if (node.type === "element" && node.properties && "dataLdaTabela" in node.properties) {
        delete node.properties.dataLdaTabela;
        const legenda = node.children.find((c) => c.type === "element" && c.tagName === "caption");
        const tabela = node.children.find((c) => c.type === "element" && c.tagName === "table");
        if (legenda && tabela) {
          node.children = node.children.filter((c) => c !== legenda);
          tabela.children.unshift(legenda);
        }
      }
      (node.children || []).forEach(visitar);
    };
    visitar(tree);
  };
}
