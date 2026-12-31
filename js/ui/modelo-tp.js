// Quadro padrão do TP e como ele é aplicado à cena 3D.
import { criarCena } from '../cena/index.js';

export const MANOBRA_NORMAL = { cRemota: true, d52: true, s891: true, t891: false };
export const MANOBRA_SERVICO = { cRemota: false, d52: false, s891: false, t891: true };
const PADRAO = { modo: 'peca', vista: 'externa', sel: undefined, foco: null, explosao: 0, caixa: false, termo: false, quente: null, defeito: null, nivel: 0.5, fluxo: false, camadas: { primario: true, magnetico: true, secundario: true }, kV: 138, carga: 0.5, rotulos: false, rotacao: false, manobra: MANOBRA_NORMAL };
const SELECAO = { 'remota': 'linha', '89-1t': 'seccionadora', 'tp-topo': 'tp' };

export const MODELO_TP = {
  criarCena, padrao: PADRAO,
  caixa: { peca: 'bornes', nome: 'caixa' },
  selo: (q, se) => (q.termo ? 'Termovisor simulado, sem valor de medida' : q.defeito && !se ? { vazamento: 'Vazamento simulado', sujeira: 'Sujeira simulada', oxidacao: 'Oxidação simulada' }[q.defeito] : se ? 'Arranjo didático, sem o unifilar' : q.modo === 'funcionamento' ? 'Pulsos ilustrativos: a corrente é alternada' : ''),
  set: { vista: 'definirVista', explosao: 'definirExplosao', caixa: 'definirCaixaAberta', termo: 'definirTermovisor', quente: 'definirPontoQuente', defeito: 'definirDefeito', nivel: 'definirNivelOleo', fluxo: 'definirFluxo', camadas: 'definirCamadaFluxo', kV: 'definirTensao', carga: 'definirCarga', rotulos: 'definirRotulos', rotacao: 'definirRotacao', manobra: 'definirManobra', foco: 'focar', sel: 'selecionar' },
  aplicar(c, E) {
    c.definirVista(E.vista); c.definirCaixaAberta(E.caixa); c.definirTermovisor(E.termo); c.definirPontoQuente(E.quente); c.definirDefeito(E.defeito); c.definirNivelOleo(E.nivel);
    c.definirTensao(E.kV); c.definirCarga(E.carga); c.definirCamadaFluxo(E.camadas); c.definirFluxo(E.fluxo); c.definirRotulos(E.rotulos); c.definirRotacao(E.rotacao);
    if (E.modo === 'subestacao') c.definirManobra(E.manobra);
    const sel = E.sel === undefined ? (SELECAO[E.foco] || E.foco) : E.sel;
    c.selecionar(sel); c.definirExplosao(E.explosao); c.focar(E.foco);
  },
};
