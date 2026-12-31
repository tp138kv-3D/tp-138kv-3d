import { h, num, passos, nota } from '../dom.js';
import { PASSOS_FUNCIONAMENTO as PASSOS } from '../../dados/trafo/conceitos.js';
import { correntes, tensaoTap, ESTAGIOS, capacidade } from './logica.js';

const CAMADAS = [['secundario', 'Baixa', 'entra, 34,5 kV'], ['magnetico', 'Fluxo', 'no núcleo'], ['primario', 'Alta', 'sai, 138 kV'], ['oleo', 'Óleo', 'leva o calor']];
const legenda = (cam) => h('ul', { class: 'camadas quatro', 'aria-label': 'Caminhos visíveis agora' }, CAMADAS.map(([id, n, d]) => h('li', { class: `${id} ${cam[id] ? '' : 'off'}` }, h('i'), h('span', {}, n, h('small', {}, cam[id] ? d : 'oculto')))));

export default (ctx) => {
  let aba = 'passos', i = 0, tap = 9, mva = 70, vent = 0;
  const cenaPasso = () => { const p = PASSOS[i]; ctx.palco.mostrar({ modo: 'funcionamento', vista: p.vista, camadas: p.camadas, foco: p.foco, sel: null, fluxo: true, tap: p.tap || 9, carga: p.carga ?? 0.7, ventilacao: p.ventilacao || 0 }); };
  const cenaLab = () => ctx.palco.mostrar({ modo: 'funcionamento', vista: 'corte', fluxo: true, tap, carga: mva / 110, ventilacao: vent });
  const cena = () => (aba === 'passos' ? cenaPasso() : cenaLab());
  const irPasso = (k) => { i = k; ctx.atualizar(); cenaPasso(); };
  function telaPassos() {
    const p = PASSOS[i];
    return { corpo: [legenda(p.camadas), h('h2', { class: 'passo-t' }, p.titulo), h('p', { class: 'abre' }, p.texto),
      h('ol', { class: 'trilha' }, PASSOS.map((q, k) => h('li', {}, h('button', { 'data-k': `passo-${k}`, 'aria-current': k === i ? 'step' : null, onclick: () => irPasso(k) }, q.titulo)))),
      h('p', { class: 'miudo' }, 'Os pulsos mostram o sentido da energia, da usina para a linha. A corrente em si alterna: vai e volta, em 60 ciclos por segundo.')],
    rodape: passos({ i, n: PASSOS.length, aoIr: irPasso, fim: { t: 'Laboratório', f: () => { aba = 'lab'; ctx.atualizar({ topo: true }); cena(); } } }) };
  }
  function telaLab() {
    const R = {}, saida = (k, c = '') => (R[k] = h('output', { class: c })), alerta = h('div', { 'aria-live': 'polite' });
    const rt = h('input', { type: 'range', id: 'tap', min: 1, max: 17, step: 1, valor: tap, 'data-k': 'tap', oninput: (e) => { tap = +e.target.value; ctx.palco.ajustar({ tap }); calc(); } });
    const rm = h('input', { type: 'range', id: 'mva', min: 0, max: 120, step: 5, valor: mva, 'data-k': 'mva', oninput: (e) => { mva = +e.target.value; ctx.palco.ajustar({ carga: mva / 110 }); calc(); } });
    const bs = ESTAGIOS.map((e) => h('button', { 'data-k': `vent-${e.v}`, onclick: () => { vent = e.v; ctx.palco.ajustar({ ventilacao: vent }); calc(); } }, `${e.nome}`, h('small', {}, `${e.sigla}, ${e.mva} MVA`)));
    function calc() {
      const c = correntes(mva, tap), v = tensaoTap(tap), cap = capacidade(vent);
      R.tap.textContent = `Posição ${tap}`; R.v.textContent = `${num(v / 1000, 3)} kV`; R.rel.textContent = `${num(v)} ÷ 34.500 = ${num(c.relacao, 2)}`;
      R.mva.textContent = `${mva} MVA`; R.ibt.textContent = `${num(c.bt, 1)} A`; R.iat.textContent = `${num(c.at, 1)} A`;
      bs.forEach((b, k) => b.setAttribute('aria-pressed', String(ESTAGIOS[k].v === vent)));
      const m = [];
      if (mva > 110) m.push(nota('perigo', 'Acima de 110 MVA', 'Passou da potência da placa, mesmo com todos os ventiladores. O aquecimento sobe e a isolação envelhece mais rápido.'));
      else if (mva > cap.mva) m.push(nota('atencao', `Acima de ${cap.mva} MVA`, `Nesta condição de ventilação (${cap.sigla}) a placa permite até ${cap.mva} MVA. Ligue mais ventiladores ou reduza a carga.`));
      else m.push(nota('seguro', 'Dentro da placa', `${cap.sigla}: até ${cap.mva} MVA.`));
      if (tap === 9) m.push(nota('', 'Posição central', 'A 9 tem três pontos (9A, 9B e 9C) com a mesma tensão. Neles o comutador inverte o lado da regulação.'));
      alerta.replaceChildren(...m);
      rt.setAttribute('aria-valuetext', `posição ${tap}, ${num(v / 1000, 1)} quilovolts`); rm.setAttribute('aria-valuetext', `${mva} MVA`);
    }
    const corpo = [
      h('div', { class: 'controle' }, h('label', { for: 'tap' }, 'Posição do comutador'), saida('tap', 'grande'), rt),
      h('div', { class: 'conta-viva' }, h('div', {}, h('span', {}, 'Tensão da alta nesta posição'), saida('v', 'cor-primario forte')), h('div', {}, h('span', {}, 'Relação'), saida('rel', 'mono'))),
      h('div', { class: 'controle', style: 'margin-top:14px' }, h('label', { for: 'mva' }, 'Potência que passa'), saida('mva', 'grande'), rm),
      h('div', { class: 'secs' }, h('div', { class: 'sec leit' }, h('span', {}, 'Corrente na baixa, 34,5 kV'), saida('ibt')), h('div', { class: 'sec leit' }, h('span', {}, 'Corrente na alta'), saida('iat'))),
      h('p', { class: 'guia' }, 'Ventiladores'), h('div', { class: 'escolha', role: 'group', 'aria-label': 'Ventiladores' }, bs), alerta,
      h('p', { class: 'miudo' }, 'Cálculo ideal, com 34,5 kV fixos na baixa. Não conta perdas nem queda de tensão. Não serve para operar o equipamento.')];
    calc(); return { corpo };
  }
  return {
    barra: { separar: false, caixa: false, rotulos: true }, entrar: cena,
    aoClicar(id) { if (id) { ctx.areas.pecas.abrir(id); ctx.ir('pecas'); } },
    tela: () => ({ titulo: 'Como funciona', chave: `${aba}${aba === 'passos' ? i : ''}`, voz: aba === 'passos' ? PASSOS[i].titulo : null, abas: [['passos', 'Passo a passo'], ['lab', 'Laboratório']], aba, aoAba: (a) => { aba = a; ctx.atualizar({ topo: true }); cena(); }, ...(aba === 'lab' ? telaLab() : telaPassos()) }),
  };
};
