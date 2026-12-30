// Ponte entre a interface e a cena 3D. mostrar() descreve o quadro inteiro; ajustar() muda uma coisa só.
import { criarCena } from '../cena/index.js';

export const MANOBRA_NORMAL = { cRemota: true, d52: true, s891: true, t891: false };
export const MANOBRA_SERVICO = { cRemota: false, d52: false, s891: false, t891: true };
const PADRAO = { modo: 'peca', vista: 'externa', sel: undefined, foco: null, explosao: 0, caixa: false, termo: false, quente: null, defeito: null, nivel: 0.5, fluxo: false, camadas: { primario: true, magnetico: true, secundario: true }, kV: 138, carga: 0.5, rotulos: false, rotacao: false, manobra: MANOBRA_NORMAL };
const SELECAO = { 'remota': 'linha', '89-1t': 'seccionadora', 'tp-topo': 'tp' };

export function criarPalco(el, { aoClicar, aoPronto, aoMudar }) {
  let c = null, erro = null;
  const E = { ...PADRAO };
  try {
    const t = document.createElement('canvas'), gl = t.getContext('webgl2'); if (!gl) throw new Error('sem WebGL 2');
    const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    c = criarCena(el, { aoClicar, aoPronto });
  } catch (e) { erro = e; c = null; }
  const aplicar = () => {
    c.definirVista(E.vista); c.definirCaixaAberta(E.caixa); c.definirTermovisor(E.termo); c.definirPontoQuente(E.quente); c.definirDefeito(E.defeito); c.definirNivelOleo(E.nivel);
    c.definirTensao(E.kV); c.definirCarga(E.carga); c.definirCamadaFluxo(E.camadas); c.definirFluxo(E.fluxo); c.definirRotulos(E.rotulos); c.definirRotacao(E.rotacao);
    if (E.modo === 'subestacao') c.definirManobra(E.manobra);
    const sel = E.sel === undefined ? (SELECAO[E.foco] || E.foco) : E.sel;
    c.selecionar(sel); c.definirExplosao(E.explosao); c.focar(E.foco);
  };
  const SET = { vista: 'definirVista', explosao: 'definirExplosao', caixa: 'definirCaixaAberta', termo: 'definirTermovisor', quente: 'definirPontoQuente', defeito: 'definirDefeito', nivel: 'definirNivelOleo', fluxo: 'definirFluxo', camadas: 'definirCamadaFluxo', kV: 'definirTensao', carga: 'definirCarga', rotulos: 'definirRotulos', rotacao: 'definirRotacao', manobra: 'definirManobra', foco: 'focar', sel: 'selecionar' };
  return {
    erro, get cena() { return c; }, get quadro() { return { ...E }; },
    mostrar(q = {}) { Object.assign(E, PADRAO, q); if (c) c.irPara(E.modo, { entao: aplicar }); aoMudar(E); },
    ajustar(q) { Object.assign(E, q); if (c) for (const k of Object.keys(q)) c[SET[k]](q[k]); aoMudar(E); },
    centralizar() { E.foco = null; if (c) c.reiniciarCamera(); },
    margens(m) { if (c) c.definirMargens(m); },
  };
}
