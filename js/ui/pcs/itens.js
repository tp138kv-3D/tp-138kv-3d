// Lista de itens com ficha, usada pelas áreas QGBT e Média tensão.
import { h, icone, I, nota, passos } from '../dom.js';

export const ressalva = (t) => (/confer|confirm|ilustrativ/i.test(t) ? nota('conferir', 'Conferir', t) : nota('atencao', 'Atenção', t));
/** l = itens, k = aberto ou null, abrir(k), volta = nome da lista, topo = nós antes da lista */
export function telaItens({ l, k, abrir, volta, topo }) {
  if (k === null) return { corpo: [topo, h('ul', { class: 'lista' }, l.map((x, j) => h('li', {}, h('button', { class: 'item', 'data-k': `it-${x.id}`, onclick: () => abrir(j) }, h('span', {}, h('strong', {}, x.nome), h('small', {}, x.normal)), icone(I.vai)))))] };
  const x = l[k];
  return { chave: `it-${x.id}`, volta: { t: volta, f: () => abrir(null) }, corpo: [h('h2', {}, x.nome), h('p', { class: 'abre' }, x.oQueMostra), h('dl', { class: 'ficha' }, h('div', { class: 'campo' }, h('dt', {}, 'Normal'), h('dd', {}, x.normal))), x.obs && ressalva(x.obs)], rodape: passos({ i: k, n: l.length, aoIr: abrir, fim: { t: 'Voltar à lista', f: () => abrir(null) } }) };
}
