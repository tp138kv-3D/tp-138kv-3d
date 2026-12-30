// Contas e regras, sem tela: podem ser testadas sozinhas.
export const RAIZ3 = Math.sqrt(3);
export const PLACA_NUM = { r1: 1200, r2: 700, exatidaoVA: 75, umax: 145, un: 138, fst: 1.2 };

/** kV entre fases na linha; va = carga ligada em cada secundário, dada na tensão nominal (66,4 V) */
export function leituras(kV, va) {
  const faseTerra = (kV * 1000) / RAIZ3, x23 = faseTerra / PLACA_NUM.r1, x13 = faseTerra / PLACA_NUM.r2, nominal = 138000 / RAIZ3 / PLACA_NUM.r1;
  const corrente = (va / nominal) * (x23 / nominal); // impedância fixa: a corrente acompanha a tensão
  const potencia = corrente * x23;
  return { faseTerra, x23, x13, corrente, potencia, primarioMA: faseTerra ? ((2 * potencia) / faseTerra) * 1000 : 0 };
}

/** estado dos três trechos do vão: 'viva' | 'morta' | 'terra' | 'falta' */
export function trechos(m) {
  const t0 = m.cRemota && !m.t891, t1 = t0 && m.s891, t2 = t1 && m.d52;
  const e = (v, a) => (v ? 'viva' : a ? 'terra' : 'morta');
  const f = m.cRemota && m.t891, g = (x, liga) => (f && liga ? 'falta' : x); // falta: a linha alimenta um curto para a terra
  return { linha: g(e(t0, m.t891), true), meio: g(e(t1, m.t891 && m.s891), m.s891), usina: g(e(t2, m.t891 && m.s891 && m.d52), m.s891 && m.d52), conflito: f };
}

/** avisos do estado atual e da última chave manobrada (antes = estado anterior) */
export function avisos(m, ultima, antes) {
  const a = [];
  if (m.cRemota && m.t891) a.push({ tipo: 'perigo', titulo: 'Conflito: seccionadora remota e 89-1T fechadas', texto: 'A linha está ligada direto à terra. No campo seria um curto-circuito grave, com arco elétrico e risco de morte.' });
  if (ultima === 's891' && antes.d52) a.push({ tipo: 'perigo', titulo: '89-1 manobrada com o 52-1 fechado', texto: 'Seccionadora não interrompe corrente: formaria um arco. Abra primeiro o disjuntor 52-1.' });
  if (ultima === 'cRemota' && antes.d52 && antes.s891) a.push({ tipo: 'perigo', titulo: 'Remota manobrada com o circuito fechado', texto: 'A seccionadora remota também não abre com carga. Abra antes o 52-1, para não manobrar com carga.' });
  if (m.t891 && m.s891) a.push({ tipo: 'atencao', titulo: '89-1T fechada com a 89-1 fechada', texto: 'O aterramento passa para o outro lado da chave. Abra a 89-1 antes de aterrar.' });
  if (!m.cRemota && !m.t891 && m.s891 && m.d52) a.push({ tipo: 'atencao', titulo: 'Falta separar o lado da usina', texto: 'A seccionadora remota está aberta, mas o TP continua ligado ao transformador da usina. Abra o 52-1 e a 89-1.' });
  if (m.cRemota && !m.t891 && !m.s891) a.push({ tipo: 'atencao', titulo: 'O TP continua energizado', texto: 'Abrir a 89-1 não desliga o TP: ele fica do lado da linha. Falta abrir a seccionadora remota.' });
  if (!m.cRemota && !m.s891 && !m.d52 && m.t891) a.push({ tipo: 'seguro', titulo: 'Chaves na posição que o procedimento pede', texto: 'Ainda faltam bloqueio, teste de ausência de tensão, aterramentos temporários e sinalização.' });
  return a;
}
export function estadoTP(m) {
  if (m.cRemota && m.t891) return { cor: 'perigo', texto: 'TP em trecho com curto para a terra' };
  if (m.cRemota) return { cor: 'perigo', texto: 'TP energizado' };
  if (m.t891) return { cor: 'seguro', texto: 'TP aterrado pela 89-1T' };
  if (m.s891 && m.d52) return { cor: 'atencao', texto: 'TP ligado só ao lado da usina' };
  return { cor: 'atencao', texto: 'TP sem alimentação, ainda não aterrado: trate como energizado' };
}
