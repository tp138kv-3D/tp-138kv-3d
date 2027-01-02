// Materiais e letreiros do serviço auxiliar CC: usa a fábrica do transformador e acrescenta bateria, painel, sala e etiquetas.
import * as THREE from 'three';
import { tela, ruido } from '../materiais.js';
import { material as materialT, avulso, comumT } from '../trafo/materiais.js';

export { comumT, avulso, tela };
export const FT = 'Arial,"Liberation Sans",Helvetica,sans-serif';
const S = (o) => new THREE.MeshStandardMaterial(o);
let cache = null;
function tex() {
  if (cache) return cache;
  const ceramica = tela(512, 512, (g, w, h) => { g.fillStyle = '#e9e6de'; g.fillRect(0, 0, w, h); let e = 9; const r = () => (e = (e * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,253,247,.10)' : 'rgba(168,158,140,.035)'; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 60, 6 + r() * 26, r() * 3, 0, 7); g.fill(); } g.fillStyle = '#aaa396'; g.fillRect(0, 0, w, 5); g.fillRect(0, 0, 5, h); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(5, 5, w, 3); g.fillRect(5, 5, 3, h); }, { repetir: [1, 1], aniso: 16 });
  const parede = tela(256, 256, ruido(5000, 236, 5, 3), { repetir: [1, 1] });
  const grao = tela(128, 128, ruido(4200, 128, 60, 2), { repetir: [9, 9], srgb: false });
  const placa = tela(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,40,40,.30)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }, { repetir: [12, 12], aniso: 8 });
  cache = { ceramica, parede, grao, placa }; return cache;
}

/** sempre um material novo: cada peça controla a própria opacidade */
export function material(nome) {
  const t = tex(), f = {
    vaso: () => [S({ color: 0xa3a688, roughness: 0.55 }), 0.36],
    tampaB: () => [S({ color: 0xb0b297, roughness: 0.52 }), 0.37],
    relevo: () => [S({ color: 0x74785c, roughness: 0.5 }), 0.37],
    corteVaso: () => [S({ color: 0xb8503c, roughness: 0.7 }), 0.36],
    valvula: () => [S({ color: 0x1d1e1e, roughness: 0.5 }), 0.34],
    anelV: () => [S({ color: 0xd01c17, roughness: 0.42 }), 0.37],
    anelP: () => [S({ color: 0x131313, roughness: 0.45 }), 0.37],
    chumbo: () => [S({ color: 0x8b9196, metalness: 0.55, roughness: 0.48 }), 0.42],
    estanho: () => [S({ color: 0xc8ccce, metalness: 0.8, roughness: 0.32 }), 0.42],
    capa: () => [S({ color: 0x17181a, roughness: 0.66 }), 0.38],
    cabo: () => [S({ color: 0x1b1c1e, roughness: 0.55 }), 0.38],
    estante: () => [S({ color: 0x858d91, metalness: 0.18, roughness: 0.45 }), 0.24],
    pe: () => [S({ color: 0x2c3134, roughness: 0.6 }), 0.2],
    barraE: () => [S({ color: 0x55504a, metalness: 0.62, roughness: 0.42 }), 0.42],
    regua: () => [S({ color: 0xf1f0ea, roughness: 0.45 }), 0.26],
    fitaV: () => [S({ color: 0xcf1e19, roughness: 0.4 }), 0.38],
    fitaA: () => [S({ color: 0x1b52b5, roughness: 0.4 }), 0.38],
    placaPos: () => [S({ color: 0x5b3526, map: t.placa, roughness: 0.85 }), 0.46],
    placaNeg: () => [S({ color: 0x969fa6, map: t.placa, roughness: 0.7, metalness: 0.15 }), 0.44],
    separador: () => [S({ color: 0xf3f1e8, roughness: 0.95 }), 0.42],
    chapa: () => [S({ color: 0xbfc4c3, metalness: 0.04, roughness: 0.48 }), 0.26],
    chapaI: () => [S({ color: 0xadb3b2, metalness: 0.04, roughness: 0.5 }), 0.27],
    chapaE: () => [S({ color: 0x5f6668, metalness: 0.15, roughness: 0.55 }), 0.24],
    laranja: () => [S({ color: 0xdb6a1c, roughness: 0.55 }), 0.28],
    galvL: () => [S({ color: 0xc3c9cb, metalness: 0.35, roughness: 0.45 }), 0.27],
    canaleta: () => [S({ color: 0x9aa1a3, roughness: 0.65 }), 0.28],
    trilho: () => [S({ color: 0xc9cdd0, metalness: 0.7, roughness: 0.36 }), 0.3],
    branco: () => [S({ color: 0xefeee8, roughness: 0.42 }), 0.34],
    pretoL: () => [S({ color: 0x1b1d1f, roughness: 0.36 }), 0.32],
    pretoT: () => [S({ color: 0x1d1f21, roughness: 0.85, bumpMap: t.grao, bumpScale: 1.4 }), 0.52],
    cinzaE: () => [S({ color: 0x474d50, roughness: 0.5 }), 0.36],
    barra: () => [S({ color: 0x55443a, metalness: 0.55, roughness: 0.42 }), 0.46],
    amarelo: () => [S({ color: 0xf0c117, roughness: 0.45 }), 0.4],
    verde: () => [S({ color: 0x1f9a4c, roughness: 0.45 }), 0.4],
    verdeB: () => [S({ color: 0x2aa35a, roughness: 0.42 }), 0.4],
    cobreL: () => [S({ color: 0xc07a42, metalness: 0.8, roughness: 0.34 }), 0.4],
    vidro: () => [new THREE.MeshPhysicalMaterial({ color: 0xe6eef0, roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.16 }), 0.28],
    acrilico: () => [new THREE.MeshPhysicalMaterial({ color: 0xdfeaf0, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.17 }), 0.3],
    botaoV: () => [S({ color: 0xc9211b, roughness: 0.34 }), 0.3],
    botaoG: () => [S({ color: 0x1d9146, roughness: 0.34 }), 0.3],
    piso: () => [S({ color: 0xffffff, map: t.ceramica, roughness: 0.34 }), 0.2],
    parede: () => [S({ color: 0xf1efe7, map: t.parede, roughness: 0.95 }), 0.24],
    cortePar: () => [S({ color: 0x9c958a, roughness: 1 }), 0.24],
    faixa: () => [S({ color: 0xf2be12, roughness: 0.5 }), 0.2],
    arB: () => [S({ color: 0xf6f6f2, roughness: 0.34 }), 0.16],
    madeira: () => [S({ color: 0xd9d6cc, roughness: 0.6 }), 0.24],
    laranjaM: () => [S({ color: 0xe8761a, roughness: 0.55 }), 0.3],
    azinhavre: () => [S({ color: 0x6fc0a3, roughness: 1 }), 0.4],
    salBranco: () => [S({ color: 0xe4efe4, roughness: 1 }), 0.4],
    acido: () => [new THREE.MeshPhysicalMaterial({ color: 0x8a8156, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.78 }), 0.3],
    ferrugem: () => [S({ color: 0x8a3f17, roughness: 1 }), 0.34],
  }[nome];
  if (!f) return materialT(nome); const [m, temp] = f(); return avulso(nome, m, temp);
}

/** material de etiqueta: a textura também ilumina um pouco, para ser lida na sombra */
export const etiqueta = (nome, map, { brilho = 0.12, transparente = false, rug = 0.55, temp = 0.33 } = {}) => { const m = S({ map, roughness: rug, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: brilho, transparent: transparente }); if (transparente) { m.polygonOffset = true; m.polygonOffsetFactor = -1; } return avulso(nome, m, temp); };
/** lâmpada, LED ou sinaleiro: a cor emissiva é controlada depois */
export const luz = (nome, cor, apagada = cor) => avulso(nome, S({ color: apagada, roughness: 0.22, emissive: cor, emissiveIntensity: 0 }), 0.32);

/** escreve linhas centradas, com quebra pelo tamanho; op: fundo, cor, tam, borda, al */
export function escrever(g, linhas, x, y, w, h, { cor = '#14181a', tam = 40, peso = 'bold', al = 'center', entre = 1.16 } = {}) {
  g.fillStyle = cor; g.textAlign = al; g.textBaseline = 'middle'; const l = linhas.map((s) => (Array.isArray(s) ? s : [s, 1])), alt = l.reduce((a, [, k]) => a + tam * k * entre, 0); let yy = y + h / 2 - alt / 2;
  for (const [s, k, p] of l) { let t = tam * k; g.font = `${p || peso} ${t}px ${FT}`; while (g.measureText(s).width > w * 0.95 && t > 8) { t *= 0.95; g.font = `${p || peso} ${t}px ${FT}`; } g.fillText(s, al === 'center' ? x + w / 2 : x + w * 0.03, yy + tam * k * entre / 2); yy += tam * k * entre; }
}
export const letreiro = (linhas, { w = 512, h = 128, fundo = '#17191b', cor = '#f4f4f0', tam = 44, borda = 0, corBorda = cor, aniso = 16 } = {}) => tela(w, h, (g) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); if (borda) { g.strokeStyle = corBorda; g.lineWidth = borda; g.strokeRect(borda, borda, w - 2 * borda, h - 2 * borda); } escrever(g, linhas, 0, 0, w, h, { cor, tam }); }, { aniso });
/** atlas: uma folha com várias plaquetas; devolve [textura, [u0,v0,u1,v1] de cada uma] */
export function atlas(itens, { cols = 4, w = 256, h = 96, pinta }) {
  const lin = Math.ceil(itens.length / cols), W = cols * w, H = lin * h, t = tela(W, H, (g) => itens.forEach((it, i) => { g.save(); g.translate((i % cols) * w, Math.floor(i / cols) * h); g.beginPath(); g.rect(0, 0, w, h); g.clip(); pinta(g, it, w, h, i); g.restore(); }), { aniso: 16 });
  return [t, itens.map((_, i) => { const c = i % cols, l = Math.floor(i / cols); return [(c * w + 1) / W, (l * h + 1) / H, ((c + 1) * w - 1) / W, ((l + 1) * h - 1) / H]; })];
}
/** letreiro solto que sempre olha para a câmera */
export function balao(linhas, { larg = 0.5, tam = 54, fundo = '#fffdf8', cor = '#2b211a' } = {}) {
  const lin = [].concat(linhas), w = 640, h = lin.length > 1 ? 210 : 120, o = new THREE.Sprite(new THREE.SpriteMaterial({ map: tela(w, h, (g) => { g.fillStyle = fundo; g.strokeStyle = cor; g.lineWidth = 6; g.beginPath(); g.roundRect(5, 5, w - 10, h - 10, 40); g.fill(); g.stroke(); escrever(g, lin.map((s, i) => [s, i ? 0.86 : 1]), 16, 4, w - 32, h - 8, { cor, tam }); }, { aniso: 8 }), toneMapped: false, fog: false, depthTest: false, depthWrite: false }));
  o.scale.set(larg, larg * h / w, 1); o.renderOrder = 20; o.raycast = () => {}; return o;
}
