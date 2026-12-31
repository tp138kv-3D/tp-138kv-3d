// Buchas de AT, neutro H0, BT e terciário, com torretas, TCs de bucha, barramento revestido e suporte lateral.
import * as THREE from 'three';
import { v3, TAU, caixa, caixaMacia, cilindro, torno, tubo, barra, juntar } from '../geometria.js';
import { M, s, mat4, sext, roda } from './base.js';
import { sobeTampa, flange, perfilIso } from './corpo.js';

export function criarBuchas(R) {
  const A = R.ancoras, mk = (id, b, p, n) => { A[id] = { b, p: v3(...p), n: n ? v3(...n).normalize() : null }; };
  const sobeB = (e) => [0, 7.2 * s(0, 0.8, e), 0], sobeT = (e) => [0, 5.9 * s(0, 0.75, e), 0];
  const { AT, BT, H0, Y, col } = M;

  // ---------- 2 buchas de AT, em torretas ----------
  const b = R.bloco('bucha-at', sobeB), to = R.bloco('bucha-at', sobeT, v3(0.35, 0, 0.8)), Y0 = AT.base, Y1 = Y0 + AT.h, pos = col.map((x) => mat4(x, 0, AT.z));
  to.rev([[0.315, Y0 + 0.002], [0.42, Y0 + 0.002], [0.42, Y0 + 0.032], [0.33, Y0 + 0.034], [0.33, Y1 - 0.052], [0.42, Y1 - 0.05], [0.42, Y1 - 0.024], [0.315, Y1 - 0.024]], 'tintaClara', 'corteTinta', { em: pos, seg: 40 });
  const pq = { fixo: [], quarto: [] }; for (const x of col) for (const [dx, , dz] of roda(16, 0.378, 0, 0.1)) for (const y of [Y0 + 0.032, Y1]) (y === Y1 || dx < 0 || dz < 0 ? pq.fixo : pq.quarto).push([x + dx, y, AT.z + dz]);
  to.inst(sext(0.018, 0.018), 'parafuso', pq.fixo.filter((q) => q[1] !== Y1).map((q) => mat4(...q)), { sombra: false }); to.inst(sext(0.018, 0.018), 'parafuso', pq.quarto.map((q) => mat4(...q)), { zona: 'quarto', sombra: false });
  b.inst(sext(0.018, 0.018), 'parafuso', pq.fixo.filter((q) => q[1] === Y1).map((q) => mat4(...q)), { sombra: false });
  // caixa de ligação dos TCs na torreta
  to.add(col.flatMap((x) => [cilindro(0.06, 0.10, x - 0.36, Y0 + 0.33, AT.z, 'x', 14), caixaMacia(0.09, 0.16, 0.15, 0.02, 0.006, 'x').translate(x - 0.44, Y0 + 0.33, AT.z)]), 'tintaClara');
  const YP = Y1 + 0.16, YT = YP + 1.32; // porcelana
  b.inst(juntar([torno([[0.10, Y1 - 0.024], [0.42, Y1 - 0.024], [0.42, Y1], [0.20, Y1 + 0.002], [0.20, Y1 + 0.03], [0.165, Y1 + 0.035], [0.165, YP], [0.12, YP + 0.002]], 28), caixa(0.165, Y1 + 0.05, -0.03, 0.19, Y1 + 0.10, 0.03)]), 'fundido', pos);
  b.inst(torno(perfilIso(YP, YT, 0.125, 0.19, 0.168, 33), 28), 'porcelana', pos);
  b.inst(juntar([torno([[0.12, YT - 0.002], [0.165, YT], [0.165, YT + 0.05], [0.15, YT + 0.055], [0.15, YT + 0.24], [0.158, YT + 0.245], [0.158, YT + 0.275], [0.06, YT + 0.29], [0.045, YT + 0.32], [0, YT + 0.32]], 26), cilindro(0.022, 0.24, 0, YT + 0.42, 0, 'y', 12),
    caixaMacia(0.07, 0.13, 0.075, 0.012, 0.005, 'y').translate(0, YT + 0.47, 0), cilindro(0.026, 0.09, 0, YT + 0.17, 0.15, 'z', 14)]), 'domo', pos);
  b.inst(cilindro(0.02, 0.012, 0, YT + 0.17, 0.197, 'z', 14), 'vidroOleo', pos, { sombra: false });
  b.inst(torno([[0, 3.12], [0.06, 3.13], [0.075, 3.18], [0.09, 3.45], [0.105, 3.8], [0.105, YP]], 18), 'fibra', pos, { sempre: false });
  // condutor tubular que segue para o pátio (interrompido no desenho)
  const YC = YT + 0.50; R.ATtopo = { y: YC, z: AT.z };
  b.add(col.flatMap((x) => [barra(v3(x, YC, AT.z + 0.02), v3(x, YC + 0.02, AT.z + 0.24), 0.022, 10), barra(v3(x, YC + 0.02, AT.z + 0.22), v3(x, YC - 0.10, AT.z + 1.55), 0.032, 12), ...[0.8, 0.88, 0.96].map((q) => cilindro(0.05, 0.03, 0, 0, 0, 'z', 12).rotateX(0.09).translate(x, YC + 0.02 - (q - 0.22) * 0.09, AT.z + q))]), 'usinado', { zona: 'longe' });
  mk('bucha-at', b, [col[0], YP + 0.75, AT.z + 0.17]);

  // ---------- 28 TCs de bucha: 11 anéis ----------
  const tc = R.bloco('tcs', (e) => [0, 6.55 * s(0, 0.78, e), 0]);
  const anel = (r0, r1, h) => torno([[r0, 0], [r1, 0], [r1, h], [r0, h], [r0, 0]], 30), nTC = [];
  for (const x of col) nTC.push([x, Y0 + 0.10]); nTC.push([col[1], Y0 + 0.36]);
  tc.inst(anel(0.15, 0.275, 0.17), 'tc', nTC.map(([x, y]) => mat4(x, y, AT.z)));
  const pb = [[BT.x[0], BT.z], [BT.x[1], BT.z], [BT.x[2], BT.z], [BT.x0, BT.z], H0];
  tc.inst(anel(0.105, 0.19, 0.13), 'tc', [...pb.map(([x, z]) => mat4(x, 3.54, z)), mat4(BT.x[0], 3.37, BT.z), mat4(BT.x[1], 3.37, BT.z)]);
  tc.inst(juntar([-1, 1].flatMap((q) => [caixa(q * 0.17 - 0.008, 3.35, -0.012, q * 0.17 + 0.008, 3.70, 0.012)])), 'usinado', pb.map(([x, z]) => mat4(x, 0, z)), { fora: true });
  mk('tcs', tc, [col[0] + 0.1, Y0 + 0.2, AT.z + 0.26]);

  // ---------- 4 buchas de BT, 3 H0, 5 terciário ----------
  const topo = M.tampa, bucha = (h, r) => ({
    pe: juntar([flange(r + 0.12, 0.03, 6, r + 0.085, 20).translate(0, topo, 0), torno([[r + 0.05, topo + 0.03], [r + 0.045, topo + 0.09], [r * 0.7, topo + 0.095]], 18)]),
    iso: torno(perfilIso(topo + 0.09, topo + 0.09 + h, r * 0.62, r, r, Math.round(h / 0.062)), 22),
    cab: juntar([torno([[r * 0.5, topo + 0.088 + h], [r * 0.62, topo + 0.09 + h], [r * 0.62, topo + 0.13 + h], [r * 0.4, topo + 0.15 + h], [0, topo + 0.15 + h]], 18), cilindro(0.024, 0.16, 0, topo + 0.22 + h, 0, 'y', 12)]),
    baixo: torno([[0, 3.26], [0.045, 3.27], [r * 0.55, 3.34], [r * 0.6, topo + 0.09]], 14),
  });
  const monta = (id, B, g, ps) => { const m = ps.map(([x, z]) => mat4(x, 0, z)); B.inst(g.pe, 'fundido', m); B.inst(g.iso, 'porcelana', m); B.inst(g.cab, 'latao', m); B.inst(g.baixo, 'fibra', m); };
  const x = R.bloco('bucha-bt', sobeB), gX = bucha(0.50, 0.125), psX = [...BT.x.map((q) => [q, BT.z]), [BT.x0, BT.z]]; monta('bucha-bt', x, gX, psX);
  const TX = topo + 0.09 + 0.5 + 0.12; // terminal
  // barramento revestido: sobe da bucha, curva e segue para o suporte lateral
  const ZS = -4.75, xs = [-0.35, -0.85, -1.35], YS = 5.02; R.BT = [];
  const bar = [], bota = [];
  BT.x.forEach((q, i) => {
    const P = [v3(q, TX, BT.z), v3(q, TX + 0.28, BT.z), v3(q + (xs[i] - q) * 0.08, TX + 0.50, BT.z - 0.06), v3(q + (xs[i] - q) * 0.25, TX + 0.68, BT.z - 0.30), v3(q + (xs[i] - q) * 0.45, TX + 0.72, BT.z - 0.72), v3(xs[i], YS + 0.10, -2.35), v3(xs[i], YS + 0.05, -3.4), v3(xs[i], YS, ZS), v3(xs[i], YS - 0.02, ZS - 0.45)];
    R.BT.push(P); bar.push(tubo(P, 0.046, 60, 12));
    const c = new THREE.CatmullRomCurve3(P, false, 'catmullrom', 0.5); // luvas mais grossas nas emendas
    for (const [u0, u1, r] of [[0.0, 0.075, 0.078], [0.12, 0.17, 0.07], [0.235, 0.30, 0.07], [0.60, 0.635, 0.066]]) { const Q = []; for (let k = 0; k <= 5; k++) Q.push(c.getPointAt(u0 + (u1 - u0) * k / 5)); bota.push(tubo(Q, r, 10, 12)); for (const [e, o] of [[0, 1], [5, 4]]) { const d = Q[e].clone().sub(Q[o]).normalize(); bota.push(barra(Q[e].clone().addScaledVector(d, -0.004), Q[e].clone().addScaledVector(d, 0.02), r * 0.93, 12)); } }
  });
  x.add([...bar, ...bota], 'vermelho', { zona: 'longe' });
  // neutro X0: cordoalha curta ligada ao cabo de terra que corre na tampa
  R.X0 = [v3(BT.x0, TX, BT.z), v3(BT.x0, TX + 0.10, BT.z - 0.03), v3(BT.x0 + 0.12, TX + 0.12, BT.z - 0.14), v3(BT.x0 + 0.22, TX - 0.2, BT.z - 0.33), v3(BT.x0 + 0.24, topo + 0.25, BT.z - 0.42), v3(BT.x0 + 0.24, topo - 0.05, BT.z - 0.66), v3(BT.x0 + 0.24, 3.0, BT.z - 0.66), v3(BT.x0 + 0.24, 1.4, BT.z - 0.66), v3(BT.x0 + 0.24, 0.52, BT.z - 0.66), v3(BT.x0 + 0.24, 0.40, BT.z - 0.80), v3(BT.x0 + 0.24, 0.30, BT.z - 1.02), v3(BT.x0 + 0.24, -0.02, BT.z - 1.06)];
  x.add(tubo(R.X0, 0.020, 90, 8), 'preto', { zona: 'longe' });
  // suporte lateral: mastro treliçado, travessa, isoladores e descida dos cabos
  const mx = -0.85, tr = [], H = 4.34, w = 0.2, n = 9;
  for (const a of [-1, 1]) for (const c of [-1, 1]) tr.push(barra(v3(mx + a * w, 0.1, ZS + c * w), v3(mx + a * w, H, ZS + c * w), 0.022, 4));
  for (let i = 0; i < n; i++) { const y0 = 0.15 + i * (H - 0.2) / n, y1 = 0.15 + (i + 1) * (H - 0.2) / n, q = i % 2 ? -1 : 1; for (const c of [-1, 1]) { tr.push(barra(v3(mx - q * w, y0, ZS + c * w), v3(mx + q * w, y1, ZS + c * w), 0.010, 4)); tr.push(barra(v3(mx + c * w, y0, ZS - q * w), v3(mx + c * w, y1, ZS + q * w), 0.010, 4)); } }
  tr.push(caixa(mx - 0.75, H, ZS - 0.07, mx + 0.75, H + 0.08, ZS + 0.07), caixa(mx - 0.24, H - 0.02, ZS - 0.24, mx + 0.24, H, ZS + 0.24), caixa(mx - 0.75, 3.55, ZS - 0.36, mx + 0.75, 3.61, ZS - 0.29), caixa(mx - 0.03, 3.55, ZS - 0.30, mx + 0.03, 3.61, ZS - 0.18), caixa(mx - 0.26, 0.10, ZS - 0.26, mx + 0.26, 0.13, ZS + 0.26));
  x.add(tr, 'galvanizado', { zona: 'longe' });
  x.inst(torno(perfilIso(H + 0.10, YS - 0.10, 0.045, 0.085, 0.075, 8), 16), 'porcelana', xs.map((q) => mat4(q, 0, ZS)), { zona: 'longe' });
  x.add(xs.flatMap((q) => [cilindro(0.06, 0.03, q, H + 0.09, ZS, 'y', 12), cilindro(0.055, 0.05, q, YS - 0.08, ZS, 'y', 12), caixa(q - 0.03, YS - 0.07, ZS - 0.06, q + 0.03, YS - 0.03, ZS + 0.06)]), 'usinado', { zona: 'longe' });
  // cabos isolados que descem do barramento para a galeria
  const cab = [], muf = []; R.BTcabos = [];
  xs.forEach((q, i) => { for (const d of [-0.11, 0.11]) { const P = [v3(q, YS - 0.02, ZS - 0.38), v3(q + d, YS - 0.12, ZS - 0.40), v3(q + d * 1.2, 4.3, ZS - 0.46), v3(q + d * 1.2, 3.58, ZS - 0.42), v3(q * 0.8 - 0.17 + d, 2.6, ZS - 0.58), v3(mx - (i - 1) * 0.16 + d * 0.45, 2.1, ZS - 0.85), v3(mx - (i - 1) * 0.16 + d * 0.45, 1.7, ZS - 0.86)]; cab.push(tubo(P, 0.022, 40, 8)); if (d > 0) R.BTcabos.push(P); muf.push(torno(perfilIso(0, 0.42, 0.028, 0.055, 0.045, 7), 10).translate(q + d * 1.15, 4.42, ZS - 0.445)); } });
  x.add(cab, 'preto', { zona: 'longe' }); x.add(muf, 'vermelho', { zona: 'longe' });
  x.add([caixaMacia(0.62, 1.95, 0.34, 0.03, 0.01, 'y').translate(mx, 0.975, ZS - 0.86)], 'galvanizado', { zona: 'longe' });
  x.add([caixaMacia(0.75, 0.13, 0.75, 0.03, 0.01, 'y').translate(mx, 0.045, ZS), caixaMacia(0.9, 0.08, 0.55, 0.03, 0.01, 'y').translate(mx, 0.03, ZS - 0.88)], 'concretoB', { zona: 'longe' });
  mk('bucha-bt', x, [BT.x[1], topo + 0.42, BT.z + 0.08]);

  const h0 = R.bloco('bucha-h0', sobeB); monta('bucha-h0', h0, bucha(0.42, 0.115), [H0]); const T0 = topo + 0.09 + 0.42 + 0.12;
  R.H0 = [v3(H0[0], T0, H0[1]), v3(H0[0], T0 + 0.13, H0[1]), v3(H0[0] + 0.05, T0 + 0.17, H0[1] - 0.12), v3(H0[0] + 0.12, T0 - 0.05, H0[1] - 0.42), v3(2.0, topo + 0.10, -0.62), v3(1.98, topo + 0.05, -0.9), v3(1.86, topo + 0.05, -1.20)];
  h0.add([tubo(R.H0, 0.018, 50, 8)], 'preto', { zona: 'longe' }); h0.add(caixaMacia(0.07, 0.10, 0.06, 0.01, 0.004, 'y').translate(H0[0], T0 + 0.10, H0[1]), 'latao');
  mk('bucha-h0', h0, [H0[0], topo + 0.36, H0[1] + 0.08]);

  const y = R.bloco('terciario', sobeB), hY = 0.30, TY = topo + 0.09 + hY + 0.12; monta('terciario', y, bucha(hY, 0.10), Y);
  y.add([caixa(Y[0][0] - 0.035, TY + 0.045, Y[0][1] - 0.10, Y[0][0] + 0.035, TY + 0.06, Y[1][1] + 0.05), ...Y.map(([a, c]) => cilindro(0.032, 0.03, a, TY + 0.075, c, 'y', 6)), ...Y.map(([a, c]) => cilindro(0.032, 0.03, a, TY + 0.030, c, 'y', 6))], 'cobre');
  mk('terciario', y, [Y[1][0], TY - 0.08, Y[1][1] + 0.08]);
  R.TY = TY;
}
