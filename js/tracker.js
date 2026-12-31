// Tracker solar: áreas e modelo.
import { criarCasca } from './casca.js';
import { MODELO_TRACKER, INTERNAS } from './ui/tracker/modelo.js';
import inicio from './ui/tracker/inicio.js';
import funciona from './ui/tracker/funciona.js';
import juntas from './ui/tracker/juntas.js';
import tcu from './ui/tracker/tcu.js';
import { criarPecas } from './ui/pecas.js';
import { criarManutencao } from './ui/manutencao.js';
import { criarQuiz } from './ui/quiz.js';
import { criarConsulta } from './ui/consulta.js';
import { PECAS } from './dados/tracker/pecas.js';
import { PROCEDIMENTOS, TORQUES } from './dados/tracker/procedimentos.js';
import { QUIZ } from './dados/tracker/quiz.js';
import * as C from './dados/tracker/conceitos.js';

const QUADROS = new Set(['ncu', 'smartlogger']);
const pecas = criarPecas({ PECAS, caixaPeca: 'ncu', guia: 'Toque numa peça, aqui ou no modelo. Os números são deste modelo, não do documento.' });
const manutencao = criarManutencao({ PROCEDIMENTOS, TORQUES, nome: 'tracker', chave: 'tracker-manutencao',
  cenaPreparo: () => ({}),
  cenaPasso: (x) => { const c = x.cena || {}; return { foco: c.junta ? null : x.foco, sel: c.junta ? x.foco : undefined, vista: INTERNAS.has(x.foco) ? 'corte' : 'externa', caixa: QUADROS.has(x.foco), ...c }; } });
const quiz = criarQuiz({ QUIZ, INTERNAS, caixaPeca: 'ncu', chave: 'tracker-quiz' });
const consulta = criarConsulta({ ...C, notaFontes: 'O procedimento foi lido por inteiro. Os demais são links para consulta. Cada um diz se a página foi lida.' });

export const criar = () => criarCasca({ base: 'tracker/', modelo: MODELO_TRACKER, areas: [['inicio', 'Início', inicio], ['pecas', 'Peças', pecas], ['funciona', 'Como funciona', funciona], ['juntas', 'Juntas', juntas], ['tcu', 'TCU', tcu], ['manutencao', 'Manutenção', manutencao], ['quiz', 'Quiz', quiz], ['consulta', 'Consulta', consulta]] });
