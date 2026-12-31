// Quadro padrão do transformador e como ele é aplicado à cena 3D.
import { criarCenaTrafo, INTERNAS } from '../../cena/trafo/index.js';

export { INTERNAS };
const set = { vista: 'definirVista', caixa: 'definirCaixaAberta', termo: 'definirTermovisor', quente: 'definirPontoQuente', defeito: 'definirDefeito', nivel: 'definirNivelOleo', silica: 'definirSilica', tap: 'definirTap', carga: 'definirCarga', ventilacao: 'definirVentilacao', alerta: 'definirAlerta', medicao: 'definirMedicao', camadas: 'definirCamadaFluxo', fluxo: 'definirFluxo', rotulos: 'definirRotulos', rotacao: 'definirRotacao', sel: 'selecionar', explosao: 'definirExplosao', foco: 'focar' };
export const MODELO_TRAFO = {
  criarCena: criarCenaTrafo, set,
  padrao: { modo: 'peca', vista: 'externa', sel: undefined, foco: null, explosao: 0, caixa: false, termo: false, quente: null, defeito: null, nivel: 0.5, silica: 0, fluxo: false, camadas: { primario: true, magnetico: true, secundario: true, oleo: true }, tap: 9, carga: 0.7, ventilacao: 0, alerta: null, medicao: false, rotulos: false, rotacao: false },
  caixa: { peca: 'painel', nome: 'painel' },
  selo: (q) => (q.termo ? 'Termovisor simulado, sem valor de medida' : q.alerta ? 'Atuação simulada' : q.defeito ? { vazamento: 'Vazamento simulado', sujeira: 'Sujeira simulada', oxidacao: 'Oxidação simulada' }[q.defeito] : q.modo === 'funcionamento' ? 'Pulsos ilustrativos: a corrente é alternada' : ''),
  aplicar(c, E) { for (const k in set) if (k !== 'modo') c[set[k]](k === 'sel' && E.sel === undefined ? E.foco : E[k]); },
};
