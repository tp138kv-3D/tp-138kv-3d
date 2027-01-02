// Área "QGBT": frente, 40 entradas, interior e TAGs do documento.
import { h, icone, I, nota, passos } from '../dom.js';
import { FRENTE, INTERIOR, TAGS } from '../../dados/pcs/painel.js';
import { ENTRADAS } from '../../cena/pcs/index.js';
import { abrirPara } from './modelo.js';
import { telaItens } from './itens.js';

export default (ctx) => {
  let aba = 'frente', item = null, lado = 1, queimada = null;
  const LISTA = { frente: FRENTE, dentro: INTERIOR }, doLado = () => ENTRADAS.filter((e) => e.g === lado);
  function cena() {
    if (aba === 'entradas') { const e = item === null ? null : doLado()[item]; return ctx.palco.mostrar(e ? { foco: 'fusiveis', sel: null, vista: 'corte', caixa: true, entrada: e.tag, queimada: queimada === e.tag ? queimada : null } : { foco: 'fusiveis', sel: null, vista: 'corte', caixa: true }); }
    if (aba === 'tags') { const p = item === null ? 'qgbt' : TAGS[item][3]; return ctx.palco.mostrar({ foco: p, sel: item === null ? null : undefined, ...abrirPara(p) }); }
    const x = item === null ? null : LISTA[aba][item];
    ctx.palco.mostrar(x ? { foco: x.peca, ...abrirPara(x.peca) } : { foco: 'qgbt', sel: null, ...(aba === 'dentro' ? { vista: 'corte', caixa: true } : {}) });
  }
  const abrir = (k) => { item = k; queimada = null; ctx.atualizar({ topo: k === null }); cena(); };
  function entradas() {
    const l = doLado();
    if (item === null) return { corpo: [h('div', { class: 'escolha dois', role: 'group', 'aria-label': 'Lado do QGBT' }, [1, 2].map((g) => h('button', { 'data-k': `lado-${g}`, 'aria-pressed': String(lado === g), onclick: () => { lado = g; ctx.atualizar(); } }, `Lado ${g}`, h('small', {}, `vai ao Q${g}`)))),
      h('p', { class: 'guia' }, 'Toque em uma entrada para ver onde ela fica.'), ['Frente', 'Fundo'].map((n, f) => [h('h2', {}, n), h('div', { class: 'grade-ent' }, l.slice(f * 10, f * 10 + 10).map((e, j) => h('button', { 'data-k': `ent-${e.tag}`, onclick: () => abrir(f * 10 + j) }, e.tag)))]),
      nota('conferir', 'Conferir no local', 'A ordem na frente e no fundo segue os Procedimentos 2 e 7. Leia a etiqueta antes de trabalhar. Qual inversor está em cada entrada não consta no documento.')] };
    const e = l[item], q = queimada === e.tag;
    return { chave: `ent-${e.tag}`, volta: { t: 'Entradas', f: () => abrir(null) }, corpo: [h('h2', {}, `Entrada ${e.tag}`), h('p', { class: 'abre' }, `Lado ${e.g}, ${e.atras ? 'no fundo' : 'na frente'}. Vai para a barra do Q${e.g}.`),
      h('p', { class: `estado ${q ? 'perigo' : 'seguro'}`, 'aria-live': 'polite' }, q ? 'Um fusível aberto' : 'Três fusíveis bons'),
      h('button', { class: 'botao largo', 'data-k': 'queimar', onclick: () => { queimada = q ? null : e.tag; ctx.atualizar(); ctx.palco.ajustar({ queimada }); } }, q ? 'Trocar o fusível na simulação' : 'Simular fusível queimado'),
      h('dl', { class: 'ficha' }, h('div', { class: 'campo' }, h('dt', {}, 'Fusíveis'), h('dd', {}, '3 de 200 A, classe 800 V, um por fase')), h('div', { class: 'falha' }, h('dt', {}, 'Se um abrir'), h('dd', {}, 'O inversor perde uma fase e para. As outras entradas seguem.'))),
      q && nota('atencao', 'Antes de trocar', 'Pare o inversor, isole os dois lados, teste ausência de tensão e procure a causa. Troque por fusível de mesma corrente, tensão e tipo.')],
    rodape: passos({ i: item, n: l.length, aoIr: abrir, fim: { t: 'Voltar às entradas', f: () => abrir(null) } }) };
  }
  const tags = () => ({ corpo: [h('p', { class: 'guia' }, 'O que cada código do painel quer dizer, segundo o documento. Toque para ver no modelo.'), h('ul', { class: 'lista' }, TAGS.map(([t, d, f], k) => h('li', {}, h('button', { class: 'item', 'data-k': `tag-${k}`, 'aria-pressed': String(item === k), onclick: () => { item = k; ctx.atualizar(); cena(); } }, h('span', {}, h('strong', {}, t), h('small', {}, `${d}. Folha ${f}.`)), icone(I.vai)))))] });
  const topo = () => [h('p', { class: 'guia' }, aba === 'frente' ? 'O que dá para saber sem abrir a porta. Toque em cada item.' : 'O que fica atrás das portas. Abrir, só com autorização.'), aba === 'dentro' && nota('perigo', 'Uma porta de cada vez', 'Nunca abra ao mesmo tempo as portas de dois painéis frente a frente. Elas fecham a rota de fuga (folha 8).')];
  return {
    barra: { separar: false, caixa: false }, entrar: cena,
    aoClicar(id, tipo, n) { if (n && ENTRADAS.some((e) => e.tag === n)) { const e = ENTRADAS.find((x) => x.tag === n); aba = 'entradas'; lado = e.g; return abrir(e.i - 1); } const l = LISTA[aba], k = l ? l.findIndex((x) => x.peca === id) : -1; if (k >= 0) abrir(k); },
    tela: () => ({ titulo: 'QGBT', chave: aba, abas: [['frente', 'Frente'], ['entradas', 'Entradas'], ['dentro', 'Por dentro'], ['tags', 'TAGs']], aba, aoAba: (a) => { aba = a; item = null; queimada = null; ctx.atualizar({ topo: true }); cena(); }, ...(aba === 'entradas' ? entradas() : aba === 'tags' ? tags() : telaItens({ l: LISTA[aba], k: item, abrir, volta: aba === 'frente' ? 'Frente do QGBT' : 'Por dentro', topo: topo() })) }),
  };
};
