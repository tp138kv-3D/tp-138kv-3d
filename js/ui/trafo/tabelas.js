// Tabelas da placa: posições do comutador e TCs de bucha.
import { h, num, nota } from '../dom.js';
import { TAPS, TCS } from '../../dados/trafo/placa.js';

const cab = (l) => h('thead', {}, h('tr', {}, l.map((c) => h('th', { scope: 'col' }, c))));
const rola = (nome, t) => h('div', { class: 'rola', tabindex: 0, role: 'group', 'aria-label': nome }, t);
export function telaTaps(ctx) {
  const sel = ctx.palco.quadro.tap;
  return [h('p', { class: 'guia' }, 'São 17 posições, com degrau de 1.725 V. Toque numa posição para ver o seletor se mover no modelo.'),
    rola('Posições do comutador', h('table', { class: 'tab taps' }, cab(['Pos.', 'Tensão (V)', '70 MVA', '90 MVA', '110 MVA']), h('tbody', {}, TAPS.map((t) => h('tr', { 'aria-current': t.pos === sel ? 'true' : null }, h('th', { scope: 'row' }, h('button', { class: 'botao', 'data-k': `tap-${t.pos}`, 'aria-label': `Posição ${t.pos}, ${num(t.tensao)} volts`, onclick: () => { ctx.palco.mostrar({ vista: 'corte', foco: 'comutador', tap: t.pos }); ctx.atualizar(); } }, t.pos)), h('td', {}, num(t.tensao)), h('td', {}, `${num(t.i70, 1)} A`), h('td', {}, `${num(t.i90, 1)} A`), h('td', {}, `${num(t.i110, 1)} A`)))))),
    h('p', { class: 'miudo' }, 'Correntes na alta tensão, folha 15. A posição 9 tem três pontos com a mesma tensão: 9A, 9B e 9C. Na posição 1 a tensão é a maior e na 17 é a menor.')];
}
export function telaTCs() {
  return [h('p', { class: 'guia' }, 'Os TCs de bucha medem a corrente do transformador. Os números são os da placa.'),
    h('dl', { class: 'ficha' }, TCS.map((t) => h('div', {}, h('dt', {}, `TC ${t.tc}: ${t.uso}`), h('dd', {}, t.onde), t.relacoes.map((r) => h('dd', { class: 'conta' }, `${r.terminais}: ${r.relacao}, ${r.exatidao}`)), h('dd', { class: 'conta' }, `Fator térmico ${num(t.ft, 1)}`), t.conferir && h('dd', { class: 'liga' }, 'Relação pouco nítida na figura: conferir na placa')))),
    nota('perigo', 'TC nunca aberto', 'Com corrente passando, o secundário aberto gera tensão muito alta. Curto-circuite antes de mexer.')];
}
