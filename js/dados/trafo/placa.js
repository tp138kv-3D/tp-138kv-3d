// Placa de características do transformador (figura da folha 15), explicada campo a campo.
// larg = colunas (de 12) na réplica. peca = id da peça no modelo, quando existe uma.
// Fabricante, tipo, manual, série e modelo do comutador não são reproduzidos: leia no equipamento.

export const PLACA = [
  { campo: 'Equipamento', valor: 'Transformador de potência', larg: 8, significado: 'Muda o nível de tensão e leva energia de um lado para o outro. Aqui ele eleva 34,5 kV para 138 kV.', peca: 'tanque' },
  { campo: 'Fabricante', valor: 'ver no equipamento', larg: 4, significado: 'Quem fez o transformador. É para ele que se liga em caso de dúvida técnica ou garantia.' },
  { campo: 'Ano, série, tipo, pedido e manual', valor: 'ver no equipamento', larg: 12, significado: 'Identificam esta unidade. O número de série precisa bater com a etiqueta da amostra de óleo: é assim que se evita coletar no equipamento errado.', peca: 'placa' },
  { campo: 'Norma', valor: 'NBR-5356-1/2007', larg: 6, significado: 'Norma brasileira de transformadores de potência usada no projeto e nos ensaios.' },
  { campo: 'Frequência', valor: '60 Hz', larg: 3, significado: 'A rede troca de sentido 60 vezes por segundo. O transformador só trabalha certo nessa frequência.' },
  { campo: 'Nº de fases', valor: '3', larg: 3, significado: 'Trifásico: três conjuntos de enrolamentos no mesmo tanque.' },
  { campo: 'Potência ONAN', valor: '70.000 kVA', larg: 4, significado: '70 MVA com os ventiladores parados. ONAN: óleo circula sozinho por dentro e ar natural esfria por fora.', peca: 'radiadores' },
  { campo: 'Potência ONAF1', valor: '90.000 kVA', larg: 4, significado: '90 MVA com o primeiro estágio de ventiladores ligado. ONAF: óleo natural, ar forçado.', peca: 'ventiladores' },
  { campo: 'Potência ONAF2', valor: '110.000 kVA', larg: 4, significado: '110 MVA com os dois estágios de ventiladores. Sem ventilação, não dá para usar essa potência o tempo todo.', peca: 'ventiladores' },
  { campo: 'Relação de tensões', valor: '138,0 ±8 x 1,25% - 34,5 kV', larg: 12, significado: '138 kV na alta e 34,5 kV na baixa. O lado de alta pode ser ajustado em 8 degraus para cima e 8 para baixo, de 1,25% cada (1.725 V).', peca: 'comutador' },
  { campo: 'Diagrama fasorial', valor: 'YNyn0d1', larg: 12, significado: 'YN: alta em estrela com neutro acessível. yn0: baixa também em estrela com neutro, em fase com a alta. d1: terciário em triângulo, atrasado 30 graus.', peca: 'enrolamento-at' },
  { campo: 'Alta tensão', valor: 'Linhas H1, H2, H3. Neutro H0', larg: 6, significado: 'Nomes dos terminais do lado de 138 kV. H0 é o ponto comum da estrela.', peca: 'bucha-at' },
  { campo: 'Corrente AT, posição 9', valor: '292,9 / 376,5 / 460,2 A', larg: 6, significado: 'Corrente de linha em 138 kV com 70, 90 e 110 MVA. A conta: potência ÷ (√3 x tensão). Muda com a posição do comutador.', peca: 'bucha-at' },
  { campo: 'Baixa tensão', valor: 'Linhas X1, X2, X3. Neutro X0', larg: 6, significado: 'Nomes dos terminais do lado de 34,5 kV. X0 é o neutro.', peca: 'bucha-bt' },
  { campo: 'Corrente BT', valor: '1.171,4 / 1.506,1 / 1.840,8 A', larg: 6, significado: 'Corrente de linha em 34,5 kV com 70, 90 e 110 MVA. A tensão é 4 vezes menor que 138 kV, então a corrente é 4 vezes maior.', peca: 'bucha-bt' },
  { campo: 'Terciário', valor: 'Y1-Y2, somente para compensação de harmônicas', larg: 12, significado: 'Enrolamento auxiliar em triângulo. Não alimenta nada. Em funcionamento, Y1 deve estar ligado a Y2 e aterrado.', peca: 'terciario' },
  { campo: 'Comutador de derivação em carga', valor: '17 posições, de 151.800 a 124.200 V', larg: 12, significado: 'Troca a relação de tensões sem desligar o transformador. A posição central tem três passos internos (9A, 9B e 9C), todos em 138 kV. Fabricante e tipo: ver no equipamento.', peca: 'acionamento-comutador' },
  { campo: 'Tensão aplicada (ef)', valor: 'AT 34, NAT 34, BT 70, NBT 70, TER 34 kV', larg: 12, significado: 'Ensaio de fábrica: 60 Hz por pouco tempo entre o enrolamento e a terra. NAT e NBT são os neutros da alta e da baixa. Não é tensão de trabalho.' },
  { campo: 'Tensão induzida (ef)', valor: 'AT 230, BT 70 kV', larg: 12, significado: 'Ensaio de fábrica que força a isolação entre as espiras e entre as fases.' },
  { campo: 'Impulso atmosférico OP (cr)', valor: 'AT 550, NAT 110, BT 170, NBT 170 kV', larg: 12, significado: 'Simula um raio com onda plena (OP). Valor de crista, ou seja, o pico. É o que a isolação aguenta por microssegundos.', peca: 'bucha-at' },
  { campo: 'Impulso atmosférico OC (cr)', valor: 'AT 605, BT 187 kV', larg: 12, significado: 'O mesmo ensaio com onda cortada (OC), como quando o raio salta para a terra no meio do caminho.' },
  { campo: 'Elevação: enrolamentos e topo do óleo', valor: '65 °C', larg: 7, significado: 'Quanto a média dos enrolamentos e o topo do óleo podem subir acima do ar ambiente, em serviço contínuo.', peca: 'termometro-oleo' },
  { campo: 'Elevação: ponto mais quente', valor: '80 °C', larg: 5, significado: 'Quanto o ponto mais quente do enrolamento pode subir acima do ambiente. É ele que envelhece o papel isolante.', peca: 'termometro-enrolamento' },
  { campo: 'Impedâncias de sequência positiva', valor: 'a 85 °C, 60 Hz, base 110.000 kVA: em branco na figura', larg: 12, significado: 'Diz quanto o transformador segura a corrente de curto. A placa tem linhas para 151.800, 138.000 e 124.200 V, mas os valores não aparecem no documento. Leia no equipamento.' },
  { campo: 'Impedância de sequência zero', valor: 'em branco na figura', larg: 6, significado: 'Usada no cálculo de curto para a terra. Os valores não aparecem no documento.' },
  { campo: 'Corrente de excitação', valor: 'em branco na figura', larg: 6, significado: 'Corrente que o núcleo puxa só para criar o campo magnético, sem carga. O valor não aparece no documento.', peca: 'nucleo' },
  { campo: 'Curto-circuito simétrico (2 s)', valor: 'AT 3,87 kA, BT 21,08 kA', larg: 6, significado: 'Corrente de curto que ele aguenta por até 2 segundos. As proteções precisam desligar antes disso.' },
  { campo: 'Curto-circuito assimétrico', valor: 'AT 10,41 kA, BT 56,71 kA', larg: 6, significado: 'Maior pico, logo no começo do curto. É o que faz mais força mecânica nas bobinas.' },
  { campo: 'Líquido isolante', valor: 'Óleo mineral naftênico, Nytro 11GBX-US', larg: 12, significado: 'O óleo isola e leva o calor para os radiadores. Para completar o nível, só óleo compatível, tratado e aprovado pelo fabricante.', peca: 'oleo' },
  { campo: 'Volume e massa do óleo', valor: '30.100 L / 26.560 kg', larg: 6, significado: 'Serve para planejar contenção de vazamento. O óleo é mais leve que a água: 26.560 ÷ 30.100 = 0,88 kg por litro.', peca: 'oleo' },
  { campo: 'Massa total', valor: '108.360 kg', larg: 6, significado: 'Parte ativa, tanque e acessórios e óleo somados. A folha 25 traz 106.380 kg. Confira na placa real antes de usar em içamento ou fundação.', peca: 'base' },
  { campo: 'Parte ativa', valor: '55.100 kg', larg: 4, significado: 'Núcleo e enrolamentos juntos. É mais da metade do peso.', peca: 'nucleo' },
  { campo: 'Tanque e acessórios', valor: '26.700 kg', larg: 4, significado: 'O tanque de aço, radiadores, conservador e tudo que vai preso nele.', peca: 'tanque' },
  { campo: 'Maior peça p/ transporte', valor: '72.000 kg, sem óleo', larg: 4, significado: 'Peso da carga na carreta. O transformador viaja sem óleo e com acessórios desmontados.' },
  { campo: 'Dimensões p/ transporte', valor: '4.050 x 2.600 x 6.800 mm', larg: 6, significado: 'Altura, largura e comprimento da peça no transporte. Montado, com buchas e conservador, ele é maior.' },
  { campo: 'Altura p/ içamento', valor: 'parte ativa 8.800 mm, bucha AT 7.500 mm', larg: 6, significado: 'Altura livre que o guindaste precisa para tirar cada item. A figura é pouco nítida: confirme na placa real.' },
  { campo: 'Nível de ruído máximo', valor: '81 dB a 110.000 kVA', larg: 6, significado: 'Limite do zumbido normal medido em volta. Som acima disso, ou diferente do habitual, merece investigação.', peca: 'nucleo' },
  { campo: 'Tanque, tampa, conservador e radiadores', valor: 'vácuo pleno e 0,5 kgf/cm²', larg: 6, significado: 'Aguentam vácuo total e sobrepressão de 0,5 kgf/cm². A folha 32 diz que a válvula de alívio vem calibrada em 0,7 kgf/cm²: peça ao fabricante para esclarecer.', peca: 'valvula-alivio' },
  { campo: 'TC nº', valor: '11 transformadores de corrente', larg: 6, significado: 'TCs dentro do tanque, ao redor dos condutores das buchas. Servem à proteção, à imagem térmica e ao comutador. Secundário nunca aberto com corrente no primário.', peca: 'tcs' },
  { campo: 'Símbolos do diagrama', valor: '(-) polaridade, (R) resistências não lineares', larg: 6, significado: 'O traço marca o lado de mesma polaridade de cada bobina. O R marca resistores que limitam sobretensões no comutador.', peca: 'comutador' },
];

// Taps: a figura tem baixa resolução. Todas as linhas foram conferidas por conta:
// tensão = 138.000 + (9 - posição) x 1.725 V; I = S / (√3 x V), arredondada a 0,1 A.
// Algarismos pouco nítidos (6, 8, 9 e 3 se confundem) resolvidos por essa conta, entre eles:
// pos. 1 i70 266,2 e i110 418,4; pos. 4 146.625 V; pos. 6 i90 362,9; pos. 9 i90 376,5; pos. 11 i90 386,2;
// pos. 12 i110 478,1; pos. 14 i90 401,6; pos. 15 i110 497,5; pos. 17 i90 418,4.
// reversora: sentido da chave reversora K. Na posição 9 a placa mostra 9A (contato 9), 9B (K) e 9C (contato 1).
export const TAPS = [
  { pos: 1, seletor: '1', reversora: '+', tensao: 151800, i70: 266.2, i90: 342.3, i110: 418.4 },
  { pos: 2, seletor: '2', reversora: '+', tensao: 150075, i70: 269.3, i90: 346.2, i110: 423.2 },
  { pos: 3, seletor: '3', reversora: '+', tensao: 148350, i70: 272.4, i90: 350.3, i110: 428.1 },
  { pos: 4, seletor: '4', reversora: '+', tensao: 146625, i70: 275.6, i90: 354.4, i110: 433.1 },
  { pos: 5, seletor: '5', reversora: '+', tensao: 144900, i70: 278.9, i90: 358.6, i110: 438.3 },
  { pos: 6, seletor: '6', reversora: '+', tensao: 143175, i70: 282.3, i90: 362.9, i110: 443.6 },
  { pos: 7, seletor: '7', reversora: '+', tensao: 141450, i70: 285.7, i90: 367.3, i110: 449.0 },
  { pos: 8, seletor: '8', reversora: '+', tensao: 139725, i70: 289.2, i90: 371.9, i110: 454.5 },
  { pos: 9, seletor: '9 / K / 1', reversora: '+ / -', tensao: 138000, i70: 292.9, i90: 376.5, i110: 460.2 },
  { pos: 10, seletor: '2', reversora: '-', tensao: 136275, i70: 296.6, i90: 381.3, i110: 466.0 },
  { pos: 11, seletor: '3', reversora: '-', tensao: 134550, i70: 300.4, i90: 386.2, i110: 472.0 },
  { pos: 12, seletor: '4', reversora: '-', tensao: 132825, i70: 304.3, i90: 391.2, i110: 478.1 },
  { pos: 13, seletor: '5', reversora: '-', tensao: 131100, i70: 308.3, i90: 396.4, i110: 484.4 },
  { pos: 14, seletor: '6', reversora: '-', tensao: 129375, i70: 312.4, i90: 401.6, i110: 490.9 },
  { pos: 15, seletor: '7', reversora: '-', tensao: 127650, i70: 316.6, i90: 407.1, i110: 497.5 },
  { pos: 16, seletor: '8', reversora: '-', tensao: 125925, i70: 320.9, i90: 412.6, i110: 504.3 },
  { pos: 17, seletor: '9', reversora: '-', tensao: 124200, i70: 325.4, i90: 418.4, i110: 511.3 },
];

// Tabela dos 11 TCs (folha 15). ft = fator térmico. A posição vem do diagrama de ligações da mesma placa.
// A relação do TC 9 (800-5 A) é pouco nítida na figura.
export const TCS = [
  { tc: '1 a 3', qtd: 3, onde: 'Fases da alta tensão (H1, H2, H3)', relacoes: [{ terminais: 'S1-S2', relacao: '600-5 A', exatidao: '50 VA 10P20' }, { terminais: 'S1-S3', relacao: '800-5 A', exatidao: '50 VA 10P20' }], ft: 1.2, uso: 'Proteção', peca: 'bucha-at' },
  { tc: '4', qtd: 1, onde: 'Neutro da alta tensão (H0)', relacoes: [{ terminais: 'S1-S2', relacao: '600-5 A', exatidao: '50 VA 10P20' }, { terminais: 'S1-S3', relacao: '800-5 A', exatidao: '50 VA 10P20' }], ft: 1.2, uso: 'Proteção', peca: 'bucha-h0' },
  { tc: '5 a 7', qtd: 3, onde: 'Fases da baixa tensão (X1, X2, X3)', relacoes: [{ terminais: 'S1-S2', relacao: '2000-5 A', exatidao: '50 VA 10P20' }, { terminais: 'S1-S3', relacao: '2200-5 A', exatidao: '50 VA 10P20' }], ft: 1.2, uso: 'Proteção', peca: 'bucha-bt' },
  { tc: '8', qtd: 1, onde: 'Neutro da baixa tensão (X0)', relacoes: [{ terminais: 'S1-S2', relacao: '400-5 A', exatidao: '25 VA 10P20' }, { terminais: 'S1-S3', relacao: '600-5 A', exatidao: '25 VA 10P20' }], ft: 1.2, uso: 'Proteção', peca: 'bucha-bt' },
  { tc: '9', qtd: 1, onde: 'Fase H2 da alta tensão', relacoes: [{ terminais: 'S1-S2', relacao: '800-5 A', exatidao: '12,5 VA 3' }], ft: 1.5, uso: 'Imagem térmica', peca: 'termometro-enrolamento', conferir: true },
  { tc: '10', qtd: 1, onde: 'Fase X2 da baixa tensão', relacoes: [{ terminais: 'S1-S2', relacao: '2200-5 A', exatidao: '12,5 VA 3' }], ft: 1.5, uso: 'Imagem térmica', peca: 'termometro-enrolamento' },
  { tc: '11', qtd: 1, onde: 'Fase X1 da baixa tensão', relacoes: [{ terminais: 'S1-S2', relacao: '2200-5 A', exatidao: '12,5 VA 3' }], ft: 1.5, uso: 'Comutador (CDC)', peca: 'acionamento-comutador' },
];

// Total resolvido por soma: 55.100 + 26.700 + 26.560 = 108.360 kg. A folha 25 escreve 106.380 kg.
export const MASSAS = {
  folha: 15, unidade: 'kg', parteAtiva: 55100, tanqueAcessorios: 26700, oleo: 26560, oleoLitros: 30100, total: 108360, maiorPecaTransporte: 72000,
  icamentoParteAtivaMm: 8800, icamentoBuchaAtMm: 7500, transporteMm: { altura: 4050, largura: 2600, comprimento: 6800 },
  obs: 'A folha 25 informa peso total de 106.380 kg, mas as parcelas da placa somam 108.360 kg. A figura da placa é pouco nítida: confira no equipamento antes de usar em içamento.',
};
