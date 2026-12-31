// Contas do transformador, sem tela.
export const NOMINAL = { at: 138000, bt: 34500, degrau: 1725, taps: 17, central: 9 };
export const ESTAGIOS = [{ v: 0, nome: 'Parados', sigla: 'ONAN', mva: 70 }, { v: 1, nome: 'Um grupo', sigla: 'ONAF 1', mva: 90 }, { v: 3, nome: 'Dois grupos', sigla: 'ONAF 2', mva: 110 }];
export const tensaoTap = (pos) => NOMINAL.at + (NOMINAL.central - pos) * NOMINAL.degrau;
/** correntes de linha, em ampères; mva = potência que passa */
export function correntes(mva, pos) { const s = mva * 1e6, r = Math.sqrt(3); return { bt: s / (r * NOMINAL.bt), at: s / (r * tensaoTap(pos)), relacao: tensaoTap(pos) / NOMINAL.bt }; }
export const capacidade = (vent) => ESTAGIOS.find((e) => e.v === vent || (vent === 2 && e.v === 1));
