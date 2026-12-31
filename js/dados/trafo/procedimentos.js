// Transcrição adaptada de sete procedimentos de manutenção do transformador 110 MVA, com a folha de origem.
// Os campos "texto" seguem a redação do documento, com nomes, sistemas e códigos internos trocados por termos genéricos.
// Fora da transcrição: "obs*" (ressalvas da avaliação, sempre mostradas à parte), "dica", "aviso", "cena" (o que o 3D mostra)
// e "ligado" (true/false quando o passo difere do "energizado" do procedimento).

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
const NORMAS = ['ABNT NBR 5356/07 partes 1 a 5, Transformadores de potência', 'ABNT NBR 5410 / NR 10 / NR 35 / NBR 16690 / NBR 14039'];
const UNIFILAR = 'Diagrama unifilar de proteção e medição';
const MANUAL = 'Manual de instalação, operação e manutenção do transformador 110 MVA 138/34,5 kV';
const REF_OLEO = ['NBR 8840, Guia para amostragem de líquidos isolantes, procedimento', 'NBR 10576, Avaliação de óleos isolantes', MANUAL, 'NBR 7274, Interpretação da análise dos gases de serviço'];
const CEU = 'Realizar procedimento em dias de céu limpo, sem chuvas ou descargas atmosféricas.';
const UMIDADE = 'Verifique a umidade relativa do ar com o termo-higrômetro, não executar atividade se estiver acima de 70%.';
const OBS_DETECTOR = 'O detector de tensão da lista vai de 500 V a 34,5 kV. Ele não serve para testar o lado de 138 kV. Inclua um detector próprio para a classe de 138 kV.';
const OBS_TORQUE_REF = 'O texto manda usar o torque da "descrição técnica deste procedimento", mas não há item com esse nome. A tabela de torque está na folha 31, no Procedimento 4.';
const OBS_TRIP = 'Este jumper simula um desligamento. Com o transformador em serviço, ele desliga o equipamento de verdade. Só com ele já fora de serviço e com o COG avisado. Retire o jumper e confirme no SCADA que o sinal voltou ao normal.';
const DICA_JUMPER = 'O jumper testa os fios, o painel e o SCADA. Ele não prova que o sensor em si está medindo certo.';

/** Condições do Procedimento 4 (folha 29): a única seção que descreve a desenergização. */
export const CONDICOES_DESLIGADO = [
  CEU,
  UMIDADE,
  'Após confirmação do COG e confirmação da abertura do disjuntor do cubículo de entrada de média tensão e disjuntor 52-1 (145kV), abertura da chave 89-1 e fechada a chave 89-1T, bloquear com cadeado de bloqueio e sinalização de manutenção e segurança.',
  'Verificar ausência de energia, na alta e na baixa do transformador.',
  'Aterrar a entrada e a saída do transformador com aterramentos temporários, bloquear e sinalizar.',
  'Bloquear os possíveis retornos provocados por energização acidental por TPs de medição e proteção.',
  'Realizar aterramento temporário na carcaça do equipamento.',
];

/** Tabelas de cor da sílica-gel. A da folha 10 e a da folha 18 não combinam. "valor" alimenta quadro.silica. */
export const SILICA = [
  { folha: 10, tipo: 'Sílica laranja', linhas: [
    { cor: 'Laranja', hex: '#e07a1f', indicacao: 'sílica-gel seca', valor: 0 },
    { cor: 'Amarelo', hex: '#e8c530', indicacao: 'sílica-gel com aproximadamente 20 % de umidade absorvida', valor: 0.5 },
    { cor: 'Amarelo claro', hex: '#f3ebb0', indicacao: 'sílica-gel com 100 % de umidade absorvida (saturada)', valor: 1 },
  ] },
  { folha: 18, tipo: 'Sílica azul', linhas: [
    { cor: 'Azul escura', hex: '#1f3f94', indicacao: 'sílica-gel seca', valor: 0 },
    { cor: 'Azul clara', hex: '#8db4e2', indicacao: 'sílica-gel com aproximadamente 20 % de umidade absorvida', valor: 0.5 },
    { cor: 'Esbranquiçada', hex: '#eef0f2', indicacao: 'sílica-gel com 100 % de umidade absorvida (saturada)', valor: 1 },
  ] },
];
const OBS_SILICA = 'O documento traz duas tabelas de cor. Na folha 10: laranja (seca), amarelo, amarelo claro (saturada). Na folha 18: azul escura (seca), azul clara, esbranquiçada (saturada). São dois tipos de sílica. As fotos das folhas 19 e 35 mostram sílica laranja. Confirme qual está no equipamento.';
const tabSilica = (t) => ({ titulo: `Cor da sílica-gel (folha ${t.folha})`, folha: t.folha, colunas: ['Coloração', 'Indicação'], linhas: t.linhas.map((l) => [l.cor, l.indicacao]), obs: OBS_SILICA });

/** Torque admissível em Nm (Nota 02, folha 31). null = traço na tabela. */
export const TABELA_TORQUE = {
  titulo: 'Torque admissível (Nm)', folha: 31, unidade: 'Nm',
  tipos: [
    { id: 1, nome: 'Tipo 1', material: 'Aço Classe 8.8', curto: 'Barramentos com contato elétrico', descricao: 'Apresenta o torque requerido para diâmetros nominais de parafusos utilizados em conexões de barramentos elétricos.' },
    { id: 2, nome: 'Tipo 2', material: 'Aço carbono, aço inox', curto: 'Externo, junta de borracha ou papelão hidráulico', descricao: 'Apresenta o torque requerido para diâmetros nominais de parafusos, prisioneiros e tirantes aplicados em conexões externas que utilizam juntas de vedações de borracha ou papelão hidráulico.' },
    { id: 3, nome: 'Tipo 3', material: 'Aço carbono, aço inox', curto: 'Montagem geral, sem vedação', descricao: 'Apresenta o torque requerido para diâmetro nominal de parafusos, prisioneiros e tirantes aplicados em montagem geral interna e externa, nos locais sem juntas de vedações.' },
    { id: 4, nome: 'Tipo 4', material: 'Aço carbono, aço inox', curto: 'Externo, junta de teflon expandido', descricao: 'Apresenta o torque requerido para diâmetros nominais de parafusos, prisioneiros e tirantes aplicados em conexões externas que utilizam juntas de vedações de teflon expandido.' },
  ],
  linhas: [
    { d: 'M8', t: [24, 14, 15, null] },
    { d: 'M10', t: [48, 28, 18, null] },
    { d: 'M12', t: [84, 50, 30, 68] },
    { d: 'M16', t: [200, 118, 60, 180] },
    { d: 'M20', t: [390, 250, 115, 352] },
    { d: 'M24', t: [670, 395, 195, 609] },
    { d: 'M30', t: [null, 790, 390, null] },
    { d: 'M36', t: [null, 1375, null, null] },
  ],
  bujao: { valor: 40, onde: 'Bujões ½” em aço zincado', folha: 31 },
  obs: 'O maior torquímetro da lista de materiais vai a 200 Nm. Vários valores desta tabela passam disso. Traço quer dizer que a tabela não dá valor: não use o da coluna ao lado.',
};

/** Figura 03 da folha 33. O recorte do manual perdeu o cabeçalho: nenhuma unidade aparece. */
export const TORQUE_BUCHAS = {
  titulo: 'Dados de torque das buchas de porcelana', folha: 33,
  colunas: ['Bucha (tensão e corrente)', 'Nº de parafusos', 'Rosca', 'Material', 'Torque (unidade não aparece)'],
  linhas: [
    { bucha: '15 kV, 24,2 kV e 36,2 kV: 250 A', parafusos: 4, rosca: 'M10', material: 'Aço zincado', torque: 11 },
    { bucha: '15 kV, 24,2 kV e 36,2 kV: 250 A', parafusos: 4, rosca: 'M10', material: 'Aço inox (1)', torque: 9 },
    { bucha: '15 kV, 24,2 kV e 36,2 kV: 630 A', parafusos: 6, rosca: 'M10', material: 'Aço zincado', torque: 14 },
    { bucha: '15 kV, 24,2 kV e 36,2 kV: 630 A', parafusos: 6, rosca: 'M10', material: 'Aço inox (1)', torque: 10 },
    { bucha: '15 kV, 24,2 kV e 36,2 kV: 1000, 2000 e 3150 A. 52 kV: 1000 e 2000 A', parafusos: 6, rosca: 'M12', material: 'Aço zincado', torque: 16 },
    { bucha: '15 kV, 24,2 kV e 36,2 kV: 1000, 2000 e 3150 A. 52 kV: 1000 e 2000 A', parafusos: 6, rosca: 'M12', material: 'Aço inox (1)', torque: 14 },
    { bucha: '24,2 kV: 5000 A', parafusos: 10, rosca: 'M12', material: 'Aço inox (1)', torque: 16 },
  ],
  nota: '(1) As porcas em aço inox devem ser lubrificadas com óleo para aplicação dos torques.',
  obs: 'O cabeçalho da tabela está cortado na figura: a unidade do torque não aparece. A tabela só vai até 52 kV, então não cobre as buchas de 138 kV. Veja a unidade e os valores no manual do fabricante antes de apertar. Porcelana trinca com excesso.',
};

/** Figura 02 da folha 33. ang = graus no sentido horário a partir do topo (12 horas). */
export const SEQUENCIA_APERTO = {
  folha: 33, folhaEtapas: 32,
  etapas: [
    { pct: 30, texto: 'Apertar todos os estojos na sequência da numeração com 30% do torque final;' },
    { pct: 70, texto: 'Apertar todos os estojos na sequência da numeração com 70% do torque final;' },
    { pct: 100, texto: 'Apertar todos os estojos na sequência da numeração com 100% do torque final;' },
  ],
  flanges: [
    { furos: 4, pontos: [{ n: 1, ang: 0 }, { n: 2, ang: 180 }, { n: 3, ang: 90 }, { n: 4, ang: 270 }] },
    { furos: 6, pontos: [{ n: 1, ang: 0 }, { n: 2, ang: 180 }, { n: 3, ang: 60 }, { n: 4, ang: 240 }, { n: 5, ang: 120 }, { n: 6, ang: 300 }] },
    { furos: 10, pontos: [{ n: 1, ang: 0 }, { n: 2, ang: 180 }, { n: 3, ang: 288 }, { n: 4, ang: 108 }, { n: 5, ang: 216 }, { n: 6, ang: 36 }, { n: 7, ang: 252 }, { n: 8, ang: 72 }, { n: 9, ang: 324 }, { n: 10, ang: 144 }] },
  ],
  porque: 'Cada par de números fica em lados opostos. Assim a junta fecha por igual e a porcelana não recebe força de um lado só.',
};

/** Testes de contato com jumper. sensor = pontos no próprio sensor (null quando o documento só cita a régua). */
export const JUMPERS = [
  { id: 'j-oleo-alarme', nome: 'Temperatura do óleo alta', sensor: null, x1: ['X1-1', 'X1-2'], efeito: 'alarme', valor: '95 °C', folha: 17, peca: 'termometro-oleo' },
  { id: 'j-oleo-trip', nome: 'Temperatura do óleo muito alta', sensor: null, x1: ['X1-3', 'X1-4'], efeito: 'desligamento', valor: '105 °C', folha: 17, peca: 'termometro-oleo' },
  { id: 'j-enrol-alarme', nome: 'Temperatura do enrolamento alta', sensor: null, x1: ['X1-61', 'X1-62'], efeito: 'alarme', valor: '110 °C', folha: 17, peca: 'termometro-enrolamento' },
  { id: 'j-enrol-trip', nome: 'Temperatura muito alta (enrolamento)', sensor: null, x1: ['X1-63', 'X1-64'], efeito: 'desligamento', valor: '120 °C', folha: 17, peca: 'termometro-enrolamento', obs: 'O documento escreve "temperatura do óleo muito alta (120 °C)". Pela sequência dos bornes e pelos valores, deve ser do enrolamento. Confirme no diagrama.' },
  { id: 'j-fluxo-cdc', nome: 'Baixo fluxo de óleo no comutador', sensor: null, x1: ['X1-51', 'X1-52'], efeito: 'alarme', valor: null, folha: 17, peca: 'comutador', obs: 'Em geral, o relé de fluxo do comutador atua com fluxo alto (golpe de óleo) e desliga. O documento fala em alarme de baixo fluxo. Confirme a função no diagrama antes de fechar o contato.' },
  { id: 'j-nivel-1', nome: 'Nível de óleo máximo', sensor: ['3', '2'], x1: ['X1-21', 'X1-22'], efeito: 'alarme', valor: null, folha: 20, peca: 'indicador-nivel', obs: 'Os dois testes de nível aparecem como "nível máximo". Um deles deve ser o de nível mínimo. Confirme no diagrama qual é qual.' },
  { id: 'j-nivel-2', nome: 'Nível de óleo máximo (repetido no documento)', sensor: ['6', '5'], x1: ['X1-23', 'X1-24'], efeito: 'alarme', valor: null, folha: 20, peca: 'indicador-nivel', obs: 'Os dois testes de nível aparecem como "nível máximo". Um deles deve ser o de nível mínimo. Confirme no diagrama qual é qual.' },
  { id: 'j-alivio-alarme', nome: 'Válvula de alívio de pressão', sensor: ['13', '14'], x1: ['X1-31', 'X1-32'], efeito: 'alarme', valor: null, folha: 22, peca: 'valvula-alivio' },
  { id: 'j-alivio-trip', nome: 'Válvula de alívio de pressão', sensor: ['23', '24'], x1: ['X1-33', 'X1-34'], efeito: 'desligamento', valor: null, folha: 22, peca: 'valvula-alivio' },
  { id: 'j-gas-alarme', nome: 'Relé de gás', sensor: ['1', '3'], x1: ['X1-11', 'X1-12'], efeito: 'alarme', valor: null, folha: 22, peca: 'rele-gas' },
  { id: 'j-gas-trip', nome: 'Relé de gás', sensor: ['4', '6'], x1: ['X1-13', 'X1-14'], efeito: 'desligamento', valor: null, folha: 22, peca: 'rele-gas' },
];

/** Medição de ruído (folhas 25 a 28). Os 8 pontos são os da figura 10: AT em cima, BT embaixo, no sentido horário. */
export const RUIDO = {
  limite: 81, unidade: 'dB', folhas: '25 a 28',
  distancia: { normal: 0.3, maxima: 1, folha: '25 e 26' }, espacamentoMax: 1, minimoPosicoes: 6,
  altura: 'Metade da altura do equipamento, não ultrapassando 2,5 m. Com altura superior a 2,5 m: medir a 1/3 e a 2/3.',
  pontos: [{ n: 1, lado: 'AT' }, { n: 2, lado: 'AT' }, { n: 3, lado: 'AT' }, { n: 4, lado: 'direita' }, { n: 5, lado: 'BT' }, { n: 6, lado: 'BT' }, { n: 7, lado: 'BT' }, { n: 8, lado: 'esquerda' }],
  dados: [['Potência do transformador', '110 MVA'], ['Alta tensão', '138 kV'], ['Baixa tensão', '34,5 kV'], ['Conexão', 'YNyn0d1'], ['Corrente AT', '460,2 A'], ['Corrente BT', '1.840,8 A'], ['Tipo de refrigeração', 'ONAF'], ['Classe de isolamento', 'em branco no documento'], ['Peso óleo', '26.560 kg'], ['Peso total', '106380 kg']],
  obs: [
    'A folha 26 troca as palavras: ruído de fundo se mede com o transformador desenergizado, e o ruído dele com ele energizado.',
    'A folha 26 pede correção quando a diferença passa de 8 dB. Na prática geral é o contrário: com 8 dB ou mais o fundo quase não interfere, e a correção é para diferenças menores. Siga a NBR 7277.',
    'A figura mostra 8 pontos a 1 m um do outro. Este transformador tem peça de transporte com 6,8 m de comprimento, então a volta toda pede bem mais que 8 pontos para manter 1 m.',
    'A folha 25 dá 0,3 m (até 1 m por segurança), mas o formulário da folha 28 prevê 0,3 m e 2 m. Confirme na norma a distância com os ventiladores ligados.',
  ],
};

/** Fluxo da figura 03, folha 51. As duas linhas do meio levam à mesma ação. */
export const RESULTADOS_OLEO = [
  { teste: 'Queda da rigidez dielétrica', causa: ['Vazamento de partículas (carbono do CDC)'], acao: ['Filtragem do óleo', 'Reparar vazamentos'], folha: 51 },
  { teste: 'Quantidade de água', causa: ['Entrada de água', 'Envelhecimento do papel'], acao: ['Secagem do equipamento', 'Eliminação de vazamentos (gaxetas, selagem hermética de óleo)'], folha: 51 },
  { teste: 'Fator de potência e tensão interfacial', causa: ['Vazamento de partículas (carbono do CDC)'], acao: ['Recuperação do óleo'], folha: 51 },
  { teste: 'Acidez, fator de potência e tensão interfacial', causa: ['Envelhecimento do óleo'], acao: ['Recuperação do óleo'], folha: 51 },
  { teste: 'Quantidade de inibidor ou outro aditivo de óleo', causa: ['Aditivo sendo consumido'], acao: ['Realizar aditivação do óleo'], folha: 51 },
];

/** Linha do tempo para análise: título na folha 44, desenho na folha 45. */
export const FLUXO_ANALISE = [
  { etapa: 'Coleta', texto: 'Início da coleta pela manutenção', folha: 45 },
  { etapa: 'Laboratório', texto: 'Análise das amostras pelo laboratório', folha: 45, prazo: 'Laudo em média em 15 dias' },
  { etapa: 'Engenharia', texto: 'Recebimento dos laudos para análise', folha: 45 },
  { etapa: 'Parecer', texto: 'Emissão do parecer de engenharia', folha: 45 },
  { etapa: 'Comunicação', texto: 'Enviar o(s) parecer(es) e o(s) laudo(s) para as partes interessadas', folha: 45 },
  { etapa: 'Manutenção', texto: 'Anexar o(s) laudo(s) e parecer(es) na SS de coleta e encerrá-la', folha: 45 },
];

const fluxoInfo = (folha) => [
  { texto: 'Verifique a SS/OS aberta e agendada;', folha, foco: null },
  { texto: 'Ao preencher a ficha de coleta, manter a SS de coleta aberta;', folha, foco: null },
  { texto: 'Preencher o formulário eletrônico e enviar as amostras ao laboratório credenciado;', folha, foco: null },
  { texto: 'O prazo médio de emissão do Laudo pelo laboratório é de 15 dias;', folha, foco: null },
  { texto: 'Após a engenharia receber os laudos, tratar as informações, atualizar as informações no banco de dados, será emitido o Parecer Técnico;', folha, foco: null },
  { texto: 'Se o resultado for normal, anexa-se o Laudo e o Parecer da Engenharia na SS e encerra a SS de Coleta;', folha, foco: null },
  { texto: 'Se o resultado for de Alarme ou Crítico, é solicitado reamostragem e se o resultado se confirme as devidas ações serão tomadas.', folha, foco: 'oleo', cena: { vista: 'raiox' }, obs: 'O documento não traz os limites de Normal, Alarme e Crítico, nem o prazo para a nova amostra. Peça à engenharia.' },
];
// Passos iguais nas duas coletas (folhas 39 e 52)
const antesDaColeta = (f) => [
  { texto: 'Identificação: Verificar se o número de série do equipamento corresponde com o número da programação de amostragem, evitando assim, amostragem em equipamento errado;', folha: f, foco: 'placa' },
  { texto: 'Vazamentos: Verificar a estanqueidade da válvula de dreno do transformador (olhar se não tem nada vazando);', folha: f, foco: 'valvula-amostra' },
  { texto: 'Registros de dados: Anotar todos os dados do equipamento antes da amostragem como número de série, data, temperatura, condições ambientais, local da amostragem etc., na etiqueta de amostragem;', folha: f, foco: 'placa' },
  { texto: 'Limpeza: Limpe bem os pontos de amostragem para evitar contaminação.', folha: f, foco: 'valvula-amostra' },
  { texto: 'Pressão e Nível de Óleo: Verifique se o óleo não está sob pressão negativa antes de coletar.', folha: f, foco: 'valvula-amostra', dica: 'Pressão negativa é vácuo: em vez de o óleo sair, o ar entra. Bolha de ar no óleo de um transformador energizado pode causar falha interna.', obs: 'O documento não diz como verificar a pressão antes de abrir a válvula. Se houver sinal de vácuo, feche e consulte o manual antes de continuar.' },
  { texto: 'Verifique o nível de óleo do transformador.', folha: f, foco: 'indicador-nivel', cena: { nivel: 0.5 }, dica: 'Se o nível já está baixo, não retire óleo. Avise o líder.' },
  { texto: 'Pequenos Volumes: Garantir que a amostragem não comprometa a operação.', folha: f, foco: 'oleo', cena: { vista: 'raiox' } },
  { texto: 'Mangueiras: Use mangueiras novas ou lavadas com o óleo a ser amostrado.', folha: f, foco: 'valvula-amostra' },
  { texto: 'Volume de Ensaios: Ajuste o volume de óleo conforme o tipo de teste necessário.', folha: f, foco: null },
];
const OBS_VACUO = 'Inibir uma proteção com o transformador em serviço deixa o equipamento sem defesa. Isso só pode ser feito com autorização da engenharia e do COG, registro, e proteção reposta no fim. Na dúvida, desligue antes de coletar.';

export const PROCEDIMENTOS = [
  // ------------------------------------------------------------------ P1
  {
    id: 'P1', codigo: 'Procedimento 1', nome: 'Inspeção sensitiva', energizado: true,
    resumo: 'Ver, ouvir e anotar, com o transformador ligado.',
    aviso: 'Transformador energizado. Observe do chão, sem tocar. Dentro do painel há tensão: só olhe.',
    periodicidade: 'Trimestral', pessoal: '2 técnicos', horas: '16 h', hh: '32 HH', tipo: 'MP1', folhas: '7 a 10',
    objetivo: 'Verificar a integridade física do Transformador',
    condicoes: [CEU],
    epi: ['Protetor auricular.', 'Capacete de segurança;', 'Botas de segurança;', 'Vestimenta antichamas classe 2;', 'Cinto de segurança com talabarte;', 'Cone de sinalização;', 'Fita zebrada;', 'Etiquetas de sinalização;', 'Protetor solar.'],
    obsEpi: 'A lista não traz óculos nem luvas, embora a inspeção abra um painel com tensão. O cinto está na lista, mas nada nesta inspeção autoriza subir no transformador energizado. Defina na APR.',
    materiais: ['Smartphone ou tablet com o app de manutenção instalado.', 'Rádio de comunicação.', 'Chave de painel.', 'Binóculo.', 'Termo-higrômetro portátil.', 'Termômetro digital.', 'Sacos de lixo.'],
    documentos: DOCS, referencias: [...NORMAS, UNIFILAR, MANUAL],
    resumoFolha3: ['Verificar o nível de óleo;', 'Verificar a placa de identificação;', 'Verificar a sílica gel;', 'Verificar o comutador de carga;', 'Verificar as conexões elétricas;', 'Verificar ruído, alarmes ativos;', 'Verificar radiadores;', 'Verificar as buchas.', 'Verificar funcionamento normal dos sensores;', 'Verificar as condições internas do painel de comando;', 'Verificar funcionamento dos ventiladores;', 'Verificar o sistema de comando e controle dos ventiladores;', 'Verificar a identificação dos componentes.'],
    obsResumo: 'Na folha 3, esta seção tem o título "Inspeção visual no serviço auxiliar VCA", que é outro equipamento. O conteúdo é do transformador.',
    tabelas: [tabSilica(SILICA[0])],
    blocos: [
      { item: '8.1', titulo: 'Inspeção no transformador', passos: [
        { texto: 'Verificar no Scada a ausência de alarmes do transformador;', folha: 8, foco: null, dica: 'Comece na sala de controle. Um alarme ativo muda o plano da inspeção.' },
        { texto: 'Busque por ruídos e vibrações anormais no Transformador;', folha: 8, foco: 'nucleo', cena: { vista: 'raiox', fluxo: true }, dica: 'O zumbido constante vem do núcleo e é normal. Estalos, chiados ou mudança de som não são.' },
        { texto: 'Tanque de Compensação - verifique ausência de vazamentos e o funcionamento do indicador de nível;', folha: 8, figura: 'Figura 01 Indicador de nível de óleo', foco: 'conservador', cena: { nivel: 0.5 }, dica: 'Tanque de compensação, tanque de expansão e conservador são a mesma peça.' },
        { texto: 'Verifique ausência de vazamento no bujão de coleta de amostra de óleo;', folha: 8, foco: 'valvula-amostra', cena: { defeito: 'vazamento' }, dica: 'O 3D mostra um vazamento simulado.' },
        { texto: 'Verifique a Placa de identificação (Inox) limpa e legível;', folha: 8, foco: 'placa' },
        { texto: 'Verificar o estado da sílica gel do desumidificador de ar, deverá estar na cor azul ou laranja. Quanto mais saturada de umidade mais próxima da cor branca fica, o que requer a substituição;', folha: 8, foco: 'desumidificador', cena: { silica: 0 }, obs: 'Aqui o documento aceita azul ou laranja e diz que a sílica saturada fica branca. Na tabela da folha 10, a saturada é amarelo claro. Confirme o tipo de sílica do equipamento.' },
        { texto: 'Verifique em boas condições o Acionamento do Comutador;', folha: 8, foco: 'acionamento-comutador', dica: 'Só visual. Não abra nem gire a manivela com o equipamento em serviço.' },
        { texto: 'Verifique visualmente as condições das conexões a terra, os terminais e cabos de ligação, os tubos e as barras de ligação;', folha: 8, foco: 'aterramento' },
        { texto: 'Verificar limpeza, pintura e corrosão nas partes metálicas;', folha: 8, foco: 'tanque', cena: { defeito: 'oxidacao' }, dica: 'Oxidação simulada no 3D.' },
        { texto: 'Registrar as imagens no sistema de manutenção.', folha: 8, foco: null },
      ] },
      { item: '8.2', titulo: 'Vazamentos de óleo', passos: [
        { texto: 'Verifique se não existe vazamentos de Óleo mineral naftênico no tanque principal e nos acessórios; quando existir um vazamento de óleo nas soldas, devemos informar imediatamente ao líder.', folha: 8, foco: 'tanque', cena: { defeito: 'vazamento' } },
        { texto: 'Verifique ausência de vazamento de óleo nos radiadores, nos bujões na parte inferior dos radiadores, e aletas livres de obstrução ao fluxo natural de ar para resfriamento;', folha: 8, foco: 'radiadores' },
        { texto: 'Verifique a ausência de vazamentos nas buchas de baixa;', folha: 8, foco: 'bucha-bt' },
        { texto: 'Verifique se há vazamento na bucha de alta e o nível de óleo da bucha.', folha: 8, figura: 'Figura 02 Bucha de alta tensão (folha 9)', foco: 'bucha-at', dica: 'Use o binóculo, do chão. O visor de óleo fica no topo da bucha, no potencial de 138 kV.', obs: 'O desenho marca o nível a 20 °C, mas o documento não diz a partir de qual nível a bucha deve sair de serviço. Consulte o fabricante.' },
      ] },
      { item: '8.3', titulo: 'Sensores', passos: [
        { texto: 'Verificar visualmente o RELÉ MULTIFUNÇÃO, ausência de alarmes, tela frontal em boas condições de funcionamento;', folha: 9, foco: 'painel', cena: { caixa: true } },
        { texto: 'Verifique em boas condições o indicador magnético de nível de óleo;', folha: 9, foco: 'indicador-nivel' },
        { texto: 'Verifique em boas condições o Termômetro de óleo;', folha: 9, foco: 'termometro-oleo' },
        { texto: 'Verifique em boas condições o Termômetro de enrolamento.', folha: 9, foco: 'termometro-enrolamento' },
      ] },
      { item: '8.4', titulo: 'Painel de comando do Transformador', passos: [
        { texto: 'Verificar as condições internas de limpeza;', folha: 9, figura: 'Figura 03 Painel de Controle do Transformador', foco: 'painel', cena: { caixa: true }, dica: 'O painel tem 125 Vcc e circuitos dos TCs. Olhe sem tocar.' },
        { texto: 'Verificar a ausência de umidade, mofo, poeira, fezes de animais ou vestígios de insetos;', folha: 9, foco: 'painel', cena: { caixa: true } },
        { texto: 'Certificar da boa vedação do painel;', folha: 9, foco: 'painel' },
        { texto: 'Verificar visualmente os componentes sem indícios de aquecimento.', folha: 9, foco: 'painel', cena: { caixa: true } },
      ] },
      { item: '8.5', titulo: 'Ventilação', passos: [
        { texto: 'Verificar em boas condições os contatores auxiliares KA1, KA2 e relé temporizador KT1;', folha: 9, foco: 'painel', cena: { caixa: true } },
        { texto: 'Verificar em boas condições os mini disjuntores Q1, Q2, Q3, Q4 e Q5;', folha: 9, foco: 'painel', cena: { caixa: true }, obs: 'O desenho da folha 33 mostra também Q6, Q7 e Q9, além dos dispositivos DR1 e DR2, que o texto não cita. Verifique todos.' },
        { texto: 'Verificar em boas condições os disjuntores K101 a K118;', folha: 9, foco: 'painel', cena: { caixa: true }, obs: 'No desenho da folha 33 os disjuntores são Q101 a Q118. K101 a K118 são os contatores, citados no passo seguinte. Aqui parece erro de digitação.' },
        { texto: 'Verificar em bom estado de conservação os contatores K101 a K118, Chaves seletoras S21 e S22;', folha: 9, foco: 'painel', cena: { caixa: true }, dica: 'S21 escolhe manual ou remoto. S22 escolhe o grupo de ventiladores. Aqui só olhe: a manobra é do Procedimento 3.' },
        { texto: 'Verificar o acionamento da lâmpada interna e da tomada;', folha: 9, foco: 'painel', cena: { caixa: true } },
        { texto: 'Verificar o desumidificador R31 e R32;', folha: 10, foco: 'painel', cena: { caixa: true }, dica: 'R31 e R32 são do painel. Não confunda com o desumidificador de sílica do conservador.' },
        { texto: 'Verificar as réguas de bornes sem sinais de aquecimento, se não há algum cabo desconectado e sem etiqueta de aviso;', folha: 10, foco: 'painel', cena: { caixa: true } },
        { texto: 'Buscar por ruídos ou vibrações nos moto ventiladores M101 a M118;', folha: 10, figura: 'Figura 04 Motoventilador', foco: 'ventiladores', cena: { ventilacao: 3 }, dica: 'Eles podem partir sozinhos a qualquer momento. Mantenha mãos e roupa longe das grades.' },
      ] },
      { item: '8.6', titulo: 'Desumidificador de ar', passos: [
        { texto: 'Verifique a coloração da sílica gel. O estado da carga de sílica-gel deve ser avaliado pela sua coloração através dos visores.', folha: 10, foco: 'desumidificador', cena: { silica: 0 } },
        { texto: 'Quando em estado ativo predomina a coloração laranja, de aspecto cristalino.', folha: 10, foco: 'desumidificador', cena: { silica: 0 } },
        { texto: 'Devido à absorção de umidade, a sílica-gel altera sua coloração conforme descrito abaixo. Laranja: seca. Amarelo: aproximadamente 20 % de umidade absorvida. Amarelo claro: 100 % de umidade absorvida (saturada).', folha: 10, foco: 'desumidificador', cena: { silica: 1 }, dica: 'O 3D mostra a sílica saturada, para você treinar o olho.', obs: OBS_SILICA },
        { texto: 'Verificar o nível de óleo do copo inferior, seu aspecto sem sujeiras ou alteração na coloração.', folha: 10, foco: 'desumidificador', dica: 'O óleo do copo é um selo: filtra a poeira e só deixa o ar passar quando o transformador respira.' },
      ] },
      { item: '8.7', titulo: 'Aterramento', passos: [{ texto: 'Verificar o aterramento do transformador a malha de terra da Usina.', folha: 10, foco: 'aterramento' }] },
      { item: '8.8', titulo: 'Limpeza', passos: [
        { texto: 'Verificar, com o binóculo, acúmulo de depósitos nas porcelanas das buchas.', folha: 10, foco: 'bucha-at', cena: { defeito: 'sujeira' }, dica: 'Sujeira simulada no 3D. Com o equipamento ligado, não limpe: registre.' },
        { texto: 'Verificar acúmulo de depósitos nos radiadores.', folha: 10, foco: 'radiadores', cena: { defeito: 'sujeira' } },
        { texto: 'Verificar o estado da pintura, o aspecto dos aparelhos de controle, medição e dos acessórios em geral.', folha: 10, foco: 'tanque', cena: { defeito: 'oxidacao' } },
      ] },
      { item: '8.9', titulo: 'Identificação', passos: [
        { texto: 'Verificar identificação dos sensores e componentes;', folha: 10, foco: 'rele-gas', cena: { rotulos: true } },
        { texto: 'Verificar tags de identificação dos cabos.', folha: 10, foco: 'painel', cena: { caixa: true } },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P2
  {
    id: 'P2', codigo: 'Procedimento 2', nome: 'Inspeção termográfica', energizado: true,
    resumo: 'Procurar pontos quentes com o termovisor.',
    aviso: 'Transformador energizado e com carga. Termografia se faz à distância, sem encostar.',
    periodicidade: 'Semestral', pessoal: '2 técnicos', horas: '16 h', hh: '32 HH', tipo: 'MP1', folhas: '11 e 12',
    objetivo: 'Detectar problemas precoces que causam o aumento da temperatura no Transformador',
    condicoes: [CEU, 'Verifique a carga do transformador, não executar atividade se estiver abaixo de 70%.'],
    epi: ['Capacete de segurança.', 'Botas de segurança.', 'Perneira.', 'Luvas de eletricista e segurança.', 'Óculos de segurança escuro.', 'Protetor solar.', 'Vestimenta antichama classe 2.'],
    materiais: ['Smartphone ou tablet com o app de manutenção instalado;', 'Termovisor;', 'Rádio de comunicação;', 'Caixa de ferramenta;', '1 caneta esferográfica.'],
    documentos: DOCS, referencias: [...NORMAS, UNIFILAR, MANUAL, 'Dimensões externas, transformador 110 MVA', 'Detalhes dos acessórios, transformador 110 MVA', 'Catálogos, transformador 110 MVA', 'Diagrama elétrico, transformador 110 MVA', 'Placa de identificação, transformador 110 MVA'],
    resumoFolha3: ['Realizar as imagens térmicas de todo o transformador buscando e registrando os pontos mais quentes encontrados'],
    blocos: [
      { item: '8.1', titulo: 'Inspeção Termográfica do transformador', passos: [
        { texto: 'Verificar o transformador elevador de 138kV com carga nominal acima de 70%;', folha: 12, foco: null, cena: { termo: true, carga: 0.75 }, obs: 'O transformador tem três potências (70, 90 e 110 MVA). O documento não diz sobre qual delas contar os 70%. Anote a carga e o estágio de ventilação no momento da foto.' },
        { texto: 'Realize as imagens térmicas de todo o transformador buscando e registrando os pontos mais quentes encontrados;', folha: 12, foco: null, cena: { termo: true, carga: 0.75, rotacao: true }, dica: 'É normal o topo ficar mais quente que a base, porque o óleo quente sobe. As cores do modelo ensinam a leitura, não são temperaturas reais.' },
        { texto: 'Buscar por superaquecimento local em conectores das buchas de alta tensão. Com corrente nominal máxima, normalmente a temperatura do terminal externo da bucha é cerca de 35 a 45ºC superior à do ar ambiente. Temperaturas significativamente mais altas, especialmente com carga de corrente mais baixa, podem ser indício de más ligações.', folha: 12, foco: 'bucha-at', cena: { termo: true, quente: 'bucha-at', carga: 0.75 }, dica: 'Ponto quente simulado. Compare sempre as três fases: a diferente é a suspeita.', obs: 'O documento só dá referência para as buchas de alta. Não há limite para as buchas de baixa, radiadores e tanque. Use a comparação entre fases, o histórico e o manual.' },
        { texto: 'Os valores de temperatura encontrados deverão ser registrados e armazenados para histórico do equipamento.', folha: 12, figura: 'Figura 01 Transformador 110MVA', foco: null, cena: { termo: true } },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P3
  {
    id: 'P3', codigo: 'Procedimento 3', nome: 'Preventiva elétrica', energizado: false,
    resumo: 'Sensores, contatos, ventilação, isolamento, relação e ruído.',
    aviso: 'Transformador desenergizado, testado e aterrado. O painel continua com tensão auxiliar durante os testes. A medição de ruído é a exceção: é feita com ele energizado.',
    periodicidade: 'Trienal', pessoal: '2 técnicos', horas: '24 h', hh: '48 HH', tipo: 'MP3', folhas: '13 a 28',
    objetivo: 'Verificar a integridade dos componentes do Transformador',
    condicoes: [CEU, UMIDADE],
    obsCondicoes: 'O primeiro passo exige ausência de energia, mas as condições desta seção não citam abertura, bloqueio, teste de tensão nem aterramento. Siga a sequência das condições do Procedimento 4 (folha 29) e o que o COG orientar.',
    epi: ['Capacete de segurança.', 'Botas de segurança.', 'Perneira.', 'Luvas de eletricista e segurança.', 'Óculos de segurança escuro.', 'Protetor solar.', 'Vestimenta antichama classe 2.'],
    obsEpi: 'A lista tem escada nos materiais, mas não tem cinto com talabarte. Faltam também protetor auricular, aterramento temporário e cadeados de bloqueio, que aparecem no Procedimento 4.',
    materiais: ['Smartphone ou tablet com o app de manutenção instalado;', 'Rádio de comunicação;', 'Chave de painel;', 'Toalhas industriais;', 'Tinta anticorrosiva específica para o transformador (do fabricante);', 'Pincel;', 'Tambor ou galão para óleo isolante;', 'Kit de emergência para contenção de óleo;', 'Detector de tensão 500V a 34,5kV;', 'Decibelímetro;', 'Megômetro;', 'Maleta de ferramentas para manutenção elétrica;', 'Termo-higrômetro portátil;', 'Termômetro digital;', 'Torquímetro de estalo 2 a 25Nm com encaixe 9 x 12mm;', 'Torquímetro de estalo 20 a 100Nm com encaixe 9x12mm;', 'Torquímetro de estalo 40 a 200Nm com encaixe 14x18mm;', 'Torquímetro axial com sistema de escape, 1 a 6 ou 4 a 9Nm com encaixe sextavado 1/4”, com bits fenda simples 8mm;', 'Escada;', 'Sacos de lixo;', 'Panos limpos ou toalhas industriais;', 'Álcool Isopropílico;', 'Espanador;', 'Sacos de lixo.'],
    obsMateriais: `${OBS_DETECTOR} A lista também não traz itens usados nos passos: multímetro, jumpers, sílica-gel, óleo isolante para o copo, aspirador de pó, medidor de relação (TTR) ou fonte e voltímetro.`,
    documentos: DOCS, referencias: [...NORMAS, 'Manual de comissionamento, transformador PCS', 'Manual do transformador 7.000 kVA 34,5/0,8 kV'],
    obsReferencias: 'Os dois manuais citados são do transformador de 7.000 kVA 34,5/0,8 kV, que é outro equipamento. Use o manual do transformador de 110 MVA e o diagrama elétrico dele.',
    resumoFolha3: ['Inspeção na parte externa: Inspeção na busca por vazamentos, trincas; Verificar o estado da pintura, se há oxidações;', 'Comutador de TAP: Verificar se há vazamentos; Verificar a posição no SCADA e no Controlador do Trafo;', 'Controle de temperatura: Verificar o estado de conservação do Controlador; Verificar o nível de tensão de alimentação; Forçar sinais de alarme e desligamento e verificar a presença destes no SCADA; Ligar manualmente os moto ventiladores e buscar por ruídos e vibrações.', 'Módulo de entradas e saídas digitais: Verificar o estado de conservação externo do relé; Verificar a tensão de alimentação em 125VCC nos pontos 03 e 04 do relé ou disjuntor Q9 (no painel).', 'Termômetro do enrolamento: Verifique o estado externo; Verificar a temperatura do enrolamento do transformador no termômetro; Comparar com os dados da placa de identificação do transformador; Verifique o estado do termômetro do enrolamento.', 'Termômetro do óleo: Verifique se está funcionando adequadamente; Verifique o isolamento e a resistência.', 'Desumidificador de ar: Verifique a coloração da sílica gel; Verifique o nível de óleo na parte inferior do purificador.', 'Indicador magnético de nível de óleo: Verificar o nível de óleo isolante; Testar os contatos enviando sinais de alarme e trip para o SCADA;', 'Radiadores: Buscar por vazamentos, oxidações e danos aparentes.', 'Buchas de alta e baixa tensão: Verifique a integridade das buchas; Nível de óleo da de alta;', 'Válvula de alívio de pressão: Verificar o estado externo da válvula e se não está atuada; Testar os contatos enviando sinais de alarme e trip para o SCADA;', 'Relé de gás: Verifique o estado externo, a limpeza e se há indícios de vazamentos; Testar os contatos enviando sinais de alarme e trip para o SCADA;', 'Painel de comando: Buscar por danos na vedação do painel; A conservação interna dos componentes.', 'Medição de isolamento dos enrolamentos: Medir a resistência de isolamento com um Megôhmetro os enrolamentos e a conexão a terra.', 'Ensaio de relação de transformação: Verificar a Relação de Transformação do Transformador Elevador.', 'Identificação: Verificar se a identificação dos componentes do quadro, cabos, réguas de bornes estão conforme projeto.', 'Nível de ruído: Medir com decibelímetro o nível de ruído do transformador.', 'Limpeza: Realizar a limpeza externa do Trafo; Limpar os isoladores das buchas.'],
    folhaResumo: '4 e 5',
    obsResumo: 'O resumo da folha 5 pede testar alarme e trip do indicador de nível, mas a folha 20 só traz dois testes de alarme.',
    tabelas: [
      tabSilica(SILICA[1]),
      { titulo: 'Características da sílica-gel (folha 19)', folha: 19, colunas: ['Propriedade', 'Unidade', 'Valor'], linhas: [['Granulometria', 'mm', '2,5 – 6,0'], ['Densidade aparente', 'g/cm³', '0,7'], ['Capacidade de adsorção a 20 % UR e 25 °C, mín.', '%', '10'], ['Capacidade de adsorção a 50 % UR e 25 °C, mín.', '%', '23'], ['Umidade residual', '%', '< 2'], ['Área superficial BET', 'm²/g', '800'], ['Volume de poros', 'ml/g', '0,4'], ['Diâmetro médio do poro', 'Å', '20'], ['pH (10 % suspensão aquosa)', '-', '3,0']], obs: 'A plaqueta fotografada na mesma folha indica 2 kg de sílica com grão de 4 a 8 mm, diferente dos 2,5 a 6,0 mm da tabela. Compre pela plaqueta do seu equipamento.' },
      { titulo: 'Testes de contato com jumper', folha: '17, 20 e 22', colunas: ['O que simula', 'No sensor', 'Na régua', 'Efeito esperado', 'Valor'], linhas: JUMPERS.map((j) => [j.nome, j.sensor ? j.sensor.join(' e ') : '-', j.x1.join(' e '), j.efeito === 'alarme' ? 'Alarme' : 'Desligamento (TRIP)', j.valor || '-']), obs: 'Os testes de desligamento só com o transformador fora de serviço e o COG avisado. Um jumper esquecido deixa a proteção falsa.' },
      { titulo: 'Ligação do megôhmetro', folha: 23, colunas: ['Resistência entre', 'LINE', 'GUARD', 'EARTH'], linhas: [['AT-BT', 'AT', 'Carcaça', 'BT'], ['AT – Carcaça', 'AT', 'BT', 'Carcaça'], ['BT – Carcaça', 'BT', 'AT', 'Carcaça']], obs: 'A figura da folha 24 mostra LINE na baixa e EARTH na alta, o contrário da tabela. Escolha uma ligação, anote e repita sempre a mesma para poder comparar.' },
      { titulo: 'Dados para a medição de ruído', folha: 25, colunas: ['Dado', 'Valor'], linhas: RUIDO.dados, obs: 'O peso total da folha 25 (106380 kg) não bate com a placa da folha 15, em que as parcelas somam 108.360 kg. A classe de isolamento está em branco.' },
      { titulo: 'Anexo D: relatório de ensaio para medição de nível de ruído', folha: '27 e 28', colunas: ['Parte', 'O que preencher'], linhas: [['Identificação', 'Nº do contrato, fabricante, local e data da medição, local de fabricação, norma aplicada'], ['Transformador', 'Nº de série, MVA, tensões nominais, ligações, derivações'], ['Instrumento', 'Fabricante, tipo, nº de série, tipo e nº de série do microfone, dados de calibração'], ['Condições de ensaio', 'Tensão de excitação, frequência, posição de derivação'], ['Nível de potência acústica ponderada na escala A', 'Transformador sem ou com equip. de refrigeração, equip. de refrigeração sem transformador, transformador seco sem ou com cubículo (excluir o não aplicável)'], ['Posições 1 a 48', 'Em dB: 1 ruído do equipamento, 2 ruído do ambiente, 3 ruído corrigido do equipamento'], ['Correção ambiental K', 'Área da superfície efetiva para medidas a 0,3 m e a 2 m da superfície de irradiação, em m²']] },
    ],
    blocos: [
      { item: '9.1', titulo: 'Inspeção no transformador', passos: [
        { texto: 'Após verificar ausência de energia, fazer uma inspeção geral no transformador;', folha: 16, foco: null, dica: 'Ausência de energia se verifica na alta e na baixa, com detector testado antes e depois.', obs: 'Esta seção não descreve como desligar, bloquear, testar e aterrar. Use as condições do Procedimento 4 (folha 29). O detector listado só vai até 34,5 kV. E o título na folha 16 diz "150KVA": o equipamento é de 110 MVA.' },
        { texto: 'Verifique se não existe vazamentos de óleo;', folha: 16, foco: 'tanque', cena: { defeito: 'vazamento' } },
        { texto: 'Verifique se não existe vazamentos nas juntas, e se existir, refaça o aperto naquela região conforme indicação do torque no item descrição técnica deste procedimento;', folha: 16, foco: 'tanque', cena: { defeito: 'vazamento' }, obs: OBS_TORQUE_REF },
        { texto: 'Verifique se as conexões a terra, os terminais e cabos de ligação, os tubos e as barras de ligação etc. Se estão posicionados corretamente e suficientemente apertados.', folha: 16, foco: 'aterramento' },
        { texto: 'Verificar limpeza, pintura e corrosão nas partes metálicas;', folha: 16, foco: 'tanque', cena: { defeito: 'oxidacao' } },
        { texto: 'Verificar se há algum vazamento mediante uma inspeção visual em todo o perímetro do equipamento;', folha: 16, foco: 'tanque', cena: { rotacao: true } },
        { texto: 'Quando existir um vazamento de óleo em qualquer junta/gaxeta, refaça o ajuste e o reaperto dos parafusos e conexões conforme o torque recomendado nas descrições técnicas deste procedimento.', folha: 16, foco: 'tanque', cena: { defeito: 'vazamento' }, obs: OBS_TORQUE_REF },
        { texto: 'Caso o vazamento continue, devemos informar o fabricante.', folha: 16, foco: 'tanque', cena: { defeito: 'vazamento' } },
        { texto: 'Quando existir um vazamento de óleo nas soldas, devemos informar imediatamente ao líder.', folha: 16, foco: 'tanque', cena: { defeito: 'vazamento' }, dica: 'Vazamento em solda não se resolve com aperto.' },
        { texto: 'Verifique se existem pontos de oxidação: Se encontrado, remova a oxidação e pinte novamente a zona oxidada com tinta anticorrosão específica do transformador, do fabricante.', folha: 16, foco: 'tanque', cena: { defeito: 'oxidacao' } },
      ] },
      { item: '9.2', titulo: 'Comutador de TAP', passos: [
        { texto: 'Verificar se há vazamentos de óleo no flange do Comutador de Taps;', folha: 16, foco: 'comutador', cena: { vista: 'raiox' } },
        { texto: 'Realizar a limpeza externa com pano úmido;', folha: 16, foco: 'acionamento-comutador' },
        { texto: 'Verificar se a posição indicada no local é a mesma indicada no sistema de Controle (SCADA). Há 17 posições e a posição K intermediária;', folha: 16, figura: 'Figura 02 – Comutador de TAPs', foco: 'acionamento-comutador', cena: { tap: 9 }, dica: 'K é o passo do meio da posição 9: 9A, 9B (K) e 9C. A tensão é a mesma nas três, 138 kV.' },
      ] },
      { item: '9.3', titulo: 'Monitor de temperatura do transformador', intro: 'O transformador está fora de serviço, mas o painel precisa estar alimentado para estes testes. Há risco de choque.', passos: [
        { texto: 'Verifique o display do Monitor de temperatura em boas condições de uso;', folha: 17, figura: 'Figura 03 – Controlador de Temperatura (folha 18)', foco: 'painel', cena: { caixa: true } },
        { texto: 'Verifique as teclas e a limpeza externa do Monitor;', folha: 17, foco: 'painel', cena: { caixa: true } },
        { texto: 'Navegar pelas teclas e checar as grandezas monitoradas, registrar os valores encontrados para histórico de manutenção do transformador de temperatura do óleo de enrolamento de baixa e de alta tensão;', folha: 17, foco: 'painel', cena: { caixa: true }, dica: 'São três leituras: óleo, enrolamento de baixa e enrolamento de alta.' },
        { texto: 'Verifique com o multímetro, nos pontos A01 e A02 tensão de alimentação, em 125 VCC;', folha: 17, foco: 'painel', cena: { caixa: true }, dica: '125 Vcc dá choque grave. Escala correta no multímetro e luvas.' },
        { texto: 'Na régua X1, com um jumper, fechar os pontos X1-1 e 2 e verificar alarme de temperatura do óleo alta (95° C);', folha: 17, foco: 'termometro-oleo', cena: { alerta: 'termometro-oleo' }, dica: DICA_JUMPER },
        { texto: 'Na régua X1, com um jumper, fechar os pontos X1-3 e 4 e verificar evento de desligamento (TRIP) por temperatura do óleo muito alta (105° C);', folha: 17, foco: 'termometro-oleo', cena: { alerta: 'termometro-oleo' }, obs: OBS_TRIP },
        { texto: 'Na régua X1, com um jumper, fechar os pontos X1-61 e 62 e verificar alarme de temperatura do enrolamento alta (110° C);', folha: 17, foco: 'termometro-enrolamento', cena: { alerta: 'termometro-enrolamento' }, dica: DICA_JUMPER },
        { texto: 'Na régua X1, com um jumper, fechar os pontos X1-63 e 64 e verificar evento de desligamento (TRIP) por temperatura do óleo muito alta (120° C);', folha: 17, foco: 'termometro-enrolamento', cena: { alerta: 'termometro-enrolamento' }, obs: `O texto diz "temperatura do óleo", mas o óleo já desliga em 105 °C e os bornes 61 a 64 são do enrolamento. Deve ser temperatura do enrolamento muito alta. Confirme no diagrama. ${OBS_TRIP}` },
        { texto: 'Na régua X1, com um jumper, fechar os pontos X1-51 e 52 e verificar alarme de baixo fluxo de óleo no comutador;', folha: 17, foco: 'comutador', cena: { vista: 'raiox', alerta: 'comutador' }, obs: 'Em geral, o relé de fluxo do comutador atua com fluxo alto (golpe de óleo) e desliga o transformador. O documento fala em alarme de baixo fluxo. Confirme a função no diagrama antes de fechar o contato.' },
        { texto: 'Passar a chave S21 para MANUAL;', folha: 17, foco: 'painel', cena: { caixa: true }, dica: 'Anote a posição original da S21 e da S22 antes de mexer.' },
        { texto: 'Passar a chave S22 para ONAF I e verificar o grupo 1 de ventiladores entrar em funcionamento;', folha: 17, foco: 'ventiladores', cena: { ventilacao: 1 }, dica: 'Antes de ligar, confirme que não há ninguém nem ferramenta perto das hélices.' },
        { texto: 'Passar a chave S22 para ONAF II e verificar o grupo 2 de ventiladores entrar em funcionamento;', folha: 17, foco: 'ventiladores', cena: { ventilacao: 2 } },
        { texto: 'Passar a chave S22 para ONAF I + II e verificar todos os ventiladores entrar em funcionamento.', folha: 17, foco: 'ventiladores', cena: { ventilacao: 3 }, dica: 'Conte: são 18 motoventiladores, M101 a M118.' },
        { texto: 'Verifique ausência de ruídos e vibrações anormais nos moto ventiladores;', folha: 17, foco: 'ventiladores', cena: { ventilacao: 3 } },
        { texto: 'Retorne a chave S22 para Desligado;', folha: 17, foco: 'painel', cena: { caixa: true, ventilacao: 0 } },
        { texto: 'Retorne a chave S21 para Remoto;', folha: 17, foco: 'painel', cena: { caixa: true }, dica: 'Esquecer a S21 em MANUAL pode deixar os ventiladores parados com o óleo quente.', obs: 'Confirme no diagrama se, com S22 em Desligado e S21 em Remoto, a partida automática dos ventiladores fica liberada.' },
        { texto: 'Execute um comando de SUBIR TAP e verifique no SCADA a alteração;', folha: 17, foco: 'acionamento-comutador', cena: { tap: 10 }, dica: 'No 3D, subir vai da posição 9 para a 10.', obs: 'O documento não diz se "subir" aumenta o número da posição ou a tensão. Neste comutador, número maior é tensão menor na alta. Confira o sentido no local.' },
        { texto: 'Execute um comando de BAIXAR TAP e verifique no SCADA a alteração;', folha: 17, foco: 'acionamento-comutador', cena: { tap: 9 }, dica: 'No fim, a posição deve ser a mesma do começo, no local e no SCADA.' },
        { texto: 'Obs. Há 17 posições e a posição intermediária K.', folha: 17, foco: 'acionamento-comutador', cena: { tap: 9 } },
      ] },
      { item: '9.4', titulo: 'Módulo de entradas e saídas digitais', passos: [
        { texto: 'Verificar o estado de conservação externo do relé;', folha: 18, foco: 'painel', cena: { caixa: true } },
        { texto: 'Verificar a tensão de alimentação em 125VCC nos pontos 03 e 04 do relé ou disjuntor Q9 (no painel).', folha: 18, foco: 'painel', cena: { caixa: true } },
      ] },
      { item: '9.5', titulo: 'Termômetro do óleo', passos: [
        { texto: 'Verifique se está funcionando adequadamente.', folha: 18, foco: 'termometro-oleo', dica: 'Compare com a leitura do monitor. Diferença grande indica problema em um dos dois.' },
        { texto: 'Verifique o isolamento e a resistência. Todos os contatos deverão funcionar de forma adequada e a resistência de isolamento deverá ser superior a 2 MΩ.', folha: 18, foco: 'termometro-oleo', obs: 'O documento não diz a tensão do megôhmetro para este teste. Tensão alta demais queima os contatos e o monitor. Desligue os fios do monitor e siga o manual do instrumento.' },
        { texto: 'Ensaiar a termo resistência PT100 do termômetro de óleo variando a saída de 0 a 1 mA/4 a 20 mA;', folha: 18, foco: 'termometro-oleo', obs: 'Um PT100 varia em ohms (100 Ω a 0 °C). A saída em mA é do transdutor ligado a ele. O documento não diz qual das duas faixas o equipamento usa nem a tolerância.' },
        { texto: 'Acionar os contatos tipo microchaves (NAF) independentes e verificar os alarmes/sinalizações correspondentes gerados no monitor de temperatura do transformador e SCADA.', folha: 18, foco: 'termometro-oleo', cena: { alerta: 'termometro-oleo' }, obs: 'Entre esses contatos há um de desligamento. Só acione com o transformador fora de serviço e o COG avisado.' },
      ] },
      { item: '9.6', titulo: 'Termômetro do enrolamento', intro: 'Verifique as seguintes características:', passos: [
        { texto: 'Indicador do termômetro.', folha: 18, foco: 'termometro-enrolamento' },
        { texto: 'Valor da resistência.', folha: 18, foco: 'termometro-enrolamento', obs: 'O documento não dá o valor esperado. Compare com o comissionamento ou com o manual do instrumento.' },
        { texto: 'Resistência de isolamento.', folha: 18, foco: 'termometro-enrolamento' },
        { texto: 'Transformador de corrente.', folha: 18, foco: 'tcs', cena: { vista: 'corte' }, dica: 'A imagem térmica usa TCs próprios (9 e 10 da placa). Com corrente no primário, o secundário nunca pode ficar aberto.' },
        { texto: 'Todos os contatos deverão funcionar de forma adequada e a resistência de isolamento deverá ser superior a 2 MΩ.', folha: 18, foco: 'termometro-enrolamento', cena: { alerta: 'termometro-enrolamento' } },
      ] },
      { item: '9.7', titulo: 'Desumidificador de ar', passos: [
        { texto: 'Verifique a coloração da sílica gel. O estado da carga de sílica-gel deve ser avaliado pela sua coloração através dos visores.', folha: 18, foco: 'desumidificador', cena: { silica: 0 } },
        { texto: 'Quando em estado ativo predomina a coloração laranja, de aspecto cristalino.', folha: 18, foco: 'desumidificador', cena: { silica: 0 } },
        { texto: 'Devido à absorção de umidade, a sílica-gel altera sua coloração conforme descrito abaixo. Azul escura: seca. Azul clara: aproximadamente 20 % de umidade absorvida. Esbranquiçada: 100 % de umidade absorvida (saturada).', folha: 18, foco: 'desumidificador', cena: { silica: 1 }, obs: `O passo anterior fala em laranja e esta tabela fala em azul. ${OBS_SILICA}` },
        { texto: 'A quantidade usualmente utilizada é na proporção de 0,35 kg de sílica-gel para cada 1000 kg de óleo, com durabilidade estimada de 6 meses.', folha: 19, figura: 'Figura 12 – Desumidificador de ar', foco: 'desumidificador', obs: 'Com 26.560 kg de óleo, a proporção dá cerca de 9,3 kg de sílica. A plaqueta fotografada na mesma folha indica 2 kg. E a durabilidade de 6 meses não combina com troca só na preventiva trienal (folha 35): troque pela cor, não pela data.' },
        { texto: 'Na base há a Placa de Identificação com a indicação de sílica gel que é utilizada.', folha: 19, figura: 'Figura 14 – Placa de Identificação do Desumidificador de ar', foco: 'desumidificador' },
        { texto: 'Procedimento para substituição da Sílica Gel: 1 - Preencher o secador de ar com sílica-gel deixando ±10 % de espaço vazio para a dilatação da sílica-gel.', folha: 19, figura: 'Figura 15 Reposição da sílica Gel (folha 20)', foco: 'desumidificador', cena: { silica: 0 }, dica: 'Evite respirar o pó. Sílica azul comum contém cloreto de cobalto, que é tóxico: consulte a FISPQ.', obs: 'O texto começa pelo enchimento. Os passos de retirar o secador, abrir e esvaziar aparecem só nos desenhos da figura 15.' },
        { texto: '2 - Instalar o secador de ar na tubulação de respiro do tanque de expansão (conservador) na posição vertical.', folha: 19, figura: 'Figura 13 – Desumidificador de ar', foco: 'desumidificador' },
        { texto: '3 - Colocar óleo isolante no reservatório de óleo (selo hidráulico) até a marcação do nível indicado no mesmo.', folha: 19, foco: 'desumidificador' },
        { texto: 'Verifique o nível de óleo na parte inferior do purificador. Efetue a limpeza externa com um pano limpo. Para a limpeza e reposição do óleo, desrosquear o copo de policarbonato.', folha: 20, figura: 'Figura 16 Copo de óleo', foco: 'desumidificador', dica: 'A linha vermelha do copo é o nível. Não use solvente no policarbonato: ele racha.' },
      ] },
      { item: '9.8', titulo: 'Indicador magnético de nível de óleo', passos: [
        { texto: 'Verificar o nível de óleo isolante do tanque mediante uma inspeção visual indicado pelo instrumento.', folha: 20, figura: 'Figura 06 - Indicador de nível', foco: 'indicador-nivel', cena: { nivel: 0.5 } },
        { texto: 'Se muito próximo do nível mínimo, necessário programar reposição e fazer inspeção minuciosa por vazamentos.', folha: 20, foco: 'indicador-nivel', cena: { nivel: 0.15 }, dica: 'O 3D mostra o nível baixo de propósito.' },
        { texto: 'Verifique o estado externo.', folha: 20, foco: 'indicador-nivel' },
        { texto: 'Teste o funcionamento do componente: Fechar um jumper entre os pontos 3 e 2 do sensor (ou na régua X1-21 e 22) e verifique alarme de nível máximo no SCADA;', folha: 20, foco: 'indicador-nivel', cena: { nivel: 0.9, alerta: 'indicador-nivel' }, dica: DICA_JUMPER, obs: 'Os dois testes de nível aparecem no documento como "nível máximo". Um deles deve ser o de nível mínimo. Confirme no diagrama qual par é qual.' },
        { texto: 'Fechar um jumper entre os pontos 6 e 5 (ou na régua X1-23 e 24) do sensor e verifique alarme de nível máximo no SCADA;', folha: 20, foco: 'indicador-nivel', cena: { alerta: 'indicador-nivel' }, obs: 'Repete "nível máximo", igual ao passo anterior. Provavelmente um dos dois é nível mínimo. Além disso, a folha 5 pede testar também o trip deste sensor, e nenhum passo faz isso.' },
      ] },
      { item: '9.9', titulo: 'Radiador, elementos de fixação e Tanque', passos: [
        { texto: 'Verifique se há vazamento de óleo no sistema de resfriamento, faça uma inspeção visual nos radiadores, flanges de conexão e válvulas do sistema de resfriamento.', folha: 21, foco: 'radiadores', cena: { defeito: 'vazamento' } },
        { texto: 'Quando existir um vazamento de óleo em qualquer junta/gaxeta, refaça o ajuste e o reaperto conforme indicação de torque na descrição técnica deste procedimento.', folha: 21, foco: 'radiadores', cena: { defeito: 'vazamento' }, obs: OBS_TORQUE_REF },
        { texto: 'Verifique se existem contaminações / oxidações nas aletas do radiador, limpe a superfície aletada, se necessário repinte as áreas afetadas.', folha: 21, foco: 'radiadores', cena: { defeito: 'oxidacao' } },
        { texto: 'Se os danos forem muito severos, informe o fabricante e o líder imediato.', folha: 21, foco: 'radiadores' },
        { texto: 'Verifique se existem contaminações/oxidação sobre a superfície do tanque;', folha: 21, foco: 'tanque', cena: { defeito: 'oxidacao' } },
        { texto: 'Inspecione visualmente a parte externa, verifique as conexões dos cabos.', folha: 21, foco: 'bucha-bt' },
      ] },
      { item: '9.10', titulo: 'Buchas', passos: [
        { texto: 'Verifique a integridade do corpo da bucha em porcelana sólida e se não existem trincas e/ ou peças quebradas.', folha: 21, figura: 'Figura 07- Bucha de alta tensão', foco: 'bucha-at' },
        { texto: 'As buchas são seladas e a estanqueidade testada na fábrica. Se existir algum tipo de vazamento, peça quebrada, ou qualquer outro defeito, devemos informar ao líder da usina imediatamente.', folha: 21, foco: 'bucha-at' },
        { texto: 'Verifique o nível de óleo e registre através de imagem, carregando no sistema de manutenção para histórico de manutenção do equipamento. A mudança de nível de óleo é de aproximadamente 6 mm a cada 10 °C.', folha: 21, foco: 'bucha-at', dica: 'Anote a temperatura junto com a foto. Sem ela, o nível não pode ser comparado.' },
        { texto: 'Limpeza da superfície do isolador. ATENÇÃO: Evite a presença de solvente na junta e nas uniões de porcelana da bucha.', folha: 21, foco: 'bucha-at', cena: { defeito: 'sujeira' } },
        { texto: 'Em condições de poluição extrema, pode ser necessário limpar a superfície do isolador de porcelana com um pano úmido. Se for necessário, é possível usar álcool etílico ou acetato etílico.', folha: 22, foco: 'bucha-at', cena: { defeito: 'sujeira' }, dica: 'Os dois são inflamáveis: longe de faísca e com ventilação.', obs: 'A lista de materiais traz álcool isopropílico, não etílico nem acetato. Confirme com o fabricante da bucha qual produto pode ser usado.' },
      ] },
      { item: '9.11', titulo: 'Válvula de alívio de pressão', passos: [
        { texto: 'Verifique o estado externo da válvula;', folha: 22, figura: 'Figura 08 – Válvula de alívio de pressão', foco: 'valvula-alivio' },
        { texto: 'Se não há vazamentos de óleo;', folha: 22, foco: 'valvula-alivio' },
        { texto: 'O acionamento do pino indicador de atuação;', folha: 22, foco: 'valvula-alivio', dica: 'Pino levantado quer dizer que a válvula já atuou. Avise o líder e não religue sem investigar.' },
        { texto: 'Verifique o funcionamento do circuito de controle: Fechar jumper entre os pontos 13 e 14 do sensor (ou na régua X1-31 e 32) e verificar alarme no SCADA;', folha: 22, foco: 'valvula-alivio', cena: { alerta: 'valvula-alivio' }, dica: DICA_JUMPER },
        { texto: 'Fechar jumper entre os pontos 23 e 24 do sensor (ou na régua X1-33 e 34) e verificar evento de TRIP no SCADA.', folha: 22, foco: 'valvula-alivio', cena: { alerta: 'valvula-alivio' }, obs: OBS_TRIP },
      ] },
      { item: '9.12', titulo: 'Relé de Gás BUCHHOLZ', passos: [
        { texto: 'Verifique o estado externo, a limpeza e se há indícios de vazamentos;', folha: 22, figura: 'Figura 09 – Relé de gás BUCHHOLZ', foco: 'rele-gas' },
        { texto: 'Teste o funcionamento do componente: Fechar um jumper entre os pontos 1 e 3 do sensor (ou na régua X1-11 e 12) e verifique alarme no SCADA;', folha: 22, foco: 'rele-gas', cena: { alerta: 'rele-gas' }, dica: DICA_JUMPER },
        { texto: 'Fechar um jumper entre os pontos 4 e 6 do sensor (ou na régua X1-13 e 14) e verifique evento de TRIP no SCADA;', folha: 22, foco: 'rele-gas', cena: { alerta: 'rele-gas' }, obs: OBS_TRIP },
      ] },
      { item: '9.13', titulo: 'Painel de comando', passos: [
        { texto: 'Buscar por sinais de penetração de umidade, poeira ou insetos;', folha: 22, foco: 'painel', cena: { caixa: true } },
        { texto: 'Verificar a fixação dos cabos;', folha: 22, foco: 'painel', cena: { caixa: true } },
        { texto: 'Buscar por sinais de aquecimentos nos cabos, terminais, conexões, chaves e disjuntores;', folha: 22, foco: 'painel', cena: { caixa: true } },
        { texto: 'Buscar por pontos desconectados e sem etiqueta de aviso;', folha: 22, foco: 'painel', cena: { caixa: true } },
        { texto: 'Realizar uma limpeza interna no painel utilizando pincel e aspirador de pó.', folha: 23, foco: 'painel', cena: { caixa: true, defeito: 'sujeira' }, obs: 'O documento não manda desligar a alimentação auxiliar do painel antes da limpeza. Desligar o transformador não desenergiza o painel. Desligue, bloqueie e teste os circuitos auxiliares.' },
      ] },
      { item: '9.14', titulo: 'Identificação', passos: [{ texto: 'Verificar se a identificação dos componentes do quadro, cabos, réguas de bornes estão conforme projeto.', folha: 23, foco: 'painel', cena: { caixa: true } }] },
      { item: '9.15', titulo: 'Ligações Externas', intro: 'Controlar a integridade das ligações, incluindo a medição da resistência ôhmica dos aterramentos:', passos: [
        { texto: 'Cheque as conexões de aterramento.', folha: 23, foco: 'aterramento', obs: 'O texto pede a medição da resistência ôhmica dos aterramentos, mas não dá o valor aceito nem lista o instrumento.' },
        { texto: 'Alimentação dos painéis.', folha: 23, foco: 'painel', cena: { caixa: true } },
        { texto: 'Torque correto nos terminais da régua de bornes, em particular da fiação externa nos bornes do painel de interligação com o equipamento.', folha: 23, foco: 'painel', cena: { caixa: true }, obs: 'O documento não dá o torque dos bornes. Veja o valor no fabricante do borne. Faça com os circuitos auxiliares desenergizados.' },
        { texto: 'Torque correto e integridade dos bornes e fiação dos transformadores de corrente.', folha: 23, foco: 'tcs', cena: { vista: 'corte' }, obs: 'Também sem valor de torque. O secundário de TC nunca pode ficar aberto com corrente no primário.' },
        { texto: 'Nota: Atenção especial ao estado dos bornes seccionáveis dos instrumentos.', folha: 23, foco: 'painel', cena: { caixa: true }, dica: 'Borne seccionável abre o circuito sem soltar o fio. Num TC, borne aberto é perigo.' },
      ] },
      { item: '9.16', titulo: 'TCs', passos: [{ texto: 'Verificar os contatos e fiação dos Transformadores de corrente. Aplicar reaperto.', folha: 23, foco: 'tcs', cena: { vista: 'corte' }, dica: 'TC com secundário aberto e corrente no primário gera tensão alta: pode matar e queimar o TC. Só mexa com o transformador desligado e, ao terminar, confirme o circuito fechado.', obs: 'O documento não avisa sobre TC aberto nem dá o torque do reaperto.' }] },
      { item: '9.17', titulo: 'Medição da resistência de isolamento dos enrolamentos (incluindo as buchas)', passos: [
        { texto: 'Realizar no TAP que estiver operando.', folha: 23, foco: 'acionamento-comutador' },
        { texto: 'Certifique-se de que o transformador está desenergizado e em equilíbrio térmico, no mínimo com 3h sem carga.', folha: 23, foco: 'tanque' },
        { texto: 'Desconectar os cabos externos. Os ensaios de resistência de isolamento devem ser executados com todos os cabos do transformador desconectados das buchas, inclusive o cabo da bucha de neutro;', folha: 23, foco: 'bucha-at', dica: 'Há neutro dos dois lados: H0 na alta e X0 na baixa.', obs: 'Sem os cabos, os aterramentos temporários instalados neles deixam de proteger as buchas. O documento não diz como manter a proteção durante o ensaio. Planeje na APR e reponha a terra entre as medições.' },
        { texto: 'Caso não seja possível a desconexão dos cabos, deve-se proceder a anotação detalhada do esquema de teste com respectiva descrição;', folha: 23, foco: null },
        { texto: 'Curto-circuitar os terminais das buchas do enrolamento de alta (com uma cordoalha) para obter uma melhor distribuição do potencial;', folha: 23, foco: 'bucha-at' },
        { texto: 'Curto-circuitar os terminais das buchas do enrolamento de baixa (com uma cordoalha) para obter uma melhor distribuição do potencial; Se a conexão for em estrela, curto circuitar o neutro também.', folha: 23, foco: 'bucha-bt', dica: 'Neste transformador a alta e a baixa são em estrela com neutro: inclua H0 e X0.' },
        { texto: 'O tanque do transformador deve ser aterrado;', folha: 23, foco: 'aterramento' },
        { texto: 'Inspecionar e limpar as buchas com pano seco ou embebido em álcool e anotar qualquer irregularidade constatada;', folha: 23, foco: 'bucha-at' },
        { texto: 'Cuidar para que os cabos do megôhmetro não toquem em outras partes do equipamento, ou se toquem, para evitar alteração na medida da resistência do isolamento;', folha: 23, foco: null },
        { texto: 'Ajustar o megôhmetro segundo especificações do equipamento ensaiado, utilizar mínimo de 2.500V por 1 minuto.', folha: 23, figura: 'Figura 01 - Conexões para medida de AT-BT em transformadores de dois enrolamentos (folha 24)', foco: 'enrolamento-at', cena: { vista: 'corte' }, dica: 'O enrolamento guarda carga como um capacitor. Descarregue para a terra depois de cada medição, antes de tocar.', obs: 'O transformador tem terciário (Y1-Y2), e a tabela só fala em AT, BT e carcaça. O documento não diz o que fazer com o terciário, nem o valor mínimo aceito, nem a correção por temperatura. Na figura da folha 24, LINE e EARTH estão trocados em relação à tabela.' },
        { texto: 'Interpretação dos Resultados: Compare os valores medidos com os valores de referência (comissionamento/fábrica) para determinar a condição do isolamento. Valores baixos podem indicar deterioração ou contaminação do isolamento.', folha: 24, foco: 'enrolamento-at', cena: { vista: 'corte' } },
        { texto: 'Caso os resultados obtidos sejam inferiores e indiquem a existência de uma falha grave no isolamento, como um curto circuito franco, a avaliação deve ser realizada pelos ensaios de perdas em corrente alternada, ensaios de tensão aplicada e tensão induzida.', folha: 24, foco: 'enrolamento-at', cena: { vista: 'corte' }, obs: 'Aplicar tensão alta em isolação já suspeita pode agravar o dano. Quem decide é a engenharia com o fabricante. Não religue.' },
        { texto: 'Conexão dos cabos do equipamento. Atentar para o torque de conexão e para a retirada de todos os aterramentos.', folha: 24, foco: 'bucha-at', obs: 'O próximo ensaio (relação de transformação) também pede os cabos desconectados. Reconecte e retire os aterramentos só depois de terminar todos os ensaios.' },
        { texto: 'Esses passos são baseados na norma técnica NBR 5356-1.', folha: 24, foco: null },
      ] },
      { item: '9.18', titulo: 'Ensaio de Relação de Transformação', passos: [
        { texto: 'O ensaio de relação de transformação (TTR) é um teste elétrico que analisa as bobinas de um transformador. Ele é realizado para garantir que não há micro curtos-circuitos entre os enrolamentos. Poderá ser realizado com um equipamento específico para o ensaio (TTR), ou com uma fonte de tensão.', folha: 24, figura: 'Figura 07 – Modelo de TTR (folha 25)', foco: 'enrolamento-at', cena: { vista: 'corte' }, dica: 'O TTR mostra curto entre espiras do mesmo enrolamento. Isolação entre enrolamentos é o ensaio anterior.' },
        { texto: 'Ensaio utilizando uma fonte de tensão e voltímetro: 1. Preparação: Desligue o transformador e desconecte-o da rede elétrica.', folha: 24, foco: null },
        { texto: '2. Conexões: Conecte um gerador/fonte de tensão alternada (AC) aos terminais de alta tensão (AT) do transformador. Conecte também um voltímetro aos terminais de baixa tensão (BT).', folha: 24, foco: 'bucha-at', dica: 'Fonte sempre na alta, nunca na baixa. Ligada na baixa, ela apareceria 4 vezes maior na alta.' },
        { texto: '3. Aplicação de Tensão: Aplique uma tensão conhecida nos terminais de AT. A tensão aplicada deve ser proporcional à relação de transformação do transformador.', folha: 24, foco: 'enrolamento-at', cena: { vista: 'corte', fluxo: true }, obs: 'O documento não diz o valor da tensão de ensaio nem se o ensaio é feito em todas as posições do comutador.' },
        { texto: '4. Medição: Meça a tensão nos terminais de BT usando o voltímetro.', folha: 24, foco: 'bucha-bt' },
        { texto: '5. Cálculo: Calcule a relação de transformação dividindo a tensão aplicada nos terminais de AT pela tensão medida nos terminais de BT. A fórmula é: Relação de Transformação = Tensão AT / Tensão BT', folha: 24, foco: null, dica: 'Na posição 9: 138.000 ÷ 34.500 = 4. Nas outras posições a relação muda: na 1 é 4,4 e na 17 é 3,6.' },
        { texto: '6. Comparação: Compare a relação de transformação calculada com a relação nominal fornecida pelo fabricante do transformador. Qualquer desvio significativo pode indicar problemas no enrolamento ou conexões internas.', folha: 24, foco: 'enrolamento-bt', cena: { vista: 'corte' }, obs: 'O documento não diz quanto é um desvio significativo. Peça o limite ao fabricante ou à engenharia.' },
        { texto: 'Estes ensaios são críticos para garantir a segurança e a eficiência dos transformadores. Seguir as normas técnicas e as instruções do fabricante é sempre essencial para obter resultados precisos e confiáveis.', folha: 25, foco: null },
      ] },
      { item: '9.19', titulo: 'Nível de ruído', intro: 'Parte desta medição é com o transformador energizado. Ela só acontece depois de liberar e religar o equipamento.', passos: [
        { texto: 'Meça o nível de ruído com decibelímetro, o nível máximo deverá ser de 81 dB;', folha: 25, ligado: true, foco: 'nucleo', cena: { medicao: true, vista: 'raiox', fluxo: true } },
        { texto: 'Nota 01: Para medição do nível de ruído são necessários os seguintes dados: Potência do transformador: 110 MVA; Alta tensão: 138 kV; Baixa tensão: 34,5 kV; Conexão: YNyn0d1; Corrente AT: 460,2 A; Corrente BT: 1.840,8 A; Tipo de refrigeração: ONAF; Classe de isolamento: (em branco); Peso óleo: 26.560 Kg; Peso total: 106380 Kg.', folha: 25, foco: 'placa', obs: 'A classe de isolamento está em branco. O peso total não bate com a placa: 55.100 + 26.700 + 26.560 = 108.360 kg. Confira na placa real.' },
        { texto: 'Verifique o nível de ruído, meça com o dispositivo Decibelímetro com equipamento ainda energizado.', folha: 25, ligado: true, foco: null, cena: { medicao: true }, obs: 'Este passo pede o transformador energizado dentro de uma manutenção que começa com ele desligado. Planeje: medir antes do desligamento ou depois do religamento, nunca com gente trabalhando nele.' },
        { texto: 'As medições são realizadas em vários pontos localizados ao redor do transformador, com o instrumento posicionado a distância de 0,3m da máquina, esta distância pode ser alterada para até um metro por razões de segurança.', folha: 25, ligado: true, foco: null, cena: { medicao: true }, dica: 'Do lado das buchas de baixa e do painel, respeite a distância de segurança da NR-10.', obs: RUIDO.obs[3] },
        { texto: 'As posições de medição devem ser espaçadas a uma distância de, no máximo, um metro uma da outra, sendo necessário no mínimo seis posições.', folha: 26, ligado: true, foco: null, cena: { medicao: true } },
        { texto: 'As medições devem ser realizadas à metade da altura do equipamento, não ultrapassando 2,5m. Caso o transformador possua altura superior a 2,5m, devem ser realizadas medições à 1/3 e 2/3 da altura do equipamento.', folha: 26, ligado: true, foco: 'tanque', cena: { medicao: true }, dica: 'Este tem mais de 2,5 m: meça em duas alturas. Use haste isolada para o microfone, sem subir no equipamento.' },
        { texto: 'Depois de realizar a medição do nível de ruído do transformador, desenergizado, o nível de ruído do fundo é medido novamente com ele energizado.', folha: 26, foco: null, cena: { medicao: true }, obs: RUIDO.obs[0] },
        { texto: 'No caso de haver uma diferença superior a 8 dB, entre o nível de pressão acústica do transformador e o nível de pressão acústica do ruído de fundo, o nível final de pressão acústica do transformador deve sofrer a aplicação de uma correção, tendo em conta o maior nível de ruído de fundo.', folha: 26, foco: null, cena: { medicao: true }, obs: RUIDO.obs[1] },
        { texto: 'Após as verificações, seguir sequência de manobras de liberação em tempo real conforme orientação do COG para religamento do equipamento, retirando os cadeados de bloqueio.', folha: 26, foco: null, dica: 'Antes: pessoal fora, jumpers retirados, cabos conectados, aterramentos temporários retirados.', obs: 'O item seguinte (9.20) manda limpar a carcaça e os isoladores. Faça a limpeza antes de religar. Este passo também não cita a retirada dos aterramentos temporários.' },
        { texto: 'O transformador deve ser alimentado com tensão e frequência nominais sob condições sem carga e assim realizam-se as medições do ruído do equipamento novamente desconsiderando o valor medido com ele desenergizado.', folha: 26, ligado: true, foco: 'nucleo', cena: { medicao: true, carga: 0, fluxo: true, vista: 'raiox' }, dica: 'Mesmo sem carga o núcleo zumbe, porque o campo magnético depende da tensão.', obs: 'O valor medido com ele desenergizado é o ruído de fundo. Ele não deve ser jogado fora: é preciso dele para a correção.' },
        { texto: 'A Figura abaixo representa os pontos das medições espaçados a 1 metro, conforme sugerido pela norma NBR 7277 (ABNT, 2013).', folha: 26, figura: 'Figura 10 - Pontos das medições', ligado: true, foco: null, cena: { medicao: true, rotulos: true }, obs: RUIDO.obs[2] },
        { texto: 'Anote as condições de ensaio como tensão de excitação, frequência 60Hz, temperatura ambiente em °C, umidade relativa do ar % na folha de análise para ser enviada ao laboratório (Ficha Anexo D, extraído da norma ABNT 7277:2013), verificar com coordenação qual laboratório será encaminhado para obter-se os valores de LpA e LbgA.', folha: 26, ligado: true, foco: null, cena: { medicao: true }, dica: 'LpA é o nível de ruído medido perto do transformador. LbgA é o ruído de fundo.' },
        { texto: 'Salienta-se que em todo e qualquer laudo técnico referente à medição do nível de pressão acústica em transformadores, é obrigatório o layout referente aos pontos nos quais as medições foram realizadas, então informe e desenhe em outra folha, junto ao anexo D, que será enviada ao laboratório o desenho dos pontos medidos.', folha: 26, ligado: true, foco: null, cena: { medicao: true, rotulos: true } },
      ] },
      { item: '9.20', titulo: 'Limpeza', intro: 'Faça com o transformador desenergizado e aterrado, antes de liberar o religamento.', passos: [
        { texto: 'Realizar a limpeza geral da carcaça do transformador;', folha: 26, foco: 'tanque', cena: { defeito: 'sujeira' }, obs: 'No documento, este item vem depois do religamento do item 9.19. Limpar carcaça e buchas com o equipamento energizado é risco de morte. Faça antes de religar.' },
        { texto: 'Realizar a limpeza dos isoladores primários e secundários;', folha: 26, foco: 'bucha-at', cena: { defeito: 'sujeira' }, obs: 'Só com o transformador desenergizado, testado e aterrado. Na ordem do documento, ele já estaria religado.' },
        { texto: 'Verificar limpeza e organização da área, se tiver algum resíduo, realizar a coleta e colocar no saco de lixo e descartar nas lixeiras para que seja feita a correta destinação de resíduos.', folha: 27, foco: null, dica: 'Pano com óleo e sílica usada são resíduos especiais. Não vão no lixo comum.' },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P4
  {
    id: 'P4', codigo: 'Procedimento 4', nome: 'Preventiva mecânica: torque', energizado: false,
    resumo: 'Vazamentos, torque, reaperto do painel e religamento.',
    aviso: 'Só com o transformador desenergizado, testado e aterrado. Os circuitos auxiliares do painel precisam de bloqueio próprio.',
    periodicidade: 'Trienal', pessoal: '2 técnicos', horas: '300 h', hh: '900 HH', tipo: 'MP3', folhas: '29 a 36',
    obsHoras: 'A conta não fecha: 2 técnicos x 300 h dão 600 HH, não 900. Com 900 HH seriam 3 técnicos. Confirme antes de programar a parada.',
    objetivo: 'Verificar o torque e reaperto dos componentes do Transformador 138kV – 110 MVA',
    condicoes: CONDICOES_DESLIGADO,
    obsCondicoes: 'A lista não cita a seccionadora remota, na outra ponta da linha. No procedimento do TP 138 kV ela precisa estar aberta e bloqueada, porque a 89-1T aterra o lado da linha. Confirme com o COG antes de fechar a 89-1T. Falta também desligar e bloquear a alimentação auxiliar do painel.',
    epi: ['Protetor auricular;', 'Capacete de segurança;', 'Botas de segurança;', 'Vestimenta antichamas classe 2;', 'Luvas de segurança isolante;', 'Luvas Nitrílica para proteção química;', 'Óculos de segurança vedado;', 'Cinto de segurança com talabarte;', 'Cone de sinalização;', 'Fita zebrada;', 'Aterramento temporário;', 'Cadeados de bloqueio;', 'Etiquetas de sinalização.', 'Protetor solar.'],
    materiais: ['Smartphone ou tablet com o app de manutenção instalado;', 'Rádio de comunicação;', 'Chave de painel;', 'Toalhas industriais;', 'Tinta anticorrosiva específica para o transformador (do fabricante);', 'Pincel;', 'Tambor ou galão para óleo isolante;', 'Kit de emergência para contenção de óleo;', 'Detector de tensão 500V a 34,5kV;', 'Decibelímetro;', 'Maleta de ferramentas para manutenção elétrica;', 'Termo-higrômetro portátil;', 'Termômetro digital;', 'Torquímetro de estalo 2 a 25Nm com encaixe 9 x 12mm;', 'Torquímetro de estalo 20 a 100Nm com encaixe 9x12mm;', 'Torquímetro de estalo 40 a 200Nm com encaixe 14x18mm;', 'Torquímetro axial com sistema de escape, 1 a 6 ou 4 a 9Nm com encaixe sextavado 1/4”, com bits fenda simples 8mm;', 'Escada;', 'Sacos de lixo;', 'Espanador;', 'Sacos de lixo.'],
    obsMateriais: `${OBS_DETECTOR} O maior torquímetro vai a 200 Nm, mas a tabela da folha 31 chega a 1.375 Nm. Faltam lixa 80, primer, marcador industrial e termovisor, usados nos passos.`,
    documentos: DOCS.slice(0, 7), referencias: [...NORMAS, UNIFILAR, MANUAL, 'Caderno de acessórios do transformador'],
    notas: [
      { folha: 30, texto: 'Nota 01: Após todo torque lacrar o parafuso com o uso de marcador industrial nos parafusos.' },
      { folha: 31, texto: 'Nota 02: sobre torque: A tabela abaixo indica o torque admissível para tipos diferentes de aplicações (tipos 1 a 4, na tabela "Torque admissível").' },
      { folha: 31, texto: 'Nota 02 sobre torque: Para bujões ½” em aço zincado, utilizar torque de 40Nm. (Figura 01 - Bujão 1/2")' },
    ],
    resumoFolha3: ['Reaperto: Reapertar o relé de gás; Reapertar a válvula de alívio de pressão; Reapertar todos os componentes internos do painel de comando do transformador.', 'Torque: Realizar torque nas conexões elétricas de potência do transformador.', 'Inspeção Visual: Inspecionar o transformador externamente e seus acessórios.', 'Termografia: Após a religação do transformador realizar uma inspeção termográfica.'],
    folhaResumo: 6,
    tabelas: [
      { titulo: 'Torque admissível (Nm)', folha: 31, colunas: ['Diâmetro', ...TABELA_TORQUE.tipos.map((t) => `${t.nome}: ${t.curto} (${t.material})`)], linhas: TABELA_TORQUE.linhas.map((l) => [l.d, ...l.t.map((v) => (v === null ? '-' : String(v)))]), obs: TABELA_TORQUE.obs },
      { titulo: TORQUE_BUCHAS.titulo, folha: 33, colunas: TORQUE_BUCHAS.colunas, linhas: TORQUE_BUCHAS.linhas.map((l) => [l.bucha, String(l.parafusos), l.rosca, l.material, String(l.torque)]), nota: TORQUE_BUCHAS.nota, obs: TORQUE_BUCHAS.obs },
    ],
    blocos: [
      { item: '9.1', titulo: 'Inspeção por vazamentos', passos: [
        { texto: 'Verifique se não existe vazamentos de óleo;', folha: 31, foco: 'tanque', cena: { defeito: 'vazamento' } },
        { texto: 'Verifique no Manual a sequência de parafusos a serem torqueados;', folha: 31, foco: null },
        { texto: 'Verifique se não existe vazamentos nas juntas, e se existir, refaça o aperto naquela região conforme indicação do torque no item descrição técnica deste procedimento.', folha: 32, foco: 'tanque', cena: { defeito: 'vazamento' }, dica: 'O torque está na tabela da folha 31. Com junta de borracha ou papelão hidráulico, use o Tipo 2. Junta apertada demais também vaza.' },
        { texto: 'Verificar se há algum vazamento mediante uma inspeção visual em todo o perímetro do equipamento.', folha: 32, foco: 'tanque', cena: { rotacao: true } },
        { texto: 'Quando existir um vazamento de óleo em qualquer junta/gaxeta, refaça o ajuste e o reaperto dos parafusos e conexões conforme o torque recomendado nas descrições técnicas deste procedimento.', folha: 32, foco: 'tanque', cena: { defeito: 'vazamento' } },
        { texto: 'Caso o vazamento continue, devemos informar o fabricante.', folha: 32, foco: 'tanque', cena: { defeito: 'vazamento' } },
        { texto: 'Quando existir um vazamento de óleo em soldas, devemos informar imediatamente ao líder.', folha: 32, foco: 'tanque', cena: { defeito: 'vazamento' } },
      ] },
      { item: '9.2', titulo: 'Pintura', passos: [
        { texto: 'Verificar limpeza, pintura e corrosão nas partes metálicas;', folha: 32, foco: 'tanque', cena: { defeito: 'oxidacao' } },
        { texto: 'Verifique se existem pontos de oxidação. Se encontrado, remova a oxidação com uma lixa 80, limpe, aplique uma camada de Primer e pinte novamente a zona oxidada com tinta anticorrosão específica do transformador, do fabricante.', folha: 32, foco: 'tanque', cena: { defeito: 'oxidacao' } },
      ] },
      { item: '9.3', titulo: 'Conexões elétricas', passos: [
        { texto: 'Verifique se as conexões a terra, os terminais e cabos de ligação, os tubos e as barras de ligação etc. Se estão posicionados corretamente e suficientemente apertados.', folha: 32, foco: 'aterramento' },
        { texto: 'Faça o ajuste se necessário torqueando com 47Nm.', folha: 32, foco: 'bucha-at', torque: { valor: '47 Nm', onde: 'Conexões elétricas (terra, terminais, cabos e barras)' }, dica: 'Use o torquímetro de 20 a 100 Nm. Depois, marque o parafuso.', obs: 'O documento dá um valor só, sem dizer o diâmetro. Na tabela da folha 31, para barramentos (Tipo 1): M8 = 24, M10 = 48, M12 = 84 e M16 = 200 Nm. Os 47 Nm só combinam com M10. Meça o parafuso e confirme antes de aplicar.' },
      ] },
      { item: '9.4', titulo: 'Relé Buchholz', passos: [
        { texto: 'Verificar a limpeza ao redor da vedação do relé;', folha: 32, foco: 'rele-gas' },
        { texto: 'Realizar reaperto com torquímetro no flange do relé de Buchholz.', folha: 32, foco: 'rele-gas', obs: 'Não há valor de torque nem diâmetro neste passo. Identifique o parafuso e a junta, e use a tabela da folha 31 ou o manual.' },
      ] },
      { item: '9.5', titulo: 'Dispositivo de alívio de pressão', passos: [
        { texto: 'Realizar reaperto com torquímetro na válvula de alívio de pressão;', folha: 32, foco: 'valvula-alivio', dica: 'Aperte só os parafusos do flange. Os da tampa seguram a mola, que está comprimida e pode ferir.', obs: 'Não há valor de torque neste passo. Identifique o parafuso e a junta, e use a tabela da folha 31 ou o manual.' },
        { texto: 'Verificar a limpeza ao redor da vedação;', folha: 32, foco: 'valvula-alivio' },
        { texto: 'A válvula é normalmente fornecida já calibrada de fábrica com 0,7 kgf/cm² (70 kPa).', folha: 32, foco: 'valvula-alivio', obs: 'A placa da folha 15 diz que tanque, tampa, conservador e radiadores suportam sobrepressão de 0,5 kgf/cm². A válvula abriria acima disso. Pode haver explicação de projeto: peça ao fabricante. Não mexa na calibração.' },
      ] },
      { item: '9.6', titulo: 'Buchas de porcelana', intro: 'Realizar a sequência de aperto conforme abaixo observando a Figura 3:', passos: [
        { texto: 'Apertar todos os estojos na sequência da numeração com 30% do torque final;', folha: 32, figura: 'Figura 02 – Sequência de aperto dos flanges (folha 33)', foco: 'bucha-bt', dica: 'Primeira volta. A ordem cruza de um lado para o outro para a junta fechar por igual.', obs: 'O texto manda olhar a Figura 3 para a sequência, mas ela está na Figura 02. A Figura 03 traz os torques, com o cabeçalho cortado: a unidade não aparece. E a tabela vai só até 52 kV, não cobre as buchas de 138 kV.' },
        { texto: 'Apertar todos os estojos na sequência da numeração com 70% do torque final;', folha: 32, foco: 'bucha-bt', dica: 'Segunda volta, na mesma ordem.' },
        { texto: 'Apertar todos os estojos na sequência da numeração com 100% do torque final;', folha: 32, figura: 'Figura 03 - Dados de torque (folha 33)', foco: 'bucha-bt', dica: 'Terceira volta. Porca de aço inox leva óleo na rosca antes do torque.', obs: TORQUE_BUCHAS.obs },
      ] },
      { item: '9.7', titulo: 'Painel de controle do Transformador', passos: [
        { texto: 'Realizar reaperto nas conexões elétricas dos disjuntores, relés e contatores.', folha: 33, figura: 'Figura 04 – Parte móvel do painel de comando e controle do Transformador (folha 34)', foco: 'painel', cena: { caixa: true }, obs: 'O documento não manda desligar a alimentação do painel. Desligar o transformador não desenergiza os circuitos auxiliares. Desligue, bloqueie e teste antes. Os torques dos bornes também não aparecem: veja o valor em cada componente.' },
        { texto: 'Realizar reaperto nas conexões elétricas das réguas de borne X1, X2, X3, X4, X5, X6, X7 E XCC;', folha: 34, figura: 'Figura 05 – Parte fixa do painel de comando e controle do Transformador', foco: 'painel', cena: { caixa: true }, dica: 'Algumas réguas recebem os TCs. Confirme que os circuitos ficaram fechados no fim.', obs: 'O texto cita a régua X2, que não aparece no desenho. O desenho mostra uma X8, que o texto não cita. Confira no local quais réguas existem.' },
      ] },
      { item: '9.21', titulo: 'Tanque de compensação', passos: [
        { texto: 'Verificar a estanqueidade do tanque, se não há vazamentos nas juntas.', folha: 34, foco: 'conservador' },
        { texto: 'Verificar a fixação da estrutura e do sensor de nível.', folha: 34, foco: 'indicador-nivel' },
        { texto: 'Verificar se há merejamento no flange da bolsa de borracha do tanque de compensação:', folha: 34, figura: 'Figura 06 Flange da bolsa de borracha do tanque de compensação', foco: 'conservador', cena: { defeito: 'vazamento' }, dica: 'Merejar é vazar bem pouco: o óleo só umedece a superfície.' },
        { texto: 'A bolsa tem como função revestir o interior do tanque conservador, permitindo mudanças no volume de óleo, enquanto protege o óleo de qualquer tipo de contaminação ou agentes corrosivos externos, como ar, ozônio, nitrogênio e umidade. É possível haver a ruptura da bolsa e a medição do nível ficará comprometida.', folha: 34, figura: 'Figura 07 Bolsa/membrana de borracha do tanque de compensação (folha 35)', foco: 'bolsa', cena: { vista: 'corte' } },
      ] },
      { item: '9.22', titulo: 'Desumidificador de ar', passos: [
        { texto: 'Realizar uma limpeza geral do equipamento.', folha: 35, figura: 'Figura 08 – Desumidificador de ar', foco: 'desumidificador', cena: { defeito: 'sujeira' } },
        { texto: 'Realizar reaperto do equipamento.', folha: 35, foco: 'desumidificador', obs: 'Sem valor de torque no documento. Use o do manual do secador.' },
        { texto: 'A reposição de sílica e óleo será executada no Procedimento de Manutenção Elétrica (Trienal).', folha: 35, foco: 'desumidificador', cena: { silica: 1 }, obs: 'A folha 19 estima que a sílica dura 6 meses. Esperar 3 anos não combina com isso. Troque quando a cor indicar saturação.' },
      ] },
      { item: '9.23', titulo: 'Radiador, elementos de fixação e Tanque', passos: [
        { texto: 'Quando existir um vazamento de óleo em qualquer junta/gaxeta, refaça o ajuste e o reaperto.', folha: 35, foco: 'radiadores', cena: { defeito: 'vazamento' } },
        { texto: 'Verifique se existem contaminações / oxidações nas aletas do radiador, limpe a superfície aletada, se necessário repinte as áreas afetadas.', folha: 35, foco: 'radiadores', cena: { defeito: 'oxidacao' } },
        { texto: 'Se os danos forem muito severos, informe o líder imediato.', folha: 35, foco: 'radiadores' },
        { texto: 'Verifique se existem contaminações/oxidação sobre a superfície do tanque.', folha: 35, foco: 'tanque', cena: { defeito: 'oxidacao' } },
        { texto: 'Inspecione visualmente a parte externa.', folha: 36, figura: 'Figura 09 Radiadores de óleo', foco: 'radiadores', cena: { rotacao: true } },
      ] },
      { item: '9.8', titulo: 'Religamento do Transformador', passos: [
        { texto: 'Verificar se toda a documentação referente as manutenções no Trafo estão dispensadas;', folha: 36, foco: null, dica: 'Dispensada aqui quer dizer encerrada: PT baixada e assinada por todos.' },
        { texto: 'Verificar a retirada de todos os dispositivos de bloqueio e etiquetas/avisos;', folha: 36, foco: null, obs: 'Aqui os bloqueios saem antes dos aterramentos temporários, citados dois passos depois. O bloqueio deve ser o último a sair. Siga a ordem do COG e da NR-10.' },
        { texto: 'Retirar cones e fitas de sinalização e delimitação de área;', folha: 36, foco: null },
        { texto: 'Certificar-se de que todos os aterramentos temporários foram retirados;', folha: 36, foco: 'aterramento', dica: 'Conte: retirados devem ser iguais aos instalados. O aterramento fixo do tanque fica.' },
        { texto: 'Verificar todos os dispositivos que foram ensaiados em condições normais de operação;', folha: 36, foco: 'painel', cena: { caixa: true }, dica: 'Sem jumpers, S21 em Remoto, bornes fechados e nenhum trip ativo no SCADA.' },
        { texto: 'Após as verificações, seguir sequência de manobras de liberação em tempo real conforme orientação do COG para religamento do equipamento;', folha: 36, foco: null },
        { texto: 'Acompanhar a energização do Trafo e informar qualquer anormalidade ao COG.', folha: 36, ligado: true, foco: 'nucleo', cena: { vista: 'raiox', fluxo: true, carga: 0 }, dica: 'No momento de ligar, o zumbido é mais forte por alguns segundos. É a corrente de magnetização. Fique à distância.' },
      ] },
      { item: '9.9', titulo: 'Realizar termografia', passos: [
        { texto: 'Verificar com Termovisor se há aquecimento anormal nos conectores, ou em algum ponto específico do corpo do transformador.', folha: 36, ligado: true, foco: 'bucha-at', cena: { termo: true, quente: 'bucha-at' }, obs: 'Este passo não diz a carga mínima. O Procedimento 2 pede 70%. Logo após o religamento a carga pode ser baixa e esconder defeito: repita com carga.' },
        { texto: 'Verificar limpeza e organização da área, se tiver algum resíduo, realizar a coleta e colocar no saco de lixo e descartar nas lixeiras para que seja feita a correta destinação de resíduos.', folha: 36, ligado: true, foco: null },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P5
  {
    id: 'P5', codigo: 'Procedimento 5', nome: 'Coleta de óleo: cromatografia', energizado: true,
    resumo: 'Amostra em seringa para análise de gases dissolvidos.',
    aviso: 'A coleta pode ser feita com o transformador energizado, só pela válvula de baixo. Se houver risco, peça a desenergização.',
    periodicidade: 'Semestral', pessoal: '2 técnicos', horas: '4 h', hh: '8 HH', tipo: 'MP1', folhas: '37 a 46',
    objetivo: 'Realizar a coleta de óleo isolante para análise cromatográfica (ANÁLISE DE GASES DISSOLVIDOS)',
    condicoes: ['Realizar procedimento em dias de céu limpo, sem chuvas ou descargas atmosféricas;', 'Umidade relativa do ar acima de 70%;', 'Luz solar que pode interferir nas amostras (Armazenamento/ transporte);', 'Caso o equipamento energizado ofereça risco ao executor, solicitar a desenergização.'],
    obsCondicoes: 'A condição "umidade acima de 70%" contradiz a folha 40, que recomenda abaixo de 70%. Os itens da umidade e da luz solar parecem ser o que evitar, não o que exigir. Colete com umidade abaixo de 70% e amostra longe do sol.',
    epi: ['Capacete de segurança.', 'Botas de segurança.', 'Perneira.', 'Óculos de proteção hermeticamente fechado;', 'Máscara de proteção com filtro contravapor e névoa;', 'Luvas de proteção nitrílica;', 'Luvas de eletricista e segurança.', 'Óculos de segurança escuro.', 'Protetor solar.', 'Vestimenta antichama classe 2.'],
    materiais: ['Smartphone ou tablet com o app de manutenção instalado;', '2 kits de conexões em PVC com as medidas de 1/5 a 2 polegadas;', 'Kit de mangueiras cristal e de silicone;', 'Chave Inglesa de 10 e 15 polegadas;', 'Chaves de 12mm a 19mm combinadas;', 'Chave grifo de 15 polegadas;', 'Bomba de vácuo;', 'Termo higrômetro;', 'Termômetro tipo espeto;', '2 Canetas;', 'Béquer de 100mL de vidro;', 'Etiquetas e torneiras reservas;', 'Balde de 5 litros, Bandejas de PVC e funil;', 'Galão 20 litros para descarte do óleo;', 'Kit de derramamento de óleo;', 'Sacos de lixo;', '2 Caixas plásticas para suporte;', 'Prancheta;', 'Vara de manobra, quando necessário;', 'Bolsa de ferramentas para amostragem em poste;', 'Rádio de comunicação;', 'Sacos de lixo.'],
    obsMateriais: 'A lista não cita a própria seringa nem a válvula de três vias (vêm no kit do laboratório). A medida "1/5" de polegada parece erro: pode ser 1/2. A bolsa para poste é de outro tipo de transformador.',
    documentos: DOCS, referencias: REF_OLEO,
    notas: [
      { folha: 38, texto: 'Nota 01: É importante que a temperatura da amostra seja medida e anotada na etiqueta de identificação. Observe que essa temperatura não é a temperatura do óleo medida no instrumento anexado ao transformador.' },
      { folha: 38, texto: 'Nota 02: As quantidades de óleo necessárias para cada amostra a ser analisada é: Cromatografia, recipiente seringa, volume de óleo 20 ml ou 50 ml.' },
      { folha: 38, texto: 'Nota 03: Quando forem retiradas amostras para análise cromatográfica e análise físico-química do mesmo transformador, recomenda-se que a físico-química seja retirada primeiro.' },
      { folha: 38, texto: 'Nota 04: Alguns transformadores podem em determinadas situações apresentar vácuo. Recomenda-se abrir o registro de coleta de amostras lentamente e se for observado à situação descrita anteriormente, analisar a documentação técnica do equipamento no que diz respeito à proteção de súbita pressão, inibi-la enquanto se restabelece a pressão e apenas após esta operação reinicia-se a coleta.', obs: OBS_VACUO },
      { folha: 39, texto: 'Nota 05: Manuseie em uma área ventilada ou com sistema geral de ventilação exaustão local.' },
      { folha: 39, texto: 'Nota 06: Evite formação de vapores ou névoas.' },
      { folha: 39, texto: 'Nota 07: Evite exposição do produto ao sol.' },
      { folha: 39, texto: 'Nota 08 - No momento da abertura do registro inferior do equipamento o amostrador deve tomar cuidado com a pressão que o óleo pode exercer no êmbolo, deste modo, a abertura do registro deve ser lenta e cuidadosa para que o êmbolo não seja arremessado para fora do tambor da seringa.' },
    ],
    resumoFolha3: ['Coletar uma seringa de vidro de 50 ml com óleo do transformador para análise cromatográfica.'],
    tabelas: [
      { titulo: 'Montagem da seringa (figura 01)', folha: 42, colunas: ['Item', 'O que é'], linhas: [['1', 'Válvula de amostragem'], ['2', 'Adaptador'], ['3', 'Mangueira flexível'], ['4', 'Válvula de três vias'], ['5', 'Seringa'], ['6', 'Recipiente de descarte'], ['a', 'Posição de lavagem da mangueira'], ['b', 'Posição de lavagem da seringa'], ['c', 'Descarte do óleo de lavagem'], ['d', 'Retirada da amostra'], ['e', 'Desconectando a seringa']] },
      { titulo: 'Campos da etiqueta preenchidos à mão', folha: 43, colunas: ['Campo'], linhas: [['Temperatura da amostra'], ['Temperatura ambiente'], ['Temperatura do enrolamento'], ['Umidade'], ['Equipamento energizado: sim ou não'], ['Data da amostragem']], obs: 'A etiqueta de exemplo é de ensaio físico-químico e de outra instalação. Para esta coleta, o ensaio deve ser cromatografia.' },
      { titulo: 'Linha do tempo para análise', folha: 45, colunas: ['Etapa', 'O que acontece'], linhas: FLUXO_ANALISE.map((f) => [f.etapa, f.texto]) },
    ],
    blocos: [
      { item: '9.1', titulo: 'Kit de coleta', passos: [
        { texto: 'Verificar a disponibilidade do kit de coleta na instalação. Estes são solicitados pela Programação PCM ao laboratório credenciado.', folha: 39, foco: null },
        { texto: 'Caso haja seringas/frascos quebrados não utilizar e solicitar novo kit de amostra;', folha: 39, foco: null },
      ] },
      { item: '9.2', titulo: 'Procedimento de coleta', passos: [
        ...antesDaColeta(39),
        { texto: 'Especificações da Seringa: Seringas de vidro graduado, estanques a gás.', folha: 39, foco: null, dica: 'Estanque quer dizer que não deixa o gás escapar. É o gás dissolvido que conta a história do transformador.' },
        { texto: 'Capacidade: 20mL a 50mL.', folha: 39, figura: 'Figura 02 – Seringa de 20ml (folha 40)', foco: null, obs: 'A folha 3 pede seringa de 50 ml. As folhas 38 e 39 aceitam 20 ou 50 ml. Confirme com o laboratório.' },
        { texto: 'Bico “Luer Lock" e válvula de três vias plástica.', folha: 40, figura: 'Figura 03 – Válvula de 3 Vias', foco: null, dica: 'Luer Lock é um bico de encaixe com rosca, que não solta com a pressão.' },
        { texto: 'Conexão e Abertura da Válvula: Conectar a seringa ao ponto de amostragem do equipamento limpo.', folha: 40, foco: 'valvula-amostra', obs: 'Aqui a seringa já é conectada, mas a instrução .5 da folha 41 manda drenar 1 a 2 litros antes de conectar. Siga a ordem da folha 41.' },
        { texto: 'Procedimento de Coleta: Verificar a estanqueidade da válvula de dreno do transformador (olhar se não tem nada vazando);', folha: 40, foco: 'valvula-amostra' },
        { texto: 'Verificar nível de óleo do transformador;', folha: 40, foco: 'indicador-nivel', cena: { nivel: 0.5 } },
        { texto: 'Verificar se a umidade relativa do ar se encontra abaixo de 70% (recomendado), com o Higrômetro térmico;', folha: 40, foco: null, obs: 'Nas condições da folha 37 está escrito "acima de 70%". O certo para coleta é ar seco: abaixo de 70%.' },
        { texto: 'Realizar a coleta de óleo conforme instrução técnica: .1. Preencher completamente a etiqueta de identificação da amostra que acompanha a seringa.', folha: 40, foco: 'placa' },
        { texto: '.2. Limpar a válvula de amostragem ou de dreno com um pano limpo para retirada da poeira que possa contaminar a amostra.', folha: 40, foco: 'valvula-amostra' },
        { texto: '.3. Adaptar uma conexão de amostragem.', folha: 41, foco: 'valvula-amostra' },
        { texto: '.4. Posicionar recipiente de descarte do óleo no local adequado.', folha: 41, foco: 'valvula-amostra' },
        { texto: '.5. Abrir a válvula de amostragem e drenar cerca de 1 a 2 litros de óleo para limpeza interna da válvula descartando no recipiente de descarte do óleo. (Para equipamentos pequenos, drenar apenas a quantidade de óleo suficiente para a limpeza do dreno). Conectar a seringa.', folha: 41, figura: 'Figura 01 – Amostragem de óleo em seringa (folha 42)', foco: 'valvula-amostra', dica: 'Abra devagar. Se o óleo não sair ou se puxar ar, feche na hora: pode haver vácuo.', obs: 'O documento só trata de vácuo nas notas da folha 38, e manda inibir a proteção de súbita pressão. Isso não é decisão do executor: feche a válvula e chame a engenharia.' },
        { texto: '.6. Encher a seringa lentamente até a marca da última graduação e desprezar o óleo. Encher novamente, fechar a torneira da seringa e a válvula do transformador.', folha: 41, foco: 'valvula-amostra', dica: 'Deixe o óleo empurrar o êmbolo sozinho. Puxar cria bolhas e muda o resultado.' },
        { texto: '.7. Deixar a seringa em repouso por aproximadamente 5 minutos para concentrar as bolhas de ar (se existentes).', folha: 41, foco: null },
        { texto: '.8. Abrir a torneira da seringa, e expulsar todo o ar, deixando no mínimo 20 ml de óleo na seringa (para seringas de 20ml e mínimo de 45ml para seringas de 50ml).', folha: 41, foco: null, obs: 'Numa seringa de 20 ml, deixar no mínimo 20 ml só dá certo se não houver nada a expulsar. Com a de 50 ml há folga (mínimo de 45 ml).' },
        { texto: '.9. Acomodar a seringa e a etiqueta dentro da caixa apropriada, fechá-la e enviar ao Laboratório.', folha: 41, foco: null },
        { texto: '.10. A seringa não deve conter bolhas de ar após a coleta, pois elas interferem na análise, se porventura o ar tiver sido expulso da seringa e tornar a formar novas bolhas, deixá-las na amostra e fazer uma observação no verso da etiqueta de identificação.', folha: 41, foco: null, dica: 'Bolha que aparece depois pode ser gás que saiu do próprio óleo. Expulsar seria jogar fora a informação.' },
        { texto: 'Desconexão e Identificação: Desconectar a seringa após a coleta.', folha: 41, foco: 'valvula-amostra', dica: 'Confirme a válvula do transformador fechada e sem pingar.' },
        { texto: 'Identificar e armazenar a seringa no recipiente apropriado.', folha: 41, foco: null },
      ] },
      { item: '9.3', titulo: 'Ficha de dados', passos: [
        { texto: 'Realizar o preenchimento correto de todos os dados solicitados na ficha técnica com a caneta esferográfica azul ou preta:', folha: 42, foco: 'placa' },
        { texto: 'Para este laboratório, o preenchimento manual será somente nos retângulos em vermelho. A ficha é gerada através da plataforma do laboratório.', folha: 42, figura: 'Figura 04 – Exemplo de Etiqueta para este laboratório (folha 43)', foco: null, dica: 'À mão: temperaturas da amostra, ambiente e do enrolamento, umidade, se está energizado e a data.' },
        { texto: 'Realizar o cadastro do Aplicativo de Gestão de óleo isolante:', folha: 43, figura: 'Figura 05 – Aplicativo de Gestão de óleo isolante', foco: null },
      ] },
      { item: '9.4', titulo: 'Transporte e armazenamento das amostras', passos: [
        { texto: 'Realizar a embalagem das amostras de forma segura;', folha: 43, figura: 'Figura 06 - Seringa na embalagem para transporte e seringa cheia com óleo (folha 44)', foco: null },
        { texto: 'Realizar a identificação da embalagem como produto frágil;', folha: 43, foco: null },
        { texto: 'O oxigênio dissolvido presente na amostra de óleo pode ser consumido, e hidrocarbonetos e óxidos de carbono podem ser formados por oxidação. Esta reação é acelerada pela exposição da amostra à luz, e para evitar esse tipo de problema, as amostras devem ser protegidas contra luz, dentro de caixas de madeira ou papelão;', folha: 43, foco: null },
        { texto: 'A análise da amostra deverá ser realizada, tão logo quanto possível, para evitar possíveis reações de oxidação, perdas de gás ou qualquer tipo de contaminação;', folha: 43, foco: null },
        { texto: 'Certificar que o laboratório recebeu a amostra.', folha: 43, foco: null },
      ] },
      { item: '9.5', titulo: 'Limpeza e conservação do ambiente', passos: [
        { texto: 'Inspecionar a área onde foram executados os serviços.', folha: 44, foco: 'valvula-amostra' },
        { texto: 'Efetuar limpeza do local, fazendo o descarte de resíduos corretamente.', folha: 44, foco: null },
        { texto: 'Retirar sinalização da área em manutenção.', folha: 44, foco: null },
        { texto: 'Recolher ferramentas e equipamentos.', folha: 44, foco: null },
      ] },
      { item: '9.6', titulo: 'Documentação e envio das amostras', passos: [
        { texto: 'Solicitar ao coordenador da usina o endereço e os dados da empresa que serão enviadas as amostras.', folha: 44, foco: null },
        { texto: 'Certifique-se que os dados do ponto de amostragem foram preenchidos corretamente na etiqueta da amostra ou no formulário de envio de amostras.', folha: 44, foco: null },
        { texto: 'Despache para a empresa, indicada pela coordenação da usina as amostras, certificando-se de que a embalagem está bem-feita e todos os frascos fechados e ensacados.', folha: 44, foco: null },
        { texto: 'Enviar e-mail para o coordenador e empresa responsável indicada por ele, informando a data do envio das amostras.', folha: 44, foco: null },
      ] },
      { item: '9.7', titulo: 'Linha do Tempo para Análise', passos: [
        { texto: 'Coleta: Início da coleta pela manutenção. Laboratório: Análise das amostras pelo laboratório. Engenharia: Recebimento dos laudos para análise. Parecer: Emissão do parecer de engenharia. Comunicação: Enviar o Parecer(es) e o(s) laudo(s) para as partes interessadas. Manutenção: Anexar os laudo(s) e Parecer(es) na SS de coleta e encerrá-la.', folha: 45, foco: null },
      ] },
      { item: '9.8', titulo: 'Fluxo das informações para a Análise de óleo', passos: fluxoInfo(45) },
      { item: '9.9', titulo: 'Fluxo de análise dos resultados obtidos na análise físico-química', passos: [
        { texto: 'Fluxo de análise dos resultados obtidos na análise físico-química.', folha: 45, foco: 'oleo', cena: { vista: 'raiox' }, obs: 'A folha 45 traz só este título, sem o fluxo, que está na folha 51 (Procedimento 6). E ele é de físico-química: não há critério para interpretar a cromatografia, que é o assunto desta coleta. Peça à engenharia.' },
      ] },
      { item: '9.10', titulo: 'Limpeza e conservação do ambiente', intro: 'O documento repete aqui a lista do item 9.5.', passos: [
        { texto: 'Inspecionar a área onde foram executados os serviços.', folha: 46, foco: 'valvula-amostra' },
        { texto: 'Efetuar limpeza do local, fazendo o descarte de resíduos corretamente.', folha: 46, foco: null },
        { texto: 'Retirar sinalização da área em manutenção.', folha: 46, foco: null },
        { texto: 'Recolher ferramentas e equipamentos.', folha: 46, foco: null },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P6
  {
    id: 'P6', codigo: 'Procedimento 6', nome: 'Coleta de óleo: físico-química', energizado: true,
    resumo: 'Amostra de 1 litro em frasco de vidro escuro.',
    aviso: 'A coleta pode ser feita com o transformador energizado, só pela válvula de baixo. Se houver risco, peça a desenergização.',
    periodicidade: 'Anual', pessoal: '2 técnicos', horas: '4 h', hh: '8 HH', tipo: 'MP1', folhas: '47 a 54',
    objetivo: 'Realizar a coleta de óleo isolante para análise FÍSICO-QUÍMICA',
    condicoes: [CEU],
    obsCondicoes: 'Esta seção não cita limite de umidade do ar, ao contrário do Procedimento 5. Água é justamente um dos itens medidos: colete com umidade abaixo de 70%. O documento também não diz se a coleta é com o transformador ligado ou desligado.',
    epi: ['Capacete de segurança.', 'Botas de segurança.', 'Perneira.', 'Óculos de proteção hermeticamente fechado;', 'Máscara de proteção com filtro contravapor e névoa;', 'Luvas de proteção nitrílica;', 'Luvas de eletricista e segurança.', 'Óculos de segurança escuro.', 'Protetor solar.', 'Vestimenta antichama classe 2.'],
    materiais: ['Smartphone ou tablet com o app de manutenção instalado;', '16 Seringas de vidro;', 'Toalhas industriais;', 'Recipiente para descarte do óleo;', 'Bandeja;', 'Rádio de comunicação;', 'Caixa de ferramenta;', 'Termo-higrômetro digital;', 'Adaptador para redução do dreno de coleta;', 'Mangueira resistente a óleo e (niple);', 'Torneira de três vias;', 'Garrafa de amostragem deverá ser de vidro escuro, com capacidade para 1000 ml (1 litro);', '1 caneta esferográfica azul ou preta;', 'Sacos de lixo.'],
    obsMateriais: 'As 16 seringas parecem vir do procedimento da cromatografia: aqui se usa frasco. Faltam o termômetro para medir a amostra (Nota 01) e o kit de contenção de óleo.',
    documentos: DOCS, referencias: REF_OLEO,
    notas: [
      { folha: 48, texto: 'Nota 01: É importante que a temperatura da amostra seja medida e anotada na etiqueta de identificação. Observe que essa temperatura não é a temperatura do óleo medida no instrumento anexado ao transformador.' },
      { folha: 48, texto: 'Nota 02: Alguns óleos isolantes podem estar contaminados com PCB’s (policlorobifenilos). Neste caso, recomenda-se que o amostrador evite contato direto com o óleo, como forma de proteger o meio ambiente, e a própria saúde.' },
      { folha: 48, texto: 'Nota 03: As quantidades de óleo necessárias para cada amostra a ser analisada é: Físico-Química, recipiente frasco, volume de óleo 1000 ml.' },
      { folha: 48, texto: 'Nota 04: Quando forem retiradas amostras para análise cromatográfica e análise físico-química do mesmo transformador, recomenda-se que a físico-química seja retirada primeiro.' },
      { folha: 49, texto: 'Nota 05: Alguns transformadores podem em determinadas situações apresentar vácuo. Recomenda-se abrir o registro de coleta de amostras lentamente e se for observado à situação descrita anteriormente, analisar a documentação técnica do equipamento no que diz respeito à proteção de súbita pressão, inibi-la enquanto se restabelece a pressão e apenas após esta operação reinicia-se a coleta.', obs: OBS_VACUO },
      { folha: 50, texto: 'Nota 06: Manuseie em uma área ventilada ou com sistema geral de ventilação exaustão local.' },
      { folha: 50, texto: 'Nota 07: Evite formação de vapores ou névoas.' },
      { folha: 50, texto: 'Nota 08: Evite exposição do produto ao sol.' },
      { folha: 50, texto: 'ATENÇÃO! Se o transformador for dotado de COMUTADOR SOB CARGA, amostras de óleo do compartimento do comutador sob carga devem ser coletadas para análise físico-química do óleo. Verifique neste manual os intervalos de tempo para realizar a coleta deste compartimento. Este procedimento é obrigatório para fins de manutenção e garantia do transformador.', obs: 'Este transformador tem comutador sob carga, mas nenhum passo do documento trata da coleta no compartimento dele. "Neste manual" é o manual do fabricante, de onde a imagem foi tirada. Programe essa coleta: o texto diz que ela vale para a garantia.' },
    ],
    resumoFolha3: ['Coletar uma garrafa de vidro escuro, com capacidade para 1000 ml (1 litro), com óleo do transformador para análise físico-química.'],
    tabelas: [{ titulo: 'Montagem do frasco (figura 01)', folha: 49, colunas: ['Item', 'O que é'], linhas: [['1', 'Válvula de amostragem'], ['2', 'Adaptador'], ['3', 'Mangueira flexível'], ['6', 'Recipiente de descarte'], ['7', 'Frasco'], ['8', 'Tampa plástica rosqueável'], ['9', 'Selo de vedação cônico em polietileno']] }, { titulo: 'Quando um limite é excedido', folha: 51, colunas: ['Teste de óleo afetado', 'Causas possíveis', 'Ação'], linhas: RESULTADOS_OLEO.map((r) => [r.teste, r.causa.join('; '), r.acao.join('; ')]), obs: 'O fluxo não traz os valores limites. Sem eles não dá para dizer que um resultado foi excedido. Use a NBR 10576 e o parecer da engenharia.' }],
    blocos: [
      { item: '8.1', titulo: 'Kit de coleta', passos: [
        { texto: 'Verificar a disponibilidade do kit de coleta na instalação. Estes são solicitados a Programação PCM através do laboratório credenciado.', folha: 50, foco: null },
        { texto: 'Caso haja seringas/frascos quebrados não utilizar e solicitar novo kit de amostra;', folha: 50, figura: 'Figura 2 – Exemplo de Frasco para amostragem', foco: null },
      ] },
      { item: '8.2', titulo: 'Fluxo das informações para a Análise de óleo', passos: fluxoInfo(50) },
      { item: '8.3', titulo: 'Fluxo de análise dos resultados obtidos na análise físico-química', passos: [
        { texto: 'Valores limites excedidos: ver teste de óleo afetado, causas possíveis e ação no fluxo de análise dos resultados.', folha: 51, figura: 'Figura 03 - Fluxo de análise dos resultados obtidos na análise físico-química', foco: 'oleo', cena: { vista: 'raiox' }, dica: 'A tabela completa está neste procedimento, em "Quando um limite é excedido".', obs: 'O fluxo cita vazamento de partículas de carbono do comutador para o tanque. Isso reforça a coleta de óleo também no compartimento do comutador.' },
      ] },
      { item: '9.1', titulo: 'Procedimento para coleta da amostra com frasco', intro: 'A coleta de amostras de óleo deve ser executada em condições de clima seco, de modo a impedir qualquer contaminação externa. Se o clima estiver chuvoso, as seguintes precauções devem ser tomadas:', passos: [
        { texto: 'Se possível, o óleo deverá estar pelo menos na mesma temperatura que o ar ambiente;', folha: 51, foco: 'termometro-oleo', dica: 'Óleo mais frio que o ar faz a umidade condensar nele, como um copo gelado.', obs: 'O texto dá precauções para clima chuvoso, mas a condição do procedimento é céu limpo, sem chuva. As duas precauções também não protegem contra chuva. Com chuva, não colete.' },
        { texto: 'Quando o equipamento estiver em operação, a temperatura do óleo no momento da amostragem deverá ser anotada. Esta informação é necessária para verificar o conteúdo de água.', folha: 51, foco: 'termometro-oleo' },
        ...antesDaColeta(52),
        { texto: 'Preparação da Mangueira: Conecte uma mangueira flexível curta e resistente à válvula de amostragem.', folha: 52, figura: 'Figura 01 – Amostragem de óleo em frasco (folha 49)', foco: 'valvula-amostra' },
        { texto: 'Descarte Inicial: Realize descartes de óleo conforme a capacidade do transformador. Transformadores com capacidade ≥ 5.000L, execute 3 descartes;', folha: 52, foco: 'valvula-amostra', dica: 'Este tem 30.100 L: são 3 descartes.', obs: 'O documento não diz quantos litros tem cada descarte. No Procedimento 5, a limpeza da válvula usa de 1 a 2 litros. Confirme na NBR 8840.' },
        { texto: 'Para aqueles com capacidade < 5.000L, execute 2 descartes.', folha: 52, foco: 'valvula-amostra', dica: 'Não é o caso deste transformador.' },
        { texto: 'Lavagem do Frasco: Com o óleo fluindo, coloque a mangueira no fundo do frasco de amostragem e encha 1/3 do frasco para lavagem, descartando esse óleo.', folha: 52, foco: 'valvula-amostra', dica: 'Mangueira no fundo evita espuma e bolhas.' },
        { texto: 'Coleta da Amostra: Encha o frasco de amostragem e feche-o imediatamente.', folha: 52, figura: 'Figura 04 - Coleta do óleo (folha 53)', foco: 'valvula-amostra', dica: 'Pare cerca de 1 cm abaixo da borda, como diz a observação da folha 53.' },
        { texto: 'Finalização: Feche a válvula de amostragem e identifique a amostra.', folha: 53, foco: 'valvula-amostra' },
        { texto: '*Observações: Não encha completamente o frasco, deixe cerca de 1 cm abaixo da borda para permitir a expansão do óleo e do ar devido às variações de temperatura.', folha: 53, foco: null },
        { texto: 'Recolher todos os materiais e ferramentas e o lixo gerado.', folha: 53, foco: null },
      ] },
      { item: '9.2', titulo: 'Kit de conexão, da bomba de vácuo montada', passos: [
        { texto: 'Para os casos de retirada forçada de óleo, poderá ser utilizada uma bomba de vácuo para sucção do óleo.', folha: 53, figura: 'Fotos do kit e da bomba (folha 54)', foco: 'valvula-amostra', obs: 'Se o óleo não sai sozinho, o transformador pode estar sob vácuo ou com nível baixo. Puxar à força pode levar ar para dentro do tanque. Não use a bomba com o transformador energizado sem liberação da engenharia. A bomba também não está na lista de materiais desta seção.' },
      ] },
    ],
  },
  // ------------------------------------------------------------------ P7
  {
    id: 'P7', codigo: 'Procedimento 7', nome: 'Calibração e troca dos sensores', energizado: false,
    resumo: 'Trocar o sensor pelo reserva e testar os contatos.',
    aviso: 'Troca de sensor só com o transformador desligado, bloqueado e aterrado. O acompanhamento é depois do religamento, à distância.',
    periodicidade: 'Quando de substituição', pessoal: '2 técnicos', horas: '10 h', hh: '20 HH', tipo: 'MP1', folhas: '55 a 58',
    objetivo: 'Realizar a calibração dos sensores para garantir a segurança dos equipamentos',
    condicoes: [CEU],
    obsCondicoes: 'Os passos pedem "verificar o transformador desligado", mas as condições não citam bloqueio, teste de tensão nem aterramento. Siga a sequência do Procedimento 4 (folha 29). Também não há limite de umidade do ar.',
    epi: ['Capacete de segurança.', 'Botas de segurança.', 'Perneira.', 'Luvas de eletricista e segurança.', 'Óculos de segurança escuro.', 'Protetor solar.', 'Vestimenta antichama classe 2.'],
    obsEpi: 'A lista de materiais tem escada, mas a de EPI não tem cinto com talabarte. Faltam luvas nitrílicas para o contato com óleo.',
    materiais: ['Smartphone ou tablet com o app de manutenção instalado;', 'Rádio de comunicação;', 'Caixa de ferramenta;', 'Escada;', '1 caneta esferográfica azul ou preta;', 'Caixas apropriadas para embalar os equipamentos que serão calibrados.'],
    obsMateriais: 'Faltam o termômetro digital, pedido nos passos, os sensores reservas, juntas novas, multímetro e kit de contenção de óleo.',
    documentos: DOCS, referencias: [REF_OLEO[0], MANUAL],
    obsReferencias: 'A NBR 8840 é de amostragem de óleo, não de calibração. Use os manuais dos próprios instrumentos.',
    nota: { texto: 'Verificar e testar os sensores reservas e certificar que estão ajustados conforme os valores de projeto/comissionamento.', folha: 56 },
    resumoFolha3: null, folhaResumo: null, obsResumo: 'Este procedimento não aparece no resumo de atividades das folhas 3 a 6.',
    blocos: [
      { item: '9.1', titulo: 'Termômetro de óleo - ITO', passos: [
        { texto: 'Testar o ITO novo e certificar-se do bom funcionamento;', folha: 56, foco: 'termometro-oleo', dica: 'ITO é o indicador de temperatura do óleo. Teste na bancada, antes de desligar o transformador.', obs: 'O documento não descreve o teste nem os pontos de ajuste. A folha 17 usa 95 °C para alarme e 105 °C para desligamento. Confirme com o projeto. O título na folha 56 diz "100MVA": o equipamento é de 110 MVA.' },
        { texto: 'Verificar o transformador desligado;', folha: 56, foco: null, obs: 'Verificar é pouco: exige abertura, bloqueio, teste de ausência de tensão e aterramento, como na folha 29.' },
        { texto: 'Verificar com o termômetro digital a temperatura externa da carcaça do transformador;', folha: 56, foco: 'tanque', dica: 'Serve para comparar com o que o sensor novo vai mostrar.' },
        { texto: 'Instalar o ITO novo e efetuar testes de atuação dos contatos e verificar no SCADA o recebimento dos respectivos pontos de alarme e trip;', folha: 56, figura: 'Figura 01 Termômetro de óleo', foco: 'termometro-oleo', cena: { alerta: 'termometro-oleo' }, obs: 'Falta o passo de retirar o ITO antigo. Confirme se o bulbo fica em poço seco: se não ficar, a retirada derrama óleo. Avise o COG antes de testar o trip.' },
        { texto: 'Após o religamento do transformador, acompanhar a evolução da temperatura do óleo e o bom funcionamento do termômetro.', folha: 56, ligado: true, foco: 'termometro-oleo', cena: { carga: 0.7 } },
      ] },
      { item: '9.2', titulo: 'Termômetro de Enrolamento', intro: 'A informação da temperatura do enrolamento é obtida através de um sistema chamado “imagem térmica”.', passos: [
        { texto: 'Testar o ITE novo e certificar-se do bom funcionamento;', folha: 56, figura: 'Figura 02 Termômetro de enrolamento', foco: 'termometro-enrolamento', dica: 'ITE é o indicador de temperatura do enrolamento. Ele soma a temperatura do óleo a um aquecimento feito com a corrente de um TC.', obs: 'O documento não descreve o teste. A folha 17 usa 110 °C para alarme e 120 °C para desligamento. Confirme com o projeto.' },
        { texto: 'Verificar o transformador desligado;', folha: 56, foco: null, dica: 'Este instrumento usa um TC. Com corrente passando, soltar os fios abriria o secundário.' },
        { texto: 'Verificar com o termômetro digital a temperatura externa da carcaça do transformador;', folha: 56, foco: 'tanque' },
        { texto: 'Instalar o ITE novo e efetuar testes de atuação dos contatos e verificar no SCADA o recebimento dos respectivos pontos de alarme e trip;', folha: 57, foco: 'termometro-enrolamento', cena: { alerta: 'termometro-enrolamento' }, dica: 'No esquema da folha 56 há contatos de ventilação forçada, alarme e desligamento. Teste os três.', obs: 'Falta o passo de retirar o ITE antigo e o aviso sobre o circuito do TC. Antes de religar, confirme que o circuito do TC está fechado.' },
        { texto: 'Após o religamento do transformador, acompanhar a evolução da temperatura do óleo e o bom funcionamento do termômetro.', folha: 57, ligado: true, foco: 'termometro-enrolamento', cena: { carga: 0.7 }, obs: 'O texto repete "temperatura do óleo", mas este instrumento mostra a do enrolamento. Acompanhe a do enrolamento.' },
      ] },
      { item: '9.3', titulo: 'Indicador de Nível de óleo', passos: [
        { texto: 'Testar o INO novo e certificar-se do bom funcionamento;', folha: 57, foco: 'indicador-nivel', dica: 'INO é o indicador de nível de óleo.' },
        { texto: 'Verificar o transformador desligado;', folha: 57, foco: null },
        { texto: 'Desconectar o INO e acondicioná-lo em um recipiente para envio a calibração;', folha: 57, foco: 'indicador-nivel', obs: 'O indicador fica no conservador e tem boia em contato com o óleo. O documento não diz se é preciso baixar o nível antes de retirar a peça inteira. Confirme no manual: pode vazar muito óleo.' },
        { texto: 'Instalar o INO reserva e efetuar testes de atuação dos contatos e verificar no SCADA o recebimento dos respectivos pontos de alarme e trip;', folha: 57, figura: 'Figura 3 Indicador de nível de óleo', foco: 'indicador-nivel', cena: { alerta: 'indicador-nivel' }, obs: 'O passo pede alarme e trip, mas a folha 20 só mostra contatos de alarme neste sensor. Confirme no diagrama se há trip por nível.' },
        { texto: 'Após o religamento do transformador, acompanhar o bom funcionamento do equipamento.', folha: 57, ligado: true, foco: 'indicador-nivel', cena: { nivel: 0.5 } },
      ] },
      { item: '9.4', titulo: 'Manômetro e Manovacuômetro', passos: [
        { texto: 'Testar o Manômetro reserva e certificar-se do bom funcionamento;', folha: 57, foco: null, dica: 'Manômetro mede pressão. Manovacuômetro mede pressão e vácuo.', obs: 'Nenhuma outra folha cita manômetro neste transformador, e não há bornes para ele. Confirme se a peça existe no equipamento e onde fica.' },
        { texto: 'Verificar o transformador desligado;', folha: 57, foco: null },
        { texto: 'Instalar o Manômetro novo e efetuar testes de atuação dos contatos e verificar no SCADA o recebimento dos respectivos pontos de alarme e trip;', folha: 57, figura: 'Figura 4 Manômetro/Manovacuômetro', foco: null },
        { texto: 'Após o religamento do transformador, acompanhar o bom funcionamento do equipamento.', folha: 57, ligado: true, foco: null },
      ] },
      { item: '9.5', titulo: 'Relé de ruptura de membrana/bolsa', passos: [
        { texto: 'Testar o Relé de Ruptura novo e certificar-se do bom funcionamento;', folha: 57, figura: 'Figura 5 a) Relé, b) Sensor e c) Esquema de ligação (folha 58)', foco: 'bolsa', cena: { vista: 'corte' }, dica: 'O sensor fica dentro da bolsa, no lado do ar. Se a bolsa rasga, o óleo entra e ele avisa.' },
        { texto: 'Verificar o transformador desligado;', folha: 57, foco: null },
        { texto: 'Instalar o Relé de Ruptura novo e efetuar testes de atuação dos contatos e verificar no SCADA o recebimento dos respectivos pontos de alarme e trip;', folha: 57, foco: 'bolsa', cena: { vista: 'corte', alerta: 'bolsa' }, obs: 'A preventiva elétrica (Procedimento 3) não testa este relé, e o documento não dá os bornes dele. Confirme no diagrama.' },
        { texto: 'Após o religamento do transformador, acompanhar o bom funcionamento do equipamento.', folha: 57, ligado: true, foco: 'conservador' },
      ] },
    ],
  },
];

export const TORQUES = [
  { valor: '47 Nm', onde: 'Conexões elétricas', extra: 'Sem diâmetro no documento. Combina com M10 (48 Nm na tabela)', proc: 'P4', folha: 32, conferir: true },
  { valor: '40 Nm', onde: 'Bujões ½” em aço zincado', extra: 'Nota 02 sobre torque', proc: 'P4', folha: 31 },
  { valor: '14 a 1.375 Nm', onde: 'Parafusos M8 a M36, por diâmetro e tipo de junta', extra: 'Ver tabela de torque admissível', proc: 'P4', folha: 31 },
  { valor: '9 a 16', onde: 'Estojos das buchas de porcelana', extra: 'Unidade cortada na figura. Aperto em 30, 70 e 100%', proc: 'P4', folha: 33, conferir: true },
];
