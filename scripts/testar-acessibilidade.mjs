/**
 * Teste automatizado de acessibilidade.
 *   npm run test:a11y
 * 1. Gera o site (npm run build) — feito pelo script do package.json.
 * 2. Sobe um servidor local, abre as páginas no Chromium (Playwright) e roda o axe-core
 *    (regras WCAG 2.0/2.1/2.2 A e AA + boas práticas) em todos os temas e em dois tamanhos de tela.
 * 3. Testa comportamentos que o axe não cobre: teclado, foco, Esc, reflow em 320 px etc.
 * 4. Confere se todos os links internos levam a uma página e a uma âncora que existem.
 * Sai com código 1 se encontrar problemas (útil na integração contínua).
 */
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, normalize, relative, sep } from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const axeFonte = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const PORTA = 4329;
// Pasta do livro (LDA_BASE). O site é gerado para essa pasta, então o teste também o abre nela.
const PASTA_BASE = (process.env.LDA_BASE || "/").replace(/^\/?/, "/").replace(/\/?$/, "/");
const SERVIDOR = `http://localhost:${PORTA}`;
const BASE = SERVIDOR + PASTA_BASE.slice(0, -1);
const PAGINAS = ["/", "/capitulo-1/", "/pagina/", "/guia-de-recursos/", "/pesquisa/?q=exemplo", "/nao-existe/"];
const TEMAS = ["light", "dark", "cream", "sem-cores"];
const TELAS = [
  { nome: "desktop", width: 1440, height: 900 },
  { nome: "celular", width: 390, height: 844 },
];
const REGRAS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

const falhas = [];
const ok = (cond, msg) => {
  if (!cond) falhas.push(msg);
  console.log(`${cond ? "  ✓" : "  ✗"} ${msg}`);
};

async function axe(pagina, rotulo, contexto) {
  await pagina.addScriptTag({ content: axeFonte });
  const r = await pagina.evaluate(
    async ([regras, ctx]) => axe.run(ctx ? document.querySelector(ctx) : document, { runOnly: { type: "tag", values: regras } }),
    [REGRAS, contexto],
  );
  for (const v of r.violations) {
    falhas.push(`[axe] ${rotulo}: ${v.id} (${v.impact}) – ${v.help} – ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
  }
  console.log(`${r.violations.length ? "  ✗" : "  ✓"} axe ${rotulo}${r.violations.length ? `: ${r.violations.map((v) => v.id).join(", ")}` : ""}`);
}

async function novaPagina(navegador, { width, height }, prefs = {}) {
  const ctx = await navegador.newContext({ viewport: { width, height } });
  await ctx.addInitScript((p) => {
    if (sessionStorage.getItem("__init")) return;
    sessionStorage.setItem("__init", "1");
    localStorage.setItem("lda:tutorial-visto", "true");
    for (const [k, v] of Object.entries(p)) localStorage.setItem(k, v);
  }, prefs);
  const pagina = await ctx.newPage();
  pagina.on("pageerror", (e) => falhas.push(`[erro JS] ${pagina.url()}: ${e.message}`));
  return pagina;
}

const foco = (p) => p.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);

/** Servidor estático mínimo para a pasta dist/ (com a página 404 do livro). */
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
function servir() {
  const raiz = join(process.cwd(), "dist");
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
function paginasGeradas(pasta = join(process.cwd(), "dist")) {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? paginasGeradas(join(pasta, e.name)) : e.name.endsWith(".html") ? [join(pasta, e.name)] : [],
  );
}

/** Confere links internos e âncoras lendo o HTML gerado (sem navegador). */
function testarLinks() {
  const raiz = join(process.cwd(), "dist");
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
  console.log("\n0. Links internos e âncoras");
  testarLinks();

  const servidor = servir();
  try {
    // CHROMIUM_PATH: use um Chromium já instalado em vez do baixado por "npx playwright install"
    const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

    console.log("\n1. axe-core em todas as páginas, temas e tamanhos de tela");
    for (const tema of TEMAS) {
      for (const tela of TELAS) {
        const prefs = tema === "sem-cores" ? { "lda:sem-cores": "true" } : { "lda:tema": tema };
        const p = await novaPagina(navegador, tela, prefs);
        for (const caminho of PAGINAS) {
          await p.goto(BASE + caminho);
          await p.waitForLoadState("networkidle");
          await axe(p, `${caminho} [${tema}, ${tela.nome}]`);
        }
        await p.context().close();
      }
    }

    console.log("\n2. Painel Ajustes de leitura");
    {
      const p = await novaPagina(navegador, TELAS[0]);
      await p.goto(BASE + "/capitulo-1/");
      const botao = p.locator("[data-abrir-ajustes]");
      await botao.focus();
      await p.keyboard.press("Enter");
      ok((await botao.getAttribute("aria-expanded")) === "true", "aria-expanded=true ao abrir");
      await axe(p, "painel aberto (menu)", "#painel-ajustes");
      for (const [tela, titulo] of [["texto", "ajustes-texto-titulo"], ["tema", "ajustes-tema-titulo"], ["leitura", "ajustes-leitura-titulo"]]) {
        await p.locator(`[data-ir-para='${tela}']`).click();
        ok((await foco(p)) === titulo, `foco vai para o título da tela "${tela}"`);
        await axe(p, `painel tela ${tela}`, "#painel-ajustes");
        await p.locator(`[data-tela='${tela}'] [data-voltar]`).click();
        ok(await p.evaluate((t) => document.activeElement?.dataset.irPara === t, tela), `voltar devolve o foco à categoria "${tela}"`);
      }
      await p.keyboard.press("Escape");
      ok(await p.locator("#painel-ajustes").isHidden(), "Esc fecha o painel");
      ok(await p.evaluate(() => document.activeElement?.hasAttribute("data-abrir-ajustes")), "Esc devolve o foco ao botão");

      // Preferências persistem
      await botao.click();
      await p.locator("[data-ir-para='leitura']").click();
      await p.locator("[data-tela='leitura'] [data-alternar='semCores']").click();
      await p.locator("[data-ir-para='leitura']").click().catch(() => {});
      await p.reload();
      ok(await p.evaluate(() => document.documentElement.classList.contains("sem-cores")), "modo sem cores persiste após recarregar");
      await p.context().close();
    }

    console.log("\n3. Sumário móvel, busca no cabeçalho e tutorial");
    {
      const p = await novaPagina(navegador, TELAS[1]);
      await p.goto(BASE + "/capitulo-1/");
      await p.locator("[data-abrir-sumario]").click();
      ok(await p.locator("#sumario-movel").evaluate((d) => d.open), "sumário móvel abre como diálogo");
      await axe(p, "sumário móvel aberto");
      await p.keyboard.press("Escape");
      ok(await p.evaluate(() => document.activeElement?.hasAttribute("data-abrir-sumario")), "Esc fecha o sumário e devolve o foco");

      await p.locator("[data-abrir-busca]").click();
      ok((await foco(p)) === "busca-cabecalho-campo", "busca do cabeçalho recebe o foco ao abrir");
      await axe(p, "busca do cabeçalho aberta");
      await p.keyboard.press("Escape");
      ok(await p.evaluate(() => document.activeElement?.hasAttribute("data-abrir-busca")), "Esc fecha a busca e devolve o foco");
      await p.context().close();

      const ctx = await navegador.newContext({ viewport: TELAS[0] });
      const t = await ctx.newPage();
      await t.goto(BASE + "/");
      ok(await t.locator("#tutorial").evaluate((d) => d.open), "tutorial abre na primeira visita");
      for (let passo = 1; passo <= 5; passo++) {
        ok((await t.locator("#tutorial").getAttribute("aria-labelledby")) === `tutorial-passo-${passo}`, `tutorial nomeado pelo passo ${passo}`);
        ok((await foco(t)) === `tutorial-passo-${passo}`, `foco no título do passo ${passo}`);
        await axe(t, `tutorial passo ${passo}`);
        if (passo === 3) {
          await t.locator("[data-tutorial-ir='letras']").click();
          await axe(t, "tutorial passo 3 (espaçamento entre letras)");
          await t.locator("[data-tela-tutorial='letras'] [data-tutorial-voltar-menu]").click();
        }
        if (passo < 5) {
          await t.locator(`[data-passo='${passo}'] [data-tutorial-proximo]`).focus();
          await t.keyboard.press("Enter");
        }
      }
      await t.keyboard.press("Escape");
      ok(!(await t.locator("#tutorial").evaluate((d) => d.open)), "Esc fecha o tutorial");
      await t.waitForTimeout(100);
      await t.reload();
      ok(!(await t.locator("#tutorial").evaluate((d) => d.open)), "tutorial não reaparece depois de fechado");
      await ctx.close();
    }

    console.log("\n4. Reflow em 320 px com o maior tamanho de fonte (WCAG 1.4.10)");
    {
      const p = await novaPagina(navegador, { width: 320, height: 640 }, { "lda:fonte": "32", "lda:linhas": "3", "lda:letras": "0.12" });
      for (const caminho of PAGINAS) {
        await p.goto(BASE + caminho);
        const { sw, cw } = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        ok(sw <= cw, `${caminho} sem rolagem horizontal (${sw}px / ${cw}px)`);
      }
      await p.context().close();
    }

    console.log("\n4b. Cabeçalho fixo não cobre a janela (regra 0: no máximo 25% da altura)");
    {
      // Casos em que o cabeçalho cresce: texto em 32 px, janela baixa (celular deitado) e zoom de 400% (1280 px ÷ 4 = 320 px).
      const casos = [
        { nome: "320×568 com texto em 32 px", tela: { width: 320, height: 568 }, prefs: { "lda:fonte": "32", "lda:linhas": "3", "lda:letras": "0.12" } },
        { nome: "568×320 (celular deitado) com texto em 32 px", tela: { width: 568, height: 320 }, prefs: { "lda:fonte": "32" } },
        { nome: "320×256 (zoom de 400%)", tela: { width: 320, height: 256 }, prefs: {} },
        { nome: "1440×900 (padrão)", tela: { width: 1440, height: 900 }, prefs: {} },
      ];
      for (const caso of casos) {
        const p = await novaPagina(navegador, caso.tela, caso.prefs);
        for (const caminho of PAGINAS.filter((c) => !c.includes("pesquisa"))) {
          await p.goto(BASE + caminho);
          await p.waitForTimeout(150);
          const r = await p.evaluate(() => {
            const c = document.querySelector("[data-cabecalho]");
            if (!c) return null;
            const caixa = c.getBoundingClientRect();
            const conteudo = document.querySelector("#conteudo")?.getBoundingClientRect();
            return {
              posicao: getComputedStyle(c).position,
              altura: Math.round(caixa.height),
              janela: innerHeight,
              inicioConteudo: conteudo ? Math.round(conteudo.top) : null,
              fixoVar: getComputedStyle(document.documentElement).getPropertyValue("--lda-cabecalho-fixo").trim(),
            };
          });
          if (!r) continue; // página sem cabeçalho (404)
          const cabe = r.altura <= r.janela * 0.25;
          const rotulo = `${caso.nome} · ${caminho}`;
          ok(r.posicao === (cabe ? "fixed" : "absolute"), `${rotulo}: cabeçalho de ${r.altura}px numa janela de ${r.janela}px fica ${r.posicao} (esperado: ${cabe ? "fixed" : "absolute"})`);
          ok(r.inicioConteudo === null || r.inicioConteudo >= r.altura - 1, `${rotulo}: o conteúdo começa abaixo do cabeçalho (${r.inicioConteudo}px ≥ ${r.altura}px)`);
          // Depois de rolar, um cabeçalho solto sai da tela e não cobre mais nada
          await p.evaluate((h) => scrollTo(0, h), r.altura + 40);
          await p.waitForTimeout(80);
          const depois = await p.evaluate(() => {
            const c = document.querySelector("[data-cabecalho]").getBoundingClientRect();
            return { fundo: Math.round(c.bottom), rolou: scrollY };
          });
          if (!cabe && depois.rolou > 0) ok(depois.fundo <= 0, `${rotulo}: ao rolar, o cabeçalho solto sai da janela`);
        }
        await p.context().close();
      }
    }

    console.log("\n5. Estrutura, títulos de página e busca");
    {
      const p = await novaPagina(navegador, TELAS[0]);
      const titulos = new Set();
      for (const caminho of PAGINAS) {
        await p.goto(BASE + caminho);
        const titulo = await p.title();
        ok(!titulos.has(titulo), `título único em ${caminho}: "${titulo}"`);
        titulos.add(titulo);
        const dup = await p.evaluate(() => {
          const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
          return ids.filter((id, i) => ids.indexOf(id) !== i);
        });
        ok(dup.length === 0, `${caminho} sem ids duplicados${dup.length ? `: ${dup.join(", ")}` : ""}`);
      }
      await p.goto(BASE + "/pesquisa/?q=(");
      await p.waitForLoadState("networkidle");
      ok(/resultado/i.test((await p.locator("[data-status-busca]").textContent()) ?? ""), "busca por \"(\" funciona (texto puro, sem erro)");
      await p.goto(BASE + "/pesquisa/?q=subsecao");
      await p.waitForLoadState("networkidle");
      ok((await p.locator("[data-resultados] li").count()) > 0, "busca ignora acentos (\"subsecao\" encontra \"Subseção\")");

      await p.goto(BASE + "/capitulo-1/");
      await p.keyboard.press("Tab");
      ok((await p.evaluate(() => document.activeElement?.getAttribute("href"))) === "#conteudo", "primeiro Tab chega ao link \"Pular para o conteúdo\"");
      await p.locator("#lateral-capitulo-1 a").nth(1).click();
      ok((await foco(p)) === "subsecao-12", "link do sumário leva o foco à seção certa (subsecao-12)");
      await p.context().close();
    }

    await navegador.close();
  } finally {
    servidor.close();
  }

  console.log(`\n${falhas.length ? `✗ ${falhas.length} problema(s):\n- ${falhas.join("\n- ")}` : "✓ Nenhum problema encontrado."}`);
  process.exit(falhas.length ? 1 : 0);
}

main();
