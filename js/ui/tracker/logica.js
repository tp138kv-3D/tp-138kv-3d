// Contas do tracker. Sol simplificado: nasce às 6 h no leste, passa a pino às 12 h e se põe às 18 h no oeste.
// Ângulos em graus: negativo = leste, positivo = oeste, como nas telas do documento (folha 48).
export const LIMITE = 55, ENTRE_EIXOS = 6, LARGURA = 1.956; // m, valores da tela de exemplo (folha 47)
const R = Math.PI / 180, cos = (g) => Math.cos(g * R);
/** ângulo do sol medido a partir da vertical */
export const sol = (hora) => (hora - 12) * 15;
/** ângulo do tracker: aponta para o sol, respeita o limite e, se pedido, recua para não fazer sombra */
export function anguloTracker(hora, recuo = true) {
  const z = sol(hora); let t = z;
  const k = (ENTRE_EIXOS / LARGURA) * cos(z);
  if (recuo && k < 1) t = z - Math.sign(z) * (Math.acos(Math.max(0, k)) / R);
  return Math.max(-LIMITE, Math.min(LIMITE, t)) + 0;
}
/** parte da fileira de trás coberta pela sombra da fileira da frente, de 0 a 1 */
export function sombra(hora, ang) {
  const z = sol(hora), larg = LARGURA * cos(z - ang); if (Math.abs(z) >= 89.9) return Math.abs(ang) < 1 ? 0 : 1;
  return larg <= 0 ? 0 : Math.max(0, 1 - (ENTRE_EIXOS * cos(z)) / larg);
}
/** luz direta que bate de frente no módulo, em relação ao máximo */
export const frente = (hora, ang) => Math.max(0, cos(sol(hora) - ang));
export const lado = (g) => (Math.abs(g) < 0.5 ? 'horizontal' : g < 0 ? 'leste' : 'oeste');
export const relogio = (h) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`; };
