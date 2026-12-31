import { h, icone, I } from '../dom.js';
import { RESUMO } from '../../dados/trafo/conceitos.js';

const ROTEIRO = [['pecas', 'Conheça as peças', '28 itens, por fora e por dentro'], ['funciona', 'Veja funcionando', 'Siga a energia, o óleo e mude a posição do comutador'], ['protecoes', 'Entenda as proteções', 'Simule alarmes e desligamentos'], ['manutencao', 'Treine a manutenção', 'Sete procedimentos, passo a passo'], ['placa', 'Leia a placa', 'O que cada campo quer dizer'], ['quiz', 'Teste o que aprendeu', '20 perguntas com explicação']];
export default (ctx) => ({
  barra: { separar: true, caixa: false },
  entrar() { ctx.palco.mostrar({ rotacao: true }); },
  aoClicar(id) { if (!id) return; ctx.areas.pecas.abrir(id); ctx.ir('pecas'); },
  tela: () => ({
    titulo: 'Transformador 110 MVA em 3D', volta: { t: 'Equipamentos', f: () => { location.hash = 'equipamentos'; } },
    corpo: [
      h('p', { class: 'abre' }, RESUMO.emUmaFrase),
      h('div', { class: 'conversao', role: 'img', 'aria-label': 'Entram 34,5 quilovolts com 1.840,8 ampères. Saem 138 quilovolts com 460,2 ampères.' },
        h('div', {}, h('small', {}, 'Entra, da usina'), h('b', { class: 'cor-secundario' }, '34,5 kV'), h('small', {}, '1.840,8 A')), h('div', { class: 'seta' }, h('span', {}, '× 4'), icone(I.vai)), h('div', {}, h('small', {}, 'Sai, para a linha'), h('b', { class: 'cor-primario' }, '138 kV'), h('small', {}, '460,2 A'))),
      h('button', { class: 'botao cheio largo', 'data-k': 'comecar', onclick: () => ctx.ir('pecas') }, 'Começar pelas peças', icone(I.vai)),
      h('h2', {}, 'Para que serve'), h('p', {}, RESUMO.finalidade),
      h('h2', {}, 'Onde fica'), h('p', {}, RESUMO.ondeFica),
      h('h2', {}, 'Caminho sugerido'),
      h('ol', { class: 'lista roteiro' }, ROTEIRO.map(([id, t, d], i) => h('li', {}, h('a', { href: ctx.href(id) }, h('b', { class: 'n' }, i + 1), h('span', {}, h('strong', {}, t), h('small', {}, d)))))),
      h('p', { class: 'miudo' }, 'Material de estudo. Não substitui o procedimento, a APR, a PT nem a NR-10. ', h('a', { href: ctx.href('consulta'), onclick: () => ctx.areas.consulta.abrir('limites') }, 'Limites do modelo'), '.'),
    ],
  }),
});
