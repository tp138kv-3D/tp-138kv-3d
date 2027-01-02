// Serviço auxiliar CC (banco de baterias, painel e retificador): áreas e modelo.
import { criarCasca } from './casca.js';
import { MODELO_VCC, INTERNAS, abrirPara } from './ui/vcc/modelo.js';
import inicio from './ui/vcc/inicio.js';
import funciona from './ui/vcc/funciona.js';
import baterias from './ui/vcc/baterias.js';
import painel from './ui/vcc/painel.js';
import torques from './ui/vcc/torques.js';
import { criarPecas } from './ui/pecas.js';
import { criarManutencao } from './ui/manutencao.js';
import { criarPlaca } from './ui/placa.js';
import { criarQuiz } from './ui/quiz.js';
import { criarConsulta } from './ui/consulta.js';
import { PECAS } from './dados/vcc/pecas.js';
import { PROCEDIMENTOS, TORQUES } from './dados/vcc/procedimentos.js';
import { PLACA } from './dados/vcc/placa.js';
import { QUIZ } from './dados/vcc/quiz.js';
import * as C from './dados/vcc/conceitos.js';

const pecas = criarPecas({ PECAS, caixaPeca: 'disjuntores', extra: abrirPara, guia: 'Toque numa peça, aqui ou no modelo. Os números são deste modelo, não do documento.' });
const manutencao = criarManutencao({ PROCEDIMENTOS, TORQUES, nome: 'sistema', chave: 'vcc-manutencao', extra: torques,
  cenaPreparo: () => ({}),
  cenaPasso: (x) => ({ foco: x.foco, ...abrirPara(x.foco), ...(x.cena || {}) }) });
const placa = criarPlaca({ PLACA, larg: (q) => q.larg || 4, pecaDe: (q) => q.peca, legenda: 'Réplica didática da placa do banco e da etiqueta do elemento. Para trabalhar, leia a placa do próprio equipamento.' });
const quiz = criarQuiz({ QUIZ, INTERNAS, caixaPeca: 'disjuntores', chave: 'vcc-quiz' });
const consulta = criarConsulta({ ...C, vista: 'externa', notaFontes: 'O procedimento foi lido por inteiro. Os demais são links para consulta. Cada um diz se a página foi lida.' });

export const criar = () => criarCasca({ base: 'vcc/', modelo: MODELO_VCC, areas: [['inicio', 'Início', inicio], ['pecas', 'Peças', pecas], ['funciona', 'Como funciona', funciona], ['baterias', 'Baterias', baterias], ['painel', 'Painel', painel], ['manutencao', 'Manutenção', manutencao], ['placa', 'Placa', placa], ['quiz', 'Quiz', quiz], ['consulta', 'Consulta', consulta]] });
