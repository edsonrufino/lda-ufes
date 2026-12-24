/**
 * Teste automatizado de acessibilidade.
 *   npm run test:a11y
 * 1. Gera o site (npm run build) — feito pelo script do package.json.
 * 2. Confere se todos os links internos levam a uma página e a uma âncora que existem.
 * 3. Sobe um servidor local, abre as páginas no Chromium (Playwright) e roda o axe-core
 *    (regras WCAG 2.0/2.1/2.2 A e AA + boas práticas) nos temas claro, escuro e de alto contraste.
 * 4. Testa o que o axe não cobre: teclado, foco, Esc, busca, leitura em voz alta, letra em 200%,
 *    tamanho dos botões, barra fixa e uso sem JavaScript.
 * Os comportamentos (ajustes, sumário, busca...) são testados com o livro de exemplo, que vem com o modelo.
 * Num livro com outros capítulos, o teste confere as páginas, os links, as telas e as cores.
 * Sai com código 1 se encontrar problemas (útil na integração contínua).
 */
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, normalize, relative, sep } from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { conferirTemas } from "../src/plugins/conferir-temas.mjs";

const require = createRequire(import.meta.url);
const axeFonte = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const PORTA = Number(process.env.LDA_PORTA) || 4329;
// Pasta do livro (LDA_BASE). O site é gerado para essa pasta, então o teste também o abre nela.
const PASTA_BASE = (process.env.LDA_BASE || "/").replace(/^\/?/, "/").replace(/\/?$/, "/");
const SERVIDOR = `http://localhost:${PORTA}`;
const BASE = SERVIDOR + PASTA_BASE.slice(0, -1);
const DIST = join(process.cwd(), "dist");
const CAPITULOS_DE_EXEMPLO = ["capitulo-1", "capitulo-2", "pagina", "guia-de-recursos"];
const LIVRO_DE_EXEMPLO = CAPITULOS_DE_EXEMPLO.every((c) => existsSync(join(DIST, c, "index.html")));
const CAPITULOS = LIVRO_DE_EXEMPLO
  ? CAPITULOS_DE_EXEMPLO
  : readdirSync(DIST, { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(DIST, e.name, "index.html"))).map((e) => e.name);
const PAGINAS = ["/", ...CAPITULOS.map((c) => `/${c}/`), "/nao-existe/"];
// Um capítulo e uma palavra dele, para abrir os painéis e a busca em qualquer livro.
const CAPITULO = `/${CAPITULOS[0]}/`;
const PALAVRA = LIVRO_DE_EXEMPLO ? "exemplo" : CAPITULOS[0].split("-").sort((a, b) => b.length - a.length)[0];
const TEMAS = ["claro", "escuro", "contraste"];
const TELAS = [
  { nome: "computador", width: 1440, height: 900 },
  { nome: "celular", width: 390, height: 844 },
];
const REGRAS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
// Pior caso de leitura: letra em 200% com os espaçamentos amplos.
const AMPLIADO = { tamanho: "200", entrelinha: "ampla", espacamento: "amplo" };

const falhas = [];
/** Cada parte do teste guarda suas linhas, para rodarem em paralelo sem embaralhar a saída. */
function relatorio(titulo) {
  const linhas = [`\n${titulo}`];
  const ok = (cond, msg) => {
    if (!cond) falhas.push(msg);
    linhas.push(`${cond ? "  ✓" : "  ✗"} ${msg}`);
    return cond;
  };
  return { linhas, ok };
}

async function axe(pagina, rotulo, r, contexto) {
  if (!(await pagina.evaluate(() => Boolean(window.axe)))) await pagina.addScriptTag({ content: axeFonte });
  const res = await pagina.evaluate(
    async ([regras, ctx]) => window.axe.run(ctx ? document.querySelector(ctx) : document, { runOnly: { type: "tag", values: regras } }),
    [REGRAS, contexto],
  );
  for (const v of res.violations) {
    falhas.push(`[axe] ${rotulo}: ${v.id} (${v.impact}) – ${v.help} – ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
  }
  r.linhas.push(`${res.violations.length ? "  ✗" : "  ✓"} axe ${rotulo}${res.violations.length ? `: ${res.violations.map((v) => v.id).join(", ")}` : ""}`);
}

/** Voz de mentira: o navegador de teste não tem vozes instaladas. */
const VOZ_FALSA = () => {
  window.__faladas = [];
  window.SpeechSynthesisUtterance = class {
    constructor(t) { this.text = t; }
  };
  Object.defineProperty(window, "speechSynthesis", {
    value: {
      speak(u) { window.__faladas.push(u.text); setTimeout(() => u.onboundary?.({ name: "word", charIndex: 0, charLength: 2 }), 30); },
      cancel() {},
      getVoices: () => [],
      addEventListener() {},
    },
  });
};

async function novaPagina(navegador, { width, height }, { ajustes, visto = true, js = true } = {}) {
  const ctx = await navegador.newContext({ viewport: { width, height }, javaScriptEnabled: js, reducedMotion: "reduce" });
  await ctx.addInitScript(VOZ_FALSA);
  await ctx.addInitScript(
    ([aj, v, base]) => {
      if (sessionStorage.getItem("__init")) return;
      sessionStorage.setItem("__init", "1");
      if (v) localStorage.setItem("lda:estado:" + base, JSON.stringify({ bvVisto: true }));
      if (aj) localStorage.setItem("lda:ajustes", JSON.stringify(aj));
    },
    [ajustes, visto, PASTA_BASE],
  );
  const pagina = await ctx.newPage();
  pagina.setDefaultTimeout(10000);
  pagina.on("pageerror", (e) => falhas.push(`[erro JS] ${pagina.url()}: ${e.message}`));
  return pagina;
}

const ir = async (p, caminho) => {
  await p.goto(BASE + caminho);
  await p.waitForLoadState("networkidle");
};
const focoEm = (p, seletor) => p.evaluate((s) => Boolean(document.activeElement?.matches(s)), seletor);
const semRolagemLateral = (p) => p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
/** Controles visíveis menores que 44×44 px (links no meio de um texto ficam de fora). */
const alvosPequenos = (p) =>
  p.evaluate(() =>
    [...document.querySelectorAll("button:not(.termo), .botao, .botao-cab, select, input[type=search], .opcoes label, summary, .sumario a, .cab-titulo")]
      .filter((el) => {
        const c = el.getBoundingClientRect();
        return c.width && c.height && (c.width < 43.5 || c.height < 43.5);
      })
      .map((el) => `${el.tagName.toLowerCase()}.${el.className} "${el.textContent.trim().slice(0, 30)}"`),
  );

/** Abre o painel Buscar, procura e espera a resposta. */
async function buscarNoPainel(p, termo) {
  if (!(await p.locator("#dlg-busca").evaluate((d) => d.open))) await p.locator("[data-barra] [data-abrir='dlg-busca']").click();
  await p.locator("#busca-campo").fill(termo);
  // Troca o aviso por um sinal e espera a busca escrever o dela, junto com os resultados.
  await p.locator("[data-busca-estado]").evaluate((e) => { e.textContent = "esperando"; });
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => document.querySelector("[data-busca-estado]").textContent !== "esperando");
  return { n: await p.locator("[data-busca-resultados] li").count(), estado: await p.locator("[data-busca-estado]").textContent() };
}

async function testarAxe(navegador) {
  return Promise.all(
    TEMAS.flatMap((tema) =>
      TELAS.map(async (tela) => {
        const r = relatorio(`1. axe-core · tema ${tema} · ${tela.nome}`);
        const p = await novaPagina(navegador, tela, { ajustes: { tema } });
        for (const caminho of PAGINAS) {
          await ir(p, caminho);
          await axe(p, `${caminho} [${tema}, ${tela.nome}]`, r);
        }
        await ir(p, `${CAPITULO}?busca=${PALAVRA}`);
        // Fora do livro de exemplo, só a barra da busca: ela pode cobrir parte de um botão até a pessoa rolar.
        await axe(p, `termo destacado [${tema}, ${tela.nome}]`, r, LIVRO_DE_EXEMPLO ? undefined : "[data-navegador]");
        await buscarNoPainel(p, PALAVRA);
        await axe(p, `resultados da busca [${tema}, ${tela.nome}]`, r, "#dlg-busca");
        await p.context().close();
        return r;
      }),
    ),
  );
}

async function testarAjustes(navegador) {
  const r = relatorio("2. Ajustes de leitura");
  const p = await novaPagina(navegador, TELAS[0]);
  await ir(p, "/capitulo-1/");
  const botao = p.locator("[data-barra] [data-abrir='dlg-ajustes']");
  await botao.focus();
  await p.keyboard.press("Enter");
  r.ok(await p.locator("#dlg-ajustes").evaluate((d) => d.open), "abre pelo teclado, como diálogo");
  await p.locator("#dlg-ajustes summary").click();
  await axe(p, "ajustes abertos", r, "#dlg-ajustes");
  await p.locator("#dlg-ajustes label:has(input[value='150'])").click();
  await p.locator("#dlg-ajustes label:has(input[value='escuro'])").click();
  r.ok(await p.evaluate(() => document.documentElement.dataset.tamanho === "150" && document.documentElement.dataset.tema === "escuro"), "tamanho e cores mudam na hora");
  await p.locator("#dlg-ajustes [data-padrao]").click();
  r.ok(await p.evaluate(() => document.documentElement.dataset.tamanho === "100"), "\"Voltar ao padrão\" volta a 100%");
  await p.getByRole("button", { name: "Desfazer" }).click();
  r.ok(await p.evaluate(() => document.documentElement.dataset.tamanho === "150"), "\"Desfazer\" traz os ajustes de volta");
  await p.keyboard.press("Escape");
  r.ok(await focoEm(p, "[data-barra] [data-abrir='dlg-ajustes']"), "Esc fecha e devolve o foco ao botão");
  await p.reload();
  r.ok(await p.evaluate(() => document.documentElement.dataset.tamanho === "150"), "ajustes continuam depois de recarregar");
  await p.context().close();
  return r;
}

async function testarSumario(navegador) {
  const r = relatorio("3. Sumário, teclado e foco");
  const p = await novaPagina(navegador, TELAS[1]);
  await ir(p, "/capitulo-1/");
  r.ok(!(await p.locator("#dlg-sumario").evaluate((d) => d.open)), "o sumário não abre sozinho");
  await p.keyboard.press("Tab");
  r.ok(await focoEm(p, ".pular"), "o primeiro Tab chega a \"Pular para o conteúdo\"");
  await p.keyboard.press("Enter");
  r.ok(await focoEm(p, "#conteudo"), "o link leva o foco ao conteúdo");
  await p.locator("[data-barra] [data-abrir='dlg-sumario']").click();
  r.ok(await p.locator("#dlg-sumario").evaluate((d) => d.open), "abre como diálogo");
  const abertos = () => p.locator("#dlg-sumario .sum-expandir[aria-expanded='true']").count();
  r.ok((await abertos()) === 1, "só o capítulo atual mostra as seções");
  await p.locator("#dlg-sumario [data-cap='capitulo-2'] .sum-expandir").click();
  r.ok((await abertos()) === 1, "abrir outro capítulo fecha o anterior");
  await axe(p, "sumário aberto", r);
  await p.keyboard.press("Escape");
  r.ok(await focoEm(p, "[data-barra] [data-abrir='dlg-sumario']"), "Esc fecha e devolve o foco");
  await p.locator("[data-barra] [data-abrir='dlg-sumario']").click();
  await p.locator("#dlg-sumario [data-cap='capitulo-1'] .sum-secoes a").nth(1).click();
  r.ok(await focoEm(p, "#subsecao-12"), "link de seção no mesmo capítulo leva o foco ao título");
  r.ok(!(await p.locator("#dlg-sumario").evaluate((d) => d.open)), "e o sumário fecha");
  await p.context().close();
  return r;
}

async function testarBoasVindas(navegador) {
  const r = relatorio("4. Boas-vindas");
  const p = await novaPagina(navegador, TELAS[1], { visto: false });
  await ir(p, "/");
  const aberta = () => p.locator("#dlg-bv").evaluate((d) => d.open);
  r.ok(await aberta(), "abrem na primeira visita");
  r.ok(await focoEm(p, "#bv-t1"), "foco no título do passo 1");
  await axe(p, "boas-vindas passo 1", r);
  await p.locator("#dlg-bv [data-bv='avancar']").click();
  r.ok(await focoEm(p, "#bv-t2"), "foco no título do passo 2");
  await axe(p, "boas-vindas passo 2", r);
  await p.locator("[data-bv-sumario]").click();
  r.ok(!(await aberta()) && (await p.locator("#dlg-sumario").evaluate((d) => d.open)), "\"Ver o sumário\" fecha a janela e abre o sumário");
  await p.keyboard.press("Escape");
  await p.reload();
  r.ok(!(await aberta()), "não voltam na visita seguinte");
  await p.locator("[data-barra] [data-abrir='dlg-ajustes']").click();
  await p.locator("[data-rever-bv]").click();
  r.ok(await aberta(), "\"Rever as boas-vindas\" abre de novo");
  await p.context().close();
  return r;
}

async function testarBusca(navegador) {
  const r = relatorio("5. Busca e continuar de onde parou");
  const p = await novaPagina(navegador, { width: 390, height: 844 });
  await ir(p, "/capitulo-2/");
  await p.evaluate(() => scrollTo(0, 400));
  await p.waitForTimeout(500);
  await ir(p, "/");
  r.ok(await p.locator("[data-continuar]").isVisible(), "a capa oferece continuar de onde parou");
  await p.locator("[data-continuar-link]").click();
  await p.waitForLoadState("networkidle");
  r.ok((await p.evaluate(() => scrollY)) > 100, "continuar leva ao trecho");

  const endereco = p.url();
  const botaoBuscar = p.locator("button[data-abrir='dlg-busca']").first();
  await botaoBuscar.focus();
  await p.keyboard.press("Enter");
  r.ok((await focoEm(p, "#busca-campo")) && p.url() === endereco, "Buscar abre um painel na mesma página, com o foco no campo");
  await p.keyboard.press("Escape");
  r.ok(await focoEm(p, "button[data-abrir='dlg-busca']"), "Esc fecha e devolve o foco ao botão");
  r.ok(/trecho|duas letras/i.test((await buscarNoPainel(p, "(")).estado), "busca por \"(\" não dá erro");
  r.ok((await buscarNoPainel(p, "subsecao")).n > 0, "ignora acentos (\"subsecao\" encontra \"Subseção\")");
  r.ok((await buscarNoPainel(p, "subsessao")).n > 0, "tolera erro de digitação (\"subsessao\")");
  await p.locator("[data-busca-resultados] a[href*='/capitulo-1/']").first().click();
  await p.waitForLoadState("networkidle");
  const nav = p.locator("[data-navegador]");
  r.ok((await nav.isVisible()) && p.url().includes("/capitulo-1/"), "o resultado de outro capítulo abre com os controles do termo");
  r.ok(await p.evaluate(() => CSS.highlights.has("busca-atual")), "o termo fica destacado");
  const posicao = async () => (await p.locator("[data-nav-estado]").textContent()).match(/(\d+) de (\d+)/);
  const antes = await posicao();
  await p.locator("[data-nav='proxima']").click();
  const depois = await posicao();
  r.ok(Number(antes[2]) === 1 || antes[1] !== depois[1], `"Próxima" avança (${antes[0]} → ${depois[0]})`);
  await axe(p, "capítulo com termo buscado", r);
  r.ok(await p.locator("[data-nav='voltar']").isVisible(), "oferece voltar para onde eu estava");
  await nav.locator("[data-abrir='dlg-busca']").click();
  const reabriu = await p.locator("[data-busca-resultados] li").first().waitFor({ timeout: 5000 }).then(() => true, () => false);
  r.ok(reabriu, "\"Resultados\" reabre o painel com a mesma busca");
  await buscarNoPainel(p, "texto");
  const marca = await p.evaluate(() => { window.__mesma = true; return location.pathname; });
  await p.locator(`[data-busca-resultados] a[href*='${marca}']`).first().click();
  await p.waitForTimeout(200);
  r.ok((await p.evaluate(() => window.__mesma === true && !document.querySelector("dialog[open]"))) && /“texto”/.test(await p.locator("[data-nav-estado]").textContent()), "um resultado do mesmo capítulo leva ao trecho sem recarregar");
  await p.goBack();
  await p.waitForTimeout(200);
  r.ok(!/“texto”/.test(await p.locator("[data-nav-estado]").textContent()), "o botão Voltar do navegador traz a busca anterior");
  await p.locator("[data-nav='limpar']").click();
  r.ok((await nav.isHidden()) && !(await p.evaluate(() => CSS.highlights.has("busca-atual"))), "\"Fechar\" tira o destaque");
  await p.context().close();
  return r;
}

async function testarLeituraEGlossario(navegador) {
  const r = relatorio("6. Leitura em voz alta e glossário");
  const p = await novaPagina(navegador, TELAS[0]);
  await ir(p, "/guia-de-recursos/");
  r.ok((await p.evaluate(() => window.__faladas.length)) === 0, "nada é lido antes de apertar Ouvir");
  const ouvir = p.locator("[data-tts='alternar']");
  await ouvir.click();
  await p.waitForTimeout(150);
  r.ok((await ouvir.textContent()).includes("Pausar"), "o botão vira Pausar");
  r.ok(await p.evaluate(() => window.__faladas.length === 1 && CSS.highlights.has("tts-frase") && CSS.highlights.has("tts-palavra")), "frase e palavra ficam realçadas");
  await ouvir.click();
  r.ok((await ouvir.textContent()).includes("Continuar"), "pausa e oferece Continuar");
  await p.locator("[data-tts='parar']").click();
  r.ok(await p.evaluate(() => !CSS.highlights.has("tts-frase")), "Parar tira o realce");

  const termo = p.locator(".termo").first();
  await termo.focus();
  await p.keyboard.press("Enter");
  r.ok(await p.locator(".glossario:popover-open").isVisible(), "o termo abre a explicação pelo teclado");
  await axe(p, "glossário aberto", r);
  await p.keyboard.press("Escape");
  r.ok((await p.locator(".glossario:popover-open").count()) === 0, "Esc fecha a explicação");
  await p.context().close();
  return r;
}

/** VLibras de mentira: mesmo protocolo do oficial (abre pelo VLibrasWidget.open, traduz cliques no <body>). */
const VLIBRAS_FALSO = `(() => {
  const w = window.VLibrasWidget = Object.assign({ path: "" }, window.VLibrasWidget);
  window.__traduzidos = [];
  let raiz;
  w.open = () => {
    if (!raiz) {
      raiz = document.createElement("div");
      raiz.id = "vlibras-app-root";
      raiz.attachShadow({ mode: "open" }).innerHTML = '<button aria-label="Fechar">x</button>';
      document.body.append(raiz);
      document.body.addEventListener("click", (e) => {
        if (e.__vlibrasSyntheticClick || raiz.dataset.active !== "true" || raiz.contains(e.target)) return;
        e.preventDefault(); e.stopPropagation();
        window.__traduzidos.push(getSelection().toString().trim() || e.target.innerText);
      }, true);
      setTimeout(() => { window.vlibras = { config: { baseUrl: "x" }, stop() {}, translateAndPlay: (t) => window.__traduzidos.push(t) }; }, 100);
    }
    raiz.dataset.active = "true";
  };
})();`;

/** Texto justificado (D21, D35): o livro separa as sílabas sem mudar o que se lê, ouve, busca ou copia. */
async function testarJustificado(navegador) {
  const r = relatorio("6a. Texto justificado e separação de sílabas");
  const H = "\u00AD";
  const texto = (p) => p.locator("[data-artigo]").evaluate((a) => a.textContent.replace(/\s+/g, " "));
  const marcas = async (p) => (await texto(p)).split(H).length - 1;
  const alinhamento = (p) => p.locator(".texto p:not([class])").first().evaluate((e) => getComputedStyle(e).textAlign);
  const realce = (p) => p.evaluate(() => [...(CSS.highlights.get("busca-atual") ?? [])].map(String).join("").replaceAll("\u00AD", ""));

  const p = await novaPagina(navegador, TELAS[0], { ajustes: { alinhamento: "esquerda" } });
  await ir(p, "/guia-de-recursos/?busca=descrição");
  const original = await texto(p);
  const buscado = await realce(p);
  r.ok(!original.includes(H), "à esquerda, o texto não tem marcas de divisão");
  const escolher = async (valor) => {
    await p.locator("[data-barra] [data-abrir='dlg-ajustes']").click();
    await p.locator("#dlg-ajustes details").evaluate((d) => { d.open = true; });
    await p.locator(`#dlg-ajustes label:has(input[value='${valor}'])`).click();
    await p.waitForTimeout(400);
    const previa = await p.locator("#dlg-ajustes .previa-texto").textContent();
    await p.keyboard.press("Escape");
    return previa;
  };
  const previa = await escolher("justificado");
  r.ok((await alinhamento(p)) === "justify" && (await marcas(p)) > 50, `justificado, as palavras podem ser divididas (${await marcas(p)} pontos)`);
  r.ok(previa.includes(H), "a prévia dos Ajustes mostra o mesmo resultado");
  r.ok((await texto(p)).replaceAll(H, "") === original, "o texto continua igual, letra por letra");
  r.ok(await p.evaluate((h) => ![...document.querySelectorAll("code, .katex, .termo, .lda-sem-quebra")].some((e) => e.textContent.includes(h)), H), "código, fórmulas e termos ficam inteiros");
  r.ok(buscado && (await realce(p)) === buscado, `o realce da busca continua na mesma palavra ("${buscado}")`);
  const copiado = await p.evaluate(() => {
    const alvo = [...document.querySelectorAll(".texto p")].find((e) => e.textContent.length > 100 && e.textContent.includes("\u00AD"));
    getSelection().selectAllChildren(alvo);
    const dados = new DataTransfer();
    alvo.dispatchEvent(new ClipboardEvent("copy", { clipboardData: dados, bubbles: true, cancelable: true }));
    return dados.getData("text/plain") + dados.getData("text/html");
  });
  r.ok(copiado.length > 200 && !copiado.includes(H), "quem copia recebe o texto sem as marcas");
  await p.evaluate(() => { getSelection().removeAllRanges(); scrollTo(0, 0); });
  await p.locator("[data-tts='alternar']").click();
  await p.waitForTimeout(150);
  r.ok(await p.evaluate((h) => window.__faladas.length > 0 && !window.__faladas.join("").includes(h), H), "a voz recebe as palavras inteiras");
  await p.locator("[data-tts='parar']").click();
  await escolher("esquerda");
  r.ok((await texto(p)) === original, "de volta à esquerda, o texto original é devolvido");
  await p.context().close();

  const c = await novaPagina(navegador, TELAS[1], { ajustes: { alinhamento: "justificado", tamanho: "150" } });
  await ir(c, "/guia-de-recursos/");
  r.ok((await alinhamento(c)) !== "justify" && (await marcas(c)) === 0, "em linhas curtas (celular, letra a 150%), o texto fica à esquerda");
  await c.setViewportSize({ width: 1200, height: 900 });
  await c.waitForTimeout(400);
  r.ok((await alinhamento(c)) === "justify" && (await marcas(c)) > 50, "com espaço, volta a ficar justificado");
  await c.context().close();
  return r;
}

/** O conferidor que avisa sobre erros de edição em temas.css. */
function testarConferidorDeTemas() {
  const r = relatorio("9. Conferência de temas.css");
  const css = readFileSync("src/styles/temas.css", "utf8");
  const problemas = conferirTemas(css);
  r.ok(problemas.length === 0, `as cores dos três temas têm contraste suficiente${problemas.length ? `: ${problemas.join(" ")}` : ""}`);
  const casos = [
    ["chave apagada", (t) => t.replace(/\}\s*$/, "")],
    ["ponto e vírgula esquecido", (t) => t.replace(/(--fundo: #\w+);/, "$1")],
    ["cor que falta em um tema", (t) => t.replace(/(data-cores="escuro"[\s\S]*?)--primaria: #\w+;/, "$1")],
    ["nome escrito errado", (t) => t.replace(/(data-cores="escuro"[\s\S]*?)--borda:/, "$1--bordas:")],
    ["contraste baixo", (t) => t.replace(/--tinta: #\w+;/, "--tinta: #aaaaaa;")],
  ];
  for (const [nome, estragar] of casos) {
    const estragado = estragar(css);
    r.ok(estragado !== css && conferirTemas(estragado).length > 0, `avisa sobre ${nome}`);
  }
  return r;
}

async function testarLibras(navegador) {
  const r = relatorio("6b. Glossário em Libras (VLibras)");
  const p = await novaPagina(navegador, TELAS[0]);
  let noAr = false;
  let pedidos = 0;
  await p.route(/vlibras\.gov\.br/, (rota) => {
    pedidos++;
    return noAr ? rota.fulfill({ contentType: "text/javascript", body: VLIBRAS_FALSO }) : rota.abort();
  });
  await ir(p, "/guia-de-recursos/");
  const termo = p.locator(".termo").first();
  const nome = (await termo.textContent()).trim();
  const abrir = async () => {
    await termo.focus();
    await p.keyboard.press("Enter");
    await p.locator(".glossario:popover-open [data-libras]").focus();
    await p.keyboard.press("Enter");
  };
  await termo.click();
  r.ok(pedidos === 0, "nada é pedido ao VLibras antes de apertar o botão");
  await p.keyboard.press("Escape");
  await abrir();
  const aviso = p.locator(".glossario:popover-open [data-libras-aviso]");
  await aviso.getByText("Não foi possível").waitFor({ timeout: 3000 }).catch(() => {});
  r.ok((await aviso.textContent()).includes("Não foi possível"), "sem conexão, o erro aparece na caixa do termo");
  await axe(p, "glossário com erro do VLibras", r);
  await p.keyboard.press("Escape");

  noAr = true;
  await abrir();
  await p.waitForFunction(() => window.__traduzidos?.length, null, { timeout: 5000 }).catch(() => {});
  r.ok((await p.evaluate(() => window.__traduzidos?.join("|"))) === nome, `só o termo vai para a tradução: "${nome}"`);
  r.ok(await p.evaluate(() => document.activeElement.id === "vlibras-app-root"), "o foco vai para o painel do VLibras");
  await p.locator("main h1").click();
  await p.locator("[data-barra] [data-abrir='dlg-sumario']").click();
  r.ok(await p.locator("#dlg-sumario").isVisible(), "com o painel aberto, os botões do livro continuam funcionando");
  await p.keyboard.press("Escape");
  r.ok((await p.evaluate(() => window.__traduzidos.length)) === 1, "clicar no texto não traduz");
  await p.locator("main h1").selectText();
  await p.locator("main h1").dispatchEvent("click");
  r.ok((await p.evaluate(() => window.__traduzidos.length)) === 2, "um trecho selecionado é traduzido");
  await p.evaluate(() => {
    getSelection().removeAllRanges();
    document.querySelector("#vlibras-app-root").shadowRoot.querySelector("button").focus();
  });
  await p.keyboard.press("Escape");
  await p.waitForTimeout(100);
  r.ok(await p.evaluate(() => document.querySelector("#vlibras-app-root").dataset.active === "false"), "Esc fecha o painel");
  r.ok(await termo.evaluate((el) => el === document.activeElement), "ao fechar, o foco volta para a palavra");
  await p.context().close();
  return r;
}

async function testarTelas(navegador) {
  const casos = [
    { nome: "320×568 ampliado", tela: { width: 320, height: 568 }, ajustes: AMPLIADO },
    { nome: "568×320 (celular deitado) ampliado", tela: { width: 568, height: 320 }, ajustes: AMPLIADO },
    { nome: "320×256 (zoom de 400%)", tela: { width: 320, height: 256 } },
    { nome: "390×844", tela: { width: 390, height: 844 } },
    { nome: "768×1024 ampliado", tela: { width: 768, height: 1024 }, ajustes: AMPLIADO },
    { nome: "1440×900", tela: { width: 1440, height: 900 } },
  ];
  return Promise.all(
    casos.map(async (caso) => {
      const r = relatorio(`7. Tela ${caso.nome}: sem rolagem lateral, alvos de 44 px e barras fixas de até 25%`);
      const p = await novaPagina(navegador, caso.tela, { ajustes: caso.ajustes });
      for (const caminho of PAGINAS.slice(0, -1)) {
        await ir(p, caminho);
        r.ok(await semRolagemLateral(p), `${caso.nome} · ${caminho}: sem rolagem lateral`);
        const pequenos = await alvosPequenos(p);
        r.ok(pequenos.length === 0, `${caso.nome} · ${caminho}: alvos com 44 px${pequenos.length ? ` – ${pequenos.slice(0, 3).join("; ")}` : ""}`);
        const c = await p.evaluate(() => {
          const barra = document.querySelector("[data-barra]");
          const fixas = [document.querySelector("[data-cabecalho]"), barra].filter((e) => getComputedStyle(e).position !== "static");
          return {
            nomes: fixas.map((e) => (e === barra ? "ferramentas" : "título")).join(" e ") || "nenhuma",
            altura: fixas.reduce((soma, e) => soma + e.offsetHeight, 0),
            janela: innerHeight,
            cortados: [...barra.querySelectorAll(".botao-cab")].filter((b) => b.scrollWidth > b.clientWidth).length,
          };
        });
        r.ok(c.altura <= c.janela * 0.25, `${caso.nome} · ${caminho}: barras fixas (${c.nomes}) somam ${c.altura}px em ${c.janela}px`);
        r.ok(c.cortados === 0, `${caso.nome} · ${caminho}: nomes inteiros nos botões da barra`);
      }
      for (const dialogo of ["dlg-sumario", "dlg-busca", "dlg-ajustes"]) {
        await ir(p, CAPITULO);
        await p.locator(`[data-barra] [data-abrir='${dialogo}']`).click();
        if (dialogo === "dlg-busca") await buscarNoPainel(p, LIVRO_DE_EXEMPLO ? "subsessao" : PALAVRA);
        const pequenos = await alvosPequenos(p);
        r.ok(await p.locator(`#${dialogo}`).evaluate((d) => d.scrollWidth <= d.clientWidth), `${caso.nome} · ${dialogo}: sem rolagem lateral`);
        r.ok(pequenos.length === 0, `${caso.nome} · ${dialogo}: alvos com 44 px${pequenos.length ? ` – ${pequenos.slice(0, 3).join("; ")}` : ""}`);
      }
      await p.context().close();
      return r;
    }),
  );
}

async function testarBarra(navegador) {
  const caminho = LIVRO_DE_EXEMPLO ? "/guia-de-recursos/" : CAPITULO;
  const estado = (p) =>
    p.evaluate(() => {
      const c = document.querySelector("[data-cabecalho]").getBoundingClientRect();
      const b = document.querySelector("[data-barra]").getBoundingClientRect();
      return { titulo: c.bottom > 1, barra: Math.abs(b.bottom - innerHeight) < 1 };
    });
  const rolar = async (p, y) => {
    await p.mouse.wheel(0, y);
    await p.waitForTimeout(120);
  };
  return Promise.all(
    TELAS.map(async (tela) => {
      const r = relatorio(`9. Barra de baixo e título que recolhe (${tela.nome})`);
      const p = await novaPagina(navegador, tela);
      await ir(p, caminho);
      const ordem = [];
      for (let i = 0; i < 5; i++) {
        await p.keyboard.press("Tab");
        ordem.push(await p.evaluate(() => document.activeElement.textContent.trim()));
      }
      r.ok(
        /^Pular/.test(ordem[0]) && ordem.slice(2).join() === "Sumário,Buscar,Ajustes",
        `teclado: ${ordem.join(" → ")}, antes do texto`,
      );

      // Só há o que recolher se o capítulo for mais alto que a janela.
      const rola = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight > 800);
      if (rola) {
        await ir(p, caminho);
        await p.mouse.move(tela.width / 2, tela.height / 2);
        r.ok((await estado(p)).titulo, "ao abrir, o título está à vista");
        await rolar(p, 500);
        let e = await estado(p);
        r.ok(!e.titulo && e.barra, "ao rolar para baixo, o título sai e a barra fica");
        await rolar(p, -70);
        r.ok(!(await estado(p)).titulo, "voltar duas ou três linhas para reler não traz o título por cima delas");
        await rolar(p, -100);
        r.ok((await estado(p)).titulo, "ao rolar para cima, o título volta");
        await rolar(p, 200);
        await p.locator("[data-barra] [data-abrir='dlg-sumario']").focus();
        await p.keyboard.press("Shift+Tab");
        e = await estado(p);
        r.ok(e.titulo && (await p.evaluate(() => document.activeElement.classList.contains("cab-titulo"))), "o título volta quando recebe o foco do teclado");
      }

      // Foco nunca escondido atrás das barras (WCAG 2.4.11), para a frente e para trás.
      await ir(p, caminho);
      const encobertos = new Set();
      let paradas = 0;
      for (const tecla of ["Tab", "Shift+Tab"]) {
        for (let i = 0; i < 80; i++) {
          await p.keyboard.press(tecla);
          const s = await p.evaluate(() => {
            const a = document.activeElement;
            if (a === document.body) return "fim";
            if (a.closest("[data-barra], [data-cabecalho], .pular")) return "";
            const f = a.getBoundingClientRect();
            const c = document.querySelector("[data-cabecalho]").getBoundingClientRect();
            const b = document.querySelector("[data-barra]").getBoundingClientRect();
            const coberto = f.top < c.bottom - 1 || f.bottom > b.top + 1;
            return coberto && f.height < b.top - c.bottom ? `!${(a.getAttribute("aria-label") || a.textContent).trim().slice(0, 30)}` : "";
          });
          if (s === "fim") break;
          paradas++;
          if (s) encobertos.add(s.slice(1));
        }
      }
      r.ok(encobertos.size === 0, `foco inteiro à vista em ${paradas} paradas do teclado${encobertos.size ? ` – encobertos: ${[...encobertos].slice(0, 4).join("; ")}` : ""}`);

      await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await p.waitForTimeout(120);
      r.ok(
        await p.evaluate(() => document.querySelector(".rodape").getBoundingClientRect().bottom <= document.querySelector("[data-barra]").getBoundingClientRect().top + 1),
        "o fim da página não fica atrás da barra",
      );

      if (rola) {
        await ir(p, `${caminho}?titulo=fixo`);
        await p.mouse.move(tela.width / 2, tela.height / 2);
        await rolar(p, 500);
        r.ok((await estado(p)).titulo && !p.url().includes("titulo="), "versão de teste: com ?titulo=fixo, o título fica sempre à vista");
      }
      await p.context().close();
      return r;
    }),
  );
}

async function testarEstrutura(navegador) {
  const r = relatorio("8. Estrutura e uso sem JavaScript");
  // O CSS das fórmulas precisa ser da mesma versão do KaTeX que gera o HTML; senão, os expoentes saem do tamanho errado.
  if (LIVRO_DE_EXEMPLO) {
    const f = await novaPagina(navegador, TELAS[0]);
    await ir(f, "/guia-de-recursos/");
    r.ok(
      await f.evaluate(() => {
        const tamanho = (e) => parseFloat(getComputedStyle(e).fontSize);
        const expoentes = [...document.querySelectorAll(".katex .msupsub .mtight")];
        return expoentes.length > 0 && expoentes.every((e) => tamanho(e) < tamanho(e.closest(".katex")) * 0.8);
      }),
      "nas fórmulas, os expoentes são menores que o texto",
    );
    await f.context().close();
  }
  const p = await novaPagina(navegador, TELAS[0]);
  const titulos = new Set();
  for (const caminho of PAGINAS) {
    await ir(p, caminho);
    const titulo = await p.title();
    r.ok(!titulos.has(titulo), `título único em ${caminho}: "${titulo}"`);
    titulos.add(titulo);
    const dup = await p.evaluate(() => {
      const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
      return ids.filter((id, i) => ids.indexOf(id) !== i);
    });
    r.ok(dup.length === 0, `${caminho} sem ids duplicados${dup.length ? `: ${dup.join(", ")}` : ""}`);
  }
  await p.context().close();
  const s = await novaPagina(navegador, TELAS[1], { js: false });
  await s.goto(BASE + CAPITULO);
  r.ok((await s.locator("main h1").isVisible()) && (await s.locator(".so-com-js").first().isHidden()), "sem JavaScript, o texto aparece e os botões que não funcionariam somem");
  await s.locator("[data-barra] a[data-abrir='dlg-sumario']").click();
  r.ok(await s.locator("#capa-sumario").isVisible(), "sem JavaScript, \"Sumário\" leva ao sumário da capa");
  await s.context().close();
  return r;
}

/** Servidor estático mínimo para a pasta dist/ (com a página 404 do livro). */
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
function servir() {
  const raiz = DIST;
  return createServer((req, res) => {
    let caminho = decodeURIComponent(new URL(req.url, SERVIDOR).pathname);
    caminho = caminho.startsWith(PASTA_BASE) ? "/" + caminho.slice(PASTA_BASE.length) : "/__fora_do_livro__";
    caminho = normalize(caminho).replace(/^(\.\.[/\\])+/, "");
    let arquivo = join(raiz, caminho);
    if (existsSync(arquivo) && statSync(arquivo).isDirectory()) arquivo = join(arquivo, "index.html");
    const achou = existsSync(arquivo);
    res.writeHead(achou ? 200 : 404, { "Content-Type": TIPOS[achou ? extname(arquivo) : ".html"] ?? "application/octet-stream" });
    res.end(readFileSync(achou ? arquivo : join(raiz, "404.html")));
  }).listen(PORTA);
}

/** Todos os arquivos .html da pasta dist/. */
function paginasGeradas(pasta = DIST) {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? paginasGeradas(join(pasta, e.name)) : e.name.endsWith(".html") ? [join(pasta, e.name)] : [],
  );
}

/** Confere links internos e âncoras lendo o HTML gerado (sem navegador). */
function testarLinks(ok) {
  const raiz = DIST;
  const base = PASTA_BASE;
  const html = new Map();
  for (const arquivo of paginasGeradas()) {
    const rota = "/" + relative(raiz, arquivo).split(sep).join("/").replace(/index\.html$/, "");
    html.set(rota, readFileSync(arquivo, "utf8"));
  }
  const ids = new Map([...html].map(([rota, h]) => [rota, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
  let total = 0;
  for (const [rota, h] of html) {
    if (rota === "/404.html") continue;
    for (const [, bruto] of h.matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
      const href = bruto.replace(/&amp;/g, "&");
      if (/^(https?:|mailto:|tel:|javascript:)/i.test(href)) continue;
      total++;
      const alvo = new URL(href, `http://x${base}${rota.slice(1)}`);
      let caminho = decodeURIComponent(alvo.pathname);
      if (!caminho.startsWith(base)) {
        falhas.push(`[link] ${rota}: "${href}" aponta para fora do livro (${base})`);
        continue;
      }
      caminho = "/" + caminho.slice(base.length);
      if (!caminho.endsWith("/") && !extname(caminho)) caminho += "/";
      const ancora = decodeURIComponent(alvo.hash.slice(1));
      if (!html.has(caminho) && !existsSync(join(raiz, caminho))) falhas.push(`[link] ${rota}: "${href}" leva a uma página que não existe`);
      else if (ancora && !ids.get(caminho)?.has(ancora)) falhas.push(`[link] ${rota}: "${href}" leva a uma âncora que não existe`);
    }
  }
  const quebrados = falhas.filter((f) => f.startsWith("[link]")).length;
  ok(quebrados === 0, `${total} links internos verificados${quebrados ? ` – ${quebrados} quebrado(s)` : ""}`);
}

async function main() {
  const links = relatorio("0. Links internos e âncoras");
  testarLinks(links.ok);
  console.log(links.linhas.join("\n"));

  const servidor = servir();
  try {
    // CHROMIUM_PATH: use um Chromium já instalado em vez do baixado por "npx playwright install"
    const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    const doModelo = [testarAjustes, testarSumario, testarBoasVindas, testarBusca, testarLeituraEGlossario, testarJustificado, testarLibras];
    const partes = [testarAxe, ...(LIVRO_DE_EXEMPLO ? doModelo : []), testarTelas, testarBarra, testarEstrutura, testarConferidorDeTemas].filter(
      // LDA_PARTES=Axe,Telas roda só essas partes. Com outra LDA_PORTA, dá para rodar as demais ao mesmo tempo.
      (parte) => !process.env.LDA_PARTES || process.env.LDA_PARTES.split(",").includes(parte.name.replace("testar", "")),
    );
    if (!LIVRO_DE_EXEMPLO) console.log("\nOs capítulos de exemplo não estão no livro: as ferramentas de leitura já foram testadas no modelo e ficam de fora.");
    const resultados = await Promise.all(
      partes.map(async (parte) =>
        Promise.resolve(parte(navegador)).catch((e) => {
          falhas.push(`[${parte.name}] ${e.message.split("\n").slice(0, 4).join(" ")}`);
          return [];
        }),
      ),
    );
    for (const r of resultados.flat()) console.log(r.linhas.join("\n"));
    await navegador.close();
  } finally {
    servidor.close();
  }

  console.log(`\n${falhas.length ? `✗ ${falhas.length} problema(s):\n- ${falhas.join("\n- ")}` : "✓ Nenhum problema encontrado."}`);
  process.exit(falhas.length ? 1 : 0);
}

main();
