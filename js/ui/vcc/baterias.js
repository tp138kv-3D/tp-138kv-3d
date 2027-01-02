// Área "Baterias": medir o banco, treinar a leitura, achar o elemento na estante e decidir o que anotar.
import { h, icone, I, num, nota, passos } from '../dom.js';
import { criarCasos } from '../casos.js';
import { EXEMPLOS_MEDICAO, ANOTAR } from '../../dados/vcc/exercicios.js';
import { N, FAIXA, julgar, lugar, leitura, tag } from './logica.js';

const TIPOS = [['total', 'Banco inteiro', '+ do 001 e − do 060'], ['elemento', 'Um elemento', 'de polo a polo'], ['pos', '+ e terra', 'confere a isolação'], ['neg', 'Terra e −', 'confere a isolação']];
const CASAS = { total: 1, elemento: 3, pos: 1, neg: 1 };
const PONTAS = { total: () => ['total+', 'total-'], elemento: (n) => [`e${n}+`, `e${n}-`], pos: () => ['total+', 'terra'], neg: () => ['terra', 'total-'] };
const VALOR = { total: () => 135.2, elemento: leitura, pos: () => 60.9, neg: () => 74.1 };
const RESP = [['dentro', 'Dentro da faixa'], ['abaixo', 'Abaixo'], ['acima', 'Acima'], ['trocada', 'Pontas trocadas']];
const sinal = (v, casas) => `${v < 0 ? '−' : ''}${num(Math.abs(v), casas)}`;
const faixaTexto = (tipo) => `${num(FAIXA[tipo][0], CASAS[tipo])} a ${num(FAIXA[tipo][1], CASAS[tipo])} V`;
// leituras inventadas para treino, menos a primeira e a do banco inteiro
const TREINO = [['elemento', 13, 2.259], ['elemento', 22, 2.231], ['elemento', 41, -2.256], ['total', 0, 135.2], ['elemento', 8, 2.304], ['elemento', 55, 2.25], ['total', 0, 133.9], ['elemento', 36, 2.118]].map(([tipo, n, v]) => ({ tipo, n, v, certa: julgar(v, tipo) }));
const PORQUE = {
  dentro: (x) => `A faixa ${x.tipo === 'total' ? 'do banco' : 'do elemento'} é de ${faixaTexto(x.tipo)}. Registre o valor.`,
  abaixo: (x) => `O mínimo ${x.tipo === 'total' ? 'do banco' : 'do elemento'} é ${num(FAIXA[x.tipo][0], CASAS[x.tipo])} V. Confira a ponta, o aperto do contato e repita antes de concluir. ${x.tipo === 'total' ? 'Veja também o ajuste do retificador.' : 'Se confirmar, o documento manda reparar ou substituir o elemento.'}`,
  acima: (x) => `O máximo ${x.tipo === 'total' ? 'do banco' : 'do elemento'} é ${num(FAIXA[x.tipo][1], CASAS[x.tipo])} V. Repita a medição. Tensão alta demais também estraga a bateria.`,
  trocada: () => 'O sinal negativo diz que a ponta vermelha está no − e a preta no +. O valor é o mesmo: troque as pontas e leia de novo.',
};

export default (ctx) => {
  let aba = 'medir', tipo = 'total', n = 13, inv = false, k = 0, resp = null, acertos = 0, pos = 13;
  const ir = () => { ctx.atualizar({ topo: true }); cena(); }, casos = criarCasos(ctx, { SITUACOES: ANOTAR, quadro: (c) => ({ foco: c.peca }), ir });
  const pontas = (t, m, troca) => { const [a, b] = PONTAS[t](m); return troca ? { v: b, p: a } : { v: a, p: b }; };
  const valor = () => (inv ? -1 : 1) * VALOR[tipo](n);
  const quadroMedir = () => ({ pontas: pontas(tipo, n, inv), visor: sinal(valor(), CASAS[tipo]), elemento: tipo === 'elemento' ? n : null });
  const quadroTreino = () => { const x = TREINO[k]; return { pontas: pontas(x.tipo, x.n, resp !== null && x.v < 0), visor: sinal(x.v, CASAS[x.tipo]), elemento: x.tipo === 'elemento' ? x.n : null }; };
  function cena() {
    if (aba === 'casos') return casos.cena();
    ctx.palco.mostrar(aba === 'medir' ? quadroMedir() : aba === 'treino' ? quadroTreino() : { elemento: pos });
  }
  const mudar = () => { ctx.atualizar(); cena(); };
  const visor = (txt) => h('div', { class: 'visor', 'aria-live': 'polite' }, h('small', {}, 'V CC'), h('strong', {}, txt));
  const passoElemento = (valorAtual, f, id) => h('div', { class: 'controle' }, h('label', { for: id }, 'Elemento'), h('output', { class: 'grande' }, tag(valorAtual)),
    h('div', { class: 'linha-botoes' }, h('button', { class: 'botao', 'data-k': `${id}-menos`, disabled: valorAtual <= 1, onclick: () => f(valorAtual - 1) }, icone(I.volta), 'Anterior'), h('button', { class: 'botao', 'data-k': `${id}-mais`, disabled: valorAtual >= N, onclick: () => f(valorAtual + 1) }, 'Próximo', icone(I.vai))),
    h('input', { type: 'range', id, 'data-k': id, min: 1, max: N, step: 1, valor: valorAtual, 'aria-valuetext': `Elemento ${tag(valorAtual)}`, onchange: (e) => f(+e.target.value), oninput: (e) => { e.target.closest('.controle').querySelector('output').textContent = tag(+e.target.value); } }));
  function medir() {
    const v = valor(), fora = tipo === 'pos' || tipo === 'neg', j = fora ? null : julgar(v, tipo), ex = EXEMPLOS_MEDICAO.find((e) => e.id === { total: 'total', pos: 'pos-terra', neg: 'terra-neg' }[tipo]);
    return [h('p', { class: 'guia' }, 'O que você quer medir?'), h('div', { class: 'escolha dois', role: 'group', 'aria-label': 'Medição' }, TIPOS.map(([id, t, d]) => h('button', { 'data-k': `med-${id}`, 'aria-pressed': String(id === tipo), onclick: () => { tipo = id; mudar(); } }, t, h('small', {}, d)))),
      tipo === 'elemento' && passoElemento(n, (x) => { n = x; mudar(); }, 'el'),
      visor(sinal(v, CASAS[tipo])),
      h('div', { class: 'pontas' }, h('span', { class: 'verm' }, `Vermelha: ${nomePonta(pontas(tipo, n, inv).v)}`), h('span', { class: 'preta' }, `Preta: ${nomePonta(pontas(tipo, n, inv).p)}`)),
      h('button', { class: 'botao largo', 'data-k': 'trocar', 'aria-pressed': String(inv), onclick: () => { inv = !inv; mudar(); } }, icone(I.girar), 'Trocar as pontas'),
      inv ? nota('atencao', 'Sinal negativo: pontas trocadas', 'O valor é o mesmo. O sinal só avisa que a vermelha está no lado negativo.')
        : fora ? nota('', 'Não tem limite no documento', 'O procedimento não pede esta medição nem diz qual diferença é aceitável. Sem fuga, cada polo fica perto de 67,6 V para a terra. Nas fotos deu 60,9 V e 74,1 V, diferença de 13,2 V. Anote, compare com medições anteriores e confira o critério com a engenharia.')
          : nota(j === 'dentro' ? 'seguro' : 'atencao', j === 'dentro' ? 'Dentro da faixa' : 'Fora da faixa', `A faixa é de ${faixaTexto(tipo)}: 2,27 V mais ou menos 1%${tipo === 'total' ? ', vezes 60 elementos' : ''}, a 25 °C.`),
      ex && ex.explicacao && !fora && !inv && h('p', {}, ex.explicacao),
      h('p', { class: 'miudo' }, 'O total, o elemento 013 e os polos para a terra são leituras de exemplo das fotos. Os outros elementos têm valores didáticos.'),
      nota('perigo', 'O banco nunca desliga', 'Há tensão nos polos mesmo com tudo desarmado. Use ferramenta isolada, tire anel, relógio e corrente, e não apoie nada sobre os elementos.')];
  }
  const nomePonta = (a) => (a === 'terra' ? 'estrutura aterrada' : a === 'total+' ? '+ do 001' : a === 'total-' ? '− do 060' : `${a.endsWith('+') ? '+' : '−'} do ${tag(+a.slice(1, -1))}`);
  function treino() {
    const x = TREINO[k], ok = resp === x.certa, irT = (q) => { k = q; resp = null; mudar(); };
    return { corpo: [h('p', { class: 'guia' }, `Leia o visor e responda. Faixa ${x.tipo === 'total' ? 'do banco' : 'do elemento'}: ${faixaTexto(x.tipo)}.`), h('h2', {}, x.tipo === 'total' ? 'Banco inteiro' : `Elemento ${tag(x.n)}`), visor(sinal(x.v, CASAS[x.tipo])),
      h('div', { class: 'escolha dois', role: 'group', 'aria-label': 'Sua resposta' }, RESP.map(([id, t]) => h('button', { 'data-k': `resp-${id}`, class: resp !== null && id === x.certa ? 'certa' : resp === id ? 'errada' : '', disabled: resp !== null, onclick: () => { resp = id; if (id === x.certa) acertos += 1; mudar(); ctx.dizer(id === x.certa ? 'Certo.' : 'Ainda não.'); } }, t))),
      resp !== null && nota(ok ? 'seguro' : 'atencao', ok ? 'Certo' : `Ainda não. É: ${RESP.find(([id]) => id === x.certa)[1].toLowerCase()}`, PORQUE[x.certa](x)), h('p', { class: 'miudo' }, `${acertos} acertos. Leituras de treino.`)],
      rodape: passos({ i: k, n: TREINO.length, aoIr: irT, fim: { t: 'Recomeçar', f: () => { acertos = 0; irT(0); } } }) };
  }
  function banco() {
    const l = lugar(pos), celulas = []; for (let f = 1; f <= 6; f++) for (let c = 1; c <= 10; c++) { const m = c % 2 ? (c - 1) * 6 + f : c * 6 - f + 1; celulas.push(h('span', { class: m === pos ? 'aqui' : Math.abs(m - pos) === 1 ? 'viz' : c % 2 ? '' : 'par', onclick: () => { pos = m; mudar(); } }, tag(m))); }
    return [passoElemento(pos, (x) => { pos = x; mudar(); }, 'pos'), h('div', { class: 'mapa', role: 'img', 'aria-label': `Elemento ${tag(pos)}: coluna ${l.coluna}, fileira ${l.fileira} de cima para baixo.` }, celulas),
      h('dl', { class: 'quadro' }, [['Coluna', `${l.coluna} de 10`], ['Fileira', `${l.fileira} de 6`], ['Módulo', l.modulo], ['Polo de cima', l.positivoEmCima ? 'positivo (+)' : 'negativo (−)']].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))),
      h('p', {}, pos === N ? 'É o último. O − dele é a saída negativa do banco, com a fita azul.' : `O − do ${tag(pos)} liga no + do ${tag(pos + 1)}, ${l.ligacao}.`), pos === 1 && h('p', {}, 'É o primeiro. O + dele é a saída positiva do banco, com a fita vermelha.'),
      h('button', { class: 'botao largo', 'data-k': 'medir-este', onclick: () => { n = pos; tipo = 'elemento'; inv = false; aba = 'medir'; ir(); } }, `Medir o ${tag(pos)}`, icone(I.vai)),
      nota('', 'Como ler a numeração', 'Ela desce nas colunas ímpares e sobe nas pares. Por isso o + fica em cima nas ímpares e embaixo nas pares. Confira sempre o sinal gravado ao lado do polo.')];
  }
  return {
    barra: { separar: false, caixa: false }, entrar: cena,
    aoClicar(id, t, m) { if (!m) return; if (aba === 'medir') { tipo = 'elemento'; n = m; mudar(); } else if (aba === 'banco') { pos = m; mudar(); } },
    tela: () => ({ titulo: 'Baterias', chave: aba, abas: [['medir', 'Medir'], ['treino', 'Treino'], ['banco', 'Numeração'], ['casos', 'O que anotar']], aba, aoAba: (a) => { aba = a; casos.sair(); ir(); }, ...(aba === 'treino' ? treino() : aba === 'casos' ? casos.tela() : { corpo: aba === 'medir' ? medir() : banco() }) }),
  };
};
