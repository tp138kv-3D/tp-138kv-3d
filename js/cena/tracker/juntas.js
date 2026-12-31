// Vista explodida das juntas: parafuso, arruelas e porca saem em ordem, com linha vermelha no eixo, como nas figuras das folhas 13 a 21.
import * as THREE from 'three';
import { v3, fixador, M, zMod } from './base.js';
import { avulso } from './materiais.js';

/** d: direção da câmera; k: folga; pecas: o que fica nítido; some: o que quase desaparece; mais: pontos extras no quadro [bloco, x, y, z] */
export const JUNTA = {
  j1: { d: [-1, 0.34, 0.42], k: 1.10, pecas: ['acionador', 'estacas'], some: ['biela', 'braco', 'motorredutor', 'viga', 'modulos', 'tcu', 'mc4', 'aterramento', 'painel-dedicado', 'omega', 'antena', 'emergencia', 'coroa', 'fusivel'], mais: [['poste', 0.17, -0.27, 0.32], ['poste', -0.17, -0.27, 0.05], ['poste', 0, -0.50, 0]] },
  j2: { d: [-0.80, 0.30, 1], k: 1.10, pecas: ['acionador', 'motorredutor'], some: ['biela', 'braco', 'viga', 'modulos', 'tcu', 'mc4', 'aterramento', 'painel-dedicado', 'omega', 'antena', 'emergencia', 'coroa', 'fusivel'], mais: [['poste', 0, 0.20, 0], ['poste', -0.30, -0.2, 0]] },
  j3: { d: [-0.85, 0.42, 0.95], k: 1.12, pecas: ['viga', 'acionador', 'motorredutor'], some: ['modulos', 'painel-dedicado', 'omega', 'tcu', 'mc4', 'antena', 'emergencia', 'fusivel', 'braco', 'biela', 'aterramento'], mais: [['poste', 0, 0.22, 0], ['poste', 0, -0.24, 0]] },
  j5: { d: [-0.90, 0.40, 0.75], k: 1.08, pecas: ['braco', 'viga'], some: ['modulos', 'omega', 'mc4', 'aterramento', 'estacas', 'mancal'] },
  j9: { d: [-0.80, 0.62, 0.62], k: 1.35, pecas: ['omega', 'viga'], some: ['modulos', 'mc4', 'tcu', 'antena', 'emergencia', 'fusivel'], mais: [['vigaM', -0.30, 0.06, 2.54], ['vigaM', 0.30, 0.06, 2.54], ['vigaM', 0, -0.08, 2.54]] },
  j10: { d: [-0.55, 0.26, 1], k: 1.08, pecas: ['painel-dedicado'], some: ['modulos', 'mc4', 'braco', 'omega', 'tcu', 'biela', 'aterramento'], mais: [['trav', -0.88, 0.28, 0.25], ['trav', -0.34, 0.28, -0.25]] },
  j12: { d: [0.55, 0.38, 0.95], k: 1.75, pecas: ['aterramento', 'braco', 'biela'], some: ['modulos', 'omega', 'mc4', 'viga', 'mancal'] },
  j13: { d: [-0.92, 0.12, 0.62], k: 1.10, pecas: ['mancal', 'regulagem', 'estacas'], some: ['modulos', 'viga', 'omega', 'mc4', 'aterramento'], mais: [['regRep', 3, M.H + 0.14, zMod('m', 3, 1)], ['chao', 3, M.H - 0.45, zMod('m', 3, 1)]] },
  j15: { d: [-0.55, 0.40, 1], k: 1.08, pecas: ['motorredutor', 'acionador'], some: ['modulos', 'viga', 'braco', 'biela', 'omega', 'tcu', 'mc4', 'antena', 'emergencia', 'fusivel', 'painel-dedicado', 'aterramento'], mais: [['motorB', -0.54, -0.21, 0], ['poste', 0.2, 0.15, 0]] },
  j17: { d: [-0.95, 0.30, 0.50], k: 1.30, pecas: ['amortecedor', 'viga'], some: ['modulos', 'mc4', 'omega', 'aterramento'], mais: [['vigaM', 0, 0.06, zMod('m', 10, 1) - 0.13], ['vigaM', -0.3, -0.30, zMod('m', 10, 1) - 0.13]] },
  j18: { d: [-0.92, 0.26, -0.45], k: 1.12, pecas: ['amortecedor', 'estacas'], some: ['modulos', 'mc4', 'aterramento'], mais: [['chao', 2.89, 0.86, zMod('m', 10, 1) - 0.22]] },
  j19: { d: [-0.45, 0.62, 0.90], k: 1.35, pecas: ['biela'], some: ['modulos', 'mc4'], mais: [['bielaF', 1.5, 0, 0], ['bielaF', 2.15, 0, 0.15]] },
  j20: { d: [-0.62, 0.32, 0.95], k: 1.08, pecas: ['painel-dedicado', 'braco', 'acionador'], some: ['modulos', 'mc4', 'omega', 'tcu', 'biela', 'aterramento'], mais: [['trav', -0.7, 0.14, 0.2], ['trav', 0.2, 0.14, -0.2]] },
  j38: { d: [-0.98, 0.10, 0.55], k: 1.25, pecas: ['aterramento', 'mancal', 'estacas'], some: ['modulos', 'mc4', 'omega'], mais: [['chao', 3.05, M.H + 0.05, zMod('m', 3, 1)]] },
  jm: { d: [-0.72, 0.30, 0.95], k: 1.05, pecas: ['modulos', 'omega'], some: ['mc4', 'inversor', 'ncu', 'smartlogger', 'aterramento'], mais: [['vigaM', -0.70, 0.36, zMod('m', 10, 1)], ['vigaM', 0.70, 0.36, zMod('m', 10, 1)]] },
};
export function criarJuntas(R) {
  const mt = { P: avulso('fix', new THREE.MeshStandardMaterial({ color: 0xdfe4e6, metalness: 0.72, roughness: 0.32 }), 0.3), A: avulso('fix', new THREE.MeshStandardMaterial({ color: 0xf2dfae, metalness: 0.62, roughness: 0.36 }), 0.3), N: avulso('fix', new THREE.MeshStandardMaterial({ color: 0xb4c3ce, metalness: 0.72, roughness: 0.34 }), 0.3), L: new THREE.MeshBasicMaterial({ color: 0xe01414, toneMapped: false }) };
  const cache = {}, geo = (t, d, L) => (cache[`${t}${d}${L}`] ||= fixador(t, d, L, true)), tudo = {};
  for (const [id, l] of Object.entries(R.juntas)) {
    tudo[id] = l.map((f) => {
      const g = new THREE.Group(); g.position.set(...f.p); g.quaternion.copy(f.q); g.visible = false; R.blocos.get(f.bloco).g.add(g);
      const it = f.itens.map(([t, a, b]) => { const o = new THREE.Mesh(geo(t, f.d, f.L), t[0] === 'A' ? mt.A : t[0] === 'N' ? mt.N : mt.P); o.castShadow = o.receiveShadow = true; o.raycast = () => {}; g.add(o); return { o, a, b }; });
      const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 1, 6), mt.L); ln.raycast = () => {}; g.add(ln);
      return { g, it, ln, f, min: (k) => Math.min(0, ...f.itens.map(([t, a, b]) => a + (b - a) * k - ('CPS'.includes(t[0]) ? f.L * 0.5 : 0))), max: (k) => Math.max(0, ...f.itens.map(([, a, b]) => a + (b - a) * k)) };
    });
  }
  /** abre(id, k): k = 0 montado .. 1 separado; esconde os montados da malha fundida */
  const abre = (id, k) => { const l = tudo[id]; if (!l) return; for (const x of l) { x.g.visible = k > 0.001; if (!x.g.visible) continue; for (const i of x.it) i.o.position.y = i.a + (i.b - i.a) * k; const a = x.min(k), b = x.max(k); x.ln.visible = k > 0.05; x.ln.scale.y = b - a; x.ln.position.y = (a + b) / 2; } };
  /** pontos do mundo que a câmera precisa ver com a junta aberta */
  const pontos = (id) => { const P = []; for (const x of tudo[id] || []) for (const y of [x.min(1) - 0.02, x.max(1) + 0.03]) P.push(x.g.localToWorld(v3(0, y, 0))); for (const [b, ...p] of JUNTA[id].mais || []) P.push(R.blocos.get(b).g.localToWorld(v3(...p))); return P; };
  return { abre, pontos, tem: (id) => !!tudo[id], mats: Object.values(mt), ids: Object.keys(tudo) };
}
