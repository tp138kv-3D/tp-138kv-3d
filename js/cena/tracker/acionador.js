// Conjunto do acionador: estaca motora, mesas, unidade de rotação (coroa e sem-fim), motorredutor e painel dedicado.
import * as THREE from 'three';
import { M, v3, juntar, por, cilindro, TAU, fixar, mat4 } from './base.js';
import { revolver, retArred } from '../geometria.js';
import { cx, omega } from './estrutura.js';

export function criarAcionador(R) {
  const { H } = M;
  R.bloco('poste', 'dr'); R.bloco('mesaS', 'dr', [0, -0.10, 0.24], { j1: [0, 0, 0.13] }); R.bloco('mesaN', 'dr', [0, -0.10, -0.24]); R.bloco('slew', 'dr', [0, 0.10, 0]); R.bloco('slewS', 'dr', [0, 0.10, 0.20]); R.bloco('coroaB', 'rm', [0, 0.10, 0.02]); R.bloco('fuso', 'dr', [-0.10, -0.03, 0]); R.bloco('motorB', 'dr', [-0.42, 0.02, 0], { j15: [-0.20, 0, 0] });
  // ---------- estaca motora em H e mesas ----------
  const y1 = -0.300, yb = -H - 0.55, h = y1 - yb, ym = (y1 + yb) / 2;
  R.add('poste', 'estacas', 'galv', [cx(0, ym, 0, 0.008, h, 0.142), ...[-1, 1].map((k) => cx(0, ym, k * 0.075, 0.150, h, 0.009))]);
  const mesa = () => { const s = retArred(0.36, 0.115, 0.022); for (const k of [-1, 1]) { const f = retArred(0.062, 0.024, 0.0119).getPoints(5).map((p) => new THREE.Vector2(p.x + k * 0.135, p.y)); s.holes.push(new THREE.Path(f)); } return new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false, curveSegments: 6 }).rotateX(Math.PI / 2); };
  for (const s of [-1, 1]) {
    const n = s > 0 ? 'mesaS' : 'mesaN', nerv = new THREE.Shape(); nerv.moveTo(0, 0); nerv.lineTo(0.085, 0); nerv.lineTo(0.0, -0.17); nerv.lineTo(0, 0);
    R.add(n, 'acionador', 'galvB', [mesa().translate(0, -0.268, s * 0.135), cx(0, -0.372, s * 0.0845, 0.170, 0.18, 0.009), ...[-1, 1].map((k) => new THREE.ExtrudeGeometry(nerv, { depth: 0.007, bevelEnabled: false }).rotateY(s > 0 ? -Math.PI / 2 : Math.PI / 2).translate(k * 0.083 + (s > 0 ? 0.0035 : -0.0035), -0.282, s * 0.089))]);
    for (const x of [-0.045, 0.045]) for (const y of [-0.355, -0.425]) fixar(R, 'poste', 'acionador', { p: [x, y, s * 0.080], u: [0, 0, -s], d: 0.016, L: 0.05, itens: [['P', 0.0125, 0.085], ['A', 0.0097, 0.018], ['A', -0.0117, -0.20], ['N', -0.0247, -0.265]] }, 'j1', s > 0);
    for (const x of [-0.135, 0.135]) fixar(R, 'slew', 'acionador', { p: [x, -0.268, s * 0.135], u: [0, 1, 0], d: 0.020, L: 0.07, itens: [['P', 0.0274, 0.19], ['A', 0.024, 0.12], ['A', -0.0174, -0.075], ['N', -0.0334, -0.135]] }, 'j2', true);
  }
  // ---------- unidade de rotação: carcaça em duas metades (a de cá sai no corte) ----------
  const meia = [[0.152, 0.075], [0.197, 0.075], [0.217, 0.055], [0.217, 0], [0.203, 0], [0.203, 0.047], [0.191, 0.060], [0.152, 0.060]];
  for (const s of [1, -1]) {
    const z = s > 0 ? 'tampa' : '', n = s > 0 ? 'slewS' : 'slew';
    R.add(n, 'acionador', 'slew', revolver(meia.map(([a, b]) => [a, b * s]), { seg: 72 }).rotateX(Math.PI / 2), z);
    // caixa do sem-fim, abaixo da coroa, e quatro pés
    const t = new THREE.CylinderGeometry(0.058, 0.058, 0.36, 26, 1, true, 0, Math.PI); t.rotateZ(Math.PI / 2); if (s > 0) t.rotateX(-Math.PI / 2); else t.rotateX(Math.PI / 2); t.translate(0.0, -0.207, 0);
    const p = t.attributes.position; let zz = 0; for (let i = 0; i < p.count; i++) zz += p.getZ(i); if (zz * s < 0) t.rotateY(Math.PI);
    R.add(n, 'acionador', 'slew', [t, por(cx(0, 0, 0, 0.30, 0.10, 0.030), 0, -0.150, s * 0.055, s * 0.35), ...[-1, 1].flatMap((k) => { const f = new THREE.ExtrudeGeometry(retArred(0.088, 0.105, 0.030), { depth: 0.022, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 6 }).rotateX(-Math.PI / 2).translate(k * 0.135, -0.266, s * 0.130); return [f, por(cx(0, 0, 0, 0.052, 0.17, 0.036), k * 0.145, -0.180, s * 0.082, s * -0.38, 0, k * 0.10)]; })], z);
    R.add(n, 'acionador', 'parafuso', Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU + 0.2; return cilindro(0.0075, 0.010, Math.cos(a) * 0.180, Math.sin(a) * 0.180, s * 0.079, 'z', 6); }), z);
  }
  R.add('slew', 'acionador', 'slew', [cilindro(0.062, 0.016, 0.180, -0.207, 0, 'x', 24), cilindro(0.075, 0.016, -0.186, -0.207, 0, 'x', 8), por(new THREE.CylinderGeometry(0.026, 0.028, 0.016, 26).scale(1.7, 1, 1), 0, 0.221, 0)]);
  // bicos de graxa: A em cima, B embaixo na frente
  const bico = () => juntar([cilindro(0.0085, 0.010, 0, 0.005, 0, 'y', 6), cilindro(0.005, 0.012, 0, 0.016, 0, 'y', 10), new THREE.SphereGeometry(0.0055, 10, 8).translate(0, 0.024, 0)]);
  R.graxa = { A: v3(0, 0.229, 0), B: v3(0, -0.207, 0.058) }; R.add('slew', 'acionador', 'latao', bico().translate(0, 0.228, 0)); R.add('slewS', 'acionador', 'latao', bico().rotateX(Math.PI / 2).translate(0, -0.207, 0.057), 'tampa');
  // anel que gira com a viga e chapas de ligação
  for (const s of [1, -1]) {
    const z = s > 0 ? 'sul' : ''; R.add(s > 0 ? 'bracoS' : 'bracoN', 'viga', 'galvB', cilindro(0.140, 0.012, 0, 0, s * 0.094, 'z', 40), z); R.add('coroaB', 'coroa', 'semfim', new THREE.LatheGeometry([[0.108, 0], [0.147, 0], [0.147, 0.086], [0.108, 0.086], [0.108, 0]].map((q) => new THREE.Vector2(q[0], q[1] * s)), 48).rotateX(Math.PI / 2));
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; fixar(R, s > 0 ? 'bracoS' : 'bracoN', 'viga', { p: [Math.cos(a) * 0.112, Math.sin(a) * 0.112, s * 0.100], u: [0, 0, s], d: 0.016, L: 0.05, itens: [['P', 0.0027, 0.16], ['A', 0, 0.085]] }, 'j3', s > 0); }
  }
  // coroa dentada e sem-fim
  const nd = 60, g = new THREE.Shape(); for (let i = 0; i < nd; i++) for (const [f, r] of [[0, 0.170], [0.28, 0.170], [0.40, 0.184], [0.72, 0.184], [0.86, 0.170]]) { const a = ((i + f) / nd) * TAU; g[i || f ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const fu = new THREE.Path(); fu.absarc(0, 0, 0.147, 0, TAU); g.holes.push(fu);
  R.add('coroaB', 'coroa', 'coroa', new THREE.ExtrudeGeometry(g, { depth: 0.050, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -0.025));
  const he = [], nv = 9; for (let i = 0; i <= nv * 10; i++) { const a = (i / 10) * TAU; he.push(v3(-0.105 + 0.21 * i / (nv * 10), Math.cos(a) * 0.0265, Math.sin(a) * 0.0265)); }
  R.semfim = new THREE.Group(); R.semfim.position.set(0, -0.207, 0); R.blocos.get('fuso').g.add(R.semfim);
  R.malha(new THREE.Mesh(juntar([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(he), nv * 14, 0.0062, 6), cilindro(0.0225, 0.225, 0, 0, 0, 'x', 20), cilindro(0.014, 0.36, 0, 0, 0, 'x', 16)]), R.mat('coroa', 'semfim')), { g: R.semfim }, 'coroa'); R.aoAplicar.push((e, a) => { R.semfim.rotation.x = a * nd; });

  // ---------- motorredutor 24 Vcc, deitado, para o lado oeste ----------
  const ym2 = -0.207; R.add('motorB', 'motorredutor', 'slew', [cilindro(0.074, 0.014, -0.203, ym2, 0, 'x', 32), cilindro(0.050, 0.10, -0.258, ym2, 0, 'x', 32), cilindro(0.018, 0.05, -0.185, ym2, 0, 'x', 16)]);
  R.add('motorB', 'motorredutor', 'motor', [cilindro(0.052, 0.205, -0.410, ym2, 0, 'x', 36), cilindro(0.054, 0.010, -0.312, ym2, 0, 'x', 36), cilindro(0.054, 0.012, -0.506, ym2, 0, 'x', 36), cilindro(0.047, 0.012, -0.518, ym2, 0, 'x', 36), cx(-0.44, ym2 + 0.056, 0, 0.07, 0.030, 0.046)]);
  R.add('motorB', 'motorredutor', 'parafuso', [cilindro(0.016, 0.016, -0.528, ym2, 0, 'x', 6), cilindro(0.010, 0.022, -0.482, ym2 + 0.060, 0, 'x', 12), ...[0, 1, 2].map((i) => { const a = i * TAU / 3 + 0.5; return cilindro(0.004, 0.006, -0.525, ym2 + Math.cos(a) * 0.036, Math.sin(a) * 0.036, 'x', 8); })]);
  for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU; fixar(R, 'slew', 'motorredutor', { p: [-0.211, ym2 + Math.sin(a) * 0.062, Math.cos(a) * 0.062], u: [-1, 0, 0], d: 0.010, L: 0.035, itens: [['C', 0.0017, 0.285], ['A', 0, 0.235]] }, 'j15', true); }

  // ---------- painel dedicado sobre duas travessas ----------
  R.bloco('trav', 'rm', [0, 0.30, 0], { j20: [0, 0.14, 0] }); R.bloco('painelB', 'trav', [0, 0.22, 0], { j10: [0, 0.15, 0], j20: [0, 0.16, 0] });
  for (const s of [-1, 1]) {
    R.add('trav', 'painel-dedicado', 'galv', omega(1.12, s * 0.20, 0.090, -0.34));
    for (const x of [-0.115, 0.115]) fixar(R, s > 0 ? 'bracoS' : 'bracoN', 'painel-dedicado', { p: [x, 0.086, s * 0.20], u: [0, -1, 0], d: 0.010, L: 0.022, itens: [['P', 0.005, 0.085], ['A', 0.0032, 0.045], ['A', -0.0090, -0.215], ['N', -0.0175, -0.255]] }, 'j20', true);
    for (const x of [-0.42, -0.80]) fixar(R, 'trav', 'painel-dedicado', { p: [x, 0.143, s * 0.238], u: [0, 1, 0], d: 0.008, L: 0.018, itens: [['PF', 0.004, 0.062], ['NF', -0.0085, -0.055]] }, 'j10', true);
  }
  const Lp = 0.60, Wp = 0.50, xp = -0.60, yp = 0.145, k2 = [cx(xp, yp + 0.013, 0, Lp, 0.026, 0.012)]; void k2;
  R.add('painelB', 'painel-dedicado', 'aluminio', [...[-1, 1].map((s) => cx(xp, yp + 0.014, s * (Wp / 2 - 0.005), Lp, 0.028, 0.010)), ...[-1, 1].map((s) => cx(xp + s * (Lp / 2 - 0.005), yp + 0.014, 0, 0.010, 0.028, Wp)), ...[-1, 1].map((s) => cx(xp, yp + 0.001, s * (Wp / 2 - 0.013), Lp, 0.002, 0.024))]);
  const vd = new THREE.PlaneGeometry(Lp - 0.02, Wp - 0.02).rotateX(-Math.PI / 2).translate(xp, yp + 0.0265, 0), uv = vd.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.0127 + uv.getX(i) * 0.3249, 0.021 + uv.getY(i) * 0.6394);
  R.add('painelB', 'painel-dedicado', 'vidroPV', vd); R.add('painelB', 'painel-dedicado', 'verso', new THREE.PlaneGeometry(Lp - 0.02, Wp - 0.02).rotateX(Math.PI / 2).translate(xp, yp + 0.020, 0)); R.add('painelB', 'painel-dedicado', 'plastico', cx(xp + 0.05, yp + 0.008, 0, 0.10, 0.022, 0.08));
}
export { mat4 };
