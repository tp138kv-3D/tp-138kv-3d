// Aba "Torques" da manutenção: reconhecer o polo e escolher o aperto certo.
import { h, nota } from '../dom.js';
import { TORQUE_POLOS as T, TORQUES } from '../../dados/vcc/procedimentos.js';

export default (ctx) => {
  let tipo = 'macho', resp = null;
  const cena = () => ({ torque: tipo, sel: null });
  const troca = (id) => { tipo = id; resp = null; ctx.atualizar(); ctx.palco.mostrar(cena()); };
  return { nome: 'Torques', cena, corpo: () => {
    const p = T.find((x) => x.id === tipo), certo = resp === p.torque;
    return [h('h2', {}, 'Que polo é este?'), h('p', {}, 'Primeiro olhe o polo, depois ajuste o torquímetro. Os dois usam rosca 5/16", mas o aperto é bem diferente.'),
      h('div', { class: 'escolha dois', role: 'group', 'aria-label': 'Tipo de polo' }, T.map((x) => h('button', { 'data-k': `polo-${x.id}`, 'aria-pressed': String(x.id === tipo), onclick: () => troca(x.id) }, x.nome))),
      h('p', {}, p.reconhecer), h('p', { class: 'guia' }, 'Qual é o torque?'),
      h('div', { class: 'escolha dois', role: 'group', 'aria-label': 'Sua resposta' }, T.map((x) => h('button', { 'data-k': `aperto-${x.id}`, class: resp !== null && x.id === tipo ? 'certa' : resp === x.torque ? 'errada' : '', disabled: resp !== null, onclick: () => { resp = x.torque; ctx.atualizar(); ctx.dizer(resp === p.torque ? 'Certo.' : 'Ainda não.'); } }, x.torque))),
      resp !== null && nota(certo ? 'seguro' : 'perigo', certo ? 'Certo' : 'Ainda não', `${p.nome}: ${p.torque}. ${tipo === 'macho' ? 'Com 18 a 20 Nm o prisioneiro e o chumbo do polo podem ser danificados.' : 'Com 10 a 12 Nm o contato pode ficar frouxo e esquentar.'}`),
      p.obs && nota('conferir', 'Conferir com o fabricante', p.obs),
      h('h2', {}, 'Todos os apertos'), h('ul', { class: 'torques buchas' }, TORQUES.map((t) => h('li', { class: t.conferir ? 'sem' : '' }, h('strong', {}, t.valor), h('span', {}, t.onde, h('small', {}, [t.extra, t.folha && `Folha ${t.folha}`].filter(Boolean).join('. '))))))];
  } };
};
