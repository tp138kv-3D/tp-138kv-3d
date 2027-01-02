// Telas do QGBT e da média tensão: o que olhar, TAGs citadas no documento e números do relé.
const i = (id, nome, oQueMostra, normal, peca, obs) => ({ id, nome, oQueMostra, normal, peca, obs });
export const FRENTE = [
  i('visor', 'Visor de Q1 e Q2', 'O estado e as correntes do disjuntor, pela janela da porta.', 'Visor aceso e sem aviso.', 'disj-bt', 'Se estiver apagado, o documento manda agendar corretiva. Confira antes se há corrente passando.'),
  i('medidor', 'Multimedidor P1 e P2', 'Tensão, corrente, potência e energia de cada lado.', 'Três fases parecidas entre si.', 'multimedidor'),
  i('luzes', 'Luz vermelha e luz verde', 'Vermelha: disjuntor fechado. Verde: disjuntor aberto.', 'Uma acesa por vez.', 'comando', 'Duas apagadas podem ser lâmpada queimada. Confirme no visor do disjuntor.'),
  i('botoes', 'Botões de abrir e fechar', 'Vermelho abre e verde fecha. Só funcionam no modo local.', 'Inteiros e sem folga.', 'comando'),
  i('chave', 'Chave local ou remoto', 'Diz quem comanda: a pessoa na porta ou a supervisão.', 'Em remoto, na operação normal. Confira a regra do local.', 'comando'),
  i('emergencia', 'Botoeira de emergência', 'Botão grande, para desligar rápido.', 'Solta e inteira.', 'comando', 'Confirme no diagrama o que ela desliga. Ela não prova ausência de tensão.'),
  i('ar', 'Grelhas de ventilação', 'Entrada e saída de ar com filtro.', 'Filtro limpo e ar passando.', 'grelhas'),
  i('com', 'Quadro de comunicação', 'A caixa menor, ao lado do QGBT.', 'Porta fechada e sem água.', 'comunicacao'),
];
export const INTERIOR = [
  i('fus', 'Chaves fusíveis', 'Dez na frente e dez no fundo, em cada lado. Três fusíveis cada.', 'Sem mancha escura, sem cheiro e com etiqueta.', 'fusiveis'),
  i('barra', 'Barramentos', 'Juntam as 20 entradas de cada lado.', 'Cobre limpo e apoios inteiros.', 'barramentos', 'A posição exata não aparece nas fotos: no 3D é ilustrativa.'),
  i('mini', 'Minidisjuntores', 'Comando, luz, tomadas, ventilação e nobreak.', 'Ligados, com etiqueta legível.', 'minidisj'),
  i('dps', 'DPS', 'Protegem contra raio e surto.', 'Visor verde.', 'dps', 'A cor pode mudar conforme o modelo. Confira no manual.'),
  i('tp', 'TPs', 'Reduzem a tensão para a medição.', 'Sem trinca e sem cheiro.', 'tps'),
  i('tc', 'TCs', 'Anéis em volta das barras.', 'Fios S1 e S2 firmes.', 'tcs', 'Nunca abra o secundário com corrente passando. Posição ilustrativa no 3D.'),
  i('clp', 'CLP', 'Junta os sinais e fala com a supervisão.', 'Visor aceso e cartão SD no lugar.', 'clp'),
  i('nobreak', 'Nobreak', 'Segura o CLP e a comunicação.', 'Bateria carregada e sem alarme.', 'nobreak', 'A saída continua viva com a rede desligada. Confira antes de tocar.'),
  i('rede', 'Switch e fibra', 'Levam os dados.', 'Luzes piscando.', 'rede'),
  i('luz', 'Iluminação', 'Acende ao abrir a porta.', 'Acende sempre.', 'iluminacao'),
];
/** [TAG, o que o documento diz, folha, peça] */
export const TAGS = [
  ['Q1', 'Disjuntor geral do lado 1', '10 e 32', 'disj-bt'], ['Q2', 'Disjuntor geral do lado 2', '10 e 34', 'disj-bt'], ['1Q1 a 1Q20', 'Chaves fusíveis do lado 1', 33, 'fusiveis'], ['2Q1 a 2Q20', 'Chaves fusíveis do lado 2', '34 e 35', 'fusiveis'],
  ['RA, SA, TA', 'Barras do lado 1 para o trafo', 31, 'barramentos'], ['RB, SB, TB', 'Barras do lado 2 para o trafo', 31, 'barramentos'], ['PE', 'Barra de terra', 31, 'aterramento'],
  ['P1 e P2', 'Multimedidores', 10, 'multimedidor'], ['XT1 e XT2', 'Chaves de aferição', '32 e 34', 'multimedidor'], ['TP 1 a 6', 'Transformadores de potencial', 10, 'tps'], ['TC 1 a 6', 'Transformadores de corrente', 10, 'tcs'],
  ['T1', 'Transformador auxiliar de 20 kVA', 15, 'trafo-aux'], ['X1 e X3 (U, V, W)', 'Ligação com o trafo T1', 32, 'trafo-aux'], ['Q200', 'Disjuntor do nobreak (UPS)', 33, 'nobreak'], ['Q201', 'Disjuntor da bateria', 33, 'nobreak'],
  ['1S0', 'Botoeira de emergência', 33, 'comando'], ['1S5 e 2S5', 'Chave local ou remoto', '33 e 34', 'comando'], ['1S1 e 2S1', 'Botão fechar', '33 e 34', 'comando'], ['1S2 e 2S2', 'Botão abrir', '33 e 34', 'comando'], ['1H1, 1H2, 2H1, 2H2', 'Luzes de posição', '33 e 34', 'comando'],
  ['F10, F11, F12', 'Fusíveis do quadro de comunicação', 33, 'comunicacao'], ['A100', 'CLP', 10, 'clp'], ['F1 e F2', 'Relés de proteção da média tensão', 10, 'rele'], ['43 L/R', 'Seletora local ou remoto da média tensão', 10, 'rele'], ['V1, L e V2', 'Módulos MV1, central e MV2', 18, 'qgmt'], ['XD3', 'Régua do contato do gás, bornes 33 e 34', 20, 'gas'],
];
export const MEDIA = [
  i('mv1', 'MV1', 'Disjuntor e seccionadora de outro ramal.', 'Posição igual à do supervisório.', 'mv1', 'Confirme no diagrama unifilar o que ele alimenta.'),
  i('central', 'Seccionadora central', 'Liga o painel à rede. Não tem disjuntor.', 'Em linha.', 'central', 'Aviso do painel: aterrar só com o circuito desligado a montante. Confirme no diagrama.'),
  i('mv2', 'MV2', 'Disjuntor e seccionadora do transformador.', 'Em linha e fechado, com geração.', 'mv2', 'Aviso do painel: aterrar só com o inversor desligado. Confirme no diagrama.'),
  i('luz', 'Presença de tensão', 'Uma indicação por fase.', 'As três iguais, com o cabo energizado.', 'indicador', 'Apagado não prova nada. Confirme com detector testado.'),
  i('gas', 'Manômetro do gás', 'Se há SF6 suficiente.', 'Ponteiro na faixa verde.', 'gas'),
  i('rele', 'Relés F1 e F2', 'Corrente, estado e qual proteção atuou.', 'Em serviço, sem trip.', 'rele'),
  i('cabos', 'Tampas dos cabos', 'Atrás delas ficam as terminações.', 'Fechadas e travadas.', 'cabos-mt'),
];
export const RELES = [
  { id: '50', nome: 'Curto instantâneo', texto: 'Corrente muito alta. O relé manda abrir na hora.', causa: 'Curto entre fases no cabo ou no transformador.', linhas: ['TRIP 50', 'CURTO'] },
  { id: '50N', nome: 'Falta à terra instantânea', texto: 'Muita corrente voltando pela terra. Abre na hora.', causa: 'Terminação ou cabo com isolação furada.', linhas: ['TRIP 50N', 'TERRA'] },
  { id: '51', nome: 'Sobrecorrente com tempo', texto: 'Corrente acima do ajuste por algum tempo. Quanto maior, mais rápido abre.', causa: 'Sobrecarga ou um defeito que outra proteção não desligou.', linhas: ['TRIP 51', 'SOBRECARGA'] },
  { id: '51N', nome: 'Falta à terra com tempo', texto: 'Pouca corrente pela terra, mas por tempo demais.', causa: 'Isolação fraca, umidade na terminação.', linhas: ['TRIP 51N', 'TERRA'] },
  { id: '49', nome: 'Sobrecarga térmica', texto: 'O relé calcula o calor acumulado no transformador e abre antes do dano.', causa: 'Muita carga por muito tempo, dia quente, radiador sujo.', linhas: ['TRIP 49', 'TERMICO'] },
];
