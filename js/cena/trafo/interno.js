// Parte de dentro: núcleo de três colunas, enrolamentos, comutador sob carga, ligações, óleo e bolsa do conservador.
import * as THREE from 'three';
import { v3, TAU, caixa, cilindro, torno, tubo, barra, juntar, revolver } from '../geometria.js';
import { M, s, mat4, ESCALA } from './base.js';
import { vaiCons } from './corpo.js';

const Z0 = 1.20, Z1 = 2.80; // pé e topo dos enrolamentos
export const NUC = { y0: 0.62, yb: 1.12, yt: 2.88, y1: 3.36, sobe: 3.75 };

export function criarInterno(R) {
  const A = R.ancoras, mk = (id, b, p, n) => { A[id] = { b, p: v3(...p), n: n ? v3(...n).normalize() : null }; };
  const col = M.col, sobe = (e) => [0, NUC.sobe * s(0, 0.7, e), 0];
  // ---------- 21 núcleo ----------
  const nu = R.bloco('nucleo', sobe), nt = R.bloco('nucleo', (e) => [0, NUC.sobe * s(0, 0.7, e) + 1.75 * s(0.35, 1, e), 0]);
  const degraus = [[0.255, 0.10], [0.215, 0.165], [0.15, 0.22]], Lc = [];
  for (const x of col) for (const [a, b] of degraus) Lc.push(caixa(x - a, NUC.yb, -b, x + a, NUC.yt, b));
  const xe = col[0] + 0.30, xd = col[2] - 0.30, jugo = (y0, y1) => [caixa(xd, y0, -0.165, xe, y1, 0.165), caixa(xd, y0 + 0.04, -0.22, xe, y1 - 0.04, 0.22)];
  nu.add([...Lc, ...jugo(NUC.y0, NUC.yb)], 'ferro'); nt.add(jugo(NUC.yt, NUC.y1), 'ferro');
  const viga = (y, c) => [-1, 1].flatMap((q) => [caixa(xd - 0.12, y - 0.13, q * 0.235 - 0.012, xe + 0.12, y + 0.13, q * 0.235 + 0.012), caixa(xd - 0.12, y - c * 0.13 - 0.012, Math.min(q * 0.235, q * 0.36), xe + 0.12, y - c * 0.13 + 0.012, Math.max(q * 0.235, q * 0.36))]);
  nu.add([...viga(0.86, -1), ...[-1.9, -0.5, 0.9].flatMap((x) => [caixa(x - 0.12, 0.502, -0.36, x + 0.12, 0.62, 0.36)])], 'viga', { fora: true }); nt.add(viga(3.13, 1), 'viga', { fora: true });
  nt.add([-2.2, -1.3, 0.3, 1.2].flatMap((x) => [cilindro(0.02, 0.56, x, 3.13, 0, 'z', 8), cilindro(0.035, 0.52, x, 3.13, 0, 'z', 6)]), 'usinado', { fora: true });
  mk('nucleo', nt, [0.3, 3.13, 0.25]);

  // ---------- 22, 23, 24 enrolamentos ----------
  // coluna 3 (-X): inteira. Coluna 2: cortada em degraus. Coluna 1: cortada para mostrar as seções. O corte olha para +Z.
  const f = Math.PI / 2, ab = [[0.95, 0.80, 0.62], [1.25, 0.95, 0.66], [0, 0, 0]]; // meia abertura de AT, BT, terciário
  const anel = (r0, r1, y0, y1, ab2, seg, disco) => {
    const P = []; if (!disco) P.push([r0, y0], [r1, y0], [r1, y1], [r0, y1]);
    else { const n = disco, p = (y1 - y0) / n; P.push([r0, y0]); for (let i = 0; i < n; i++) { const a = y0 + i * p; P.push([r1, a + p * 0.02], [r1, a + p * 0.80], [r1 - 0.028, a + p * 0.84], [r1 - 0.028, a + p * 0.98]); } P.push([r1 - 0.028, y1], [r0, y1]); }
    const g = ab2 ? revolver(P, { seg, de: f + ab2, ate: f + TAU - ab2 }) : revolver(P, { seg });
    const u = g.attributes.uv, q = g.attributes.position, ns = g.groups[0].count, id = g.index.array; for (let i = 0; i < ns; i++) u.setXY(id[i], u.getX(id[i]), q.getY(id[i])); return g;
  };
  const ergue = (c, e) => [0, NUC.sobe * s(0, 0.7, e) + (c ? 1.70 * s(0.35, 1, e) : 0), 0]; // cada coluna ergue uma camada diferente
  const R0 = { terc: [0.292, 0.345], bt: [0.385, 0.475], at: [0.545, 0.69] };
  const papel = [];
  col.forEach((x, i) => {
    const at = R.bloco('enrolamento-at', (e) => ergue(i === 2, e)), bt = R.bloco('enrolamento-bt', (e) => ergue(i === 1, e)), te = R.bloco('enrolamento-terciario', (e) => ergue(i === 0, e)), m = [mat4(x, 0, 0)];
    at.inst(anel(...R0.at, Z0, Z1, ab[i][0], 52, 22), ['at', 'corteCobre'], m); bt.inst(anel(...R0.bt, Z0, Z1, ab[i][1], 44), ['bt', 'corteCobre'], m); te.inst(anel(...R0.terc, Z0, Z1, ab[i][2], 36), ['terc', 'corteCobre'], m);
    at.inst(anel(0.505, 0.520, Z0 - 0.03, Z1 + 0.03, ab[i][0] && ab[i][0] - 0.10, 40), ['manta', 'manta'], m, { fora: true }); bt.inst(anel(0.360, 0.370, Z0 - 0.03, Z1 + 0.03, ab[i][1] && ab[i][1] - 0.08, 36), ['manta', 'manta'], m, { fora: true });
    for (const y of [Z0 - 0.055, Z1 + 0.03]) papel.push(torno([[0.285, y], [0.70, y], [0.70, y + 0.025], [0.285, y + 0.025]], 36).translate(x, 0, 0));
    if (i === 0) { mk('enrolamento-terciario', te, [x + 0.30, 2.35, 0.14]); }
    if (i === 1) { mk('enrolamento-bt', bt, [x + 0.42, 2.0, 0.20]); }
    if (i === 2) { mk('enrolamento-at', at, [x + 0.1, 1.9, 0.69]); }
  });
  nu.add(papel, 'presspahn', { fora: true });
  // ligações: AT até as buchas, BT até as buchas, pontos do comutador
  const la = R.bloco('enrolamento-at', sobe), lb = R.bloco('enrolamento-bt', sobe);
  R.lat = col.map((x) => [v3(x - 0.30, 2.74, 0.62), v3(x - 0.28, 2.90, 0.72), v3(x - 0.14, 3.02, 0.79), v3(x, 3.10, M.AT.z), v3(x, 3.22, M.AT.z)]);
  la.add(R.lat.map((P) => tubo(P, 0.034, 20, 10)), 'manta', { zona: 'longe' });
  R.lbt = col.map((x, i) => { const q = M.BT.x[i]; return [v3(x, 2.76, -0.43), v3(x, 2.92, -0.50), v3(x + (q - x) * 0.25, 3.06, -0.66), v3(x + (q - x) * 0.7, 3.14, -0.78), v3(q, 3.18, M.BT.z), v3(q, 3.34, M.BT.z)]; });
  lb.add(R.lbt.map((P) => tubo(P, 0.030, 26, 10)), 'cobre', { zona: 'longe' });
  const der = []; const cx = M.cdc.x, cz = M.cdc.z; // cabos de derivação da coluna 1 para o seletor
  for (let i = 0; i < 6; i++) { const y = 1.42 + i * 0.15; der.push(tubo([v3(col[0] + 0.66, y, 0.18), v3(col[0] + 0.86, y + 0.01, 0.24), v3(cx - 0.42, y - 0.02, cz - 0.06), v3(cx - 0.25, y - 0.02, cz)], 0.013, 14, 6)); }
  la.add(der, 'manta', { zona: 'longe' });

  // ---------- 25 comutador sob carga ----------
  const vaiC = (e) => [1.05 * s(0.3, 1, e), 3.75 * s(0, 0.75, e), 0.2 * s(0.3, 1, e)], c = R.bloco('comutador', vaiC), em = [mat4(cx, 0, cz)];
  const cab = R.bloco('comutador', vaiC); cab.rev([[0, M.tampa + 0.17], [0.24, M.tampa + 0.17], [0.29, M.tampa + 0.12], [0.29, M.tampa + 0.055], [0.37, M.tampa + 0.053], [0.37, M.tampa + 0.002], [0.27, M.tampa + 0.002], [0.27, M.tampa + 0.10], [0, M.tampa + 0.13]], 'fundido', 'corteMetal', { em, seg: 40, sempre: true });
  c.rev([[0.235, 2.30], [0.262, 2.30], [0.262, M.tampa + 0.002], [0.235, M.tampa + 0.002]], 'fibra', 'fibra', { em, seg: 40 }); // câmara de óleo própria
  c.add([cilindro(0.262, 0.05, cx, 2.275, cz, 'y', 30), cilindro(0.10, 0.12, cx, 2.19, cz, 'y', 18)], 'usinado');
  const dv = [cilindro(0.045, 1.4, cx, 3.05, cz, 'y', 12)], ct = [], fb = []; // chave comutadora com resistores
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.3; ct.push(caixa(0.10, 2.62, -0.05, 0.17, 3.02, 0.05).rotateY(a).translate(cx, 0, cz)); for (let k = 0; k < 4; k++) { ct.push(caixa(0.165, 2.66 + k * 0.09, -0.035, 0.20, 2.71 + k * 0.09, 0.035).rotateY(a).translate(cx, 0, cz)); } for (let k = 0; k < 5; k++) dv.push(new THREE.TorusGeometry(0.035, 0.009, 5, 12).rotateX(Math.PI / 2).translate(0.13, 3.14 + k * 0.05, 0).rotateY(a).translate(cx, 0, cz)); }
  fb.push(cilindro(0.2, 0.025, cx, 2.52, cz, 'y', 24), cilindro(0.2, 0.025, cx, 3.09, cz, 'y', 24), cilindro(0.2, 0.025, cx, 3.45, cz, 'y', 24));
  c.add(dv, 'usinado'); c.add(ct, 'cobre'); c.add(fb, 'fibra');
  // seletor: gaiola com 10 contatos (1 a 9 e K) por fase e braço que acompanha o tap
  const NC = 10, rg = 0.235, nivel = [2.0, 1.72, 1.44], gaiola = [], cont = [];
  for (let i = 0; i < NC; i++) { const a = i / NC * TAU; gaiola.push(caixa(rg - 0.012, 1.25, -0.022, rg + 0.012, 2.16, 0.022).rotateY(-a).translate(cx, 0, cz)); for (const y of nivel) cont.push(cilindro(0.017, 0.10, rg + 0.005, y, 0, 'x', 10).rotateY(-a).translate(cx, 0, cz)); }
  gaiola.push(torno([[0.07, 2.13], [0.26, 2.13], [0.26, 2.17], [0.07, 2.17], [0.07, 2.13]], 30).translate(cx, 0, cz), torno([[0.04, 1.23], [0.26, 1.23], [0.26, 1.27], [0.04, 1.27], [0.04, 1.23]], 30).translate(cx, 0, cz));
  c.add(gaiola, 'fibra'); c.add(cont, 'cobre');
  const br = new THREE.Group(); br.position.set(cx, 0, cz); c.fixo.add(br); R.seletor = br;
  c.add(cilindro(0.032, 0.94, 0, 1.72, 0, 'y', 12), 'usinado', { pai: br });
  c.add(nivel.flatMap((y) => [caixa(0, y - 0.014, -0.02, 0.17, y + 0.014, 0.02), caixa(0.15, y - 0.035, -0.032, 0.195, y + 0.035, 0.032), cilindro(0.06, 0.04, 0, y, 0, 'y', 16)]), avLatao(), { pai: br });
  const rv = new THREE.Group(); rv.position.set(cx, 1.12, cz); c.fixo.add(rv); R.reversora = rv; // chave reversora (+/-)
  c.add([cilindro(0.03, 0.12, 0, 0.05, 0, 'y', 10), caixa(0, -0.012, -0.016, 0.17, 0.012, 0.016), caixa(0.15, -0.03, -0.028, 0.19, 0.03, 0.028)], avLatao(), { pai: rv });
  c.add([cilindro(0.21, 0.025, cx, 1.065, cz, 'y', 24)], 'fibra'); c.add([-0.45, 0.45].map((a) => cilindro(0.017, 0.10, rg - 0.02, 1.12, 0, 'x', 10).rotateY(-(f + a)).translate(cx, 0, cz)), 'cobre'); c.add([-0.45, 0.45].map((a) => caixa(rg - 0.035, 1.07, -0.014, rg - 0.01, 1.14, 0.014).rotateY(-(f + a)).translate(cx, 0, cz)), 'fibra');
  mk('comutador', c, [cx + 0.03, 2.05, cz + 0.24]);
  R.angTap = (t) => { const i = t <= 8 ? t : t === 9 ? 10 : t + 2; return -((i - 1) / NC) * TAU; }; // 1..9, K, 1..9: a posição 9 é o contato K

  // ---------- 27 óleo do tanque ----------
  const o = R.bloco('oleo'), w = 0.036, tq = M.tq;
  const go = o.add(caixa(-tq.x + w, tq.y0 + w, -tq.z + w, tq.x - w, tq.y1 + 0.005, tq.z - w), 'oleoT', { sombra: false }); go.renderOrder = 6; go.receiveShadow = false;
  mk('oleo', o, [-2.98, 2.2, 1.25]);

  // óleo e bolsa do conservador: acompanham o nível
  const C = M.cons, ri = C.r - 0.024, li = C.l - 0.03, oc = R.bloco('oleo', vaiCons), N = 26, geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N * 2 * 2 + 4) * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((N * 2 * 2 + 4) * 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((N * 2 * 2 + 4) * 2), 2));
  { const I = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } const b0 = N * 2; for (let i = 1; i < N - 1; i++) I.push(b0, b0 + i + 1, b0 + i, b0 + N, b0 + N + i, b0 + N + i + 1); const t = N * 4; I.push(t, t + 1, t + 2, t + 2, t + 1, t + 3); geo.setIndex(I); }
  const mo = oc.add(geo, 'oleoC', { sombra: false, fora: true }); mo.frustumCulled = false; mo.renderOrder = 5; mo.receiveShadow = false; const mat = mo.material; mat.side = THREE.DoubleSide;
  const bl = R.bloco('bolsa', (e) => { const d = vaiCons(e); return [d[0], d[1] + 1.45 * s(0.3, 1, e), 0]; });
  const G = new THREE.SphereGeometry(1, 36, 22); { const p = G.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const e = Math.pow(Math.abs(z), 0.42) * Math.sign(z), k = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(e), 5))), h = Math.hypot(x, y) || 1, a = Math.atan2(y, x), rg2 = 1 + 0.02 * Math.sin(a * 11) * Math.pow(Math.abs(e), 2); p.setXYZ(i, x / h * k * rg2, y / h * k * rg2, e); } G.computeVertexNormals(); }
  const bo = bl.add(G, 'bolsa'); R.bolsa = bo; bo.position.set(C.x, C.y, 0);
  bl.add([cilindro(0.05, 0.10, C.x - 0.10, C.y + ri - 0.02, 0.35, 'y', 14)], 'fundido');
  // relé de ruptura da bolsa, sobre o conservador
  bl.add([cilindro(0.055, 0.16, C.x - 0.10, C.y + C.r + 0.20, 0.35, 'y', 16), cilindro(0.065, 0.02, C.x - 0.10, C.y + C.r + 0.285, 0.35, 'y', 16), cilindro(0.018, 0.07, C.x - 0.03, C.y + C.r + 0.20, 0.35, 'x', 8)], 'latao', { sempre: true });
  mk('bolsa', bl, [C.x + 0.28, C.y + 0.32, 0.9]);
  R.bolsaTopo = [C.x - 0.10, C.y + C.r + 0.28, 0.35];
  let ult = -1;
  R.aoAplicar.push((e) => {
    if (Math.abs(ult - e.nivel) < 1e-4) return; ult = e.nivel;
    const h = ri * (-0.80 + 1.45 * e.nivel), al = Math.acos(Math.max(-0.999, Math.min(0.999, -h / ri))), p = geo.attributes.position, n = geo.attributes.normal, X = [];
    for (let i = 0; i < N; i++) { const a = -al + 2 * al * i / (N - 1); X.push([Math.sin(a) * ri, -Math.cos(a) * ri, Math.sin(a), -Math.cos(a)]); }
    X.forEach((q, i) => { for (const [k, z] of [[0, li], [1, -li]]) { p.setXYZ(i * 2 + k, C.x + q[0], C.y + q[1], z); n.setXYZ(i * 2 + k, q[2], q[3], 0); p.setXYZ(N * 2 + k * N + i, C.x + q[0], C.y + q[1], z); n.setXYZ(N * 2 + k * N + i, 0, 0, k ? -1 : 1); } });
    [[0, li], [0, -li], [N - 1, li], [N - 1, -li]].forEach(([i, z], k) => { p.setXYZ(N * 4 + k, C.x + X[i][0], C.y + h, z); n.setXYZ(N * 4 + k, 0, 1, 0); });
    p.needsUpdate = n.needsUpdate = true; geo.computeBoundingBox(); geo.computeBoundingSphere();
    const t = ri * 0.97, yc = (h + t) / 2, ry = (t - h) / 2 - 0.004; bo.scale.set(Math.min(ri * 0.94, Math.sqrt(Math.max(0.01, ri * ri - yc * yc)) * 0.88), ry, li * 0.955); bo.position.y = C.y + yc;
  });
  R.aoAplicar.push((e) => { br.rotation.y = e.ang; rv.rotation.y = -(f + e.rev * 0.45); });
  R.est.ang = R.angTap(9); R.est.rev = 0;
}
const avLatao = () => 'latao';
