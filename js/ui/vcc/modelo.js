// Quadro padrão do serviço auxiliar CC e como ele é aplicado à cena 3D.
import { criarCenaVcc, INTERNAS } from '../../cena/vcc/index.js';

export { INTERNAS };
const RETIFICADOR = new Set(['disj-retificador', 'dps', 'ventiladores']);
/** quadro que deixa a peça à vista: abre a porta certa */
export const abrirPara = (id) => (id === 'disjuntores' ? { caixa: true } : RETIFICADOR.has(id) ? { vista: 'corte', retificador: true } : id === 'placas-chumbo' ? { vista: 'corte' } : INTERNAS.has(id) ? { vista: 'corte', caixa: true, interior: true } : {});
const set = { vista: 'definirVista', caixa: 'definirCaixaAberta', interior: 'definirInterior', retificador: 'definirRetificador', elemento: 'definirElemento', pontas: 'definirPontas', visor: 'definirVisor', disj: 'definirDisjuntores', lampadas: 'definirLampadas', tensao: 'definirTensao', corrente: 'definirCorrente', ligado: 'definirLigado', alarme: 'definirAlarme', ca: 'definirCa', sentido: 'definirSentido', ponto: 'definirPonto', torque: 'definirTorque', termo: 'definirTermovisor', quente: 'definirPontoQuente', defeito: 'definirDefeito', alerta: 'definirAlerta', camadas: 'definirCamadaFluxo', fluxo: 'definirFluxo', rotulos: 'definirRotulos', rotacao: 'definirRotacao', sel: 'selecionar', explosao: 'definirExplosao', foco: 'focar' };
const DEFEITOS = { azinhavre: 'Azinhavre simulado', vazamento: 'Vazamento simulado', trinca: 'Trinca simulada', estufado: 'Vaso estufado, simulado', ferrugem: 'Ferrugem simulada', oxidacao: 'Oxidação simulada', emenda: 'Emenda simulada', poeira: 'Poeira simulada', canaleta: 'Canaleta solta, simulada', parafuso: 'Parafuso solto, simulado' };
export const MODELO_VCC = {
  criarCena: criarCenaVcc, set,
  padrao: { modo: 'peca', vista: 'externa', sel: undefined, foco: null, explosao: 0, caixa: false, interior: false, retificador: false, elemento: null, pontas: null, visor: null, disj: {}, lampadas: { pos: 0.45, neg: 0.45 }, tensao: 136, corrente: 15, ligado: true, alarme: false, ca: true, fluxo: false, camadas: { ca: true, retificador: true, bateria: true, cargas: true, terra: true }, sentido: 'flutua', ponto: null, torque: null, defeito: null, alerta: null, termo: false, quente: null, rotulos: false, rotacao: false },
  caixa: { peca: 'painel', nome: 'painel' },
  selo: (q) => (q.termo ? 'Termovisor simulado, sem valor de medida' : q.ponto ? 'Fuga à terra simulada' : q.defeito ? DEFEITOS[q.defeito] : q.pontas ? 'Multímetro didático' : q.modo === 'funcionamento' ? 'Pulsos e valores ilustrativos' : ''),
  aplicar(c, E) { for (const k in set) c[set[k]](k === 'sel' && E.sel === undefined ? E.foco : E[k]); },
};
