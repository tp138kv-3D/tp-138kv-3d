// Junta as partes do transformador e guarda nomes, números e classes das peças.
import { v3 } from '../geometria.js';
import { Registro } from './base.js';
import { criarCorpo } from './corpo.js';
import { criarBuchas } from './buchas.js';
import { criarPainel } from './painel.js';
import { criarInterno } from './interno.js';

export const NUMEROS = { tanque: 1, 'bucha-at': 2, 'bucha-h0': 3, 'bucha-bt': 4, terciario: 5, conservador: 6, radiadores: 7, ventiladores: 8, 'rele-gas': 9, 'valvula-alivio': 10, desumidificador: 11, 'indicador-nivel': 12, 'termometro-oleo': 13, 'termometro-enrolamento': 14, painel: 15, 'acionamento-comutador': 16, placa: 17, aterramento: 18, 'valvula-amostra': 19, base: 20, nucleo: 21, 'enrolamento-at': 22, 'enrolamento-bt': 23, 'enrolamento-terciario': 24, comutador: 25, bolsa: 26, oleo: 27, tcs: 28 };
export const NOMES = { tanque: 'Tanque', 'bucha-at': 'Buchas de AT', 'bucha-h0': 'Bucha H0', 'bucha-bt': 'Buchas de BT', terciario: 'Terciário Y1-Y2', conservador: 'Conservador', radiadores: 'Radiadores', ventiladores: 'Ventiladores', 'rele-gas': 'Relé de gás', 'valvula-alivio': 'Válvula de alívio', desumidificador: 'Desumidificador', 'indicador-nivel': 'Indicador de nível', 'termometro-oleo': 'Termômetro do óleo', 'termometro-enrolamento': 'Termômetro do enrolamento', painel: 'Painel de comando', 'acionamento-comutador': 'Acionamento do comutador', placa: 'Placa', aterramento: 'Aterramento', 'valvula-amostra': 'Válvula de amostra', base: 'Base', nucleo: 'Núcleo', 'enrolamento-at': 'Enrolamento de AT', 'enrolamento-bt': 'Enrolamento de BT', 'enrolamento-terciario': 'Enrolamento terciário', comutador: 'Comutador', bolsa: 'Bolsa de borracha', oleo: 'Óleo isolante', tcs: 'TCs de bucha' };
export const INTERNAS = new Set(['nucleo', 'enrolamento-at', 'enrolamento-bt', 'enrolamento-terciario', 'comutador', 'bolsa', 'oleo', 'tcs']);
/** peças que ficam translúcidas no raio-x */
export const CASCAS = new Set(['tanque', 'conservador', 'radiadores', 'ventiladores', 'bucha-at']);

export function criarTrafo() {
  const R = new Registro();
  criarCorpo(R); criarBuchas(R); criarPainel(R); criarInterno(R);
  R.aplicar(); R.raiz.updateMatrixWorld(true); R.v3 = v3;
  return R;
}
