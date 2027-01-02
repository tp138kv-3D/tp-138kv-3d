// Área "Painel": frente, 40 disjuntores, interior e diagnóstico do sistema.
import { h, icone, I, nota, passos } from '../dom.js';
import { criarCasos } from '../casos.js';
import { DISJUNTORES, FRENTE, INTERIOR } from '../../dados/vcc/painel.js';
import { SITUACOES } from '../../dados/vcc/exercicios.js';
import { abrirPara } from './modelo.js';

const ressalva = (t) => (/confer|confirm|ilustrativ|compar/i.test(t) ? nota('conferir', 'Conferir', t) : nota('atencao', 'Atenção', t));

export default (ctx) => {
  let aba = 'frente', item = null, disj = {}, filtro = 'todos';
  const ir = () => { ctx.atualizar({ topo: true }); cena(); }, casos = criarCasos(ctx, { SITUACOES, quadro: (c) => ({ foco: c.peca }), ir });
  const LISTA = { frente: FRENTE, dentro: INTERIOR }, ligado = (d) => disj[d.tag] ?? d.ligado;
  const disjs = () => DISJUNTORES.filter((d) => filtro === 'todos' || (filtro === 'reserva' ? d.reserva : d.par));
  const destaque = () => { const d = aba === 'disj' && item !== null ? disjs()[item] : null; return d ? { [d.tag]: ligado(d) } : {}; };
  function cena() {
    if (aba === 'casos') return casos.cena();
    if (aba === 'disj') return ctx.palco.mostrar({ foco: 'disjuntores', sel: null, caixa: true, disj: { ...disj, ...destaque() } });
    const x = item === null ? null : LISTA[aba][item];
    ctx.palco.mostrar(x ? { foco: x.peca, ...abrirPara(x.peca) } : { foco: 'painel', sel: null, ...(aba === 'dentro' ? { vista: 'corte', caixa: true, interior: true } : {}) });
  }
  const abrir = (k) => { item = k; ctx.atualizar({ topo: k === null }); cena(); };
  const lista = (l, chave, linha) => h('ul', { class: 'lista' }, l.map((x, k) => h('li', {}, h('button', { class: 'item', 'data-k': chave(x), onclick: () => abrir(k) }, linha(x), icone(I.vai)))));
  function pecas() {
    const l = LISTA[aba];
    if (item === null) return { corpo: [h('p', { class: 'guia' }, aba === 'frente' ? 'O que dá para saber sem abrir a porta. Toque em cada item.' : 'O que fica atrás da contraporta. Abrir, só com autorização.'), aba === 'dentro' && nota('perigo', 'Aqui verde não é terra', 'Neste painel o amarelo marca o positivo e o verde marca o negativo. Os dois são condutores vivos de CC. Confirme no esquema.'), lista(l, (x) => `it-${x.id}`, (x) => h('span', {}, h('strong', {}, x.nome), h('small', {}, x.normal || x.oQueMostra)))] };
    const x = l[item];
    return { chave: `${aba}-${x.id}`, volta: { t: aba === 'frente' ? 'Frente do painel' : 'Por dentro', f: () => abrir(null) }, corpo: [h('h2', {}, x.nome), h('p', { class: 'abre' }, x.oQueMostra), x.normal && h('dl', { class: 'ficha' }, h('div', { class: 'campo' }, h('dt', {}, 'Normal'), h('dd', {}, x.normal))), x.obs && ressalva(x.obs)], rodape: passos({ i: item, n: l.length, aoIr: abrir, fim: { t: 'Voltar à lista', f: () => abrir(null) } }) };
  }
  function disjuntores() {
    const l = disjs();
    if (item === null) return { corpo: [h('div', { class: 'escolha', role: 'group', 'aria-label': 'Filtro' }, [['todos', 'Todos'], ['dupla', 'Com par'], ['reserva', 'Reservas']].map(([id, t]) => h('button', { 'data-k': `f-${id}`, 'aria-pressed': String(filtro === id), onclick: () => { filtro = id; ctx.atualizar(); } }, t))),
      h('p', { class: 'guia' }, 'Ímpares na coluna da esquerda, pares na da direita. O estado é o das fotos.'), lista(l, (d) => `disj-${d.tag}`, (d) => h('span', {}, h('strong', {}, `72.${d.tag}: ${d.nome}`), h('small', { class: ligado(d) ? 'liga' : 'desliga' }, ligado(d) ? 'ligado' : 'desligado'))),
      nota('conferir', 'Conferir no esquema', 'O procedimento cita de 72.A1 até 72.A45. Os de 72.A42 a 72.A45 não foram identificados nas fotos.')] };
    const d = l[item], on = ligado(d), par = d.par && DISJUNTORES.find((q) => q.tag === d.par);
    return { chave: `disj-${d.tag}`, volta: { t: 'Disjuntores', f: () => abrir(null) }, corpo: [h('h2', {}, `72.${d.tag}`), h('p', { class: 'abre' }, d.nome),
      h('p', { class: `estado ${on ? 'seguro' : 'atencao'}`, 'aria-live': 'polite' }, `${on ? 'Ligado' : 'Desligado'}${on === d.ligado ? ', como nas fotos' : ', só na simulação'}`), h('button', { class: 'botao largo', 'data-k': 'manobra', onclick: () => { disj = { ...disj, [d.tag]: !on }; ctx.atualizar(); ctx.palco.ajustar({ disj }); } }, on ? 'Desligar na simulação' : 'Ligar na simulação'),
      h('dl', { class: 'ficha' }, h('div', { class: 'falha' }, h('dt', {}, 'Se desligar'), h('dd', {}, d.seDesligar)), par && h('div', {}, h('dt', {}, 'Par'), h('dd', {}, `72.${par.tag}: ${par.nome}. ${ligado(par) ? 'Está ligado.' : 'Está desligado.'}`))), d.obs && ressalva(d.obs), h('p', { class: 'miudo' }, 'No campo, não manobre disjuntor de CC sem autorização e sem combinar com a operação.')],
    rodape: passos({ i: item, n: l.length, aoIr: abrir, fim: { t: 'Voltar à lista', f: () => abrir(null) } }) };
  }
  return {
    barra: { separar: false, caixa: false }, entrar: cena,
    aoClicar(id) { const l = LISTA[aba], k = l ? l.findIndex((x) => x.peca === id) : -1; if (k >= 0) abrir(k); },
    tela: () => ({ titulo: 'Painel PSA-CC', chave: aba, abas: [['frente', 'Frente'], ['disj', 'Disjuntores'], ['dentro', 'Por dentro'], ['casos', 'Diagnóstico']], aba, aoAba: (a) => { aba = a; item = null; casos.sair(); ir(); }, ...(aba === 'casos' ? casos.tela() : aba === 'disj' ? disjuntores() : pecas()) }),
  };
};
