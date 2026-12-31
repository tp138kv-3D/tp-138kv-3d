// Estúdio do TP com chão de brita e guia de concreto, na escala do transformador; efeitos de cena
// (vento dos ventiladores, vazamento de óleo e pontos de medição de ruído).
import * as THREE from 'three';
import { criarEstudio } from '../ambiente.js';
import { tela } from '../materiais.js';
import { v3, retArred, cilindro, juntar, caixa } from '../geometria.js';
import { material, avulso } from './materiais.js';
import { ESCALA, M, mat4 } from './base.js';

export const CHAO = 0.06; // altura do topo da brita no estúdio
const mudo = (o) => { o.raycast = () => {}; return o; };
export function criarLugar(renderer) {
  const est = criarEstudio(renderer);
  for (const o of est.cena.children.filter((q) => q.geometry && q.geometry.type === 'CylinderGeometry')) { est.cena.remove(o); o.geometry.dispose(); o.material.dispose(); }
  const c = est.sol.shadow.camera; c.left = -2.7; c.right = 2.7; c.top = 2.9; c.bottom = -2.5; c.updateProjectionMatrix(); est.sol.target.position.set(0, 0.9, 0); est.sol.shadow.normalBias = 0.008; est.sol.position.set(-2.4, 6.2, 3.8);
  const g = new THREE.Group(); g.scale.setScalar(ESCALA); g.position.set(0, CHAO, 0); est.cena.add(g);
  const br = tela(512, 512, (q, w, h) => { q.fillStyle = '#2f3032'; q.fillRect(0, 0, w, h); let e = 11; const r = () => (e = (e * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 7000; i++) { const x = r() * w, y = r() * h, t = 3 + r() * 4.5, v = 52 + r() * 62 | 0; q.fillStyle = `rgb(${v},${v + 1},${v + 5})`; for (const ox of [0, w]) for (const oy of [0, h]) { if (x - ox < -12 || y - oy < -12) continue; q.beginPath(); for (let k = 0; k < 5; k++) { const a = i + k * 1.256, z = t * (0.7 + ((i * (k + 3)) % 7) / 14); q.lineTo(x - ox + Math.cos(a) * z, y - oy + Math.sin(a) * z * 0.8); } q.fill(); } } }, { repetir: [0.42, 0.42], aniso: 8 });
  const X = 11.6, Z = 10.6, cx = 0.35, cz = -0.45, s = retArred(X, Z, 0.25), chao = new THREE.ShapeGeometry(s, 4).rotateX(-Math.PI / 2);
  const brita = mudo(new THREE.Mesh(chao, avulso('brita', new THREE.MeshStandardMaterial({ map: br, bumpMap: br, bumpScale: 1.6, roughness: 0.97 }), 0.2))); brita.position.set(cx, 0, cz); brita.receiveShadow = true; g.add(brita);
  const m = retArred(X + 0.4, Z + 0.4, 0.4); m.holes.push(new THREE.Path(retArred(X, Z, 0.25).getPoints(4))); const gu = new THREE.ExtrudeGeometry(m, { depth: 0.22, bevelEnabled: false, curveSegments: 6 }); gu.rotateX(-Math.PI / 2); gu.clearGroups();
  const guia = mudo(new THREE.Mesh(gu, material('concretoB'))); guia.position.set(cx, -0.16, cz); guia.castShadow = guia.receiveShadow = true; g.add(guia);
  est.brita = brita; return est;
}

export function criarEfeitos(R) {
  const G = new THREE.Group(); R.raiz.add(G);
  // ---------- vento: setas que entram por baixo e saem por cima ----------
  const cone = juntar([new THREE.ConeGeometry(0.085, 0.19, 10).translate(0, 0.095, 0), cilindro(0.032, 0.20, 0, -0.10, 0, 'y', 8)]), P = R.ventiladores.flatMap((v) => v.pos.map((p) => ({ ...p, k: v.k })));
  const vento = mudo(new THREE.InstancedMesh(cone, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), P.length * 3)); vento.frustumCulled = false; vento.renderOrder = 9; vento.visible = false; G.add(vento);
  const cor = [new THREE.Color(0x2f86e6), new THREE.Color(0xee8a22)], mm = new THREE.Matrix4(), pos = v3(), q0 = new THREE.Quaternion(), esc = v3(); P.forEach((p, i) => { for (let j = 0; j < 3; j++) vento.setColorAt(i * 3 + j, cor[p.g - 1]); });
  const TR = [[0.42, 0.86], [3.80, 4.62], [3.80, 4.62]], y1 = R.ventiladores[0].y;
  const venta = (f, forca, corte) => { // forca: [grupo1, grupo2] 0..1
    vento.visible = forca[0] > 0.02 || forca[1] > 0.02; if (!vento.visible) return;
    P.forEach((p, i) => { for (let j = 0; j < 3; j++) { const t = (f + (j === 2 ? 0.5 : 0) + p.i * 0.17) % 1, [a, b] = TR[j], F = forca[p.g - 1] * (corte > 0.3 && p.k > 0 ? 0 : 1); esc.setScalar(Math.max(1e-6, F * Math.sin(Math.PI * t) * 1.15)); pos.set(p.x, a + (b - a) * t, p.z); vento.setMatrixAt(i * 3 + j, mm.compose(pos, q0, esc)); } }); vento.instanceMatrix.needsUpdate = true;
  };
  // ---------- vazamento: escorrido no radiador da ponta e na parede do lado do painel ----------
  const r = M.rad, xr = r.x0 + 8 * r.p, zr = r.z1 + 0.030;
  const tx = tela(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const col = [[60, 0.55, 15], [92, 0.86, 22], [128, 1, 30], [160, 0.72, 20], [196, 0.42, 13]]; for (const [x, k, l] of col) { const gr = g.createLinearGradient(0, 0, 0, h * k); gr.addColorStop(0, 'rgba(52,24,4,.92)'); gr.addColorStop(0.8, 'rgba(66,32,6,.80)'); gr.addColorStop(1, 'rgba(66,32,6,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - l, 0); g.bezierCurveTo(x - l * 0.6, h * k * 0.4, x - l * 0.9, h * k * 0.7, x - l * 0.3, h * k); g.lineTo(x + l * 0.3, h * k); g.bezierCurveTo(x + l * 0.8, h * k * 0.6, x + l * 0.5, h * k * 0.3, x + l, 0); g.fill(); } g.fillStyle = 'rgba(48,22,4,.9)'; g.beginPath(); g.ellipse(w / 2, 6, 92, 26, 0, 0, 7); g.fill(); });
  const mv = avulso('escorrido', new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.12, metalness: 0.05, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0.42);
  const vaz = new THREE.Group(); G.add(vaz); vaz.visible = false;
  const e1 = mudo(new THREE.Mesh(new THREE.PlaneGeometry(0.44, 2.05), mv)); e1.position.set(xr, r.y0 + 1.08, zr); e1.renderOrder = 4; vaz.add(e1);
  const e2 = mudo(new THREE.Mesh(new THREE.PlaneGeometry(0.40, 2.3).rotateY(Math.PI / 2), mv)); e2.position.set(3.404, 2.48, 1.16); e2.renderOrder = 4; const parede = new THREE.Group(); parede.add(e2); vaz.add(parede);
  const poca = mudo(new THREE.Mesh(new THREE.CircleGeometry(0.42, 40).rotateX(-Math.PI / 2), avulso('poca', new THREE.MeshStandardMaterial({ color: 0x1b0d03, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.88 }), 0.35))); { const p = poca.geometry.attributes.position; for (let i = 1; i < p.count; i++) { const a = i / (p.count - 2) * Math.PI * 2, k = 1 + 0.16 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5); p.setXYZ(i, p.getX(i) * k * 1.3, 0, p.getZ(i) * k * 0.8); } } poca.position.set(xr, 0.012, r.z1 + 0.05); vaz.add(poca);
  const gotas = mudo(new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 10, 8).scale(1, 1.35, 1), new THREE.MeshStandardMaterial({ color: 0x5a2c06, roughness: 0.05, metalness: 0.1 }), 5)); gotas.frustumCulled = false; vaz.add(gotas); let tg = 0.3;
  const pinga = (dt, v, corte) => {
    vaz.visible = v > 0.02; if (!vaz.visible) return; tg += dt; mv.opacity = v * (1 - corte); e1.visible = corte < 0.9; poca.scale.setScalar(0.3 + 0.7 * v); mv.opacity = v; poca.visible = gotas.visible = e1.visible;
    for (let i = 0; i < 5; i++) { const f = (tg * 0.6 + i / 5) % 1, cai = Math.max(0, f - 0.4) / 0.6, s = Math.min(1, f * 3) * v; mm.makeTranslation(xr - 0.12 + (i * 0.37 % 0.26), r.y0 + 0.02 - cai * cai * (r.y0 - 0.03), zr + 0.012); mm.scale(esc.set(s, s, s)); gotas.setMatrixAt(i, mm); } gotas.instanceMatrix.needsUpdate = true;
  };
  // ---------- pontos de medição de ruído: contorno a 1 m, a 1/3 e 2/3 da altura ----------
  const med = new THREE.Group(); med.visible = false; G.add(med); const X0 = -4.75, X1 = 5.25, Z0 = -4.12, Z1 = 4.12, cont = [], pt = [];
  const lados = [[X0, Z1, X1, Z1], [X1, Z1, X1, Z0], [X1, Z0, X0, Z0], [X0, Z0, X0, Z1]]; for (const [a, b, c, d] of lados) { const L = Math.hypot(c - a, d - b), n = Math.ceil(L), t = Math.round(L / 0.25); for (let i = 0; i < n; i++) pt.push([a + (c - a) * i / n, b + (d - b) * i / n]); for (let i = 0; i < t; i++) cont.push(mat4(a + (c - a) * (i + 0.5) / t, 0.02, b + (d - b) * (i + 0.5) / t, 0, Math.abs(c - a) > 0.1 ? 0 : Math.PI / 2)); }
  const mi = (g, m, l) => { const o = mudo(new THREE.InstancedMesh(g, m, l.length)); l.forEach((q, i) => o.setMatrixAt(i, q)); o.frustumCulled = false; med.add(o); return o; };
  const teal = new THREE.MeshStandardMaterial({ color: 0x00798c, roughness: 0.4, emissive: 0x00798c, emissiveIntensity: 0.35 }), H = [1.33, 2.66];
  mi(caixa(-0.075, 0, -0.025, 0.075, 0.015, 0.025), teal, cont); mi(cilindro(0.012, 2.6, 0, 1.3, 0, 'y', 6), new THREE.MeshStandardMaterial({ color: 0x3a4a4d, roughness: 0.6 }), pt.map(([x, z]) => mat4(x, 0, z)));
  const bol = mi(new THREE.SphereGeometry(0.075, 14, 10), teal, pt.flatMap(([x, z]) => H.map((y) => mat4(x, y, z)))); void bol;
  return { venta, pinga, med, nPontos: pt.length };
}
