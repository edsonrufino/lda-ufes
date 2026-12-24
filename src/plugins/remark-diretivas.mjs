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
 *   :termo[palavra]                palavra explicada em conteudo/glossario.yaml
 *   :semquebra[NBR 9050]           trecho que não quebra de linha em telas maiores
 *   @fig-ciclo, @tab-x, @eq-x      referência a uma figura, tabela ou equação (vira "Figura 2.1")
 *
 * Figuras, tabelas e equações são numeradas automaticamente (ver numeracao.mjs).
 *
 * Também permite usar só o nome da imagem: ![texto alternativo](ciclo.svg) procura o arquivo
 * em conteudo/imagens.
 *
 * As classes CSS usadas aqui (lda-*) ficam em src/styles/partes/blocos.css.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { acharTermo } from "../lib/glossario.mjs";
import GithubSlugger from "github-slugger";
import { capituloDoArquivo, indiceDoLivro, PREFIXOS } from "./numeracao.mjs";

const PASTA_IMAGENS = path.join(process.cwd(), "conteudo", "imagens");

const BIBLIOGRAFIA = path.join(process.cwd(), "conteudo", "referencias.bib");
let chavesCache = { mtime: 0, chaves: new Set() };
/** Chaves das referências em conteudo/referencias.bib (ex.: freire1996). */
function chavesDaBibliografia() {
  if (!existsSync(BIBLIOGRAFIA)) return undefined;
  const mtime = statSync(BIBLIOGRAFIA).mtimeMs;
  if (mtime !== chavesCache.mtime) {
    const texto = readFileSync(BIBLIOGRAFIA, "utf8");
    chavesCache = { mtime, chaves: new Set([...texto.matchAll(/@\w+\s*\{\s*([^,\s]+)\s*,/g)].map((m) => m[1])) };
  }
  return chavesCache.chaves;
}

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

    // Numeração: os blocos deste capítulo, na ordem do texto, já com o número no livro.
    const livro = indiceDoLivro();
    const capitulo = capituloDoArquivo(arquivo);
    const numerados = livro.porCapitulo.get(capitulo) ?? [];
    let proximo = 0;
    const numerar = (node) => {
      const item = numerados[proximo];
      if (item?.tipo !== node.name) return undefined;
      proximo++;
      if (item.id && livro.repetidos.has(item.id)) {
        avisar(node, `O identificador #${item.id} é usado em mais de um lugar do livro. Cada figura, tabela ou equação precisa de um nome único.`);
      }
      return item;
    };
    const legenda = (item, rotulo) => [
      ...(item ? [{ type: "lda", data: { hName: "span", hProperties: { className: ["lda-rotulo"] } }, children: [texto(item.rotulo)] }] : []),
      ...(item && rotulo ? [texto(" – ")] : []),
      ...(rotulo ?? []),
    ];

    const visitar = (node, pai, indice) => {
      if (node.type === "image") corrigirCaminhoImagem(node, arquivo);

      if (node.type === "textDirective" || node.type === "leafDirective") {
        if (node.type === "textDirective" && node.name === "destaque") {
          node.data = { hName: "strong", hProperties: { className: ["lda-destaque"] } };
        } else if (node.type === "textDirective" && node.name === "termo") {
          const nome = node.attributes?.nome || textoDe(node);
          const verbete = acharTermo(nome);
          if (verbete) {
            node.data = { hName: "button", hProperties: { type: "button", className: ["termo"], popovertarget: verbete.id } };
          } else {
            avisar(node, `O termo "${nome}" não está em conteudo/glossario.yaml. Ele foi mantido como texto comum.`);
            node.data = { hName: "span" };
          }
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
          const item = numerar(node);
          novo = elemento(
            "figure",
            [
              ...(imagem ? [imagem] : []),
              ...(descricao.length
                ? [elemento("details", [paragrafo("summary", [texto("Ver descrição detalhada da imagem")]), ...descricao], { className: ["lda-descricao"] })]
                : []),
              ...(rotulo || item ? [paragrafo("figcaption", legenda(item, rotulo), { className: ["lda-legenda"] })] : []),
            ],
            { className: ["lda-figura"], id },
          );
          node.data = { ...node.data, figura: true };
        } else if (node.name === "tabela") {
          const item = numerar(node);
          const idLegenda = id ? `${id}-titulo` : undefined;
          if (!corpo.some((c) => c.type === "table")) avisar(node, ":::tabela sem tabela dentro do bloco.");
          if (!rotulo) avisar(node, ":::tabela sem título. Escreva o título entre colchetes: :::tabela[Título da tabela]");
          novo = elemento(
            "div",
            [...(rotulo || item ? [paragrafo("caption", legenda(item, rotulo), { id: idLegenda, className: ["lda-legenda"] })] : []), ...corpo],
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
          const item = numerar(node);
          novo = elemento(
            "figure",
            [
              elemento("div", corpo, { className: ["lda-equacao-formula"] }),
              ...(item ? [paragrafo("figcaption", legenda(item), { className: ["lda-legenda"] })] : []),
            ],
            { className: ["lda-equacao"], id },
          );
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

    // Referências cruzadas: @fig-ciclo -> link "Figura 2.1"
    const REFERENCIA = /(^|[^\w@.])@((fig|tab|eq)-[\w-]*\w)/g;
    const referenciar = (node) => {
      if (!node.children || node.type === "link" || node.type === "code" || node.type === "inlineCode") return;
      const novos = [];
      let mudou = false;
      for (const filho of node.children) {
        if (filho.type !== "text" || !filho.value.includes("@")) {
          referenciar(filho);
          novos.push(filho);
          continue;
        }
        let ultimo = 0;
        for (const m of filho.value.matchAll(REFERENCIA)) {
          const alvo = livro.porId.get(m[2]);
          if (!alvo) {
            avisar(filho, `Referência @${m[2]} não encontrada. Confira se existe um bloco :::${PREFIXOS[m[3]]} com {#${m[2]}}.`);
            continue;
          }
          const inicio = m.index + m[1].length;
          if (inicio > ultimo) novos.push(texto(filho.value.slice(ultimo, inicio)));
          const url = alvo.capitulo === capitulo ? `#${m[2]}` : `../${alvo.capitulo}/#${m[2]}`;
          novos.push({ type: "link", url, children: [texto(alvo.rotulo)] });
          ultimo = inicio + m[2].length + 1;
          mudou = true;
        }
        if (ultimo < filho.value.length) novos.push(ultimo ? texto(filho.value.slice(ultimo)) : filho);
      }
      if (mudou) node.children = novos;
    };
    referenciar(tree);

    // Citações [@chave]: avisa sobre chaves que não estão no referencias.bib
    const chaves = chavesDaBibliografia();
    const conferirCitacoes = (node) => {
      if (node.type === "code" || node.type === "inlineCode") return;
      if (node.type === "text") {
        for (const grupo of node.value.matchAll(/\[([^\]]*@[^\]]*)\]/g)) {
          for (const m of grupo[1].matchAll(/(?:^|[\s;])-?@([\w:.#$%&\-+?<>~/]+)/g)) {
            const chave = m[1].replace(/[.,;:]+$/, "");
            if (/^(fig|tab|eq)-/.test(chave)) continue;
            if (!chaves) avisar(node, `Citação [@${chave}] sem o arquivo conteudo/referencias.bib.`);
            else if (!chaves.has(chave)) avisar(node, `Citação [@${chave}] não encontrada em conteudo/referencias.bib.`);
          }
        }
      }
      (node.children || []).forEach(conferirCitacoes);
    };
    conferirCitacoes(tree);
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
