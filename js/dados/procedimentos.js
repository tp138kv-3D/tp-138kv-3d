// Transcrição adaptada de seis procedimentos de manutenção de TPI, com a folha de origem.
// Os campos "texto" seguem a redação do documento, com nomes, sistemas e códigos internos trocados por termos genéricos.
// Fora da transcrição: "obs" (ressalvas da avaliação, sempre mostradas à parte) e "cena" (o que o 3D mostra).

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
const REF_TPI = [
  'Dimensões Externas - TPI 138kV',
  'Dados Técnicos Garantidos - TPI 138kV',
  'Manual de Instruções - TPI 138kV',
  'Procedimento de Inspeção e Testes - TPI 138kV',
  'Diagrama Unifilar',
  'Relatórios Ensaios de Tipo',
];
const REF_TSA = [
  'Painel de Serviços Auxiliares CA',
  'Painel de Serviços Auxiliares CA - Caderno Construtivo',
  'TSA 34,5kV Dimensional e Procedimento de Pintura',
  'Manual de Instruções - TSA 34,5kV',
  'Procedimento de Comissionamento – Transformador de Serviço Auxiliar',
];
const OBS_REF_TSA = 'A lista cita documentos do transformador de serviço auxiliar (TSA 34,5 kV), não os do TPI. Peça à engenharia a lista correta e use o manual do fabricante.';
const EPI_DESLIGADO = ['Capacete de segurança.', 'Botas de segurança.', 'Óculos de segurança.', 'Torquímetro.', 'Vestimenta antichama classe 2.'];
const OBS_EPI = 'O torquímetro aparece na lista de EPI, mas é ferramenta. A lista não traz luvas isolantes, detector de alta tensão nem conjunto de aterramento temporário, que as condições de trabalho exigem. Defina isso na APR.';

/** Condições das seções P3 a P6 (folhas 9, 13, 16 e 18). O texto é o mesmo nas quatro. */
export const CONDICOES_DESLIGADO = [
  'Verifique a umidade relativa do ar com o termo-higrômetro, não executar atividade se estiver acima de 70%.',
  'Após confirmação do COG e confirmação da abertura do disjuntor do cubículo MT e bloquear com cadeado de bloqueio e sinalização de manutenção e segurança.',
  'Após confirmação do COG e confirmação da abertura dos disjuntores do cubículo de entrada de média tensão e disjuntor 52-1 (145kV), abertura da chave 89-1 e fechada a chave 89-1T, bloquear com cadeado de bloqueio e sinalização de manutenção e segurança.',
  'Certificar a abertura e bloqueio da seccionadora remota, na outra subestação, desenergizando o bay 138kV derivado da linha de transmissão.',
  'Verificar ausência de energia, na alta e na baixa do transformador.',
  'Aterrar a entrada e a saída do transformador com aterramentos temporários, bloquear e sinalizar.',
  'Realizar aterramento temporário na carcaça do equipamento.',
];
const CEU = ['Realizar procedimento em dias de céu limpo, sem chuvas ou descargas atmosféricas.'];

export const PROCEDIMENTOS = [
  {
    id: 'P1', codigo: 'Procedimento 1', nome: 'Inspeção sensitiva', energizado: true,
    resumo: 'Ver, ouvir e medir de longe, com o TP ligado.',
    periodicidade: 'Trimestral', pessoal: '2 técnicos', horas: '2 h', hh: '4 HH', tipo: 'MP1', folhas: '5 e 6',
    objetivo: 'Verificar a integridade do Transformador de Potencial da SE.',
    condicoes: CEU,
    epi: ['Capacete de segurança.', 'Botas de segurança.', 'Óculos de segurança.', 'Vestimenta antichama classe 2.'],
    materiais: ['Smartphone ou tablet com o app de manutenção instalado;', 'Rádio de comunicação;', 'Termômetro digital;', 'Binóculo;', 'Sacos de lixo.'],
    documentos: DOCS, referencias: REF_TPI,
    resumoFolha3: ['Buscar por ruídos anormais;', 'Se os isoladores não apresentam danos ou sujeira excessiva.', 'Inspeção visual nos polos.', 'Verificar o nível do óleo;', 'Verificar a temperatura externa;', 'Verificar condição de limpeza, conservação do TPI.', 'Verificar a correta identificação do equipamento.'],
    obsResumo: '"Polos" é termo de disjuntor. No TPI, entenda como as três fases.',
    blocos: [
      { item: '8.1', titulo: 'Inspeção sensitiva TPI 145KV', passos: [
        { texto: 'Verificar ausência de alarmes no SCADA referente ao TPI 145kV;', folha: 6, foco: 'casa-comando', cena: { modo: 'subestacao' } },
        { texto: 'Buscar por ruídos anormais com TPI energizado;', folha: 6, foco: 'nucleo', cena: { vista: 'raiox', fluxo: true }, dica: 'O som normal vem do núcleo: um zumbido leve e constante. Escute de fora da zona de risco e compare as três fases.' },
        { texto: 'Verificar a estrutura base, se há sinais de oxidação, se está alinhada, se há algum parafuso de fixação frouxo;', folha: 6, foco: 'suporte', cena: { defeito: 'oxidacao' }, dica: 'O 3D mostra oxidação simulada. Com o TP ligado, só olhe.' },
        { texto: 'Verificar o aspecto externo do TPI, se há sinais de vazamento de óleo no flange do isolador superior e inferior, se a base está limpa;', folha: 6, foco: 'tanque', cena: { defeito: 'vazamento' }, dica: 'O 3D mostra um vazamento simulado no flange inferior.' },
        { texto: 'Com um termômetro digital meça a temperatura do TP (base, corpo e topo – Domo);', folha: 6, foco: 'domo', obs: 'O domo está no potencial da linha. O documento não diz que o termômetro precisa ser sem contato nem dá a distância de segurança. Nunca encoste: use medidor infravermelho, do chão.' },
        { texto: 'Com um binóculo verifique o nível de óleo;', folha: 6, figura: 'Figura 01 – Visor de nível de óleo', foco: 'indicador-oleo', cena: { nivel: 0.18 }, dica: 'O marcador aparece baixo de propósito, para você treinar o olho.', obs: 'O documento não diz qual posição do marcador obriga a retirar o TP de serviço. Consulte o manual do fabricante.' },
        { texto: 'Verificar em boas condições de a placa de característica;', folha: 6, foco: 'placa' },
        { texto: 'Verificar bem fixado o conector de aterramento, na base do TPI;', folha: 6, figura: 'Figura 02 Conector de aterramento', foco: 'terminal-aterramento', dica: 'Só verificação visual. Reaperto é serviço do P4, com o TP desenergizado e aterrado.' },
        { texto: 'Fazer registro fotográfico e carregar no sistema de manutenção para histórico de manutenção do equipamento;', folha: 6, foco: null },
      ] },
      { item: '8.2', titulo: 'Conservação e limpeza', passos: [{ texto: 'Verificar condição de limpeza, conservação do TPI.', folha: 6, foco: 'isolador', cena: { defeito: 'sujeira' }, dica: 'Sujeira simulada no 3D. Com o TP ligado, não limpe: registre.' }] },
      { item: '8.3', titulo: 'Identificação', passos: [{ texto: 'Verificar a correta identificação do equipamento.', folha: 6, foco: 'placa' }] },
    ],
  },
  {
    id: 'P2', codigo: 'Procedimento 2', nome: 'Inspeção termográfica', energizado: true,
    resumo: 'Procurar pontos quentes com o termovisor.',
    periodicidade: 'Semestral', pessoal: '2 técnicos', horas: '16 h', hh: '32 HH', tipo: 'MP1', folhas: '7 e 8',
    objetivo: 'Detectar problemas precoces que causam o aumento da temperatura no TPI 138kV',
    condicoes: CEU,
    epi: ['Capacete de segurança.', 'Botas de segurança.', 'Perneira.', 'Luvas de eletricista e segurança.', 'Óculos de segurança escuro.', 'Protetor solar.', 'Vestimenta antichama classe 2.'],
    materiais: ['Smartphone ou tablet com o app de manutenção instalado;', 'Termovisor;', 'Rádio de comunicação;', 'Caixa de ferramenta;', '1 caneta esferográfica azul ou preta;', 'Sacos de lixo.'],
    documentos: DOCS, referencias: REF_TPI,
    resumoFolha3: ['Realize as imagens térmicas do TP buscando e registrando os pontos mais quentes encontrados.'],
    blocos: [
      { item: '8.1', titulo: 'Inspeção Termográfica do transformador', passos: [
        { texto: 'Verificar o TPI com carga nominal acima de 70%;', folha: 8, foco: null, cena: { termo: true }, obs: 'O critério vem de equipamentos em série com a corrente da linha. No TP, o calor vem quase todo da tensão, e a corrente no topo é de miliampères. Confirme com a engenharia como aplicar os 70% e anote a condição do ensaio.' },
        { texto: 'Realize as imagens térmicas de todo o TPI buscando e registrando os pontos mais quentes encontrados.', folha: 8, foco: null, cena: { termo: true, quente: 'tanque' }, dica: 'Ponto quente simulado no tanque. As cores do modelo ensinam a leitura; não são temperaturas reais.' },
        { texto: 'Atenção aos contatos de alta tensão;', folha: 8, foco: 'terminal-primario', cena: { termo: true, quente: 'terminal-primario' }, dica: 'Ponto quente simulado no terminal H1. Compare sempre com as outras duas fases.' },
        { texto: 'Os valores de temperatura encontrados deverão ser guardados para histórico do equipamento.', folha: 8, figura: 'Figura 01 TPI 138 kV', foco: null, cena: { termo: true }, obs: 'O documento não traz limite de temperatura. Sem ele, valem a comparação entre fases, o histórico e o manual.' },
      ] },
    ],
  },
  {
    id: 'P3', codigo: 'Procedimento 3', nome: 'Preventiva elétrica', energizado: false,
    resumo: 'Inspeção geral, caixa secundária e torque dos bornes.',
    periodicidade: 'Anual', pessoal: '2 técnicos', horas: '8 h', hh: '16 HH', tipo: 'MP1', folhas: '9 a 12',
    objetivo: 'Garantir a vida útil do Transformador de Potencial Indutivo.',
    condicoes: CONDICOES_DESLIGADO, epi: EPI_DESLIGADO, obsEpi: OBS_EPI,
    materiais: ['Smartphone ou tablet com app de manutenção instalado', 'Câmera termográfica portátil;', 'Caixa de ferramentas isoladas;', 'Lanterna;', 'Multímetro;', 'Torquímetro para parafusos 5/16” e até 20 Nm;', 'Rádio de comunicação;', 'Aspirador de pó;'],
    documentos: DOCS, referencias: REF_TPI,
    resumoFolha3: ['Verificar vazamentos de óleo;', 'Abrir caixa de contatos do secundário e verificar vedação.', 'Reapertar os terminais do secundário do TP;', 'Verificar se não há dispositivo sem TAG;', 'Realizar a limpeza da caixa de terminais do secundário'],
    blocos: [
      { item: '8.1', titulo: 'Manutenção Preventiva no TPI', passos: [
        { texto: 'Após verificar ausência de energia, fazer uma inspeção geral no TP.', folha: 10, figura: 'Figura 01 – Placa de Características', foco: null, dica: 'Ausência de energia se verifica na alta e na baixa. Um retorno pelo secundário energiza o topo.' },
        { texto: 'Verifique se não existe vazamentos de óleo.', folha: 10, foco: 'tanque', cena: { defeito: 'vazamento' } },
        { texto: 'Verifique se as conexões a terra, os terminais e cabos de ligação, os tubos e as barras de ligação etc. Se estão posicionados corretamente e suficientemente apertados.', folha: 11, foco: 'terminal-primario' },
        { texto: 'Estado dos isoladores suportes dos barramentos;', folha: 11, foco: 'barramento', cena: { modo: 'subestacao', desligado: true } },
        { texto: 'Abrir a caixa de terminais secundários e verificar o estado de conservação e limpeza, se houve penetração de umidade;', folha: 11, foco: 'caixa-secundaria', cena: { caixa: true } },
        { texto: 'Verificar se há sinais de mau contato nas entradas dos cabos, nos bornes, nos terminais (sinais de fumaça, cheiro de queimado, superfície chamuscada, coloração anormal).', folha: 11, foco: 'bornes', cena: { caixa: true } },
        { texto: 'Aplicar torque de 1,5kgf.m (14,7 Nm) nos terminais do secundário;', folha: 11, figura: 'Figura 02 – Secundário do TP', foco: 'bornes', cena: { caixa: true }, torque: { valor: '14,7 Nm', extra: '1,5 kgf.m', onde: 'Terminais do secundário (M6 x 16, aço inox)' }, obs: 'O desenho da folha 11 confirma 1,5 kgf.m em parafuso M6 inox. Tabelas gerais para M6 inox ficam em torno de 6 a 10 Nm. Há risco de espanar a rosca ou girar o borne. Não aplique antes de confirmar no manual.' },
        { texto: 'Verificar o TPI fixado corretamente, se não tem parafusos soltos, se está firme e não está em balanceamento.', folha: 11, foco: 'suporte', dica: '"Em balanceamento" aqui quer dizer balançando.' },
        { texto: 'Base (tanque): Verificar se as conexões à terra e as conexões aos bornes secundários estão em perfeitas condições. Controlar o aperto das saídas dos terminais.', folha: 11, foco: 'terminal-h2', dica: 'Siga o cabo do H2 até o conector de terra. Ele nunca pode ficar solto.' },
        { texto: 'Verificar se não há dispositivo sem TAG. Se encontrado, ajustar colocando identificação corretamente.', folha: 11, foco: 'placa' },
        { texto: 'Verificar a sinalização externa do TPI (Placas de identificação, tags, nome).', folha: 11, foco: 'placa' },
        { texto: 'Verificar se não há equipamentos ou peças faltantes, comparar com projeto.', folha: 11, figura: 'Figura 03 – Transformador de Potencial Indutivo (folha 12)', foco: null, cena: { vista: 'corte', rotulos: true }, dica: 'O corte com os números 1 a 15 repete a Figura 03.' },
      ] },
      { item: '8.2', titulo: 'Limpeza da caixa de terminais', passos: [
        { texto: 'Realizar limpeza da caixa de terminais do secundário (se necessário) com o aspirador de pó;', folha: 12, foco: 'caixa-secundaria', cena: { caixa: true } },
        { texto: 'Verificar limpeza e organização da área, se tiver algum resíduo, realizar a coleta e colocar em sacos de lixo e descartar nas lixeiras para que seja feita a correta destinação de resíduos.', folha: 12, foco: null, cena: { modo: 'subestacao', desligado: true } },
      ] },
    ],
  },
  {
    id: 'P4', codigo: 'Procedimento 4', nome: 'Preventiva mecânica: reaperto', energizado: false,
    resumo: 'Vazamento, torque do aterramento e da caixa, reaperto.',
    periodicidade: 'Anual', pessoal: '2 técnicos', horas: '8 h', hh: '16 HH', tipo: 'MP1', folhas: '13 a 15',
    objetivo: 'Garantir a vida útil do TPI 145 kV',
    condicoes: CONDICOES_DESLIGADO, epi: EPI_DESLIGADO, obsEpi: OBS_EPI,
    materiais: ['Smartphone ou tablet com o app de manutenção instalado;', 'Rádio de comunicação;', 'Chave de painel;', 'Toalhas industriais;', 'Maleta de ferramentas para manutenção elétrica;', 'Torquímetro de estalo 2 a 25Nm com encaixe 9 x 12mm;', 'Torquímetro de estalo 20 a 100Nm com encaixe M12;', 'Torquímetro axial com sistema de escape, 1 a 6 ou 4 a 9Nm com encaixe sextavado 1/4”, com bits fenda simples 8mm.', 'Sacos de lixo.'],
    documentos: DOCS, referencias: REF_TPI,
    nota: { texto: 'Após todo torque lacrar o parafuso com o uso de marcador industrial nos parafusos.', folha: 14 },
    resumoFolha3: ['Buscar por vazamentos de óleo na base e flanges do TPI', 'Aplicar torque no terminal de aterramento', 'Reapertar a estrutura'],
    blocos: [
      { item: '9.1', titulo: 'Vazamento de óleo', passos: [
        { texto: 'Após verificar ausência de energia, fazer uma inspeção geral no TP.', folha: 14, foco: null },
        { texto: 'Verifique se não existe vazamentos de óleo.', folha: 14, foco: 'tanque', cena: { defeito: 'vazamento' } },
        { texto: 'Quando existir um vazamento de óleo em qualquer junta/gaxeta, refaça o ajuste e o reaperto dos parafusos e conexões;', folha: 14, foco: 'isolador', cena: { defeito: 'vazamento' }, obs: 'O TP é selado. Se perdeu óleo, pode ter entrado umidade, e reapertar não resolve isso. Avise o líder antes de mexer e consulte o fabricante sobre continuar em serviço.' },
        { texto: 'Quando existir um vazamento de óleo devemos informar imediatamente ao líder.', folha: 14, foco: 'tanque', cena: { defeito: 'vazamento' }, dica: 'Está em segundo na lista, mas a palavra é "imediatamente": é a primeira atitude.' },
        { texto: 'Verifique se existem pontos de oxidação;', folha: 14, foco: 'suporte', cena: { defeito: 'oxidacao' } },
      ] },
      { item: '9.2', titulo: 'Torque', passos: [
        { texto: 'Aplicar torque de 47Nm no terminal de aterramento do TP;', folha: 14, figura: 'Figura 01 Conector de aterramento (folha 15)', foco: 'terminal-aterramento', torque: { valor: '47 Nm', onde: 'Terminal de aterramento do TP' }, dica: 'Use o torquímetro de 20 a 100 Nm. Depois, marque o parafuso.' },
        { texto: 'Aplicar torque de 15Nm no parafuso de fechamento da Caixa de Terminais Secundários do TP;', folha: 15, foco: 'caixa-secundaria', torque: { valor: '15 Nm', onde: 'Parafuso de fechamento da caixa de terminais' }, dica: 'Use o torquímetro de 2 a 25 Nm. Antes de fechar, confira se não ficou ferramenta dentro.' },
      ] },
      { item: '9.3', titulo: 'Reaperto', passos: [{ texto: 'Realizar o reaperto dos demais parafusos da estrutura do TPI', folha: 15, foco: 'suporte', obs: 'O documento não dá o torque destes parafusos. Peça o valor à engenharia ou ao fabricante.' }] },
    ],
  },
  {
    id: 'P5', codigo: 'Procedimento 5', nome: 'Preventiva elétrica: ensaios', energizado: false,
    resumo: 'Resistência e fator de potência do isolamento.',
    periodicidade: 'Quadrienal', pessoal: '2 técnicos', horas: '8 h', hh: '16 HH', tipo: 'MP1', folhas: '16 e 17',
    objetivo: 'Garantir a vida útil TRANSFORMADOR DE POTENCIAL INDUTIVO 145KV',
    condicoes: CONDICOES_DESLIGADO, epi: EPI_DESLIGADO, obsEpi: OBS_EPI,
    materiais: ['Smartphone ou tablet com o app de manutenção instalado;', 'Rádio de comunicação;', 'Chave de painel;', 'Toalhas industriais;', 'Maleta de ferramentas para manutenção elétrica;', 'Meger de 5 ou 10 kV;', 'Sacos de lixo.'],
    documentos: DOCS, referencias: REF_TSA, obsReferencias: OBS_REF_TSA,
    resumoFolha3: ['Resistência do Isolamento com C.C;', 'Fator de potência do isolamento (a ser realizada por empresa contratada)'], folhaResumo: 4,
    blocos: [
      { item: '8.1', titulo: 'Ensaios de resistência de isolamento e FP', intro: 'O manual do fabricante recomenda a cada 4 anos os seguintes ensaios:', passos: [
        { texto: 'Resistência do Isolamento com C.C. (Megger: o instrumento deve ter capacidade mínima de aplicação de 5kV).', folha: 17, foco: 'isolacao-papel', cena: { vista: 'corte' }, obs: 'O documento não diz quais terminais ligar, o valor mínimo aceito, a correção por temperatura nem se H2 suporta 5 ou 10 kV. Siga o manual e confirme que H2 voltou ao terra no fim.' },
        { texto: 'Fator de potência do isolamento (Ponte “TETTEX” ou “Doble M.E.U 2500”).', folha: 17, foco: 'isolacao-papel', cena: { vista: 'corte' }, dica: 'A folha 4 diz que este ensaio é feito por empresa contratada.', obs: 'Não há critério de aprovação no documento. Compare com os ensaios de fábrica e com o histórico.' },
      ] },
    ],
  },
  {
    id: 'P6', codigo: 'Procedimento 6', nome: 'Limpeza', energizado: false,
    resumo: 'Isolador, estrutura e área em volta.',
    periodicidade: 'Anual', pessoal: '2 técnicos', horas: '8 h', hh: '16 HH', tipo: 'MP1', folhas: '18 e 19',
    objetivo: 'Garantir a vida útil Transformador de Potencial Indutivo 145kv',
    condicoes: CONDICOES_DESLIGADO, epi: EPI_DESLIGADO, obsEpi: OBS_EPI,
    materiais: ['Smartphone ou tablet com o app de manutenção instalado;', 'Rádio de comunicação;', 'Chave de painel;', 'Toalhas industriais;', 'Maleta de ferramentas para manutenção elétrica;', 'Meger de 5 ou 10 kV;', 'Sacos de lixo.'],
    obsMateriais: 'A lista repete a da seção de ensaios. Faltam água, sabão neutro, álcool isopropílico e pano limpo, citados no próprio passo a passo.',
    documentos: DOCS, referencias: REF_TSA, obsReferencias: OBS_REF_TSA,
    resumoFolha3: ['Na base e na estrutura;', 'Na coluna de isoladores dos polos.'], folhaResumo: '3 e 4',
    blocos: [
      { item: '8.1', titulo: 'Limpeza', passos: [
        { texto: 'Limpar periodicamente o isolador em intervalos que dependem do grau de contaminação atmosférica local.', folha: 19, foco: 'isolador', cena: { defeito: 'sujeira' } },
        { texto: 'Materiais para limpeza: Água e sabão neutro ou Álcool isopropílico (Isopropanol 99,8 % INPM).', folha: 19, foco: 'isolador', cena: { defeito: 'sujeira' }, dica: 'Álcool é inflamável: longe de faísca e com ventilação.' },
        { texto: 'NOTA: Recomenda-se que após a limpeza os isoladores sejam devidamente secos com pano limpo.', folha: 19, foco: 'isolador' },
        { texto: 'NOTA: A limpeza em campo deve ser realizada por funcionários treinados e com o Transformador de Instrumentos desenergizado.', folha: 19, foco: 'terminal-primario' },
        { texto: 'Limpeza da estrutura e da área no entorno do TPI.', folha: 19, foco: 'suporte' },
      ] },
    ],
  },
];

export const TORQUES = [
  { valor: '14,7 Nm', onde: 'Bornes do secundário', extra: '1,5 kgf.m', proc: 'P3', folha: 11, conferir: true },
  { valor: '47 Nm', onde: 'Terminal de aterramento', proc: 'P4', folha: 14 },
  { valor: '15 Nm', onde: 'Fechamento da caixa', proc: 'P4', folha: 15 },
];

// Exercício de desenergização. "doc" é o índice em CONDICOES_DESLIGADO. A ordem é a deste modelo:
// a 89-1T aterra o lado da linha, então a seccionadora remota vem antes. No texto do documento a seccionadora remota é citada depois.
export const DESENERGIZACAO = [
  { id: 'umidade', acao: 'Medir a umidade do ar', doc: 0, feito: 'Umidade medida: 55%. Está abaixo de 70%, pode seguir.', foco: null, por: 'Sem ar seco não há serviço. Comece medindo a umidade: acima de 70%, não execute.' },
  { id: 'mt', acao: 'Com o COG, confirmar o disjuntor do cubículo MT aberto e bloquear', doc: 1, feito: 'Lado de média tensão aberto, bloqueado e sinalizado.', foco: 'trafo', por: 'Primeiro tire a carga do lado da usina. Falta confirmar o cubículo MT com o COG.' },
  { id: 'd52', acao: 'Confirmar o disjuntor de entrada de média tensão aberto e abrir o disjuntor 52-1', doc: 2, manobra: { d52: false }, feito: 'O 52-1 interrompeu a corrente. Agora as seccionadoras podem ser manobradas sem carga.', foco: 'disjuntor', por: 'O disjuntor abre antes das seccionadoras. Só ele interrompe corrente com segurança.' },
  { id: 's891', acao: 'Abrir a seccionadora 89-1', doc: 2, manobra: { s891: false }, feito: 'Abertura visível. Repare: o TP continua ligado à linha.', foco: 'seccionadora', por: 'Com o 52-1 aberto, a próxima separação visível é a 89-1.' },
  { id: 'cRemota', acao: 'Certificar a seccionadora remota aberta e bloqueada na outra subestação', doc: 3, manobra: { cRemota: false }, feito: 'Só agora a linha deixou de alimentar o TP.', foco: 'remota', por: 'A linha ainda alimenta o TP. Aterrar agora seria curto para a terra. Antes, a seccionadora remota precisa estar aberta e bloqueada.' },
  { id: 'teste', acao: 'Verificar ausência de energia na alta e na baixa', doc: 4, feito: 'Sem tensão na alta e na baixa. Teste o detector antes e depois.', foco: 'tp-topo', por: 'Nunca aterre sem testar. Verifique a ausência de energia na alta e na baixa.' },
  { id: 't891', acao: 'Fechar a lâmina de terra 89-1T, bloquear e sinalizar', doc: 2, manobra: { t891: true }, feito: 'O trecho do TP está ligado à malha de terra.', foco: '89-1t', por: 'Já testou. Agora ligue o trecho à terra pela 89-1T.' },
  { id: 'terra', acao: 'Aterrar entrada e saída com aterramentos temporários', doc: 5, feito: 'Aterramentos temporários instalados, bloqueados e sinalizados.', foco: 'tp-topo', por: 'Falta o aterramento temporário nos dois lados do equipamento.' },
  { id: 'carcaca', acao: 'Aterrar a carcaça do TP', doc: 6, feito: 'Carcaça aterrada. Condições do procedimento cumpridas.', foco: 'tp', por: 'Só falta a carcaça.' },
];
