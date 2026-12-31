import { h, icone, I } from '../dom.js';
import { RESUMO } from '../../dados/tracker/conceitos.js';

const ROTEIRO = [['pecas', 'Conheça as peças', '25 itens, dos módulos à bateria da TCU'], ['funciona', 'Acompanhe um dia de sol', 'Mude a hora e veja o ângulo e a sombra'], ['juntas', 'Estude as juntas', 'Cada parafuso, na ordem certa e com o torque'], ['tcu', 'Opere a TCU', 'Teclado, comissionamento, reset e alarmes'], ['manutencao', 'Treine a manutenção', 'Sete procedimentos, passo a passo'], ['quiz', 'Teste o que aprendeu', '20 perguntas com explicação']];
export default (ctx) => ({
  barra: { separar: true, caixa: false },
  entrar() { ctx.palco.mostrar({ rotacao: true }); },
  aoClicar(id) { if (!id) return; ctx.areas.pecas.abrir(id); ctx.ir('pecas'); },
  tela: () => ({
    titulo: 'Tracker solar em 3D', volta: { t: 'Equipamentos', f: () => { location.hash = 'equipamentos'; } },
    corpo: [
      h('p', { class: 'abre' }, RESUMO.emUmaFrase),
      h('div', { class: 'conversao', role: 'img', 'aria-label': 'De manhã, até 55 graus para leste. À tarde, até 55 graus para oeste.' },
        h('div', {}, h('small', {}, 'Manhã, leste'), h('b', { class: 'cor-secundario' }, '−55°')), h('div', { class: 'seta' }, h('span', {}, 'segue o sol'), icone(I.vai)), h('div', {}, h('small', {}, 'Tarde, oeste'), h('b', { class: 'cor-primario' }, '+55°'))),
      h('button', { class: 'botao cheio largo', 'data-k': 'comecar', onclick: () => ctx.ir('pecas') }, 'Começar pelas peças', icone(I.vai)),
      h('h2', {}, 'Para que serve'), h('p', {}, RESUMO.finalidade),
      h('h2', {}, 'Onde fica'), h('p', {}, RESUMO.ondeFica),
      h('h2', {}, 'Caminho sugerido'),
      h('ol', { class: 'lista roteiro' }, ROTEIRO.map(([id, t, d], i) => h('li', {}, h('a', { href: ctx.href(id) }, h('b', { class: 'n' }, i + 1), h('span', {}, h('strong', {}, t), h('small', {}, d)))))),
      h('p', { class: 'miudo' }, 'Material de estudo. Não substitui o procedimento, a APR, a PT nem a NR-10. ', h('a', { href: ctx.href('consulta'), onclick: () => ctx.areas.consulta.abrir('limites') }, 'Limites do modelo'), '.'),
    ],
  }),
});
