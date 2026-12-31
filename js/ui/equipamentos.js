// Tela de início: escolha do equipamento.
import { h, icone, I } from './dom.js';
import { EQUIPAMENTOS } from '../dados/equipamentos.js';

export function montarEquipamentos(el) {
  el.replaceChildren(h('div', { class: 'eqs' },
    h('h1', { id: 'eqs-titulo', tabindex: -1 }, 'Equipamentos em 3D'),
    h('p', { class: 'eqs-guia' }, 'Escolha o equipamento que você quer estudar.'),
    h('ul', { class: 'eqs-grade' },
      EQUIPAMENTOS.map((e) => h('li', {}, h('a', { class: 'eq-cartao', href: `#${e.base}inicio`, 'data-eq': e.id },
        h('img', { src: e.imagem, alt: e.alt, width: 720, height: 720 }),
        h('span', { class: 'eq-texto' }, h('strong', {}, e.nome), h('span', { class: 'eq-tipo' }, e.tipo), h('small', {}, e.texto), h('span', { class: 'eq-abrir' }, 'Abrir', icone(I.vai)))))),
      h('li', { class: 'eq-vago' }, h('strong', {}, 'Próximo equipamento'), h('span', {}, 'Em preparação'))),
    h('p', { class: 'eqs-aviso' }, 'Material de estudo. Não substitui o procedimento, a APR, a PT nem a NR-10.')));
}
