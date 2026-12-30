// Controles do modelo, sobre o 3D: vista, peças separadas, números, caixa, giro e centralizar. E o selo que avisa o que é simulado.
import { h, icone, I } from './dom.js';

export function criarBarra(el, selo, palco) {
  let op = {}, aberto = false;
  const bot = (k, ic, nome, f) => h('button', { class: 'tecla', 'data-b': k, 'aria-label': nome, title: nome, onclick: f }, icone(I[ic]), h('span', {}, nome));
  const vistas = h('div', { class: 'seg', role: 'group', 'aria-label': 'Vista do modelo' }, [['externa', 'Externa'], ['corte', 'Corte'], ['raiox', 'Raio-x']].map(([id, n]) => h('button', { 'data-v': id, onclick: () => palco.ajustar({ vista: id, explosao: 0 }) }, n)));
  const faixa = h('input', { type: 'range', min: 0, max: 100, step: 1, valor: 0, id: 'explosao', 'aria-label': 'Separar as peças', oninput: (e) => palco.ajustar({ explosao: +e.target.value / 100 }) });
  const linhaFaixa = h('div', { class: 'faixa-explosao' }, h('span', {}, 'Montado'), faixa, h('span', {}, 'Separado'));
  const sep = bot('separar', 'separar', 'Separar peças', () => { aberto = !aberto; if (aberto && palco.quadro.explosao < 0.05) palco.ajustar({ explosao: 1, sel: null, foco: null }), api.aoSeparar?.(); else if (!aberto) palco.ajustar({ explosao: 0 }); api.atualizar(); });
  const rot = bot('rotulos', 'tag', 'Nomes', () => palco.ajustar({ rotulos: !palco.quadro.rotulos }));
  const cx = bot('caixa', 'caixa', 'Abrir caixa', () => { const a = !palco.quadro.caixa; palco.ajustar(a ? { caixa: true, sel: 'bornes', foco: 'bornes' } : { caixa: false, sel: null, foco: null }); });
  const gi = bot('girar', 'girar', 'Girar', () => palco.ajustar({ rotacao: !palco.quadro.rotacao }));
  const ce = bot('centro', 'centro', 'Centralizar', () => palco.centralizar());
  const linha = h('div', { class: 'teclas' }, vistas, h('div', { class: 'grupo' }, sep, rot, cx, gi, ce));
  el.append(linhaFaixa, linha);
  const api = {
    configurar(o) { op = o; aberto = false; api.atualizar(); },
    esconder() { el.hidden = true; selo.hidden = true; },
    atualizar() {
      const q = palco.quadro, se = q.modo === 'subestacao';
      vistas.hidden = se || op.vista === false; sep.hidden = se || !op.separar; cx.hidden = se || !op.caixa; gi.hidden = se; rot.hidden = op.rotulos === false;
      if (q.explosao > 0.01) aberto = op.separar; linhaFaixa.hidden = !(aberto && op.separar && !se); if (Math.abs(+faixa.value / 100 - q.explosao) > 0.02) faixa.value = Math.round(q.explosao * 100);
      for (const b of vistas.children) b.setAttribute('aria-pressed', String(b.dataset.v === q.vista));
      for (const [b, v] of [[sep, aberto], [rot, q.rotulos], [cx, q.caixa], [gi, q.rotacao]]) b.setAttribute('aria-pressed', String(!!v));
      cx.setAttribute('aria-label', q.caixa ? 'Fechar caixa' : 'Abrir caixa'); cx.lastChild.textContent = q.caixa ? 'Fechar caixa' : 'Abrir caixa';
      const t = q.termo ? 'Termovisor simulado, sem valor de medida' : q.defeito && !se ? { vazamento: 'Vazamento simulado', sujeira: 'Sujeira simulada', oxidacao: 'Oxidação simulada' }[q.defeito] : se ? 'Arranjo didático, sem o unifilar' : q.modo === 'funcionamento' ? 'Pulsos ilustrativos: a corrente é alternada' : '';
      selo.hidden = !t; selo.textContent = t;
    },
  };
  return api;
}
