import { h, icone, I, passos } from './dom.js';
import { PECAS } from '../dados/pecas.js';

/** o = { PECAS, caixaPeca, guia, dentro: (peca) => texto, extra: (id) => campos do quadro } */
export const criarPecas = ({ PECAS, caixaPeca, guia, dentro = () => null, extra = () => null }) => {
const INTERNAS = new Set(PECAS.filter((p) => p.grupo === 'interna').map((p) => p.id));
return (ctx) => {
  let id = null, filtro = 'todas', camada = 'todas';
  const lista = () => PECAS.filter((p) => filtro === 'todas' || (filtro === 'internas') === INTERNAS.has(p.id));
  const quadro = () => {
    if (!id) return { rotulos: true, vista: filtro === 'internas' ? 'corte' : 'externa' };
    const q = ctx.palco.quadro, v = q.modo === 'peca' && q.vista !== 'raiox' ? (INTERNAS.has(id) ? 'corte' : q.explosao > 0.3 ? q.vista : 'externa') : INTERNAS.has(id) ? 'corte' : 'externa';
    return { foco: id, vista: q.modo === 'peca' && q.vista === 'raiox' ? 'raiox' : v, caixa: id === caixaPeca, rotulos: q.modo === 'peca' ? q.rotulos : true, explosao: q.modo === 'peca' ? q.explosao : 0, fluxo: false, ...extra(id) };
  };
  const abrir = (x) => { if (!PECAS.some((p) => p.id === x)) return; id = x; if (!lista().some((p) => p.id === x)) filtro = 'todas'; };
  const ir = (x) => { abrir(x); ctx.abrirFolha(); ctx.atualizar(); ctx.palco.mostrar(quadro()); };
  const lst = () => { id = null; ctx.atualizar(); ctx.palco.mostrar({ ...quadro(), explosao: ctx.palco.quadro.explosao }); };
  return {
    barra: { separar: true, caixa: true }, abrir,
    entrar() { ctx.palco.mostrar(quadro()); },
    aoClicar(x) { if (x) ir(x); else if (id) { ctx.palco.ajustar({ sel: null }); } },
    tela() {
      if (!id) return {
        titulo: 'Peças', chave: `lista-${filtro}`, abas: [['todas', 'Todas'], ['externas', 'Por fora'], ['internas', 'Por dentro']], aba: filtro, aoAba: (f) => { filtro = f; lst(); },
        corpo: [h('p', { class: 'guia' }, guia),
          h('ul', { class: 'lista' }, lista().map((p) => h('li', {}, h('button', { class: 'item', 'data-k': `peca-${p.id}`, onclick: () => ir(p.id) }, h('b', { class: `n ${INTERNAS.has(p.id) ? 'dentro' : ''}` }, p.n || '+'), h('span', {}, h('strong', {}, p.nome), h('small', {}, p.apelido)), icone(I.vai)))))],
      };
      const p = PECAS.find((q) => q.id === id), l = lista(), i = l.indexOf(p);
      return {
        titulo: p.nome, chave: p.id, voz: `${p.nome}. ${p.oQueE}`, volta: { t: 'Todas as peças', f: lst },
        corpo: [
          h('p', { class: 'etiqueta' }, p.n && h('b', { class: `n ${INTERNAS.has(p.id) ? 'dentro' : ''}` }, p.n), h('span', {}, p.apelido, h('small', {}, INTERNAS.has(p.id) ? 'Fica por dentro. O modelo mostra em corte.' : dentro(p) ? dentro(p) : p.grupo === 'conexao' ? 'Ponto de ligação, por fora.' : 'Fica por fora.'))),
          h('p', { class: 'abre' }, p.oQueE),
          h('dl', { class: 'ficha' }, [['Função', p.funcao], ['Material', p.material], ['Se falhar', p.seFalhar], ['No campo', p.noCampo], p.curiosidade && ['Saiba mais', p.curiosidade]].filter(Boolean).map(([t, x]) => h('div', { class: t === 'No campo' ? 'campo' : t === 'Se falhar' ? 'falha' : '' }, h('dt', {}, t), h('dd', {}, x)))),
        ],
        rodape: passos({ i, n: l.length, aoIr: (k) => ir(l[k].id), fim: { t: 'Como funciona', f: () => ctx.ir('funciona') } }),
      };
    },
  };
};
};
export default criarPecas({ PECAS, caixaPeca: 'bornes', guia: 'Toque numa peça, aqui ou no modelo. Os números são os da Figura 03.', dentro: (p) => p.id === 'bornes' && 'Dentro da caixa secundária.' });
