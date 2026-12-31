import { h, passos } from './dom.js';
import { PLACA } from '../dados/conceitos.js';

// largura de cada campo na réplica (colunas de 12)
const LARG = { 'N.I.': 5, 'P. térm.': 6, 'Fst cont.': 6, 'Norma/ano': 12, 'Nº, encomenda e manual': 12, '1X2 - 1X3': 12, '1X1 - 1X3': 12, '2X2 - 2X3': 12, '2X1 - 2X3': 12, 'Exatidão, secundário 1': 6, 'Exatidão, secundário 2': 6, 'Carga de exatidão simultânea': 12, 'Óleo tipo': 12, 'Massa e volume do óleo': 7, 'Massa total': 5, Polaridade: 7, H2: 5, 'U induz.': 7, Tipo: 5, Ano: 3, Uso: 4, Grupo: 3, 'Umáx': 5, f: 4 };
const PECA = { H2: 'terminal-h2', '1X2 - 1X3': 'bornes', '1X1 - 1X3': 'bornes', '2X2 - 2X3': 'bornes', '2X1 - 2X3': 'bornes', 'Óleo tipo': 'oleo', 'Massa e volume do óleo': 'oleo', 'Massa total': 'olhais' };
/** o = { PLACA, larg(campo), peca(campo), rodape, tabelas: [[id, nome, () => corpo]] } */
export const criarPlaca = ({ PLACA, larg, pecaDe, legenda, tabelas = [] }) => (ctx) => {
  let i = 0, aba = 'placa';
  const ir = (k) => { i = k; ctx.atualizar(); };
  return {
    barra: { vista: false, separar: false, caixa: false, rotulos: false },
    entrar() { ctx.palco.mostrar({ foco: 'placa', sel: null }); },
    aoClicar() {},
    tela() {
      const p = PLACA[i], peca = pecaDe(p);
      const cab = tabelas.length ? { abas: [['placa', 'Placa'], ...tabelas.map(([id, n]) => [id, n])], aba, aoAba: (a) => { aba = a; ctx.atualizar({ topo: true }); } } : {}, tab = tabelas.find(([id]) => id === aba);
      if (tab) return { titulo: 'Placa de características', chave: aba, ...cab, corpo: tab[2](ctx) };
      return { titulo: 'Placa de características', chave: 'placa', ...cab, voz: `${p.campo}: ${p.valor}`,
        corpo: [h('div', { class: 'placa-sig', 'aria-live': 'polite' }, h('small', {}, p.campo), h('strong', {}, p.valor), h('p', {}, p.significado), peca && h('button', { class: 'link', 'data-k': 'ver-peca', onclick: () => { ctx.areas.pecas.abrir(peca); ctx.ir('pecas'); } }, 'Ver a peça no modelo')),
          h('div', { class: 'placa', role: 'group', 'aria-label': 'Campos da placa. Toque para entender.' }, PLACA.map((q, k) => h('button', { style: `grid-column:span ${larg(q)}`, 'data-k': `placa-${k}`, 'aria-pressed': String(k === i), onclick: () => ir(k) }, h('small', {}, q.campo), h('b', {}, q.valor)))),
          h('p', { class: 'miudo' }, legenda)],
        rodape: passos({ i, n: PLACA.length, aoIr: ir, fim: { t: 'Ir para o quiz', f: () => ctx.ir('quiz') } }) };
    },
  };
};
export default criarPlaca({ PLACA, larg: (q) => LARG[q.campo] || 4, pecaDe: (q) => PECA[q.campo], legenda: 'Réplica didática da Figura 01, folha 10. Para trabalhar, leia a placa do próprio equipamento.' });
