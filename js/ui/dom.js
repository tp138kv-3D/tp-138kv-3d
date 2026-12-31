// Ajudantes de DOM, formatação e memória local.
export function h(tag, props = {}, ...filhos) {
  const svg = tag.startsWith('svg:'), el = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag.slice(4)) : document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.setAttribute('class', v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'valor') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...filhos.flat(Infinity).filter((f) => f != null && f !== false).map(juntos));
  if (tag === 'button' && !props.type) el.type = 'button';
  return el;
}
/** 52-1, 89-1T e similares não quebram no hífen */
function juntos(f) { return typeof f === 'string' ? f.replace(/(\d)-(\d)/g, '$1-\u2060$2') : f; }
export const s = (tag, props, ...f) => h(`svg:${tag}`, props, ...f);
/** ícones de traço, 24 x 24 */
export const icone = (d) => s('svg', { viewBox: '0 0 24 24', class: 'icone', 'aria-hidden': 'true' }, ...[].concat(d).map((x) => s('path', { d: x })));
export const I = {
  volta: 'M15 5l-7 7 7 7', vai: 'M9 5l7 7-7 7', centro: ['M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', 'M12 10v4M10 12h4'], girar: ['M20 12a8 8 0 1 1-2.6-5.9', 'M20 3v4.5h-4.5'],
  tag: ['M4 5h9l7 7-7 7H4z', 'M8 12h.01'], caixa: ['M4 5h11v14H4z', 'M15 5l5 2v10l-5 2', 'M7 9h5M7 13h5'], olho: ['M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z', 'M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z'], certo: 'M5 12.5l4.5 4.5L19 7.5', baixo: 'M6 9l6 6 6-6', cima: 'M6 15l6-6 6 6', separar: ['M12 3v6M9 6l3-3 3 3', 'M12 21v-6M9 18l3 3 3-3', 'M5 12h14'], tocar: 'M8 5l11 7-11 7z', pausar: ['M8 5v14', 'M16 5v14'], errado: 'M6 6l12 12M18 6L6 18',
};
const nf = new Map();
export const num = (x, d = 0) => { if (!nf.has(d)) nf.set(d, new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })); return nf.get(d).format(x); };

const CHAVE = 'tp-138kv-3d';
export const memoria = {
  ler(k, padrao) { try { const o = JSON.parse(localStorage.getItem(CHAVE) || '{}'); return k in o ? o[k] : padrao; } catch { return padrao; } },
  gravar(k, v) { try { const o = JSON.parse(localStorage.getItem(CHAVE) || '{}'); o[k] = v; localStorage.setItem(CHAVE, JSON.stringify(o)); } catch { /* sem armazenamento: segue só em memória */ } },
};
/** texto com valores longos quebrando em linhas próprias */
export const formula = (t) => h('div', { class: 'formula' }, t.split('\n').map((l) => h('div', {}, l)));
export const nota = (tipo, titulo, ...t) => h('div', { class: `nota ${tipo}` }, titulo && h('b', {}, titulo), ...t.map((x) => (typeof x === 'string' ? h('p', {}, x) : x)));
export const passos = ({ i, n, aoIr, fim, rotulo = 'Próximo' }) => [
  h('button', { class: 'botao', 'data-k': 'ant', disabled: i === 0, onclick: () => aoIr(i - 1) }, icone(I.volta), 'Anterior'),
  h('span', { class: 'conta' }, `${i + 1} de ${n}`),
  i < n - 1 || !fim ? h('button', { class: 'botao cheio', 'data-k': 'prox', disabled: i >= n - 1, onclick: () => aoIr(i + 1) }, rotulo, icone(I.vai)) : h('button', { class: 'botao cheio', 'data-k': 'prox', onclick: fim.f }, fim.t, icone(I.vai)),
];
