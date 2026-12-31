// Parte de fora: base, tanque, tampa, radiadores, ventiladores, conservador, relé de gás, válvulas e aterramento.
import * as THREE from 'three';
import { v3, TAU, caixa, caixaMacia, cilindro, torno, tubo, barra, juntar, revolver } from '../geometria.js';
import { M, s, mat4, sext, roda } from './base.js';
import { avulso } from './materiais.js';

const tq = M.tq;
export const sobeTampa = (t) => [0, 5.9 * s(0, 0.75, t), 0];
export const vaiCons = (t) => [2.4 * s(0.1, 0.9, t), 1.5 * s(0, 0.7, t), 0];
const flange = (r, h, n, rp, seg = 24) => { const L = [cilindro(r, h, 0, h / 2, 0, 'y', seg)]; for (const [x, y, z] of roda(n, rp, h, 0.2)) L.push(sext(0.016, 0.016).translate(x, y, z)); return juntar(L); };
const perfilIso = (y0, y1, rc, rg, rp, n) => { const P = [[rc, y0]], p = (y1 - y0) / n; for (let i = 0; i < n; i++) { const y = y0 + p * i, R = i % 2 ? rp : rg; P.push([rc, y + p * 0.12], [R, y + p * 0.30], [R - 0.004, y + p * 0.42], [rc, y + p * 0.86]); } P.push([rc, y1]); return P; };
export { flange, perfilIso };

export function criarCorpo(R) {
  const A = R.ancoras, mk = (id, b, p, n) => { A[id] = { b, p: v3(...p), n: n ? v3(...n).normalize() : null }; };

  // ---------- 20 base ----------
  const base = R.bloco('base');
  base.add(caixaMacia(7.9, 0.35, 3.5, 0.05, 0.02, 'y').translate(0.05, 0.176, 0), 'concretoB');
  mk('base', base, [-1.2, 0.2, 1.76], [0, 0.3, 1]);

  // ---------- 1 tanque ----------
  const t = R.bloco('tanque', null, v3(0, 0, 1.6)); const W = 0.03, H = tq.y1 - tq.y0;
  const rib = (x, z, nx, nz, y0 = tq.y0 + 0.03, y1 = tq.y1 - 0.02, pr = 0.11) => nx ? caixa(Math.min(x, x + nx * pr), y0, z - 0.014, Math.max(x, x + nx * pr), y1, z + 0.014) : caixa(x - 0.014, y0, Math.min(z, z + nz * pr), x + 0.014, y1, Math.max(z, z + nz * pr));
  const L = [caixa(-tq.x, tq.y0, -tq.z, tq.x, tq.y0 + W, tq.z), caixa(-tq.x, tq.y0, -tq.z, tq.x, tq.y1, -tq.z + W), caixa(-tq.x, tq.y0 + W, -tq.z + W, -tq.x + W, tq.y1, tq.z), caixa(tq.x - W, tq.y0 + W, -tq.z + W, tq.x, tq.y1, tq.z)];
  for (const z of [-1.27, -0.42, 0.22, 0.86, 1.27]) L.push(rib(-tq.x, z, -1, 0));
  for (const z of [-1.27, 1.27]) L.push(rib(tq.x, z, 1, 0));
  for (const z of [0.12, 0.68]) L.push(rib(tq.x, z, 1, 0));
  for (let i = 0; i <= 10; i++) L.push(rib(M.rad.x0 - M.rad.p / 2 + i * M.rad.p + (i === 0 ? -0.05 : 0), -tq.z, 0, -1));
  // aba (flange) do tanque, com a frente removível
  const a = tq.x + M.tampa * 0 + 0.12, b = tq.z + 0.12;
  L.push(caixa(-a, tq.y1 - 0.045, -b, a, tq.y1, -tq.z + W), caixa(-a, tq.y1 - 0.045, -tq.z + W, -tq.x + W, tq.y1, b), caixa(tq.x - W, tq.y1 - 0.045, -tq.z + W, a, tq.y1, b));
  // sapatas de apoio e reforços do fundo
  for (const x of [-3.0, -1.0, 1.0, 3.0]) L.push(caixa(x - 0.16, 0.352, -tq.z - 0.10, x + 0.16, tq.y0, tq.z + 0.10));
  for (const x of [-1, 1]) for (const z of [-1, 1]) L.push(caixa(x * 3.55 - 0.18, 0.80, z * 1.12 - 0.12, x * 3.55 + 0.12, 0.84, z * 1.12 + 0.12), caixa(x * 3.47 - 0.07, 0.56, z * 1.12 - 0.015, x * 3.47 + 0.07, 0.80, z * 1.12 + 0.015));
  // olhais de içamento do tanque
  for (const x of [-2.95, 2.75]) for (const z of [-1]) L.push(caixa(x - 0.02, 3.2, z * 1.3 - 0.16, x + 0.02, 3.5, z * 1.3));
  t.add(L, 'tinta');
  const F = [caixa(-tq.x + W, tq.y0 + W, tq.z - W, tq.x - W, tq.y1, tq.z), caixa(-tq.x + W, tq.y1 - 0.045, tq.z, tq.x - W, tq.y1, b)];
  for (let i = 0; i <= 10; i++) F.push(rib(M.rad.x0 - M.rad.p / 2 + i * M.rad.p + (i === 0 ? -0.05 : 0), tq.z, 0, 1));
  F.push(caixa(2.73, 3.2, 1.3, 2.77, 3.5, 1.46), caixa(-2.97, 3.2, 1.3, -2.93, 3.5, 1.46));
  t.add(F, 'tinta', { zona: 'quarto' });
  // borda do corte, pintada como nas vistas em corte
  const fc = t.add([caixa(-tq.x + 0.001, tq.y0 + W, tq.z - 0.0005, -tq.x + W, tq.y1 - 0.046, tq.z + 0.002), caixa(tq.x - W, tq.y0 + W, tq.z - 0.0005, tq.x - 0.001, tq.y1 - 0.046, tq.z + 0.002), caixa(-tq.x, tq.y0, tq.z - 0.0005, tq.x, tq.y0 + W, tq.z + 0.002)], 'corteTinta'); fc.userData.fora = true;
  mk('tanque', t, [2.85, 2.6, 1.31], [0, 0, 1]); A.tanque.alt = v3(-3.42, 2.3, 0.5);

  // tampa parafusada (faz parte do tanque)
  const tp = R.bloco('tanque', sobeTampa);
  const TL = [caixa(-a, tq.y1 + 0.012, -b, a, M.tampa, b)];
  for (const [x, z] of [[-1.3, 0.05], [0.3, 0.05]]) TL.push(flange(0.24, 0.045, 14, 0.21, 28).translate(x, M.tampa, z));
  for (const x of [-2.66, 3.2]) for (const z of [-1.18, 1.18]) TL.push(caixa(x - 0.02, M.tampa, z - 0.09, x + 0.02, M.tampa + 0.2, z + 0.09));
  tp.add(TL, 'tinta');
  tp.add(caixa(-a + 0.02, tq.y1, -b + 0.02, a - 0.02, tq.y1 + 0.012, b - 0.02), 'preto', { fora: true });
  const pf = []; const nx = 24, nz = 9;
  for (let i = 0; i <= nx; i++) for (const z of [-1, 1]) pf.push(mat4(-a + 0.06 + (2 * a - 0.12) * i / nx, M.tampa, z * (b - 0.055)));
  for (let i = 1; i < nz; i++) for (const x of [-1, 1]) pf.push(mat4(x * (a - 0.055), M.tampa, -b + 0.055 + (2 * b - 0.11) * i / nz));
  tp.inst(sext(0.024, 0.022), 'parafuso', pf, { fora: true, sombra: false });
  tp.inst(sext(0.024, 0.022).rotateX(Math.PI), 'parafuso', pf.map((q) => q.clone().setPosition(q.elements[12], tq.y1 - 0.045, q.elements[14])), { fora: true, sombra: false });

  // ---------- 7 radiadores ----------
  const r = M.rad, YH = r.y1 - 0.22, YB = r.y0 + 0.16;
  const aleta = (e, det) => { // painel de chapa: extrusão vertical da seção (x, z)
    const w = 0.26, S2 = new THREE.Shape(); S2.moveTo(-w, 0); S2.lineTo(-w + 0.03, -e); 
    if (det) for (let i = 0; i < 7; i++) { const x = -w + 0.05 + i * 0.066; S2.lineTo(x, -e * 0.55); S2.lineTo(x + 0.012, -e * 1.25); S2.lineTo(x + 0.040, -e * 1.25); S2.lineTo(x + 0.052, -e * 0.55); }
    S2.lineTo(w - 0.03, -e); S2.lineTo(w, 0); S2.lineTo(w - 0.03, e); S2.lineTo(-w + 0.03, e); S2.closePath();
    const g = new THREE.ExtrudeGeometry(S2, { depth: r.y1 - r.y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, r.y0, 0); g.clearGroups(); return g;
  };
  // vão entre aletas escurecido: só as beiradas recebem luz cheia
  const sombreia = (g) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(Math.abs(p.getX(i)) > 0.25 ? 1 : 0.16, i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const NA = 28, DP = (r.z1 - r.z0) / NA;
  const cano = juntar([ // um radiador: coletores, válvulas borboleta e bujão, apontando para +Z
    ...[YH, YB].flatMap((y) => [cilindro(0.052, r.z1 - tq.z - 0.02, 0, y, (r.z1 + tq.z) / 2 - 0.01, 'z', 14), cilindro(0.115, 0.022, 0, y, tq.z + 0.17, 'z', 18), cilindro(0.115, 0.022, 0, y, tq.z + 0.245, 'z', 18), cilindro(0.095, 0.055, 0, y, tq.z + 0.207, 'z', 14), cilindro(0.045, 0.03, 0, y, r.z1 + 0.012, 'z', 12)]),
    cilindro(0.012, 0.14, 0, YH + 0.14, tq.z + 0.207, 'y', 6), caixa(-0.012, YH + 0.20, tq.z + 0.195, 0.10, YH + 0.215, tq.z + 0.219), cilindro(0.012, 0.14, 0, YB - 0.14, tq.z + 0.207, 'y', 6), caixa(-0.012, YB - 0.215, tq.z + 0.195, 0.10, YB - 0.20, tq.z + 0.219),
    cilindro(0.028, 0.10, 0, YB - 0.05 - 0.13, r.z1 - 0.06, 'y', 8), cilindro(0.020, 0.10, 0, YH + 0.13 + 0.05, r.z1 - 0.06, 'y', 8)]);
  const dRad = (k) => (e) => [0, 0, k * 2.0 * s(0.1, 0.85, e)], dVen = (k) => (e) => [0, -0.45 * s(0.3, 1, e), k * 3.4 * s(0.1, 1, e)];
  const vRad = v3(0, 0, 2.4), xs = Array.from({ length: r.n }, (_, i) => r.x0 + i * r.p);
  for (const k of [1, -1]) {
    const zona = k > 0 ? 'quarto' : 'fixo', B = R.bloco('radiadores', dRad(k), vRad), fin = [], det = [];
    for (const x of xs) for (let i = 0; i <= NA; i++) (i === 0 || i === NA ? det : fin).push(mat4(x, 0, k * (r.z0 + i * DP), 0, i === NA ? (k > 0 ? Math.PI : 0) : (k > 0 ? 0 : Math.PI)));
    B.inst(sombreia(aleta(0.0085, false)), 'aleta', fin, { zona }); B.inst(aleta(0.0085, true), 'radiador', det, { zona, fora: false });
    B.inst(cano, 'radiador', xs.map((x) => mat4(x, 0, 0, 0, k > 0 ? 0 : Math.PI)), { zona });
    // travessas: diagonais nas pontas da bateria e barras ao longo do topo e do pé
    const T = [], x0 = r.x0 - 0.272, x1 = r.x0 + (r.n - 1) * r.p + 0.272, za = k * (r.z0 - 0.01), zb = k * (r.z1 + 0.01), hy = (r.y1 - r.y0 - 0.12) / 3;
    for (const x of [x0, x1]) {
      for (let i = 0; i <= 3; i++) T.push(barra(v3(x, r.y0 + 0.06 + i * hy, za), v3(x, r.y0 + 0.06 + i * hy, zb), 0.013, 4));
      for (let i = 0; i < 3; i++) { const inv = i % 2; T.push(barra(v3(x, r.y0 + 0.06 + i * hy, inv ? za : zb), v3(x, r.y0 + 0.06 + (i + 1) * hy, inv ? zb : za), 0.013, 4)); }
      for (const z of [za, zb]) T.push(barra(v3(x, r.y0 + 0.02, z), v3(x, r.y1 - 0.02, z), 0.013, 4));
    }
    for (const z of [r.z0 + 0.2, r.z1 - 0.2]) { T.push(caixa(x0, r.y1 + 0.001, k * z - 0.02, x1, r.y1 + 0.022, k * z + 0.02)); T.push(caixa(x0, r.y0 - 0.032, k * z - 0.03, x1, r.y0 - 0.001, k * z + 0.03)); }
    B.add(T, 'radiador', { zona });
    if (k > 0) mk('radiadores', B, [r.x0 + 5 * r.p, 2.9, r.z1 + 0.02], [0, 0.1, 1]);
  }

  // ---------- 8 ventiladores ----------
  const RV = 0.29, aneis = [];
  for (const y of [0, 0.15]) for (const [k, q] of [[1, 0.011], [0.74, 0.006], [0.5, 0.006], [0.26, 0.006]]) if (k === 1 || y === 0) aneis.push(new THREE.TorusGeometry(RV * k, q, 4, k === 1 ? 26 : 18).rotateX(Math.PI / 2).translate(0, y, 0));
  for (let i = 0; i < 8; i++) { const an = i / 8 * TAU, c = Math.cos(an), d = Math.sin(an); aneis.push(barra(v3(c * 0.05, 0, d * 0.05), v3(c * RV, 0, d * RV), 0.005, 4)); if (i % 2) aneis.push(barra(v3(c * RV, 0, d * RV), v3(c * RV, 0.15, d * RV), 0.007, 4)); }
  aneis.push(cilindro(0.075, 0.15, 0, -0.075, 0, 'y', 14), cilindro(0.085, 0.03, 0, -0.015, 0, 'y', 14), cilindro(0.05, 0.03, 0, -0.165, 0, 'y', 10));
  const guarda = juntar(aneis);
  const P = [cilindro(0.055, 0.07, 0, 0.075, 0, 'y', 12)];
  for (let i = 0; i < 3; i++) { const S2 = new THREE.Shape(); S2.moveTo(0.03, -0.045); S2.quadraticCurveTo(0.16, -0.14, 0.265, -0.10); S2.quadraticCurveTo(0.285, 0.02, 0.25, 0.10); S2.quadraticCurveTo(0.14, 0.08, 0.03, 0.045); S2.closePath(); const g = new THREE.ShapeGeometry(S2, 5); g.rotateX(-Math.PI / 2 + 0.36); g.translate(0, 0.075, 0); g.rotateY(i / 3 * TAU); P.push(g); }
  const helice = juntar(P);
  const YV = r.y0 - 0.30, vents = [];
  const pend = juntar([-1, 1].flatMap((q) => [barra(v3(q * 0.2, 0.15, 0.21), v3(q * 0.2, 0.268, 0.21), 0.012, 4), barra(v3(q * 0.2, 0.15, -0.21), v3(q * 0.2, 0.268, -0.21), 0.012, 4)]).concat([caixa(-0.215, 0.143, -0.23, -0.185, 0.157, 0.23), caixa(0.185, 0.143, -0.23, 0.215, 0.157, 0.23)]));
  R.ventiladores = [];
  for (const k of [1, -1]) {
    const zona = k > 0 ? 'quarto' : 'fixo', B = R.bloco('ventiladores', dVen(k), vRad), pos = xs.map((x, i) => ({ x, z: k * (i % 2 ? r.z1 - 0.24 : r.z0 + 0.30), g: (i % 2 === 0) === (k > 0) ? 1 : 2, i }));
    B.inst(guarda, 'grade', pos.map((q) => mat4(q.x, YV, q.z)), { zona }); 
    B.inst(pend, 'grade', pos.map((q) => mat4(q.x, YV, q.z)), { zona, sombra: false });
    // trilhos que seguram os ventiladores, presos sob os radiadores
    const T = []; for (const z of [r.z0 + 0.30, r.z1 - 0.24]) for (const d of [-0.21, 0.21]) T.push(caixa(xs[0] - 0.27, r.y0 - 0.052, k * z + d - 0.018, xs[8] + 0.27, r.y0 - 0.032, k * z + d + 0.018)); for (const x of [xs[0] - 0.25, xs[4] - 0.28, xs[8] + 0.25]) T.push(caixa(x - 0.018, r.y0 - 0.052, k > 0 ? r.z0 + 0.09 : -r.z1 + 0.03, x + 0.018, r.y0 - 0.032, k > 0 ? r.z1 - 0.03 : -r.z0 - 0.09));
    B.add(T, 'grade', { zona });
    const cor = pos.map((q) => q.g);
    const pas = B.inst(helice, 'pa', pos.map((q) => mat4(q.x, YV, q.z)), { zona, sombra: false }); pas.frustumCulled = false;
    // cinta colorida do grupo no motor: 1 azul, 2 laranja
    for (const g of [1, 2]) B.inst(cilindro(0.078, 0.035, 0, -0.10, 0, 'y', 14), avulso('cinta' + g + k, new THREE.MeshStandardMaterial({ color: g === 1 ? 0x1c6fd0 : 0xe07b12, roughness: 0.5 })), pos.filter((q) => q.g === g).map((q) => mat4(q.x, YV, q.z)), { zona, sombra: false, fora: true });
    R.ventiladores.push({ pos, pas, cor, k, b: B, y: YV });
    if (k > 0) mk('ventiladores', B, [xs[7], YV + 0.05, r.z1 - 0.24 + 0.2], [0, 0, 1]);
  }

  // ---------- 6 conservador ----------
  const C = M.cons, cs = R.bloco('conservador', vaiCons, v3(0.9, 0.9, 0)); const giro = mat4(C.x, C.y, 0, -Math.PI / 2), F1 = C.l;
  cs.rev([[0, F1], [C.r + 0.05, F1], [C.r + 0.05, F1 - 0.02], [C.r + 0.05, F1 - 0.05], [C.r, F1 - 0.05], [C.r, -F1 + 0.05], [C.r + 0.05, -F1 + 0.05], [C.r + 0.05, -F1], [0, -F1], [0, -F1 + 0.022], [C.r - 0.02, -F1 + 0.022], [C.r - 0.02, F1 - 0.022], [0, F1 - 0.022]], 'tintaClara', 'corteTinta', { em: [giro], seg: 64 });
  // boca de visita com alças (tampa do lado da BT) e parafusos das tampas
  cs.rev([[0, F1], [0.27, F1], [0.27, F1 + 0.03], [0, F1 + 0.03]], 'tintaClara', 'corteTinta', { em: [giro], seg: 40 });
  const ps = { fixo: [], quarto: [] }, eq = (x, y) => (x > 0.001 && y > 0.001 ? 'quarto' : 'fixo');
  for (const q of [-1, 1]) for (const [x, , y] of roda(32, C.r + 0.022, 0, 0.05)) ps[eq(x, y)].push(mat4(C.x + x, C.y + y, q * F1, q * Math.PI / 2)); for (const [x, , y] of roda(16, 0.235, 0, 0.1)) ps[eq(x, y)].push(mat4(C.x + x, C.y + y, -F1 - 0.03, -Math.PI / 2));
  for (const z of ['fixo', 'quarto']) cs.inst(sext(0.017, 0.016), 'parafuso', ps[z], { zona: z, sombra: false, fora: true });
  const D = [];
  for (const x of [-0.31, 0.31]) D.push(tubo([v3(C.x + x * 0.8, C.y - 0.09, -F1 - 0.02), v3(C.x + x * 0.95, C.y - 0.08, -F1 - 0.09), v3(C.x + x * 0.95, C.y + 0.08, -F1 - 0.09), v3(C.x + x * 0.8, C.y + 0.09, -F1 - 0.02)], 0.012, 12, 6));
  cs.add(D[0], 'tintaClara');
  for (const z of [-1.0, 1.0]) { const g = [caixa(C.x - 0.06, C.y + C.r - 0.03, z - 0.015, C.x + 0.0, C.y + C.r + 0.11, z + 0.015)]; cs.add(g, 'tintaClara'); }
  // suportes inclinados largos
  const Sp = new THREE.Shape(); Sp.moveTo(tq.x + 0.005, 2.55); Sp.lineTo(tq.x + 0.005, 3.42); Sp.lineTo(3.80, 3.86); Sp.lineTo(3.80, C.y - 0.36);
  for (let i = 0; i <= 8; i++) { const an = Math.PI + 0.66 + (Math.PI - 1.32) * i / 8; Sp.lineTo(C.x + Math.cos(an) * (C.r + 0.004), C.y + Math.sin(an) * (C.r + 0.004)); }
  Sp.lineTo(4.76, C.y - 0.36); Sp.lineTo(4.76, 4.05); Sp.closePath();
  const G = [];
  for (const z of [-0.98, 0.98]) {
    const g = new THREE.ExtrudeGeometry(Sp, { depth: 0.022, bevelEnabled: false }); g.translate(0, 0, z - 0.011); g.clearGroups(); G.push(g);
    const aba = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), h = caixa(0, -0.011, -0.08, d, 0.011, 0.08); h.rotateZ(Math.atan2(q[1] - p[1], q[0] - p[0])); return h.translate(p[0], p[1], z); };
    G.push(aba([tq.x + 0.03, 2.55], [4.76, 4.05]), aba([4.76, 4.05], [4.76, C.y - 0.36]), aba([tq.x + 0.03, 3.435], [3.80, 3.86]), aba([3.80, 3.86], [3.80, C.y - 0.36]), caixa(tq.x, 2.5, z - 0.12, tq.x + 0.03, 3.5, z + 0.12));
  }
  G.push(caixa(4.72, 4.07, -0.98, 4.755, 4.32, 0.98)); // travessa entre os suportes
  cs.add(G, 'tinta');
  // respiro da bolsa no topo do conservador
  cs.add([cilindro(0.09, 0.12, C.x - 0.10, C.y + C.r + 0.03, 0.35, 'y', 16), cilindro(0.13, 0.025, C.x - 0.10, C.y + C.r + 0.10, 0.35, 'y', 18)], 'tintaClara');
  mk('conservador', cs, [C.x - 0.1, C.y - 0.28, C.l + 0.01], [0.4, 0, 1]);

  // ---------- 9 relé de gás ----------
  const rg = R.bloco('rele-gas', (e) => [1.0 * s(0.1, 0.9, e), 1.5 * s(0, 0.7, e), 0]); const YR = 4.24, zr = -0.40;
  const cn = (x) => [cilindro(0.10, 0.02, x, YR, zr, 'x', 18), cilindro(0.10, 0.02, x + 0.075, YR, zr, 'x', 18), cilindro(0.08, 0.06, x + 0.037, YR, zr, 'x', 14), cilindro(0.01, 0.12, x + 0.037, YR + 0.13, zr, 'y', 6), caixa(x + 0.027, YR + 0.185, zr - 0.012, x + 0.14, YR + 0.20, zr + 0.012)];
  rg.add([tubo([v3(2.36, M.tampa, zr), v3(2.36, 4.08, zr), v3(2.375, 4.18, zr), v3(2.44, YR, zr), v3(2.6, YR, zr), v3(2.9, YR, zr)], 0.048, 26, 12, 0.3), flange(0.11, 0.03, 8, 0.085, 18).translate(2.36, M.tampa, zr),
    tubo([v3(3.5, YR, zr), v3(4.05, YR + 0.01, zr), v3(4.2, YR + 0.03, zr), v3(C.x, YR + 0.12, zr), v3(C.x, 4.47, zr)], 0.048, 26, 12, 0.3), ...cn(2.66), ...cn(3.36)], 'tintaClara');
  rg.add([caixaMacia(0.26, 0.20, 0.20, 0.03, 0.012, 'y').translate(3.05, YR, zr), cilindro(0.085, 0.34, 3.05, YR, zr, 'x', 18), cilindro(0.115, 0.018, 2.875, YR, zr, 'x', 18), cilindro(0.115, 0.018, 3.225, YR, zr, 'x', 18), cilindro(0.048, 0.64, 3.05, YR, zr, 'x', 12), cilindro(0.105, 0.05, 3.05, YR + 0.12, zr, 'y', 20), cilindro(0.055, 0.05, 3.0, YR + 0.165, zr, 'y', 14)], 'fundido');
  rg.add([cilindro(0.012, 0.09, 3.11, YR + 0.18, zr + 0.03, 'y', 8), cilindro(0.02, 0.02, 3.11, YR + 0.225, zr + 0.03, 'y', 8), cilindro(0.014, 0.08, 3.05, YR - 0.13, zr, 'y', 8), cilindro(0.058, 0.014, 3.05, YR, zr + 0.103, 'z', 22), cilindro(0.058, 0.014, 3.05, YR, zr - 0.103, 'z', 22)], 'latao');
  for (const q of [1, -1]) rg.add(cilindro(0.045, 0.006, 3.05, YR, zr + q * 0.112, 'z', 22), 'vidroOleo');
  rg.add(tubo([v3(2.96, YR + 0.18, zr - 0.02), v3(2.9, YR + 0.2, zr - 0.10), v3(2.9, 4.0, zr - 0.25), v3(2.95, 3.87, zr - 0.4), v3(3.45, 3.87, zr - 0.62), v3(3.56, 3.8, zr - 0.70), v3(3.56, 3.0, zr - 0.72), v3(3.6, 2.58, zr - 0.6)], 0.012, 40, 6), 'preto', { zona: 'longe' });
  mk('rele-gas', rg, [3.05, YR + 0.1, zr + 0.1]);

  // ---------- 10 válvula de alívio ----------
  const va = R.bloco('valvula-alivio', (e) => [-0.9 * s(0.1, 0.9, e), 5.9 * s(0, 0.75, e), 0]); const vx = -2.98, vz = 1.02;
  va.add([flange(0.15, 0.03, 8, 0.125, 22).translate(vx, M.tampa, vz), cilindro(0.115, 0.15, vx, M.tampa + 0.10, vz, 'y', 24), cilindro(0.135, 0.025, vx, M.tampa + 0.185, vz, 'y', 24), cilindro(0.045, 0.07, vx, M.tampa + 0.23, vz, 'y', 14)], 'fundido');
  va.add([cilindro(0.016, 0.07, vx, M.tampa + 0.29, vz, 'y', 10), cilindro(0.05, 0.012, vx, M.tampa + 0.27, vz, 'y', 14)], 'amarelo');
  const xt = -3.67; // tubo de descarga, acompanha a parede até perto do chão
  const dc = R.bloco('valvula-alivio', (e) => [-0.9 * s(0.1, 0.9, e), 0, 0]);
  va.add(tubo([v3(vx - 0.08, M.tampa + 0.11, vz), v3(vx - 0.3, M.tampa + 0.11, vz), v3(xt + 0.12, M.tampa + 0.11, vz), v3(xt + 0.02, M.tampa + 0.07, vz), v3(xt, M.tampa - 0.03, vz)], 0.066, 24, 14, 0.4), 'pvc');
  dc.add([cilindro(0.066, 3.23, xt, 2.165, vz, 'y', 16), cilindro(0.078, 0.12, xt, 3.72, vz, 'y', 16), cilindro(0.078, 0.10, xt, 0.60, vz, 'y', 16)], 'pvc', { fora: true });
  dc.add([1.3, 3.15].flatMap((y) => [cilindro(0.073, 0.035, xt, y, vz, 'y', 16), caixa(xt, y - 0.015, vz - 0.03, -3.4, y + 0.015, vz + 0.03)]), 'tinta', { fora: true });
  mk('valvula-alivio', va, [vx, M.tampa + 0.2, vz + 0.1]);

  // ---------- 19 válvula de amostra e dreno ----------
  const vm = R.bloco('valvula-amostra', (e) => [-0.8 * s(0.1, 0.9, e), 0, 0]); const ym = 0.66, zm = -0.1;
  vm.add([cilindro(0.055, 0.30, -3.54, ym, zm, 'x', 14), cilindro(0.11, 0.022, -3.42, ym, zm, 'x', 18), cilindro(0.10, 0.022, -3.55, ym, zm, 'x', 18), cilindro(0.10, 0.022, -3.70, ym, zm, 'x', 18), cilindro(0.10, 0.018, -3.722, ym, zm, 'x', 18), cilindro(0.07, 0.12, -3.625, ym, zm, 'x', 14), cilindro(0.045, 0.12, -3.625, ym + 0.09, zm, 'y', 12), cilindro(0.012, 0.12, -3.625, ym + 0.20, zm, 'y', 8), new THREE.TorusGeometry(0.075, 0.011, 6, 20).rotateX(Math.PI / 2).translate(-3.625, ym + 0.25, zm), caixa(-3.70, ym + 0.245, zm - 0.008, -3.55, ym + 0.255, zm + 0.008)], 'fundido');
  vm.add([cilindro(0.014, 0.10, -3.77, ym, zm, 'x', 8), cilindro(0.022, 0.03, -3.80, ym, zm, 'x', 6), cilindro(0.018, 0.045, -3.768, ym + 0.03, zm, 'y', 8), caixa(-3.776, ym + 0.05, zm - 0.04, -3.760, ym + 0.06, zm + 0.04)], 'latao');
  mk('valvula-amostra', vm, [-3.7, ym + 0.05, zm + 0.09], [-1, 0.2, 0]);

  // ---------- 18 aterramento ----------
  const at = R.bloco('aterramento', (e) => [-0.35 * s(0.1, 0.9, e), 0, 0]); const zc = -0.88, xc = -3.62;
  R.cabo = [v3(-3.02, 4.36, -0.70), v3(-3.12, 4.38, zc + 0.06), v3(-3.40, 4.22, zc), v3(-3.60, 3.98, zc), v3(xc, 3.6, zc), v3(xc, 3.0, zc), v3(xc, 2.1, zc), v3(xc, 1.2, zc), v3(xc, 0.8, zc), v3(xc - 0.04, 0.5, zc), v3(-3.97, 0.38, zc - 0.04), v3(-4.03, 0.2, zc - 0.05), v3(-4.05, -0.03, zc - 0.05)];
  at.add(tubo(R.cabo.slice(3), 0.015, 60, 8), 'preto', { fora: false });
  const cab2 = R.bloco('aterramento', (e) => [-0.35 * s(0.1, 0.9, e), 5.9 * s(0, 0.75, e), 0]); cab2.add(tubo(R.cabo.slice(0, 4), 0.015, 24, 8), 'preto', { zona: 'longe' });
  const iso = torno(perfilIso(0, 0.13, 0.022, 0.05, 0.05, 3), 14).rotateZ(Math.PI / 2).translate(-3.47, 0, zc), ys = [3.35, 2.5, 1.65, 0.8];
  at.inst(iso, 'porcelana', ys.map((y) => mat4(0, y, 0))); at.inst(juntar([cilindro(0.03, 0.07, -3.435, 0, zc, 'x', 10), cilindro(0.03, 0.03, -3.612, 0, zc, 'x', 10)]), 'parafuso', ys.map((y) => mat4(0, y, 0)));
  // conectores de terra do tanque: chapa, cordoalha de cobre e descida para a malha
  const pt = [];
  for (const [x, z, k] of [[2.9, 1, 1], [-2.95, -1, 1]]) { const w = z * 1.3; pt.push(tubo([v3(x, 0.60, w + z * 0.03), v3(x + 0.03, 0.56, w + z * 0.12), v3(x + 0.05, 0.42, w + z * 0.38), v3(x + 0.05, 0.33, w + z * 0.49), v3(x + 0.05, 0.1, w + z * 0.52), v3(x + 0.05, -0.03, w + z * 0.52)], 0.016, 30, 8, 0.4)); }
  at.add(pt, 'cobre', { fora: true });
  const con = []; for (const [x, z] of [[2.9, 1], [-2.95, -1]]) con.push(caixa(x - 0.07, 0.54, Math.min(z * 1.3, z * 1.325), x + 0.07, 0.68, Math.max(z * 1.3, z * 1.325)), caixa(x - 0.035, 0.575, Math.min(z * 1.325, z * 1.345), x + 0.035, 0.645, Math.max(z * 1.325, z * 1.345)), cilindro(0.016, 0.03, x, 0.61, z * 1.355, 'z', 6));
  at.add(con, 'latao', { fora: true });
  mk('aterramento', at, [xc, 1.65, zc - 0.05], [-1, 0, 0]);
}
