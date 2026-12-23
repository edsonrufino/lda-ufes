// Página de busca. Ignora acentos e maiúsculas e, sem resultado, procura a palavra mais parecida.
import { $, lerGuardado, normalizar } from './comum.js';

const form = $('[data-form-busca]');
const campo = $('#busca-campo');
const estado = $('[data-busca-estado]');
const sugestoesEl = $('[data-busca-sugestoes]');
const lista = $('[data-busca-resultados]');
const { indice: urlIndice, base } = form.dataset;

let indice = null;
let vocabulario = null;

async function carregar() {
  if (indice) return;
  const dados = await (await fetch(urlIndice)).json();
  indice = dados.map((e) => ({ ...e, norm: normalizar(e.texto), normSecao: normalizar(e.secao ?? '').n }));
  vocabulario = new Map();
  for (const e of dados) {
    for (const m of ((e.secao ?? '') + ' ' + e.texto).matchAll(/[\p{L}\p{N}]+/gu)) {
      if (m[0].length < 3) continue;
      const k = normalizar(m[0]).n;
      const v = vocabulario.get(k) || { forma: m[0].toLowerCase(), n: 0 };
      v.n += 1;
      vocabulario.set(k, v);
    }
  }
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
function parecidas(palavra) {
  const limite = palavra.length <= 4 ? 1 : 2;
  const achadas = [];
  vocabulario.forEach((v, k) => {
    if (Math.abs(k.length - palavra.length) > limite) return;
    const dist = distancia(palavra, k);
    if (dist > 0 && dist <= limite) achadas.push({ forma: v.forma, dist, n: v.n });
  });
  return achadas.sort((a, b) => a.dist - b.dist || b.n - a.n).slice(0, 3);
}
const procurar = (termo) => indice.filter((e) => e.norm.n.includes(termo) || e.normSecao.includes(termo));

function item(e, termo, termoNorm) {
  const li = document.createElement('li');
  const a = document.createElement('a');
  const [caminho, secao] = e.href.split('#');
  a.href = base.replace(/\/$/, '') + caminho + '?busca=' + encodeURIComponent(termo) + (secao ? '#' + secao : '');
  a.textContent = e.capitulo + (e.secao ? ' · ' + e.secao : '');
  li.append(a);
  const i = e.norm.n.indexOf(termoNorm);
  if (i !== -1) {
    const ini = e.norm.mapa[i];
    const fim = e.norm.mapa[i + termoNorm.length - 1] + 1;
    const de = Math.max(0, ini - 70);
    const ate = Math.min(e.texto.length, fim + 90);
    const p = document.createElement('p');
    const mark = document.createElement('mark');
    mark.textContent = e.texto.slice(ini, fim);
    p.append((de > 0 ? '… ' : '') + e.texto.slice(de, ini), mark, e.texto.slice(fim, ate) + (ate < e.texto.length ? ' …' : ''));
    li.append(p);
  }
  return li;
}

async function buscar(texto) {
  const q = texto.trim().replace(/\s+/g, ' ');
  sugestoesEl.replaceChildren();
  lista.replaceChildren();
  history.replaceState(null, '', location.pathname + (q ? '?q=' + encodeURIComponent(q) : ''));
  if (q.length < 2) { estado.textContent = q ? 'Digite pelo menos duas letras.' : ''; return; }
  try {
    await carregar();
  } catch (e) {
    estado.textContent = 'Não foi possível carregar a busca. Recarregue a página.';
    return;
  }
  let usado = q;
  let termo = normalizar(q).n;
  let achados = procurar(termo);
  if (!achados.length) {
    const opcoes = termo.split(' ').map((p) => (p.length >= 3 ? parecidas(p) : []));
    if (opcoes.some((o) => o.length)) {
      const corrigido = termo.split(' ').map((p, i) => (opcoes[i][0] ? opcoes[i][0].forma : p)).join(' ');
      const novos = procurar(normalizar(corrigido).n);
      if (novos.length) {
        achados = novos;
        usado = corrigido;
        termo = normalizar(corrigido).n;
        const aviso = document.createElement('p');
        aviso.textContent = 'Nenhum trecho tem “' + q + '”. Mostramos os trechos com “' + corrigido + '”, a palavra mais parecida.';
        sugestoesEl.append(aviso);
        opcoes.flat().filter((o) => !corrigido.includes(o.forma)).slice(0, 2).forEach((o) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'botao';
          b.textContent = 'Buscar por “' + o.forma + '”';
          b.addEventListener('click', () => { campo.value = o.forma; buscar(o.forma); });
          sugestoesEl.append(b);
        });
      }
    }
  }
  estado.textContent = !achados.length
    ? 'Nenhum trecho encontrado para “' + q + '”. Tente outra palavra ou só o começo dela.'
    : achados.length === 1 ? '1 trecho encontrado.' : achados.length + ' trechos encontrados.';
  lista.append(...achados.map((e) => item(e, usado, termo)));
}

form.addEventListener('submit', (e) => { e.preventDefault(); buscar(campo.value); });

// "Voltar para onde eu estava": o lugar guardado quando a pessoa saiu do capítulo.
const antes = lerGuardado('lda:antes:' + base, null, 'sessionStorage');
if (antes) {
  const p = $('[data-voltar-leitura]');
  p.hidden = false;
  $('a', p).href = antes.href;
}

const inicial = new URLSearchParams(location.search).get('q') ?? '';
campo.value = inicial;
if (inicial) buscar(inicial);
