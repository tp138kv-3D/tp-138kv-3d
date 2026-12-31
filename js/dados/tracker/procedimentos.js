// Transcrição adaptada de sete procedimentos de manutenção dos trackers, com a folha de origem.
// Os campos "texto" seguem a redação do documento, com nomes, sistemas e códigos internos trocados por termos genéricos.
// Fora da transcrição: "obs*" (ressalvas da avaliação, sempre mostradas à parte), "dica", "aviso", "situacao", "intro", "cena"
// (o que o 3D mostra) e "ligado" (true/false quando o passo difere do "energizado" do procedimento).
import { JUNTAS } from './juntas.js';

const DOCS = [
  'SS – Solicitação de serviço aprovada (em meio digital ou impresso);',
  'APR – Análise preliminar de risco preenchida;',
  'PT – Permissão de trabalho aprovada;',
  'Certificado de treinamento NR-10 e NR-35;',
  'Controle de FISPQ disponível pelo SSO;',
  'Procedimento de comunicação e investigação de acidentes;',
  'Procedimento de resposta e emergência da UFV;',
  'Check list de veículos.',
];
const REFS = ['ABNT NBR 5410; NBR 16690; NBR 16274; NR 10 – SEP', 'Manual de operação do tracker', 'Manual de manutenção do tracker', 'Procedimento de montagem do tracker'];
const CEU = 'Realizar procedimento em dias de céu limpo, sem chuvas ou descargas atmosféricas.';
const EPI = ['Capacete de segurança.', 'Botas de segurança.', 'Perneira.', 'Luvas de eletricista e segurança.', 'Óculos de segurança escuro.', 'Protetor solar.', 'Vestimenta antichama classe 2.'];
const NOTA_LUB = 'Nota 01: Este procedimento é feito para ser executado a cada 5 anos como verificação, a primeira lubrificação é feita com 10 anos. Verificar qual foi a primeira inspeção, ou verificação e confirmar acompanhamento. Lubrificar antes de 10 Anos somente quando houver necessidade. Conforme descrito no item abaixo nos procedimentos gerais.';
const OBS_POSICAO = 'O documento não diz em que ângulo fica a posição de manutenção. O 3D mostra 0 grau só como exemplo. Confirme o ângulo com o fabricante.';
const OBS_VENTO = 'O documento não dá limite de vento. Com a emergência apertada, o tracker não vai sozinho para a posição de segurança. Defina o limite na APR.';
const OBS_CONTAGEM = 'O documento usa duas regras para a porta COM: "Varia de 2 a 12" (folhas 32 e 42) e "Sempre deve ser menor que sete" (folha 38). Use uma porta de 2 a 6 e as duas ficam atendidas.';
const OBS_BATERIA = 'A frase do documento está cortada: "e que a TCU" fica sem final. O que deve ser conferido na TCU não está escrito.';
const OBS_VOLTA = 'Ao religar, a TCU pode mover o tracker sozinha. Confirme a emergência apertada antes do reset e só solte com todos fora da área. O documento não traz esse cuidado.';
const PARADO = { emergencia: true, led: 'manual', angulo: 0 };
const DESLIGADO = { ...PARADO, led: 'off' };

// ------------------------------------------------------------------ lubrificação (folhas 24 a 26)
export const LUBRIFICACAO = {
  titulo: 'Lubrificação da unidade de rotação', folha: 26,
  colunas: ['Ponto de Lubrificação', 'Tipo de Lubrificação', 'Quantidade', '1ª Lubrificação', 'Intervalo'],
  linhas: [['A', 'SINOPEC 7029D', '20ML', '10 ANOS', '5 ANOS'], ['B', 'SINOPEC HF7B (150) - 00', '80ML', '10 ANOS', '5 ANOS']],
  pontos: [
    { id: 'A', onde: 'Em cima do acionador', graxa: 'SINOPEC 7029D', quantidade: '20 mL', primeira: '10 anos', intervalo: '5 anos', folha: 26, figura: 'Figura D2 - Ponto A e Ponto B da unidade de rotação', sugestoes: ['Sinopec 7029D', 'Shell stamina RL', 'Mobilith SHC220', 'Mobilux EP2'], folhaSugestoes: 24, obs: null },
    { id: 'B', onde: 'Embaixo do acionador, na frente', graxa: 'SINOPEC HF7B (150) - 00', quantidade: '80 mL', primeira: '10 anos', intervalo: '5 anos', folha: 26, figura: 'Figura D2 - Ponto A e Ponto B da unidade de rotação', sugestoes: ['Mobil SHC Polyrex série 005', 'Kluber peg46-1200', 'Mobilux EP004'], folhaSugestoes: 25, obs: 'A graxa da tabela da folha 26 não aparece na lista de sugestões da folha 25.' },
  ],
  obs: 'Não troque A por B. São graxas diferentes, para pontos diferentes. Para o ponto B, a tabela pede uma graxa que não está nas sugestões da folha 25. Misturar graxas diferentes pode estragar as duas: descubra qual já está lá dentro e confirme a compatibilidade com o fabricante.',
};

// ------------------------------------------------------------------ alarmes (folhas 47 a 49)
// limite = carga da bateria (%) em que o alarme aparece. doc = o que veio entre "significado" e "oQueFazer" no original.
export const ALARMES = [
  { id: 'time-not-set', item: '10.2', nome: 'Time Not Set', significado: 'Data e hora desconfigurados', doc: ' – ', oQueFazer: 'Configurar com o software da TCU.', folha: 47, peca: 'placa-tcu', limite: null, obs: 'O tracker calcula o sol pela data e hora. Relógio errado é ângulo errado. Na tela a hora é UTC: não digite a hora local.' },
  { id: 'inclinometer', item: '10.3', nome: 'Inclinometer', significado: 'Inclinômetro desconfigurado ou com Falha de Leitura', doc: ' – ', oQueFazer: 'Necessidade de realizar um reset manual.', folha: 47, peca: 'inclinometro', limite: null, obs: 'O reset manual está nas folhas 44 a 46. O documento não diz o que fazer se o alarme voltar depois dele.' },
  { id: 'out-of-range', item: '10.4', nome: 'Out Of Range', significado: 'Tracker ultrapassou o limite de giro de operação (+/- 55°)', doc: ' – ', oQueFazer: 'Coloque em modo manual, altere o limite de giro, mova o Tracker para o limite inferior a 55°, confirme o sentido de giro e Off Set da TCU. Os 2 campos abaixo devem estar com o Check Box assinalado. Caso esteja “OK”, altere o limite de giro novamente (+/- 55°) e coloque a TCU de volta em modo automático.', folha: 47, peca: 'inclinometro', limite: null, obs: 'Alterar o limite tira a proteção que impede o tracker de bater ou esticar cabos. A folha 34 diz que esses parâmetros não devem ser alterados (somente leitura). Só faça com autorização do fabricante, movendo devagar, com todos afastados. A tela da folha 48 mostra 54.72 e -54.72, não 55. Anote o valor original antes e volte para ele.' },
  { id: 'not-enough-batt', item: '10.5', nome: 'Not Enough Batt', significado: 'Bateria insuficiente, com carga menor que 50%', doc: ': ', oQueFazer: 'Confirme a tensão e corrente no painel e que a TCU (O tempo nublado ou chuvoso pode ser uma causa da baixa de carga).', folha: 48, peca: 'bateria', limite: 50, obs: OBS_BATERIA },
  { id: 'limited-batt', item: '10.6', nome: 'Limited Batt', significado: 'Bateria limite, com carga menor que 40%', doc: ': ', oQueFazer: 'Confirme a tensão e corrente no painel e que a TCU (O tempo nublado ou chuvoso pode ser um fator que impossibilita o carregamento da bateria) – Certifique-se da alimentação do painel dedicado e continuidade do fusível.', folha: 48, peca: 'bateria', limite: 40, obs: OBS_BATERIA },
  { id: 'low-batt', item: '10.7', nome: 'Low Batt', significado: 'Bateria limite com carga menor que 30%', doc: ': ', oQueFazer: 'Confirme a tensão e corrente no painel e que a TCU (O tempo nublado ou chuvoso pode ser um fator que impossibilita o carregamento da bateria) – Certifique-se da alimentação do painel dedicado e continuidade do fusível.', folha: 48, peca: 'bateria', limite: 30, obs: `O documento chama de "bateria limite" os dois níveis, 40% e 30%. ${OBS_BATERIA}` },
  { id: 'critical-batt', item: '10.8', nome: 'Critical Batt', significado: 'Bateria crítica com carga menor que 20%', doc: ': ', oQueFazer: 'Confirme a tensão e corrente no painel e que a TCU (O tempo nublado ou chuvoso pode ser um fator que impossibilita o carregamento da bateria) – Certifique-se da alimentação do painel dedicado e continuidade do fusível.', folha: 48, peca: 'bateria', limite: 20, obs: `Sem bateria, o tracker pode parar em qualquer ângulo. ${OBS_BATERIA}` },
  { id: 'system-monitor', item: '10.9', nome: 'System Monitor', significado: 'Normalmente indica que a placa da TCU está com superaquecimento ou danificada', doc: ': ', oQueFazer: 'Realize o reset local e avalie se há o desativamento do alarme. Caso continue ativo o alarme, não se possa eliminar ou não saia com o resfriamento da TCU após um período pode representar um dano irreversível e deve ser substituída a TCU.', folha: 48, peca: 'placa-tcu', limite: null, obs: 'O documento não diz quanto tempo esperar a TCU esfriar. A troca está no Procedimento 6.' },
  { id: 'zigbee', item: '10.10', nome: 'Zigbee', significado: 'Representa uma falha do Rádio da TCU', doc: ' – ', oQueFazer: 'Confirmar os dados indicados na tela Zigbee da TCU se há alguma desconfiguração.', folha: 48, peca: 'antena', limite: null, obs: 'O documento não mostra a tela Zigbee nem os valores certos. Compare com uma TCU vizinha que esteja funcionando.' },
  { id: 'test-build', item: '10.11', nome: 'Test Build', significado: 'Representa uma falha na fabricação do equipamento', doc: ' ', oQueFazer: '(Este alarme salta em testes de Fábrica – Não deve ocorrer em Operação de Campo)', folha: 48, peca: 'placa-tcu', limite: null, obs: 'O documento não diz o que fazer se este alarme aparecer em campo. Registre e avise o fabricante.' },
  { id: 'comm-lost', item: '10.12', nome: 'Comm Lost', significado: 'Falha de Comunicação – Tracker está sem comunicação em período superior a 240 min', doc: ': ', oQueFazer: 'Certifique-se de que a antena esteja íntegra e que não haja bloqueio externo e ou interferências na comunicação. Confira se a ABA Zigbee que o campo “Association Indication esteja associado a “0” e que o Pan ID esteja preenchido com o mesmo parâmetro das TCUs vinculadas ao mesmo Gateway.', folha: 48, folhas: '48 e 49', peca: 'antena', limite: null, obs: 'Depois de 240 min sem comunicação, o tracker vai para a posição de segurança, 0° (folha 40). Ele se move sozinho.' },
  { id: 'low-temp', item: '10.1', nome: 'Low Temp', significado: 'Aparece na lista de alarmes da tela, mas o documento não explica.', doc: null, oQueFazer: 'O documento não diz o que fazer. Consulte o fabricante.', semExplicacao: true, folha: 47, peca: 'bateria', limite: null, obs: 'O nome quer dizer temperatura baixa. A tela de parâmetros da folha 35 mostra "Low Temp Alarm" em 263 e "No Low Temp Alarm" em 264, na unidade °K, o que dá cerca de -10 °C. O documento não diz qual temperatura é medida.' },
];
const cenaAlarme = (a) => ({ alarme: true, ...(a.limite ? { bateria: a.limite - 5 } : {}), ...({ 'time-not-set': { vista: 'corte' }, inclinometer: { vista: 'corte' }, 'out-of-range': { angulo: 55, led: 'manual', alerta: 'inclinometro', vista: 'corte' }, 'system-monitor': { vista: 'corte' }, 'test-build': { vista: 'corte' }, zigbee: { alerta: 'antena' }, 'comm-lost': { angulo: 0, alerta: 'antena', camadas: { energia: true, comando: true, comunicacao: false, forca: true } }, 'low-temp': { vista: 'corte' } }[a.id] || { vista: 'corte' }) });
const passosAlarme = ALARMES.filter((a) => a.doc !== null && a.id !== 'out-of-range').map((a) => ({ a, p: { texto: `${a.nome}: ${a.significado}${a.doc}${a.oQueFazer}`, folha: a.folha, foco: a.peca, cena: cenaAlarme(a), obs: a.obs } }));
const alarme = (id) => { const { a, p } = passosAlarme.find((x) => x.a.id === id); return { item: a.item, titulo: a.nome, passos: [p] }; };

// ------------------------------------------------------------------ juntas do Procedimento 3 (folhas 13 a 21)
const angJunta = { j5: -10, j17: -20, j18: -20, j19: -20 };
const blocoJunta = (j) => ({ item: j.item, titulo: `Junta Parafusada ${j.num}`, passos: [{
  texto: `Junta Parafusada ${j.num}. Unidades por junta: ${j.itens.map((x) => `${x.qtd} ${x.peca}`).join('; ')}. Juntas por tracker: ${j.porTracker}. Torque: ${j.torque || (j.id === 'j17' ? 'ver aviso' : j.torqueTexto)}.${j.atencao ? ` ${j.atencao}` : ''}`,
  folha: j.folha, figura: j.figuras.map((f) => (f.folha === j.folha ? f.legenda : `${f.legenda} (folha ${f.folha})`)).join('. '), foco: j.peca,
  cena: { junta: j.id, ...DESLIGADO, angulo: angJunta[j.id] || 0 },
  torque: { valor: j.torque || 'Sem valor', onde: j.onde, extra: j.torque ? (j.atencao ? 'Leia o aviso' : null) : j.torqueTexto },
  dica: `${j.nota ? `Para que serve (folha 12): ${j.nota} ` : ''}Depois de apertar, marque o parafuso com o marcador industrial.`, obs: j.obs }] });

export const PROCEDIMENTOS = [
  // ------------------------------------------------------------------ P1
  {
    id: 'P1', codigo: 'Procedimento 1', nome: 'Inspeção sensitiva', energizado: true, situacao: 'Tracker em operação: ele se move sozinho',
    resumo: 'Olhar, ouvir, sentir cheiro e vibração, com o tracker funcionando.',
    aviso: 'Tracker em operação. Ele pode girar sozinho a qualquer momento. Mantenha mãos e cabeça longe do acionador, dos braços e da biela. Com sol, os módulos e cabos têm tensão mesmo com o inversor desligado.',
    periodicidade: 'Trimestral', pessoal: '2 técnicos', horas: '44 h', hh: '88 HH', tipo: 'MP1', folhas: '5 a 7',
    objetivo: 'Utilizar os sentidos humanos como o tato (na busca por vibrações), a audição (na busca por ruídos anormais), o olfato (na busca por odores de queimado) e a visão crítica (na busca por vazamentos, acúmulo de sujeira, danos visuais e pontos de corrosão comparados com o padrão normal).',
    condicoes: [CEU],
    epi: EPI, obsEpi: 'O objetivo manda usar o tato para sentir vibração. Só encoste na estrutura com o tracker parado, e nunca em conector, cabo ou terminal. Defina na APR.',
    materiais: ['Smartphone com o app de manutenção instalado;', 'Prancheta e caneta para anotações;', 'Chave para desabilitar o inversor;', 'Chave para realizar aberturas das portas do inversor;', 'Rádio de comunicação;', 'Equipamentos de proteção individual;', 'Toalhas industriais;', 'Sacos de lixo.'],
    obsMateriais: 'Os passos usam itens que não estão na lista: foice, enxada, pá de bico e espuma expansiva. A lista traz chaves do inversor, mas nenhum passo desta seção manda abrir ou desabilitar o inversor.',
    documentos: DOCS, referencias: ['ABNT NBR 5410; NBR 16690; NBR 14039; NR 10 – SEP'],
    resumoFolha3: ['Verificar o estado físico de conservação e funcionamento dos trackers', 'Verificar o estado das juntas', 'Verificar a presença de ruídos anormais.', 'Verificar a integridade de todas as TCUs', 'Verificar o estado geral dos rastreadores', 'Verificar se o inversor está bem fixado na estrutura.', 'Verificar a integridade física do smartlogger', 'Verificar a integridade física do quadro do smartlogger', 'Verificar se um tracker não está fazendo sombra no adjacente', 'Verificar a fixação dos cabos na estrutura.', 'Procurar visualmente por sinais de aquecimento ou defeitos.', 'Verificar a folga de cabos entre as partes móveis dos tracker', 'Verificar a fixação da estrutura no solo, fundação e danos físicos', 'Verificar o estado das soldas da estrutura', 'Checar se o sistema de rastreamento está funcionando', 'Verificar o aspecto físico dos equipamentos se estão dentro do padrão de normalidade. (disjuntores e equipamentos de proteção)', 'Verificar tag de identificação dos trackers, TCUs, quadros, NCUs', 'Verificar tag de identificação dos cabos'],
    obsResumo: 'O resumo da folha 3 pede itens que não viraram passo nas folhas 6 e 7: ruídos anormais, fixação do inversor, smartlogger e o quadro dele, sinais de aquecimento nos cabos, folga de cabos entre as partes móveis, disjuntores e proteções. Inclua na sua ronda.',
    blocos: [
      { item: '8.1', titulo: 'Inspeção visual', passos: [
        { texto: 'Fazer registro fotográfico utilizando o sistema de manutenção após a inspeção.', folha: 6, foco: null, dica: 'Está em primeiro na lista, mas é o último a fazer.' },
        { texto: 'Verificar o estado das juntas aparafusadas dos trackers;', folha: 6, foco: 'braco', cena: { defeito: 'solto' }, dica: 'Procure o traço do marcador industrial. Traço quebrado mostra que o parafuso girou. Parafuso solto simulado no 3D.' },
        { texto: 'Conferir aterramento, se não há cabos de cobre nu soltos entre a estrutura do tracker e terra;', folha: 6, foco: 'aterramento', dica: 'Cabo de terra solto: não segure com a mão nua. Avise o líder.' },
        { texto: 'Verificar a integridade de todas as TCU’s;', folha: 6, foco: 'tcu', dica: 'Olhe caixa, tampa, antena, cabos e o LED Alarm. Aceso em vermelho quer dizer alarme.' },
        { texto: 'Conferir estado de conservação das estruturas dos rastreadores;', folha: 6, foco: 'viga', cena: { vista: 'raiox', rotacao: true } },
        { texto: 'Verificar a existência de cabos desprendidos da estrutura dos trackers, se necessário realizar a fixação na estrutura;', folha: 6, foco: 'mc4', cena: { defeito: 'cabo' }, dica: 'Deixe folga para o giro completo. Cabo solto simulado no 3D.', obs: 'O documento não manda parar o tracker para fixar o cabo. Aperte a emergência antes de pôr a mão. Cabo de módulo com isolação rompida tem tensão enquanto houver sol: não toque.' },
        { texto: 'Verificar a existência de deformações na estrutura do tracker, como: Empeno; Desalinhamento;', folha: 6, foco: 'viga', cena: { defeito: 'desalinhado' }, dica: 'Olhe ao longo da viga, da ponta para o meio. Desalinhamento simulado no 3D.' },
        { texto: 'Parafusos soltos ou rompidos; Presença de indícios de oxidações; Marcas de amassados posterior à instalação. Afundamento de estaca.', folha: 6, foco: 'estacas', cena: { defeito: 'oxidacao' }, dica: 'Oxidação simulada no 3D.', obs: 'Para parafuso solto, use o torque do Procedimento 3. Parafuso rompido: troque, não reaproveite.' },
        { texto: 'Verificar estado geral do atuador;', folha: 6, foco: 'acionador', dica: 'Atuador e acionador são a mesma peça: a unidade de rotação.' },
        { texto: 'Verificar condição geral do motor redutor;', folha: 6, foco: 'motorredutor', dica: 'Procure graxa ou óleo escorrido, cabo ferido e cheiro de queimado.' },
        { texto: 'Checar se rastreamento está funcionando;', folha: 6, foco: 'modulos', cena: { modo: 'funcionamento', hora: 10, angulo: -30, sol: true }, dica: 'Compare com os vizinhos: todos devem estar quase no mesmo ângulo.' },
        { texto: 'Verificar se um tracker está fazendo sombra no outro;', folha: 6, foco: 'modulos', cena: { modo: 'funcionamento', hora: 8, angulo: -50, sol: true, campo: true }, dica: 'A sombra aparece mais no começo da manhã e no fim da tarde.' },
        { texto: 'Verificar integridade de sensores instalados nos tracker, procurar por formigueiros em pés de estaca, verificar distância da biela até o solo;', folha: 6, foco: 'biela', cena: { defeito: 'formigueiro' }, dica: 'A biela não pode tocar em terra, mato ou pedra em nenhum ângulo. Formigueiro simulado no 3D.', obs: 'O documento não diz qual é a distância mínima da biela até o solo. Peça ao fabricante.' },
        { texto: 'Se encontrado a presença de formigueiros, acionar o líder para que seja programada a intervenção por empresa especializada, conforme procedimentos internos e ambiental;', folha: 6, foco: 'estacas', cena: { defeito: 'formigueiro' } },
        { texto: 'Verificar botão de parada de emergência ativo;', folha: 7, foco: 'emergencia', obs: 'A palavra "ativo" confunde. Pode ser "funcionando" ou "apertado". Com o tracker em operação, o botão deve estar solto e pronto para uso. Confirme com a coordenação se é para testar.' },
        { texto: 'Verificar presença de ninhos de animais: Caso afirmativo, entrar em contato com a coordenação para que uma empresa especializada seja contratada para a retirada deles', folha: 7, foco: 'viga', cena: { defeito: 'ninho' }, dica: 'Ninho simulado no 3D. Olhe antes de pôr a mão: pode haver cobra, vespa ou abelha.' },
        { texto: 'Após a confirmação do correto funcionamento de rastreio do conjunto, atualizar a planilha de trackers e enviar ao cliente com cópia a coordenação e engenharia/PCM', folha: 7, foco: null },
      ] },
      { item: '8.2', titulo: 'Fixação do Tracker', passos: [
        { texto: 'Verificar a fixação da estrutura ao solo;', folha: 7, foco: 'estacas', dica: 'Estaca não pode balançar nem estar inclinada.' },
        { texto: 'Verificar o estado das soldas presentes na estrutura;', folha: 7, foco: 'braco', dica: 'Trinca em solda aparece como linha fina, muitas vezes com ferrugem.' },
        { texto: 'Verificar o estado das fundações das estacas;', folha: 7, foco: 'estacas', cena: { defeito: 'erosao' }, dica: 'Erosão simulada no 3D.' },
        { texto: 'Verificar danos físicos na estrutura.', folha: 7, foco: 'viga', cena: { vista: 'raiox', rotacao: true } },
      ] },
      { item: '8.3', titulo: 'Conservação e limpeza', passos: [
        { texto: 'Inspecionar a vedação de tubulações, caso seja necessário reaplicar espuma expansiva;', folha: 7, foco: 'inversor' },
        { texto: 'Verificar a presença de erosão de solo em torno do inversor e realizar a tapagem com a pá de bico;', folha: 7, foco: 'inversor', cena: { defeito: 'erosao' }, dica: 'Pode haver cabo enterrado perto do inversor. Só reponha terra. Não cave.' },
        { texto: 'Verificar a presença de cupinzeiros, formigueiros, vespeiros e colmeias. Se encontrado comunicar o líder da usina para acionar empresa especializada no controle de pragas;', folha: 7, foco: 'estacas', cena: { defeito: 'formigueiro' } },
        { texto: 'Verificar a vegetação em torno do tracker;', folha: 7, foco: 'modulos', cena: { defeito: 'vegetacao' }, dica: 'Mato alto faz sombra, prende a biela e atrapalha o rádio da TCU.' },
        { texto: 'Realizar a retirada do mato em torno do tracker, se necessário utilize a foice e ou a enxada;', folha: 7, foco: 'estacas', cena: { defeito: 'vegetacao' }, obs: 'O documento não manda parar o tracker. Foice perto de cabo energizado e de peça móvel é risco grave. Pare o tracker e veja onde passam os cabos antes de cortar.' },
        { texto: 'Tomar o devido cuidado ao utilizar as ferramentas;', folha: 7, foco: null },
        { texto: 'Verificar as instalações, limpeza e organização da área, realizar a coleta e colocar no saco de lixo e faça a correta destinação de resíduos.', folha: 7, foco: null },
      ] },
      { item: '8.4', titulo: 'Conectores e cabos elétricos', passos: [
        { texto: 'Conferir as conexões e a integridade dos terminais conectores;', folha: 7, foco: 'mc4', dica: 'Só olhe. Procure conector derretido, trincado ou meio aberto.', obs: 'Nunca abra um conector MC4 com corrente passando: forma arco elétrico. O documento não traz esse aviso.' },
        { texto: 'Verificar a correta vedação com espuma expansiva para as tubulações, conduletes, eletrodutos e conexões expostas.', folha: 7, foco: 'inversor' },
      ] },
      { item: '8.5', titulo: "TAG's dos cabos e equipamentos", passos: [
        { texto: 'Comparar as TAGs com os documentos de referência;', folha: 7, foco: 'tcu', cena: { rotulos: true } },
        { texto: 'Caso não estejam conforme, solicitar a instalação/reposição das etiquetas de identificação.', folha: 7, foco: 'mc4', cena: { rotulos: true } },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P2
  {
    id: 'P2', codigo: 'Procedimento 2', nome: 'Inspeção termográfica', energizado: true, situacao: 'Quadros energizados: só à distância',
    resumo: 'Procurar pontos quentes nos quadros do smartlogger e da NCU.',
    aviso: 'Quadros energizados e abertos. Termografia se faz à distância, sem encostar em nada.',
    periodicidade: 'Semestral', pessoal: '2 técnicos', horas: 'Xh', hh: 'Xh', tipo: 'MP1', folhas: '8 e 9',
    obsHoras: 'O documento deixou as horas em branco, com a marca "Xh". Defina o tempo com a coordenação antes de programar.',
    objetivo: 'Detectar problemas precoces que causam o aumento da temperatura nos equipamentos da Estação Meteorológica.',
    condicoes: [CEU],
    obsCondicoes: 'O objetivo, o título da seção e dois documentos de referência falam em estação ou torre meteorológica. Parece sobra de outro procedimento: os itens da folha 9 são os quadros do smartlogger e da NCU, do sistema de trackers, como diz o resumo da folha 3. O documento também não pede carga mínima. Faça com sol forte e o sistema trabalhando: sem corrente, o defeito não aquece.',
    epi: ['Capacete de segurança.', 'Botas de segurança.', 'Perneira.', 'Luvas de eletricista e segurança.', 'Óculos de segurança escuro.', 'Óculos de segurança claro.', 'Protetor solar.', 'Protetor auricular', 'Vestimenta antichama classe 2.', 'Cinto de segurança'],
    materiais: ['Rádio de comunicação;', 'Smartphone ou tablet com o app de manutenção instalado', 'Câmera fotográfica digital;', 'Caixa de ferramentas com isolação apropriada.', 'Termo visor;', 'Bateria para termo visor;', 'Termo-higrômetro portátil', 'Sacos de lixo', 'Escada'],
    documentos: DOCS, referencias: ['ABNT NBR 15572; NBR 16292; NBR 15866; NBR 15763; NBR 15718; NR 10; NR 35', 'Especificações das estações meteorológicas;', 'Manual de operações da estação meteorológica;'],
    obsReferencias: 'Os dois últimos documentos são da estação meteorológica, que é outro equipamento. Use os manuais da NCU e do smartlogger.',
    resumoFolha3: ['Inspeção por termografia nas NCUs e Smartlogger'],
    blocos: [
      { item: '8.1', titulo: 'Quadro do smartlogger', intro: 'O documento só lista os componentes. Faça a imagem térmica de cada um.', passos: [
        { texto: 'Modulo P&D (02 unidades);', folha: 9, foco: 'smartlogger', cena: { termo: true, caixa: true, quente: 'smartlogger' }, dica: 'São duas unidades iguais: compare uma com a outra. As cores do 3D ensinam a leitura, não são temperaturas reais.', obs: 'O documento não dá nenhum limite de temperatura, nem para este quadro nem para o da NCU. Compare peças iguais, o histórico e o manual de cada componente. Também não manda registrar carga, temperatura ambiente e emissividade: anote.' },
        { texto: 'DPS (02 unidades)', folha: 9, foco: 'smartlogger', cena: { termo: true, caixa: true, quente: 'smartlogger' }, dica: 'DPS é o protetor contra surto. Em geral ele trabalha frio. Se estiver morno, desconfie.' },
        { texto: 'CLP (CCO Smartlogger)', folha: 9, foco: 'smartlogger', cena: { termo: true, caixa: true, quente: 'smartlogger' } },
        { texto: 'Terminais conectores.', folha: 9, foco: 'smartlogger', cena: { termo: true, caixa: true, quente: 'smartlogger' }, dica: 'Terminal mais quente que os vizinhos costuma ser aperto ruim.', obs: 'Não reaperte com o quadro ligado. Registre e programe com desligamento.' },
      ] },
      { item: '8.2', titulo: 'Quadro da NCU', intro: 'O documento só lista os componentes. Faça a imagem térmica de cada um.', passos: [
        { texto: 'Módulo de controle;', folha: 9, foco: 'ncu', cena: { termo: true, caixa: true, quente: 'ncu' } },
        { texto: 'Conversor;', folha: 9, foco: 'ncu', cena: { termo: true, caixa: true, quente: 'ncu' } },
        { texto: 'Baterias; (2 unidades)', folha: 9, foco: 'ncu', cena: { termo: true, caixa: true, quente: 'ncu' }, dica: 'Compare uma com a outra. Bateria quente ou estufada: não toque e avise o líder.' },
        { texto: 'Switch (-40°~a 85° C)', folha: 9, foco: 'ncu', cena: { termo: true, caixa: true, quente: 'ncu' }, obs: 'A faixa de -40 a 85 °C parece ser a temperatura de trabalho do switch, não um limite de termografia. Não espere chegar a 85 °C para agir.' },
        { texto: 'Terminais', folha: 9, foco: 'ncu', cena: { termo: true, caixa: true, quente: 'ncu' } },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P3
  {
    id: 'P3', codigo: 'Procedimento 3', nome: 'Preventiva mecânica: torque', energizado: false, situacao: 'Tracker parado, com a emergência apertada',
    resumo: 'Conferir as juntas parafusadas e o aperto dos módulos.',
    aviso: 'Pare o tracker antes da primeira junta: posição de manutenção, emergência apertada e alimentação bloqueada. O documento só diz isso no item 10.1, no fim. Os módulos continuam com tensão enquanto houver sol.',
    periodicidade: 'Anual', pessoal: '2 técnicos', horas: '220 h', hh: '440 HH', tipo: 'MP1', folhas: '10 a 21',
    objetivo: 'Realizar o torque e reaperto dos trackers.',
    condicoes: [CEU],
    obsCondicoes: `As condições não citam parada, bloqueio nem teste. ${OBS_VENTO}`,
    epi: EPI, obsEpi: 'A lista não traz proteção para queda nem para prensagem de mãos. Se precisar de escada, defina na APR.',
    materiais: ['Rádio de comunicação;', 'Caixa de ferramentas;', 'Torquímetro de Estalo 80-400 N.m com Encaixe Quadrado 3/4 Pol.', 'Jogo de soquete para Torquímetro de 6 a 20mm.', 'Torquímetro chave de boca ajustável.'],
    obsMateriais: 'O torquímetro de estalo não cobre a junta #2 (420 Nm), nem #9 e #20 (21 Nm), #10 (7 Nm), #15 (50 Nm) e os módulos (8 ou 10 Nm). O jogo de soquetes vai até 20 mm, mas em geral M16 pede 24 mm e M20 pede 30 mm. Faltam também marcador industrial, parafusos novos, cadeado de bloqueio e soprador de ar.',
    documentos: DOCS, referencias: REFS,
    notas: [
      { folha: 11, texto: 'Será feito 20% do total dos trackers anualmente conforme acordado, e ao término de 5 anos todo o parque terá sido executado o Torqueamento.', obs: 'A periodicidade diz "anual", mas cada tracker só é apertado uma vez a cada 5 anos. Registre quais já foram feitos.' },
      { folha: 12, texto: 'Após todo torque lacrar o parafuso com o uso de marcador industrial nos parafusos.' },
      { folha: 12, texto: 'NOTA 01: A Junta 1 é responsável por fazer a união na estaca do acionador a peça de sustentação do conjunto de acionamento.' },
      { folha: 12, texto: 'NOTA 02: A Junta 2 é responsável por fazer a união do acionador com peça de sustentação da estaca de acionamento.' },
      { folha: 12, texto: 'NOTA 03: A Junta 3 é responsável por fazer a união do braço da viga do motor com o acionador.' },
      { folha: 12, texto: 'NOTA 04: A Junta 5 é Responsável pela união do braço com a viga de torção. Nesse caso existem 2 juntas.' },
      { folha: 12, texto: 'NOTA 05: A Junta 9 é os parafusos de fixação das correias. (parafusos tipo U)', obs: 'Aqui e na nota 06, "correias" quer dizer os perfis de aço, não uma correia de borracha.' },
      { folha: 12, texto: 'NOTA 06: A Junta 20 é as fixações das correias de sustentação do painel dedicado na viga de torção.' },
      { folha: 12, texto: 'NOTA 07: A Junta 13 é uma peça de regulação na estaca.' },
      { folha: 12, texto: 'NOTA 08: A Junta 18 Faz a fixação do braço do amortecedor na estaca.' },
      { folha: 12, texto: 'NOTA 09: A Junta 19 é União da haste com a biela.', obs: 'Não há nota para as juntas #10, #12, #15, #17 e #38.' },
      { folha: 13, texto: 'NOTA 10: Em caso de dúvidas não executar o serviço, entrar em contato com equipe técnica ou com supervisor imediato.' },
      { folha: 13, texto: 'NOTA 11: Por questão de segurança, estar habilitado, capacitado e seguro para realizar todas as atividades.' },
      { folha: 13, texto: 'NOTA 12: Em caso de acidente ou imprevistos, parar imediatamente a atividade, acionar o líder da equipe e utilizar os protocolos de segurança e Procedimento de resposta emergência da UFV' },
      { folha: 13, texto: 'NOTA 13: O kit de primeiros socorros deve ficar no carro e na subestação.' },
    ],
    resumoFolha3: ['Retoque de Pintura das estruturas: Preparo da superfície corroída e repintura com tinta galvanizada (Trianual)', 'Torqueamento nas Juntas Parafusadas #1, #2, #3, #5, #9, #10, #12, #13, #15, #17, #18, #19, #20 e #38 (Anual)'],
    folhaResumo: '3 e 4',
    obsResumo: 'O retoque de pintura aparece no resumo desta seção, mas os passos estão no Procedimento 4.',
    tabelas: [
      { titulo: 'Juntas do tracker', folha: '13 a 21', colunas: ['Junta', 'Onde', 'Torque', 'Por tracker'], linhas: JUNTAS.map((j) => [j.num, j.onde, j.torque || j.torqueTexto, j.porTracker === null ? '-' : String(j.porTracker)]), obs: 'As quantidades são das tabelas. As folhas 10 e 11 dizem outros números para três juntas: #9 com 266 (tabela 276), #15 com 2 (tabela 4) e #19 com 4 (tabela 2). Conte em campo. As juntas #12, #17 e #38 não estão naquela lista.' },
    ],
    blocos: [
      { item: '9', titulo: 'Torqueamento dos trackers', intro: 'Faça antes o item 10.1: tracker em posição de manutenção, emergência apertada e alimentação bloqueada.', passos: [
        { texto: 'Verificar torque entre ômega e modulo - torque 8 N.m', folha: 13, foco: 'modulos', cena: { junta: 'jm', ...DESLIGADO }, torque: { valor: '8 N.m', onde: 'Módulo no perfil ômega', extra: 'A folha 21 diz aproximadamente 10 Nm' }, obs: JUNTAS.find((j) => j.id === 'jm').obs },
        { texto: 'JUNTAS PRÉ-TORQUEADAS ACONSELHADAS PARA APENAS UM USO. UMA VEZ QUE O TORQUE FOI APLICADO, CASO SEJA NECESSÁRIO DESTORQUEAR A JUNTA, É RECOMENDADO SUBSTITUIR OS ITENS DA JUNTA POR NOVOS.', folha: 13, foco: 'acionador', cena: { junta: 'j3', ...DESLIGADO }, dica: 'Para conferir, não solte: aplique o torquímetro no sentido de aperto até o estalo.', obs: 'O documento não diz quais juntas são pré-torqueadas. A lista de materiais não traz parafusos, porcas e arruelas de reposição.' },
      ] },
      ...JUNTAS.filter((j) => j.id !== 'jm').map(blocoJunta),
      { item: '9.15', titulo: 'Limpeza do sistema de rotação da viga de torção', passos: [
        { texto: 'Verifique o Soprador se está funcionando normalmente', folha: 21, foco: null, obs: 'O soprador de ar não está na lista de materiais da folha 12.' },
        { texto: 'Realizar a limpeza das tampas de rotação inferior e superior, por sopro com soprador de ar, eliminando a poeira.', folha: 21, foco: 'mancal', cena: { ...DESLIGADO }, dica: 'Areia no mancal gasta a peça e faz o motor sofrer. Fique de costas para o vento e com os óculos.' },
        { texto: 'Verificar limpeza e organização da área, se tiver algum resíduo, realizar a coleta e colocar no saco de lixo e descartar nas lixeiras para que seja feita a correta destinação de resíduos.', folha: 21, foco: null },
      ] },
      { item: '10.1', titulo: 'Impedindo a movimentação', intro: 'Seção 10 do documento: torque na estrutura dos módulos. Estes três passos valem também para todas as juntas da seção 9.', passos: [
        { texto: 'Coloque o rastreador em posição de manutenção;', folha: 21, foco: 'tcu', cena: { angulo: 0, led: 'manual' }, obs: OBS_POSICAO },
        { texto: 'Pressione a botoeira de emergência da Control Box;', folha: 21, foco: 'emergencia', cena: { ...PARADO }, dica: 'Control Box é a TCU. Tente mover pelo teclado para ter certeza de que parou.' },
        { texto: 'Desenergize e bloqueie o disjuntor de alimentação do tracker correspondente.', folha: 21, foco: 'mc4', cena: { ...DESLIGADO }, obs: 'Nas outras folhas, a TCU é alimentada pelo painel dedicado e por bateria própria, com fusível. Não aparece um disjuntor. Desligar só um disjuntor pode não tirar a energia do motor. Descubra com o fabricante onde bloquear. No reset (folha 44), a energia sai abrindo o MC4 do painel dedicado e tirando o fusível.' },
      ] },
      { item: '10.2', titulo: 'Torque', passos: [
        { texto: 'Utilizando o torquímetro com soquete 10 mm e chave combinada 10 mm verifique o torque, que deve ser de aproximadamente 10 Nm, dos parafusos de fixação dos módulos na estrutura.', folha: 21, foco: 'modulos', cena: { junta: 'jm', ...DESLIGADO }, torque: { valor: 'Aprox. 10 Nm', onde: 'Módulos na estrutura', extra: 'A folha 13 diz 8 N.m' }, dica: 'Não se apoie nem pise no módulo.', obs: JUNTAS.find((j) => j.id === 'jm').obs },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P4
  {
    id: 'P4', codigo: 'Procedimento 4', nome: 'Reparo na pintura', energizado: false, situacao: 'Tracker parado, com a emergência apertada',
    resumo: 'Tirar a ferrugem e repor a proteção de zinco.',
    aviso: 'Só com o tracker em posição de manutenção e a emergência apertada. O spray de zinco é inflamável em geral: longe de faísca, chama e peça quente.',
    periodicidade: 'Trianual', pessoal: '2 técnicos', horas: '528 h', hh: '1056 HH', tipo: 'MP1', folhas: '22 e 23',
    obsHoras: '"Trianual" quer dizer três vezes por ano. "Trienal" quer dizer uma vez a cada três anos. Pelo tipo de serviço, deve ser trienal. Confirme antes de programar.',
    objetivo: 'Manter a integridade da estrutura metálica dos trackers.',
    condicoes: [CEU],
    obsCondicoes: `O documento manda apertar a emergência, mas aqui não cita bloqueio da alimentação, como faz na folha 21. ${OBS_VENTO}`,
    epi: EPI, obsEpi: 'Falta proteção respiratória para pó de ferrugem, zinco e vapor de tinta. Falta também protetor auricular e proteção de face para usar lixadeira. Consulte a FISPQ do spray.',
    materiais: ['Rádio de comunicação;', 'Smartphone com o app de manutenção instalado', 'Escova de cerda metálica;', 'Lixa;', 'Escova de cerda macia;', 'Pano macio;', 'Balde com água;', 'Sabão neutro;', 'Spray de galvanização à frio com teor mínimo de 98% de zinco;', 'Sacos de lixo'],
    obsMateriais: 'A lixadeira recomendada no passo não está na lista. O documento não diz o grão da lixa.',
    documentos: DOCS, referencias: REFS,
    resumoFolha3: ['Reparo na pintura da estrutura metálica dos Trackers: Manter a integridade da estrutura metálica dos trackers.'], folhaResumo: 4,
    blocos: [
      { item: '8.1', titulo: 'Retoque da pintura das estruturas', passos: [
        { texto: 'Coloque o seguidor em posição de manutenção e pressione a emergência da control box;', folha: 23, foco: 'emergencia', cena: { ...PARADO }, dica: 'Seguidor, rastreador e tracker são a mesma coisa.', obs: OBS_POSICAO },
        { texto: 'Utilize uma escova de cerda metálica para raspar a superfície enferrujada, aplicando uma pressão firme, as marcas e arranhões gerados pela escova metálica devem ser cobertos posteriormente por pintura;', folha: 23, foco: 'estacas', cena: { ...PARADO, defeito: 'oxidacao' }, dica: 'Ferrugem simulada no 3D. Raspe só o ponto ruim: o zinco em volta ainda protege.' },
        { texto: 'Utilize uma lixa para eliminar todas as áreas enferrujadas, aplicando uma pressão firme, combinando um movimento para frente e para trás, se for uma área extensa recomenda-se a utilização de uma lixadeira para a remoção mais rápida;', folha: 23, foco: 'estacas', cena: { ...PARADO, defeito: 'oxidacao' }, obs: 'A lixadeira solta faísca e fragmentos. Proteja módulos e cabos, tire o mato seco de perto e avalie permissão de trabalho a quente.' },
        { texto: 'Para a limpeza das partículas deixadas pelas etapas anteriores utilize uma escova de cerdas macias e um pano com água, caso necessário utilize sabão neutro;', folha: 23, foco: 'estacas', cena: { ...PARADO }, dica: 'Não molhe a TCU, os quadros nem os conectores.' },
        { texto: 'Antes de iniciar o procedimento de pintura, certifique-se que a estrutura se encontra totalmente seca após a realização do passo anterior, utilize um spray de galvanização à frio com teor mínimo de zinco de 98% para a reposição da pintura, em conformidade com a Norma 3549, aplique quantas camadas se fizerem necessárias.', folha: 23, foco: 'estacas', cena: { ...PARADO }, dica: 'Proteja os módulos do respingo. Não pinte rosca, mancal nem ponto de aterramento.', obs: 'O documento cita "Norma 3549" sem dizer de qual entidade. Também não dá espessura, tempo entre camadas nem como testar a aderência. Siga a ficha do produto.' },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P5
  {
    id: 'P5', codigo: 'Procedimento 5', nome: 'Lubrificação', energizado: false, situacao: 'Tracker parado, com a emergência apertada',
    resumo: 'Verificar e lubrificar a unidade de rotação.',
    aviso: 'Pare o tracker e aperte a emergência antes de começar. O botão fica apertado até o fim do serviço.',
    periodicidade: '1ª com 10 anos e após a 1ª deverá ser quinquenal', pessoal: '2 técnicos', horas: '528 h', hh: '1056 HH', tipo: 'MP1', folhas: '23 a 26',
    objetivo: 'Manter a integridade da unidade de rotação dos trackers.',
    condicoes: [CEU], obsCondicoes: `Esta seção não cita bloqueio da alimentação, como faz a folha 21. ${OBS_VENTO}`,
    epi: EPI, obsEpi: 'A lista não traz luva para produto químico. Use luva própria para graxa, conforme a FISPQ.',
    materiais: ['Rádio de comunicação;', 'Smartphone com o app de manutenção instalado', 'Caixa de ferramentas;', 'Torquímetro de estalo encaixe 1/2 Pol. 10-100 N.m', 'Torquímetro de Estalo 80-400 N.m com Encaixe Quadrado 3/4 Pol.', 'Graxa para lubrificação A: Sugestões: Sinopec 7029D, Shell stamina RL, Mobilith SHC220, Mobilux EP2.', 'Graxa para lubrificação B: Sugestões: Mobil SHC Polyrex série 005, Kluber peg46-1200, Mobilux EP004', 'Kit para contenção de graxa ou óleo.', 'Kit de mitigação ambiental.', 'Sacos de lixo'],
    obsMateriais: 'Faltam a bomba de graxa ou seringa com medida e a estopa usada nos passos. Os dois torquímetros estão na lista, mas nenhum passo desta seção dá torque. A graxa B da tabela (folha 26) não está nas sugestões da folha 25.',
    documentos: DOCS, referencias: REFS, notas: [{ folha: 25, texto: NOTA_LUB }],
    resumoFolha3: ['Lubrificação dos Trackers: Manter a integridade da unidade de rotação dos trackers. (1ª com 10 anos e após esta, as demais deverão ser quinquenais)'], folhaResumo: 4,
    tabelas: [
      { titulo: LUBRIFICACAO.titulo, folha: 26, colunas: LUBRIFICACAO.colunas, linhas: LUBRIFICACAO.linhas, obs: LUBRIFICACAO.obs },
      { titulo: 'Graxas sugeridas', folha: '24 e 25', colunas: ['Ponto', 'Sugestões'], linhas: LUBRIFICACAO.pontos.map((p) => [p.id, p.sugestoes.join(', ')]) },
    ],
    blocos: [
      { item: '9.1', titulo: 'Lubrificação', passos: [
        { texto: 'Verifique ao redor, condições para realizar atividade em segurança.', folha: 25, foco: null },
        { texto: 'Pare o Tracker e aperte o botão de emergência no painel de controle antes de realizar a tarefa, mantendo-o nesta posição até que as manutenções estejam concluídas.', folha: 25, foco: 'emergencia', cena: { ...PARADO }, dica: 'O painel de controle é a TCU. O botão fica embaixo dela.' },
        { texto: 'Verifique a lubrificação do rolamento, se não houver condição anormal, sem necessidade de lubrificação. (confirmar quando foi feita a última verificação, pois a primeira lubrificação conforme manual do fabricante será com 10 Anos). Se configura condições anormais incomuns;', folha: 25, foco: 'coroa', cena: { ...PARADO, vista: 'corte' }, dica: 'Os três passos seguintes são as condições anormais: ruído, vazamento e corrente alta.' },
        { texto: 'Ouça se há ruído de acionamento giratório;', folha: 25, foco: 'acionador', ligado: true, cena: { led: 'manual', angulo: -20 }, obs: 'Para ouvir o giro, o tracker precisa se mover, mas o passo anterior mandou apertar a emergência e manter. Ouça antes de parar, de longe.' },
        { texto: 'Procure por vazamento de óleo (caso haja contaminação do solo deverá ser utilizado material absorvente no local e após toda absorção do óleo o mesmo deve ser retirado junto a parte contaminada do solo e destinado a empresa devidamente licenciada para coleta);', folha: 25, foco: 'acionador', cena: { ...PARADO, defeito: 'vazamento' }, dica: 'Vazamento simulado no 3D.' },
        { texto: 'Aumento anormal de corrente do motor etc.', folha: 26, foco: 'motorredutor', ligado: true, cena: { led: 'manual', angulo: -20, alerta: 'motorredutor' }, dica: 'A corrente do motor aparece na aba MAIN do software da TCU.', obs: 'O documento não dá a corrente normal nem o limite. A tela da folha 48 mostra o limitador do motor em 5500 mA. Compare com trackers vizinhos.' },
        { texto: 'Se houver necessidade, usando os casquilhos de lubrificação indicados na figura abaixo, lubrifique a unidade de rotação de acordo com a tabela. Ponto A: SINOPEC 7029D, 20ML. Ponto B: SINOPEC HF7B (150) - 00, 80ML. 1ª lubrificação: 10 ANOS. Intervalo: 5 ANOS.', folha: 26, figura: 'Figura D2 - Ponto A e Ponto B da unidade de rotação', foco: 'acionador', cena: { ...PARADO, graxa: 'A' }, dica: 'Casquilho é o bico por onde entra a graxa. A fica em cima. B fica embaixo, na frente.', obs: LUBRIFICACAO.obs },
        { texto: 'Realizar a abertura do ponto A e inserir 20ml de graxa;', folha: 26, foco: 'coroa', cena: { ...PARADO, vista: 'corte', graxa: 'A' }, obs: 'O documento descreve abrir e encher só o ponto A. Para o ponto B falta o passo: ele pula direto para fechar. Pela tabela, o B leva 80 mL da outra graxa.' },
        { texto: 'Fechar o ponto A, e limpar com estopa se necessário lado externo;', folha: 26, foco: 'acionador', cena: { ...PARADO, graxa: 'A' } },
        { texto: 'Fechar o ponto B, e limpar com estopa se necessário lado externo;', folha: 26, foco: 'acionador', cena: { ...PARADO, graxa: 'B' }, obs: 'Falta no documento, antes deste passo, abrir o ponto B e pôr 80 mL de graxa, como diz a tabela da mesma folha. Não feche sem lubrificar. Confirme com o fabricante se é preciso abrir uma saída para a graxa velha.' },
        { texto: 'Verificar limpeza e organização da área, se tiver resíduo, realizar a coleta e colocar no saco de lixo e descartar nas lixeiras para que seja feita a correta destinação de resíduos.', folha: 26, foco: null, dica: 'Estopa com graxa é resíduo especial. Não vai no lixo comum.', obs: 'O documento não diz quando soltar a emergência. Solte só no fim, com todos fora da área, e veja se o tracker volta a seguir o sol.' },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P6
  {
    id: 'P6', codigo: 'Procedimento 6', nome: 'Substituição de TCU', energizado: false, situacao: 'Troca com tudo desligado. Testes com a TCU ligada',
    resumo: 'Registrar, comissionar e ajustar o zero da TCU nova.',
    aviso: 'O documento não descreve como tirar a TCU velha e pôr a nova. Nesta parte, emergência apertada, painel dedicado desconectado e fusível fora. Nos testes, o tracker se move: ninguém perto.',
    periodicidade: 'Quando aplicável', pessoal: '2 técnicos', horas: '2 h', hh: '4 HH', tipo: 'MP1', folhas: '26 a 35',
    obsHoras: 'A folha 27 classifica como MP1 (preventiva), mas o título diz manutenção corretiva.',
    objetivo: 'Substituição de TCU dos trackers.',
    condicoes: [CEU], obsCondicoes: 'As condições não citam emergência, desconexão nem bloqueio. Para desligar a TCU, siga os passos 1 e 2 do reset manual (folha 44).',
    epi: EPI,
    materiais: ['Rádio de comunicação;', 'Smartphone com o app de manutenção instalado;', 'Caixa de ferramentas;', 'Notebook com o software da TCU;', 'Cabo adaptador de comunicação (RS485-USB);', 'Maleta de ferramentas isoladas;', 'Multímetro.'],
    obsMateriais: 'Faltam na lista: a TCU nova, o nível ou inclinômetro externo do 4° passo, cones e fita zebrada, e chave de fenda média para o porta-fusível.',
    documentos: DOCS, referencias: REFS,
    notas: [{ folha: 28, texto: NOTA_LUB, obs: 'Esta nota é da lubrificação e foi copiada para cá. Não vale para a troca de TCU.' }],
    resumoFolha3: ['Substituição de TCU: Detalhar o procedimento de substituição de um TCU por uma nova.'], folhaResumo: 4,
    blocos: [
      { item: '9.1', titulo: 'Registrando o número de série (MAC) da TCU', passos: [
        { texto: 'Sinalizar a área onde for realizar a troca de TCU, com cones e fitas Zebradas.', folha: 28, foco: null, dica: 'Sinalize também embaixo da fileira irmã: ela se move junto.' },
        { texto: 'Os dados de número de Série e MAC (conforme exemplos abaixo) para as TCUs que apresentarem defeito deve ser informados e registrados com foto os dados de Série e MAC para o fabricante, junto com a nova TCU a ser substituída, através do preenchimento do formulário na central de atendimento do fabricante considerando usuário e senhas cadastrados.', folha: 28, foco: 'tcu', cena: { ...DESLIGADO }, dica: 'Fotografe as duas TCUs: a que sai e a que entra.' },
        { texto: 'Exemplos dos números de MAC e Série localizados na TCU. Frontal IHM – Número MAC', folha: 28, figura: 'Figura E3 - Numero MAC (folha 29)', foco: 'tcu', cena: { ...DESLIGADO }, dica: 'O MAC identifica o rádio da TCU na rede. IHM é o teclado da frente.' },
        { texto: 'Posterior IHM – Número de Série', folha: 29, figura: 'Figura E4 - Número de Série', foco: 'tcu', cena: { ...DESLIGADO }, obs: 'Entre este passo e o próximo falta a troca em si: desligar, soltar cabos e suporte, fixar a TCU nova e ligar. O documento não descreve. Peça o passo a passo ao fabricante.' },
      ] },
      { item: '9.2', titulo: 'Comissionamento da nova TCU', intro: 'Daqui em diante a TCU está ligada e o tracker pode se mover.', passos: [
        { texto: '1° Passo: Confirmação de que as conexões se encontram devidamente colocadas: Alimentação do painel com os conectores bem encaixados e porta fusível apertado conforme orientação já informada no procedimento de reset local;', folha: 29, ligado: true, foco: 'mc4', cena: { emergencia: true, led: 'auto', angulo: 0 }, obs: 'O reset local não foi informado antes: ele só aparece nas folhas 44 a 46, no Procedimento 7. O cabo do motor também precisa estar bem encaixado.' },
        { texto: '2° Passo: Confirmar a liberação do botão de emergência;', folha: 29, ligado: true, foco: 'emergencia', cena: { emergencia: false, led: 'auto', angulo: 0 }, dica: 'Gire o botão para soltar.', obs: 'A partir daqui o motor pode partir. A TCU nova ainda não tem sentido de giro nem zero conferidos. Afaste todos antes de soltar.' },
        { texto: '3° Passo: Através do teclado da TCU, usando o botão MODE coloque a TCU em modo manual – Neste modo o LED verde pisca de forma contínua sem intervalos;', folha: 29, ligado: true, figura: 'Figura E5 - Teclado da TCU (folha 30)', foco: 'tcu', cena: { led: 'manual', angulo: 0 } },
        { texto: '4° Passo: Com o auxílio de um nível ou inclinômetro externo posicionado no painel da string logo acima da TCU no Tracker, certifique-se de que o nível seja o mais próximo de 0° (É permitido uma tolerância de até +/- 0,5°);', folha: 30, ligado: true, foco: 'modulos', cena: { led: 'manual', angulo: 0 }, dica: 'Se não estiver em zero, mova com EAST ou WEST e meça de novo.' },
        { texto: '5° Passo: Certificando o Passo 4, pressione de forma simultânea os botões “zero” e “east”.', folha: 30, ligado: true, figura: 'Figura E6 - Pressionar botão zero e East', foco: 'inclinometro', cena: { vista: 'corte', led: 'manual', angulo: 0 }, obs: 'Este comando grava a posição atual como zero. Se o módulo não estiver nivelado, todo o rastreamento e a posição de segurança ficam errados.' },
        { texto: 'Feito isto, o LED verde deve ficar aceso por alguns segundos, sem piscar. Tal comportamento indica que o OFF SET foi calibrado e o inclinômetro da TCU está com um ângulo de 0°;', folha: 31, ligado: true, foco: 'inclinometro', cena: { vista: 'corte', led: 'fixo', angulo: 0 } },
        { texto: '6° Passo: Usando o teclado da TCU, deve-se comprovar o sentido de giro do motor – Aperte o botão “EAST” para que os painéis entrem em seguimento para a direção leste – Caso esteja seguindo para Oeste é necessário ensinar o sentido correto invertendo o sentido de giro – Para inversão do sentido, acione algum dos botões “EAST”, por exemplo, e aguarde o movimento do motor – Logo que iniciar o movimento, sem soltar o Botão “EAST”, acione simultaneamente o botão “WEST” até que o motor interrompa o movimento;', folha: 31, ligado: true, foco: 'motorredutor', cena: { led: 'manual', angulo: -20 }, dica: 'Leste é o lado onde o sol nasce. O 3D mostra o tracker virado para leste.', obs: 'Com o sentido trocado, o tracker vai para o lado contrário do limite. Mova pouco, com um colega na emergência.' },
        { texto: '7° Passo: Completado o Passo 6, confira com o uso do teclado que o movimento “EAST” e “WEST” está corrigido com o movimento. Ao acionar cada um dos botões faz os movimentos Leste e Oeste respectivamente. Caso não esteja repetir o 6° Passo;', folha: 31, ligado: true, foco: 'tcu', cena: { led: 'manual', angulo: 20 } },
        { texto: '8° Passo: Caso o sentido esteja de acordo, coloque a TCU em modo de operação automático - (O LED verde pisca uma vez de forma intermitente) – Para alterar os modos de operação usar o botão MODE;', folha: 31, ligado: true, foco: 'tcu', cena: { led: 'auto', angulo: 0 } },
        { texto: '9° Passo: Cumprido o Passo 8, comunique ao fabricante para injeção remota das configurações para que a TCU receba os parâmetros de operação e entre em seguimento.', folha: 31, ligado: true, foco: 'antena', cena: { modo: 'funcionamento', led: 'auto', hora: 10, angulo: -30, sol: true }, obs: 'Quando os parâmetros chegam, o tracker começa a se mover sem ninguém tocar nele. Saia da área antes de pedir a injeção.' },
      ] },
      { item: '9.3', titulo: 'Pré-comissionamento e ajustes de offset', intro: 'Feito no notebook, com o software da TCU.', passos: [
        { texto: 'O software da TCU de análise dos equipamentos possui uma interface visual onde o operador pode identificar os Status de configuração e alarmes da instalação, acessando a TCU. Também pode ser utilizado para realizar pré-comissionamento quando substituído a TCU.', folha: 31, ligado: true, figura: 'Figura E7 - Tela Inicial (folha 32)', foco: 'tcu', cena: { angulo: 0 } },
        { texto: 'Após abrir a tela, clique no botão de Comunicação conforme indicado abaixo, e utilizar os dados do IP do Gateway onde está associada a TCU que se deseja acessar e Habilitar COMM ENABLED:', folha: 32, ligado: true, figura: 'Figura E7 - Tela Inicial para conexão', foco: 'ncu', cena: { modo: 'funcionamento' }, obs: 'O IP do Gateway é para acesso pela rede. Com o cabo RS485-USB, use o número da porta COM, como no próximo passo. O documento mistura os dois. Duas figuras têm o mesmo número, E7.' },
        { texto: 'Quando a tela para comunicação iniciar, é preciso indicar o Comm Device que é o número da porta 485 criada pelo conversor 485/usb que está conectado no Notebook (Este Número Varia de 2 a 12 – e pode ser verificado qual o número da porta está sendo utilizada, acessando o gerenciador de dispositivos – Portas LPT/COM no sistema operacional Windows). No exemplo abaixo a Porta Serial é a Porta Número 3, recomenda-se verificar a porta USB disponível no notebook.', folha: 32, ligado: true, figura: 'Figura E8 - Tela de comunicação com a TCU (folha 33)', foco: 'tcu', obs: OBS_CONTAGEM },
        { texto: 'Na imagem acima vemos que a comunicação está “OK” e que a TCU opera em modo “AUTO” como podemos ver o botão “AUTO” ativado.', folha: 33, ligado: true, figura: 'Figura E9 - Tela de interface com a TCU', foco: 'tcu', cena: { led: 'auto' }, dica: 'Se aparecer "Idle", não há comunicação: os valores da tela podem ser antigos.' },
        { texto: 'Na aba “MAIN” temos um resumo geral do Status e Alarmes:', folha: 33, ligado: true, figura: 'Figura E10 - Tela de interface com a TCU (folha 34)', foco: 'tcu' },
        { texto: 'Como pode verificar a TCU acima não possui qualquer tipo de alarme e opera como System OK.', folha: 34, ligado: true, foco: 'tcu', cena: { alarme: false, led: 'auto' } },
        { texto: 'Na aba “AUX” onde podemos ver mais detalhes sobre o comportamento da bateria e modulo de carga:', folha: 34, ligado: true, figura: 'Figura E11 - Tela de interface com a TCU', foco: 'bateria', cena: { vista: 'corte' }, obs: 'A tela de exemplo mostra carga da bateria em 0% e comunicação "Idle", com 28,776 V na bateria. Na aba MAIN a carga era 73%. O 0% parece falta de leitura, não bateria vazia. A tensão do painel ali é 38,574 V, mas a etiqueta da TCU (folha 29) parece dizer 27 a 35 Vcc na entrada. Confirme o limite com o fabricante.' },
        { texto: 'As abas seguintes são parâmetros de configuração atribuídos na etapa de comissionamento e/ou atualização da TCU e não devem ser alterados (somente leitura), porém todas as TCUs novas devem ser verificadas o sentido de giro do motor e realizar o offset do inclinômetro para que o fabricante insira os parâmetros e libere o equipamento para operação.', folha: 34, ligado: true, figura: 'Figura E12 - Tela de ajuste do inclinômetro e sentido de giro do motor (folha 35)', foco: 'inclinometro', cena: { vista: 'corte' }, obs: 'Aqui os parâmetros são só para leitura. No alarme Out Of Range (folha 47), o documento manda alterar o limite de giro. Peça autorização antes.' },
        { texto: 'Em vermelho: Offset do inclinômetro;', folha: 35, ligado: true, figura: 'Figura E12 - Tela de ajuste do inclinômetro e sentido de giro do motor', foco: 'inclinometro', cena: { vista: 'corte' }, dica: 'Na aba Param. é o campo "Inclinometer Offset". O valor é de cada TCU. Não copie de outra.' },
        { texto: 'Em Azul: Sentido de giro do motor.', folha: 35, ligado: true, figura: 'Figura E12 - Tela de ajuste do inclinômetro e sentido de giro do motor', foco: 'motorredutor', cena: { led: 'manual' }, dica: 'É o campo "Motor1 reversed", na aba Param.' },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P7
  {
    id: 'P7', codigo: 'Procedimento 7', nome: 'Alarmes, falhas e parâmetros', energizado: true, situacao: 'TCU ligada. O reset é feito com ela desligada',
    resumo: 'Ler os alarmes, achar a causa e fazer o reset manual.',
    aviso: 'O tracker está em operação e pode se mover por comando remoto. Antes de pôr a mão, aperte a emergência e avise quem está no computador.',
    periodicidade: 'Anual', pessoal: '2 técnicos', horas: '2 h', hh: '4 HH', tipo: 'MP1', folhas: '36 a 49',
    obsHoras: 'O documento não diz se as 2 h são por tracker ou para todos. Alarme também não espera a revisão anual: trate quando aparecer.',
    objetivo: 'Detalhar os procedimentos análises de alarmes e falhas dos trackers.',
    condicoes: [CEU], epi: EPI,
    materiais: ['Rádio de comunicação;', 'Smartphone com o app de manutenção instalado', 'Caixa de ferramentas;', 'Notebook com o software da TCU;', 'Cabo adaptador de comunicação (RS485-USB);', 'Maleta de ferramentas isoladas;', 'Multímetro.'],
    obsMateriais: 'A lista não traz fusível de reposição. A etiqueta da TCU na folha 29 indica fusível de 10 A. Não use outro valor.',
    documentos: DOCS, referencias: [...REFS.slice(0, 3), 'Manual de substituição da bateria', REFS[3]],
    resumoFolha3: ['Medição de parâmetros e grandezas: Detalhar os procedimentos análises de alarmes e falhas dos trackers.'], folhaResumo: 4,
    tabelas: [
      { titulo: 'Alarmes da TCU', folha: '47 a 49', colunas: ['Alarme', 'Significado'], linhas: ALARMES.map((a) => [a.nome, a.significado]), obs: 'A tela tem outros avisos que o documento não explica: Hw Overcurrent, Sw Overcurrent, Axis Blocked e Low Speed (motor), e Emergency Stop, West Sw Limit, East Sw Limit, BT Active e Batt Relax (restrições).' },
      { titulo: 'Comunicação: parâmetros padrão', folha: '38 e 39', colunas: ['Campo', 'Valor'], linhas: [['Endereço', '186'], ['Configuração', '19200 EVEN']] },
    ],
    blocos: [
      { item: '8.1', titulo: 'Acesso a NCU em busca de falhas', passos: [
        { texto: 'Para acessar a NCU, realize o Login no seu computador (Acesso local na Usina ou Remoto). Abrirá a tela inicial do desktop no software da TCU.', folha: 37, figura: 'Figura D8 - Tela Inicial (folha 38)', foco: 'ncu', cena: { modo: 'funcionamento', caixa: true }, dica: 'A NCU conversa por rádio com as TCUs de vários trackers.' },
      ] },
      { item: '8.2', titulo: 'Comunicação', passos: [
        { texto: 'A partir daqui você tem acesso à janela de comunicação. Informações sobre seu status também são fornecidas.', folha: 38, figura: 'Figura D9 - Comunicação', foco: 'ncu', cena: { modo: 'funcionamento' } },
      ] },
      { item: '8.3', titulo: 'Conectando a NCU desejada, conforme IP específico', passos: [
        { texto: 'Depois que o botão de comunicação é pressionado, uma janela é aberta, permitindo a entrada da porta de comunicação. Para descobrir qual, vá em Meu Computador, clique com o botão direito em Propriedades, Hardware, Gerenciador de Dispositivos e verifique as portas COM para descobrir onde a porta serial USB está instalada;', folha: 38, foco: 'ncu' },
        { texto: 'Para evitar possíveis erros, a porta COM deve ser configurada nas portas comunicação de numeração baixa. Sempre deve ser menor que sete. Se configurado por padrão em portas de numeração alta, você precisará alterar a porta atribuída durante a instalação. Para fazer isso, vá para as propriedades da porta em “USB Serial Port”→“Port Configuration”, clique em “Advance options” e selecione a porta desejada “Port number.', folha: 38, foco: 'ncu', obs: OBS_CONTAGEM },
        { texto: 'Cada dispositivo possui um endereço de dispositivo Modbus padrão, neste caso 186 para conexão serial.', folha: 38, foco: 'tcu' },
        { texto: 'No caso de conexão através de Gateway mencionado acima, o valor do dispositivo de comunicação corresponde ao endereço IP atribuído, deixando o restante dos parâmetros por padrão.', folha: 38, foco: 'ncu', cena: { modo: 'funcionamento' } },
        { texto: 'Parâmetros Padrão: Endereço: 186. Configuração: 19200 EVEN', folha: 38, foco: 'tcu' },
      ] },
      { item: '8.4', titulo: 'Modos de Operação', passos: [
        { texto: 'Auto – O sistema acompanha o sol de acordo com os cálculos teóricos e as variáveis programadas através do software;', folha: 39, figura: 'Figura D10 – Modos de Operação', foco: 'tcu', cena: { modo: 'funcionamento', led: 'auto', hora: 10, angulo: -30, sol: true } },
        { texto: 'Manual – O movimento do painel depende do operador que será capaz de movê-lo através do programa de monitoramento ou através do painel local. O sistema funciona em velocidade média neste modo.', folha: 39, foco: 'tcu', cena: { led: 'manual', angulo: 20 }, dica: 'Alguém pode mover pelo computador enquanto você está no campo. Combine pelo rádio.' },
        { texto: 'Off – Não é possível mover o painel neste modo.', folha: 39, foco: 'tcu', cena: { led: 'off', angulo: 0 }, obs: 'O modo Off é um comando de software. Ele não substitui a emergência apertada e o bloqueio da alimentação.' },
      ] },
      { item: '8.5', titulo: 'Backup de dados', passos: [
        { texto: 'Salvar as variáveis nos menus correspondentes na memória interna do dispositivo para que ele possa ser recuperado após um desligamento.', folha: 39, figura: 'Figura D11 – Salvando parâmetros', foco: 'placa-tcu', cena: { vista: 'corte' }, dica: 'É o botão Save data. Salve antes de fazer um reset.' },
      ] },
      { item: '8.6', titulo: 'Verificar Parâmetros', passos: [
        { texto: 'Anote os valores na tela de Parâmetros do software da TCU e compare entre os Trackers se estão uniformes.', folha: 39, figura: 'Figura D12 – Tela Parâmetros', foco: 'placa-tcu', cena: { vista: 'corte' }, obs: 'Não copie os valores desta figura. Ela parece de outra instalação: mostra 65535 min para perda de comunicação, enquanto o texto da folha 40 e a tela da folha 35 dizem 240. Offset do inclinômetro e sentido do motor podem mudar de um tracker para outro.' },
      ] },
      { item: '8.7', titulo: 'Verificando Parâmetros de Segurança', passos: [
        { texto: 'Nesta tela, cheque os Parâmetros das Posições de Segurança.', folha: 40, figura: 'Figura D13 - Tela de Safe Parameters', foco: 'placa-tcu', cena: { vista: 'corte', angulo: 0 }, obs: 'O documento não diz os valores certos. Na tela de exemplo, a maioria das posições é 0°, mas a 3 está em 45 e a 4 em 30, e a comunicação mostra "Read error". Peça a tabela aprovada ao fabricante.' },
      ] },
      { item: '8.8', titulo: 'Reconhecendo alarmes', passos: [
        { texto: 'Para reconhecer o alarme, é preciso posicionar o cursor sobre o Check Box que reportará a informação do tipo de alarme acionado com uma mensagem de pop-up na tela, e deverá ser verificado em campo, na TCU (Tracker), utilizando o cabo Adaptado de comunicação (RS485/USB)', folha: 40, foco: 'tcu', cena: { alarme: true } },
        { texto: 'Caso seja falha de comunicação momentânea, o Check Box de alarme estará assinalado, sendo que, seja o último quadrado da esquerda para direita conforme imagem abaixo.', folha: 40, foco: 'antena', cena: { alarme: true, alerta: 'antena' }, obs: 'A imagem citada não aparece no documento.' },
        { texto: 'Significa que a comunicação Zigbee com aquele equipamento apresenta falha de comunicação momentânea.', folha: 40, foco: 'antena', cena: { modo: 'funcionamento', alerta: 'antena', camadas: { energia: true, comando: true, comunicacao: false, forca: true } } },
        { texto: 'Para o acesso a TCU é preciso aguardar a comunicação estabilizar ou então proceder com um acesso direto na TCU (Tracker), utilizando o Cabo Adaptado de Comunicação (RS485/USB).', folha: 40, foco: 'tcu' },
      ] },
      { item: '8.9', titulo: 'Falha de comunicação momentânea', passos: [
        { texto: 'A Falha de Comunicação Momentânea pode ocorrer por razões distintas, mas principalmente por bloqueio de sinal entre as antenas das TCUs, verifique a indicação de data e hora no resumo deste Tracker, a hora informada é referente ao último momento (data e hora) em que o equipamento comunicou antes de apresentar a falha, assim como a posição Target / Position.', folha: 40, foco: 'antena', cena: { modo: 'funcionamento', alerta: 'antena' }, dica: 'Target é o ângulo pedido. Position (Actual na tela) é o ângulo em que ele está.' },
      ] },
      { item: '8.10', titulo: 'Vegetação interferindo na comunicação', passos: [
        { texto: 'Vá ao local e verifique se há vegetação densa, que está atrapalhando o funcionamento do equipamento, é um dos principais problemas de falha de comunicação, principalmente em momentos em que a inclinação do tracker esteja mais elevada (por exemplo 55°).', folha: 40, foco: 'antena', cena: { defeito: 'vegetacao', angulo: 55, alerta: 'antena' } },
        { texto: 'O Tracker está programado para operação ainda que tenha a perda de comunicação momentânea, com um limite de 240 min. Após este período assumirá a posição de segurança (0°).', folha: 40, foco: 'viga', cena: { angulo: 0, camadas: { energia: true, comando: true, comunicacao: false, forca: true } }, dica: '240 min são 4 horas. Depois disso ele gira sozinho até ficar plano.' },
      ] },
      { item: '9.1', titulo: 'Acesso a TCU remotamente', passos: [
        { texto: 'Acesso a TCU remotamente', folha: 41, figura: 'Figura D14 - Tela indicando o software', foco: 'ncu', cena: { modo: 'funcionamento' }, dica: 'Este item só tem figura: ela mostra qual ícone abrir no computador.' },
      ] },
      { item: '9.2', titulo: 'Habilitando a comunicação com a TCU desejada', passos: [
        { texto: 'Após abrir a tela, clique no botão de Comunicação conforme indicado abaixo, e utilizar os dados do IP do Gateway onde está associada a TCU que se deseja acessar e Habilitar COMM ENABLED:', folha: 41, figura: 'Figura D15 e Figura D16 - Segunda e terceira tela do software', foco: 'ncu', cena: { modo: 'funcionamento' } },
      ] },
      { item: '9.3', titulo: 'Inserindo o endereço da TCU', passos: [
        { texto: 'No campo Address devemos adicionar o número que representa o escravo modbus, e o endereço IP do Gateway no campo Comm Device, com isso é possível ver os alarmes, níveis de tensão, corrente, carga da bateria, na TCU.', folha: 41, foco: 'tcu', cena: { modo: 'funcionamento' }, dica: 'Confira o tracker certo antes de mandar qualquer comando.' },
      ] },
      { item: '9.4', titulo: 'Acessando a TCU localmente', passos: [
        { texto: 'Acessando a TCU local com auxílio do cabo adaptador de comunicações RS485-USB, colocar a ponta USB no seu Notebook, e a ponta RS485 no Tracker', folha: 42, figura: 'Figura 17 - Pontas de conexão do cabo', foco: 'tcu', dica: 'O encaixe fica na lateral da TCU. Alinhe os pinos antes de girar.', obs: 'O documento não manda parar o tracker para ligar o cabo. A TCU gira junto com a viga. Aperte a emergência antes.' },
        { texto: 'Para este acesso o software da TCU deve estar instalado no seu notebook ou tablet com sistema operacional Windows.', folha: 42, figura: 'Figura D18 - Local de conexão para comunicação com a TCU. Figura D19 - Acessando com o Notebook', foco: 'tcu', obs: 'As legendas D18 e D19 estão no documento, mas sem as imagens.' },
      ] },
      { item: '9.5', titulo: 'Iniciando o Software e indicando a porta 485 que o notebook/tablet está conectado', passos: [
        { texto: 'Iniciar o software da mesma forma indicada para o acesso;', folha: 42, foco: 'tcu' },
        { texto: 'Quando a tela para comunicação iniciar, é preciso indicar o Comm Device que é o número da porta 485 criada pelo conversor 485/USB que está conectado no Notebook (Este Número Varia de 2 a 12 – e pode ser verificado qual o número da porta está sendo utilizada, acessando o gerenciador de dispositivos – Portas LPT/COM no sistema operacional Windows). No exemplo abaixo a Porta Serial é a Porta Número 3.', folha: 42, foco: 'tcu', obs: OBS_CONTAGEM },
      ] },
      { item: '9.6', titulo: 'Tela de comunicação', passos: [
        { texto: 'Em seguida clicar COMM Enabled para abrir a tela da TCU:', folha: 42, figura: 'Figura d20 - tela de comunicação', foco: 'tcu' },
        { texto: 'Abrirá uma Tela conforme abaixo:', folha: 42, figura: 'Figura D21 - Tela de acesso ao tracker (folha 43)', foco: 'tcu' },
      ] },
      { item: '9.7', titulo: 'Tela Status e Alarmes do Tracker', passos: [
        { texto: 'Selecione a Aba “MAIN” para ver o resumo geral do Status e Alarmes deste tracker, segue exemplo na imagem abaixo:', folha: 43, figura: 'Figura D22 - TCU com alarme', foco: 'tcu', cena: { alarme: true }, obs: 'A figura D22 tem legenda, mas a imagem não aparece no documento.' },
      ] },
      { item: '9.8', titulo: 'Alarme na bateria', passos: [
        { texto: 'No campo “Alarmes” observamos quais os alarmes.', folha: 43, foco: 'tcu', cena: { alarme: true } },
        { texto: 'Na aba “AUX” onde podemos ver mais detalhes sobre o comportamento da bateria e modulo de carga;', folha: 43, foco: 'bateria', cena: { vista: 'corte', alarme: true, bateria: 25 } },
        { texto: 'Se o alarme for Low Batt e Critical Batt, deverá ser feito o teste na bateria, pressionando o botão BATTERY STATUS;', folha: 43, figura: 'Figura 19 - Pressionar botão Bateria para ver carga', foco: 'tcu', cena: { alarme: true, bateria: 25 }, dica: 'O "e" aqui quer dizer "ou": faça o teste com qualquer um dos dois alarmes.' },
        { texto: 'Se ao pressionar este botão e a bateria apresentar led amarelo e ou vermelho, verifique a corrente de carga e tensão de alimentação vinda do painel dedicado com o multímetro;', folha: 43, foco: 'painel-dedicado', cena: { alarme: true, bateria: 15, alerta: 'painel-dedicado' }, obs: 'O documento não dá os valores esperados de tensão e corrente. A etiqueta da TCU (folha 29) parece indicar entrada de 27 a 35 Vcc e 1,5 A. Confirme no manual. Meça com sol.' },
        { texto: 'Verifique se há falha de contato do MC4 do painel de alimentação ou até mesmo, de um aperto inadequado do Porta Fusível (Para reestabelecer esta falha, deverá ser feito o procedimento de “Reset Local” e “Revisão dos cabos de alimentação e fusível” como será indicado logo abaixo.', folha: 43, foco: 'mc4', cena: { alarme: true, alerta: 'mc4' }, obs: 'O item "Revisão dos cabos de alimentação e fusível" não existe com esse nome. O que há é o reset manual, item 9.9. Reset local e reset manual são a mesma coisa.' },
      ] },
      { item: '9.9', titulo: 'Procedimento para fazer o RESET MANUAL', intro: 'Antes: emergência apertada, área livre e, se possível, parâmetros salvos (item 8.5).', passos: [
        { texto: 'Passo 1 - Desconecte pelo menos um dos polos de alimentação do painel dedicado', folha: 44, figura: 'Figura D23 - desconexão dos polos de alimentação', ligado: false, foco: 'mc4', cena: { emergencia: true, led: 'auto', angulo: 0 }, dica: 'O painel dedicado é o módulo pequeno, junto do acionador. Não abra os conectores dos módulos grandes.', obs: 'O documento não manda apertar a emergência antes. Aperte. Os conectores da série de módulos são iguais aos do painel dedicado, mas têm tensão muito maior. Siga o cabo com os olhos antes de abrir.' },
        { texto: 'Passo 2 - Desconecte a porta fusível da TCU', folha: 44, figura: 'Figura D24 – Local do porta fusível na TCU. Figura D25 - Fusível (folha 45)', ligado: false, foco: 'fusivel', cena: { ...DESLIGADO, vista: 'corte' }, dica: 'Fica embaixo da TCU, ao lado do botão de emergência. Sem painel e sem fusível, a TCU apaga.' },
        { texto: 'Passo 3 - Aguarde ao menos 1 (um) minuto;', folha: 45, ligado: false, foco: 'placa-tcu', cena: { ...DESLIGADO, vista: 'corte' } },
        { texto: 'Passo 4 - Teste a continuidade com as duas pontas de prova do multímetro no fusível, certificando que está íntegro;', folha: 45, ligado: false, foco: 'fusivel', cena: { ...DESLIGADO, vista: 'corte' }, dica: 'Teste com o fusível fora da TCU. Queimado: troque por outro igual, de 10 A.', obs: 'O documento não diz o que fazer se o fusível estiver queimado. Fusível queimado tem causa: procure curto ou motor travado antes de trocar.' },
        { texto: 'Passo 5 - Recoloque a porta fusível, apertando bem com as mãos, e ao final utilizar uma chave de fenda média para conferir o aperto final. Conferir se os LEDs acendem e que a TCU liga;', folha: 45, figura: 'Figura D26 - Recolocando o Fusível', foco: 'fusivel', cena: { emergencia: true, led: 'auto', angulo: 0 }, dica: 'A TCU liga aqui pela bateria, mesmo sem o painel.', obs: OBS_VOLTA },
        { texto: 'Passo 6 - Reconecte o conector MC4 de alimentação do painel dedicado, certificando que se encontra bem encaixado e que não haja nenhuma folga;', folha: 46, figura: 'Figura D27 - Fechando o conector MC4', foco: 'mc4', cena: { emergencia: true, led: 'auto', angulo: 0 }, dica: 'Empurre até o clique e puxe de leve para conferir.' },
        { texto: 'Passo 7 - Faça o acesso ao equipamento local utilizando os cabos de comunicações, conforme descrito no item 9.0 deste procedimento identificando falhas na TCU, ressaltando os pontos de análise de alarmes e verificando que a data e hora são corretas ou precisam ser ajustadas para que o Tracker comece o seguimento correto.', folha: 46, figura: 'Figura D28 - Reconectando os cabos na TC de comunicação com o notebook', foco: 'tcu', cena: { emergencia: true, led: 'auto', angulo: 0 }, dica: 'O acesso pelo cabo está nos itens 9.4 a 9.7.', obs: 'O documento não diz quando soltar a emergência. Solte só no fim, com data e hora certas e todos fora da área.' },
      ] },
      { item: '10.1', titulo: 'Tela de alarmes', passos: [
        { texto: 'Tela de alarmes: Time not set, Inclinometer, Out Of Range, Not Enough Batt, Limited Batt, Low Batt, Critical Batt, System Monitor, ZigBee, Test Build, Comm Lost, Low Temp', folha: 47, figura: 'Figura D29 - Lista de Alarmes', foco: 'tcu', cena: { alarme: true }, obs: 'São 12 alarmes na tela e 11 explicados. O Low Temp não tem explicação no documento.' },
      ] },
      alarme('time-not-set'), alarme('inclinometer'),
      { item: '10.4', titulo: 'Out Of Range', passos: [
        { texto: 'Out Of Range: Tracker ultrapassou o limite de giro de operação (+/- 55°) – Coloque em modo manual, altere o limite de giro, mova o Tracker para o limite inferior a 55°, confirme o sentido de giro e Off Set da TCU. Os 2 campos abaixo devem estar com o Check Box assinalado:', folha: 47, figura: 'Figura D30 - Indicação onde deve estar assinalado', foco: 'inclinometro', cena: cenaAlarme(ALARMES.find((a) => a.id === 'out-of-range')), dica: 'Os 2 campos são "Inclinometer Inverted" e "Motor1 reversed", na aba Param.', obs: ALARMES.find((a) => a.id === 'out-of-range').obs },
        { texto: 'Caso esteja “OK”, altere o limite de giro novamente (+/- 55°) e coloque a TCU de volta em modo automático:', folha: 47, figura: 'Figura D31 - Alterando o limite de giro (folha 48)', foco: 'tcu', cena: { led: 'auto', angulo: 50 }, dica: 'Os campos são "West Sw Limit" e "East Sw Limit", na aba Axis Param.', obs: 'O texto diz 55°, mas a tela da folha 48 mostra 54.72 para oeste e -54.72 para leste. Volte ao valor que você anotou. Não saia sem repor o limite.' },
      ] },
      ...['not-enough-batt', 'limited-batt', 'low-batt', 'critical-batt', 'system-monitor', 'zigbee', 'test-build', 'comm-lost'].map(alarme),
    ],
  },
];

export const TORQUES = [
  ...JUNTAS.filter((j) => j.id !== 'jm').map((j) => ({ valor: j.torque || 'Sem valor', onde: `Junta ${j.num}: ${j.onde}`, extra: `${(j.itens.find((x) => x.peca.startsWith('Parafuso')) || { peca: `Parafuso U, porca ${j.itens[0].peca.slice(6)}` }).peca}, ${j.porTracker} por tracker${j.torque ? (j.cobre ? '' : '. Fora da faixa do torquímetro de estalo da lista') : `. ${j.torqueTexto}`}`, proc: j.proc, folha: j.folha, junta: j.id, conferir: !j.torque || ['j5', 'j18'].includes(j.id) })),
  { valor: '8 N.m', onde: 'Módulo no perfil ômega', extra: 'A folha 21 diz outro valor', proc: 'P3', folha: 13, junta: 'jm', conferir: true },
  { valor: 'Aprox. 10 Nm', onde: 'Parafusos dos módulos na estrutura', extra: 'Soquete 10 mm. A folha 13 diz outro valor', proc: 'P3', folha: 21, junta: 'jm', conferir: true },
];
