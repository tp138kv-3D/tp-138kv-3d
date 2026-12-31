// Transformador 110 MVA: áreas e modelo.
import { criarCasca } from './casca.js';
import { MODELO_TRAFO, INTERNAS } from './ui/trafo/modelo.js';
import inicio from './ui/trafo/inicio.js';
import funciona from './ui/trafo/funciona.js';
import protecoes from './ui/trafo/protecoes.js';
import torques from './ui/trafo/torques.js';
import { telaTaps, telaTCs } from './ui/trafo/tabelas.js';
import { criarPecas } from './ui/pecas.js';
import { criarManutencao } from './ui/manutencao.js';
import { criarPlaca } from './ui/placa.js';
import { criarQuiz } from './ui/quiz.js';
import { criarConsulta } from './ui/consulta.js';
import { PECAS } from './dados/trafo/pecas.js';
import { PROCEDIMENTOS, TORQUES } from './dados/trafo/procedimentos.js';
import { PLACA } from './dados/trafo/placa.js';
import { QUIZ } from './dados/trafo/quiz.js';
import * as C from './dados/trafo/conceitos.js';

const pecas = criarPecas({ PECAS, caixaPeca: 'painel', guia: 'Toque numa peça, aqui ou no modelo. Os números são deste modelo, não do documento.' });
const manutencao = criarManutencao({ PROCEDIMENTOS, TORQUES, nome: 'transformador', chave: 'trafo-manutencao', extra: torques,
  cenaPreparo: () => ({}),
  cenaPasso: (x) => { const c = x.cena || {}; return { foco: x.foco, vista: INTERNAS.has(x.foco) ? 'corte' : 'externa', caixa: x.foco === 'painel', ...c }; } });
const placa = criarPlaca({ PLACA, larg: (q) => q.larg || 4, pecaDe: (q) => q.peca, legenda: 'Réplica didática da placa, folha 15. Para trabalhar, leia a placa do próprio equipamento.',
  tabelas: [['taps', 'Posições do comutador', telaTaps], ['tcs', 'TCs', telaTCs]] });
const quiz = criarQuiz({ QUIZ, INTERNAS, caixaPeca: 'painel', chave: 'trafo-quiz' });
const consulta = criarConsulta({ ...C, notaFontes: 'O procedimento foi lido por inteiro. Os demais são links para consulta. Cada um diz se a página foi lida.' });

export const criar = () => criarCasca({ base: 'trafo/', modelo: MODELO_TRAFO, areas: [['inicio', 'Início', inicio], ['pecas', 'Peças', pecas], ['funciona', 'Como funciona', funciona], ['protecoes', 'Proteções', protecoes], ['manutencao', 'Manutenção', manutencao], ['placa', 'Placa', placa], ['quiz', 'Quiz', quiz], ['consulta', 'Consulta', consulta]] });
