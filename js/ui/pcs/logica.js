// Contas das simulações da PCS. Curvas ilustrativas: servem para entender a ordem das coisas.
export const MVA = 7, INICIO = 5, FIM_H = 20, lim = (v, a, b) => Math.min(b, Math.max(a, v));
const sol = (h) => (h <= 6 || h >= 18 ? 0 : Math.sin(((h - 6) / 12) * Math.PI) ** 1.2), ar = (h) => 28 + 7 * Math.sin(((h - 9) / 12) * Math.PI);
// óleo atrasado em relação à carga: o transformador demora para esquentar e para esfriar
const PASSO = 0.05, CURVA = (() => { const l = []; let o = 32; for (let h = INICIO - 3; h <= FIM_H + 1e-6; h += PASSO) { const p = sol(h) * 0.94, alvo = ar(h) + 5 + 42 * p * p; o += (alvo - o) * (PASSO / 2.2); if (h >= INICIO - 1e-6) l.push(o); } return l; })();
/** h = hora do dia, lados = { Q1, Q2 } fechados */
export function dia(h) {
  const p = sol(h) * 0.94, oleo = CURVA[lim(Math.round((h - INICIO) / PASSO), 0, CURVA.length - 1)], enrol = oleo + 16 * p * p;
  return { h, p, mva: p * MVA, oleo, enrol, nivel: lim(0.34 + (oleo - 32) * 0.008, 0, 1), mano: lim((oleo - 45) * 0.012, -1, 1), fase: h < 6 ? 'antes' : h < 10 ? 'manha' : h < 14 ? 'pico' : h < 18 ? 'tarde' : 'noite' };
}
export const hora = (h) => { const m = Math.round(h * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

// ---------- defeitos: quem desliga e quanto sobra ----------
export const DEFEITOS = {
  entrada: { nome: 'Curto em um cabo', onde: 'na entrada 1Q7', quem: 'Os fusíveis da 1Q7', resta: 39, tipo: 'atencao', titulo: 'Só uma entrada sai', texto: 'O fusível abre antes do Q1. As outras 39 entradas continuam. É assim que deve ser: desliga quem está mais perto do defeito.', cena: { queimada: '1Q7', entrada: '1Q7', caixa: true, potencia: 0.68 } },
  barra: { nome: 'Curto na barra 2', onde: 'no barramento do lado 2', quem: 'O disjuntor Q2', resta: 20, tipo: 'perigo', titulo: 'Metade da PCS sai', texto: 'O Q2 corta o caminho para o transformador. Os inversores do lado 2 também precisam parar, pois podem alimentar o defeito. O lado 1 pode seguir, se o defeito não o atingiu.', cena: { foco: 'disj-bt', caixa: true, disj: { Q2: 'aberto' }, alerta: 'barramentos', potencia: 0.35 } },
  trafo: { nome: 'Curto no trafo', onde: 'dentro do transformador', quem: 'O MV2, por ordem do relé F2', resta: 0, tipo: 'perigo', titulo: 'A PCS inteira sai', texto: 'O relé vê a corrente muito alta (50) e abre o MV2 na hora. Q1 e Q2 também devem abrir, para os inversores não alimentarem o defeito. Não religue sem investigar.', cena: { foco: 'rele', vista: 'corte', caixa: true, disj: { Q1: 'aberto', Q2: 'aberto' }, mt: { mv2: { disj: 'aberto', sec: 'linha' } }, tensao: { mv2: false }, leds: { mv2: ['funcionamento', 'trip', '50', 'aberto'] }, rele: { mv2: ['TRIP 50', 'DISJ ABERTO'] }, alerta: 'trafo', potencia: 0 } },
  terra: { nome: 'Falta à terra na média', onde: 'no cabo entre o MV2 e o trafo', quem: 'O MV2, por ordem do relé F2', resta: 0, tipo: 'perigo', titulo: 'O N denuncia a terra', texto: 'A corrente escapa pela terra e as três fases deixam de se equilibrar. O relé marca 51N ou 50N e abre o MV2. Os inversores também precisam parar.', cena: { foco: 'rele', vista: 'corte', caixa: true, disj: { Q1: 'aberto', Q2: 'aberto' }, mt: { mv2: { disj: 'aberto', sec: 'linha' } }, tensao: { mv2: false }, leds: { mv2: ['funcionamento', 'trip', '51N', 'terra', 'aberto'] }, rele: { mv2: ['TRIP 51N', 'FALTA TERRA'] }, alerta: 'cabos-mt', potencia: 0 } },
};

// ---------- treino de manobra do MV2 (lado do transformador) ----------
export const SERVICO = { q: true, disj: true, sec: 'linha', trava: false, testado: false };
/** há tensão no cabo do MV2? pelos inversores ou pela rede */
export const comTensao = (s) => s.q || (s.disj && s.sec === 'linha');
/** devolve { s } com o novo estado ou { nao: motivo } */
export function manobrar(s, acao) {
  const vai = (m, ok) => ({ s: { ...s, testado: false, ...m }, ok }), nao = (t) => ({ nao: t });
  switch (acao) {
    case 'q': if (s.q) return vai({ q: false }, 'Q1 e Q2 abertos. Confirme também que os inversores pararam.'); return s.trava ? nao('Há bloqueio em Q1 e Q2. Só quem colocou pode tirar.') : s.sec === 'terra' ? nao('O cabo está aterrado. Ligar os inversores agora seria um curto.') : vai({ q: true }, 'Q1 e Q2 fechados.');
    case 'disj': if (s.disj) return vai({ disj: false }, 'Disjuntor do MV2 aberto.'); return s.trava ? nao('Há bloqueio no MV2. Só quem colocou pode tirar.') : s.sec !== 'linha' ? nao('Neste treino, o disjuntor só volta com a seccionadora em linha.') : vai({ disj: true }, 'Disjuntor do MV2 fechado. O transformador está energizado pela rede.');
    case 'linha': if (s.sec === 'linha') return nao('A seccionadora já está em linha.'); return s.trava ? nao('Há bloqueio. Tire antes de normalizar.') : s.sec === 'terra' ? nao('De terra não se vai direto para linha. Passe por aberta.') : s.disj ? nao('Seccionadora não se move com o disjuntor fechado.') : vai({ sec: 'linha' }, 'Seccionadora em linha.');
    case 'aberta': if (s.sec === 'aberta') return nao('A seccionadora já está aberta.'); return s.disj ? nao('Seccionadora não abre com carga. Abra primeiro o disjuntor.') : vai({ sec: 'aberta' }, 'Seccionadora aberta. O cabo está separado da rede.');
    case 'trava': if (s.trava) return s.sec === 'terra' ? nao('O cabo ainda está aterrado. Tire o aterramento antes do bloqueio.') : vai({ trava: false }, 'Bloqueio retirado.'); return s.sec !== 'aberta' || s.q || s.disj ? nao('Só se bloqueia o que já está aberto: Q1, Q2, disjuntor e seccionadora.') : vai({ trava: true }, 'Cadeado e etiqueta nos dois lados.');
    case 'teste': if (s.sec === 'terra') return nao('O cabo já está aterrado.'); return comTensao(s) ? { s, perigo: 'O detector acusou TENSÃO. Ainda há uma fonte ligada.' } : !s.trava ? nao('Bloqueie antes de testar. Sem bloqueio, alguém pode religar.') : { s: { ...s, testado: true }, ok: 'Sem tensão nas três fases. Detector conferido antes e depois.' };
    case 'terra': if (s.sec === 'terra') return nao('Já está aterrado.'); return s.sec === 'linha' ? nao('De linha não se vai direto para terra. Passe por aberta.') : s.q ? nao('Os inversores ainda podem alimentar o transformador. Aterrar agora é curto. Leia o aviso do painel.') : !s.trava ? nao('Falta bloquear os dois lados.') : !s.testado ? nao('Falta testar ausência de tensão.') : vai({ sec: 'terra' }, 'Cabo aterrado. Agora a área pode ser liberada, conforme a PT.');
    default: return nao('');
  }
}
export const cenaManobra = (s) => ({ vista: 'corte', caixa: true, foco: 'mv2', disj: { Q1: s.q ? 'fechado' : 'aberto', Q2: s.q ? 'fechado' : 'aberto' }, mt: { mv2: { disj: s.disj ? 'fechado' : 'aberto', sec: s.sec } }, tensao: { mv2: comTensao(s) }, leds: { mv2: ['funcionamento', s.disj ? 'fechado' : 'aberto'] } });
export const META = [['q', 'Q1 e Q2 abertos, inversores parados', (s) => !s.q], ['disj', 'Disjuntor do MV2 aberto', (s) => !s.disj], ['sec', 'Seccionadora fora de linha', (s) => s.sec !== 'linha'], ['trava', 'Bloqueio nos dois lados', (s) => s.trava], ['teste', 'Ausência de tensão testada', (s) => s.testado || s.sec === 'terra'], ['terra', 'Cabo aterrado', (s) => s.sec === 'terra']];
