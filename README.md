# Equipamentos em 3D

Sistema de estudo em 3D dos equipamentos da subestação, para equipes de campo que estão aprendendo. Na tela de início, escolha o equipamento.

**TP 138 kV** (transformador de potencial indutivo): peças por fora, em corte e em raio-x, laboratório de tensão, subestação com chaves operáveis, seis procedimentos com checklist e torques, placa, quiz e consulta.

**Transformador elevador 110 MVA, 34,5/138 kV:** 28 peças por fora e por dentro, funcionamento com comutador, carga e ventiladores, simulação das proteções com exercícios, sete procedimentos passo a passo, treino de torque, placa com as 17 posições, quiz e consulta.

**Tracker solar** (rastreador de um eixo com módulos fotovoltaicos): 25 peças, um dia de sol com ângulo e sombra, juntas parafusadas em vista explodida com torques, TCU com teclado que funciona, sete procedimentos, quiz e consulta.

**Serviço auxiliar CC** (banco de 60 baterias, painel e retificador de 125 Vcc): 31 peças, simulação de falta de energia e de fuga à terra, treino de medição com multímetro, painel com 40 disjuntores, três procedimentos, placa, quiz e consulta.

**PCS em skid** (QGBT, transformador de 7 MVA e painel de média tensão): 44 peças, um dia de geração, simulação de defeitos, QGBT com 40 entradas, treino de manobra e aterramento, doze procedimentos, placa, quiz e consulta.

## Organização

- `js/casca.js`: menu, painel e modelo 3D, comuns a todos
- `js/tp.js`, `js/trafo.js`, `js/tracker.js`, `js/vcc.js` e `js/pcs.js`: áreas de cada equipamento
- `js/cena`: 3D; `js/dados`: conteúdo; `js/ui`: telas. Os outros equipamentos ficam nas subpastas `trafo`, `tracker`, `vcc` e `pcs`
- Equipamento novo: um item em `js/dados/equipamentos.js` e um módulo em `js/app.js`

## Usar

- Online: abra o endereço do GitHub Pages deste repositório.
- Sem internet: baixe `dist/tp-138kv-offline.html` e abra com dois cliques.
- No computador, a partir da pasta: `python3 -m http.server 8000` e abra `http://localhost:8000`.

## Avisos

Material didático. Não substitui o procedimento oficial, a APR, a PT nem a NR-10. O arranjo da subestação é ilustrativo e o modelo não serve para tirar medidas. Os pontos marcados "Conferir com o fabricante" precisam de confirmação antes do uso em campo.

Usa [three.js](https://threejs.org) (licença MIT, em `vendor/three/LICENSE`).
