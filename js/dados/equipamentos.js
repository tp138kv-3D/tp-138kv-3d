// Equipamentos da tela de início. Para incluir outro: acrescente um item aqui e o módulo dele em js/app.js.
// base = prefixo do endereço (o TP, o primeiro, não tem); areas = áreas aceitas no endereço.
export const EQUIPAMENTOS = [
  { id: 'tp-138', base: '', nome: 'TP 138 kV', titulo: 'TP 138 kV em 3D', tipo: 'Transformador de potencial indutivo', texto: 'Peças, funcionamento, subestação, manutenção, placa e quiz.', imagem: 'img/tp-138.jpg', alt: 'TP de 138 kV visto por fora: domo metálico no alto, isolador marrom, tanque, caixa secundária e suporte.',
    areas: ['inicio', 'pecas', 'funciona', 'subestacao', 'manutencao', 'placa', 'quiz', 'consulta'] },
  { id: 'trafo-110', base: 'trafo/', nome: 'Transformador 110 MVA', titulo: 'Transformador 110 MVA em 3D', tipo: 'Transformador elevador 34,5/138 kV', texto: 'Peças, funcionamento, proteções, manutenção, placa e quiz.', imagem: 'img/trafo-110.jpg', alt: 'Transformador de 110 MVA visto por fora: tanque cinza, radiadores dos lados, buchas marrons no alto e conservador cilíndrico.',
    areas: ['inicio', 'pecas', 'funciona', 'protecoes', 'manutencao', 'placa', 'quiz', 'consulta'] },
  { id: 'tracker', base: 'tracker/', nome: 'Tracker solar', titulo: 'Tracker solar em 3D', tipo: 'Rastreador de um eixo com módulos fotovoltaicos', texto: 'Peças, funcionamento, juntas e torques, TCU, manutenção e quiz.', imagem: 'img/tracker.jpg', alt: 'Tracker solar visto por fora: duas fileiras de módulos fotovoltaicos azuis inclinadas sobre estacas de aço.',
    areas: ['inicio', 'pecas', 'funciona', 'juntas', 'tcu', 'manutencao', 'quiz', 'consulta'] },
  { id: 'vcc', base: 'vcc/', nome: 'Serviço auxiliar CC', titulo: 'Serviço auxiliar CC em 3D', tipo: 'Banco de baterias, painel e retificador de 125 Vcc', texto: 'Peças, funcionamento, medição das baterias, painel, manutenção e quiz.', imagem: 'img/vcc.jpg', alt: 'Banco de 60 baterias claras numa estante cinza, com o painel de corrente contínua ao lado.',
    areas: ['inicio', 'pecas', 'funciona', 'baterias', 'painel', 'manutencao', 'placa', 'quiz', 'consulta'] },
  { id: 'pcs', base: 'pcs/', nome: 'PCS em skid', titulo: 'PCS em skid em 3D', tipo: 'Estação transformadora de 7 MVA da usina solar', texto: 'Peças, funcionamento, QGBT, média tensão, doze procedimentos e quiz.', imagem: 'img/pcs.jpg', alt: 'PCS em skid vista por fora: quadro de baixa tensão claro, transformador com radiadores no meio e painel de média tensão na ponta.',
    areas: ['inicio', 'pecas', 'funciona', 'qgbt', 'media', 'manutencao', 'placa', 'quiz', 'consulta'] },
];
