// Placa do banco de baterias e etiqueta do elemento, explicadas campo a campo. Valores lidos nas fotos.
// larg = colunas (de 12) na réplica. peca = id da peça no modelo. grupo = 'banco' (placa na estante) ou 'elemento' (etiqueta).
// O que não dá para ler na foto fica escrito assim: nenhum número foi deduzido.

const ILEGIVEL = 'ilegível na foto, conferir na placa';
const BRANCO = 'em branco na placa';

export const PLACA = [
  { grupo: 'banco', campo: 'Banco: tipo', valor: '13HR-430', larg: 6, significado: 'Modelo dos elementos deste banco. Use este código para achar o manual e para pedir um elemento igual. Não misture tipos no mesmo banco.', peca: 'placa-banco' },
  { grupo: 'banco', campo: 'Número de elementos', valor: '60', larg: 6, significado: 'São 60 elementos de 2 V ligados em série, um atrás do outro. Em série as tensões se somam.', peca: 'interligacao' },
  { grupo: 'banco', campo: 'Série', valor: '001 a 060', larg: 6, significado: 'A numeração começa no 001, onde fica a saída positiva, e termina no 060, onde fica a negativa.', peca: 'saida-pos' },
  { grupo: 'banco', campo: 'Tensão nominal', valor: '125 Vcc', larg: 6, significado: 'É o nome do sistema, não o valor que o voltímetro mostra. 60 x 2 V dá 120 V, e em flutuação o banco fica perto de 136 V.', peca: 'placa-banco' },
  { grupo: 'banco', campo: 'Tensão de flutuação', valor: '136,2 Vcc', larg: 6, significado: 'Tensão que mantém o banco carregado no dia a dia. A conta: 2,27 V x 60 = 136,2 V. O procedimento arredonda para 136 V e aceita 1% para mais ou para menos.', peca: 'retificador' },
  { grupo: 'banco', campo: 'Densidade', valor: 'N/A', larg: 6, significado: 'Não se aplica. O elemento é selado e regulado por válvula: não se abre para medir a densidade do eletrólito.', peca: 'valvula' },
  { grupo: 'banco', campo: 'Capacidade', valor: ILEGIVEL, larg: 6, significado: 'Quanta carga o banco guarda, em Ah. Em série a capacidade não soma: a do banco é a de um elemento. Leia o valor na placa real e compare com a etiqueta do elemento.', peca: 'placa-banco' },
  { grupo: 'banco', campo: 'Tensão de carga', valor: ILEGIVEL, larg: 6, significado: 'Tensão usada para recarregar o banco depois de uma descarga. Em geral é maior que a de flutuação. Não ajuste o retificador sem ler este valor na placa ou no manual.', peca: 'retificador' },
  { grupo: 'banco', campo: 'Tensão final de descarga', valor: ILEGIVEL, larg: 6, significado: 'Limite mínimo na descarga. Abaixo dele a bateria se estraga. Leia na placa real antes de qualquer teste.', peca: 'placa-banco' },
  { grupo: 'banco', campo: 'Corrente de carga', valor: ILEGIVEL, larg: 6, significado: 'Corrente para carregar o banco. Corrente demais esquenta e faz soltar gás. Leia na placa real.', peca: 'retificador' },
  { grupo: 'banco', campo: 'Mês e ano de fabricação do banco', valor: BRANCO, larg: 6, significado: 'Ninguém preencheu. A etiqueta do elemento traz 06/2021. Bateria envelhece mesmo sem uso: a data importa.', peca: 'placa-banco' },
  { grupo: 'banco', campo: 'Data de instalação', valor: BRANCO, larg: 6, significado: 'Ninguém preencheu. Sem ela, fica difícil saber a idade em serviço. Procure no registro de montagem e peça para completar.', peca: 'placa-banco' },

  { grupo: 'elemento', campo: 'Elemento: tipo', valor: '13HR-430', larg: 6, significado: 'Deve ser igual ao tipo da placa do banco. Se um elemento tiver outro código, avise a engenharia.', peca: 'elemento' },
  { grupo: 'elemento', campo: 'Tensão do elemento', valor: '2 V', larg: 6, significado: 'Tensão nominal de um elemento de chumbo-ácido. Em flutuação ele fica entre 2,247 e 2,293 V, a faixa de 2,27 V com 1%.', peca: 'placas-chumbo' },
  { grupo: 'elemento', campo: 'Capacidade do elemento', valor: '430 Ah em 10 h a 25 °C', larg: 12, significado: 'A conta: 430 ÷ 10 = 43 A durante 10 horas, com a bateria nova e a 25 °C. Com corrente maior, ela entrega menos. Isso não é a autonomia do sistema, que o documento não informa.', peca: 'placas-chumbo' },
  { grupo: 'elemento', campo: 'Fabricação', valor: '06/2021', larg: 6, significado: 'Junho de 2021. Serve para acompanhar a idade. Calor encurta a vida: por isso a sala deve ficar entre 20 e 25 °C.', peca: 'elemento' },
  { grupo: 'elemento', campo: 'Etiqueta de torque', valor: 'TORQUE 10 à 12 Nm', larg: 6, significado: 'Aperto da porca do polo. É o mesmo valor do documento para polo macho. Vale só para o polo: não use na estante nem no painel.', peca: 'polos' },
  { grupo: 'elemento', campo: 'Gravado na válvula', valor: 'NÃO ABRIR / DO NOT OPEN', larg: 6, significado: 'A válvula solta gás se a pressão subir e fecha sozinha. Abrir deixa entrar ar e estraga o elemento. Lá dentro há ácido.', peca: 'valvula' },
  { grupo: 'elemento', campo: 'Aviso', valor: 'não remova a(s) válvula(s)', larg: 6, significado: 'Reforça o que está gravado na válvula. Na inspeção, só olhe.', peca: 'valvula' },
  { grupo: 'elemento', campo: 'Número do elemento', valor: '3 dígitos, de 001 a 060', larg: 6, significado: 'Número branco no canto de cima, à direita. Anote sempre junto com a medição e a foto.', peca: 'elemento' },
  { grupo: 'elemento', campo: 'Polaridade', valor: '+ anel vermelho, − anel preto', larg: 6, significado: 'O + e o − também estão em relevo ao lado de cada polo. Nas colunas ímpares o + fica em cima. Nas pares, embaixo.', peca: 'polos' },
];
