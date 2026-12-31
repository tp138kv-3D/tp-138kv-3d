// Quadro padrão do tracker e como ele é aplicado à cena 3D.
import { criarCenaTracker, INTERNAS } from '../../cena/tracker/index.js';

export { INTERNAS };
const set = { vista: 'definirVista', campo: 'definirCampo', caixa: 'definirCaixaAberta', hora: 'definirHora', sol: 'definirSol', angulo: 'definirAngulo', termo: 'definirTermovisor', quente: 'definirPontoQuente', defeito: 'definirDefeito', alerta: 'definirAlerta', alarme: 'definirAlarme', led: 'definirLed', bateria: 'definirBateria', emergencia: 'definirEmergencia', graxa: 'definirGraxa', camadas: 'definirCamadaFluxo', fluxo: 'definirFluxo', rotulos: 'definirRotulos', rotacao: 'definirRotacao', sel: 'selecionar', explosao: 'definirExplosao', junta: 'definirJunta', foco: 'focar' };
const DEFEITOS = { oxidacao: 'Oxidação', solto: 'Parafuso solto', vegetacao: 'Vegetação', formigueiro: 'Formigueiro', vazamento: 'Vazamento', cabo: 'Cabo solto', desalinhado: 'Desalinhamento', ninho: 'Ninho', erosao: 'Erosão' };
export const MODELO_TRACKER = {
  criarCena: criarCenaTracker, set,
  padrao: { modo: 'peca', vista: 'externa', sel: undefined, foco: null, explosao: 0, junta: null, angulo: -25, hora: null, sol: false, campo: false, caixa: false, termo: false, quente: null, defeito: null, alerta: null, alarme: false, led: 'auto', bateria: 90, emergencia: false, graxa: null, fluxo: false, camadas: { energia: true, comando: true, comunicacao: true, forca: true }, rotulos: false, rotacao: false },
  caixa: { peca: 'ncu', nome: 'quadros' },
  selo: (q) => (q.termo ? 'Termovisor simulado, sem valor de medida' : q.defeito ? `Defeito simulado: ${DEFEITOS[q.defeito].toLowerCase()}` : q.alerta || q.alarme ? 'Alarme simulado' : q.hora != null ? 'Caminho do sol simplificado' : ''),
  aplicar(c, E) { for (const k in set) c[set[k]](k === 'sel' && E.sel === undefined ? E.foco : E[k]); },
};
