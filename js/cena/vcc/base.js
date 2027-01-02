// Medidas, lógica do banco e registro de peças do serviço auxiliar CC. Metros. +X = direita de quem olha de frente, +Y = cima, +Z = para quem olha.
// Medidas que não estão no documento são didáticas.
import * as THREE from 'three';
import { v3, juntar, por, cilindro, caixa, caixaMacia, torno, tubo, retArred, TAU } from '../geometria.js';
import { material } from './materiais.js';

export const B = { x0: -2.55, lado: 0.05, meio: 0.06, cw: 0.185, rh: 0.25, w: 0.165, h: 0.22, d: 0.42, pe: 0.12, yP: 0.062 }; // banco: a face dos elementos fica em z = 0
B.x1 = B.x0 + 2 * B.lado + B.meio + 10 * B.cw;
export const PN = { x: 0.70, z: 0.10, w: 0.90, y0: 0.10, y1: 2.10, d: 0.60 };   // painel PSA-CC
export const RT = { x: 1.95, z: 0.10, w: 0.62, y0: 0.10, y1: 2.00, d: 0.60 };   // retificador
export const EX = { x: -0.14, y: 0.935, z: 1.05 };                              // face do elemento exemplo, na bancada
export const SL = { x0: -3.05, x1: 2.75, z0: -0.62, z1: 2.10, h: 2.80 };        // sala
export const rad = (g) => (g * Math.PI) / 180, lim = (x, a, b) => Math.min(b, Math.max(a, Number.isFinite(+x) ? +x : a));
export const passo = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, e = 1) => new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(e) ? v3(...e) : v3(e, e, e));
/** caixa por centro e tamanho */
export const cx = (x, y, z, w, h, d) => caixa(x - w / 2, y - h / 2, z - d / 2, x + w / 2, y + h / 2, z + d / 2);
export const macia = (x, y, z, w, h, d, r = 0.006, ch = 0.002, eixo = 'z') => caixaMacia(w, h, d, r, ch, eixo).translate(x, y, z);
export const fio = (pts, r = 0.003, seg = 24, rd = 6, t = 0.5) => tubo(pts.map((p) => (p.isVector3 ? p : v3(...p))), r, seg, rd, t);
/** face com textura, olhando para +Z */
export const face = (x, y, z, w, h) => new THREE.PlaneGeometry(w, h).translate(x, y, z);
/** pedaço de um atlas de textura: u0, v0 (em cima), u1, v1 entre 0 e 1 */
export const recorte = (g, u0, v0, u1, v1) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u0 + (u1 - u0) * u.getX(i), 1 - v1 + (v1 - v0) * u.getY(i)); return g; };
export const sext = (r, h, x, y, z) => { const g = new THREE.CylinderGeometry(r, r, h, 6).toNonIndexed(); g.computeVertexNormals(); return g.rotateX(Math.PI / 2).translate(x, y, z); };

// ---------- banco: 60 elementos em serpentina ----------
export const xCol = (c) => B.x0 + B.lado + (c - 0.5) * B.cw + (c > 5 ? B.meio : 0);
export const yFil = (f) => B.pe + 0.155 + (6 - f) * B.rh; // fileira 1 = de cima
/** coluna ímpar desce com o + em cima; coluna par sobe com o − em cima */
export function elemento(n) { const c = Math.ceil(n / 6), k = (n - 1) % 6, impar = c % 2 === 1, f = impar ? k + 1 : 6 - k; return { n, c, f, x: xCol(c), y: yFil(f), posEmCima: impar }; }
export function polo(n, sinal) { const e = elemento(n), cima = (sinal === '+') === e.posEmCima; return { n, sinal, x: e.x, y: e.y + (cima ? B.yP : -B.yP) }; }
/** 59 interligações: − de um elemento no + do seguinte */
export const LIGACOES = Array.from({ length: 59 }, (_, i) => { const a = polo(i + 1, '-'), b = polo(i + 2, '+'); return { a, b, vertical: Math.abs(a.x - b.x) < 1e-6, L: Math.hypot(a.x - b.x, a.y - b.y) }; });

export class Registro {
  constructor() { this.raiz = new THREE.Group(); this.pecas = new Map(); this.blocos = new Map(); this.bloco('mundo'); this.pol = {}; this.ao = []; }
  peca(id) { if (!this.pecas.has(id)) this.pecas.set(id, { id, mats: new Map(), malhas: [] }); return this.pecas.get(id); }
  /** zona: '' fixo | chapa (translúcida no raio-x) | janela (parede que sai no corte) | outras são tratadas no index */
  mat(id, nome, zona = '') {
    const p = this.peca(id), k = `${nome.uuid || nome}|${zona}`;
    if (!p.mats.has(k)) { const m = typeof nome === 'string' ? material(nome) : nome; Object.assign(m.userData, { zona, op0: m.opacity, transp: m.transparent }); p.mats.set(k, m); }
    return p.mats.get(k);
  }
  /** origem: eixo do grupo (dobradiça); as geometrias são dadas nas medidas do pai e deslocadas sozinhas */
  bloco(nome, pai = null, origem = [0, 0, 0]) {
    if (!this.blocos.has(nome)) { const g = new THREE.Group(); g.position.set(...origem); (pai ? this.blocos.get(pai).g : this.raiz).add(g); this.blocos.set(nome, { nome, g, o: origem, cole: new Map() }); }
    return this.blocos.get(nome);
  }
  add(nome, id, mt, geo, zona = '', op = {}) {
    const b = this.blocos.get(nome), k = `${id}|${mt.uuid || mt}|${zona}`; if (!b.cole.has(k)) b.cole.set(k, { id, mt, zona, op, l: [] });
    b.cole.get(k).l.push(...[].concat(geo));
  }
  malha(o, bloco, id, zona = '', op = {}) { const or = this.blocos.get(bloco).o; if (!op.local && or.some(Boolean)) o.geometry.translate(-or[0], -or[1], -or[2]); o.castShadow = op.sombra !== false; o.receiveShadow = op.recebe !== false; Object.assign(o.userData, { id, zona, sb: o.castShadow }); this.blocos.get(bloco).g.add(o); this.peca(id).malhas.push(o); return o; }
  inst(bloco, id, mt, geo, ms, zona = '', op = {}) {
    const o = new THREE.InstancedMesh(geo, this.mat(id, mt, zona), ms.length); ms.forEach((q, i) => o.setMatrixAt(i, q)); o.computeBoundingBox(); o.computeBoundingSphere(); return this.malha(o, bloco, id, zona, op);
  }
  fechar() { for (const b of this.blocos.values()) { for (const c of b.cole.values()) { this.malha(new THREE.Mesh(juntar(c.l), this.mat(c.id, c.mt, c.zona)), b.nome, c.id, c.zona, c.op); } b.cole.clear(); } this.raiz.updateMatrixWorld(true); }
  /** ponto do bloco (nas medidas do pai) em coordenadas do mundo */
  mundo(bloco, p, o = v3(0, 0, 0)) { const b = this.blocos.get(bloco); return b.g.localToWorld(o.set(p[0] - b.o[0], p[1] - b.o[1], p[2] - b.o[2])); }
}
export { v3, juntar, por, cilindro, caixa, caixaMacia, torno, tubo, retArred, TAU };
