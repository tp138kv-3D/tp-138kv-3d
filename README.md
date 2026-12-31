# TP 138 kV em 3D

Sistema de estudo em 3D do Transformador de Potencial Indutivo (TPI) de 138 kV, para equipes de campo que estão aprendendo.

A tela de início mostra os equipamentos disponíveis. Hoje há um, o TP 138 kV; outros virão.

- **Peças:** as 15 peças por fora, em corte, em raio-x e separadas
- **Como funciona:** passo a passo animado e laboratório de tensão (1200:1 e 700:1)
- **Na subestação:** caminho do sinal, equipamentos e chaves operáveis
- **Manutenção:** seis procedimentos com checklist e torques
- **Placa, quiz e consulta**

## Usar

- Online: abra o endereço do GitHub Pages deste repositório.
- Sem internet: baixe `dist/tp-138kv-offline.html` e abra com dois cliques.
- No computador, a partir da pasta: `python3 -m http.server 8000` e abra `http://localhost:8000`.

## Avisos

Material didático. Não substitui o procedimento oficial, a APR, a PT nem a NR-10. O arranjo da subestação é ilustrativo e o modelo não serve para tirar medidas. Os pontos marcados "Conferir com o fabricante" precisam de confirmação antes do uso em campo.

Usa [three.js](https://threejs.org) (licença MIT, em `vendor/three/LICENSE`).
