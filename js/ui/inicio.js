import { h, icone, I } from './dom.js';
import { RESUMO } from '../dados/conceitos.js';

const ROTEIRO = [['pecas', 'Conheça as peças', '15 itens da Figura 03, por fora e por dentro'], ['funciona', 'Veja funcionando', 'Mude a tensão e acompanhe a conta'], ['subestacao', 'Vá para a subestação', 'Siga o sinal e opere as chaves'], ['manutencao', 'Treine a manutenção', 'Seis procedimentos, passo a passo'], ['placa', 'Leia a placa', 'O que cada campo quer dizer'], ['quiz', 'Teste o que aprendeu', '15 perguntas com explicação']];

export default (ctx) => ({
  barra: { separar: true, caixa: false },
  entrar() { ctx.palco.mostrar({ rotacao: true }); },
  aoClicar(id) { if (!id) return; ctx.areas.pecas.abrir(id); ctx.ir('pecas'); },
  tela: () => ({
    titulo: 'TP 138 kV em 3D', volta: { t: 'Equipamentos', f: () => { location.hash = 'equipamentos'; } },
    corpo: [
      h('p', { class: 'abre' }, RESUMO.emUmaFrase),
      h('div', { class: 'conversao', role: 'img', 'aria-label': 'Na linha, 79.674 volts entre fase e terra. No borne, 66,4 volts. Relação 1200 para 1.' },
        h('div', {}, h('small', {}, 'Linha, fase-terra'), h('b', { class: 'cor-primario' }, '79.674 V')), h('div', { class: 'seta' }, h('span', {}, '÷ 1200'), icone(I.vai)), h('div', {}, h('small', {}, 'Borne 1X2-1X3'), h('b', { class: 'cor-secundario' }, '66,4 V'))),
      h('button', { class: 'botao cheio largo', 'data-k': 'comecar', onclick: () => ctx.ir('pecas') }, 'Começar pelas peças', icone(I.vai)),
      h('h2', {}, 'Para que serve'), h('p', {}, RESUMO.finalidade),
      h('h2', {}, 'Onde fica'), h('p', {}, RESUMO.ondeFica),
      h('h2', {}, 'Caminho sugerido'),
      h('ol', { class: 'lista roteiro' }, ROTEIRO.map(([id, t, d], i) => h('li', {}, h('a', { href: ctx.href(id) }, h('b', { class: 'n' }, i + 1), h('span', {}, h('strong', {}, t), h('small', {}, d)))))),
      h('p', { class: 'miudo' }, 'Material de estudo. Não substitui o procedimento, a APR, a PT nem a NR-10. ', h('a', { href: ctx.href('consulta'), onclick: () => ctx.areas.consulta.abrir('limites') }, 'Limites do modelo'), '.'),
    ],
  }),
});
