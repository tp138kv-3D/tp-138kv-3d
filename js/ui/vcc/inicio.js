import { h, icone, I } from '../dom.js';
import { RESUMO } from '../../dados/vcc/conceitos.js';
import { PECAS } from '../../dados/vcc/pecas.js';

const ROTEIRO = [['pecas', 'Conheça as peças', `${PECAS.length} itens, da bateria ao retificador`], ['funciona', 'Veja o sistema trabalhar', 'Falte a energia, crie uma fuga à terra, abra um disjuntor'], ['baterias', 'Meça o banco', 'Encoste as pontas, leia o visor e diga se está bom'], ['painel', 'Conheça o painel', 'Frente, 40 disjuntores e interior'], ['manutencao', 'Treine a manutenção', 'Três procedimentos, passo a passo'], ['quiz', 'Teste o que aprendeu', '20 perguntas com explicação']];
export default (ctx) => ({
  barra: { separar: true, caixa: true },
  entrar() { ctx.palco.mostrar({ rotacao: false }); },
  aoClicar(id) { if (!id) return; ctx.areas.pecas.abrir(id); ctx.ir('pecas'); },
  tela: () => ({
    titulo: 'Serviço auxiliar CC em 3D', volta: { t: 'Equipamentos', f: () => { location.hash = 'equipamentos'; } },
    corpo: [
      h('p', { class: 'abre' }, RESUMO.emUmaFrase),
      h('div', { class: 'conversao', role: 'img', 'aria-label': '60 elementos de 2 volts em série formam 125 volts em corrente contínua.' },
        h('div', {}, h('small', {}, '60 elementos de'), h('b', { class: 'cor-secundario' }, '2 V')), h('div', { class: 'seta' }, h('span', {}, 'em série'), icone(I.vai)), h('div', {}, h('small', {}, 'Nominal'), h('b', { class: 'cor-primario' }, '125 Vcc'))),
      h('button', { class: 'botao cheio largo', 'data-k': 'comecar', onclick: () => ctx.ir('pecas') }, 'Começar pelas peças', icone(I.vai)),
      h('h2', {}, 'Para que serve'), h('p', {}, RESUMO.finalidade),
      h('h2', {}, 'Onde fica'), h('p', {}, RESUMO.ondeFica),
      h('h2', {}, 'Caminho sugerido'),
      h('ol', { class: 'lista roteiro' }, ROTEIRO.map(([id, t, d], i) => h('li', {}, h('a', { href: ctx.href(id) }, h('b', { class: 'n' }, i + 1), h('span', {}, h('strong', {}, t), h('small', {}, d)))))),
      h('p', { class: 'miudo' }, 'Material de estudo. Não substitui o procedimento, a APR, a PT nem a NR-10. ', h('a', { href: ctx.href('consulta'), onclick: () => ctx.areas.consulta.abrir('limites') }, 'Limites do modelo'), '.'),
    ],
  }),
});
