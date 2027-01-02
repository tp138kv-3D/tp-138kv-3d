// Painel PSA-CC: disjuntores da contraporta, frente e interior. "ligado" = posição da alavanca na foto de referência.
// par = alimentação redundante da mesma carga, só quando as plaquetas dizem 1 e 2. O efeito de desligar é didático.

const SEM_RESERVA = 'O painel continua ligado pela outra alimentação, mas fica sem reserva. Se as duas caírem, ele apaga.';
const reserva = (tag, grupoObs = null, ligado = false) => ({ tag, nome: 'Reserva', grupo: 'reserva', par: null, reserva: true, ligado, seDesligar: 'Nenhum efeito esperado, porque não há carga identificada. Confirme no projeto.', obs: grupoObs });
const cubiculo = (n) => { const c = String(n).padStart(2, '0'); return { tag: `A${n + 8}`, nome: `Alimentação do cubículo ${c}`, grupo: 'cubiculos', par: null, reserva: false, ligado: true,
  seDesligar: `O cubículo ${c} fica sem a corrente contínua deste circuito. Comando, sinalização e abertura do disjuntor dele podem parar.`, obs: 'A plaqueta traz "CB" e o número. Ler como cubículo é uma interpretação: confirmar no esquema.' }; };

export const GRUPOS = { controle: 'Controle', protecao: 'Proteção', cubiculos: 'Cubículos', supervisao: 'Mesa do operador', medicao: 'Medição', servicos: 'Outros painéis', inversor: 'Inversores', reserva: 'Reservas' };

export const DISJUNTORES = [
  { tag: 'A1', nome: 'Automatismo de fontes', grupo: 'controle', par: null, reserva: false, ligado: true, seDesligar: 'A lógica que escolhe e troca as fontes fica sem energia. A troca automática pode não acontecer.', obs: null },
  reserva('A2'),
  { tag: 'A3', nome: 'Alimentação 1 do painel da unidade de controle', grupo: 'controle', par: 'A4', reserva: false, ligado: true, seDesligar: SEM_RESERVA, obs: null },
  { tag: 'A4', nome: 'Alimentação 2 do painel da unidade de controle', grupo: 'controle', par: 'A3', reserva: false, ligado: true, seDesligar: SEM_RESERVA, obs: null },
  { tag: 'A5', nome: 'Alimentação 1 do painel de proteção da linha', grupo: 'protecao', par: 'A6', reserva: false, ligado: true, seDesligar: SEM_RESERVA, obs: 'Sem as duas alimentações, a proteção da linha não atua.' },
  { tag: 'A6', nome: 'Alimentação 2 do painel de proteção da linha', grupo: 'protecao', par: 'A5', reserva: false, ligado: true, seDesligar: SEM_RESERVA, obs: 'Sem as duas alimentações, a proteção da linha não atua.' },
  { tag: 'A7', nome: 'Alimentação 1 do painel de proteção do transformador', grupo: 'protecao', par: 'A8', reserva: false, ligado: true, seDesligar: SEM_RESERVA, obs: 'Sem as duas alimentações, a proteção do transformador não atua.' },
  { tag: 'A8', nome: 'Alimentação 2 do painel de proteção do transformador', grupo: 'protecao', par: 'A7', reserva: false, ligado: true, seDesligar: SEM_RESERVA, obs: 'Sem as duas alimentações, a proteção do transformador não atua.' },
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(cubiculo),
  { tag: 'A19', nome: 'Monitor 1 da mesa do operador', grupo: 'supervisao', par: null, reserva: false, ligado: true, seDesligar: 'O monitor 1 apaga. A proteção não depende dele, mas o operador perde uma tela.', obs: null },
  { tag: 'A20', nome: 'Monitor 2 da mesa do operador', grupo: 'supervisao', par: null, reserva: false, ligado: true, seDesligar: 'O monitor 2 apaga. A proteção não depende dele, mas o operador perde uma tela.', obs: null },
  { tag: 'A21', nome: 'KVM 1 da mesa do operador', grupo: 'supervisao', par: null, reserva: false, ligado: true, seDesligar: 'O operador perde teclado, vídeo e mouse ligados ao KVM 1.', obs: null },
  { tag: 'A22', nome: 'KVM 2 da mesa do operador', grupo: 'supervisao', par: null, reserva: false, ligado: false, seDesligar: 'O operador perde teclado, vídeo e mouse ligados ao KVM 2.', obs: 'Na foto, tem carga identificada e está desligado. Pode ser proposital: confirmar no projeto.' },
  { tag: 'A23', nome: 'Alimentação de painel de medição (circuito A23)', grupo: 'medicao', par: null, reserva: false, ligado: true, seDesligar: 'Os medidores deste circuito podem parar de registrar e de enviar dados.', obs: 'As plaquetas de A23 e A24 citam painéis de medição. Confirmar no esquema se um é reserva do outro.' },
  { tag: 'A24', nome: 'Alimentação de painel de medição (circuito A24)', grupo: 'medicao', par: null, reserva: false, ligado: true, seDesligar: 'Os medidores deste circuito podem parar de registrar e de enviar dados.', obs: 'As plaquetas de A23 e A24 citam painéis de medição. Confirmar no esquema se um é reserva do outro.' },
  { tag: 'A25', nome: 'Painel de CFTV (circuito A25)', grupo: 'servicos', par: null, reserva: false, ligado: true, seDesligar: 'Parte das câmeras ou da gravação pode apagar.', obs: 'A25 e A26 atendem ao painel de CFTV. Confirmar no esquema se um é reserva do outro.' },
  { tag: 'A26', nome: 'Painel de CFTV (circuito A26)', grupo: 'servicos', par: null, reserva: false, ligado: true, seDesligar: 'Parte das câmeras ou da gravação pode apagar.', obs: 'A25 e A26 atendem ao painel de CFTV. Confirmar no esquema se um é reserva do outro.' },
  { tag: 'A27', nome: 'Painel da usina', grupo: 'servicos', par: null, reserva: false, ligado: true, seDesligar: 'O painel fica sem corrente contínua. Confira no esquema quais funções ele atende.', obs: null },
  { tag: 'A28', nome: 'Painel de racks', grupo: 'servicos', par: null, reserva: false, ligado: true, seDesligar: 'Equipamentos de rede e comunicação podem apagar. A operação pode perder a visão remota.', obs: null },
  reserva('A29', 'Na foto, é reserva e está ligado. Pode haver carga não identificada: confirmar no projeto antes de mexer.', true),
  reserva('A30'),
  { tag: 'A31', nome: 'Alimentação do transformador', grupo: 'servicos', par: null, reserva: false, ligado: true, seDesligar: 'Circuitos auxiliares do transformador em corrente contínua ficam sem energia. Sinais e alarmes dele podem sumir.', obs: 'Confirmar no esquema o que este circuito atende.' },
  ...['A32', 'A33', 'A34', 'A35', 'A36', 'A37', 'A38'].map((t) => reserva(t)),
  { tag: 'A39', nome: 'Inversor 1', grupo: 'inversor', par: null, reserva: false, ligado: true, seDesligar: 'O inversor 1 apaga, e com ele as cargas de corrente alternada que não podiam cair.', obs: 'Confirmar no esquema se um inversor assume a carga do outro.' },
  { tag: 'A40', nome: 'Inversor 2', grupo: 'inversor', par: null, reserva: false, ligado: false, seDesligar: 'O inversor 2 fica sem alimentação.', obs: 'Na foto, está desligado. Confirmar no projeto se o inversor 2 está instalado e se deveria estar ligado.' },
];

export const FRENTE = [
  { id: 'la1', nome: 'LA1, "Fuga a terra positivo"', peca: 'lampadas', oQueMostra: 'O equilíbrio do polo positivo em relação à terra.', normal: 'Brilho fraco, igual ao da LA2.', obs: 'Na fuga, uma apaga ou enfraquece e a outra brilha mais. Qual delas apaga depende da ligação: conferir no esquema.' },
  { id: 'la2', nome: 'LA2, "Fuga a terra negativo"', peca: 'lampadas', oQueMostra: 'O equilíbrio do polo negativo em relação à terra.', normal: 'Brilho fraco, igual ao da LA1.', obs: 'As duas apagadas não provam ausência de fuga. Pode ser lâmpada queimada ou falta de tensão.' },
  { id: 'a1', nome: 'Amperímetro A1, 0 a 100 A', peca: 'amperimetro', oQueMostra: 'A corrente que passa no shunt SH1.', normal: 'Na foto, cerca de 15 A. O documento não traz valor esperado.', obs: 'Compare com as leituras anteriores. Mudança grande sem motivo merece aviso.' },
  { id: 'v1', nome: 'Voltímetro V1, 0 a 150 V', peca: 'voltimetro', oQueMostra: 'A tensão de corrente contínua no painel.', normal: 'Em flutuação, perto de 136 V.', obs: 'Na foto, cerca de 130 V no ponteiro e 135,2 V no instrumento portátil. Comparar e registrar, sem concluir.' },
  { id: 'hd1', nome: 'HD1 verde, "disjuntor 72.G1 desligado"', peca: 'sinaleiros', oQueMostra: 'Que o disjuntor geral está aberto.', normal: 'Apagado.', obs: 'Verde aqui é desligado. Não quer dizer "tudo certo".' },
  { id: 'hl1', nome: 'HL1 vermelho, "ligado"', peca: 'sinaleiros', oQueMostra: 'Que o disjuntor geral está fechado.', normal: 'Aceso.', obs: 'Vermelho aqui é ligado, com energia. Não quer dizer defeito.' },
  { id: 'ha1', nome: 'HA1 amarelo, "alarme"', peca: 'sinaleiros', oQueMostra: 'Que existe alarme ativo.', normal: 'Apagado.', obs: 'O documento não lista as causas que o acendem. Conferir no esquema.' },
  { id: 's43m', nome: 'Chave S43M, "circuito local/remoto"', peca: 'chave-local', oQueMostra: 'De onde vem o comando: do painel ou de longe.', normal: 'Conferir com a operação.', obs: 'O documento não informa a posição normal. Anote e deixe como encontrou.' },
  { id: 'liga', nome: 'Botão vermelho, "liga disj. 72.G1 / liga fonte"', peca: 'botoes', oQueMostra: 'Comando de ligar o disjuntor geral.', normal: 'Solto.', obs: 'Não aperte na inspeção. Manobra só com autorização.' },
  { id: 'desliga', nome: 'Botão verde, "desliga disj. 72.G1 / desliga fonte"', peca: 'botoes', oQueMostra: 'Comando de desligar o disjuntor geral.', normal: 'Solto.', obs: 'Pode deixar cargas críticas sem corrente contínua.' },
  { id: 'aviso', nome: 'Placa "Cuidado, risco de choque elétrico"', peca: 'painel', oQueMostra: 'O risco atrás da porta.', normal: 'Presente e legível.', obs: null },
  { id: 'puxador', nome: 'Puxador com fechadura', peca: 'painel', oQueMostra: 'Se a porta está fechada e trancada.', normal: 'Abre e fecha sem esforço.', obs: 'Se necessário, use desengripante (folhas 6 a 8).' },
];

export const INTERIOR = [
  { id: 'inversor', nome: 'Inversor CC/CA', peca: 'inversor', oQueMostra: 'LED verde "Vout OK" e LED vermelho "Alarme".', normal: 'Verde aceso e vermelho apagado.', obs: 'Saída de 127 Vca e potência de 1000 W foram lidas com dúvida na foto: conferir na peça.' },
  { id: 'minidisjuntores', nome: 'Minidisjuntores internos: 72.A41, 52.A1, 52.A2 e outros', peca: 'disjuntores', oQueMostra: 'Circuitos de serviço do próprio painel, em contínua (72) e em alternada (52).', normal: 'Conferir no esquema.', obs: 'De 72.A42 a 72.A45 constam no documento e não foram identificados nas fotos.' },
  { id: 'modulos-brancos', nome: 'Dois módulos brancos em trilho', peca: 'painel', oQueMostra: 'Função não identificada na foto.', normal: 'Conferir no esquema.', obs: 'Não invente uma função. Anote o modelo que está escrito na peça e compare com o projeto.' },
  { id: 'barramentos', nome: 'Barramentos + e −', peca: 'barramentos', oQueMostra: 'Duas barras atrás de acrílico, com marca amarela em um polo e verde no outro.', normal: 'Limpos, firmes e com o acrílico no lugar.', obs: 'Verde aqui não é terra: é condutor vivo de corrente contínua. Confirmar no esquema.' },
  { id: 'colunas', nome: 'Costas das duas colunas 72.A', peca: 'disjuntores', oQueMostra: 'Os terminais dos disjuntores da contraporta.', normal: 'Cabos firmes, sem marca de calor e identificados.', obs: 'Com a contraporta aberta, há partes vivas ao alcance da mão.' },
  { id: 'geral', nome: 'Disjuntor geral 72.G1', peca: 'disj-geral', oQueMostra: 'A alimentação geral do painel.', normal: 'Ligado, com HL1 aceso.', obs: 'Não aparece nas fotos. Posição no modelo ilustrativa.' },
  { id: 'shunt', nome: 'Shunt SH1', peca: 'shunt', oQueMostra: 'A corrente, por meio do amperímetro A1.', normal: 'Terminais firmes e sem marca de calor.', obs: 'Não aparece nas fotos. Posição no modelo ilustrativa. O torque não está no documento.' },
  { id: 'luz', nome: 'Iluminação LP1 e LP2, contatos FC1 e FC2', peca: 'iluminacao', oQueMostra: 'A luz interna, que depende da porta.', normal: 'Acende quando a porta abre.', obs: 'Se não acender, a verificação passa por lâmpada, contato e disjuntor 52.A4.' },
  { id: 'tomada', nome: 'Tomada TM1', peca: 'tomada', oQueMostra: 'Tensão alternada de serviço.', normal: '127 VCA.', obs: 'Não aparece nas fotos. Posição no modelo ilustrativa. O documento não dá faixa de tolerância.' },
  { id: 'canaletas', nome: 'Canaletas', peca: 'painel', oQueMostra: 'O caminho organizado dos cabos.', normal: 'Firmes e com tampa.', obs: 'Solta: ajustar, como pedem as folhas 6 a 8.' },
  { id: 'placa-montagem', nome: 'Placa de montagem laranja', peca: 'painel', oQueMostra: 'A base onde os componentes são fixados.', normal: 'Sem corrosão e sem umidade.', obs: 'A cor laranja é só do fundo do painel. Não indica nível de tensão.' },
];
