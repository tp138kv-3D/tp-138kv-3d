// TP 138 kV: áreas e modelo.
import { criarCasca } from './casca.js';
import { MODELO_TP } from './ui/modelo-tp.js';
import inicio from './ui/inicio.js';
import pecas from './ui/pecas.js';
import funciona from './ui/funciona.js';
import subestacao from './ui/subestacao.js';
import manutencao from './ui/manutencao.js';
import placa from './ui/placa.js';
import quiz from './ui/quiz.js';
import consulta from './ui/consulta.js';

export const criar = () => criarCasca({ base: '', modelo: MODELO_TP, areas: [['inicio', 'Início', inicio], ['pecas', 'Peças', pecas], ['funciona', 'Como funciona', funciona], ['subestacao', 'Na subestação', subestacao], ['manutencao', 'Manutenção', manutencao], ['placa', 'Placa', placa], ['quiz', 'Quiz', quiz], ['consulta', 'Consulta', consulta]] });
