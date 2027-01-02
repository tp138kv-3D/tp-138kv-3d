import { h, icone, I } from '../dom.js';
import { RESUMO } from '../../dados/pcs/conceitos.js';
import { PECAS } from '../../dados/pcs/pecas.js';

const ROTEIRO = [['pecas', 'Conheça as peças', `${PECAS.length} itens, do fusível ao transformador`], ['funciona', 'Veja a PCS trabalhar', 'Um dia de sol, defeitos e exercícios'], ['qgbt', 'Conheça o QGBT', 'Frente, 40 entradas e interior'], ['media', 'Treine a média tensão', 'Manobra, aterramento, gás e relé'], ['manutencao', 'Treine a manutenção', 'Doze procedimentos, passo a passo'], ['quiz', 'Teste o que aprendeu', '20 perguntas com explicação']];
export default (ctx) => ({
  barra: { separar: true, caixa: true },
  entrar() { ctx.palco.mostrar({ rotacao: false }); },
  aoClicar(id) { if (!id) return; ctx.areas.pecas.abrir(id); ctx.ir('pecas'); },
  tela: () => ({
    titulo: 'PCS em skid em 3D', volta: { t: 'Equipamentos', f: () => { location.hash = 'equipamentos'; } },
    corpo: [
      h('p', { class: 'abre' }, RESUMO.emUmaFrase),
      h('div', { class: 'conversao', role: 'img', 'aria-label': '40 entradas em baixa tensão passam pelo transformador de 7 MVA e saem em média tensão.' },
        h('div', {}, h('small', {}, 'Chegam em baixa tensão'), h('b', { class: 'cor-secundario' }, '40 entradas')), h('div', { class: 'seta' }, h('span', {}, '7 MVA'), icone(I.vai)), h('div', {}, h('small', {}, 'Painel de'), h('b', { class: 'cor-primario' }, '36 kV'))),
      h('button', { class: 'botao cheio largo', 'data-k': 'comecar', onclick: () => ctx.ir('pecas') }, 'Começar pelas peças', icone(I.vai)),
      h('h2', {}, 'O que é'), h('p', {}, RESUMO.oQueE),
      h('h2', {}, 'Para que serve'), h('p', {}, RESUMO.finalidade),
      h('h2', {}, 'Onde fica'), h('p', {}, RESUMO.ondeFica),
      h('h2', {}, 'Caminho sugerido'),
      h('ol', { class: 'lista roteiro' }, ROTEIRO.map(([id, t, d], i) => h('li', {}, h('a', { href: ctx.href(id) }, h('b', { class: 'n' }, i + 1), h('span', {}, h('strong', {}, t), h('small', {}, d)))))),
      h('p', { class: 'miudo' }, 'Os 36 kV são a classe do painel, não a tensão de trabalho. Material de estudo: não substitui o procedimento, a APR, a PT nem a NR-10. ', h('a', { href: ctx.href('consulta'), onclick: () => ctx.areas.consulta.abrir('limites') }, 'Limites do modelo'), '.'),
    ],
  }),
});
