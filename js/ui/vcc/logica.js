// Contas do serviço auxiliar CC. As faixas vêm do documento; as curvas da simulação são ilustrativas.
export const N = 60, FLUTUA = 2.27, TOLERA = 0.01, FLUTUACAO = 136, CARGA = 15;
export const FAIXA = { elemento: [FLUTUA * (1 - TOLERA), FLUTUA * (1 + TOLERA)], total: [FLUTUA * (1 - TOLERA) * N, FLUTUA * (1 + TOLERA) * N] };
/** compara com a precisão do visor: 3 casas no elemento, 1 casa no total */
export function julgar(v, tipo) {
  const casas = tipo === 'total' ? 1 : 3, r = (x) => Math.round(x * 10 ** casas), [a, z] = FAIXA[tipo];
  return v < 0 ? 'trocada' : r(v) < r(a) ? 'abaixo' : r(v) > r(z) ? 'acima' : 'dentro';
}
/** lugar do elemento na estante: coluna ímpar desce, coluna par sobe */
export function lugar(n) {
  const coluna = Math.ceil(n / 6), k = (n - 1) % 6, desce = coluna % 2 === 1;
  const fileira = desce ? k + 1 : 6 - k, fimColuna = k === 5;
  return { coluna, fileira, positivoEmCima: desce, modulo: coluna <= 5 ? 'esquerdo' : 'direito', ligacao: n === N ? null : fimColuna ? (desce ? 'na horizontal, embaixo' : 'na horizontal, em cima') : 'na vertical, na mesma coluna' };
}
export const tag = (n) => String(n).padStart(3, '0');
/** leituras didáticas do banco das fotos: 013 é a leitura real, e a soma dá 135,2 V */
const DESVIO = [0, 2, -3, 1, -1, 4, -2, 3, -4, 0, 1, -1];
export function leitura(n) { return n === 13 ? 2.259 : 2.2532 + DESVIO[n % 12] / 1000; }
const mistura = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t));
export const FIM = 60;
/** falta de CA em 60 instantes. Nada aqui serve para calcular autonomia. */
export function falta(t) {
  if (t < 10) return { fase: 'normal', ca: true, tensao: FLUTUACAO, carga: 1, banco: 0, sentido: 'flutua' };
  if (t < 38) { const k = (t - 10) / 28; return { fase: 'descarga', ca: false, tensao: mistura(126, 114, k), carga: 1 - 0.6 * k, banco: -CARGA, sentido: 'descarga' }; }
  if (t < 54) { const k = (t - 38) / 16; return { fase: 'recarga', ca: true, tensao: mistura(122, FLUTUACAO, k * 1.6), carga: 0.4 + 0.58 * k, banco: mistura(30, 3, k), sentido: 'carga' }; }
  return { fase: 'volta', ca: true, tensao: FLUTUACAO, carga: mistura(0.98, 1, (t - 54) / 6), banco: 0, sentido: 'flutua' };
}
/** fuga de 0 (nenhuma) a 1 (polo encostado na terra): tensão de cada polo para a terra */
export function terra(polo, grau, total = FLUTUACAO) {
  const menor = (total / 2) * (1 - grau), maior = total - menor, pos = polo === 'neg' ? maior : menor;
  return { pos, neg: total - pos, lampadas: { pos: (0.9 * pos) / total, neg: (0.9 * (total - pos)) / total } };
}
/** um elemento fraco com o retificador segurando o total: os outros sobem um pouco */
export const fraco = (v) => ({ total: FLUTUACAO, outros: (FLUTUACAO - v) / (N - 1) });
