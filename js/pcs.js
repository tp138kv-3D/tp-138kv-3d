// PCS em skid (QGBT, transformador de 7 MVA e painel de média tensão): áreas e modelo.
import { criarCasca } from './casca.js';
import { MODELO_PCS, INTERNAS, abrirPara } from './ui/pcs/modelo.js';
import inicio from './ui/pcs/inicio.js';
import funciona from './ui/pcs/funciona.js';
import qgbt from './ui/pcs/qgbt.js';
import media from './ui/pcs/media.js';
import { criarPecas } from './ui/pecas.js';
import { criarManutencao } from './ui/manutencao.js';
import { criarPlaca } from './ui/placa.js';
import { criarQuiz } from './ui/quiz.js';
import { criarConsulta } from './ui/consulta.js';
import { PECAS } from './dados/pcs/pecas.js';
import { PROCEDIMENTOS, TORQUES } from './dados/pcs/procedimentos.js';
import { PLACA } from './dados/pcs/placa.js';
import { QUIZ } from './dados/pcs/quiz.js';
import * as C from './dados/pcs/conceitos.js';

const pecas = criarPecas({ PECAS, caixaPeca: 'disj-bt', extra: abrirPara, guia: 'Toque numa peça, aqui ou no modelo. Os números são deste modelo, não do documento.' });
const manutencao = criarManutencao({ PROCEDIMENTOS, TORQUES, nome: 'PCS', chave: 'pcs-manutencao',
  cenaPreparo: () => ({}),
  cenaPasso: (x) => ({ foco: x.foco, ...abrirPara(x.foco), ...(x.cena || {}) }) });
const placa = criarPlaca({ PLACA, larg: (q) => q.larg || 4, pecaDe: (q) => q.peca, legenda: 'Ficha didática, montada com o documento e as fotos. Não é cópia de nenhuma placa. Para trabalhar, leia a placa do próprio equipamento.' });
const quiz = criarQuiz({ QUIZ, INTERNAS, caixaPeca: 'disj-bt', chave: 'pcs-quiz' });
const consulta = criarConsulta({ ...C, vista: 'externa', notaFontes: 'O procedimento foi lido por inteiro. Os demais são links para consulta. Cada um diz se a página foi lida.' });

export const criar = () => criarCasca({ base: 'pcs/', modelo: MODELO_PCS, areas: [['inicio', 'Início', inicio], ['pecas', 'Peças', pecas], ['funciona', 'Como funciona', funciona], ['qgbt', 'QGBT', qgbt], ['media', 'Média tensão', media], ['manutencao', 'Manutenção', manutencao], ['placa', 'Placa', placa], ['quiz', 'Quiz', quiz], ['consulta', 'Consulta', consulta]] });
