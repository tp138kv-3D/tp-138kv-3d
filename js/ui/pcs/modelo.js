// Quadro padrão da PCS e como ele é aplicado à cena 3D.
import { criarCenaPcs, INTERNAS } from '../../cena/pcs/index.js';

export { INTERNAS };
const TRAFO = new Set(['nucleo', 'enrolamentos', 'oleo']);
/** quadro que deixa a peça à vista: abre a porta certa */
export const abrirPara = (id) => (id === 'disj-bt' ? { caixa: true } : TRAFO.has(id) ? { vista: 'corte' } : INTERNAS.has(id) ? { vista: 'corte', caixa: true } : {});
const set = { vista: 'definirVista', caixa: 'definirCaixaAberta', tras: 'definirTras', cabos: 'definirCabos', entrada: 'definirEntrada', queimada: 'definirQueimada', disj: 'definirDisjuntores', mt: 'definirMt', tensao: 'definirTensao', rele: 'definirRele', leds: 'definirLeds', gas: 'definirGas', medidas: 'definirMedidas', potencia: 'definirPotencia', termo: 'definirTermovisor', quente: 'definirPontoQuente', alerta: 'definirAlerta', camadas: 'definirCamadaFluxo', fluxo: 'definirFluxo', rotulos: 'definirRotulos', rotacao: 'definirRotacao', sel: 'selecionar', explosao: 'definirExplosao', foco: 'focar' };
export const MODELO_PCS = {
  criarCena: criarCenaPcs, set,
  padrao: { modo: 'peca', vista: 'externa', sel: undefined, foco: null, explosao: 0, caixa: false, tras: false, cabos: false, entrada: null, queimada: null, disj: null, mt: null, tensao: null, rele: null, leds: null, gas: 0.72, medidas: null, potencia: 0.7, fluxo: false, camadas: { entradas: true, bt: true, mt: true, aux: true }, alerta: null, termo: false, quente: null, rotulos: false, rotacao: false },
  caixa: { peca: 'qgbt', nome: 'portas' },
  selo: (q) => (q.termo ? 'Termovisor simulado, sem valor de medida' : q.queimada ? 'Fusível queimado simulado' : q.modo === 'funcionamento' ? 'Pulsos e valores ilustrativos' : q.mt ? 'Treino, sem valor de manobra' : ''),
  aplicar(c, E) { for (const k in set) c[set[k]](k === 'sel' && E.sel === undefined ? E.foco : E[k]); },
};
