// Funções usadas pela leitura e pela busca.
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

export function lerGuardado(chave, padrao, onde = 'localStorage') {
  try { return JSON.parse(window[onde].getItem(chave)) ?? padrao; } catch (e) { return padrao; }
}
export function guardar(chave, valor, onde = 'localStorage') {
  try { window[onde].setItem(chave, JSON.stringify(valor)); } catch (e) { /* sem armazenamento: vale só nesta página */ }
}

// Marca onde uma palavra pode ser dividida; só aparece quando ela quebra no fim da linha (hifenizacao.js).
export const HIFEN_OPCIONAL = '\u00AD';

// Ignora acentos e maiúsculas, guardando a posição de cada letra no texto original.
export function normalizar(s) {
  let n = '';
  const mapa = [];
  for (let i = 0; i < s.length; i++) {
    const d = s[i].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    for (const ch of d) { n += ch; mapa.push(i); }
  }
  return { n, mapa };
}
