// Registro de peças, blocos e medidas do tracker. Metros reais. +X = leste, -X = oeste, +Z = sul, -Z = norte, +Y = cima.
// Ângulo: negativo = módulos virados para leste, positivo = para oeste. Medidas de fora do documento são didáticas.
import * as THREE from 'three';
import { v3, juntar, por, cilindro, caixa, TAU } from '../geometria.js';
import { material } from './materiais.js';

export const M = {
  H: 1.55, XM: 3, XI: -3,          // altura do eixo; fileira motora (leste) e irmã (oeste), 6 m entre eixos
  N: 11, P: 1.012, ML: 1.956, MC: 0.992, // módulos por metade da fileira, passo, comprimento e largura do módulo
  gM: 0.52, gI: 0.18,              // meia folga no centro de cada fileira
  y: { om: 0.060, mod: 0.115, vid: 0.1525 }, // omega, base e vidro do módulo acima do eixo
  L: 0.90, viga: 0.06, corr: 0.36, // braço, meia viga, distância dos braços da motora ao centro
  posteM: [3, 7], posteI: [1, 5], PA: 10, // módulos sob os quais ficam as estacas; PA = estaca do amortecedor
};
export const zMod = (lado, i, s) => s * ((lado === 'm' ? M.gM : M.gI) + (i + 0.5) * M.P);
export const zOme = (lado, i, s) => s * ((lado === 'm' ? M.gM : M.gI) + i * M.P);
export const rad = (g) => (g * Math.PI) / 180;
export const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, e = 1) => new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(e) ? v3(...e) : v3(e, e, e));
export const passo = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Registro {
  constructor() {
    this.raiz = new THREE.Group(); this.pecas = new Map(); this.blocos = new Map(); this.aoAplicar = [];
    const g = (x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); this.raiz.add(o); return o; };
    this.g = { est: g(0, 0, 0), dr: g(M.XM, M.H, 0), rm: g(M.XM, M.H, 0), ri: g(M.XI, M.H, 0), bi: g(0, 0, 0) };
    this.est = { ang: -25, explosao: 0, corte: 0, porta: 0, junta: 0, jid: null, emerg: 0, desal: 0 };
  }
  peca(id) { if (!this.pecas.has(id)) this.pecas.set(id, { id, mats: new Map(), malhas: [] }); return this.pecas.get(id); }
  /** zona: '' fixo | tampa (some no corte) | sul (some no corte, lado de cá) | j:<id> (parafusos montados da junta) */
  mat(id, nome, zona = '') {
    const p = this.peca(id), k = `${nome.uuid || nome}|${zona}`;
    if (!p.mats.has(k)) { const m = typeof nome === 'string' ? material(nome) : nome; Object.assign(m.userData, { zona, op0: m.opacity }); p.mats.set(k, m); }
    return p.mats.get(k);
  }
  /** pai: est | dr | rm | ri | bi. expl: deslocamento na vista separada. dj: { junta: deslocamento } */
  bloco(nome, pai = 'est', expl = null, dj = null) {
    if (!this.blocos.has(nome)) { const g = new THREE.Group(); (this.g[pai] || this.blocos.get(pai).g).add(g); this.blocos.set(nome, { nome, g, expl, dj, cole: new Map() }); }
    return this.blocos.get(nome);
  }
  /** guarda geometrias; fechar() junta tudo por bloco, peça, material e zona */
  add(nome, id, mt, geo, zona = '') {
    const b = this.blocos.get(nome), k = `${id}|${mt.uuid || mt}|${zona}`;
    if (!b.cole.has(k)) b.cole.set(k, { id, mt, zona, l: [] });
    b.cole.get(k).l.push(...[].concat(geo));
  }
  malha(o, pai, id, zona = '', op = {}) {
    o.castShadow = op.sombra !== false; o.receiveShadow = op.recebe !== false; Object.assign(o.userData, { id, zona });
    (pai.g || this.g[pai] || this.blocos.get(pai).g).add(o); this.peca(id).malhas.push(o); return o;
  }
  inst(pai, id, mt, geo, ms, zona = '', op = {}) {
    const o = new THREE.InstancedMesh(geo, this.mat(id, mt, zona), ms.length); ms.forEach((q, i) => o.setMatrixAt(i, q)); o.computeBoundingBox(); o.computeBoundingSphere(); return this.malha(o, pai, id, zona, op);
  }
  fechar() {
    for (const b of this.blocos.values()) { for (const c of b.cole.values()) this.malha(new THREE.Mesh(juntar(c.l), this.mat(c.id, c.mt, c.zona)), b, c.id, c.zona, { sombra: !SEM_SOMBRA.has(c.mt) }); b.cole.clear(); }
  }
  aplicar() {
    const e = this.est, a = rad(e.ang);
    this.g.rm.rotation.z = a; this.g.ri.rotation.z = a; this.g.bi.position.set(M.L * Math.sin(a), M.H - M.L * Math.cos(a), 0);
    this.g.rm.position.y = this.g.ri.position.y = M.H;
    for (const b of this.blocos.values()) {
      b.g.position.set(0, 0, 0); if (b.expl && e.explosao) b.g.position.set(...b.expl).multiplyScalar(passo(0, 1, e.explosao));
      const d = b.dj && b.dj[e.jid]; if (d && e.junta) b.g.position.add(TMP.set(...d).multiplyScalar(e.junta));
    }
    if (e.jid === 'j13') this.g.rm.position.y += 0.2 * e.junta; // sobe viga, mancal e módulos juntos
    for (const f of this.aoAplicar) f(e, a);
  }
}
const TMP = v3(0, 0, 0), SEM_SOMBRA = new Set(['vidro']);

// ---------- parafusos ----------
const hex = (r, h, y0, furo = 0) => {
  if (!furo) return cilindro(r, h, 0, y0 + h / 2, 0, 'y', 6);
  const s = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const f = new THREE.Path(); f.absarc(0, 0, furo, 0, TAU); s.holes.push(f);
  return new THREE.ExtrudeGeometry(s, { depth: h * 0.8, bevelEnabled: true, bevelSize: h * 0.08, bevelThickness: h * 0.1, bevelSegments: 1, curveSegments: 10 }).rotateX(-Math.PI / 2).translate(0, y0 + h * 0.1, 0);
};
const anel = (ri, re, h, y0, seg = 20) => new THREE.LatheGeometry([[ri, y0], [re, y0], [re, y0 + h], [ri, y0 + h], [ri, y0]].map((p) => new THREE.Vector2(...p)), seg);
/** peça de fixação ao longo de +Y (cabeça para +Y). t: P parafuso, PF flangeado, C allen, S autobrocante, A arruela, AL arruela larga, N porca, NF porca flangeada */
export function fixador(t, d, L = 0.05, fino = false) {
  const r = d / 2, R = d * 0.9, corpo = (c, ponta = 0) => { const g = cilindro(r, c, 0, -c / 2, 0, 'y', fino ? 14 : 7); return ponta ? [g, new THREE.ConeGeometry(r, ponta, 8).rotateX(Math.PI).translate(0, -c - ponta / 2, 0)] : [g]; };
  const rosca = fino ? Array.from({ length: Math.min(12, Math.floor((L * 0.6) / (d * 0.16))) }, (_, i) => new THREE.TorusGeometry(r, d * 0.035, 4, 14).rotateX(Math.PI / 2).translate(0, -L + d * 0.12 + i * d * 0.16, 0)) : [];
  if (t === 'P') return juntar([hex(R, d * 0.62, 0), ...corpo(L), ...rosca]);
  if (t === 'PF') return juntar([cilindro(R * 1.2, d * 0.14, 0, d * 0.07, 0, 'y', 16), hex(R * 0.92, d * 0.66, d * 0.1), ...corpo(L), ...rosca]);
  if (t === 'C') return juntar([anel(d * 0.38, d * 0.78, d, 0, 18), cilindro(d * 0.7, d * 0.4, 0, d * 0.2, 0, 'y', 14), ...corpo(L), ...rosca]);
  if (t === 'S') return juntar([cilindro(R * 1.25, d * 0.16, 0, d * 0.08, 0, 'y', 16), hex(R * 0.85, d * 0.7, d * 0.12), ...corpo(L * 0.8, L * 0.2), ...rosca]);
  if (t === 'A') return anel(d * 0.56, d * 1.02, d * 0.17, 0, fino ? 24 : 10);
  if (t === 'AL') return anel(d * 0.56, d * 1.5, d * 0.2, 0, fino ? 28 : 12);
  if (t === 'N') return juntar([hex(R, d * 0.8, 0, fino ? r * 1.02 : 0)]);
  return juntar([anel(r, R * 1.25, d * 0.15, 0, 16), hex(R * 0.92, d * 0.8, d * 0.1, fino ? r * 1.02 : 0)]);
}
const Y = v3(0, 1, 0);
/** põe na malha fundida os parafusos montados. it = { p:[x,y,z], u:[dx,dy,dz], d, L, itens:[[tipo, montado, separado]] }; guarda para a vista explodida se junta for dada */
export function fixar(R, bloco, id, it, junta = null, rep = false) {
  const q = new THREE.Quaternion().setFromUnitVectors(Y, v3(...it.u).normalize()), m = new THREE.Matrix4().compose(v3(...it.p), q, v3(1, 1, 1));
  R.add(bloco, id, 'parafuso', it.itens.map(([t, a]) => fixador(t, it.d, it.L).translate(0, a, 0).applyMatrix4(m)), rep ? `j:${junta}` : '');
  if (rep) (R.juntas || (R.juntas = {}))[junta] = [...((R.juntas || {})[junta] || []), { ...it, bloco, q }];
}
export { v3, juntar, por, cilindro, caixa, TAU };
