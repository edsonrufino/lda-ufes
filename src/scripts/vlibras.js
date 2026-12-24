// "Ver em Libras" nas palavras do glossário, com o VLibras oficial do governo federal (D34).
// - Nada é baixado nem enviado antes de a pessoa apertar o botão.
// - Com o painel aberto, o VLibras traduziria qualquer clique e bloquearia links e botões do livro.
//   Aqui, só o termo pedido e o texto que a pessoa selecionar vão para a tradução.
// Código do VLibras: https://github.com/spbgovbr-vlibras/vlibras-web-browsers (testado com a versão publicada em 12/2026, 7.12.3)
import { $, HIFEN_OPCIONAL } from './comum.js';

const ENDERECO = 'https://vlibras.gov.br/app';
const LIMITE_CARREGAR = 15000;
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const painel = () => $('#vlibras-app-root');
const aberto = () => painel()?.dataset.active === 'true';

let carregando; // promessa do script do VLibras
let origem; // palavra do texto que recebe o foco quando o painel fecha
let pedido = 0; // só o último termo pedido é traduzido

function carregar() {
  carregando ??= new Promise((ok, erro) => {
    // O botão flutuante do VLibras não aparece: a entrada é o botão do glossário.
    window.VLibrasWidget = { ...window.VLibrasWidget, path: ENDERECO, showButton: false };
    const s = document.createElement('script');
    s.src = ENDERECO + '/vlibras-plugin.js';
    s.onload = ok;
    s.onerror = erro;
    document.head.append(s);
  }).catch((e) => { carregando = undefined; throw e; });
  return carregando;
}

/** Espera uma condição; devolve false se o prazo acabar ou se "desistir" responder que sim. */
async function ate(condicao, { prazo = Infinity, desistir = () => false } = {}) {
  const fim = Date.now() + prazo;
  while (!condicao()) {
    if (Date.now() > fim || desistir()) return false;
    await espera(100);
  }
  return true;
}

// O avatar só está pronto com o dicionário configurado (o VLibras o esvazia após 5 minutos fechado).
const avatarPronto = () => Boolean(window.vlibras?.translateAndPlay) && window.vlibras.config?.baseUrl !== '';

function vigiarFechamento() {
  const el = painel();
  if (!el || el.dataset.ldaVigiado) return;
  el.dataset.ldaVigiado = 'true';
  let antes = aberto();
  new MutationObserver(() => {
    const agora = aberto();
    if (antes && !agora) {
      pedido++;
      // O VLibras tentaria focar o botão flutuante, que não existe aqui.
      const foco = document.activeElement;
      if (origem?.isConnected && (foco === document.body || foco === el || !foco)) origem.focus();
    }
    antes = agora;
  }).observe(el, { attributes: true, attributeFilter: ['data-active'] });
}

async function verEmLibras(botao) {
  const meu = ++pedido;
  const caixa = botao.closest('[popover]');
  const aviso = $('[data-libras-aviso]', caixa);
  aviso.textContent = 'Abrindo o VLibras…';
  try {
    await Promise.race([carregar(), espera(LIMITE_CARREGAR).then(() => { throw new Error('prazo'); })]);
    if (!(await ate(() => window.VLibrasWidget?.open, { prazo: 5000 }))) throw new Error('sem VLibras');
    if (meu !== pedido) return;
    window.VLibrasWidget.open();
    if (!(await ate(aberto, { prazo: LIMITE_CARREGAR }))) throw new Error('não abriu');
  } catch (e) {
    if (meu === pedido) aviso.textContent = 'Não foi possível abrir o VLibras. Confira a conexão com a internet e tente de novo.';
    return;
  }
  aviso.textContent = '';
  vigiarFechamento();
  if (meu !== pedido) return;
  // A caixa do glossário fica acima de tudo: sai da frente do painel e devolve o foco à palavra.
  caixa.hidePopover();
  origem = document.activeElement;
  const desistir = () => meu !== pedido || !aberto();
  // O painel fica no fim da página: sem mover o foco, quem usa teclado teria de percorrer o capítulo até ele.
  const entrada = () => painel().shadowRoot?.querySelector('#vlibras-app-panel, button[aria-label^="Fechar"]');
  if (await ate(entrada, { prazo: 5000, desistir })) entrada().focus({ preventScroll: true });

  const jaEstava = avatarPronto();
  if (!(await ate(avatarPronto, { desistir }))) return;
  // Ao carregar, o avatar começa uma saudação depois de meio segundo; o termo vem em seguida e a interrompe.
  if (!jaEstava) await espera(800);
  if (desistir()) return;
  window.vlibras.stop?.();
  window.vlibras.translateAndPlay(botao.dataset.libras);
}

document.addEventListener('click', (e) => {
  const botao = e.target.closest?.('[data-libras]');
  if (botao) verEmLibras(botao);
});

// Esc fecha o painel quando o foco está nele (a versão publicada em 12/2026 ainda não faz isso).
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !e.defaultPrevented && aberto() && e.target === painel()) painel().dataset.active = 'false';
});

// Roda antes do VLibras (que escuta no <body>). A marca é a que o próprio VLibras usa para não tratar um clique.
window.addEventListener('click', (e) => {
  if (!aberto() || painel().contains(e.target)) return;
  const controle = e.target.closest?.('a, button, label, input, select, summary, dialog, [popover]');
  const trecho = getSelection().toString().trim();
  if (controle || !trecho) e.__vlibrasSyntheticClick = true;
  else if (trecho.includes(HIFEN_OPCIONAL)) {
    // Texto justificado: o trecho vai para a tradução sem as marcas de divisão das palavras.
    e.__vlibrasSyntheticClick = true;
    window.vlibras?.translateAndPlay?.(trecho.replaceAll(HIFEN_OPCIONAL, ''));
  }
}, true);
// Sem o sublinhado e o cursor do VLibras em tudo o que está sob o mouse.
window.addEventListener('mouseover', (e) => e.target.classList?.remove('vlibras--hover'));
