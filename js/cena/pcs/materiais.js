// Materiais da PCS: usa a fábrica do serviço auxiliar CC e acrescenta skid, terra e painéis.
import * as THREE from 'three';
import { tela, ruido } from '../materiais.js';
import { material as materialV, avulso, comumT, etiqueta, luz, escrever, letreiro, atlas, balao, FT } from '../vcc/materiais.js';

export { tela, avulso, comumT, etiqueta, luz, escrever, letreiro, atlas, balao, FT };
const S = (o) => new THREE.MeshStandardMaterial(o);
let cache = null;
function tex() {
  if (cache) return cache;
  const xadrez = tela(128, 128, (g, w) => { g.fillStyle = '#e6e2d6'; g.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(16 + i * 32, 16 + j * 32); g.rotate((i + j) % 2 ? 0.8 : -0.8); g.fillStyle = 'rgba(110,102,84,.45)'; g.fillRect(-11, -2, 22, 5); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-11, -3, 22, 3); g.restore(); } }, { repetir: [1, 1], aniso: 16 });
  const terra = tela(512, 512, ruido(16000, 235, 26, 3), { repetir: [7, 7], aniso: 8 });
  const furos = tela(64, 64, (g, w) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, w); g.fillStyle = '#3a3836'; for (const [x, y] of [[16, 16], [48, 48]]) g.fillRect(x - 9, y - 9, 18, 18); }, { repetir: [1, 1], aniso: 8 });
  cache = { xadrez, terra, furos }; return cache;
}
const MEUS = {
  casa: () => [S({ color: 0xf2efe6, roughness: 0.5, metalness: 0.02 }), 0.36],
  casaI: () => [S({ color: 0xdfdbd0, roughness: 0.6 }), 0.36],
  telhado: () => [S({ color: 0xf4f0e5, roughness: 0.5, metalness: 0.03 }), 0.42],
  skid: () => [S({ color: 0xe5dcc3, roughness: 0.55, metalness: 0.03 }), 0.34],
  piso: () => [S({ color: 0xd8d2c0, map: tex().xadrez, roughness: 0.6, metalness: 0.08 }), 0.36],
  concreto: () => [S({ color: 0xb98562, map: tex().terra, roughness: 1 }), 0.3],
  chao: () => [S({ color: 0xa9532c, map: tex().terra, roughness: 1, transparent: true }), 0.3],
  tanque: () => [S({ color: 0xece4cf, roughness: 0.46, metalness: 0.03 }), 0.55],
  tanqueI: () => [S({ color: 0xb9ab8c, roughness: 0.7 }), 0.55],
  aleta: () => [S({ color: 0xf0e9d6, roughness: 0.48, metalness: 0.03 }), 0.58],
  galvP: () => [S({ color: 0x8d979c, roughness: 0.42, metalness: 0.55 }), 0.3],
  laranjaP: () => [S({ color: 0xee5f12, roughness: 0.5 }), 0.34],
  perfurada: () => [S({ color: 0xe7e5de, map: tex().furos, roughness: 0.5 }), 0.34],
  cinzaMT: () => [S({ color: 0x737a84, roughness: 0.38, metalness: 0.08 }), 0.36],
  cinzaMTe: () => [S({ color: 0x4a5058, roughness: 0.5 }), 0.34],
  azulMT: () => [S({ color: 0x1d4f9f, roughness: 0.4 }), 0.34],
  cinzaC: () => [S({ color: 0xbfc7ca, roughness: 0.45, metalness: 0.06 }), 0.32],
  creme: () => [S({ color: 0xece8d8, roughness: 0.5 }), 0.4],
  disjC: () => [S({ color: 0x5b6063, roughness: 0.45, metalness: 0.1 }), 0.46],
  plast: () => [S({ color: 0x191b1d, roughness: 0.45 }), 0.36],
  azulC: () => [S({ color: 0x24405e, roughness: 0.5 }), 0.42],
  azulD: () => [S({ color: 0x2d7fc4, roughness: 0.5 }), 0.36],
  vermelho: () => [S({ color: 0xc61f1a, roughness: 0.42 }), 0.36],
  verdeP: () => [S({ color: 0x1f8f4a, roughness: 0.42 }), 0.36],
  amareloP: () => [S({ color: 0xf3b90f, roughness: 0.42 }), 0.36],
  latao: () => [S({ color: 0xc9a24a, roughness: 0.4, metalness: 0.6 }), 0.44],
  cobreP: () => [S({ color: 0xc4733a, roughness: 0.34, metalness: 0.78 }), 0.62],
  silicio: () => [S({ color: 0x8c9196, roughness: 0.5, metalness: 0.5 }), 0.66],
  enrBT: () => [S({ color: 0xc9884c, roughness: 0.55, metalness: 0.3 }), 0.8],
  enrAT: () => [S({ color: 0xa65a2b, roughness: 0.5, metalness: 0.35 }), 0.78],
  papel: () => [S({ color: 0xe0cda2, roughness: 0.85 }), 0.66],
  oleoP: () => [new THREE.MeshPhysicalMaterial({ color: 0xd9a531, roughness: 0.1, transparent: true, opacity: 0.30 }), 0.7],
  oleoV: () => [new THREE.MeshPhysicalMaterial({ color: 0x3b2208, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.86 }), 0.5],
  vidroP: () => [new THREE.MeshPhysicalMaterial({ color: 0xe6eef0, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.18 }), 0.32],
};
/** sempre um material novo: cada peça controla a própria opacidade */
export function material(nome) { const f = MEUS[nome]; if (!f) return materialV(nome); const [m, t] = f(); return avulso(nome, m, t); }
