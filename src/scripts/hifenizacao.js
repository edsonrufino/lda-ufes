// Separação de sílabas do texto justificado (D21, D35).
// O navegador só separa sílabas se tiver um dicionário de português, que nem sempre está no aparelho.
// Sem ele, o texto justificado fica cheio de buracos. Por isso o próprio livro marca onde cada palavra
// pode ser dividida, com hífens opcionais (U+00AD): eles só aparecem quando a palavra quebra no fim da linha.
// - Só é carregado quando a pessoa escolhe o texto justificado; ao voltar, o texto original é devolvido.
// - Só o conteúdo dos nós de texto muda, nunca os nós. A voz, a busca e a cópia ignoram os hífens opcionais.
import { hyphenateSync } from 'hyphen/pt';
import { $$, HIFEN_OPCIONAL as H } from './comum.js';

const ONDE = '.texto p, .texto li, .previa-texto p';
const FORA = 'code, pre, kbd, button, .katex, .vh, .lda-sem-quebra, [aria-hidden="true"], [lang]:not([lang^="pt"])';
const originais = new Map(); // nó de texto → texto sem os hífens opcionais
const prontas = new Map(); // palavra → palavra com os hífens opcionais
// O prefixo "sub" fica inteiro: sub-linhar, e não su-blinhar.
const SUB = new RegExp(`^(s)u${H}bl(inh|oc)`, 'i');

// Ao menos 2 letras antes do hífen e 3 depois. Siglas (WCAG) não são divididas.
function separar(palavra) {
  if (palavra === palavra.toUpperCase()) return palavra;
  if (!prontas.has(palavra)) {
    const silabas = hyphenateSync(palavra, { hyphenChar: H }).split(H);
    while (silabas.length > 1 && silabas.at(-1).length < 3) silabas.push(silabas.splice(-2).join(''));
    while (silabas.length > 1 && silabas[0].length < 2) silabas.unshift(silabas.splice(0, 2).join(''));
    prontas.set(palavra, silabas.join(H).replace(SUB, `$1ub${H}l$2`));
  }
  return prontas.get(palavra);
}
// Endereços, e-mails e códigos ficam inteiros: um hífen ali mudaria o que está escrito.
const separarTexto = (texto) => texto.replace(/\S+/g, (t) => (/[@/\\_\d]|\.\p{L}/u.test(t) ? t : t.replace(/\p{L}{6,}/gu, separar)));

export function hifenizar() {
  for (const n of originais.keys()) if (!n.isConnected) originais.delete(n);
  for (const el of $$(ONDE)) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (originais.has(n) || n.parentElement.closest(FORA)) continue;
      const novo = separarTexto(n.data);
      if (novo === n.data) continue;
      originais.set(n, n.data);
      n.data = novo;
    }
  }
}
export function desfazer() {
  for (const [n, texto] of originais) n.data = texto;
  originais.clear();
}

// Quem copia um trecho recebe o texto sem os hífens opcionais.
document.addEventListener('copy', (e) => {
  const sel = getSelection();
  if (e.defaultPrevented || !sel.rangeCount) return;
  const copia = document.createElement('div');
  copia.append(sel.getRangeAt(0).cloneContents());
  if (!copia.textContent.includes(H)) return;
  e.clipboardData.setData('text/plain', sel.toString().replaceAll(H, ''));
  e.clipboardData.setData('text/html', copia.innerHTML.replaceAll(H, ''));
  e.preventDefault();
});
