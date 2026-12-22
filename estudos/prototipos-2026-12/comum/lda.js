// Livro Digital Acessível – motor comum dos protótipos candidatos (dez. 2026).
// Rotas por âncora, ajustes salvos, regra 0, leitura em voz alta com realce, busca tolerante,
// continuar de onde parou e glossário. Cada candidato muda só o jeito de chegar às ferramentas.
(() => {
  'use strict';
  const raiz = document.documentElement;
  const corpo = document.body;
  const C = corpo.dataset.candidato;
  const CHAVE = 'lda-proto-c' + C;
  const PADRAO = { tamanho: '100', fonte: 'atkinson', entrelinha: 'padrao', espacamento: 'padrao', tema: 'auto', alinhamento: 'esquerda' };
  const ESCALA = { '100': 1, '115': 1.15, '130': 1.3, '150': 1.5, '175': 1.75, '200': 2 };
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ---------------------------------------------------------------- estado salvo
  function carregar() {
    try {
      const s = JSON.parse(localStorage.getItem(CHAVE) || '{}');
      return { ...s, ajustes: { ...PADRAO, ...(s.ajustes || {}) } };
    } catch (e) { return { ajustes: { ...PADRAO } }; }
  }
  let estado = carregar();
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* sem armazenamento */ }
  }

  // ---------------------------------------------------------------- página de apresentação
  if (C === 'hub') {
    const b = $('[data-limpar-tudo]');
    b && b.addEventListener('click', () => {
      try { ['1', '2', '3', 'hub'].forEach((n) => localStorage.removeItem('lda-proto-c' + n)); } catch (e) { /* nada */ }
      $('[data-limpar-aviso]').textContent = 'Pronto: os três protótipos voltaram ao estado de primeira visita.';
    });
    medirLargura();
    addEventListener('resize', medirLargura);
    return;
  }

  // ---------------------------------------------------------------- ajustes
  function aplicarAjustes() {
    for (const [k, v] of Object.entries(estado.ajustes)) raiz.setAttribute('data-' + k, v);
    $$('[data-ajuste]').forEach((inp) => { inp.checked = inp.value === estado.ajustes[inp.dataset.ajuste]; });
    medirLargura();
    regra0();
  }
  document.addEventListener('change', (e) => {
    const inp = e.target.closest('[data-ajuste]');
    if (!inp) return;
    estado.ajustes[inp.dataset.ajuste] = inp.value;
    salvar();
    manterLeitura(aplicarAjustes);
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-padrao]')) {
      const antes = { ...estado.ajustes };
      estado.ajustes = { ...PADRAO };
      salvar();
      aplicarAjustes();
      $$('[data-aviso-ajustes]').forEach((av) => {
        av.textContent = '';
        const p = document.createElement('span');
        p.textContent = 'Os ajustes voltaram ao padrão.';
        const desfazer = document.createElement('button');
        desfazer.type = 'button';
        desfazer.className = 'botao';
        desfazer.textContent = 'Desfazer';
        desfazer.addEventListener('click', () => {
          estado.ajustes = antes;
          salvar();
          aplicarAjustes();
          $$('[data-aviso-ajustes]').forEach((a) => { a.textContent = 'Seus ajustes anteriores voltaram.'; });
        });
        av.append(p, desfazer);
      });
    }
    if (e.target.closest('[data-rever-bv]')) {
      fecharDialogos();
      fecharPainelAjustes(false);
      abrirBoasVindas();
    }
  });

  // A interface usa o arranjo de celular quando a tela tem menos de 64 "letras de largura".
  // Assim, com texto grande, o computador também se reorganiza (reflow, WCAG 1.4.10).
  function medirLargura() {
    const tam = ESCALA[raiz.getAttribute('data-tamanho')] || 1;
    const larg = innerWidth / (16 * tam);
    raiz.setAttribute('data-largura', larg >= 64 ? 'larga' : 'estreita');
    raiz.setAttribute('data-porte', larg < 40 ? 'pequeno' : larg < 64 ? 'medio' : 'grande');
    // Celular deitado: pouca altura, então as barras ficam mais baixas.
    raiz.setAttribute('data-altura', innerHeight < 480 ? 'baixa' : 'normal');
  }

  // ---------------------------------------------------------------- regra 0
  // Barras fixas só ficam fixas enquanto, somadas, ocupam até 25% da altura da janela.
  // Prioridade: barra de baixo, navegador da busca (quando aberto) e, por último, o cabeçalho.
  function regra0() {
    const ordem = ['.barra-base', '[data-navegador]', '.cabecalho'];
    const nav = $('[data-navegador]');
    let usado = 0;
    let topo = 0;
    ordem.forEach((sel) => {
      const el = $(sel);
      if (!el) return;
      el.classList.remove('solto');
      if (el === nav && nav.parentElement !== corpo) devolverNavegador();
      if (el.hidden || getComputedStyle(el).display === 'none') return;
      const h = el.getBoundingClientRect().height;
      if (usado + h > innerHeight * 0.25) {
        el.classList.add('solto');
        if (el === nav) navegadorNoTexto();
        return;
      }
      usado += h;
      if (sel === '.cabecalho') topo = h;
    });
    raiz.style.setProperty('--altura-topo', topo + 'px');
    raiz.style.setProperty('--altura-base', alturaBarraBase() + 'px');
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
    const depois = at.item.bloco.closest('ul, ol, figure, .nota, .atividade') || at.item.bloco;
    mover((nav) => {
      if (!marcaNavegador.parentNode) nav.before(marcaNavegador);
      depois.after(nav);
    });
  }
  function devolverNavegador() {
    if (marcaNavegador.parentNode) mover((nav) => marcaNavegador.replaceWith(nav));
  }
  function alturaBarraBase() {
    const b = $('.barra-base');
    if (!b || b.classList.contains('solto') || getComputedStyle(b).display === 'none') return 0;
    return b.offsetHeight;
  }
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
    if (a && a.larg !== innerWidth && !a.b.closest('[hidden]')) {
      scrollBy(0, a.b.getBoundingClientRect().top - Math.max(a.topo, alturaTopo() + 8));
      a.larg = innerWidth;
    }
  });
  const alturaTopo = () => parseFloat(raiz.style.getPropertyValue('--altura-topo')) || 0;

  // Quando o texto muda de tamanho ou de largura, o trecho que a pessoa lia continua no mesmo lugar da tela.
  // Se o foco está num controle fora de janela (painel ou página de ajustes), é ele que fica no lugar.
  function manterLeitura(mudar) {
    const foco = document.activeElement;
    const usarFoco = foco && foco !== document.body && !foco.closest('dialog') && foco.closest('#painel-ajustes, [data-pagina]:not(.pagina-capitulo)');
    const b = usarFoco ? foco : blocoNoTopo();
    const antes = b ? b.getBoundingClientRect().top : 0;
    mudar();
    if (b) scrollBy(0, b.getBoundingClientRect().top - antes);
  }

  // ---------------------------------------------------------------- texto e nós
  function textoComNos(el) {
    const nos = [];
    let texto = '';
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      nos.push({ n, ini: texto.length });
      texto += n.data;
    }
    return { texto, nos };
  }
  function faixa(info, a, b) {
    const r = document.createRange();
    const achar = (pos, fim) => {
      for (let i = info.nos.length - 1; i >= 0; i--) {
        const { n, ini } = info.nos[i];
        if (pos > ini || (pos === ini && !fim) || i === 0) return [n, Math.min(pos - ini, n.data.length)];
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

  // ---------------------------------------------------------------- rotas
  const paginas = $$('[data-pagina]');
  const TITULO = corpo.dataset.livro;
  let paginaAtual = null;
  let paginaAnterior = null;

  function irPara(hash, opcoes = {}) {
    const focar = opcoes.focar !== false;
    let id = decodeURIComponent((hash || '').replace(/^#/, ''));
    if (id === 'conteudo') id = paginaAtual ? paginaAtual.id : 'capa';
    let alvo = id && document.getElementById(id);
    if (!alvo || !alvo.closest('[data-pagina]')) alvo = document.getElementById('capa');
    const pagina = alvo.closest('[data-pagina]');
    if (pagina !== paginaAtual) {
      paginaAnterior = paginaAtual;
      if (paginaAnterior && paginaAnterior.classList.contains('pagina-capitulo')) lembrarOndeEstava();
      if (tts.pagina && tts.pagina !== pagina) tts.parar();
    }
    paginas.forEach((p) => { p.hidden = p !== pagina; });
    paginaAtual = pagina;
    document.title = pagina.dataset.titulo + ' – ' + TITULO;
    aoMostrarPagina(pagina);
    if (alvo === pagina) {
      scrollTo(0, 0);
      if (focar) {
        const campo = pagina.id === 'busca' ? $('#busca-campo') : null;
        (campo || $('h1', pagina)).focus({ preventScroll: true });
      }
    } else {
      if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
      alvo.scrollIntoView({ block: 'start' });
      if (focar) alvo.focus({ preventScroll: true });
    }
    regra0();
    atualizarProgresso();
    guardarAncora();
  }
  addEventListener('hashchange', () => irPara(location.hash));
  // Clicar num link para a âncora em que já estamos também precisa levar até ela.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const dlg = a.closest('dialog');
    if (dlg && dlg.open) dlg.close();
    if (a.getAttribute('href') === location.hash) { e.preventDefault(); irPara(location.hash); }
  });

  function aoMostrarPagina(pagina) {
    $$('[data-nav-pagina]').forEach((a) => {
      if (a.dataset.navPagina === pagina.id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (pagina.id === 'capa') atualizarContinuar();
    if (pagina.id === 'busca') prepararBusca();
    $$('[data-voltar-leitura]').forEach((p) => {
      const pos = estado.posicao;
      p.hidden = !pos;
      if (pos) $('a', p).setAttribute('href', '#' + pos.bloco);
    });
    marcarSumario();
    preencherPrevias();
    atualizarBarraOuvir();
  }

  // ---------------------------------------------------------------- posição de leitura
  function blocoNoTopo() {
    if (!paginaAtual || !paginaAtual.classList.contains('pagina-capitulo')) return null;
    const topo = parseFloat(getComputedStyle(raiz).getPropertyValue('--altura-topo')) || 0;
    return $$('[data-ler]', paginaAtual).find((b) => b.getBoundingClientRect().bottom > topo + 8) || null;
  }
  let esperaPosicao = 0;
  function guardarPosicao() {
    const b = blocoNoTopo();
    if (!b) return;
    const secao = b.closest('.secao');
    estado.posicao = {
      pagina: paginaAtual.id,
      bloco: b.id,
      capitulo: paginaAtual.dataset.titulo,
      secao: secao ? secao.dataset.secaoTitulo : '',
    };
    clearTimeout(esperaPosicao);
    esperaPosicao = setTimeout(salvar, 400);
  }
  let ondeEstava = null;
  function lembrarOndeEstava() {
    guardarPosicao();
    ondeEstava = estado.posicao ? { ...estado.posicao } : null;
  }
  function atualizarContinuar() {
    const box = $('[data-continuar]');
    const comecar = $('[data-comecar]');
    const pos = estado.posicao;
    if (!box) return;
    box.hidden = !pos;
    if (comecar) comecar.hidden = !!pos;
    if (pos) {
      $('[data-continuar-link]').setAttribute('href', '#' + pos.bloco);
      $('[data-continuar-texto]').textContent = 'Continuar: ' + pos.capitulo + (pos.secao ? ', ' + pos.secao : '');
    }
  }

  // ---------------------------------------------------------------- rolagem: progresso, posição, seção atual
  function atualizarProgresso() {
    const barra = $('[data-progresso]');
    if (!barra) return;
    const cap = paginaAtual && paginaAtual.classList.contains('pagina-capitulo');
    const max = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = 'scaleX(' + (cap && max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
  }
  let quadro = 0;
  addEventListener('scroll', () => {
    if (quadro) return;
    quadro = requestAnimationFrame(() => {
      quadro = 0;
      atualizarProgresso();
      guardarPosicao();
      guardarAncora();
      marcarSumario();
    });
  }, { passive: true });

  // ---------------------------------------------------------------- sumário
  function secaoAtual() {
    if (!paginaAtual) return null;
    if (!paginaAtual.classList.contains('pagina-capitulo')) return paginaAtual.id === 'capa' ? 'capa' : null;
    const topo = (parseFloat(getComputedStyle(raiz).getPropertyValue('--altura-topo')) || 0) + innerHeight * 0.3;
    let atual = paginaAtual.id;
    $$('.secao > h2', paginaAtual).forEach((h) => { if (h.getBoundingClientRect().top < topo) atual = h.id; });
    return atual;
  }
  function marcarSumario() {
    const atual = secaoAtual();
    const cap = paginaAtual && paginaAtual.classList.contains('pagina-capitulo') ? paginaAtual.id : null;
    $$('.sumario a[data-sum]').forEach((a) => {
      const s = a.dataset.sum;
      if (s === atual) a.setAttribute('aria-current', s.includes('-s') ? 'location' : 'page');
      else if (s === cap && atual !== cap) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    // Na coluna do candidato 2, o capítulo atual fica aberto (um capítulo por vez).
    if (cap) $$('.coluna-sumario .sum-cap').forEach((li) => expandir(li, li.dataset.cap === cap, false));
  }
  function expandir(li, abrir, sozinho) {
    const b = $('.sum-expandir', li);
    const lista = $('.sum-secoes', li);
    if (sozinho && abrir) $$('.sum-cap', li.parentElement).forEach((o) => { if (o !== li) expandir(o, false, false); });
    b.setAttribute('aria-expanded', String(abrir));
    lista.hidden = !abrir;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.sum-expandir');
    if (b) expandir(b.closest('.sum-cap'), b.getAttribute('aria-expanded') !== 'true', true);
  });
  function abrirCapituloAtualNoSumario(nav) {
    const cap = (paginaAtual && paginaAtual.classList.contains('pagina-capitulo')) ? paginaAtual.id
      : (estado.posicao && estado.posicao.pagina);
    $$('.sum-cap', nav).forEach((li) => expandir(li, li.dataset.cap === cap, false));
  }

  // ---------------------------------------------------------------- diálogos (candidatos 1 e 2)
  function abrirDialogo(id) {
    const d = document.getElementById(id);
    if (!d) return;
    if (id === 'dlg-sumario') abrirCapituloAtualNoSumario(d);
    preencherPrevias();
    d.showModal();
  }
  function fecharDialogos() { $$('dialog[open]').forEach((d) => d.close()); }
  document.addEventListener('click', (e) => {
    const abrir = e.target.closest('[data-abrir]');
    if (abrir) abrirDialogo(abrir.dataset.abrir);
    const fechar = e.target.closest('[data-fechar]');
    if (fechar) fechar.closest('dialog').close();
  });
  // Clicar no fundo escuro fecha a gaveta.
  $$('dialog.gaveta').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  // ---------------------------------------------------------------- candidato 2: coluna do sumário e painel de ajustes
  const coluna = $('#coluna-sumario');
  const botaoSumario = $('[data-alternar-sumario]');
  function mostrarColuna(abrir, lembrar) {
    if (!coluna) return;
    coluna.hidden = !abrir;
    botaoSumario.setAttribute('aria-expanded', String(abrir && raiz.dataset.largura === 'larga'));
    if (lembrar) { estado.sumarioAberto = abrir; salvar(); }
    regra0();
  }
  if (botaoSumario) {
    botaoSumario.addEventListener('click', () => {
      if (raiz.dataset.largura === 'estreita') { abrirDialogo('dlg-sumario'); return; }
      const abrir = coluna.hidden;
      manterLeitura(() => mostrarColuna(abrir, true));
      if (abrir) $('h2', coluna).setAttribute('tabindex', '-1'), $('h2', coluna).focus();
    });
    $('[data-fechar-sumario]').addEventListener('click', () => {
      manterLeitura(() => mostrarColuna(false, true));
      botaoSumario.focus();
    });
    mostrarColuna(!!estado.sumarioAberto, false);
  }
  const painel = $('#painel-ajustes');
  const botaoAjustes = $('[data-alternar-ajustes]');
  function fecharPainelAjustes(devolverFoco) {
    if (!painel || painel.hidden) return;
    manterLeitura(() => { painel.hidden = true; });
    botaoAjustes.setAttribute('aria-expanded', 'false');
    regra0();
    if (devolverFoco) botaoAjustes.focus();
  }
  if (painel) {
    botaoAjustes.addEventListener('click', () => {
      if (!painel.hidden) { fecharPainelAjustes(true); return; }
      if (raiz.dataset.largura === 'larga') manterLeitura(() => { painel.hidden = false; });
      else painel.hidden = false;
      botaoAjustes.setAttribute('aria-expanded', 'true');
      preencherPrevias();
      regra0();
      const h = $('#painel-ajustes-t');
      h.focus({ preventScroll: raiz.dataset.largura === 'larga' });
      if (raiz.dataset.largura === 'estreita') painel.scrollIntoView({ block: 'start' });
    });
    $('[data-fechar-ajustes]').addEventListener('click', () => fecharPainelAjustes(true));
    painel.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharPainelAjustes(true); });
  }

  // ---------------------------------------------------------------- prévia com texto real
  function preencherPrevias() {
    const fonte = (estado.posicao && document.getElementById(estado.posicao.bloco));
    let p = fonte && fonte.tagName === 'P' ? fonte : null;
    if (!p) p = document.getElementById('cap-2-b1');
    if (!p) return;
    $$('[data-previa]').forEach((alvo) => {
      const copia = document.createElement('p');
      copia.textContent = p.textContent;
      alvo.replaceChildren(copia);
    });
  }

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
    // Candidato 2: no último passo, o sumário aparece e o botão de fechá-lo fica em destaque.
    const fechar = $('[data-fechar-sumario]');
    if (fechar) {
      const mostrar = n === 3 && raiz.dataset.largura === 'larga';
      if (mostrar) mostrarColuna(true, true);
      fechar.classList.toggle('destaque-tour', mostrar);
    }
    $('#bv-t' + n).focus();
  }
  function abrirBoasVindas() {
    if (C === '3') { location.hash = '#boas-vindas'; return; }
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
    dlgBv.addEventListener('close', () => {
      estado.bvVisto = true;
      salvar();
      const f = $('[data-fechar-sumario]');
      if (f) setTimeout(() => f.classList.remove('destaque-tour'), 4000);
    });
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-concluir-bv]')) { estado.bvVisto = true; salvar(); }
  });

  // ---------------------------------------------------------------- glossário: Libras simulado
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-libras]');
    if (!b) return;
    const box = document.getElementById(b.getAttribute('aria-controls'));
    const abrir = box.hidden;
    box.hidden = !abrir;
    b.setAttribute('aria-expanded', String(abrir));
  });

  // ---------------------------------------------------------------- leitura em voz alta
  const tts = {
    pagina: null, frases: [], i: 0, modo: 'parado', vozes: [], temEvento: false,
    disponivel: 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function',

    tocador() { return this.pagina && $('[data-tocador]', this.pagina); },

    preparar(pagina) {
      this.pagina = pagina;
      this.frases = [];
      const seg = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('pt-BR', { granularity: 'sentence' }) : null;
      $$('[data-ler]', pagina).forEach((bloco) => {
        if (bloco.closest('[data-tocador], details:not([open])')) return;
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
      if (this.pagina !== pagina) { this.parar(); this.preparar(pagina); }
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
      realcar('tts-frase', [faixa(f.info, f.ini, f.fim)]);
      realcar('tts-palavra', null);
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

    mostrar(bloco) {
      const r = bloco.getBoundingClientRect();
      const topo = parseFloat(getComputedStyle(raiz).getPropertyValue('--altura-topo')) || 0;
      const base = innerHeight - (parseFloat(getComputedStyle(raiz).getPropertyValue('--altura-base')) || 0);
      if (r.top < topo || r.top > base - 40) {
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
      atualizarBarraOuvir();
    },
  };
  const ICONE_OUVIR = $('[data-tts="alternar"] .icone') ? $('[data-tts="alternar"] .icone').outerHTML : '';
  const ICONE_PAUSAR = '<svg class="icone" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 5v14M16 5v14"/></svg>';

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tts]');
    if (!b || b.tagName !== 'BUTTON') return;
    const pagina = b.closest('[data-pagina]');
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

  // Candidato 3: botão Ouvir na barra de baixo.
  const barraOuvir = $('[data-ouvir-barra]');
  function atualizarBarraOuvir() {
    if (!barraOuvir) return;
    const cap = paginaAtual && paginaAtual.classList.contains('pagina-capitulo');
    barraOuvir.setAttribute('aria-disabled', String(!cap || !tts.disponivel));
    const modo = cap && tts.pagina === paginaAtual ? tts.modo : 'parado';
    $('[data-ouvir-rotulo]', barraOuvir).textContent = modo === 'tocando' ? 'Pausar' : modo === 'pausado' ? 'Continuar' : 'Ouvir';
    barraOuvir.title = cap ? '' : 'Abra um capítulo para ouvir';
  }
  if (barraOuvir) {
    barraOuvir.addEventListener('click', () => {
      if (barraOuvir.getAttribute('aria-disabled') === 'true') {
        $('[data-ouvir-rotulo]', barraOuvir).textContent = 'Abra um capítulo';
        setTimeout(atualizarBarraOuvir, 2500);
        return;
      }
      tts.alternar(paginaAtual);
    });
  }

  // ---------------------------------------------------------------- busca
  function normalizar(s) {
    let n = '';
    const mapa = [];
    for (let i = 0; i < s.length; i++) {
      const d = s[i].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      for (const ch of d) { n += ch; mapa.push(i); }
    }
    return { n, mapa };
  }
  let indice = null;
  let vocabulario = null;
  function montarIndice() {
    if (indice) return;
    indice = [];
    const freq = new Map();
    $$('.pagina-capitulo [data-ler]').forEach((bloco) => {
      const info = textoComNos(bloco);
      const norm = normalizar(info.texto);
      const pagina = bloco.closest('[data-pagina]');
      const secao = bloco.closest('.secao');
      indice.push({ bloco, info, norm, pagina, secao: secao ? secao.dataset.secaoTitulo : '' });
      for (const m of info.texto.matchAll(/[\p{L}\p{N}]+/gu)) {
        if (m[0].length < 3) continue;
        const k = normalizar(m[0]).n;
        const atual = freq.get(k) || { forma: m[0].toLowerCase(), n: 0 };
        atual.n += 1;
        freq.set(k, atual);
      }
    });
    vocabulario = freq;
  }
  function distancia(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return d[a.length][b.length];
  }
  function sugestoes(palavra) {
    const limite = palavra.length <= 4 ? 1 : 2;
    const lista = [];
    vocabulario.forEach((v, k) => {
      if (Math.abs(k.length - palavra.length) > limite) return;
      const dist = distancia(palavra, k);
      if (dist > 0 && dist <= limite) lista.push({ k, forma: v.forma, dist, n: v.n });
    });
    return lista.sort((a, b) => a.dist - b.dist || b.n - a.n).slice(0, 3);
  }
  function procurar(termoNorm) {
    const achados = [];
    indice.forEach((item) => {
      let p = item.norm.n.indexOf(termoNorm);
      while (p !== -1) {
        const ini = item.norm.mapa[p];
        const fim = item.norm.mapa[p + termoNorm.length - 1] + 1;
        achados.push({ item, ini, fim });
        p = item.norm.n.indexOf(termoNorm, p + termoNorm.length);
      }
    });
    return achados;
  }

  let busca = { termo: '', achados: [], atual: -1 };
  function prepararBusca() {
    montarIndice();
    const v = $('[data-voltar-leitura]', $('#busca'));
    if (v) {
      v.hidden = !ondeEstava;
      if (ondeEstava) $('a', v).setAttribute('href', '#' + ondeEstava.bloco);
    }
  }
  function executarBusca(texto) {
    montarIndice();
    const estadoEl = $('[data-busca-estado]');
    const sug = $('[data-busca-sugestoes]');
    const lista = $('[data-busca-resultados]');
    sug.replaceChildren();
    lista.replaceChildren();
    const q = texto.trim().replace(/\s+/g, ' ');
    $('#busca-campo').value = q;
    if (q.length < 2) { estadoEl.textContent = 'Digite pelo menos duas letras.'; return; }
    let termo = normalizar(q).n;
    let achados = procurar(termo);
    let usado = q;
    if (!achados.length) {
      // Tolerância a erros: corrige palavra por palavra e mostra a busca corrigida.
      const palavras = termo.split(' ');
      const opcoes = palavras.map((p) => (p.length >= 3 ? sugestoes(p) : []));
      if (opcoes.some((o) => o.length)) {
        const corrigido = palavras.map((p, i) => (opcoes[i][0] ? opcoes[i][0].forma : p)).join(' ');
        const novos = procurar(normalizar(corrigido).n);
        if (novos.length) {
          achados = novos;
          usado = corrigido;
          termo = normalizar(corrigido).n;
          const aviso = document.createElement('p');
          aviso.textContent = 'Nenhum trecho tem “' + q + '”. Mostramos os trechos com “' + corrigido + '”, a palavra mais parecida.';
          sug.append(aviso);
          const outras = opcoes.flat().filter((o) => o.forma !== corrigido && !corrigido.includes(o.forma));
          outras.slice(0, 2).forEach((o) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'botao';
            b.textContent = 'Buscar por “' + o.forma + '”';
            b.addEventListener('click', () => executarBusca(o.forma));
            sug.append(b);
          });
        }
      }
    }
    busca = { termo: usado, achados, atual: -1 };
    if (!achados.length) {
      estadoEl.textContent = 'Nenhum trecho encontrado para “' + q + '”. Tente outra palavra ou só o começo dela.';
      realcarBusca();
      return;
    }
    const porBloco = new Map();
    achados.forEach((a, k) => {
      if (!porBloco.has(a.item)) porBloco.set(a.item, []);
      porBloco.get(a.item).push(k);
    });
    estadoEl.textContent = achados.length === 1 ? '1 ocorrência em 1 trecho.'
      : achados.length + ' ocorrências em ' + porBloco.size + (porBloco.size === 1 ? ' trecho.' : ' trechos.');
    porBloco.forEach((ks, item) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#' + item.bloco.id;
      a.textContent = item.pagina.dataset.titulo + (item.secao ? ' · ' + item.secao : '');
      a.addEventListener('click', (e) => { e.preventDefault(); irParaOcorrencia(ks[0]); });
      const p = document.createElement('p');
      const t = item.info.texto;
      const a0 = achados[ks[0]];
      const ini = Math.max(0, a0.ini - 70);
      const fim = Math.min(t.length, a0.fim + 90);
      const mark = document.createElement('mark');
      mark.textContent = t.slice(a0.ini, a0.fim);
      p.append((ini > 0 ? '… ' : '') + t.slice(ini, a0.ini), mark, t.slice(a0.fim, fim) + (fim < t.length ? ' …' : ''));
      li.append(a, p);
      lista.append(li);
    });
    realcarBusca();
  }
  function realcarBusca() {
    if (!busca.achados.length) { realcar('busca', null); realcar('busca-atual', null); return; }
    realcar('busca', busca.achados.filter((_, k) => k !== busca.atual).map((a) => faixa(a.item.info, a.ini, a.fim)));
    const at = busca.achados[busca.atual];
    realcar('busca-atual', at ? [faixa(at.item.info, at.ini, at.fim)] : null);
  }
  function irParaOcorrencia(k, manterFoco) {
    const n = busca.achados.length;
    const botao = manterFoco ? document.activeElement : null;
    busca.atual = ((k % n) + n) % n;
    const at = busca.achados[busca.atual];
    const nav = $('[data-navegador]');
    $$('.alvo-busca').forEach((el) => el.classList.remove('alvo-busca'));
    at.item.bloco.classList.add('alvo-busca');
    // Do resultado para o texto, o botão Voltar do navegador leva de volta aos resultados.
    if (location.hash !== '#' + at.item.bloco.id) {
      history[paginaAtual && paginaAtual.id === 'busca' ? 'pushState' : 'replaceState'](null, '', '#' + at.item.bloco.id);
    }
    nav.hidden = false;
    $('[data-nav="voltar"]').hidden = !ondeEstava;
    const longe = document.createElement('span');
    longe.className = 'vh';
    longe.textContent = 'Ocorrência ';
    const onde = document.createElement('span');
    onde.className = 'vh';
    onde.textContent = ', em ' + (at.item.secao || at.item.pagina.dataset.titulo);
    $('[data-nav-estado]').replaceChildren(longe, (busca.atual + 1) + ' de ' + n + ': “' + busca.termo + '”', onde);
    irPara('#' + at.item.bloco.id, { focar: false });
    realcarBusca();
    // Deixa o termo entre as barras, com folga.
    const r = faixa(at.item.info, at.ini, at.fim).getBoundingClientRect();
    const fundo = innerHeight - (parseFloat(raiz.style.getPropertyValue('--altura-nav')) || 0) - alturaBarraBase();
    if (r.bottom > fundo - 20 || r.top < alturaTopo() + 8) {
      scrollBy(0, r.top - (alturaTopo() + (fundo - alturaTopo()) * 0.3));
    }
    // Quem usa Anterior e Próxima continua no botão; quem vem dos resultados vai para o trecho.
    if (botao && botao.isConnected) botao.focus({ preventScroll: true });
    else at.item.bloco.focus({ preventScroll: true });
  }
  function limparBusca() {
    busca = { termo: '', achados: [], atual: -1 };
    realcarBusca();
    $$('.alvo-busca').forEach((el) => el.classList.remove('alvo-busca'));
    devolverNavegador();
    $('[data-navegador]').hidden = true;
    regra0();
  }
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-form-busca]');
    if (!f) return;
    e.preventDefault();
    const q = f.elements.q.value;
    if (paginaAtual && paginaAtual.id !== 'busca') lembrarOndeEstava();
    if (location.hash !== '#busca') { location.hash = '#busca'; }
    setTimeout(() => executarBusca(q), 0);
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-nav]');
    if (!b) return;
    const acao = b.dataset.nav;
    if (acao === 'proxima') irParaOcorrencia(busca.atual + 1, true);
    if (acao === 'anterior') irParaOcorrencia(busca.atual - 1, true);
    if (acao === 'limpar') {
      const bloco = busca.achados[busca.atual] && busca.achados[busca.atual].item.bloco;
      limparBusca();
      if (bloco) bloco.focus({ preventScroll: true });
    }
    if (acao === 'voltar' && ondeEstava) {
      const destino = '#' + ondeEstava.bloco;
      limparBusca();
      history.pushState(null, '', destino);
      irPara(destino);
    }
  });
  // A barra da busca some quando a pessoa sai do livro para outra página do protótipo.
  addEventListener('hashchange', () => {
    const nav = $('[data-navegador]');
    if (nav && !nav.hidden && paginaAtual && !paginaAtual.classList.contains('pagina-capitulo')) {
      devolverNavegador();
      nav.hidden = true;
      regra0();
    }
  });

  // ---------------------------------------------------------------- início
  aplicarAjustes();
  let inicial = location.hash;
  if (!inicial && C === '3' && !estado.bvVisto) inicial = '#boas-vindas';
  irPara(inicial, { focar: false });
  if (!estado.bvVisto && C !== '3') abrirBoasVindas();
  tts.atualizar();
  regra0();
  // As fontes da web mudam a altura do cabeçalho depois de carregar.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(regra0);
})();
