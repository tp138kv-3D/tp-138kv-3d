// Proteções: o que cada sensor vigia, simulação de alarme e desligamento, ventiladores e exercícios.
import { h, icone, I, nota, passos } from '../dom.js';
import { PROTECOES, SITUACOES, VENTILACAO } from '../../dados/trafo/protecoes.js';
import { ESTAGIOS } from './logica.js';
import { INTERNAS } from './modelo.js';

const S22 = [[0, 'Desligado'], [1, 'ONAF I'], [2, 'ONAF II'], [3, 'ONAF I + II']];
export default (ctx) => {
  let aba = 'sensores', id = null, estagio = null, s21 = 'remoto', s22 = 0, ex = null, resp = null;
  const vistaDe = (p) => (INTERNAS.has(p) ? 'corte' : 'externa');
  const cena = () => {
    if (aba === 'vent') return ctx.palco.mostrar({ foco: 'ventiladores', sel: null, ventilacao: s21 === 'manual' ? s22 : 0 });
    if (aba === 'casos') { const c = ex === null ? null : SITUACOES[ex]; return ctx.palco.mostrar(!c || resp === null ? {} : { foco: c.peca, vista: vistaDe(c.peca), caixa: c.peca === 'painel', ...(c.cena || {}) }); }
    const p = PROTECOES.find((q) => q.id === id); if (!p) return ctx.palco.mostrar({ rotulos: true });
    ctx.palco.mostrar({ foco: p.peca, vista: vistaDe(p.peca), ...(estagio === null ? {} : { alerta: p.peca, ...(p.cena || {}) }) });
  };
  const ir = () => { ctx.atualizar({ topo: true }); cena(); };
  const nomeE = (e) => (e.tipo === 'alarme' ? 'Alarme' : 'Desligamento (trip)');

  function sensores() {
    const p = PROTECOES.find((q) => q.id === id);
    if (!p) return { chave: 'lista', corpo: [h('p', { class: 'guia' }, 'Alarme avisa. Desligamento (trip) tira o transformador de serviço. Escolha uma proteção e simule.'),
      h('ul', { class: 'lista' }, PROTECOES.map((q) => h('li', {}, h('button', { class: 'item', 'data-k': `prot-${q.id}`, onclick: () => { id = q.id; estagio = null; ir(); } }, h('span', {}, h('strong', {}, q.nome), h('small', {}, q.estagios.map((e) => `${nomeE(e)}${e.valor ? ` ${e.valor}` : ''}`).join(' · '))), icone(I.vai)))))] };
    const e = estagio === null ? null : p.estagios[estagio];
    return { titulo: p.nome, chave: p.id, volta: { t: 'Proteções', f: () => { id = null; estagio = null; ir(); } }, corpo: [
      h('p', { class: 'abre' }, p.oQueVigia),
      h('p', { class: 'guia' }, 'Simular no modelo'),
      h('div', { class: 'escolha', role: 'group', 'aria-label': 'Simular' }, h('button', { 'data-k': 'normal', 'aria-pressed': String(e === null), onclick: () => { estagio = null; ctx.atualizar(); cena(); } }, 'Normal', h('small', {}, 'sem atuação')),
        p.estagios.map((q, k) => h('button', { 'data-k': `est-${k}`, class: q.tipo, 'aria-pressed': String(k === estagio), onclick: () => { estagio = k; ctx.atualizar(); cena(); } }, nomeE(q), h('small', {}, q.valor || `contato ${k + 1}`)))),
      h('div', { 'aria-live': 'polite' }, e && nota(e.tipo === 'alarme' ? 'atencao' : 'perigo', e.tipo === 'alarme' ? 'O SCADA mostra um alarme' : 'O disjuntor recebe ordem de abrir', e.tipo === 'alarme' ? 'O transformador continua ligado. Há tempo para agir.' : 'O transformador sai de serviço. Não religue sem avaliação.')),
      h('h2', {}, 'O que acontece por dentro'), h('p', {}, p.oQueAconteceDentro),
      h('h2', {}, 'O que fazer primeiro'), h('p', {}, p.oQueFazer),
      h('h2', {}, 'Contatos no documento'),
      h('ul', { class: 'pontos' }, p.estagios.map((q) => h('li', {}, h('strong', {}, `${nomeE(q)}${q.valor ? `, ${q.valor}` : ''}: `), [q.sensor && `sensor ${q.sensor}`, q.bornes && `régua ${q.bornes}`, `folha ${q.folha}`].filter(Boolean).join(', ')))),
      nota('perigo', 'Não teste com o transformador em serviço', 'Fechar um contato de desligamento derruba o transformador. O teste faz parte da preventiva elétrica, com o equipamento fora de serviço e o COG avisado.'),
      p.obs && nota('conferir', 'Conferir com o fabricante', p.obs)] };
  }
  function vent() {
    const v = s21 === 'manual' ? s22 : 0, cap = v === 3 ? ESTAGIOS[2] : v ? ESTAGIOS[1] : ESTAGIOS[0];
    const chave = (t, l, at, f) => [h('p', { class: 'guia' }, t), h('div', { class: 'escolha', role: 'group', 'aria-label': t }, l.map(([k, n]) => h('button', { 'data-k': `${t.slice(0, 3)}-${k}`, 'aria-pressed': String(k === at), onclick: () => { f(k); ctx.atualizar(); cena(); } }, n)))];
    return { chave: 'vent', corpo: [h('p', { class: 'abre' }, 'São 18 ventiladores, em dois grupos, embaixo dos radiadores. Eles empurram ar pelas aletas e o óleo esfria mais rápido.'),
      chave('S21: quem comanda', [['remoto', 'Remoto'], ['manual', 'Manual']], s21, (k) => { s21 = k; }), chave('S22: quais ligam', S22, s22, (k) => { s22 = k; }),
      s21 === 'remoto' ? nota('', 'Em remoto', 'A S22 não manda. O controle liga os grupos quando é preciso. Para testar à mão, o procedimento passa a S21 para manual.') : nota(v ? 'seguro' : '', v ? `Capacidade com esta ventilação: ${cap.mva} MVA (${cap.sigla})` : 'Ventiladores parados', v ? 'No teste, procure ruído e vibração anormais em cada ventilador.' : 'Sem ventilador, a placa permite 70 MVA (ONAN).'),
      nota('atencao', 'Ao terminar o teste', 'Volte a S22 para desligado e a S21 para remoto (folha 17). Esquecer em manual deixa o transformador sem ventilação automática.'),
      h('div', { class: 'conta-viva' }, ESTAGIOS.map((e) => h('div', {}, h('span', {}, `${e.sigla}: ${e.nome.toLowerCase()}`), h('b', {}, `${e.mva} MVA`)))),
      nota('conferir', 'Conferir com o fabricante', VENTILACAO.obs)] };
  }
  function casos() {
    if (ex === null) return { chave: 'casos', corpo: [h('p', { class: 'guia' }, 'Leia os sinais e decida o que está acontecendo ou o que fazer.'), h('ol', { class: 'lista' }, SITUACOES.map((c, k) => h('li', {}, h('button', { class: 'item', 'data-k': `caso-${k}`, onclick: () => { ex = k; resp = null; ir(); } }, h('b', { class: 'n' }, k + 1), h('span', {}, h('strong', {}, c.titulo)), icone(I.vai)))))] };
    const c = SITUACOES[ex], ok = resp !== null, irCaso = (k) => { ex = k; resp = null; ir(); };
    return { titulo: c.titulo, chave: `caso${ex}`, volta: { t: 'Exercícios', f: () => { ex = null; resp = null; ir(); } }, corpo: [
      h('h2', {}, 'Sinais'), h('ul', { class: 'pontos' }, c.sinais.map((x) => h('li', {}, x))),
      h('h2', {}, c.pergunta || 'Qual é a melhor resposta?'),
      h('div', { class: 'opcoes' }, c.opcoes.map((o, k) => h('button', { class: `opcao ${ok && k === c.correta ? 'certa' : ok && k === resp ? 'errada' : ''}`, 'data-k': `op-${k}`, 'aria-disabled': ok ? 'true' : null, onclick: () => { if (ok) return; resp = k; ctx.atualizar(); cena(); ctx.dizer(`${k === c.correta ? 'Certo.' : 'Errado.'} ${c.explicacao}`); document.querySelector('.nota.explica')?.scrollIntoView({ block: 'nearest' }); } }, h('b', { class: 'letra' }, ok && k === c.correta ? icone(I.certo) : ok && k === resp ? icone(I.errado) : 'ABCD'[k]), h('span', {}, o)))),
      ok && h('div', { class: `nota explica ${resp === c.correta ? 'seguro' : 'perigo'}` }, h('b', {}, resp === c.correta ? 'Certo' : 'Não foi essa'), h('p', {}, c.explicacao))],
    rodape: passos({ i: ex, n: SITUACOES.length, aoIr: irCaso, fim: { t: 'Ir para o quiz', f: () => ctx.ir('quiz') } }) };
  }
  return {
    barra: { separar: false, caixa: true, rotulos: true }, entrar: cena,
    aoClicar(x) { if (!x) return; const p = aba === 'sensores' && PROTECOES.find((q) => q.peca === x); if (p) { id = p.id; estagio = null; ir(); } else ctx.palco.ajustar({ sel: x }); },
    tela: () => { const t = { sensores, vent, casos }[aba](), dentro = !!t.volta; return { titulo: 'Proteções', ...(!dentro && { abas: [['sensores', 'Sensores'], ['vent', 'Ventiladores'], ['casos', 'Exercícios']], aba, aoAba: (a) => { aba = a; id = null; estagio = null; ex = null; resp = null; ir(); } }), ...t }; },
  };
};
