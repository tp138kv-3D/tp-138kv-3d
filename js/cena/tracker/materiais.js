// Materiais do tracker: usa a fábrica do transformador e acrescenta módulo, terra, teclado e etiquetas.
import * as THREE from 'three';
import { tela, ruido } from '../materiais.js';
import { material as materialT, avulso, comumT } from '../trafo/materiais.js';

export { comumT, avulso, tela };
const S = (o) => new THREE.MeshStandardMaterial(o);
let cache = null;
function tex() {
  if (cache) return cache;
  // galvanizado: flor de zinco bem suave
  const zinco = tela(256, 256, (g, w, h) => { g.fillStyle = '#d6d8d8'; g.fillRect(0, 0, w, h); let e = 5; const r = () => (e = (e * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 620; i++) { const v = 204 + r() * 30 | 0, x = r() * w, y = r() * h, t = 8 + r() * 14; g.fillStyle = `rgba(${v},${v + 2},${v + 3},.5)`; for (const ox of [0, w]) for (const oy of [0, h]) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = i + k * 1.05, z = t * (0.6 + ((i * (k + 2)) % 5) / 9); g.lineTo(x - ox + Math.cos(a) * z, y - oy + Math.sin(a) * z); } g.fill(); } } }, { repetir: [7, 7], aniso: 8 });
  // frente do módulo: 12 x 6 células com cantos chanfrados e cinco barramentos finos
  const CW = 2048, CH = 1036, frente = tela(CW, CH, (g) => {
    g.fillStyle = '#8d9aa8'; g.fillRect(0, 0, CW, CH); const mx = 26, my = 22, px = (CW - 2 * mx) / 12, py = (CH - 2 * my) / 6, f = 3.2, c = 15;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) {
      const x = mx + i * px + f / 2, y = my + j * py + f / 2, w = px - f, h = py - f, k = ((i * 7 + j * 13) % 9) / 9, q = g.createLinearGradient(x, y, x + w, y + h);
      q.addColorStop(0, `rgb(${15 + k * 5},${29 + k * 7},${58 + k * 11})`); q.addColorStop(1, `rgb(${10 + k * 4},${20 + k * 6},${42 + k * 9})`); g.fillStyle = q;
      g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h - c); g.lineTo(x + w - c, y + h); g.lineTo(x + c, y + h); g.lineTo(x, y + h - c); g.lineTo(x, y + c); g.fill();
      g.fillStyle = 'rgba(190,204,218,.62)'; for (let b = 0; b < 5; b++) g.fillRect(x, y + h * (b + 0.5) / 5 - 0.9, w, 1.8);
    }
  }, { aniso: 16 });
  const verso = tela(1024, 520, (g, w, h) => { ruido(900, 226, 5, 3)(g, w, h); g.strokeStyle = 'rgba(150,155,150,.38)'; g.lineWidth = 2; for (let i = 0; i <= 12; i++) { const x = 13 + i * (w - 26) / 12; g.beginPath(); g.moveTo(x, 11); g.lineTo(x, h - 11); g.stroke(); } for (let j = 0; j <= 6; j++) { const y = 11 + j * (h - 22) / 6; g.beginPath(); g.moveTo(13, y); g.lineTo(w - 13, y); g.stroke(); } g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.60, h * 0.40, 120, 74); g.strokeStyle = '#a9aaa4'; g.strokeRect(w * 0.60, h * 0.40, 120, 74); g.fillStyle = '#8b8d88'; for (let k = 0; k < 5; k++) g.fillRect(w * 0.60 + 10, h * 0.40 + 12 + k * 11, k % 2 ? 66 : 96, 3); }, { aniso: 8 });
  // terra clara avermelhada
  const terra = tela(512, 512, (g, w, h) => { ruido(15000, 226, 20, 2.6)(g, w, h); let e = 23; const r = () => (e = (e * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { const x = r() * w, y = r() * h, t = 8 + r() * 46, v = r() > 0.5; g.fillStyle = v ? 'rgba(255,240,224,.06)' : 'rgba(140,84,50,.035)'; for (const ox of [0, w]) for (const oy of [0, h]) { g.beginPath(); g.ellipse(x - ox, y - oy, t, t * 0.6, r() * 3, 0, 7); g.fill(); } } for (let i = 0; i < 700; i++) { const x = r() * w, y = r() * h, t = 0.5 + r() * 1.3, v = 130 + r() * 80 | 0; g.fillStyle = `rgba(${v},${v * 0.82 | 0},${v * 0.7 | 0},.5)`; g.beginPath(); g.ellipse(x, y, t, t * 0.7, 0, 0, 7); g.fill(); } }, { repetir: [1, 1], aniso: 8 });
  const placa = tela(512, 340, (g, w, h) => { g.fillStyle = '#0d6b3c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,205,150,.55)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const y = 16 + i * 12; g.beginPath(); g.moveTo(20 + (i * 37) % 90, y); g.lineTo(150 + (i * 53) % 160, y); g.lineTo(190 + (i * 53) % 160, y + ((i % 3) - 1) * 18); g.lineTo(w - 24, y + ((i % 3) - 1) * 18); g.stroke(); } g.fillStyle = '#d9c46a'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(16 + (i * 71) % (w - 30), 14 + (i * 43) % (h - 28), 4, 0, 7); g.fill(); } }, { aniso: 8 });
  cache = { zinco, frente, verso, terra, placa }; return cache;
}
export const texTracker = tex;

/** Teclado didático da TCU, sem marca. */
export function telaTeclado() {
  return tela(1024, 660, (g, w, h) => {
    g.fillStyle = '#171a1e'; g.fillRect(0, 0, w, h); const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#132f52'); q.addColorStop(1, '#1f4d7c'); g.fillStyle = q; g.fillRect(22, 150, w - 44, h - 172);
    g.save(); g.beginPath(); g.rect(22, 150, w - 44, h - 172); g.clip(); g.strokeStyle = 'rgba(150,190,225,.20)'; g.lineWidth = 3; for (let i = -8; i < 30; i++) { g.beginPath(); g.moveTo(i * 52, 150); g.lineTo(i * 52 - 130, h); g.stroke(); } g.strokeStyle = 'rgba(8,20,38,.5)'; for (let j = 0; j < 7; j++) { g.beginPath(); g.moveTo(22, 200 + j * 70); g.lineTo(w, 180 + j * 70); g.stroke(); } g.restore();
    const F = 'Arial,"Liberation Sans",sans-serif', T = (s, x, y, t, c = '#14181c', al = 'center') => { g.fillStyle = c; g.font = `bold ${t}px ${F}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
    const rr = (x, y, a, b, r) => { g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); };
    g.fillStyle = '#e4e6e3'; rr(250, 40, 744, 84, 42); T('Alarm', 345, 83, 38); T('Mode', 610, 83, 38);
    g.fillStyle = '#34383b'; rr(418, 58, 92, 48, 9); rr(676, 58, 92, 48, 9); rr(806, 52, 150, 60, 8); rr(956, 68, 14, 28, 4);
    const tecla = (x, y, a, b, l, t = 34) => { g.fillStyle = 'rgba(0,0,0,.35)'; rr(x - a / 2 + 4, y - b / 2 + 6, a, b, 20); g.fillStyle = '#eceeea'; rr(x - a / 2, y - b / 2, a, b, 20); l.forEach((s, i) => T(s, x, y + (i - (l.length - 1) / 2) * t * 1.05, t)); };
    tecla(880, 222, 176, 112, ['BATTERY', 'STATUS'], 32); tecla(880, 372, 176, 112, ['MODE'], 42); tecla(880, 522, 176, 122, ['Sleep', 'ON/OFF'], 36);
    const seta = (x, s) => { for (const [o, c] of [[5, 'rgba(0,0,0,.35)'], [0, '#eceeea']]) { g.fillStyle = g.strokeStyle = c; g.lineJoin = 'round'; g.lineWidth = 18; g.beginPath(); g.moveTo(x - s * 84, 376 + o); g.lineTo(x + s * 66, 300 + o); g.lineTo(x + s * 66, 452 + o); g.closePath(); g.fill(); g.stroke(); } };
    seta(226, 1); seta(644, -1); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(439, 382, 74, 0, 7); g.fill(); g.fillStyle = '#eceeea'; g.beginPath(); g.arc(435, 376, 74, 0, 7); g.fill();
    T('WEST', 238, 378, 35); T('ZERO', 435, 378, 42); T('EAST', 634, 378, 35);
  }, { aniso: 16 });
}
/** Barra de carga: verde acima de 50 %, amarela entre 30 e 50, vermelha abaixo. */
export function pintaBateria(t, x) {
  const c = t.image, g = c.getContext('2d'), n = Math.ceil(Math.min(100, Math.max(0, x)) / 20), cor = x > 50 ? '#35d06b' : x >= 30 ? '#f0b51d' : '#ee3a24'; g.fillStyle = '#1c2022'; g.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 5; i++) { g.fillStyle = i < n ? cor : '#41474a'; g.fillRect(5 + i * 25, 6, 19, c.height - 12); } t.needsUpdate = true;
}
export function rotulo(linhas, { w = 512, h = 256, fundo = '#f2efe6', cor = '#1d2426', tam = 64 } = {}) {
  return tela(w, h, (g) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.strokeStyle = cor; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle'; linhas.forEach((s, i) => { g.font = `bold ${tam}px Arial,"Liberation Sans",sans-serif`; g.fillText(s, w / 2, h / 2 + (i - (linhas.length - 1) / 2) * tam * 1.15); }); }, { aniso: 8 });
}

/** sempre um material novo: cada peça controla a própria opacidade */
export function material(nome) {
  const t = tex(), f = {
    galv: () => [S({ color: 0xb9bfc1, map: t.zinco, metalness: 0.42, roughness: 0.5 }), 0.30],
    galvB: () => [S({ color: 0x9ca3a6, map: t.zinco, metalness: 0.45, roughness: 0.5 }), 0.30],
    aluminio: () => [S({ color: 0xd3d6d7, metalness: 0.75, roughness: 0.34 }), 0.42],
    vidroPV: () => [S({ map: t.frente, metalness: 0, roughness: 0.10, envMapIntensity: 1.6 }), 0.62],
    verso: () => [S({ color: 0xf0f0ea, map: t.verso, roughness: 0.7 }), 0.6],
    slew: () => [S({ color: 0xc4c8c6, metalness: 0.25, roughness: 0.42 }), 0.33],
    corteSlew: () => [S({ color: 0xb8503c, roughness: 0.7 }), 0.33],
    coroa: () => [S({ color: 0xc79a4a, metalness: 0.72, roughness: 0.34 }), 0.38],
    semfim: () => [S({ color: 0xaeb9c0, metalness: 0.85, roughness: 0.28 }), 0.4],
    motor: () => [S({ color: 0x3b4246, metalness: 0.45, roughness: 0.42 }), 0.42],
    polimero: () => [S({ color: 0x2b2f31, roughness: 0.62 }), 0.3],
    plastico: () => [S({ color: 0x23272a, roughness: 0.48 }), 0.36],
    cabo: () => [S({ color: 0x17191a, roughness: 0.6 }), 0.38],
    caboV: () => [S({ color: 0xa32019, roughness: 0.55 }), 0.38],
    quadro: () => [S({ color: 0xc9cdca, metalness: 0.1, roughness: 0.5 }), 0.3],
    inversor: () => [S({ color: 0xe3e5e3, metalness: 0.05, roughness: 0.45 }), 0.5],
    vermelhoB: () => [S({ color: 0xc81e1e, roughness: 0.35 }), 0.3],
    amareloB: () => [S({ color: 0xf2c118, roughness: 0.5 }), 0.3],
    placa: () => [S({ map: t.placa, roughness: 0.5 }), 0.55],
    bateria: () => [S({ color: 0x2f6fb4, roughness: 0.45 }), 0.42],
    vidro: () => [new THREE.MeshPhysicalMaterial({ color: 0xcfe0e4, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.35 }), 0.3],
    terraB: () => [S({ color: 0xa9643c, map: t.terra, roughness: 1 }), 0.25],
    palha: () => [S({ color: 0xa58453, roughness: 1 }), 0.25],
    mato: () => [S({ color: 0x7d8f45, roughness: 0.95, side: THREE.DoubleSide }), 0.22],
  }[nome];
  if (!f) return materialT(nome); const [m, temp] = f(); return avulso(nome, m, temp);
}
