// Juntas parafusadas: vista explodida, itens, torque e treino.
import { h, icone, I, nota, passos } from '../dom.js';
import { JUNTAS, REGRAS_TORQUE } from '../../dados/tracker/juntas.js';

const num = (j) => j.num && j.num[0] === '#';
const valor = (j) => j.torque || j.torqueTexto || 'Ver nota';
// treino: só juntas com um valor único no documento
const TREINO = JUNTAS.filter((j) => /^\d+ Nm$/.test(j.torque || '')), VALORES = [...new Set(TREINO.map((j) => j.torque))].sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
const opcoes = (j, k) => { const v = VALORES.indexOf(j.torque), o = [1, 2, 3].map((d) => VALORES[(v + d + (k % 2)) % VALORES.length]).filter((x) => x !== j.torque); return [...new Set([j.torque, ...o, ...VALORES])].slice(0, 4).sort((a, b) => parseInt(a, 10) - parseInt(b, 10)); };
export default (ctx) => {
  let aba = 'lista', id = null, q = 0, resp = {};
  const cena = () => { const j = aba === 'treino' ? TREINO[q] : aba === 'lista' && id ? JUNTAS.find((x) => x.id === id) : null; ctx.palco.mostrar(j ? { junta: j.id, sel: j.peca } : { foco: 'acionador', sel: null, rotulos: true }); };
  const ir = (o) => { ctx.atualizar(o); cena(); };
  const lista = () => ({ chave: 'lista', corpo: [h('p', { class: 'guia' }, 'Toque numa junta. O modelo separa parafuso, arruelas e porca na ordem de montagem.'),
    h('ul', { class: 'lista' }, JUNTAS.map((j) => h('li', {}, h('button', { class: 'item', 'data-k': `junta-${j.id}`, onclick: () => { id = j.id; ir({ topo: true }); } }, h('b', { class: 'n largo' }, num(j) ? j.num : 'M'), h('span', {}, h('strong', {}, j.onde), h('small', {}, j.itens[0] ? j.itens[0].peca : 'Dois valores no documento')), h('b', { class: 'val' }, valor(j)), icone(I.vai)))))] });
  function detalhe() {
    const j = JUNTAS.find((x) => x.id === id), i = JUNTAS.indexOf(j);
    return { titulo: num(j) ? `Junta ${j.num}` : j.nome, chave: j.id, voz: `${j.onde}, ${valor(j)}`, volta: { t: 'Todas as juntas', f: () => { id = null; ir({ topo: true }); } },
      corpo: [h('p', { class: 'abre' }, j.onde), h('div', { class: 'torque' }, h('strong', { class: /^\d+ Nm$/.test(j.torque || '') ? null : 'dizer' }, valor(j)), h('span', {}, j.porTracker ? `${j.porTracker} por tracker` : 'Quantidade não informada', h('small', {}, j.torques ? `Folhas ${j.torques.map((x) => x.folha).join(' e ')}` : `Folha ${j.folha}`))),
        j.atencao && [].concat(j.atencao).map((t) => nota('perigo', 'Atenção', t)),
        j.itens && j.itens.length > 0 && [h('h2', {}, 'Itens de cada junta'), h('div', { class: 'rola', tabindex: 0, role: 'group', 'aria-label': 'Itens da junta' }, h('table', { class: 'tab itens' }, h('thead', {}, h('tr', {}, ['Item', 'Por junta', 'No tracker'].map((c) => h('th', { scope: 'col' }, c)))), h('tbody', {}, j.itens.map((x) => h('tr', {}, h('th', { scope: 'row' }, x.peca), h('td', {}, x.qtd), h('td', {}, x.total))))))],
        j.nota && [h('h2', {}, 'Para que serve'), h('p', {}, j.nota)], j.ferramenta && [h('h2', {}, 'Ferramenta'), h('p', {}, j.ferramenta)],
        j.obs && nota('conferir', 'Conferir com o fabricante', j.obs), h('button', { class: 'botao largo', 'data-k': 'ver-peca', onclick: () => { ctx.areas.pecas.abrir(j.peca); ctx.ir('pecas'); } }, icone(I.olho), 'Ver a peça')],
      rodape: passos({ i, n: JUNTAS.length, aoIr: (k) => { id = JUNTAS[k].id; ir({ topo: true }); }, fim: { t: 'Treinar', f: () => { id = null; aba = 'treino'; ir({ topo: true }); } } }) };
  }
  const regras = () => ({ chave: 'regras', corpo: [h('p', { class: 'guia' }, 'Leia antes de pegar o torquímetro.'), h('ul', { class: 'pontos' }, REGRAS_TORQUE.map((r) => h('li', {}, typeof r === 'string' ? r : [r.titulo && h('strong', {}, `${r.titulo}: `), r.texto, r.folha && h('small', { class: 'folha' }, `Folha ${r.folha}`), r.obs && nota('conferir', 'Conferir com a engenharia', r.obs)])))] });
  function treino() {
    const j = TREINO[q], r = resp[q], ok = r !== undefined, certas = Object.entries(resp).filter(([k, v]) => v === TREINO[k].torque).length;
    return { chave: `treino${q}`, corpo: [h('p', { class: 'placar' }, h('b', {}, `${certas} ${certas === 1 ? 'acerto' : 'acertos'}`), ` em ${Object.keys(resp).length}`), h('h2', { class: 'pergunta' }, `Qual é o torque da junta ${j.num}?`), h('p', {}, `${j.onde}. ${j.itens[0].peca}.`),
      h('div', { class: 'escolha' }, opcoes(j, q).map((v) => h('button', { 'data-k': `v-${parseInt(v, 10)}`, class: ok ? (v === j.torque ? 'certa' : v === r ? 'errada' : '') : '', 'aria-disabled': ok ? 'true' : null, onclick: () => { if (ok) return; resp[q] = v; ctx.atualizar(); ctx.dizer(v === j.torque ? 'Certo.' : `Errado. É ${j.torque}.`); } }, v))),
      ok && nota(r === j.torque ? 'seguro' : 'perigo', r === j.torque ? 'Certo' : `É ${j.torque}`, `Folha ${j.folha}. ${r === j.torque ? 'Depois de apertar, marque o parafuso com o marcador industrial.' : parseInt(r, 10) > parseInt(j.torque, 10) ? 'Apertar demais estica o parafuso e amassa a peça.' : 'Apertar de menos deixa a junta soltar com o vento e o giro.'}`), j.obs && ok && nota('conferir', 'Conferir com o fabricante', j.obs)],
    rodape: passos({ i: q, n: TREINO.length, aoIr: (k) => { q = k; ir({ topo: true }); }, fim: { t: 'Recomeçar', f: () => { resp = {}; q = 0; ir({ topo: true }); } } }) };
  }
  return {
    barra: { vista: false, separar: false, caixa: false, rotulos: false }, entrar: cena, abrir(x) { aba = 'lista'; id = x; }, aoClicar() {},
    tela: () => { const t = aba === 'lista' && id ? detalhe() : { lista, regras, treino }[aba](); return { titulo: 'Juntas e torques', ...(!t.volta && { abas: [['lista', 'Juntas'], ['treino', 'Treino'], ['regras', 'Regras']], aba, aoAba: (a) => { aba = a; id = null; ir({ topo: true }); } }), ...t }; },
  };
};
