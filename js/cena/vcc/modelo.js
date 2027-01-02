// Monta o serviço auxiliar CC e diz, para cada peça, número, nome, onde fica o rótulo e como a câmera a enquadra.
import { Registro, B, PN, RT, EX, xCol, yFil, elemento } from './base.js';
import { criarBanco, TOPO } from './banco.js';
import { criarExemplo } from './exemplo.js';
import { criarPainel, DJ, MED, TM } from './painel.js';
import { criarRetificador } from './retificador.js';
import { criarSala, AR, EXA } from './sala.js';
import { criarMedidor } from './medidor.js';

const LISTA = [['elemento', 'Elemento de 2 V'], ['valvula', 'Válvula'], ['polos', 'Polos + e −'], ['interligacao', 'Interligação'], ['estante', 'Estante'], ['pes', 'Pés da estante'], ['saida-pos', 'Saída + (001)'], ['saida-neg', 'Saída − (060)'], ['placa-banco', 'Placa do banco'], ['ar', 'Ar-condicionado'], ['exaustor', 'Exaustor'], ['painel', 'Painel PSA-CC'], ['lampadas', 'Lâmpadas LA1 e LA2'], ['amperimetro', 'Amperímetro A1'], ['voltimetro', 'Voltímetro V1'], ['sinaleiros', 'Sinaleiros'], ['chave-local', 'Chave S43M'], ['botoes', 'Botões 72.G1'], ['disjuntores', 'Disjuntores 72.A'], ['retificador', 'Retificador'], ['supervisao', 'Supervisão SP2'],
  ['placas-chumbo', 'Placas e separadores'], ['inversor', 'Inversor CC/CA'], ['barramentos', 'Barramentos'], ['disj-geral', 'Disjuntor 72.G1'], ['shunt', 'Shunt SH1'], ['iluminacao', 'Iluminação interna'], ['tomada', 'Tomada TM1'], ['disj-retificador', 'Disjuntores do retificador'], ['dps', 'DPS 1, 2 e 3'], ['ventiladores', 'Ventiladores']];
export const NUMEROS = Object.fromEntries(LISTA.map(([id], i) => [id, i + 1])), NOMES = Object.fromEntries(LISTA);
export const INTERNAS = new Set(LISTA.slice(21).map((x) => x[0]));
/** peças que ficam na face de fora da porta; para vê-las a porta fica fechada */
export const NA_PORTA = new Set(['lampadas', 'amperimetro', 'voltimetro', 'sinaleiros', 'chave-local', 'botoes']);
export const NO_PAINEL = new Set(['inversor', 'barramentos', 'disj-geral', 'shunt', 'tomada']), NO_RETIFICADOR = new Set(['disj-retificador', 'dps', 'ventiladores']);
/** o que pertence a quê: quem está na família não esmaece */
export const FAMILIA = { elemento: ['valvula', 'polos', 'interligacao', 'placas-chumbo'], polos: ['interligacao', 'valvula'], interligacao: ['valvula'], painel: [...NA_PORTA, 'disjuntores', ...NO_PAINEL, 'iluminacao'], retificador: ['supervisao', ...NO_RETIFICADOR], estante: ['pes'] };

const e13 = elemento(13), x = e13.x, y = e13.y, xa = xCol(1), xb = xCol(10), yP = yFil(1) + B.yP, meioB = (B.x0 + B.x1) / 2, dj = DJ.y(1), zi = -0.18;
// âncoras: [bloco, x, y, z]
export const ANCORAS = {
  elemento: ['mundo', x + 0.055, y + 0.02, 0.003], valvula: ['mundo', xCol(3), yFil(3), 0.013], polos: ['mundo', xCol(5), yFil(2) - B.yP, 0.03], interligacao: ['mundo', (xCol(6) + xCol(7)) / 2, yP, 0.03], estante: ['mundo', B.x0 + 0.022, yFil(3), -0.01], pes: ['mundo', B.x0 + 0.022, 0.06, 0.005], 'saida-pos': ['mundo', xa, TOPO.cabo, 0.03], 'saida-neg': ['mundo', xb, TOPO.cabo, 0.03], 'placa-banco': ['mundo', B.x1 + 0.014, 1.13, -0.213], ar: ['mundo', AR.x, AR.y + 0.03, AR.z + 0.1], exaustor: ['mundo', EXA.x, EXA.y, EXA.z + 0.06],
  painel: ['painel', -0.40, 0.62, 0.03], lampadas: ['porta', -0.085, 1.795, 0.045], amperimetro: ['porta', MED.A1.x, MED.A1.y, 0.045], voltimetro: ['porta', MED.V1.x, MED.V1.y, 0.045], sinaleiros: ['porta', -0.115, 1.390, 0.045], 'chave-local': ['porta', 0, 1.279, 0.055], botoes: ['porta', 0.085, 1.167, 0.045], disjuntores: ['painel', -0.22, DJ.y(13), -0.13], retificador: ['ret', -0.27, 0.72, 0.03], supervisao: ['portaR', 0.03, 1.60, 0.05],
  'placas-chumbo': ['ex', -0.075, 0.02, -0.28], inversor: ['painel', -0.245, 1.76, -0.21], barramentos: ['painel', 0, 1.10, -0.20], 'disj-geral': ['painel', 0.235, 1.60, -0.22], shunt: ['painel', 0.035, 1.56, -0.265], iluminacao: ['painel', 0.12, 2.045, -0.08], tomada: ['painel', TM.x, TM.y, -0.28], 'disj-retificador': ['ret', -0.03, 1.15, -0.27], dps: ['ret', -0.085, 0.60, -0.27], ventiladores: ['ret', -0.125, 1.725, -0.28],
};
/** âncora usada quando a peça está em foco: fica dentro do quadro de perto */
export const ANCORAS_FOCO = { disjuntores: ['painel', -0.262, 1.418, -0.13], valvula: ['mundo', x + 0.012, y + 0.008, 0.013], polos: ['mundo', x + 0.018, y + B.yP, 0.006], interligacao: ['mundo', (xCol(2) + xCol(3)) / 2, yP, 0.026] };
// enquadramento: bloco, canto mínimo, canto máximo, direção, folga
export const FOCO = {
  elemento: { b: 'mundo', a: [x - 0.10, y - 0.15, -0.05], z: [x + 0.10, y + 0.13, 0.03], d: [0.22, 0.10, 1], k: 1.35 },
  valvula: { b: 'mundo', a: [x - 0.05, y - 0.05, 0], z: [x + 0.05, y + 0.05, 0.02], d: [0.30, 0.16, 1], k: 1.45 },
  polos: { b: 'mundo', a: [x - 0.065, y - 0.095, 0], z: [x + 0.06, y + 0.095, 0.03], d: [0.42, 0.16, 1], k: 1.3 },
  interligacao: { b: 'mundo', a: [xCol(2) - 0.08, yFil(2) - 0.05, 0], z: [xCol(3) + 0.08, yFil(1) + 0.10, 0.03], d: [-0.30, 0.20, 1], k: 1.2 },
  estante: { b: 'mundo', a: [B.x0, 0, -0.44], z: [B.x1, 1.80, 0.02], d: [-0.42, 0.16, 1], k: 1.04 },
  pes: { b: 'mundo', a: [B.x0 - 0.04, 0, -0.42], z: [meioB + 0.1, 0.34, 0.03], d: [-0.42, 0.24, 1], k: 1.08 },
  'saida-pos': { b: 'mundo', a: [xa - 0.19, yP - 0.06, -0.10], z: [xa + 0.13, 2.10, 0.05], d: [0.26, 0.06, 1], k: 1.12 },
  'saida-neg': { b: 'mundo', a: [xb - 0.13, yP - 0.06, -0.10], z: [xb + 0.19, 2.10, 0.05], d: [-0.26, 0.06, 1], k: 1.12 },
  'placa-banco': { b: 'mundo', a: [B.x1, 0.99, -0.40], z: [B.x1 + 0.02, 1.27, -0.03], d: [1, 0.08, 0.42], k: 1.16 },
  ar: { b: 'mundo', a: [AR.x - 0.52, AR.y - 0.18, AR.z - 0.1], z: [AR.x + 0.46, AR.y + 0.18, AR.z + 0.12], d: [0.30, -0.14, 1], k: 1.25 },
  exaustor: { b: 'mundo', a: [EXA.x - 0.18, EXA.y - 0.18, EXA.z], z: [EXA.x + 0.18, EXA.y + 0.18, EXA.z + 0.06], d: [-0.34, -0.14, 1], k: 1.45 },
  painel: { b: 'painel', a: [-0.47, 0, -0.60], z: [0.47, 2.16, 0.05], d: [-0.42, 0.10, 1], k: 1.05, aberta: { a: [-0.47, 0, -0.60], z: [0.90, 2.16, 0.84], d: [-0.20, 0.13, 1] } },
  lampadas: { b: 'porta', a: [-0.17, 1.765, 0.02], z: [0.17, 1.87, 0.05], d: [-0.16, 0.06, 1], k: 1.25 },
  amperimetro: { b: 'porta', a: [-0.062, MED.A1.y - 0.060, 0.02], z: [0.062, MED.A1.y + 0.088, 0.05], d: [-0.14, 0.06, 1], k: 1.35 },
  voltimetro: { b: 'porta', a: [-0.062, MED.V1.y - 0.060, 0.02], z: [0.062, MED.V1.y + 0.088, 0.05], d: [-0.14, 0.06, 1], k: 1.35 },
  sinaleiros: { b: 'porta', a: [-0.175, 1.365, 0.02], z: [0.175, 1.45, 0.05], d: [-0.16, 0.06, 1], k: 1.25 },
  'chave-local': { b: 'porta', a: [-0.085, 1.25, 0.02], z: [0.085, 1.352, 0.06], d: [-0.30, 0.16, 1], k: 1.4 },
  botoes: { b: 'porta', a: [-0.17, 1.142, 0.02], z: [0.17, 1.236, 0.05], d: [-0.18, 0.10, 1], k: 1.25 },
  disjuntores: { b: 'painel', a: [-0.41, 0.585, -0.17], z: [0.41, 1.425, -0.12], d: [-0.10, 0.04, 1], k: 1.05 },
  retificador: { b: 'ret', a: [-0.33, 0, -0.60], z: [0.33, 2.04, 0.05], d: [-0.42, 0.10, 1], k: 1.06, aberta: { a: [-0.33, 0, -0.60], z: [0.62, 2.04, 0.60], d: [-0.12, 0.12, 1] } },
  supervisao: { b: 'portaR', a: [-0.10, 1.505, 0.02], z: [0.16, 1.695, 0.05], d: [-0.22, 0.05, 1], k: 1.25 },
  'placas-chumbo': { b: 'ex', a: [-0.09, -0.15, -0.45], z: [0.09, 0.13, 0.05], dm: [0.34, 0.30, 1], k: 1.16 },
  inversor: { b: 'painel', a: [-0.36, 1.48, -0.33], z: [-0.13, 1.93, -0.20], d: [-0.20, 0.04, 1], k: 1.12 },
  barramentos: { b: 'painel', a: [-0.20, 0.57, -0.27], z: [0.20, 1.41, -0.20], d: [-0.24, 0.10, 1], k: 1.06 },
  'disj-geral': { b: 'painel', a: [0.15, 1.47, -0.33], z: [0.32, 1.69, -0.20], d: [-0.34, 0.10, 1], k: 1.25 },
  shunt: { b: 'painel', a: [-0.06, 1.50, -0.33], z: [0.13, 1.61, -0.25], d: [-0.26, 0.16, 1], k: 1.35 },
  iluminacao: { b: 'painel', a: [-0.42, 1.80, -0.12], z: [0.33, 2.09, 0], d: [0.20, -0.34, 1], k: 1.14 },
  tomada: { b: 'painel', a: [TM.x - 0.055, TM.y - 0.065, -0.33], z: [TM.x + 0.055, TM.y + 0.065, -0.27], d: [-0.20, 0.22, 1], k: 1.5 },
  'disj-retificador': { b: 'ret', a: [-0.25, 0.80, -0.36], z: [0.25, 1.21, -0.26], d: [-0.24, 0.08, 1], k: 1.08 },
  dps: { b: 'ret', a: [-0.18, 0.525, -0.36], z: [0.03, 0.655, -0.26], d: [-0.24, 0.12, 1], k: 1.3 },
  ventiladores: { b: 'ret', a: [-0.22, 1.63, -0.36], z: [0.22, 1.82, -0.26], d: [-0.22, 0.04, 1], k: 1.15 },
};
/** quadro próprio de cada defeito, quando a peça em foco é uma das citadas (ou quando não há foco) */
const perto = (x0, y0, x1, y1, d = [0.28, 0.14, 1], k = 1.15) => ({ b: 'mundo', a: [x0, y0, 0], z: [x1, y1, 0.03], d, k });
export const FOCO_DEFEITO = {
  azinhavre: { de: ['polos', 'interligacao', 'elemento'], f: perto(xCol(2) - 0.05, yP - 0.05, xCol(3) + 0.05, yP + 0.05, [0.30, 0.26, 1], 1.2) }, vazamento: { de: ['elemento', 'valvula'], f: perto(x - 0.10, yFil(3) + 0.01, x + 0.10, yFil(2) + 0.02, [-0.34, 0.12, 1], 1.12) },
  trinca: { de: ['elemento'], f: perto(x - 0.09, y - 0.12, x + 0.10, y + 0.11, [0.26, 0.08, 1], 1.2) }, estufado: { de: ['elemento', 'valvula'], f: perto(x - 0.16, y - 0.14, x + 0.16, y + 0.12, [0.85, 0.34, 1], 1.15) },
  ferrugem: { de: ['estante', 'pes'], f: { b: 'mundo', a: [B.x0 - 0.02, 0, -0.42], z: [B.x0 + 0.52, 0.72, 0.03], d: [-0.62, 0.20, 1], k: 1.05 } }, oxidacao: { de: ['saida-neg', 'polos'], f: perto(xb - 0.05, yP - 0.04, xb + 0.05, yP + 0.12, [-0.26, 0.16, 1], 1.2) }, emenda: { de: ['saida-neg'], f: { b: 'mundo', a: [xb - 0.06, 1.74, -0.08], z: [xb + 0.20, 2.08, 0.06], d: [-0.10, 0.05, 1], k: 1.12 } },
  canaleta: { de: ['painel', 'barramentos', 'tomada'], f: { b: 'painel', a: [-0.40, 0.40, -0.33], z: [0.40, 0.66, -0.20], d: [-0.22, 0.20, 1], k: 1.06 } }, parafuso: { de: ['estante', 'pes'], f: perto(-2.5275 - 0.07, yFil(4) - 0.195, -2.5275 + 0.11, yFil(4) - 0.055, [-0.55, 0.20, 1], 1.2) }, poeira: { de: [], f: null },
};
export function criarModelo(renderer) {
  const R = new Registro(), banco = criarBanco(R), ex = criarExemplo(R, banco.tf, banco.tv), painel = criarPainel(R), ret = criarRetificador(R), sala = criarSala(R, renderer), mm = criarMedidor(R); R.fechar(); return { R, banco, ex, painel, ret, sala, mm };
}
void PN; void RT; void EX; void dj; void zi;
