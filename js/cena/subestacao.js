// Vão didático de 138 kV: linha → para-raios → TP → seccionadora → TC → disjuntor → barramento → trafo.
// X acompanha o vão (linha em -X, trafo em +X); fases A, B, C em z = -3, 0, +3.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TAU, v3, caixa, caixaMacia, cilindro, torno, tubo, barra, por, juntar, perfilSaias, revolver } from './geometria.js';
import { material, remendar, tela, CORES } from './materiais.js';
import { criarTP } from './tp.js';
import { Fluxo } from './fluxo.js';

export const FASES = [-3, 0, 3];
export const NOMES_EQ = { linha: 'Linha 138 kV', 'para-raios': 'Para-raios', tp: 'TP', seccionadora: 'Seccionadora 89-1', tc: 'TC', disjuntor: 'Disjuntor 52-1', barramento: 'Barramento', trafo: 'Transformador', 'casa-comando': 'Casa de comando', 'cabo-secundario': 'Cabo secundário', 'malha-terra': 'Malha de terra' };
const X = { portico: -17, pr: -13.6, tp: -10.2, sec: -6, tc: -2.2, dj: 1.6, bar0: 4.6, bar1: 8.6, trafo: 13.4 };
const HTP = 2.35, CASA = { x: -9.2, z: -13, w: 7, d: 4, h: 3.1 };

const isolador = (h, r, R, n, seg = 20) => { const passo = (h - 0.12) / n; return torno([...perfilSaias({ rNucleo: r, rGrande: R, rPequena: r + (R - r) * 0.7, y0: 0, y1: h, yPrim: 0.06 + passo * 0.5, yUlt: h - 0.06 - passo * 0.5, n })], seg); };
const catenaria = (a, b, f, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = a.clone().lerp(b, t); p.y -= 4 * f * t * (1 - t); return p; });

export function criarSubestacao(patio) {
  const raiz = new THREE.Group(); patio.cena.add(raiz);
  const eq = new Map(); // id → {mats:Set, malhas:[], realce, ...}
  const E = (id) => { if (!eq.has(id)) eq.set(id, { id, mats: new Map(), malhas: [], realce: 0, apaga: 0 }); return eq.get(id); };
  const M = (id, nome) => { const e = E(id); if (!e.mats.has(nome)) { const m = material(nome); if (nome === 'fundido' || nome === 'galvanizado' || nome === 'usinado') m.bumpMap = null; e.mats.set(nome, m); } return e.mats.get(nome); };
  const extra = (id, nome, m, temp = 0.3) => { remendar(m, temp); m.name = nome; E(id).mats.set(nome, m); return m; };
  const baldes = new Map();
  const add = (id, nome, ...gs) => { const k = `${id}|${nome}`; if (!baldes.has(k)) baldes.set(k, []); baldes.get(k).push(...gs); };
  const malha = (id, geo, m, pai = raiz) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; o.userData.id = id; pai.add(o); E(id).malhas.push(o); return o; };

  const poste = (id, x, z, h, r = 0.11) => { add(id, 'galvanizado', cilindro(r, h - 0.03, x, h / 2, z, 'y', 14), caixa(x - 0.24, h - 0.03, z - 0.24, x + 0.24, h, z + 0.24), caixa(x - 0.24, 0.12, z - 0.24, x + 0.24, 0.145, z + 0.24)); add(id, 'concreto', caixa(x - 0.38, -0.05, z - 0.38, x + 0.38, 0.12, z + 0.38)); };
  const descida = (x, z, h) => add('malha-terra', 'cobre', barra(v3(x, h, z), v3(x, -0.02, z), 0.013, 6));
  const cabo = (id, pts, r = 0.017) => add(id, 'usinado', tubo(pts, r, pts.length * 2, 6));

  // ---------- linha: pórtico, cadeias, torre, outra SE ----------
  const colunaC = (x, z, h) => add('linha', 'concreto', por(new THREE.CylinderGeometry(0.17, 0.30, h, 12), x, h / 2, z));
  for (const z of [-6, 6]) { colunaC(X.portico, z, 11); descida(X.portico + 0.3, z, 3); }
  add('linha', 'concreto', caixa(X.portico - 0.18, 9.4, -6.6, X.portico + 0.18, 9.85, 6.6));
  const disco = () => torno([[0.02, 0], [0.05, 0.01], [0.127, 0.035], [0.127, 0.05], [0.06, 0.085], [0.045, 0.14], [0.02, 0.146]], 14);
  const cadeia = (id, a, b, n = 10) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()); const L = d.length(); for (let i = 0; i < n; i++) { const g = disco(); const p = a.clone().addScaledVector(d.clone().normalize(), L * 0.07 + i * (L * 0.86 / n)); g.applyMatrix4(new THREE.Matrix4().compose(p, q, v3(1, 1, 1))); add(id, 'porcelana', g); } add(id, 'galvanizado', barra(a, b, 0.012, 6)); };
  const TORRE = -40, SE_REMOTA = -62;
  const caminhoLinha = [];
  for (const z of FASES) {
    const a = v3(X.portico - 0.2, 9.5, z), b = v3(X.portico - 1.75, 9.3, z); cadeia('linha', a, b);
    const t = v3(TORRE, 15.4, z * 1.25); cadeia('linha', v3(TORRE, 17, z * 1.25), t);
    const l1 = catenaria(t, b, 1.6, 22), c0 = v3(SE_REMOTA + 3, 5.35, z), l0 = catenaria(c0, t, 1.2, 16);
    cabo('linha', l1, 0.022); cabo('linha', l0, 0.022);
    // jumper por baixo da viga e descida ao para-raios
    const d1 = v3(X.pr, 4.62, z), jd = [b, v3(X.portico - 1.1, 8.55, z), v3(X.portico + 0.1, 8.15, z), v3(X.portico + 1.4, 7.2, z), v3(X.pr - 0.7, 5.2, z), d1];
    cabo('linha', jd, 0.02); caminhoLinha.push({ l0, l1, jd });
  }
  { // torre treliçada
    const T = [], base = 2.6, topo = 0.7, H = 16, larg = (y) => base + (topo - base) * Math.min(1, y / H);
    const P = (sx, sz, y) => v3(TORRE + sx * larg(y) / 2, y, sz * larg(y) / 2);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) T.push(barra(P(sx, sz, 0), P(sx, sz, H), 0.07, 4), barra(P(sx, sz, H), v3(TORRE, 20.5, 0), 0.05, 4));
    const ns = [0, 3.4, 6.4, 9, 11.3, 13.3, 15, 16.2];
    for (let i = 0; i < ns.length - 1; i++) for (const [a, b] of [[[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[-1, 1], [1, 1]]]) T.push(barra(P(...a, ns[i]), P(...b, ns[i + 1]), 0.035, 4), barra(P(...b, ns[i]), P(...a, ns[i + 1]), 0.035, 4), barra(P(...a, ns[i + 1]), P(...b, ns[i + 1]), 0.035, 4));
    for (const s of [-1, 1]) { T.push(barra(v3(TORRE, 17, 0), v3(TORRE, 17, s * 4.2), 0.05, 4), barra(v3(TORRE, 18.2, 0), v3(TORRE, 17, s * 4.2), 0.04, 4)); }
    add('linha', 'galvanizado', ...T);
  }

  // ---------- seccionadora (função usada na 89-1 e na Remota) ----------
  const chaves = {};
  const polo = (id, x, z, h, alvo, terra) => {
    add(id, 'galvanizado', caixa(x - 1.25, h - 0.16, z - 0.1, x + 1.25, h, z + 0.1));
    for (const s of [-1, 1]) {
      add(id, 'porcelana', isolador(1.5, 0.07, 0.135, 13, 18).translate(x + s * 0.95, h + 0.08, z)); add(id, 'fundido', cilindro(0.09, 0.08, x + s * 0.95, h + 0.04, z, 'y', 16));
      const br = new THREE.Group(); br.position.set(x + s * 0.95, h + 1.62, z); raiz.add(br);
      malha(id, juntar([cilindro(0.085, 0.09, 0, 0.0, 0, 'y', 16), caixa(-s * 0.0 + Math.min(0, -s * 0.93), -0.03, -0.035, Math.max(0, -s * 0.93), 0.035, 0.035), s > 0 ? caixa(-1.0, -0.055, -0.06, -0.84, 0.055, 0.06) : caixa(0.84, -0.02, -0.02, 0.97, 0.02, 0.02)]), M(id, 'cobreClaro'), br);
      add(id, 'usinado', caixaMacia(0.42, 0.025, 0.09, 0.01, 0.003, 'y').translate(x + s * 1.1, h + 1.685, z), cilindro(0.05, 0.03, x + s * 0.95, h + 1.67, z, 'y', 14));
      alvo.push({ g: br, s });
    }
    if (terra) {
      const p = new THREE.Group(); p.position.set(x - 1.17, h - 0.05, z + 0.0); raiz.add(p);
      malha(id, juntar([cilindro(0.028, 1.66, 0, 0.83, 0, 'y', 12), caixa(-0.05, 1.6, -0.03, 0.05, 1.72, 0.03), cilindro(0.05, 0.2, 0, 0, 0, 'z', 12)]), M(id, 'laminaTerra'), p);
      terra.push(p); add(id, 'usinado', caixa(x - 1.2, h + 1.6, z - 0.035, x - 0.98, h + 1.66, z + 0.035), caixa(x - 1.21, h + 1.55, z - 0.05, x - 1.13, h + 1.66, z + 0.05));
    }
  };
  extra('seccionadora', 'cobreClaro', new THREE.MeshStandardMaterial({ color: 0xd0a26a, metalness: 0.75, roughness: 0.35 }));
  extra('linha', 'cobreClaro', new THREE.MeshStandardMaterial({ color: 0xd0a26a, metalness: 0.75, roughness: 0.35 }));
  extra('seccionadora', 'laminaTerra', new THREE.MeshStandardMaterial({ color: 0x3f8f3a, metalness: 0.3, roughness: 0.5 }));
  const HS = 2.75; chaves.s891 = []; chaves.t891 = []; chaves.cRemota = [];
  for (const z of FASES) polo('seccionadora', X.sec, z, HS, chaves.s891, chaves.t891);
  for (const sx of [-1, 1]) { for (const z of [-3.6, 3.6]) poste('seccionadora', X.sec + sx * 0.95, z, HS - 0.36, 0.1); add('seccionadora', 'galvanizado', caixa(X.sec + sx * 0.95 - 0.1, HS - 0.36, -4.1, X.sec + sx * 0.95 + 0.1, HS - 0.16, 4.1)); }
  add('seccionadora', 'fundido', caixaMacia(0.34, 0.5, 0.3, 0.02, 0.01).translate(X.sec + 0.95, 1.2, 3.86)); descida(X.sec - 0.8, 3.6, 2.4); descida(X.sec - 0.8, -3.6, 2.4);
  // outra SE, representada mais perto do que está na realidade
  for (const z of FASES) polo('linha', SE_REMOTA + 1.6, z, 3.7, chaves.cRemota, null);
  for (const z of [-4.2, 4.2]) for (const sx of [-1, 1]) add('linha', 'galvanizado', cilindro(0.12, 3.5, SE_REMOTA + 1.6 + sx, 1.75, z, 'y', 10));
  for (const sx of [-1, 1]) add('linha', 'galvanizado', caixa(SE_REMOTA + 1.6 + sx - 0.12, 3.35, -4.6, SE_REMOTA + 1.6 + sx + 0.12, 3.55, 4.6));
  const placaTxt = (L, bg, fg, w = 512, h = 256, t = 64) => tela(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((s, i) => { g.font = `bold ${i ? t * 0.66 : t}px Arial, "Liberation Sans", sans-serif`; g.fillText(s, w / 2, h / 2 + (i - (L.length - 1) / 2) * t * 1.05); }); });
  const mCem = extra('linha', 'placaRemota', new THREE.MeshStandardMaterial({ map: placaTxt(['OUTRA SE', 'seccionadora remota'], '#0b5a3c', '#ffffff'), roughness: 0.6, side: THREE.DoubleSide }));
  { const o = malha('linha', new THREE.PlaneGeometry(5, 2.5).rotateY(Math.PI / 2 - 0.5), mCem); o.position.set(SE_REMOTA + 5, 2.2, 7); add('linha', 'galvanizado', cilindro(0.06, 1.4, SE_REMOTA + 5, 0.5, 7)); }

  // ---------- para-raios ----------
  for (const z of FASES) {
    const id = 'para-raios', h = 2.6; poste(id, X.pr, z, h); descida(X.pr + 0.14, z, h);
    add(id, 'fundido', cilindro(0.13, 0.08, X.pr, h + 0.1, z), cilindro(0.12, 0.07, X.pr, h + 1.78, z)); add(id, 'usinado', cilindro(0.02, 0.17, X.pr, h + 1.88, z, 'y', 10), new THREE.TorusGeometry(0.27, 0.016, 8, 32).rotateX(Math.PI / 2).translate(X.pr, h + 1.6, z), barra(v3(X.pr - 0.27, h + 1.6, z), v3(X.pr - 0.08, h + 1.8, z), 0.01, 5), barra(v3(X.pr + 0.27, h + 1.6, z), v3(X.pr + 0.08, h + 1.8, z), 0.01, 5));
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; add(id, 'porcelanaH2', cilindro(0.028, 0.07, X.pr + Math.cos(a) * 0.09, h + 0.035, z + Math.sin(a) * 0.09, 'y', 10)); }
    add(id, 'polimero', isolador(1.62, 0.065, 0.14, 17, 18).translate(X.pr, h + 0.13, z));
    add(id, 'fundido', caixaMacia(0.12, 0.16, 0.09, 0.015, 0.006).translate(X.pr, 1.7, z + 0.15)); // contador de descargas
  }
  extra('para-raios', 'polimero', new THREE.MeshStandardMaterial({ color: 0x8c9497, roughness: 0.6 }), 0.28);

  // ---------- TPs: mesma peça do estúdio, em baixa densidade, instanciada ----------
  {
    const lo = criarTP({ detalhe: 'baixo' }), grupos = new Map(); lo.raiz.updateMatrixWorld(true);
    lo.raiz.traverse((o) => {
      if (!o.isMesh || ['oleo', 'bobinas', 'nucleo', 'isolacao-papel', 'tubo-primario', 'fole'].includes(o.userData.id)) return;
      const m0 = Array.isArray(o.material) ? o.material[0] : o.material, g = o.geometry.clone();
      if (g.userData.nSup && g.index) g.setIndex(Array.from(g.index.array.slice(0, o.geometry.userData.nSup || o.geometry.index.count)));
      g.applyMatrix4(o.matrixWorld); const k = m0.name; if (!grupos.has(k)) grupos.set(k, { m: m0, l: [] }); grupos.get(k).l.push(g);
    });
    const mt = new THREE.Matrix4();
    for (const [k, { m, l }] of grupos) {
      m.bumpMap = null; E('tp').mats.set(k, m);
      const o = new THREE.InstancedMesh(juntar(l), m, 3); FASES.forEach((z, i) => o.setMatrixAt(i, mt.makeTranslation(X.tp, HTP, z))); o.castShadow = o.receiveShadow = true; o.userData.id = 'tp'; o.computeBoundingSphere(); raiz.add(o); E('tp').malhas.push(o);
    }
    for (const z of FASES) {
      poste('tp', X.tp, z, HTP - 0.02, 0.13); add('tp', 'galvanizado', caixa(X.tp - 0.42, HTP - 0.02, z - 0.3, X.tp + 0.42, HTP, z + 0.3));
      descida(X.tp - 0.13, z + 0.12, HTP); add('malha-terra', 'cobre', tubo([v3(X.tp - 0.1, HTP + 0.11, z + 0.275), v3(X.tp - 0.24, HTP + 0.05, z + 0.32), v3(X.tp - 0.2, HTP - 0.15, z + 0.22), v3(X.tp - 0.13, HTP - 0.4, z + 0.12)], 0.011, 14, 6));
    }
  }

  // ---------- TC ----------
  for (const z of FASES) {
    const id = 'tc', h = 2.45; poste(id, X.tc, z, h, 0.13); descida(X.tc + 0.15, z, h);
    add(id, 'fundido', caixaMacia(0.62, 0.34, 0.56, 0.04, 0.015).translate(X.tc, h + 0.17, z), cilindro(0.2, 0.06, X.tc, h + 0.37, z), caixaMacia(0.18, 0.26, 0.3, 0.02, 0.01).translate(X.tc - 0.39, h + 0.17, z), por(new THREE.SphereGeometry(0.3, 22, 12).scale(1, 0.92, 0.8), X.tc, h + 1.95, z), cilindro(0.17, 0.1, X.tc, h + 1.68, z), cilindro(0.13, 0.18, X.tc, h + 2.27, z));
    add(id, 'porcelana', isolador(1.24, 0.11, 0.19, 13, 22).translate(X.tc, h + 0.4, z)); add(id, 'usinado', cilindro(0.035, 0.96, X.tc, h + 1.98, z, 'x', 12), caixa(X.tc - 0.58, h + 1.94, z - 0.045, X.tc - 0.44, h + 2.02, z + 0.045), caixa(X.tc + 0.44, h + 1.94, z - 0.045, X.tc + 0.58, h + 2.02, z + 0.045));
  }

  // ---------- disjuntor: câmara com janela didática mostrando os contatos ----------
  const contatos = [];
  extra('disjuntor', 'contato', new THREE.MeshStandardMaterial({ color: 0xd98a4a, metalness: 0.8, roughness: 0.3 }), 0.4);
  const mSinal = extra('disjuntor', 'sinal', new THREE.MeshStandardMaterial({ color: 0xc62a1e, roughness: 0.45, emissive: 0xc62a1e, emissiveIntensity: 0.25 }));
  {
    const id = 'disjuntor', h = 1.75;
    for (const z of [-3.2, 3.2]) { add(id, 'galvanizado', caixa(X.dj - 0.12, 0.1, z - 0.12, X.dj + 0.12, h, z + 0.12)); add(id, 'concreto', caixa(X.dj - 0.4, -0.05, z - 0.4, X.dj + 0.4, 0.12, z + 0.4)); descida(X.dj + 0.18, z, h); }
    add(id, 'galvanizado', caixa(X.dj - 0.16, h, -3.7, X.dj + 0.16, h + 0.3, 3.7));
    add(id, 'fundido', caixaMacia(0.62, 1.15, 0.85, 0.03, 0.012).translate(X.dj, 0.98, 1.5), caixa(X.dj - 0.05, 1.5, 1.4, X.dj + 0.05, 1.8, 1.6));
    malha(id, cilindro(0.09, 0.02, X.dj, 1.28, 1.93, 'z', 28), mSinal);
    for (const z of FASES) {
      add(id, 'porcelana', isolador(1.25, 0.085, 0.16, 11, 20).translate(X.dj, h + 0.36, z)); add(id, 'fundido', cilindro(0.15, 0.08, X.dj, h + 0.33, z), cilindro(0.15, 0.16, X.dj, h + 1.68, z), cilindro(0.16, 0.12, X.dj, h + 2.98, z));
      add(id, 'usinado', caixa(X.dj - 0.36, h + 1.65, z - 0.05, X.dj, h + 1.7, z + 0.05), caixa(X.dj, h + 2.96, z - 0.05, X.dj + 0.36, h + 3.01, z + 0.05));
      const p = perfilSaias({ rNucleo: 0.125, rGrande: 0.2, rPequena: 0.175, y0: 0, y1: 1.16, yPrim: 0.1, yUlt: 1.06, n: 11 });
      add(id, 'porcelana', revolver([...p, [0.105, 1.16], [0.105, 0]], { seg: 28, de: Math.PI * 0.72, ate: Math.PI * 2.28 }).translate(X.dj, h + 1.76, z));
      add(id, 'contato', cilindro(0.045, 0.52, X.dj, h + 2.66, z, 'y', 14), cilindro(0.062, 0.12, X.dj, h + 2.42, z, 'y', 14));
      const c = new THREE.Group(); c.position.set(X.dj, h + 1.76, z); raiz.add(c); malha(id, juntar([cilindro(0.032, 0.62, 0, 0.31, 0, 'y', 14), cilindro(0.055, 0.07, 0, 0.1, 0, 'y', 14)]), M(id, 'contato'), c); contatos.push(c);
    }
  }

  // ---------- barramento rígido ----------
  {
    const id = 'barramento', yb = 5.35;
    for (const x of [X.bar0 + 0.5, X.bar1 - 0.5]) {
      for (const z of [-3.7, 3.7]) poste(id, x, z, 3.4, 0.12);
      add(id, 'galvanizado', caixa(x - 0.12, 3.4, -4.1, x + 0.12, 3.62, 4.1));
      for (const z of FASES) { add(id, 'porcelana', isolador(1.55, 0.075, 0.14, 13, 18).translate(x, 3.66, z)); add(id, 'fundido', cilindro(0.1, 0.06, x, 3.65, z), cilindro(0.08, 0.1, x, 5.24, z)); }
      descida(x + 0.16, 3.7, 3.4);
    }
    for (const z of FASES) add(id, 'usinado', cilindro(0.05, X.bar1 - X.bar0, (X.bar0 + X.bar1) / 2, yb, z, 'x', 14), por(new THREE.SphereGeometry(0.075, 12, 8), X.bar0, yb, z), por(new THREE.SphereGeometry(0.075, 12, 8), X.bar1, yb, z));
  }

  // ---------- transformador de força ----------
  const HV = (z) => v3(X.trafo - 0.9, 5.12, z * 0.6);
  {
    const id = 'trafo', x = X.trafo;
    add(id, 'concreto', caixa(x - 2.6, -0.05, -4.3, x + 2.6, 0.3, 4.3));
    add(id, 'pintura', caixaMacia(2.5, 2.4, 5, 0.06, 0.02).translate(x, 1.72, 0), caixaMacia(2.72, 0.09, 5.2, 0.05, 0.01).translate(x, 2.9, 0), caixa(x - 1.1, 0.3, -2.3, x + 1.1, 0.52, 2.3));
    for (let i = 0; i < 9; i++) add(id, 'pintura', caixa(x - 1.31, 0.62, -2.2 + i * 0.55 - 0.03, x + 1.31, 2.82, -2.2 + i * 0.55 + 0.03));
    for (const sz of [-1, 1]) for (let k = 0; k < 3; k++) { const x0 = x - 0.85 + k * 0.85; for (let i = 0; i < 11; i++) add(id, 'radiador', caixa(x0 - 0.3, 0.75, sz * (2.78 + i * 0.09) - 0.012, x0 + 0.3, 2.6, sz * (2.78 + i * 0.09) + 0.012)); for (const y of [0.85, 2.5]) add(id, 'pintura', cilindro(0.055, 1.25, x0, y, sz * 3.12, 'z', 12)); }
    for (const s of [-1, 1]) add(id, 'pintura', cilindro(0.06, 0.95, x + 0.75, 3.35, s * 1.1));
    add(id, 'pintura', cilindro(0.38, 3.0, x + 0.75, 4.05, 0, 'z', 28), tubo([v3(x + 0.75, 3.7, -0.6), v3(x + 0.4, 3.5, -0.6), v3(x + 0.2, 3.25, -0.6), v3(x + 0.2, 2.9, -0.6)], 0.05, 12, 8)); add(id, 'fundido', cilindro(0.1, 0.2, x + 0.3, 3.38, -0.6, 'x', 14));
    for (const z of FASES) {
      const p0 = v3(x - 0.55, 2.9, z * 0.55), top = HV(z), d = top.clone().sub(p0), q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.clone().normalize());
      const poe = (g, t) => g.applyMatrix4(new THREE.Matrix4().compose(p0.clone().addScaledVector(d, t), q, v3(1, 1, 1)));
      add(id, 'pintura', poe(cilindro(0.17, 0.5, 0, 0.12, 0), 0)); add(id, 'porcelana', poe(isolador(1.6, 0.085, 0.17, 14, 20), 0.17)); add(id, 'fundido', poe(cilindro(0.1, 0.16, 0, 0, 0), 0.92)); add(id, 'usinado', poe(cilindro(0.025, 0.18, 0, 0, 0, 'y', 10), 0.99));
      add(id, 'porcelana', isolador(0.5, 0.05, 0.11, 4, 16).translate(x - 0.2 + 0.1, 2.94, z * 0.28 + 0.0).translate(1.1 - 0.35, 0, 0)); add(id, 'usinado', cilindro(0.018, 0.14, x + 0.65, 3.5, z * 0.28, 'y', 8));
    }
    add(id, 'fundido', caixaMacia(0.4, 1.0, 0.8, 0.02, 0.01).translate(x - 1.5, 1.5, 1.8)); descida(x - 1.35, 2.3, 1.0); descida(x + 1.35, -2.3, 1.0);
    // barramento blindado de 34,5 kV que segue para a usina
    add(id, 'galvanizado', caixa(x + 0.4, 3.62, -1.05, x + 0.9, 3.68, 1.05), caixa(x + 1.3, 2.2, -0.8, x + 1.75, 3.4, 0.8), caixa(x + 1.5, 0.1, -0.7, x + 1.75, 2.2, 0.7));
  }
  extra('trafo', 'pintura', new THREE.MeshStandardMaterial({ color: 0x8b9a94, roughness: 0.48, metalness: 0.15 }), 0.5);
  extra('trafo', 'radiador', new THREE.MeshStandardMaterial({ color: 0x93a19b, roughness: 0.5, metalness: 0.2 }), 0.62);

  // ---------- condutores entre equipamentos + caminhos do fluxo por trecho ----------
  const fluxo = new Fluxo(); raiz.add(fluxo.grupo);
  const FL = { raio: 0.034, raioMin: 0.0195, pxMax: 2.6, cor: CORES.primario, passo: 1.0, vel: 1.6, fantasma: 0 };
  FASES.forEach((z, i) => {
    const o = { ...FL, defasagem: i / 3, extra: { fase: 'ABC'[i] } }, topPR = v3(X.pr, 4.58, z), tTP = v3(X.tp - 0.39, HTP + 1.85, z), s0 = v3(X.sec - 1.28, HS + 1.68, z), s1 = v3(X.sec + 1.28, HS + 1.68, z), t0 = v3(X.tc - 0.55, 4.43, z), t1 = v3(X.tc + 0.55, 4.43, z), d0 = v3(X.dj - 0.34, 3.43, z), d1 = v3(X.dj + 0.34, 4.74, z), b0 = v3(X.bar0, 5.35, z), b1 = v3(X.bar1, 5.35, z), hv = HV(z);
    const c1 = catenaria(topPR, tTP, 0.16, 8);
    // o condutor segue do para-raios à seccionadora passando acima do TP; do terminal sai a derivação
    const c2 = [tTP, v3(X.tp - 0.36, HTP + 1.98, z + 0.2), v3(X.tp + 0.0, HTP + 2.04, z + 0.42), v3(X.tp + 0.8, HTP + 1.97, z + 0.36), v3(X.sec - 2.2, 4.33, z + 0.06), s0];
    const c3 = catenaria(s1, t0, 0.14, 8), c4 = [t1, v3(X.tc + 1.2, 4.28, z), v3(X.dj - 1.1, 3.62, z), d0], c5 = catenaria(d1, b0, 0.12, 8), c6 = catenaria(b1, hv, 0.22, 10);
    cabo('para-raios', c1); add('tp', 'usinado', tubo(c2, 0.017, 40, 6)); cabo('seccionadora', c3); cabo('tc', c4); cabo('disjuntor', c5); cabo('barramento', c6);
    const L = caminhoLinha[i];
    fluxo.add('antesRemota', [v3(SE_REMOTA - 4, 5.35, z), v3(SE_REMOTA + 0.65, 5.35, z)], { ...o, raio: 0.07 });
    fluxo.add('T0', L.l0, { ...o, raio: 0.05, raioMin: 0.026, passo: 2 }); fluxo.add('T0', L.l1, { ...o, raio: 0.045, raioMin: 0.026, passo: 2 }); fluxo.add('T0', L.jd, { ...o, raioMin: 0.0235 }); fluxo.add('T0', c1, o); fluxo.add('T0', c2, o); fluxo.add('T0', [s0, v3(X.sec - 0.95, HS + 1.68, z)], o);
    fluxo.add('T1', [v3(X.sec - 0.95, HS + 1.69, z), v3(X.sec, HS + 1.66, z), s1], { ...o, fantasma: 0.5 }); fluxo.add('T1', c3, o); fluxo.add('T1', [t0, t1], { ...o, fantasma: 0.5 }); fluxo.add('T1', c4, o); fluxo.add('T1', [d0, v3(X.dj, 3.43, z)], o);
    fluxo.add('T2', [v3(X.dj, 3.45, z), v3(X.dj, 4.72, z), d1], { ...o, fantasma: 0.5 }); fluxo.add('T2', c5, o); fluxo.add('T2', [b0, b1], { ...o, raio: 0.056, raioMin: 0.053 }); fluxo.add('T2', c6, o);
  });
  add('linha', 'usinado', ...FASES.flatMap((z) => [barra(v3(SE_REMOTA - 4, 5.35, z), v3(SE_REMOTA + 0.5, 5.35, z), 0.022, 6), barra(v3(SE_REMOTA + 2.7, 5.35, z), v3(SE_REMOTA + 3, 5.35, z), 0.022, 6)]));

  // ---------- canaleta e cabo secundário ----------
  const XC = X.tp - 0.95, zc1 = 3.6, zc0 = CASA.z + CASA.d / 2 + 0.05;
  add('cabo-secundario', 'concreto', caixa(XC - 0.34, -0.04, zc0, XC - 0.24, 0.07, zc1), caixa(XC + 0.24, -0.04, zc0, XC + 0.34, 0.07, zc1), caixa(XC - 0.24, 0.002, zc0, XC + 0.24, 0.006, zc1));
  { const L = []; let i = 0; for (let z = zc0; z < zc1 - 0.5; z += 0.52, i++) if (i % 9 < 5) L.push(caixa(XC - 0.3, 0.07, z + 0.01, XC + 0.3, 0.115, z + 0.51)); add('cabo-secundario', 'concreto', ...L); }
  extra('cabo-secundario', 'capa', new THREE.MeshStandardMaterial({ color: 0x23302a, roughness: 0.6 }), 0.32);
  const xCasa = XC;
  FASES.forEach((z, i) => {
    const xo = XC - 0.12 + i * 0.12, P = [v3(X.tp - 0.435, HTP + 0.06, z), v3(X.tp - 0.44, HTP - 0.15, z), v3(X.tp - 0.30, HTP - 0.6, z), v3(X.tp - 0.17, HTP - 1.0, z), v3(X.tp - 0.17, 0.6, z), v3(X.tp - 0.3, 0.2, z), v3(xo + 0.25, 0.1, z), v3(xo, 0.045, z - 0.25), v3(xo, 0.045, z - 0.9), v3(xo, 0.045, (z + zc0) / 2 - 0.4), v3(xo, 0.045, zc0 - 0.2), v3(xo, 0.05, zc0 - 1.1), v3(xo + 0.2, 0.12, zc0 - 1.75), v3(-11.55 + i * 0.07, 0.10, zc0 - 2.85), v3(-11.55 + i * 0.07, 0.30, zc0 - 3.17), v3(-11.55 + i * 0.07, 0.62, zc0 - 3.23)];
    add('cabo-secundario', 'capa', tubo(P, 0.022, 120, 7));
    fluxo.add('SEC', P, { raio: 0.032, raioMin: 0.0245, pxMax: 2.6, extra: { fase: 'ABC'[i] }, cor: CORES.secundario, passo: 0.55, vel: 1.8, fantasma: 0.45, defasagem: i / 3, seg: 200 });
  });

  // ---------- casa de comando, com frente envidraçada ----------
  const painel = criarPainel();
  {
    const id = 'casa-comando', { x, z, w, d, h } = CASA, x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
    add(id, 'concreto', caixa(x0 - 0.3, -0.05, z0 - 0.3, x1 + 0.3, 0.05, z1 + 0.5));
    add(id, 'parede', caixa(x0, 0.05, z0, x1, h, z0 + 0.15), caixa(x0, 0.05, z0, x0 + 0.15, h, z1), caixa(x1 - 0.15, 0.05, z0, x1, h, z1), caixa(x0, h - 0.45, z1 - 0.15, x1, h, z1), caixa(x1 - 1.9, 0.05, z1 - 0.15, x1, h - 0.4, z1), caixa(x0, 0.05, z1 - 0.15, x1 - 1.9, 0.55, z1));
    add(id, 'telha', caixa(x0 - 0.35, h, z0 - 0.35, x1 + 0.35, h + 0.14, z1 + 0.6));
    add(id, 'esquadria', ...[0.17, w - 1.93].map((k) => { const xx = x0 + k; return caixa(xx - 0.03, 0.55, z1 - 0.12, xx + 0.03, h - 0.45, z1 - 0.05); }), caixa(x1 - 1.45, 0.05, z1 - 0.02, x1 - 0.5, 2.2, z1 + 0.02));
    extra(id, 'parede', new THREE.MeshStandardMaterial({ color: 0xefe9dc, roughness: 0.9 })); extra(id, 'telha', new THREE.MeshStandardMaterial({ color: 0x9c5136, roughness: 0.85 }), 0.42); extra(id, 'esquadria', new THREE.MeshStandardMaterial({ color: 0x33505a, roughness: 0.5, metalness: 0.4 }));
    extra(id, 'cubiculo', new THREE.MeshStandardMaterial({ color: 0xcfd2cd, roughness: 0.5, metalness: 0.2 }));
    const zp = z0 + 0.75; // painéis encostados no fundo, virados para a janela
    add(id, 'cubiculo', caixa(x0 + 0.5, 0.05, z0 + 0.2, x0 + 4.6, 2.4, zp));
    const mt = extra(id, 'mostrador', new THREE.MeshStandardMaterial({ map: painel.tex, emissiveMap: painel.tex, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.6 }), 0.42);
    const o = malha(id, new THREE.PlaneGeometry(4.1, 2.35), mt); o.position.set(x0 + 2.55, 1.225, zp + 0.012); o.castShadow = false;
    const vidro = new THREE.Mesh(new THREE.PlaneGeometry(w - 2.05, h - 1.0), new THREE.MeshStandardMaterial({ color: 0xbfd6d8, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.1, depthWrite: false })); vidro.position.set((x0 + x1 - 1.9) / 2, (h + 0.1) / 2, z1 - 0.08); vidro.raycast = () => {}; raiz.add(vidro);
    const luz = new THREE.PointLight(0xfff2dc, 9, 8, 1.6); luz.position.set(x - 0.8, 2.6, z + 0.7); raiz.add(luz);
  }

  // ---------- malha de terra (aparece quando selecionada) ----------
  const malhaT = new THREE.MeshBasicMaterial({ color: CORES.terra, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  { const L = []; for (let x = -20; x <= 18.01; x += 3.8) L.push(barra(v3(x, -0.02, -14.5), v3(x, -0.02, 8.5), 0.045, 5)); for (let z = -14.5; z <= 8.6; z += 3.833) L.push(barra(v3(-20, -0.02, z), v3(18, -0.02, z), 0.045, 5)); const o = new THREE.Mesh(juntar(L), malhaT); o.renderOrder = 5; o.raycast = () => {}; raiz.add(o); malhaT.userData.o = o; }

  // ---------- cerca, avisos, módulos fotovoltaicos, vegetação ----------
  const cen = new THREE.Group(); raiz.add(cen);
  {
    const x0 = -21.5, x1 = 21.5, z0 = -16, z1 = 10, pts = [], tela1 = tela(64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.strokeStyle = 'rgba(150,158,160,1)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke(); }, { repetir: [1, 1] });
    for (let x = x0; x <= x1 + 0.01; x += 43 / 16) { pts.push([x, z0]); if (Math.abs(x) > 2.2) pts.push([x, z1]); }
    for (let z = z0 + 2.6; z < z1; z += 2.6) pts.push([x0, z], [x1, z]);
    const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 2.5, 6).translate(0, 1.25, 0), remendar(new THREE.MeshStandardMaterial({ color: 0xa9adab, roughness: 0.7 }), 0.25), pts.length), mm = new THREE.Matrix4(); pts.forEach((p, i) => pm.setMatrixAt(i, mm.makeTranslation(p[0], 0, p[1]))); pm.raycast = () => {}; cen.add(pm);
    { const R = [[x0, z0, x1, z0], [x0, z1, -2.4, z1], [2.4, z1, x1, z1], [x0, z0, x0, z1], [x1, z0, x1, z1]].flatMap(([a, b, c, d]) => [0.12, 2.4].map((y) => barra(v3(a, y, b), v3(c, y, d), 0.022, 5))); const q = new THREE.Mesh(juntar(R), pm.material); q.raycast = () => {}; cen.add(q); }
    const mt = remendar(new THREE.MeshStandardMaterial({ map: tela1, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, roughness: 0.8 }), 0.25);
    const pano = (w, x, z, ry) => { const g = new THREE.PlaneGeometry(w, 2.3); const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w * 6, u.getY(i) * 14); return por(g, x, 1.2, z, 0, ry); };
    const o = new THREE.Mesh(juntar([pano(43, 0, z0, 0), pano(19.1, -11.95, z1, 0), pano(19.1, 11.95, z1, 0), pano(26, x0, -3, Math.PI / 2), pano(26, x1, -3, Math.PI / 2)]), mt); o.raycast = () => {}; o.renderOrder = 3; cen.add(o);
    const av = new THREE.MeshStandardMaterial({ map: placaTxt(['PERIGO', 'ALTA TENSÃO', '138 kV'], '#f4c20d', '#17130d', 512, 340, 84), roughness: 0.6, side: THREE.DoubleSide }); remendar(av);
    const ag = [[-8, z1 + 0.04], [8, z1 + 0.04], [-16, z1 + 0.04]].map(([x, z]) => new THREE.PlaneGeometry(0.75, 0.5).translate(x, 1.5, z)); const a = new THREE.Mesh(juntar(ag), av); a.raycast = () => {}; cen.add(a);
    // usina fotovoltaica
    const tp = tela(256, 128, (g, w, h) => { g.fillStyle = '#c4ccd0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { const x = i * 32 + 1.5, y = j * 64 + 1.5; const gr = g.createLinearGradient(x, y, x + 29, y + 61); gr.addColorStop(0, '#20344f'); gr.addColorStop(1, '#14233a'); g.fillStyle = gr; g.fillRect(x, y, 29, 61); g.strokeStyle = 'rgba(150,175,200,.35)'; g.lineWidth = 0.8; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + k * 7.3, y); g.lineTo(x + k * 7.3, y + 61); g.stroke(); } } }, { aniso: 8 });
    const mesa = new THREE.BoxGeometry(9, 0.05, 4.2).rotateX(0.32).translate(0, 1.5, 0), pes = juntar([-3.4, 0, 3.4].map((x) => cilindro(0.06, 1.5, x, 0.72, 0, 'y', 6)));
    const pos = []; for (let l = 0; l < 13; l++) for (let c = 0; c < 9; c++) pos.push([30 + c * 10 + (l % 2) * 0.6, -50 + l * 8]); for (let l = 0; l < 4; l++) for (let c = 0; c < 9; c++) pos.push([-56 + c * 10, -30 - l * 8]);
    const ms = new THREE.InstancedMesh(mesa, remendar(new THREE.MeshStandardMaterial({ map: tp, roughness: 0.25, metalness: 0.35 }), 0.6), pos.length), mp = new THREE.InstancedMesh(pes, remendar(new THREE.MeshStandardMaterial({ color: 0x9aa0a0, roughness: 0.6 }), 0.3), pos.length); pos.forEach((p, i) => { mm.makeTranslation(p[0], 0, p[1]); ms.setMatrixAt(i, mm); mp.setMatrixAt(i, mm); }); ms.raycast = mp.raycast = () => {}; cen.add(ms, mp);
    // arbustos do cerrado
    const N = 170, ar = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), remendar(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), 0.24), N), cor = new THREE.Color(); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) { let x, z; do { x = -115 + r() * 230; z = -110 + r() * 200; } while ((x > -66 && x < 122 && z > -60 && z < 48) || z > 14); const k = 0.5 + r() * 1.5; mm.compose(v3(x, k * 0.45, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6, 0)), v3(k * 1.3, k, k * 1.2)); ar.setMatrixAt(i, mm); ar.setColorAt(i, cor.setHSL(0.17 + r() * 0.1, 0.24, 0.24 + r() * 0.12)); } ar.raycast = () => {}; cen.add(ar);
  }

  // ---------- fundir ----------
  for (const [k, l] of baldes) { const [id, nome] = k.split('|'); malha(id, juntar(l), M(id, nome)); }
  // ---------- estado das chaves ----------
  const man = { cRemota: 1, d52: 1, s891: 1, t891: 0 }, alvo = { cRemota: true, d52: true, s891: true, t891: false };
  function aplicar() {
    for (const k of ['s891', 'cRemota']) for (const { g } of chaves[k]) g.rotation.y = (1 - man[k]) * -Math.PI / 2;
    for (const p of chaves.t891) p.rotation.x = (1 - man.t891) * 1.5;
    for (const c of contatos) c.position.y = 1.75 + 1.76 - 0.30 * (1 - man.d52);
    mSinal.color.set(alvo.d52 ? 0xc62a1e : 0x1e9a50); mSinal.emissive.copy(mSinal.color);
  }
  aplicar();
  const trechos = () => { const a = alvo, T0 = a.cRemota && !a.t891, T1 = T0 && a.s891, T2 = T1 && a.d52; return { T0, T1, T2, aterrado: a.t891, conflito: a.cRemota && a.t891 }; };

  const anc = (x, y, z) => v3(x, y, z);
  const ancoras = { linha: anc(X.portico, 9.9, 0), 'para-raios': anc(X.pr, 4.6, 3), tp: anc(X.tp, HTP + 2.32, 3), seccionadora: anc(X.sec, HS + 1.7, 3), tc: anc(X.tc, 4.85, 3), disjuntor: anc(X.dj, 4.85, 3), barramento: anc((X.bar0 + X.bar1) / 2, 5.4, 3), trafo: anc(X.trafo + 0.75, 4.45, 0), 'casa-comando': anc(CASA.x + 2, CASA.h + 0.1, CASA.z + 2), 'cabo-secundario': anc(XC, 0.12, 2.6), 'malha-terra': anc(18, 0.02, 4.7) };
  const focos = { // centro, tamanho e direção de câmera
    linha: [v3(X.portico - 1.5, 7, 0), v3(6, 8, 12), v3(0.55, 0.12, 1)], 'para-raios': [v3(X.pr, 3.2, 1.5), v3(2.4, 3.4, 4), v3(-0.02, 0.16, 1)], tp: [v3(X.tp, 3.1, 1.5), v3(1.6, 3.6, 4), v3(-0.75, 0.14, 1)],
    seccionadora: [v3(X.sec, 3.3, 1.5), v3(3, 2.8, 3.8), v3(-0.55, 0.35, 1)], tc: [v3(X.tc, 3.2, 1.5), v3(1.6, 3.6, 4), v3(-0.6, 0.16, 1)], disjuntor: [v3(X.dj, 2.9, 1.6), v3(1.6, 4.2, 4), v3(0.55, 0.14, 1)], barramento: [v3(6.6, 4.4, 0), v3(5, 3, 7), v3(0.5, 0.35, 1)],
    trafo: [v3(X.trafo, 2.6, 0), v3(4.5, 5, 7.5), v3(-0.75, 0.32, 1)], 'casa-comando': [v3(CASA.x - 0.95, 1.4, CASA.z - 1.2), v3(4.3, 2.7, 0.5), v3(0.0, 0.06, 1)], 'cabo-secundario': [v3(XC + 0.4, 1.0, -3.4), v3(4, 3.0, 13), v3(0.36, 0.52, 1)], 'malha-terra': [v3(-1, 0, -3), v3(36, 2, 22), v3(0.15, 1.1, 1)],
    'remota': [v3(SE_REMOTA + 1.8, 4.2, 0), v3(5, 3.4, 8), v3(0.75, 0.34, 1)], '89-1t': [v3(X.sec - 0.7, 3.5, 1.5), v3(2.4, 2.6, 3.8), v3(-0.75, 0.26, 1)], 'tp-topo': [v3(X.tp, HTP + 1.6, 1.5), v3(1.6, 1.8, 3.8), v3(-0.6, 0.12, 1)],
  };
  return { raiz, eq, fluxo, man, alvo, aplicar, trechos, ancoras, focos, painel, malhaT, brita: patio.brita };
}

/** Painel do medidor, do relé e do SCADA: redesenhado conforme a tensão e a manobra. */
function criarPainel() {
  const c = document.createElement('canvas'); c.width = 1640; c.height = 940; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const F = 'Arial, "Liberation Sans", sans-serif', br = (n, d = 1) => n.toFixed(d).replace('.', ',');
  function desenhar(kV, tr, a) {
    const v = tr.T0 ? kV : 0, on = v > 1;
    g.fillStyle = '#c9ccc6'; g.fillRect(0, 0, 1640, 940); g.fillStyle = '#8f948d'; for (const x of [545, 1090]) g.fillRect(x, 0, 5, 940);
    const tit = (s, x) => { g.fillStyle = '#23211c'; g.fillRect(x, 40, 470, 74); g.fillStyle = '#fff'; g.font = `bold 40px ${F}`; g.textAlign = 'center'; g.fillText(s, x + 235, 92); };
    tit('MEDIDOR', 38); tit('RELÉ DE PROTEÇÃO', 584); tit('SCADA', 1132);
    g.fillStyle = '#1c2420'; g.fillRect(38, 150, 470, 560); g.fillStyle = '#c9dcb4'; g.fillRect(66, 180, 414, 330);
    g.fillStyle = '#1b2b16'; g.textAlign = 'center'; g.font = `bold 96px ${F}`; g.fillText(br(v), 273, 300); g.font = `bold 40px ${F}`; g.fillText('kV na linha', 273, 352); g.font = `bold 58px ${F}`; g.fillText(`${br(v / 1.2 / Math.sqrt(3))} V`, 273, 440); g.font = `32px ${F}`; g.fillText('no secundário do TP', 273, 486);
    g.fillStyle = '#e8e4d8'; g.font = `34px ${F}`; g.fillText('relação 1200 : 1', 273, 580); g.fillText('fase-terra', 273, 626);
    g.fillStyle = '#2b2f33'; g.fillRect(584, 150, 470, 560); g.fillStyle = on ? '#dfe9ef' : '#7f8a90'; g.fillRect(612, 180, 414, 200); g.fillStyle = '#14202a'; g.font = `bold 44px ${F}`; g.fillText(!on ? 'SEM TENSÃO' : v > 152 ? 'TENSÃO ALTA' : v < 110 ? 'TENSÃO BAIXA' : 'TENSÃO NORMAL', 819, 262); g.font = `34px ${F}`; g.fillText(on ? (v > 152 ? '59 sobretensão' : v < 110 ? '27 subtensão' : 'sem atuação') : '27 subtensão', 819, 326);
    const led = (x, y, cor, s) => { g.fillStyle = cor; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `32px ${F}`; g.textAlign = 'left'; g.fillText(s, x + 34, y + 11); g.textAlign = 'center'; };
    led(642, 440, on ? '#35d07f' : '#55605a', 'Potencial presente'); led(642, 506, on && v < 110 || !on ? '#ffb020' : '#55605a', '27 Subtensão'); led(642, 572, v > 152 ? '#ff4d3d' : '#55605a', '59 Sobretensão'); led(642, 638, tr.aterrado ? '#35d07f' : '#55605a', '89-1T fechada');
    g.fillStyle = '#f4f1e8'; g.fillRect(1132, 150, 470, 560); const cor = (e) => e ? '#d43a1c' : tr.aterrado ? '#2f7d32' : '#8b8b85', x = 1230;
    const li = (y0, y1, e) => { g.strokeStyle = cor(e); g.lineWidth = 9; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); };
    const ch = (y, f, s, e, m = 'a') => { g.strokeStyle = cor(e); g.lineWidth = 9; g.beginPath(); g.moveTo(x, y + 26); g.lineTo(f ? x : x + 28, y - 26); g.stroke(); g.fillStyle = '#23211c'; g.font = `bold 32px ${F}`; g.textAlign = 'left'; g.fillText(`${s} ${f ? 'fechad' : 'abert'}${m}`, x + 52, y + 11); };
    li(178, 204, true); ch(230, a.cRemota, 'Remota', tr.T0); li(256, 360, tr.T0); g.beginPath(); g.moveTo(x, 306); g.lineTo(x + 46, 306); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(x + 64, 306, 17, 0, 7); g.moveTo(x + 107, 306); g.arc(x + 90, 306, 17, 0, 7); g.stroke(); g.fillText('TP', x + 124, 317);
    ch(386, a.s891, '89-1', tr.T1); li(412, 474, tr.T1); ch(500, a.d52, '52-1', tr.T2, 'o'); li(526, 590, tr.T2); g.lineWidth = 6; g.beginPath(); g.arc(x, 616, 25, 0, 7); g.moveTo(x + 25, 650); g.arc(x, 650, 25, 0, 7); g.stroke(); g.fillText('Trafo UFV', x + 52, 644);
    g.fillStyle = '#4a4d48'; for (const X0 of [38, 584, 1132]) for (let i = 0; i < 6; i++) g.fillRect(X0 + 40 + i * 70, 780, 44, 90);
    tex.needsUpdate = true;
  }
  return { tex, desenhar };
}
