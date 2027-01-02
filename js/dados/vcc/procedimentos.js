// Transcrição adaptada de três procedimentos de manutenção do serviço auxiliar CC 125 V, com a folha de origem.
// Os campos "texto" seguem a redação do documento, com nomes, sistemas e códigos internos trocados por termos genéricos.
// "folha" é texto com a faixa da seção ("6 a 8") quando a folha exata de cada item não foi anotada.
// Fora da transcrição: "obs*" (ressalvas da avaliação, sempre mostradas à parte), "dica", "aviso", "situacao" e "cena" (o que o 3D mostra).

const DOCS = [
  'SS – Solicitação de serviço aprovada;',
  'APR – Análise preliminar de risco preenchida;',
  'PT – Permissão de trabalho aprovada;',
  'Certificado de treinamento NR-10 e NR-35;',
  'Controle de FISPQ;',
  'Procedimento de comunicação e investigação de acidentes;',
  'Procedimento de resposta e emergência;',
  'Check list de veículos.',
];
const REFS = ['ABNT NBR 5410, NBR 16690, NBR 14039, NR 10 – SEP', 'Esquema do painel', 'Manuais, dimensionais e esquemas do retificador e das baterias'];
const CEU = 'Realizar procedimento em dias de céu limpo, sem chuvas ou descargas atmosféricas.';
const EPI = ['Capacete.', 'Botas.', 'Óculos de segurança.', 'Vestimenta antichama classe 2.'];
const SEMPRE_VIVO = 'O banco nunca desliga: mesmo sem CA e com o disjuntor aberto, há tensão nos polos.';
const METAL = 'Use ferramenta isolada e tire anel, relógio e corrente. Ferramenta encostada em dois polos causa arco e espalha metal derretido.';
const GAS = 'Na carga a bateria pode soltar hidrogênio: nada de chama ou faísca, e mantenha a ventilação.';

const OBS_EPI = 'O documento não lista luva isolante, protetor facial, luva e avental para ácido, lava-olhos nem tapete isolante. Defina na APR.';
const OBS_TORQUIMETRO = ` O documento também põe o torquímetro nesta lista, mas ele é ferramenta, não proteção.`;
const OBS_ENERGIZADO = 'O documento não diz se o reaperto é feito energizado, nem como bloquear o 72.G1 e o retificador. Também não fala do efeito de tirar a CC da proteção: sem CC a proteção não atua e o disjuntor não abre. Combine com a operação antes de começar.';
const OBS_SEM_TORQUE = 'O documento não informa o torque desta junta. Confira com o fabricante. Não use aqui o torque dos polos da bateria.';
const OBS_136 = 'O 136 do documento é arredondamento: 2,27 x 60 = 136,2 V. Com a margem de 1%, a faixa vai de 134,8 a 137,6 V.';
const OBS_MAIS_MENOS = 'Em alguns pontos do documento o sinal ± sumiu ("2,27 1%V"). Leia 2,27 V com 1% para mais ou para menos.';
const OBS_A45 = 'Os disjuntores 72.A42 a 72.A45 são citados no documento, mas não foram identificados nas fotos. Localize no painel e no esquema.';
const OBS_ILUSTRA = (x) => `${x} consta no documento, mas não aparece nas fotos. A posição no 3D é ilustrativa: localize no esquema.`;
const OBS_ACIDO = 'O eletrólito é ácido: não toque sem a proteção definida na APR. O documento não diz como conter nem neutralizar o vazamento.';
const OBS_VALVULA = 'Nunca abra nem remova a válvula. O elemento é selado e não recebe água.';
const OBS_RETIFICADOR = 'Não há foto do retificador. O modelo 3D é ilustrativo: a posição das peças pode ser outra.';
const OBS_DJ = 'O documento não escreve a função de DJE, DJB e DJC. Confira no esquema o que cada um desliga antes de mexer.';

const PORTA = { caixa: true };
const DENTRO = { caixa: true, interior: true };
const RET = { retificador: true };
const TOTAL = { pontas: { v: 'total+', p: 'total-' }, visor: '135,2' };
const UM = { elemento: 13, pontas: { v: 'e13+', p: 'e13-' }, visor: '2,259' };

/** Os dois tipos de polo da figura 01 (folha 11). nesteBanco = tipo que aparece nas fotos. */
export const TORQUE_POLOS = [
  { id: 'macho', nome: 'Polo com parafuso insertado (macho)', aperto: 'Aperta a porca', fixador: 'Porca 5/16"', torque: '10 a 12 Nm', min: 10, max: 12, unidade: 'Nm', folha: 11, figura: 'Figura 01', nesteBanco: true,
    reconhecer: 'Um parafuso sem cabeça, o prisioneiro, sai do polo. O terminal do cabo entra nele e a porca vai por cima.',
    obs: 'É o tipo do banco das fotos. A etiqueta do elemento traz "TORQUE 10 à 12 Nm", o mesmo valor do documento. Erro clássico: aplicar 18 a 20 Nm aqui. Aperto em excesso danifica o polo de chumbo.' },
  { id: 'femea', nome: 'Polo com inserto de latão (fêmea)', aperto: 'Aperta o parafuso', fixador: 'Parafuso 5/16"', torque: '18 a 20 Nm', min: 18, max: 20, unidade: 'Nm', folha: 11, figura: 'Figura 01', nesteBanco: false,
    reconhecer: 'O polo tem um furo com rosca de latão. O parafuso passa pelo terminal do cabo e entra no polo.',
    obs: 'Não é o tipo do banco das fotos. Só use este valor depois de ver que o polo tem rosca por dentro e de conferir a etiqueta do elemento.' },
];
const [MACHO, FEMEA] = TORQUE_POLOS;

export const PROCEDIMENTOS = [
  // ------------------------------------------------------------------ P1
  {
    id: 'P1', codigo: 'Procedimento 1', nome: 'Inspeção sensitiva', energizado: true, situacao: 'Sistema energizado: o banco nunca desliga',
    resumo: 'Olhar, ouvir e medir a tensão total, com o sistema funcionando.',
    aviso: `Sistema energizado. ${SEMPRE_VIVO} Olhe sem tocar em partes vivas e não abra disjuntor: ele pode alimentar a proteção. ${GAS}`,
    periodicidade: 'Mensal', pessoal: '2 técnicos', horas: '2 h', hh: '4 HH', tipo: 'Inspeção sensitiva', folhas: '6 a 8',
    objetivo: 'Verificar a integridade do sistema de corrente contínua.',
    condicoes: [CEU, 'Local: sala de controle e sala de baterias.'],
    epi: EPI, obsEpi: OBS_EPI,
    materiais: ['Smartphone ou tablet com o aplicativo de registro;', 'Rádio;', 'Termômetro digital;', 'Sacos de lixo.'],
    obsMateriais: 'Os passos usam itens que não estão na lista: voltímetro, pincel, aspirador de pó, pano limpo e desengripante. Separe antes de sair.',
    documentos: DOCS, referencias: REFS,
    blocos: [
      { item: '8.1', titulo: 'Painel PSA-CC', passos: [
        { texto: 'Verificar limpeza e conservação do painel.', folha: '6 a 8', foco: 'painel', dica: 'Comece por fora, com a porta fechada. Passe para dentro só depois.' },
        { texto: 'Verificar limpeza, conservação e funcionamento do voltímetro.', folha: '6 a 8', foco: 'voltimetro', cena: { tensao: 130 }, dica: 'Anote o valor do ponteiro. Depois compare com a medição no banco.', obs: 'Nas fotos o ponteiro marca cerca de 130 V e o instrumento portátil, 135,2 V. Compare e registre. Só a foto não prova que o medidor está ruim.' },
        { texto: 'Verificar limpeza, conservação e funcionamento do amperímetro.', folha: '6 a 8', foco: 'amperimetro', cena: { corrente: 15 }, dica: 'Nas fotos ele marca cerca de 15 A. Compare com a ronda anterior.' },
        { texto: 'Verificar limpeza, conservação e funcionamento dos disjuntores 72.A1 até 72.A45.', folha: '6 a 8', foco: 'disjuntores', cena: PORTA, dica: 'Confira a posição de cada alavanca com a plaqueta. Não ligue nem desligue para testar.', obs: OBS_A45 },
        { texto: 'Verificar limpeza, conservação e funcionamento do disjuntor 72.G1.', folha: '6 a 8', foco: 'disj-geral', cena: { ...DENTRO, ligado: true }, dica: 'Na porta, vermelho aceso quer dizer 72.G1 ligado. Verde quer dizer desligado.', obs: `${OBS_ILUSTRA('O 72.G1')} Não manobre para testar: ele é o disjuntor geral.` },
        { texto: 'Verificar canaletas soltas e, se encontrado, ajustar.', folha: '6 a 8', foco: 'painel', cena: { ...DENTRO, defeito: 'canaleta' }, dica: 'Canaleta solta simulada no 3D.', obs: 'Dentro do painel há partes vivas. Ajuste só com a proteção definida na APR.' },
        { texto: 'Verificar se as entradas de cabos estão devidamente vedadas.', folha: '6 a 8', foco: 'painel', cena: DENTRO, dica: 'Furo aberto deixa entrar poeira, umidade e bicho.' },
        { texto: 'Verificar ausência de umidade dentro do painel.', folha: '6 a 8', foco: 'painel', cena: DENTRO, dica: 'Procure gota, mancha de água e ferrugem nova no fundo.' },
        { texto: 'Verificar corrosão, empenamento e coloração incomum nos componentes.', folha: '6 a 8', foco: 'barramentos', cena: { ...DENTRO, defeito: 'oxidacao' }, dica: 'Plástico amarelado ou marrom costuma ser sinal de calor. Oxidação simulada no 3D.', obs: 'Neste painel os condutores verdes não são terra: são um polo vivo da CC. Não toque e confirme no esquema.' },
        { texto: 'Verificar ruído e alarmes ativos no monitoramento sobre esse painel.', folha: '6 a 8', foco: 'sinaleiros', cena: { alarme: true }, dica: 'Olhe também LA1 e LA2: em normal as duas brilham fraco e igual. Alarme simulado no 3D.' },
        { texto: 'Verificar indícios de corrosão na estrutura e internamente.', folha: '6 a 8', foco: 'painel', cena: { ...DENTRO, defeito: 'ferrugem' }, dica: 'Olhe a base, os cantos e as dobradiças. Ferrugem simulada no 3D.' },
        { texto: 'Verificar se o painel está fixado corretamente, sem parafusos soltos, firme e sem balanço.', folha: '6 a 8', foco: 'painel', cena: { defeito: 'parafuso' }, dica: 'Olhe os parafusos da base. Não force o painel para ver se balança.' },
        { texto: 'Verificar abraçadeiras e eletrodutos soltos. Se necessário, reapertar.', folha: '6 a 8', foco: 'painel', cena: DENTRO, obs: OBS_SEM_TORQUE },
        { texto: 'Verificar portas e trincos (abertura e fechamento). Se necessário, aplicar desengripante.', folha: '6 a 8', foco: 'painel', cena: PORTA, dica: 'Aplique no pano, longe das partes elétricas. Não borrife dentro do painel.' },
        { texto: 'Verificar iluminação interna: ao abrir as portas deve estar acesa.', folha: '6 a 8', foco: 'iluminacao', cena: DENTRO, dica: 'Se não acender, a causa pode ser a lâmpada (LP1, LP2) ou o contato da porta (FC1, FC2).' },
        { texto: 'Verificar ventiladores, exaustores e filtros.', folha: '6 a 8', foco: 'painel', cena: DENTRO, dica: 'Se o painel não tiver algum deles, registre como não aplicável.' },
      ] },
      { item: 'Tabela', titulo: 'geral do documento, itens do painel', passos: [
        { texto: 'Verificar indícios de aquecimento em disjuntores e conectores.', folha: '3 e 4', foco: 'disjuntores', cena: { ...PORTA, termo: true, quente: 'disjuntores' }, dica: 'Procure plástico derretido, cor escura e cheiro de queimado. Ponto quente simulado no 3D.', obs: 'O documento pede só a inspeção visual. Termografia não está no documento.' },
        { texto: 'Verificar se há dispositivo queimado ou danificado.', folha: '3 e 4', foco: 'disjuntores', cena: DENTRO, dica: 'Fotografe a peça e a plaqueta com o TAG.' },
        { texto: 'Verificar sinais de mau contato em entradas de cabos, bornes e terminais.', folha: '3 e 4', foco: 'barramentos', cena: DENTRO, dica: 'Marca de faísca, fio solto e isolação escura perto do borne são os sinais. Não puxe o cabo.' },
        { texto: 'Comparar as TAGs com o projeto.', folha: '3 e 4', foco: 'disjuntores', cena: PORTA, dica: 'Prefixo 72 é disjuntor de corrente contínua. Prefixo 52 é de corrente alternada.', obs: 'Nas fotos, o 72.A29 é reserva e está ligado. O 72.A22 tem carga identificada e está desligado. Confirme no projeto, sem manobrar.' },
      ] },
      { item: '8.2', titulo: 'Sala de baterias', passos: [
        { texto: 'Verificar estado e conservação do banco.', folha: '6 a 8', foco: null, cena: { rotulos: true }, dica: 'Siga a ordem dos números: uma coluna desce, a próxima sobe. Assim nenhum dos 60 fica de fora.' },
        { texto: 'Verificar se os terminais de cada bateria estão sem formação de azinhavre.', folha: '6 a 8', foco: 'polos', cena: { defeito: 'azinhavre' }, dica: 'Azinhavre é uma crosta esverdeada ou azulada no metal. Simulado no 3D.', obs: 'Não raspe com ferramenta de metal: o polo está vivo.' },
        { texto: 'Verificar a estabilidade da estante.', folha: '6 a 8', foco: 'estante', dica: 'Olhe de longe se está reta. Não balance: o banco é pesado e está ligado.' },
        { texto: 'Verificar a fixação das cantoneiras e cavaletes.', folha: '6 a 8', foco: 'estante', cena: { defeito: 'parafuso' }, dica: 'Parafuso solto simulado no 3D.' },
        { texto: 'Verificar os pés da estante (polipropileno).', folha: '6 a 8', foco: 'pes', dica: 'Procure pé rachado, amassado ou fora do lugar.' },
        { texto: 'Verificar limpeza e conservação da sala.', folha: '6 a 8', foco: null, dica: 'Nada guardado perto do banco. A faixa amarela do piso deve ficar livre.' },
        { texto: 'Verificar o ar-condicionado (01 unidade).', folha: '6 a 8', foco: 'ar', dica: 'Confira se liga, se gela e se não pinga perto do banco.' },
        { texto: 'Verificar se a temperatura da sala está entre 20 e 25 °C.', folha: '6 a 8', foco: 'ar', dica: 'No exemplo das fotos a sala estava com 31,5 °C: fora. Calor encurta a vida da bateria.', obs: 'O documento não diz o que fazer fora da faixa. A tensão de flutuação vale para 25 °C: confira com o fabricante se há compensação por temperatura.' },
        { texto: 'Verificar vazamento ou dano no vaso ou tampa. Havendo vazamento de eletrólito, procurar a causa.', folha: '6 a 8', foco: 'elemento', cena: { defeito: 'vazamento' }, dica: 'Olhe também o piso e a fileira de baixo. Vazamento simulado no 3D.', obs: OBS_ACIDO },
        { texto: 'Havendo trincas no vaso ou tampa, deve-se substituir o elemento.', folha: '6 a 8', foco: 'elemento', cena: { defeito: 'trinca' }, dica: 'Anote o número do elemento e fotografe. Trinca simulada no 3D.', obs: 'O documento não traz o passo a passo da troca. Não faça durante a inspeção: abra um serviço próprio.' },
        { texto: 'Verificar se os elementos estão sem deformação física.', folha: '6 a 8', foco: 'elemento', cena: { defeito: 'estufado' }, dica: 'Compare com o vizinho. Vaso estufado simulado no 3D.' },
        { texto: 'Verificar se as válvulas de segurança não estão atuadas.', folha: '6 a 8', foco: 'valvula', dica: 'Só olhe. Umidade ou mancha em volta merece registro.', obs: OBS_VALVULA },
        { texto: 'Verificar o exaustor da sala.', folha: '6 a 8', foco: 'exaustor', dica: 'Ele ajuda a tirar o hidrogênio da sala. Parado é anormalidade: avise.' },
        { texto: 'Verificar a iluminação da sala.', folha: '6 a 8', foco: null, dica: 'Acenda tudo antes de começar a olhar o banco.' },
      ] },
      { item: '8.3', titulo: 'Tensão de flutuação', passos: [
        { texto: 'Medir com voltímetro a tensão total em flutuação.', folha: '6 a 8', foco: null, cena: TOTAL, dica: 'Escala de tensão contínua. Ponta vermelha no + do 001, preta no − do 060. Encoste uma ponta por vez.', obs: 'São mais de 130 V em contínua. O documento não lista luva isolante: defina na APR.' },
        { texto: 'Comparar com o critério: "2,27Vcc +/- 1% V por elemento x número de elementos (60) = 136 Vcc a 25° C".', folha: '6 a 8', foco: null, cena: TOTAL, dica: 'No exemplo das fotos: 135,2 V, dentro da faixa.', obs: OBS_136 },
        { texto: 'Registrar o valor medido.', folha: '6 a 8', foco: 'voltimetro', cena: { visor: '135,2', tensao: 130 }, dica: 'Anote também a temperatura da sala e o valor do voltímetro do painel.' },
      ] },
      { item: '8.4', titulo: 'Retificador', passos: [
        { texto: 'Verificar a parte externa: oxidação, ferrugem e avarias na pintura.', folha: '6 a 8', foco: 'retificador', cena: { defeito: 'ferrugem' }, dica: 'Ferrugem simulada no 3D.', obs: OBS_RETIFICADOR },
        { texto: 'Verificar ausência de alarmes na Unidade de Supervisão SP2.', folha: '6 a 8', foco: 'supervisao', dica: 'Se houver alarme, fotografe a tela antes de tocar em qualquer tecla.' },
        { texto: 'Ao abrir a porta, verificar o acionamento da lâmpada.', folha: '6 a 8', foco: 'retificador', cena: RET, dica: 'A lâmpada deve acender sozinha quando a porta abre.' },
        { texto: 'Verificar as dobradiças. Se necessário, aplicar desengripante.', folha: '6 a 8', foco: 'retificador', cena: RET, dica: 'Pouco produto, no pano, longe das placas e dos bornes.' },
        { texto: 'Verificar a limpeza interna.', folha: '6 a 8', foco: 'retificador', cena: { ...RET, defeito: 'poeira' }, dica: 'Poeira segura calor. Poeira simulada no 3D.' },
        { texto: 'Verificar ruídos anormais.', folha: '6 a 8', foco: 'retificador', cena: RET, dica: 'Zumbido baixo costuma ser normal. Estalo, chiado ou raspado, não.' },
        { texto: 'Verificar se os ventiladores estão funcionando e livres de poeira.', folha: '6 a 8', foco: 'ventiladores', cena: RET, dica: 'Não ponha o dedo nem pincel com ele girando.', obs: 'Alguns ventiladores só ligam com calor. Confira no manual antes de dizer que está com defeito.' },
        { texto: 'Verificar a conservação de disjuntores, conectores e barramentos.', folha: '6 a 8', foco: 'disj-retificador', cena: RET },
        { texto: 'Verificar sinais visuais de aquecimento nos componentes internos.', folha: '6 a 8', foco: 'disj-retificador', cena: { ...RET, termo: true, quente: 'disj-retificador' }, dica: 'Procure cor escura, plástico mole e cheiro de queimado. Ponto quente simulado no 3D.' },
      ] },
      { item: '8.5', titulo: 'Conservação e limpeza', passos: [
        { texto: 'Fazer a limpeza interna com pincel e aspirador de pó.', folha: '6 a 8', foco: 'painel', cena: { ...DENTRO, defeito: 'poeira' }, dica: 'O 3D mostra o painel como exemplo. Poeira simulada.', obs: 'Há partes vivas por dentro. Use pincel sem metal e bico isolante no aspirador, com a proteção definida na APR.' },
        { texto: 'Limpar a carcaça com pano limpo.', folha: '6 a 8', foco: 'painel', dica: 'Pano seco. Cuidado para não girar a chave nem apertar os botões da porta.' },
        { texto: 'Verificar o estado dos filtros (quando aplicável).', folha: '6 a 8', foco: 'retificador', dica: 'Filtro entupido segura o ar e esquenta o equipamento.' },
      ] },
      { item: '8.6', titulo: 'Identificação', passos: [
        { texto: 'Conferir a identificação dos equipamentos do sistema Vcc conforme o projeto.', folha: '6 a 8', foco: null, cena: { rotulos: true }, dica: 'Leve o esquema do painel. Plaqueta apagada ou trocada pode fazer alguém desligar o circuito errado.' },
      ] },
    ],
  },

  // ------------------------------------------------------------------ P2
  {
    id: 'P2', codigo: 'Procedimento 2', nome: 'Preventiva elétrica nas baterias de 125 Vcc', energizado: true, situacao: 'Banco energizado: o banco nunca desliga',
    resumo: 'Medir o total e cada elemento, olhar o banco e conferir o aperto dos polos.',
    aviso: `${SEMPRE_VIVO} ${METAL} ${GAS}`,
    periodicidade: 'Semestral', pessoal: '2 técnicos', horas: '8 h', hh: '16 HH', tipo: 'Preventiva elétrica', folhas: '9 a 11',
    objetivo: 'Garantir a vida útil das baterias chumbo ácidas.',
    condicoes: [CEU, 'Local: sala de controle e sala de baterias.'], obsCondicoes: OBS_ENERGIZADO,
    epi: EPI, obsEpi: OBS_EPI + OBS_TORQUIMETRO,
    materiais: ['Aplicativo de registro;', 'Termômetro digital;', 'Caixa de ferramentas isoladas;', 'Lanterna;', 'Multímetro;', 'Torquímetro para parafusos 5/16" e até 20 Nm;', 'Rádio;', 'Aspirador de pó ou soprador elétrico.'],
    obsMateriais: 'O passo de ferrugem pede limpar, tratar, pintar ou retocar, mas a lista não traz material de limpeza nem tinta. O documento também não diz qual usar.',
    documentos: DOCS, referencias: REFS,
    obsResumo: 'Não está no documento: teste de capacidade (descarga), resistência interna, temperatura por elemento, termografia e medição de cada polo para a terra. Pergunte à engenharia se entram em outro plano.',
    blocos: [
      { item: '8.1', titulo: 'Tensão total em flutuação', passos: [
        { texto: 'Medir com voltímetro a tensão total em flutuação.', folha: '9 a 11', foco: null, cena: TOTAL, dica: 'Ponta vermelha no + do 001, preta no − do 060. Valor negativo no visor é ponta trocada.' },
        { texto: 'Comparar com o critério: 2,27 Vcc ±1% por elemento x 60 elementos = 136 Vcc a 25 °C.', folha: '9 a 11', foco: null, cena: TOTAL, dica: 'Total certo não garante que todos estão certos: um alto pode esconder um baixo. Por isso vem a medição individual.', obs: OBS_136 },
      ] },
      { item: '8.2', titulo: 'Tensão individual por elemento', passos: [
        { texto: 'Usar voltímetro com classe de precisão melhor que 0,5%.', folha: '9 a 11', foco: null, cena: UM, dica: 'A margem é só de 0,023 V para cada lado. Instrumento ruim reprova elemento bom. Veja a validade da calibração.' },
        { texto: 'Medir a tensão individual de cada elemento.', folha: '9 a 11', foco: null, cena: UM, dica: 'Vá do 001 ao 060 na ordem dos números. Nas colunas ímpares o + fica em cima. Nas pares, embaixo.' },
        { texto: 'Comparar com a faixa de 2,27 ±1% V/elemento a 25 °C.', folha: '9 a 11', foco: null, cena: UM, dica: 'A faixa vai de 2,247 a 2,293 V. Exemplo das fotos: elemento 013 com 2,259 V, dentro.', obs: OBS_MAIS_MENOS },
        { texto: 'Elemento com distorção maior que o permissível deverá ser reparado ou substituído.', folha: '9 a 11', foco: null, cena: { elemento: 13, alerta: 'elemento' }, dica: 'Antes de condenar, meça de novo e compare com o registro anterior. Alerta simulado no 3D.', obs: 'O documento não diz como reparar nem como trocar um elemento. Consulte o fabricante. Nunca abra a válvula.' },
        { texto: 'Registrar valores e imagens no sistema de manutenção.', folha: '9 a 11', foco: null, cena: UM, dica: 'O número do elemento deve aparecer na foto junto com o visor.' },
      ] },
      { item: '8.3', titulo: 'Inspeção visual', passos: [
        { texto: 'Verificar vazamento ou dano em vaso e tampa. Havendo vazamento de eletrólito, procurar a causa.', folha: '9 a 11', foco: 'elemento', cena: { defeito: 'vazamento' }, dica: 'Use a lanterna entre um elemento e outro. Vazamento simulado no 3D.', obs: OBS_ACIDO },
        { texto: 'Havendo trincas no vaso ou tampa, deve-se substituir o elemento.', folha: '9 a 11', foco: 'elemento', cena: { defeito: 'trinca' }, dica: 'Trinca simulada no 3D.', obs: 'O documento não traz o passo a passo da troca. Consulte o fabricante.' },
        { texto: 'Verificar pontos de ferrugem na estante.', folha: '9 a 11', foco: 'estante', cena: { defeito: 'ferrugem' }, dica: 'Olhe soldas, cantos e parafusos. Ferrugem simulada no 3D.' },
        { texto: 'Verificar pontos de ferrugem nos parafusos dos conectores.', folha: '9 a 11', foco: 'interligacao', cena: { defeito: 'oxidacao' }, dica: 'As capas de borracha escondem a junta. Oxidação simulada no 3D.', obs: 'Embaixo da capa há parte viva. Só mexa nela com a proteção definida na APR.' },
        { texto: 'Verificar pontos de ferrugem nos terminais.', folha: '9 a 11', foco: 'saida-neg', cena: { defeito: 'oxidacao' }, dica: 'Nas fotos, a saída do 060 tem porca oxidada, riscos na barra e cabo emendado com fita. Anote os três.' },
        { texto: 'Nos pontos com ferrugem: limpar, tratar, pintar ou retocar.', folha: '9 a 11', foco: 'estante', cena: { defeito: 'ferrugem' }, dica: 'Não deixe pó de ferrugem cair sobre os polos.', obs: 'Em geral, pinta-se só a estante. Tinta entre polo e terminal atrapalha o contato. Para conectores e terminais, siga o fabricante. Não use lixadeira: ela solta faísca.' },
      ] },
      { item: '8.4', titulo: 'Interligações', passos: [
        { texto: 'Verificar o reaperto entre porcas e parafusos das interligações, conforme o torque da figura 01.', folha: '9 a 11', foco: 'interligacao', dica: 'Primeiro descubra o tipo de polo: o parafuso sai do polo (macho) ou entra nele (fêmea)?', obs: 'O documento não diz se este reaperto é feito energizado. O polo sempre tem tensão: torquímetro e soquete isolados.' },
        { texto: 'Polo com parafuso insertado (macho), porca 5/16": aplicar 10 a 12 Nm.', folha: 11, figura: 'Figura 01', foco: 'polos', cena: { torque: 'macho' }, torque: { valor: MACHO.torque, onde: 'Porca 5/16" no polo macho', extra: 'É o tipo do banco das fotos' }, dica: 'Ajuste o torquímetro antes de encostar. Puxe devagar e pare no primeiro estalo.', obs: 'Não aplique 18 a 20 Nm aqui. Aperto em excesso danifica o polo de chumbo. Este valor vale só para o polo.' },
        { texto: 'Polo com inserto de latão (fêmea), parafuso 5/16": aplicar 18 a 20 Nm.', folha: 11, figura: 'Figura 01', foco: 'polos', cena: { torque: 'femea' }, torque: { valor: FEMEA.torque, onde: 'Parafuso 5/16" no polo fêmea', extra: 'Não é o tipo do banco das fotos' }, dica: 'O 3D mostra este polo só para comparar.', obs: 'O banco das fotos é macho e a etiqueta diz 10 a 12 Nm. Confira o polo e a etiqueta antes de usar este valor.' },
      ] },
    ],
  },

  // ------------------------------------------------------------------ P3
  {
    id: 'P3', codigo: 'Procedimento 3', nome: 'Preventiva mecânica, reaperto', energizado: true, situacao: 'Banco sempre energizado. Painel: combine com a operação',
    resumo: 'Reapertar terminais do painel, da estante, do banco e do retificador.',
    aviso: `${SEMPRE_VIVO} ${METAL} O documento não diz se o painel e o retificador ficam ligados no reaperto: combine com a operação antes.`,
    nota: { folha: '12 a 14', texto: 'Nota 8: Após todo torque lacrar o parafuso com o uso de marcador industrial nos parafusos.' },
    periodicidade: 'Semestral (folha 5) ou anual (folha 12)', pessoal: '2 técnicos', horas: '8 h', hh: '16 HH', tipo: 'Preventiva mecânica', folhas: '12 a 14',
    obsHoras: 'A tabela da folha 5 diz semestral. A ficha da folha 12 diz anual. Confirme qual vale antes de programar.',
    objetivo: 'Resumo didático: reapertar terminais e fixações do painel, da sala de baterias e do retificador. O texto original do objetivo não foi transcrito.',
    condicoes: [CEU, 'Local: sala de controle e sala de baterias.'], obsCondicoes: OBS_ENERGIZADO,
    epi: EPI, obsEpi: OBS_EPI + OBS_TORQUIMETRO,
    materiais: ['Aplicativo de registro;', 'Rádio;', 'Chave de painel;', 'Toalhas industriais;', 'Maleta de ferramentas elétricas;', 'Torquímetro de estalo 2 a 25 Nm, encaixe 9x12 mm;', 'Torquímetro de estalo 20 a 100 Nm, encaixe M12;', 'Torquímetro axial com escape 1 a 6 ou 4 a 9 Nm, encaixe sextavado 1/4" com bits fenda simples 8 mm;', 'Sacos de lixo.'],
    obsMateriais: 'Os passos usam itens que não estão na lista: marcador industrial, graxa branca, pincel e multímetro para a tomada TM1. Há três torquímetros na lista, mas o documento só dá torque para os polos da bateria (folha 11).',
    documentos: DOCS, referencias: REFS,
    blocos: [
      { item: '9.1', titulo: 'Painel PSA-CC, com chave isolada', passos: [
        { texto: 'Com chave isolada, reapertar os terminais do disjuntor 72.G1.', folha: '12 a 14', foco: 'disj-geral', cena: DENTRO, dica: 'Um borne por vez. Marque com o marcador antes de ir para o próximo.', obs: `${OBS_ILUSTRA('O 72.G1')} ${OBS_SEM_TORQUE}` },
        { texto: 'Com chave isolada, reapertar os terminais dos componentes auxiliares de comando e proteção do 72.G1.', folha: '12 a 14', foco: 'disj-geral', cena: DENTRO, dica: 'São fios finos. Soltar um deles pode mandar sinal errado ou desligar o 72.G1.', obs: OBS_SEM_TORQUE },
        { texto: 'Com chave isolada, reapertar os terminais do shunt SH1.', folha: '12 a 14', foco: 'shunt', cena: DENTRO, dica: 'O shunt mede a corrente para o amperímetro. Nunca solte o parafuso com corrente passando.', obs: `${OBS_ILUSTRA('O SH1')} ${OBS_SEM_TORQUE}` },
        { texto: 'Com chave isolada, reapertar os terminais do voltímetro.', folha: '12 a 14', foco: 'voltimetro', cena: PORTA, dica: 'Os terminais ficam atrás do medidor, na parte de dentro da porta.', obs: OBS_SEM_TORQUE },
        { texto: 'Com chave isolada, reapertar os terminais do amperímetro.', folha: '12 a 14', foco: 'amperimetro', cena: PORTA, dica: 'Depois do reaperto, veja se o ponteiro voltou ao valor de antes.', obs: OBS_SEM_TORQUE },
        { texto: 'Com chave isolada, reapertar os terminais dos disjuntores 72.A1 a 72.A45.', folha: '12 a 14', foco: 'disjuntores', cena: DENTRO, dica: 'Siga a ordem dos números, coluna ímpar e depois coluna par. Cuidado para não esbarrar nas alavancas.', obs: `${OBS_SEM_TORQUE} ${OBS_A45}` },
        { texto: 'Com chave isolada, reapertar o circuito de iluminação: LP1, LP2, contatos FC1 e FC2 e disjuntor 52.A4.', folha: '12 a 14', foco: 'iluminacao', cena: DENTRO, dica: '52 é corrente alternada: este circuito não vem do banco. Depois, abra e feche a porta para testar a luz.', obs: OBS_SEM_TORQUE },
        { texto: 'Medir 127 VCA na tomada TM1.', folha: '12 a 14', foco: 'tomada', cena: { ...DENTRO, pontas: { v: 'tm1f', p: 'tm1n' }, visor: '127' }, dica: 'Mude o multímetro para tensão alternada. Na escala contínua a leitura sai errada.', obs: `${OBS_ILUSTRA('A TM1')} O documento não dá a faixa aceita. O valor no visor é o do documento, não uma medição.` },
      ] },
      { item: '9.2', titulo: 'Sala de baterias', passos: [
        { texto: 'Reapertar os parafusos da estante, sextavados 3/8"x1.1/4", 1/4"x1.3/4", 3/8"x2" e 3/8"x1".', folha: '12 a 14', foco: 'estante', cena: { defeito: 'parafuso' }, dica: 'Cuidado com a ponta da chave perto dos polos. Parafuso solto simulado no 3D.', obs: OBS_SEM_TORQUE },
        { texto: 'Aplicar reaperto nos 6 pés da estante, de polipropileno.', folha: '12 a 14', foco: 'pes', dica: 'O pé é de plástico: força demais racha.', obs: OBS_SEM_TORQUE },
        { texto: 'Verificar as conexões dos elementos.', folha: '12 a 14', foco: 'polos', cena: { torque: 'macho' }, torque: { valor: MACHO.torque, onde: 'Porca 5/16" no polo macho, tipo do banco das fotos', extra: 'Valor da figura 01, folha 11, no Procedimento 2' }, dica: 'Reaperto é conferir o torque, não apertar um pouco mais a cada visita.', obs: 'Aperto em excesso danifica o polo de chumbo. Não use este valor em outra junta.' },
        { texto: 'Reaplicar graxa branca nos polos.', folha: '12 a 14', foco: 'polos', dica: 'Limpe antes. Camada fina, só para proteger o metal do ar.', obs: 'O documento não diz qual é a "graxa branca". Confira o produto indicado pelo fabricante da bateria.' },
      ] },
      { item: '9.3', titulo: 'Retificador', passos: [
        { texto: 'Verificar a parte externa.', folha: '12 a 14', foco: 'retificador', dica: 'Mesmos pontos da inspeção mensal: oxidação, ferrugem e pintura.', obs: OBS_RETIFICADOR },
        { texto: 'Reapertar os terminais da Unidade de Supervisão SP2.', folha: '12 a 14', foco: 'supervisao', cena: RET, dica: 'São bornes pequenos: pouca força.', obs: OBS_SEM_TORQUE },
        { texto: 'Verificar a lâmpada ao abrir a porta.', folha: '12 a 14', foco: 'retificador', cena: RET, dica: 'Deve acender sozinha.' },
        { texto: 'Com chave isolada, reapertar os terminais do DJE-40A.', folha: '12 a 14', foco: 'disj-retificador', cena: RET, obs: `${OBS_DJ} ${OBS_SEM_TORQUE}` },
        { texto: 'Com chave isolada, reapertar os terminais do DJB-80A.', folha: '12 a 14', foco: 'disj-retificador', cena: RET, dica: 'Disjuntor aberto pode continuar com tensão do lado do banco. Meça os dois lados.', obs: `${OBS_DJ} ${OBS_SEM_TORQUE}` },
        { texto: 'Com chave isolada, reapertar os terminais do DJC-63A.', folha: '12 a 14', foco: 'disj-retificador', cena: RET, obs: `${OBS_DJ} ${OBS_SEM_TORQUE}` },
        { texto: 'Com chave isolada, reapertar os terminais dos DPS 1, 2 e 3.', folha: '12 a 14', foco: 'dps', cena: RET, dica: 'Aproveite para olhar o indicador de estado do DPS, se ele tiver.', obs: OBS_SEM_TORQUE },
        { texto: 'Com chave isolada, reapertar os terminais dos disjuntores DJ1 a DJ8.', folha: '12 a 14', foco: 'disj-retificador', cena: RET, dica: 'Conte os oito antes de fechar a porta.', obs: OBS_SEM_TORQUE },
      ] },
      { item: '9.4', titulo: 'Limpeza', passos: [
        { texto: 'Limpar ventiladores, exaustores e filtros.', folha: '12 a 14', foco: 'ventiladores', cena: { ...RET, defeito: 'poeira' }, dica: 'Só com o ventilador parado e sem chance de ligar sozinho. Poeira simulada no 3D.' },
        { texto: 'Limpar com pincel, com CUIDADO para não tocar em partes ativas, a parte superior das baterias, terminais, tampas e válvulas.', folha: '12 a 14', foco: 'elemento', cena: { defeito: 'poeira' }, dica: 'Pincel seco, sem metal no cabo nem na virola. Poeira simulada no 3D.', obs: `${OBS_VALVULA} Sem solvente: produto errado ataca o plástico.` },
      ] },
      { item: 'Nota 8', titulo: 'Lacre', passos: [
        { texto: 'Após todo torque lacrar o parafuso com o uso de marcador industrial nos parafusos.', folha: '12 a 14', foco: 'polos', cena: { torque: 'macho' }, dica: 'Faça um risco só, da porca até a peça fixa. Na próxima ronda, risco quebrado mostra que girou.' },
      ] },
    ],
  },
];

const SEM = (onde, extra) => ({ valor: 'Sem valor', onde, extra: `${extra}. O documento não informa`, proc: 'P3', folha: '12 a 14', conferir: true });
export const TORQUES = [
  { valor: MACHO.torque, onde: 'Polo da bateria com parafuso insertado (macho)', extra: 'Porca 5/16". É o banco das fotos', proc: 'P2', folha: 11, polo: 'macho' },
  { valor: FEMEA.torque, onde: 'Polo da bateria com inserto de latão (fêmea)', extra: 'Parafuso 5/16". Não é o banco das fotos', proc: 'P2', folha: 11, polo: 'femea' },
  SEM('Parafusos da estante', 'Sextavados 3/8"x1.1/4", 1/4"x1.3/4", 3/8"x2" e 3/8"x1"'),
  SEM('Pés da estante', '6 pés de polipropileno'),
  SEM('Disjuntores do painel', '72.G1 e auxiliares, 72.A1 a 72.A45'),
  SEM('Shunt do amperímetro', 'SH1'),
  SEM('Medidores do painel', 'Voltímetro e amperímetro'),
  SEM('Circuito de iluminação do painel', 'LP1, LP2, FC1, FC2 e 52.A4'),
  SEM('Unidade de Supervisão do retificador', 'SP2'),
  SEM('Disjuntores do retificador', 'DJE-40A, DJB-80A, DJC-63A e DJ1 a DJ8'),
  SEM('Protetores contra surto do retificador', 'DPS 1, 2 e 3'),
];
