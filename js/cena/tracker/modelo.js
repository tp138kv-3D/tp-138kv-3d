// Monta o tracker inteiro e diz, para cada peça, número, nome, onde fica o rótulo e como a câmera a enquadra.
import { Registro, M, zMod } from './base.js';
import { criarEstrutura } from './estrutura.js';
import { criarAcionador } from './acionador.js';
import { criarTcu, TCU } from './tcu.js';
import { criarEletrica, LUGAR } from './eletrica.js';

const LISTA = [['modulos', 'Módulos fotovoltaicos'], ['omega', 'Perfis ômega'], ['viga', 'Viga de torção'], ['estacas', 'Estacas'], ['acionador', 'Acionador'], ['motorredutor', 'Motorredutor'], ['mancal', 'Mancal'], ['regulagem', 'Peça de regulagem'], ['braco', 'Braços'], ['biela', 'Biela'], ['amortecedor', 'Amortecedor'], ['tcu', 'TCU'], ['painel-dedicado', 'Painel dedicado'], ['emergencia', 'Botão de emergência'], ['antena', 'Antena'], ['mc4', 'Conectores MC4'], ['aterramento', 'Aterramento'], ['ncu', 'NCU'], ['inversor', 'Inversor'], ['smartlogger', 'Smartlogger'], ['bateria', 'Bateria'], ['placa-tcu', 'Placa da TCU'], ['inclinometro', 'Inclinômetro'], ['fusivel', 'Fusível'], ['coroa', 'Coroa e sem-fim']];
export const NUMEROS = Object.fromEntries(LISTA.map(([id], i) => [id, i + 1])), NOMES = Object.fromEntries(LISTA);
export const INTERNAS = new Set(LISTA.slice(20).map((x) => x[0]));

const zr = zMod('m', 3, 1), zp = zMod('m', 10, 1), zd = zp - 0.13, H = M.H, Z = TCU.z, I = LUGAR.inv, N = LUGAR.ncu, S = LUGAR.smart;
// âncoras [grupo, x, y, z]; a primeira vale no quadro geral, as outras quando a câmera está perto
export const ANCORAS = {
  modulos: [['rm', 0.5, 0.155, zMod('m', 7, 1)], ['rm', 0.3, 0.155, zMod('m', 1, 1)], ['ri', 0.3, 0.155, zMod('i', 1, 1)]], omega: [['ri', 0.55, 0.09, 6.25], ['rm', -0.45, 0.07, 1.532], ['rm', -0.45, 0.07, 2.544], ['rm', -0.45, 0.07, -1.532]], viga: [['rm', 0, 0, zp + 0.55], ['rm', -0.06, 0, 2.05], ['ri', 0.06, 0, 2.6], ['rm', -0.06, 0, -1.0]], estacas: [['est', 3.06, 0.5, zMod('m', 7, 1)], ['est', 3, 0.45, 0.08], ['est', 3, 0.5, zr], ['est', -3, 0.5, zMod('i', 1, 1)]],
  acionador: [['dr', 0, 0.216, 0.03], ['dr', -0.215, 0.03, -0.045]], motorredutor: [['dr', -0.42, -0.207, 0.052]], mancal: [['est', 3, H + 0.02, zMod('m', 7, 1) + 0.03], ['est', 2.90, H - 0.08, zr + 0.03], ['est', -2.9, H - 0.08, zMod('i', 1, 1) + 0.03]], regulagem: [['est', 3.075, H - 0.30, zMod('m', 7, 1)], ['est', 2.925, H - 0.30, zr], ['est', -2.925, H - 0.30, zMod('i', 1, 1)]],
  braco: [['ri', 0.04, -0.55, 0], ['rm', -0.04, -0.55, 0.36]], biela: [['bi', 0, 0.045, 0], ['bi', 2.35, 0.03, 0.24], ['bi', -2.4, 0.045, 0]], amortecedor: [['est', 2.80, 0.95, zd], ['est', -3.2, 0.95, zMod('i', 10, 1) - 0.13]], tcu: [['rm', -0.08, -0.20, Z + 0.15]], 'painel-dedicado': [['rm', -0.72, 0.172, 0.1]], emergencia: [['rm', 0, -0.365, Z - 0.02]], antena: [['rm', 0.01, -0.36, Z - 0.21]],
  mc4: [['rm', -0.225, -0.07, 0.49]], aterramento: [['est', 3.30, 0.13, zp], ['est', 2.835, H - 0.25, zr - 0.055], ['est', 2.835, H - 0.25, zMod('m', 3, -1) + 0.055], ['bi', -2.77, 0.10, 0]], ncu: [['est', N[0] + 0.31, 3.0, N[2] - 0.14], ['est', N[0] + 0.1, N[1] - 0.1, N[2] + 0.12]], inversor: [['est', I[0] + 0.2, I[1] + 0.02, I[2] + 0.15]], smartlogger: [['est', S[0], S[1] - 0.1, S[2] + 0.12]],
  bateria: [['rm', -0.012, -0.16, Z + 0.10]], 'placa-tcu': [['rm', 0.04, -0.15, Z - 0.07]], inclinometro: [['rm', 0.01, -0.27, Z - 0.145]], fusivel: [['rm', -0.005, -0.30, Z + 0.075]], coroa: [['dr', -0.10, 0.145, 0.03]],
};
// enquadramento: grupo, canto mínimo, canto máximo, direção, folga; loc = direção gira com a fileira
export const FOCO = {
  modulos: { g: 'rm', a: [-0.98, 0.11, 0.6], b: [0.98, 0.16, 3.5], d: [0.95, 0.75, 0.70], k: 1.10 },
  omega: { g: 'rm', a: [-0.56, -0.05, 2.35], b: [0.56, 0.12, 3.65], d: [-0.60, -0.72, 0.42], k: 1.0, loc: true },
  viga: { g: 'rm', a: [-0.10, -0.15, 1.1], b: [0.10, 0.10, 5.0], d: [-1, -0.02, 0.55], k: 1.0 },
  estacas: { g: 'est', a: [2.85, 0, -0.10], b: [3.15, 1.35, zr + 0.1], d: [1, 0.10, 0.50], k: 1.04 },
  acionador: { g: 'dr', a: [-0.30, -0.30, -0.18], b: [0.22, 0.24, 0.20], d: [-0.85, 0.22, 0.90], k: 1.22 },
  motorredutor: { g: 'dr', a: [-0.55, -0.28, -0.08], b: [-0.12, -0.12, 0.08], d: [-0.60, 0.30, 1], k: 1.45 },
  mancal: { g: 'est', a: [2.84, H - 0.20, zr - 0.05], b: [3.16, H + 0.13, zr + 0.05], d: [-0.62, 0.05, 1], k: 1.35 },
  regulagem: { g: 'est', a: [2.88, H - 0.46, zr - 0.05], b: [3.12, H - 0.12, zr + 0.05], d: [-0.80, 0.10, 0.85], k: 1.40 },
  braco: { g: 'rm', a: [-0.08, -0.96, -0.45], b: [0.08, 0.08, 0.45], d: [-0.95, 0.14, 0.60], k: 1.08 },
  biela: { g: 'bi', a: [-3.15, -0.10, -0.42], b: [3.15, 0.70, 0.42], d: [-0.28, 0.42, 1], k: 1.0 },
  amortecedor: { g: 'est', a: [2.60, 0.50, zd - 0.06], b: [3.08, 1.66, zd + 0.08], d: [-0.95, 0.10, -0.55], k: 1.06 },
  tcu: { g: 'rm', a: [-0.09, -0.42, Z - 0.22], b: [0.07, 0.02, Z + 0.20], d: [-1, -0.05, 0.35], k: 1.16, loc: true },
  'painel-dedicado': { g: 'rm', a: [-0.92, 0.08, -0.27], b: [-0.28, 0.19, 0.27], d: [-0.45, 0.90, 0.55], k: 1.18, loc: true },
  emergencia: { g: 'rm', a: [-0.066, -0.38, Z - 0.12], b: [0.066, -0.32, Z + 0.11], d: [-0.50, -0.80, 0.22], k: 1.18, loc: true },
  antena: { g: 'rm', a: [-0.03, -0.38, Z - 0.23], b: [0.04, -0.14, Z - 0.12], d: [-1, -0.05, -0.75], k: 1.35, loc: true },
  mc4: { g: 'rm', a: [-0.34, -0.14, 0.40], b: [-0.12, 0.00, 0.60], d: [-0.85, -0.50, 0.35], k: 1.55, loc: true },
  aterramento: { g: 'est', a: [2.80, H - 0.45, zr - 0.10], b: [3.02, H - 0.02, zr + 0.03], d: [-0.95, 0.08, -0.55], k: 1.25 },
  ncu: { g: 'est', a: [N[0] - 0.30, 0.6, N[2] - 0.15], b: [N[0] + 0.36, 3.46, N[2] + 0.12], d: [-0.30, 0.10, 1], k: 1.04, porta: { a: [N[0] - 0.36, N[1] - 0.40, N[2] - 0.1], b: [N[0] + 0.32, N[1] + 0.40, N[2] + 0.45], d: [0.30, 0.12, 1] } },
  inversor: { g: 'est', a: [I[0] - 0.66, 0, I[2] - 0.30], b: [I[0] + 0.66, 1.74, I[2] + 0.2], d: [0.42, 0.16, 1], k: 1.05 },
  smartlogger: { g: 'est', a: [S[0] - 0.30, S[1] - 0.72, S[2] - 0.12], b: [S[0] + 0.30, S[1] + 0.42, S[2] + 0.12], d: [-0.30, 0.12, 1], k: 1.12, porta: { a: [S[0] - 0.36, S[1] - 0.40, S[2] - 0.1], b: [S[0] + 0.32, S[1] + 0.40, S[2] + 0.45], d: [0.30, 0.12, 1] } },
  bateria: { g: 'rm', a: [-0.04, -0.33, Z - 0.05], b: [0.06, -0.10, Z + 0.17], d: [-1, 0.08, 0.30], k: 1.15, loc: true },
  'placa-tcu': { g: 'rm', a: [-0.02, -0.28, Z - 0.17], b: [0.06, -0.10, Z + 0.06], d: [-1, 0.05, -0.12], k: 1.15, loc: true },
  inclinometro: { g: 'rm', a: [-0.01, -0.33, Z - 0.18], b: [0.05, -0.23, Z - 0.09], d: [-1, 0.10, 0.22], k: 1.45, loc: true },
  fusivel: { g: 'rm', a: [-0.02, -0.355, Z + 0.03], b: [0.03, -0.26, Z + 0.12], d: [-1, -0.10, 0.30], k: 1.45, loc: true },
  coroa: { g: 'dr', a: [-0.26, -0.28, -0.05], b: [0.22, 0.22, 0.06], d: [-0.62, 0.20, 1], k: 1.12 },
};
/** enquadramento próprio quando a tela mostra um defeito numa peça: 'peça|defeito' */
const mato = { g: 'est', a: [0.2, 0, -1.4], b: [4.3, 2.3, 3.4], d: [-0.75, 0.24, 1], k: 1.0 }, formiga = { g: 'est', a: [2.2, 0, zr - 0.35], b: [3.25, 1.0, zr + 0.65], d: [-0.75, 0.30, 0.75], k: 1.05 };
export const FOCO_DEFEITO = {
  'modulos|vegetacao': mato, 'estacas|vegetacao': mato, 'estacas|formigueiro': formiga, 'biela|formigueiro': formiga,
  'estacas|erosao': { g: 'est', a: [2.0, -0.1, zr - 0.9], b: [3.8, 1.2, zr + 1.0], d: [-0.55, 0.42, 1], k: 1.0 }, 'inversor|erosao': { g: 'est', a: [I[0] - 1.25, -0.1, I[2] - 0.7], b: [I[0] + 0.75, 1.5, I[2] + 0.85], d: [0.30, 0.42, 1], k: 1.02 },
  'mc4|cabo': { g: 'est', a: [2.45, 0.50, 0.40], b: [2.98, 1.56, 1.02], d: [-1, 0.05, 0.42], k: 1.05 }, 'viga|ninho': { g: 'rm', a: [-0.20, -0.10, 0.80], b: [0.20, 0.22, 1.26], d: [-1, 0.10, 0.45], k: 1.25 },
  'viga|desalinhado': { g: 'rm', a: [-1.0, -0.1, zMod('m', 4, 1) - 0.5], b: [1.0, 0.2, zMod('m', 8, 1) + 0.5], d: [0.80, 0.42, 1], k: 1.0 }, 'modulos|desalinhado': { g: 'rm', a: [-1.0, -0.1, zMod('m', 4, 1) - 0.5], b: [1.0, 0.2, zMod('m', 8, 1) + 0.5], d: [0.80, 0.42, 1], k: 1.0 },
};
export function criarTracker() { const R = new Registro(); criarEstrutura(R); criarAcionador(R); criarTcu(R); criarEletrica(R); R.fechar(); R.aplicar(); return R; }
