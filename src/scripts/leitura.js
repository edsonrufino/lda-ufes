// Leitura: ajustes, barras fixas (regra 0), sumário, boas-vindas, leitura em voz alta,
// continuar de onde parou e o termo buscado dentro do capítulo.
import { $, $$, lerGuardado, guardar, normalizar, HIFEN_OPCIONAL } from './comum.js';
import { prepararBusca } from './busca.js';

const raiz = document.documentElement;
const corpo = document.body;
const BASE = corpo.dataset.base;
const CAPITULO = corpo.dataset.capitulo || '';
const PADRAO = { tamanho: '100', fonte: 'atkinson', entrelinha: 'padrao', espacamento: 'padrao', tema: 'auto', alinhamento: 'esquerda' };
const ESCALA = { 100: 1, 115: 1.15, 130: 1.3, 150: 1.5, 175: 1.75, 200: 2 };
const CHAVE_AJUSTES = 'lda:ajustes';
// Cada livro (pasta) guarda a sua posição de leitura.
const CHAVE = 'lda:estado:' + BASE;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)');

// Para os testes com pessoas: ?titulo=fixo deixa o título sempre à vista, até fechar a aba; ?titulo=recolhe desfaz.
const parametros = new URLSearchParams(location.search);
if (parametros.has('titulo')) {
  guardar('lda:teste-titulo', parametros.get('titulo'), 'sessionStorage');
  parametros.delete('titulo');
  history.replaceState(null, '', location.pathname + (parametros.size ? '?' + parametros : '') + location.hash);
}
const TITULO_FIXO = lerGuardado('lda:teste-titulo', '', 'sessionStorage') === 'fixo';

let ajustes = { ...PADRAO, ...lerGuardado(CHAVE_AJUSTES, {}) };
const estado = lerGuardado(CHAVE, {});
const salvar = () => guardar(CHAVE, estado);

// ---------------------------------------------------------------- blocos de texto
// Parágrafos, títulos, itens etc. ganham um número estável: serve para continuar de onde parou,
// para a leitura em voz alta e para a busca.
const SELETOR = 'h1,h2,h3,h4,h5,h6,p,li,figcaption,caption,blockquote,th,td,dt,dd';
const artigo = $('[data-artigo]');
const blocos = artigo
  ? $$(SELETOR, artigo).filter((el) => !el.querySelector(SELETOR) && !el.closest('[data-tocador], nav, pre, .katex, .lda-equacao-formula, [data-navegador]'))
  : [];
blocos.forEach((el, i) => {
  el.dataset.bloco = String(i);
  if (!el.id) el.id = 'trecho-' + i;
});
const secaoDe = (bloco) => {
  let titulo = '';
  for (const h of $$('h2', artigo)) {
    if (h === bloco || h.compareDocumentPosition(bloco) & Node.DOCUMENT_POSITION_FOLLOWING) titulo = h.textContent.trim();
  }
  return titulo;
};

// ---------------------------------------------------------------- ajustes
function aplicarAjustes() {
  for (const [k, v] of Object.entries(ajustes)) raiz.setAttribute('data-' + k, v);
  $$('[data-ajuste]').forEach((inp) => { inp.checked = inp.value === ajustes[inp.dataset.ajuste]; });
  medirLargura();
  regra0();
  atualizarHifens();
}
// O separador de sílabas só é carregado quando alguém escolhe o texto justificado.
let hifens;
function atualizarHifens() {
  const ligar = ajustes.alinhamento === 'justificado' && raiz.dataset.linha !== 'curta';
  if (!hifens) {
    // Se o arquivo não carregar, vale a hifenização do navegador (preferencias.css).
    if (ligar) import('./hifenizacao.js').then((m) => { hifens = m; manterLeitura(atualizarHifens); }, () => {});
    return;
  }
  if (ligar) hifens.hifenizar();
  else hifens.desfazer();
  // Mudar o texto de um nó desfaz os realces que estavam nele.
  realcarBusca();
  tts.realcarFrase();
}
const gravarAjustes = () => guardar(CHAVE_AJUSTES, ajustes);
document.addEventListener('change', (e) => {
  const inp = e.target.closest('[data-ajuste]');
  if (!inp) return;
  ajustes[inp.dataset.ajuste] = inp.value;
  gravarAjustes();
  manterLeitura(aplicarAjustes);
});
function avisar(texto, desfazer) {
  $$('[data-aviso-ajustes]').forEach((av) => {
    const s = document.createElement('span');
    s.textContent = texto;
    av.replaceChildren(s);
    if (desfazer) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'botao';
      b.textContent = 'Desfazer';
      b.addEventListener('click', desfazer);
      av.append(b);
    }
  });
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-padrao]')) {
    const antes = { ...ajustes };
    ajustes = { ...PADRAO };
    gravarAjustes();
    aplicarAjustes();
    avisar('Os ajustes voltaram ao padrão.', () => {
      ajustes = antes;
      gravarAjustes();
      aplicarAjustes();
      avisar('Seus ajustes anteriores voltaram.');
    });
  }
  if (e.target.closest('[data-rever-bv]')) {
    fecharDialogos();
    abrirBoasVindas();
  }
});

// A interface se reorganiza pela largura medida em "letras", pela altura e pelo tamanho do texto (1.4.10).
function medirLargura() {
  const larg = innerWidth / (16 * (ESCALA[ajustes.tamanho] || 1));
  raiz.setAttribute('data-largura', larg >= 64 ? 'larga' : 'estreita');
  raiz.setAttribute('data-porte', larg < 40 ? 'pequeno' : larg < 64 ? 'medio' : 'grande');
  raiz.setAttribute('data-altura', innerHeight < 480 ? 'baixa' : 'normal');
  raiz.setAttribute('data-linha', letrasPorLinha() < 35 ? 'curta' : 'normal');
}
// Em linhas curtas, nem separando as sílabas o texto justificado fica sem buracos: ele volta para a esquerda.
function letrasPorLinha() {
  const p = $('.texto p:not([class])');
  if (!p) return Infinity;
  const e = getComputedStyle(p);
  const px = (v) => parseFloat(v) || 0;
  // Em média, uma letra ocupa metade do tamanho da fonte, e há um espaço a cada seis letras.
  return p.clientWidth / (px(e.fontSize) * 0.49 + px(e.letterSpacing) + px(e.wordSpacing) / 6);
}

// ---------------------------------------------------------------- regra 0
// Barras fixas só ficam fixas enquanto, somadas, ocupam até 25% da altura da janela.
// Prioridade: barra de baixo, navegador da busca (quando aberto) e, por último, o título.
function regra0() {
  const ordem = ['[data-barra]', '[data-navegador]', '.cabecalho'];
  const nav = $('[data-navegador]');
  let usado = 0;
  let topo = 0;
  let barra = 0;
  ordem.forEach((sel) => {
    const el = $(sel);
    if (!el) return;
    el.classList.remove('solto');
    if (el === nav && marcaNavegador.parentNode) devolverNavegador();
    if (el.hidden || getComputedStyle(el).display === 'none') return;
    const h = el.getBoundingClientRect().height;
    const nomeCortado = sel === '[data-barra]' && $$('.botao-cab', el).some((b) => b.scrollWidth > b.clientWidth);
    if (nomeCortado || usado + h > innerHeight * 0.25) {
      el.classList.add('solto');
      if (el === nav) navegadorNoTexto();
      return;
    }
    usado += h;
    if (sel === '.cabecalho') topo = h;
    if (sel === '[data-barra]') barra = h;
  });
  raiz.style.setProperty('--altura-topo', topo + 'px');
  raiz.style.setProperty('--altura-barra', barra + 'px');
  const navFixo = nav && !nav.hidden && !nav.classList.contains('solto') ? nav.offsetHeight : 0;
  raiz.style.setProperty('--altura-nav', navFixo + 'px');
}
// Quando o navegador da busca não cabe como barra, ele vai para o texto, logo depois do trecho encontrado.
const marcaNavegador = document.createComment('navegador da busca');
function mover(acao) {
  const nav = $('[data-navegador]');
  const foco = nav.contains(document.activeElement) ? document.activeElement : null;
  acao(nav);
  if (foco) foco.focus({ preventScroll: true });
}
function navegadorNoTexto() {
  const at = busca.achados[busca.atual];
  if (!at) return;
  const depois = at.bloco.closest('ul, ol, figure, table, .lda-nota, .lda-caixa, .lda-atividade') || at.bloco;
  mover((nav) => {
    if (!marcaNavegador.parentNode) nav.before(marcaNavegador);
    depois.after(nav);
  });
}
function devolverNavegador() {
  if (marcaNavegador.parentNode) mover((nav) => marcaNavegador.replaceWith(nav));
}
const medida = (nome) => parseFloat(raiz.style.getPropertyValue(nome)) || 0;
const alturaTopo = () => medida('--altura-topo');
/** Quanto da janela está coberto embaixo: barra de ferramentas e controles da busca. */
const alturaBase = () => medida('--altura-barra') + medida('--altura-nav');
// Ao girar o aparelho ou mudar a janela, o trecho que estava no alto continua no alto.
let ancora = null;
function guardarAncora() {
  const b = blocoNoTopo();
  ancora = b ? { b, topo: Math.max(b.getBoundingClientRect().top, 0), larg: innerWidth } : null;
}
addEventListener('resize', () => {
  const a = ancora;
  medirLargura();
  regra0();
  atualizarHifens();
  if (a && a.larg !== innerWidth) {
    rolagemDoLivro();
    scrollBy({ top: a.b.getBoundingClientRect().top - Math.max(a.topo, alturaTopo() + 8), behavior: 'instant' });
    a.larg = innerWidth;
  }
});
// Quando o texto muda de tamanho, o trecho que a pessoa lia continua no mesmo lugar da tela.
function manterLeitura(mudar) {
  const b = blocoNoTopo();
  const antes = b ? b.getBoundingClientRect().top : 0;
  mudar();
  rolagemDoLivro();
  if (b) scrollBy({ top: b.getBoundingClientRect().top - antes, behavior: 'instant' });
}

// ---------------------------------------------------------------- texto e nós
// As posições não contam os hífens opcionais: valem com a hifenização ligada ou desligada.
function textoComNos(el) {
  const nos = [];
  let texto = '';
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    // Fórmulas já têm MathML; o resto é desenho e não entra na voz nem na busca.
    if (n.parentElement.closest('.katex, [aria-hidden="true"], .vh')) continue;
    nos.push({ n, ini: texto.length });
    texto += n.data.replaceAll(HIFEN_OPCIONAL, '');
  }
  return { texto, nos };
}
function posicaoNoNo(n, pos) {
  for (let k = 0, letras = 0; k < n.data.length; k++) {
    if (n.data[k] === HIFEN_OPCIONAL) continue;
    if (letras++ === pos) return k;
  }
  return n.data.length;
}
function faixa(info, a, b) {
  const r = document.createRange();
  const achar = (pos, fim) => {
    for (let i = info.nos.length - 1; i >= 0; i--) {
      const { n, ini } = info.nos[i];
      if (pos > ini || (pos === ini && !fim) || i === 0) return [n, posicaoNoNo(n, pos - ini)];
    }
    return [info.nos[0].n, 0];
  };
  const [na, oa] = achar(a, false);
  const [nb, ob] = achar(b, true);
  r.setStart(na, oa);
  r.setEnd(nb, ob);
  return r;
}
const temRealce = 'highlights' in CSS && typeof Highlight === 'function';
function realcar(nome, faixas) {
  if (!temRealce) return;
  if (!faixas || !faixas.length) CSS.highlights.delete(nome);
  else CSS.highlights.set(nome, new Highlight(...faixas));
}

// ---------------------------------------------------------------- posição de leitura
function blocoNoTopo() {
  return blocos.find((b) => b.offsetParent && b.getBoundingClientRect().bottom > alturaTopo() + 8) || null;
}
let esperaPosicao = 0;
function guardarPosicao() {
  const b = CAPITULO && blocoNoTopo();
  // No alto da página não há o que retomar.
  if (!b || scrollY < 200) return;
  estado.posicao = {
    href: location.pathname + '#' + b.id,
    capitulo: corpo.dataset.tituloPagina,
    secao: secaoDe(b),
    bloco: b.dataset.bloco,
  };
  clearTimeout(esperaPosicao);
  esperaPosicao = setTimeout(salvar, 300);
}
function atualizarContinuar() {
  const box = $('[data-continuar]');
  const pos = estado.posicao;
  if (!box || !pos) return;
  box.hidden = false;
  const comecar = $('[data-comecar]');
  if (comecar) comecar.hidden = true;
  $('[data-continuar-link]').setAttribute('href', pos.href);
  $('[data-continuar-texto]').textContent = 'Continuar: ' + pos.capitulo + (pos.secao ? ', ' + pos.secao : '');
}

// ---------------------------------------------------------------- rolagem
function atualizarProgresso() {
  const barra = $('[data-progresso]');
  if (!barra) return;
  const max = raiz.scrollHeight - innerHeight;
  barra.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
}
// O título do alto sai ao rolar para baixo e volta ao rolar para cima.
// Ele só volta depois de subir mais do que a própria altura: quem volta duas ou três linhas para reler
// não o encontra em cima delas, e um tremor na mão não o faz piscar.
// Quando é o livro que rola (voz alta, busca, mudança de tamanho), o título fica como está.
const cabecalho = $('.cabecalho');
let ultimoY = scrollY;
let percurso = 0;
let livroRolaAte = 0;
function rolagemDoLivro() { livroRolaAte = performance.now() + 800; }
function mostrarTitulo(sim) { cabecalho?.classList.toggle('recolhido', !sim && !TITULO_FIXO); percurso = 0; }
function acompanharTitulo() {
  if (!cabecalho) return;
  const y = Math.min(Math.max(scrollY, 0), raiz.scrollHeight - innerHeight);
  const d = y - ultimoY;
  ultimoY = y;
  if (y <= cabecalho.offsetHeight) { mostrarTitulo(true); return; }
  if (performance.now() < livroRolaAte) { percurso = 0; return; }
  if (d * percurso < 0) percurso = 0;
  percurso += d;
  if (percurso > 24) mostrarTitulo(false);
  else if (percurso < -(cabecalho.offsetHeight + 48)) mostrarTitulo(true);
}
let quadro = 0;
addEventListener('scroll', () => {
  if (quadro) return;
  quadro = requestAnimationFrame(() => {
    quadro = 0;
    acompanharTitulo();
    atualizarProgresso();
    guardarPosicao();
    guardarAncora();
    marcarSumario();
  });
}, { passive: true });
addEventListener('pagehide', () => {
  if (!CAPITULO) return;
  clearTimeout(esperaPosicao);
  salvar();
  guardarAntes();
});
// Quem segue um resultado da busca pode voltar ao lugar onde estava lendo.
const termoNoEndereco = () => new URLSearchParams(location.search).get('busca') || '';
function guardarAntes() {
  const b = blocoNoTopo();
  if (b && !termoNoEndereco()) guardar('lda:antes:' + BASE, { href: location.pathname + '#' + b.id }, 'sessionStorage');
}

// ---------------------------------------------------------------- foco em âncoras (2.4.3)
function focarDestino(hash) {
  if (!hash || hash === '#') return;
  const alvo = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!alvo || alvo.closest('dialog')) return;
  if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
  // Depois de um salto, o título mostra em que capítulo a pessoa está.
  rolagemDoLivro();
  mostrarTitulo(true);
  alvo.focus({ preventScroll: true });
  alvo.scrollIntoView({ block: 'start' });
}
addEventListener('hashchange', () => { if (!termoNoEndereco()) focarDestino(location.hash); });
const cliqueSimples = (e) => !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey;
// Resultado da busca neste mesmo capítulo: vai ao trecho sem recarregar a página.
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-busca-resultados] a');
  if (!a || !cliqueSimples(e)) return;
  const d = new URL(a.href);
  if (d.pathname !== location.pathname) return;
  e.preventDefault();
  guardarAntes();
  history.pushState(null, '', d);
  fecharDialogos();
  if (!iniciarTermoBuscado()) focarDestino(location.hash);
});
// Botão Voltar do navegador, depois de seguir um resultado neste capítulo.
addEventListener('popstate', () => {
  if (termoNoEndereco() === busca.termo) return;
  if (!iniciarTermoBuscado()) limparBusca();
});
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href*="#"]');
  if (!a || !cliqueSimples(e)) return;
  const d = new URL(a.href, location.href);
  if (d.pathname !== location.pathname || d.search !== location.search || !d.hash) return;
  if (a.closest('dialog')) fecharDialogos();
  if (d.hash === location.hash) { e.preventDefault(); focarDestino(d.hash); }
});

// ---------------------------------------------------------------- sumário
function marcarSumario() {
  if (!CAPITULO || !artigo) return;
  let atual = '';
  $$('h2[id], h3[id]', artigo).forEach((h) => { if (h.getBoundingClientRect().top < alturaTopo() + innerHeight * 0.3) atual = h.id; });
  $$('.sumario a[data-sum]').forEach((a) => {
    if (a.dataset.sum === CAPITULO) a.setAttribute('aria-current', 'page');
    else if (a.dataset.sum === CAPITULO + '#' + atual) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
function expandir(li, abrir) {
  const b = $('.sum-expandir', li);
  if (!b) return;
  b.setAttribute('aria-expanded', String(abrir));
  $('.sum-secoes', li).hidden = !abrir;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('.sum-expandir');
  if (!b) return;
  const li = b.closest('.sum-cap');
  const abrir = b.getAttribute('aria-expanded') !== 'true';
  // Um capítulo aberto por vez.
  if (abrir) $$('.sum-cap', li.closest('[data-sumario]')).forEach((o) => { if (o !== li) expandir(o, false); });
  expandir(li, abrir);
});

// ---------------------------------------------------------------- diálogos
function preencherPrevias() {
  let p = blocoNoTopo();
  if (!p || p.tagName !== 'P') p = blocos.find((b) => b.tagName === 'P' && b.textContent.length > 120);
  if (!p) return;
  $$('[data-previa]').forEach((alvo) => {
    const copia = document.createElement('p');
    copia.textContent = textoComNos(p).texto;
    alvo.replaceChildren(copia);
  });
  atualizarHifens();
}
function abrirDialogo(id) {
  const d = document.getElementById(id);
  if (!d) return;
  if (id === 'dlg-sumario') {
    const lembrado = CAPITULO || (estado.posicao && $$('.sum-cap', d).find((li) => estado.posicao.href.includes('/' + li.dataset.cap + '/'))?.dataset.cap);
    $$('.sum-cap', d).forEach((li) => expandir(li, li.dataset.cap === lembrado));
  }
  preencherPrevias();
  d.showModal();
  if (id === 'dlg-busca') prepararBusca(busca.termo);
}
function fecharDialogos() { $$('dialog[open]').forEach((d) => d.close()); }
document.addEventListener('click', (e) => {
  const abrir = e.target.closest('[data-abrir]');
  if (abrir) {
    e.preventDefault(); // o botão Sumário é um link para a capa quando não há JavaScript
    abrirDialogo(abrir.dataset.abrir);
  }
  const fechar = e.target.closest('[data-fechar]');
  if (fechar) fechar.closest('dialog').close();
});
$$('dialog.gaveta').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

// ---------------------------------------------------------------- boas-vindas
const dlgBv = $('#dlg-bv');
let passo = 1;
function mostrarPasso(n) {
  const total = Number(dlgBv.dataset.total);
  passo = n;
  $$('[data-passo]', dlgBv).forEach((p) => { p.hidden = Number(p.dataset.passo) !== n; });
  $('[data-passo-texto]', dlgBv).textContent = 'Passo ' + n + ' de ' + total;
  dlgBv.setAttribute('aria-labelledby', 'bv-t' + n);
  $('[data-bv="voltar"]', dlgBv).hidden = n === 1;
  $('[data-bv="avancar"] span', dlgBv).textContent = n === total ? 'Começar a ler' : 'Continuar';
  $('#bv-t' + n).focus();
}
function abrirBoasVindas() {
  if (!dlgBv) return;
  preencherPrevias();
  dlgBv.showModal();
  mostrarPasso(1);
}
if (dlgBv) {
  dlgBv.addEventListener('click', (e) => {
    if (e.target.closest('[data-bv-sumario]')) { dlgBv.close(); abrirDialogo('dlg-sumario'); return; }
    const b = e.target.closest('[data-bv]');
    if (!b) return;
    const total = Number(dlgBv.dataset.total);
    if (b.dataset.bv === 'voltar') mostrarPasso(Math.max(1, passo - 1));
    else if (passo < total) mostrarPasso(passo + 1);
    else dlgBv.close();
  });
  dlgBv.addEventListener('close', () => { estado.bvVisto = true; salvar(); });
}

// ---------------------------------------------------------------- leitura em voz alta
const tts = {
  pagina: null, frases: [], i: 0, modo: 'parado', vozes: [], temEvento: false,
  disponivel: 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function',

  tocador() { return this.pagina && $('[data-tocador]', this.pagina); },

  preparar(pagina) {
    this.pagina = pagina;
    this.frases = [];
    const seg = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('pt-BR', { granularity: 'sentence' }) : null;
    blocos.forEach((bloco) => {
      if (bloco.closest('details:not([open])')) return;
      const info = textoComNos(bloco);
      const partes = seg ? [...seg.segment(info.texto)].map((s) => ({ t: s.segment, i: s.index }))
        : [...info.texto.matchAll(/[^.!?…]+[.!?…]*\s*/g)].map((m) => ({ t: m[0], i: m.index }));
      partes.forEach(({ t, i }) => {
        const limpo = t.trim();
        if (!limpo) return;
        const ini = i + (t.length - t.trimStart().length);
        this.frases.push({ bloco, info, texto: limpo, ini, fim: ini + limpo.length });
      });
    });
  },

  primeiraVisivel() {
    const tocador = this.tocador();
    if (tocador && tocador.getBoundingClientRect().bottom > 0) return 0;
    const b = blocoNoTopo();
    const k = this.frases.findIndex((f) => f.bloco === b);
    return k < 0 ? 0 : k;
  },

  alternar(pagina) {
    if (!this.disponivel) return;
    if (this.modo === 'tocando') { this.pausar(); return; }
    if (this.modo === 'parado') { this.preparar(pagina); this.i = this.primeiraVisivel(); }
    this.modo = 'tocando';
    this.falar();
    this.atualizar();
  },

  falar() {
    speechSynthesis.cancel();
    const f = this.frases[this.i];
    if (!f) { this.parar(); this.atualizar('Fim do capítulo. Para ouvir de novo, aperte Ouvir.'); return; }
    this.realcarFrase();
    this.mostrar(f.bloco);
    const u = new SpeechSynthesisUtterance(f.texto);
    u.lang = 'pt-BR';
    const voz = this.vozes.find((v) => v.name === estado.voz) || this.melhorVoz();
    if (voz) u.voice = voz;
    u.rate = Number(estado.velocidade || 1);
    u.onboundary = (ev) => {
      if (ev.name && ev.name !== 'word') return;
      this.temEvento = true;
      const resto = f.texto.slice(ev.charIndex);
      const m = resto.match(/^[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/u);
      const tam = ev.charLength || (m ? m[0].length : 0);
      if (!tam) return;
      realcar('tts-palavra', [faixa(f.info, f.ini + ev.charIndex, f.ini + ev.charIndex + tam)]);
    };
    u.onend = () => {
      if (this.modo !== 'tocando' || this.frases[this.i] !== f) return;
      this.i += 1;
      this.falar();
      this.atualizar();
    };
    u.onerror = (ev) => {
      if (ev.error === 'interrupted' || ev.error === 'canceled') return;
      this.parar();
      this.atualizar('Este aparelho não conseguiu ler em voz alta. Confira se há uma voz em português instalada (erro: ' + ev.error + ').');
    };
    speechSynthesis.speak(u);
  },

  realcarFrase() {
    const f = this.modo !== 'parado' && this.frases[this.i];
    realcar('tts-frase', f ? [faixa(f.info, f.ini, f.fim)] : null);
    realcar('tts-palavra', null);
  },

  mostrar(bloco) {
    const r = bloco.getBoundingClientRect();
    if (r.top < alturaTopo() || r.top > innerHeight - alturaBase() - 40) {
      rolagemDoLivro();
      bloco.scrollIntoView({ block: 'center', behavior: reduzido.matches ? 'auto' : 'smooth' });
    }
  },

  pausar() {
    // Pausar de verdade é instável no Chrome; paramos e guardamos a frase para continuar dali.
    this.modo = 'pausado';
    speechSynthesis.cancel();
    realcar('tts-palavra', null);
    this.atualizar();
  },

  parar() {
    this.modo = 'parado';
    this.i = 0;
    if (this.disponivel) speechSynthesis.cancel();
    realcar('tts-frase', null);
    realcar('tts-palavra', null);
    this.atualizar();
  },

  melhorVoz() {
    const pt = this.vozes.filter((v) => /^pt/i.test(v.lang));
    return pt.find((v) => /pt[-_]BR/i.test(v.lang) && v.localService)
      || pt.find((v) => /pt[-_]BR/i.test(v.lang)) || pt[0] || null;
  },

  carregarVozes() {
    if (!this.disponivel) return;
    this.vozes = speechSynthesis.getVoices();
    const pt = this.vozes.filter((v) => /^pt/i.test(v.lang));
    $$('[data-tts="voz"]').forEach((sel) => {
      const opcoes = [new Option(pt.length ? 'Escolha automática' : 'Voz padrão do aparelho', '')];
      pt.forEach((v) => opcoes.push(new Option(v.name + (v.localService ? '' : ' (on-line)'), v.name)));
      sel.replaceChildren(...opcoes);
      sel.value = estado.voz && pt.some((v) => v.name === estado.voz) ? estado.voz : '';
    });
  },

  atualizar(mensagem) {
    $$('[data-tocador]').forEach((t) => {
      const ativo = t === this.tocador();
      const modo = ativo ? this.modo : 'parado';
      const alt = $('[data-tts="alternar"]', t);
      alt.querySelector('span').textContent = { parado: 'Ouvir', tocando: 'Pausar', pausado: 'Continuar' }[modo];
      alt.querySelector('.icone').outerHTML = modo === 'tocando' ? ICONE_PAUSAR : ICONE_OUVIR;
      $('[data-tts="parar"]', t).hidden = modo === 'parado';
      const st = $('[data-tts="estado"]', t);
      if (!this.disponivel) st.textContent = 'Este navegador não tem leitura em voz alta.';
      else if (ativo && mensagem) st.textContent = mensagem;
      else if (modo === 'tocando') {
        st.textContent = 'Lendo a frase ' + (this.i + 1) + ' de ' + this.frases.length + '.'
          + (this.vozes.length && !this.temEvento && this.i > 1 ? ' Esta voz não informa a palavra lida: só a frase fica realçada.' : '');
      } else if (modo === 'pausado') st.textContent = 'Pausado na frase ' + (this.i + 1) + ' de ' + this.frases.length + '.';
      else if (!ativo || !mensagem) {
        st.textContent = 'A leitura em voz alta só começa quando você apertar Ouvir. Ela começa no trecho que está na tela, e a palavra lida aparece realçada.';
      }
    });
  },
};
const ICONE_OUVIR = $('[data-tts="alternar"] .icone') ? $('[data-tts="alternar"] .icone').outerHTML : '';
const ICONE_PAUSAR = '<svg class="icone" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 5v14M16 5v14"/></svg>';

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tts]');
  if (!b || b.tagName !== 'BUTTON') return;
  const pagina = b.closest('main');
  if (b.dataset.tts === 'alternar') tts.alternar(pagina);
  if (b.dataset.tts === 'parar') tts.parar();
});
document.addEventListener('change', (e) => {
  const s = e.target.closest('select[data-tts]');
  if (!s) return;
  if (s.dataset.tts === 'velocidade') estado.velocidade = s.value;
  if (s.dataset.tts === 'voz') estado.voz = s.value;
  $$('select[data-tts="' + s.dataset.tts + '"]').forEach((o) => { o.value = s.value; });
  salvar();
  if (tts.modo === 'tocando') tts.falar();
});
if (tts.disponivel) {
  tts.carregarVozes();
  speechSynthesis.addEventListener('voiceschanged', () => tts.carregarVozes());
  addEventListener('pagehide', () => speechSynthesis.cancel());
} else {
  $$('[data-tocador] button, [data-tocador] select').forEach((el) => { el.disabled = true; });
}
$$('select[data-tts="velocidade"]').forEach((s) => { s.value = estado.velocidade || '1'; });

// ---------------------------------------------------------------- termo buscado, dentro do capítulo
// Os resultados da busca abrem o capítulo com ?busca=termo#secao.
let busca = { termo: '', achados: [], atual: -1 };
function realcarBusca() {
  realcar('busca', busca.achados.filter((_, k) => k !== busca.atual).map((a) => faixa(a.info, a.ini, a.fim)));
  const at = busca.achados[busca.atual];
  realcar('busca-atual', at ? [faixa(at.info, at.ini, at.fim)] : null);
}
function irParaOcorrencia(k, manterFoco) {
  const n = busca.achados.length;
  const botao = manterFoco ? document.activeElement : null;
  busca.atual = ((k % n) + n) % n;
  const at = busca.achados[busca.atual];
  const nav = $('[data-navegador]');
  $$('.alvo-busca').forEach((el) => el.classList.remove('alvo-busca'));
  at.bloco.classList.add('alvo-busca');
  at.bloco.closest('details')?.setAttribute('open', '');
  nav.hidden = false;
  const vh = (t) => Object.assign(document.createElement('span'), { className: 'vh', textContent: t });
  $('[data-nav-estado]').replaceChildren(vh('Ocorrência '), (busca.atual + 1) + ' de ' + n + ': “' + busca.termo + '”',
    vh(', em ' + (secaoDe(at.bloco) || corpo.dataset.tituloPagina)));
  regra0();
  realcarBusca();
  const r = faixa(at.info, at.ini, at.fim).getBoundingClientRect();
  const fundo = innerHeight - alturaBase();
  rolagemDoLivro();
  mostrarTitulo(true);
  scrollBy({ top: r.top - (alturaTopo() + (fundo - alturaTopo()) * 0.3), behavior: 'instant' });
  if (botao && botao.isConnected) botao.focus({ preventScroll: true });
  else {
    at.bloco.setAttribute('tabindex', '-1');
    at.bloco.focus({ preventScroll: true });
  }
}
function limparBusca() {
  busca = { termo: '', achados: [], atual: -1 };
  realcarBusca();
  $$('.alvo-busca').forEach((el) => el.classList.remove('alvo-busca'));
  devolverNavegador();
  $('[data-navegador]').hidden = true;
  regra0();
  history.replaceState(null, '', location.pathname + location.hash);
}
function iniciarTermoBuscado() {
  const termo = termoNoEndereco();
  busca = { termo: '', achados: [], atual: -1 };
  if (!termo || !blocos.length) return false;
  const alvo = normalizar(termo).n;
  if (!alvo) return false;
  blocos.forEach((bloco) => {
    const info = textoComNos(bloco);
    const norm = normalizar(info.texto);
    for (let p = norm.n.indexOf(alvo); p !== -1; p = norm.n.indexOf(alvo, p + alvo.length)) {
      busca.achados.push({ bloco, info, ini: norm.mapa[p], fim: norm.mapa[p + alvo.length - 1] + 1 });
    }
  });
  if (!busca.achados.length) return false;
  busca.termo = termo;
  const secao = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  const k = secao ? busca.achados.findIndex((a) => secao === a.bloco || secao.compareDocumentPosition(a.bloco) & Node.DOCUMENT_POSITION_FOLLOWING) : 0;
  const antes = lerGuardado('lda:antes:' + BASE, null, 'sessionStorage');
  $('[data-nav="voltar"]').hidden = !antes;
  irParaOcorrencia(Math.max(0, k));
  return true;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-nav]');
  if (!b) return;
  if (b.dataset.nav === 'proxima') irParaOcorrencia(busca.atual + 1, true);
  if (b.dataset.nav === 'anterior') irParaOcorrencia(busca.atual - 1, true);
  if (b.dataset.nav === 'limpar') {
    const bloco = busca.achados[busca.atual]?.bloco;
    limparBusca();
    bloco?.focus({ preventScroll: true });
  }
  if (b.dataset.nav === 'voltar') {
    const antes = lerGuardado('lda:antes:' + BASE, null, 'sessionStorage');
    if (antes) location.href = antes.href;
  }
});

// ---------------------------------------------------------------- início
aplicarAjustes();
atualizarContinuar();
atualizarProgresso();
if (!iniciarTermoBuscado()) focarDestino(location.hash);
marcarSumario();
guardarAncora();
if (!estado.bvVisto && !location.hash && !location.search) abrirBoasVindas();
tts.atualizar();
// As fontes mudam a altura do cabeçalho depois de carregar.
if (document.fonts?.ready) document.fonts.ready.then(regra0);
