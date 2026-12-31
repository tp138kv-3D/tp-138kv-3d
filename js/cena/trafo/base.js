// Registro de peças e blocos do transformador. Medidas em metros; o conjunto é reduzido por ESCALA
// para usar o mesmo estúdio, câmera e fluxo do TP. +X = lado do conservador e do painel; +Z = lado da AT; -Z = lado da BT.
import * as THREE from 'three';
import { v3, revolverDividido, juntar, por, cilindro, TAU } from '../geometria.js';
import { material } from './materiais.js';

export const ESCALA = 0.36;
export const M = {
  tq: { x: 3.4, z: 1.3, y0: 0.47, y1: 3.70 }, tampa: 3.82, aba: 0.12,
  col: [1.1, -0.5, -2.1], // fases 1, 2, 3 (H1 fica do lado do conservador)
  AT: { z: 0.78, base: 3.82, h: 0.66 }, BT: { z: -0.8, x: [0.05, -0.85, -1.55], x0: 1.5 }, H0: [1.9, 0.02], Y: [[-3.02, -0.62], [-3.02, -0.16]],
  cons: { x: 4.28, y: 5.06, r: 0.62, l: 1.7 }, cdc: { x: 2.62, z: 0.42 }, rad: { n: 9, x0: -2.58, p: 0.565, z0: 1.74, z1: 3.05, y0: 1.36, y1: 3.72 },
};
export const s = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, e = 1) => new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(e) ? v3(...e) : v3(e, e, e));
/** parafuso leve: sextavado de topo, assentado em y=0 */
export const sext = (r = 0.02, h = 0.018) => juntar([cilindro(r * 1.3, h * 0.3, 0, h * 0.15, 0, 'y', 8), cilindro(r, h, 0, h * 0.75, 0, 'y', 6)]);

export class Registro {
  constructor() { this.raiz = new THREE.Group(); this.raiz.name = 'trafo'; this.raiz.scale.setScalar(ESCALA); this.pecas = new Map(); this.blocos = []; this.ancoras = {}; this.aoAplicar = []; this.est = { explosao: 0, corte: 0, porta: 0, nivel: 0.5, tap: 9, silica: 0 }; }
  peca(id) { if (!this.pecas.has(id)) this.pecas.set(id, { id, mats: new Map(), malhas: [] }); return this.pecas.get(id); }
  /** zona: fixo | quarto (some no corte) | longe (some na explosão). sempre: aparece mesmo se a peça é interna */
  mat(id, nome, zona, sempre = false) {
    const p = this.peca(id), k = `${nome.uuid || nome}|${zona}|${sempre}`;
    if (!p.mats.has(k)) { const m = typeof nome === 'string' ? material(nome) : nome; Object.assign(m.userData, { zona, sempre, op0: m.opacity }); p.mats.set(k, m); }
    return p.mats.get(k);
  }
  bloco(id, desl = null, vq = null) { const b = new Bloco(this, id, desl, vq); this.blocos.push(b); return b; }
  aplicar() {
    const e = this.est;
    for (const b of this.blocos) {
      const d = b.desl ? b.desl(e.explosao) : ZERO; b.g.position.set(d[0], d[1], d[2]);
      b.quarto.position.copy(b.vq).multiplyScalar(e.volta === b.id ? 0 : e.corte * e.corte * (b.id === 'radiadores' ? 1 - (e.fantasma || 0) : 1));
    }
    for (const f of this.aoAplicar) f(e);
  }
}
const ZERO = [0, 0, 0];
class Bloco {
  constructor(R, id, desl, vq) {
    this.R = R; this.id = id; this.desl = desl; this.vq = vq || v3(0, 0, 1.2);
    this.g = new THREE.Group(); this.fixo = new THREE.Group(); this.quarto = new THREE.Group(); this.longe = this.fixo; this.g.add(this.fixo, this.quarto); R.raiz.add(this.g); R.peca(id);
  }
  _por(o, zona, op) {
    o.castShadow = op.sombra !== false; o.receiveShadow = true; Object.assign(o.userData, { id: this.id, zona, fora: !!op.fora || zona === 'longe' });
    (op.pai || this[zona]).add(o); this.R.peca(this.id).malhas.push(o); return o;
  }
  /** op: {zona, pai, fora (não entra no enquadramento), sombra, sempre} */
  add(geo, nome, op = {}) { const z = op.zona || 'fixo'; return this._por(new THREE.Mesh(Array.isArray(geo) ? juntar(geo) : geo, this.R.mat(this.id, nome, z, op.sempre)), z, op); }
  inst(geo, nome, matrizes, op = {}) {
    const z = op.zona || 'fixo', m = Array.isArray(nome) ? nome.map((n) => this.R.mat(this.id, n, z, op.sempre)) : this.R.mat(this.id, nome, z, op.sempre);
    const o = new THREE.InstancedMesh(geo, m, matrizes.length); matrizes.forEach((q, i) => o.setMatrixAt(i, q)); o.computeBoundingBox(); o.computeBoundingSphere();
    return this._por(o, z, op);
  }
  /** revolução repetida em várias posições, com um quarto (x>0, z>0) que sai no corte */
  rev(perfil, nome, corte, op = {}) {
    const d = revolverDividido(perfil, { seg: op.seg || 48 }), M4 = op.em || [new THREE.Matrix4()];
    return ['fixo', 'quarto'].map((z) => this.inst(d[z], [nome, corte], M4, { ...op, zona: z, pai: op.pai && op.pai[z] }));
  }
}
export const roda = (n, r, y = 0, f0 = 0) => Array.from({ length: n }, (_, i) => { const a = f0 + (i / n) * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
export { por, juntar };
