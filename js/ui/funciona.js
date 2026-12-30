import { h, s, num, passos, nota } from './dom.js';
import { PASSOS_FUNCIONAMENTO as PASSOS, TP_X_TC, CONCEITOS } from '../dados/conceitos.js';
import { leituras, PLACA_NUM } from './logica.js';

const conceito = (id) => CONCEITOS.find((c) => c.id === id);
export const CAMADAS = [['primario', 'Primário', 'alta tensão'], ['magnetico', 'Fluxo', 'no núcleo'], ['secundario', 'Secundário', 'baixa tensão']];
const legenda = (cam) => h('ul', { class: 'camadas', 'aria-label': 'Caminhos visíveis agora' }, CAMADAS.map(([id, n, d]) => h('li', { class: `${id} ${cam[id] ? '' : 'off'}` }, h('i'), h('span', {}, n, h('small', {}, cam[id] ? d : 'oculto')))));

export default (ctx) => {
  let aba = 'passos', i = 0, kV = 138, va = 35, curto = false, volts = 10;
  const cenaPasso = () => { const p = PASSOS[i]; ctx.palco.mostrar({ modo: 'funcionamento', vista: p.vista, camadas: p.camadas, foco: p.foco, sel: null, fluxo: true, caixa: p.foco === 'bornes' }); };
  const cena = () => {
    if (aba === 'passos') cenaPasso();
    else if (aba === 'lab') ctx.palco.mostrar({ modo: 'funcionamento', vista: 'corte', fluxo: true, kV, carga: Math.min(1, va / 75) });
    else if (aba === 'tc') ctx.palco.mostrar({ modo: 'subestacao', foco: 'tc', fluxo: true, rotulos: true });
    else ctx.palco.mostrar({ modo: 'funcionamento', vista: 'corte', fluxo: true, foco: curto ? 'bobinas' : null, sel: null, termo: curto, quente: curto ? 'bobinas' : null });
  };
  const irPasso = (k) => { i = k; ctx.atualizar(); cenaPasso(); };

  function telaPassos() {
    const p = PASSOS[i];
    return { corpo: [legenda(p.camadas), h('h2', { class: 'passo-t' }, p.titulo), h('p', { class: 'abre' }, p.texto),
      h('ol', { class: 'trilha' }, PASSOS.map((q, k) => h('li', {}, h('button', { 'data-k': `passo-${k}`, 'aria-current': k === i ? 'step' : null, onclick: () => irPasso(k) }, q.titulo)))),
      h('p', { class: 'miudo' }, 'Os pulsos andam num sentido só para mostrar o caminho. Na rede, a corrente alterna: vai e volta, em 60 ciclos por segundo.')],
    rodape: passos({ i, n: PASSOS.length, aoIr: irPasso, fim: { t: 'Laboratório', f: () => { aba = 'lab'; ctx.atualizar({ topo: true }); cena(); } } }) };
  }

  function telaLab() {
    const R = {}; const saida = (k, c = '') => (R[k] = h('output', { class: c }));
    const onda = (cor) => s('path', { class: cor });
    const o1 = onda('primario'), o2 = onda('secundario'), svg = s('svg', { viewBox: '0 0 240 88', class: 'onda', role: 'img', 'aria-label': 'Primário e secundário sobem e descem juntos' }, s('line', { x1: 0, y1: 44, x2: 240, y2: 44 }), s('g', { class: 'corre' }, o1, o2));
    const seno = (a) => { let d = ''; for (let x = -120; x <= 360; x += 6) d += `${d ? 'L' : 'M'}${x} ${(44 - a * Math.sin((x / 120) * 2 * Math.PI)).toFixed(1)}`; return d; };
    const alerta = h('div', { 'aria-live': 'polite' });
    const rk = h('input', { type: 'range', id: 'kv', min: 0, max: 170, step: 1, valor: kV, 'data-k': 'kv', oninput: (e) => { kV = +e.target.value; ctx.palco.ajustar({ kV }); calc(); } });
    const rv = h('input', { type: 'range', id: 'va', min: 0, max: 100, step: 5, valor: va, 'data-k': 'va', oninput: (e) => { va = +e.target.value; ctx.palco.ajustar({ carga: Math.min(1, va / 75) }); calc(); } });
    function calc() {
      const L = leituras(kV, va);
      R.kv.textContent = `${kV} kV`; R.va.textContent = `${va} VA`;
      R.ft.textContent = `${num(L.faseTerra)} V`; R.c1.textContent = `${num(kV * 1000)} ÷ 1,732 =`;
      for (const a of ['1', '2']) { R[`a${a}`].textContent = `${num(L.x23, 1)} V`; R[`b${a}`].textContent = `${num(L.x13, 1)} V`; }
      R.ca.textContent = `${num(L.faseTerra)} ÷ 1200 = ${num(L.x23, 1)}`; R.cb.textContent = `${num(L.faseTerra)} ÷ 700 = ${num(L.x13, 1)}`;
      R.i2.textContent = `${num(L.corrente, 2)} A`; R.i1.textContent = `${num(L.primarioMA, 2)} mA`;
      o1.setAttribute('d', seno((38 * kV) / 170)); o2.setAttribute('d', seno((20 * kV) / 170));
      const m = []; if (kV === 0) m.push(nota('atencao', 'Linha em 0 kV', 'Sem tensão no modelo. No campo, só considere desenergizado depois de testar e aterrar.'));
      if (kV > PLACA_NUM.un * PLACA_NUM.fst) m.push(nota('perigo', 'Acima de 1,2 vez a tensão nominal', 'A placa admite 1,5 vez só por 30 segundos.')); else if (kV > PLACA_NUM.umax) m.push(nota('atencao', 'Acima de 145 kV', 'Passou da tensão máxima do sistema indicada na placa (Umáx).'));
      if (va > 75) m.push(nota('atencao', 'Mais de 75 VA por secundário', 'O TP continua entregando tensão, mas a exatidão da placa não vale mais.'));
      alerta.replaceChildren(...m);
      rk.setAttribute('aria-valuetext', `${kV} quilovolts`); rv.setAttribute('aria-valuetext', `${va} volt-ampères por secundário`);
    }
    const bobina = (n, exat) => h('div', { class: 'sec' }, h('h2', {}, `Secundário ${n}`, h('small', {}, `75 VA ${exat}`)), h('div', { class: 'leit' }, h('span', {}, `${n}X2 - ${n}X3`, h('small', {}, '1200:1')), saida(`a${n}`)), h('div', { class: 'leit' }, h('span', {}, `${n}X1 - ${n}X3`, h('small', {}, '700:1')), saida(`b${n}`)));
    const corpo = [
      h('div', { class: 'controle' }, h('label', { for: 'kv' }, 'Tensão da linha, entre fases'), saida('kv', 'grande'), rk, h('div', { class: 'atalhos' }, [[0, 'Desligada'], [69, 'Metade'], [138, 'Nominal'], [145, 'Máxima']].map(([v, t]) => h('button', { 'data-k': `kv${v}`, onclick: () => { rk.value = v; rk.dispatchEvent(new Event('input')); } }, t)))),
      h('div', { class: 'conta-viva' }, h('div', {}, h('span', {}, 'Entre fase e terra'), saida('c1', 'mono'), saida('ft', 'cor-primario forte')), h('div', {}, h('span', {}, 'Relação 1200:1'), saida('ca', 'mono')), h('div', {}, h('span', {}, 'Relação 700:1'), saida('cb', 'mono'))),
      h('div', { class: 'secs' }, bobina(1, '0,3'), bobina(2, '0,6')), alerta,
      h('div', { class: 'controle' }, h('label', { for: 'va' }, 'Carga em cada secundário'), saida('va', 'grande'), rv, h('p', { class: 'miudo' }, 'Corrente em cada secundário (1200:1): ', saida('i2', 'forte'), '. Reflexo no primário: ', saida('i1', 'forte'), ', sem contar a magnetização.')),
      h('figure', {}, svg, h('figcaption', {}, 'Primário e secundário no mesmo ritmo, em câmera lenta. Alturas fora de escala.')),
      h('p', { class: 'miudo' }, 'Cálculo ideal, pela relação da placa. Não serve para medir nem para calibrar.')];
    calc(); return { corpo };
  }

  const telaTC = () => ({ corpo: [h('p', { class: 'abre' }, 'O TP mede tensão. O TC mede corrente. As regras do secundário são opostas.'),
    h('div', { class: 'regras' }, h('div', {}, h('b', {}, 'TP'), 'nunca em curto'), h('div', {}, h('b', {}, 'TC'), 'nunca aberto')),
    h('table', { class: 'tab' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Aspecto'), h('th', { scope: 'col' }, 'TP'), h('th', { scope: 'col' }, 'TC'))), h('tbody', {}, TP_X_TC.map((l) => h('tr', { class: l.aspecto === 'NUNCA' ? 'nunca' : '' }, h('th', { scope: 'row' }, l.aspecto === 'NUNCA' ? 'Nunca' : l.aspecto), h('td', {}, l.tp), h('td', {}, l.tc))))),
    h('p', { class: 'guia' }, 'No modelo: os TCs do vão, ligados em série com a linha.'),
    nota('', 'Por que o TC não pode abrir', conceito('tc-aberto').texto, conceito('tc-aberto').analogia)] });

  function telaRiscos() {
    const c = conceito('curto-secundario'), r = conceito('retorno'), saida = h('output', { class: 'grande cor-primario' }), conta = h('output', { class: 'mono' });
    const f = h('input', { type: 'range', id: 'volts', min: 0, max: 66, step: 1, valor: volts, 'data-k': 'volts', oninput: (e) => { volts = +e.target.value; calc(); } });
    function calc() { saida.textContent = `${num(volts * 1200)} V`; conta.textContent = `${volts} V × 1200`; f.setAttribute('aria-valuetext', `${volts} volts`); } calc();
    return { corpo: [
      h('h2', {}, 'Curto no secundário'), h('p', {}, c.texto),
      h('button', { class: `botao ${curto ? 'cheio' : ''} largo`, 'data-k': 'curto', 'aria-pressed': String(curto), onclick: () => { curto = !curto; ctx.atualizar(); cena(); } }, curto ? 'Desfazer o curto' : 'Simular um curto no modelo'),
      curto && nota('perigo', 'Bobinas aquecendo', 'O 3D passou para o termovisor simulado: o calor nasce nas bobinas, dentro do tanque.'),
      nota('atencao', null, c.destaque),
      h('h2', {}, 'Retorno pelo secundário'), h('p', {}, r.texto),
      h('div', { class: 'controle' }, h('label', { for: 'volts' }, 'Tensão aplicada por engano em 1X2-1X3'), h('span', { class: 'grande' }, conta), f, h('p', {}, 'Aparece no topo: ', saida)),
      nota('perigo', null, r.destaque), h('p', { class: 'miudo' }, 'O procedimento manda verificar ausência na alta e na baixa, mas não cita abrir e bloquear a proteção do circuito secundário. Trate isso na APR.')] };
  }

  return {
    barra: { separar: false, caixa: false, rotulos: true },
    entrar: cena, abrir(a) { aba = a; },
    aoClicar(id, tipo) { if (id && tipo === 'peca') { ctx.areas.pecas.abrir(id); ctx.ir('pecas'); } else if (id) { ctx.areas.subestacao.abrir(id); ctx.ir('subestacao'); } },
    tela: () => ({ titulo: 'Como funciona', chave: `${aba}${aba === 'passos' ? i : ''}`, voz: aba === 'passos' ? PASSOS[i].titulo : null, abas: [['passos', 'Passo a passo'], ['lab', 'Laboratório'], ['tc', 'TP x TC'], ['riscos', 'Riscos']], aba, aoAba: (a) => { aba = a; curto = false; ctx.atualizar({ topo: true }); cena(); }, ...{ passos: telaPassos, lab: telaLab, tc: telaTC, riscos: telaRiscos }[aba]() }),
  };
};
