// Aba "Torques" da manutenção: tabelas do documento e treino da sequência de aperto dos flanges.
import { h, num, nota, icone, I } from '../dom.js';
import { tabela } from '../manutencao.js';
import { TABELA_TORQUE as T, TORQUE_BUCHAS as B, SEQUENCIA_APERTO as S, TORQUES } from '../../dados/trafo/procedimentos.js';

export default (ctx) => {
  let furos = 6, etapa = 0, feito = 0, erro = null, diam = 'M12', tipo = 1;
  const flange = () => S.flanges.find((f) => f.furos === furos), fim = () => etapa >= S.etapas.length;
  const zera = () => { etapa = 0; feito = 0; erro = null; };
  function apertar(n) {
    if (fim()) return;
    if (n === feito + 1) { erro = null; feito = n; if (feito === furos) { etapa += 1; feito = 0; } } else erro = n;
    ctx.atualizar(); const p = fim() ? 'Sequência completa.' : erro ? `Ainda não. O próximo é o ${feito + 1}.` : feito ? `Parafuso ${n} apertado.` : `Etapa concluída. Agora ${S.etapas[etapa].pct} por cento.`; ctx.dizer(p);
  }
  const consulta = () => {
    const l = T.linhas.find((x) => x.d === diam), v = l.t[tipo], t = T.tipos[tipo];
    const lista = (id, nome, ops, at, f) => h('label', { class: 'campo-sel', for: id }, h('span', {}, nome), h('select', { id, 'data-k': id, onchange: (e) => { f(e.target.value); ctx.atualizar(); } }, ops.map(([k, n]) => h('option', { value: k, selected: String(k) === String(at) }, n))));
    return [h('h2', {}, 'Qual torque usar?'), lista('t-diam', 'Parafuso', T.linhas.map((x) => [x.d, x.d]), diam, (x) => { diam = x; }), lista('t-tipo', 'Onde ele está', T.tipos.map((x, k) => [k, `${x.nome}: ${x.curto}`]), tipo, (x) => { tipo = +x; }),
      h('div', { class: 'torque', 'aria-live': 'polite' }, h('strong', {}, v ? `${num(v)} Nm` : 'Sem valor'), h('span', {}, `${diam}, ${t.nome}`, h('small', {}, v ? t.material : 'A tabela não traz este caso. Não use o valor da coluna ao lado.')))];
  };
  function treino() {
    const f = flange();
    return [h('h2', {}, 'Treine a sequência de aperto'), h('p', {}, S.porque),
      h('div', { class: 'escolha', role: 'group', 'aria-label': 'Quantidade de parafusos' }, S.flanges.map((x) => h('button', { 'data-k': `furos-${x.furos}`, 'aria-pressed': String(x.furos === furos), onclick: () => { furos = x.furos; zera(); ctx.atualizar(); } }, `${x.furos} parafusos`))),
      h('ol', { class: 'etapas' }, S.etapas.map((e, k) => h('li', { class: k < etapa ? 'feita' : '', 'aria-current': k === etapa ? 'step' : null }, `${e.pct}%`))),
      h('div', { class: 'flange', role: 'group', 'aria-label': 'Flange visto de cima' }, h('span', {}, fim() ? 'Pronto' : `${S.etapas[etapa].pct}%`),
        f.pontos.map(({ n, ang }) => { const a = (ang * Math.PI) / 180, ap = fim() || n <= feito; return h('button', { 'data-k': `par-${n}`, class: `${ap ? 'ok' : ''} ${erro === n ? 'nao' : ''}`, 'aria-label': `Parafuso ${n}${ap ? ', apertado nesta etapa' : ''}`, style: `left:${50 + 40 * Math.sin(a)}%;top:${50 - 40 * Math.cos(a)}%`, onclick: () => apertar(n) }, n); })),
      fim() ? nota('seguro', 'Sequência completa', 'Foram três voltas: 30, 70 e 100% do torque final. Depois, marque o parafuso com o marcador industrial.') : erro ? nota('atencao', 'Ainda não', `O próximo é o parafuso ${feito + 1}, do outro lado. Apertar vizinhos em seguida entorta o flange.`) : h('p', { class: 'guia' }, `Toque no parafuso ${feito + 1}.`),
      h('button', { class: 'botao', 'data-k': 'recomecar', onclick: () => { zera(); ctx.atualizar(); } }, icone(I.girar), 'Recomeçar'), h('p', { class: 'miudo' }, `Sequência da folha ${S.folha} e etapas da folha ${S.folhaEtapas}.`)];
  }
  return { nome: 'Torques', cena: () => ({ foco: 'bucha-bt', sel: null }),
    corpo: () => [consulta(), treino(),
      tabela({ titulo: T.titulo, folha: T.folha, obs: T.obs, colunas: ['Rosca', ...T.tipos.map((t) => t.nome)], linhas: T.linhas.map((l) => [l.d, ...l.t.map((v) => (v ? num(v) : '-'))]) }),
      h('ul', { class: 'pontos' }, T.tipos.map((t) => h('li', {}, h('strong', {}, `${t.nome}: `), `${t.curto}. ${t.material}.`))), h('ul', { class: 'pontos' }, TORQUES.filter((t) => / Nm$/.test(t.valor) && !/ a /.test(t.valor)).map((t) => h('li', {}, h('strong', {}, `${t.valor}: `), `${t.onde}. ${t.extra}. Folha ${t.folha}.`))),
      h('h2', {}, B.titulo), h('ul', { class: 'torques buchas' }, B.linhas.map((l) => h('li', {}, h('strong', {}, l.torque), h('span', {}, l.bucha, h('small', {}, `${l.parafusos} parafusos ${l.rosca}, ${l.material.toLowerCase()}`))))), h('p', { class: 'miudo' }, `${B.nota} Folha ${B.folha}.`), nota('conferir', 'Conferir com o fabricante', B.obs)] };
};
