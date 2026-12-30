// Arranjo didático. O unifilar real não estava disponível.
// fontes (opcional) aponta para FONTES em conceitos.js.
export const EQUIPAMENTOS = [
  { id: 'linha', nome: 'Chegada da linha de transmissão', sigla: 'LT 138 kV', funcao: 'Liga a usina à rede da concessionária. São três cabos, um por fase.',
    relacaoComTP: 'É a tensão desta linha que o TP mede. Para tirar a tensão do TP é preciso abrir e bloquear a seccionadora remota, que fica na outra subestação.' },
  { id: 'para-raios', nome: 'Para-raios', sigla: 'PR', funcao: 'Desvia para a terra os surtos de tensão causados por raios e manobras. Em operação normal quase não conduz.',
    relacaoComTP: 'Fica na entrada para cortar o surto antes que ele chegue à isolação do TP.', fontes: ['unicamp_pr'] },
  { id: 'tp', nome: 'Transformador de potencial', sigla: 'TP', funcao: 'Reduz a tensão da linha para relés e medidores. São três, um por fase.',
    relacaoComTP: 'É o equipamento deste treinamento. Está ligado entre a fase e a terra, do lado da linha.' },
  { id: 'seccionadora', nome: 'Seccionadora com lâmina de terra', sigla: '89-1 / 89-1T', funcao: 'Abre o circuito de forma visível, sem carga. A lâmina de terra 89-1T liga o trecho desligado à terra.',
    relacaoComTP: 'O TP fica antes dela. Abrir a 89-1 não desliga o TP: ele continua vivo pela linha até a seccionadora remota ser aberta.' },
  { id: 'tc', nome: 'Transformador de corrente', sigla: 'TC', funcao: 'Mede a corrente da linha e entrega uma cópia reduzida, normalmente de 1 A ou 5 A.',
    relacaoComTP: 'Faz par com o TP. Tensão do TP e corrente do TC, juntas, permitem calcular potência e energia. Regra oposta: TC nunca aberto.' },
  { id: 'disjuntor', nome: 'Disjuntor', sigla: '52-1', funcao: 'Liga e desliga o circuito mesmo com corrente alta. Interrompe curtos em fração de segundo.',
    relacaoComTP: 'Obedece ao relé, que usa o sinal do TP para decidir. Também fica depois do TP, por isso não o desliga.' },
  { id: 'barramento', nome: 'Barramento', sigla: 'Barra 138 kV', funcao: 'Conjunto de tubos ou cabos que interliga os equipamentos do pátio.',
    relacaoComTP: 'Com 52-1 e 89-1 fechados, está praticamente na mesma tensão que o TP mede.' },
  { id: 'trafo', nome: 'Transformador de força', sigla: '138/34,5 kV', funcao: 'Eleva a tensão da usina, de 34,5 kV para 138 kV, para enviar energia à rede.',
    relacaoComTP: 'Usa o mesmo princípio de indução, mas transporta muita potência. O TP só transporta informação.' },
  { id: 'cabo-secundario', nome: 'Cabos secundários', sigla: 'Circuito de tensão', funcao: 'Levam a baixa tensão das caixas dos TPs até os painéis.',
    relacaoComTP: 'Cabo longo ou fino derruba parte da tensão e piora a medida. Curto nele é curto no TP.' },
  { id: 'casa-comando', nome: 'Casa de comando', sigla: 'Relé / medidor / SCADA', funcao: 'Abriga proteção, medição e supervisão da subestação.',
    relacaoComTP: 'É o destino do sinal. Perda de tensão, desequilíbrio ou alarme no SCADA pode ser o primeiro aviso de defeito no TP ou no seu circuito.' },
  { id: 'malha-terra', nome: 'Malha de terra', sigla: 'Malha', funcao: 'Rede de cabos enterrada. Escoa correntes de falta e reduz as tensões de passo e de toque.',
    relacaoComTP: 'Recebe o H2, a carcaça e a terra do secundário. Sem boa terra, o TP mede mal e fica perigoso.', fontes: ['usp_malha'] },
];

export const SINAL = [
  { etapa: 1, titulo: 'A linha chega', texto: '138 kV entre fases. Cada fase está a 79,7 kV em relação à terra.', foco: 'linha' },
  { etapa: 2, titulo: 'O para-raios vigia', texto: 'Se um raio cair na linha, ele desvia o surto para a terra. No dia a dia, só observa.', foco: 'para-raios' },
  { etapa: 3, titulo: 'O TP faz a cópia', texto: 'Cada TP recebe 79.674 V e entrega 66,4 V entre 1X2 e 1X3. A escala é 1200 para 1.', foco: 'tp' },
  { etapa: 4, titulo: 'O sinal viaja pelo cabo', texto: 'Três fases em baixa tensão seguem por canaletas até a casa de comando. O circuito deve ter fusível ou minidisjuntor e um ponto aterrado.', foco: 'cabo-secundario' },
  { etapa: 5, titulo: 'Relé e medidor leem', texto: 'Eles recebem 115 V entre fases, multiplicam por 1200 e obtêm 138.000 V. O SCADA mostra o valor na tela.', foco: 'casa-comando' },
  { etapa: 6, titulo: 'O TC completa a informação', texto: 'O TC informa a corrente. Tensão com corrente dá potência, energia e a direção do fluxo.', foco: 'tc' },
  { etapa: 7, titulo: 'O relé decide', texto: 'Se a tensão ou a corrente sai do normal, o relé manda o disjuntor 52-1 abrir.', foco: 'disjuntor' },
  { etapa: 8, titulo: 'A energia segue seu caminho', texto: 'A energia da usina passa pelo transformador de força e sai pela linha. Ela não passa pelo TP, que só mede.', foco: 'trafo' },
];
