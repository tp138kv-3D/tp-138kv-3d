// Fileiras do tracker: módulos, ômegas, viga de torção, estacas, mancais, braços, biela e amortecedores.
import * as THREE from 'three';
import { M, v3, juntar, por, cilindro, caixa, mat4, zMod, zOme, rad, fixar } from './base.js';
import { retArred } from '../geometria.js';

const cx = (x, y, z, a, b, c) => caixa(x - a / 2, y - b / 2, z - c / 2, x + a / 2, y + b / 2, z + c / 2);
/** perfil ômega de canal aberto para cima, ao longo de X (as abas recebem os módulos) */
export function omega(L, z, y = M.y.om, x = 0, h = 0.055, b = 0.05, aba = 0.026) {
  const e = 0.003; return [cx(x, y + e / 2, z, L, e, b), cx(x, y + h / 2, z - b / 2, L, h, e), cx(x, y + h / 2, z + b / 2, L, h, e), cx(x, y + h - e / 2, z - b / 2 - aba / 2, L, e, aba), cx(x, y + h - e / 2, z + b / 2 + aba / 2, L, e, aba)];
}
/** parafuso U que abraça a viga por baixo */
const parU = (z, x0 = 0.069, y0 = -0.067, y1 = 0.092) => [cilindro(0.004, y1 - y0, -x0, (y0 + y1) / 2, z, 'y', 7), cilindro(0.004, y1 - y0, x0, (y0 + y1) / 2, z, 'y', 7), cilindro(0.004, x0 * 2 + 0.008, 0, y0, z, 'x', 7)];
/** tubo que muda de forma com o ângulo; pontos(e, a) devolve a curva. escalaZ achata em fita */
export function vivo(R, pai, id, mt, pontos, { r = 0.006, seg = 28, rad: nr = 7, em = null, escalaZ = 1, sempre = false } = {}) {
  const cria = (e, a) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos(e, a)), seg, r, nr, false); if (escalaZ !== 1) g.scale(1, 1, escalaZ); return g; };
  const g = cria(R.est, rad(R.est.ang)), o = em ? R.inst(pai, id, mt, g, em) : R.malha(new THREE.Mesh(g, R.mat(id, mt)), pai, id); let ant = null; o.frustumCulled = false;
  R.aoAplicar.push((e, a) => { const k = `${a}|${sempre ? e.explosao : 0}`; if (k === ant) return; ant = k; const n = cria(e, a); for (const at of ['position', 'normal']) { g.attributes[at].array.set(n.attributes[at].array); g.attributes[at].needsUpdate = true; } n.dispose(); g.computeBoundingSphere(); g.computeBoundingBox(); if (o.isInstancedMesh) { o.computeBoundingBox(); o.computeBoundingSphere(); } });
  return o;
}

export function criarEstrutura(R) {
  const { H, XM, XI, ML, MC, y: Yo } = M, lados = [['m', 'rm', 'vigaM', XM], ['i', 'ri', 'vigaI', XI]];
  R.bloco('vigaM', 'rm'); R.bloco('vigaI', 'ri'); R.bloco('chao'); R.bloco('bielaF', 'bi', null, { j5: [0, -0.14, 0] });

  // ---------- módulos fotovoltaicos (instanciados) ----------
  const q = 0.040, y0 = Yo.mod, mx = ML / 2, mz = MC / 2;
  const moldura = juntar([...[-1, 1].flatMap((s) => [cx(s * (mx - 0.0065), y0 + q / 2, 0, 0.013, q, MC), cx(s * (mx - 0.018), y0 + 0.001, 0, 0.032, 0.002, MC)]), ...[-1, 1].flatMap((s) => [cx(0, y0 + q / 2, s * (mz - 0.0065), ML - 0.026, q, 0.013), cx(0, y0 + 0.001, s * (mz - 0.018), ML - 0.026, 0.002, 0.032)])]);
  const vidro = new THREE.PlaneGeometry(ML - 0.026, MC - 0.026).rotateX(-Math.PI / 2).translate(0, y0 + q - 0.0018, 0);
  const verso = new THREE.PlaneGeometry(ML - 0.026, MC - 0.026).rotateX(Math.PI / 2).translate(0, y0 + q - 0.008, 0);
  const XJ = -0.62, cj = juntar([cx(XJ, y0 + q - 0.019, 0, 0.115, 0.022, 0.13), cx(XJ, y0 + q - 0.032, 0, 0.09, 0.006, 0.10), ...[-1, 1].map((s) => cilindro(0.008, 0.02, XJ - 0.03, y0 + q - 0.02, s * 0.072, 'z', 8))]);
  const cabo = juntar([-1, 1].map((s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(XJ - 0.03, y0 + 0.02, s * 0.08), v3(XJ + 0.0, y0 - 0.02, s * 0.16), v3(XJ + 0.05, y0 - 0.075, s * 0.30), v3(XJ + 0.02, y0 - 0.085, s * 0.40), v3(XJ, y0 - 0.080, s * 0.505)]), 12, 0.0042, 5)));
  const mc4 = juntar([cilindro(0.0105, 0.05, XJ, y0 - 0.080, 0.475, 'z', 10), cilindro(0.0085, 0.045, XJ, y0 - 0.080, 0.525, 'z', 10), cilindro(0.0125, 0.012, XJ, y0 - 0.080, 0.498, 'z', 10)]);
  R.mods = [];
  for (const [l, g] of lados) {
    const zs = [1, -1].flatMap((s) => Array.from({ length: M.N }, (_, i) => zMod(l, i, s))), ms = zs.map((z) => mat4(0, 0, z)), mc = zs.filter((z, k) => k % M.N !== (k < M.N ? M.N - 1 : 0)).map((z) => mat4(0, 0, z));
    const o = [R.inst(g, 'modulos', 'aluminio', moldura, ms), R.inst(g, 'modulos', 'vidroPV', vidro, ms, '', { sombra: true }), R.inst(g, 'modulos', 'verso', verso, ms), R.inst(g, 'modulos', 'plastico', cj, ms), R.inst(g, 'mc4', 'cabo', cabo, ms)]; R.inst(g, 'mc4', 'cabo', mc4, mc);
    R.mods.push({ l, o, ms });
  }
  // o módulo da ponta sul da motora sobe na junta módulo-ômega
  const REP = M.N - 1; let sub = 0; R.aoAplicar.push((e) => { const d = e.jid === 'jm' ? 0.24 * e.junta : 0; if (d === sub) return; sub = d; const mm = mat4(0, d, zMod('m', REP, 1)); R.mods[0].o.forEach((o) => { o.setMatrixAt(REP, mm); o.instanceMatrix.needsUpdate = true; }); });
  // desalinhamento simulado: três módulos da motora saem do plano
  let des = 0; R.aoAplicar.push((e) => { if (e.desal === des) return; des = e.desal; [[5, 0.05, 0.02, 0.055, 0.035], [6, 0.10, 0.045, 0.100, 0.060], [7, -0.04, 0.025, -0.045, -0.030]].forEach(([i, dx, dy, rz, ry]) => { const mm = mat4(dx * des, dy * des, zMod('m', i, 1), 0, ry * des, rz * des); R.mods[0].o.forEach((o) => { o.setMatrixAt(i, mm); o.instanceMatrix.needsUpdate = true; }); }); });
  for (const s of [-1, 1]) for (const x of [-0.42, 0.42]) fixar(R, 'vigaM', 'omega', { p: [x, y0, zMod('m', REP, 1) + s * (mz - 0.019)], u: [0, 1, 0], d: 0.010, L: 0.03, itens: [['PF', 0.002, 0.13], ['A', 0.0018, 0.08], ['A', -0.006, -0.045], ['NF', -0.015, -0.085]] }, 'jm', true);

  // ---------- viga de torção, ômegas e abraçadeiras ----------
  const fim = zMod('m', M.N - 1, 1) + 0.56, fimI = zMod('i', M.N - 1, 1) + 0.56, sec = retArred(0.12, 0.12, 0.014); sec.holes.push(new THREE.Path(retArred(0.110, 0.110, 0.010).getPoints(2)));
  const viga = (z0, z1) => new THREE.ExtrudeGeometry(sec, { depth: z1 - z0, bevelEnabled: false, curveSegments: 3 }).translate(0, 0, z0);
  R.add('vigaM', 'viga', 'galv', [viga(0.10, fim), viga(-fim, -0.10)]); R.add('vigaI', 'viga', 'galv', viga(-fimI, fimI));
  for (const [l, , bl] of lados) for (const s of [-1, 1]) {
    for (let i = 0; i <= M.N; i++) {
      const z = zOme(l, i, s); R.add(bl, 'omega', 'galv', [...omega(1.12, z), cx(0, Yo.om + 0.012, z, 0.19, 0.003, 0.040), ...parU(z)]);
      for (const x of [-0.069, 0.069]) fixar(R, bl, 'omega', { p: [x, Yo.om + 0.0135, z], u: [0, 1, 0], d: 0.009, L: 0.01, itens: [['N', 0.0016, x > 0 ? 0.15 : 0.19], ['A', 0, x > 0 ? 0.075 : 0.105]] }, 'j9', l === 'm' && s === 1 && i === 2);
    }
    // emenda da viga: duas chapas em U e seis parafusos
    const z = zOme(l, 5, s) + s * M.P / 2; for (const k of [1, -1]) R.add(bl, 'viga', 'galvB', chapeu(k, z, 0.36));
    for (const x of [-0.098, 0.098]) for (const dz of [-0.12, 0, 0.12]) fixar(R, bl, 'viga', { p: [x, 0, z + dz], u: [0, 1, 0], d: 0.016, L: 0.04, itens: [['P', 0.010, 0.2], ['A', 0.007, 0.1], ['A', -0.010, -0.1], ['N', -0.023, -0.2]] });
    R.add(bl, 'viga', 'plastico', cx(0, 0, s * ((l === 'm' ? fim : fimI) + 0.004), 0.112, 0.112, 0.008));
  }

  // ---------- estacas, regulagem e mancais ----------
  R.bloco('regRep', 'est', null, { j13: [0, 0.10, 0] }); R.bloco('manRep', 'est', null, { j13: [0, 0.20, 0] });
  const aro = new THREE.LatheGeometry([[0.098, -0.03], [0.124, -0.03], [0.128, -0.022], [0.128, 0.022], [0.124, 0.03], [0.098, 0.03], [0.098, -0.03]].map((p) => new THREE.Vector2(...p)), 40).rotateX(Math.PI / 2);
  const tampa = (() => { const d = new THREE.Shape(); d.absarc(0, 0, 0.097, 0, Math.PI * 2); d.holes.push(new THREE.Path(retArred(0.122, 0.122, 0.014).getPoints(3))); return new THREE.ExtrudeGeometry(d, { depth: 0.074, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -0.037); })();
  const pe = juntar([cx(0, -0.164, 0, 0.15, 0.012, 0.07), ...[-1, 1].map((s) => por(cx(0, 0, 0, 0.012, 0.085, 0.05), s * 0.058, -0.130, 0, 0, 0, s * 0.35)), cx(0, -0.142, 0, 0.012, 0.045, 0.05)]);
  R.postes = [];
  for (const [l, , bl, X] of lados) for (const s of [-1, 1]) for (const i of [...(l === 'm' ? M.posteM : M.posteI), M.PA]) {
    const z = zMod(l, i, s), rep = l === 'm' && s === 1 && i === 3, T = (g) => g.translate(X, H, z), y1 = -0.235, yb = -H - 0.55, h = y1 - yb, ym = (y1 + yb) / 2; R.postes.push({ l, x: X, z, i, s });
    R.add('chao', 'estacas', 'galv', [cx(0, ym, -0.036, 0.132, h, 0.004), ...[-1, 1].flatMap((k) => [cx(k * 0.065, ym, 0, 0.004, h, 0.074), cx(k * 0.054, ym, 0.036, 0.022, h, 0.004)])].map(T));
    R.add('chao', 'estacas', 'cabo', [-1, 1].map((k) => cx(k * 0.0674, -0.325, 0, 0.0008, 0.13, 0.014)).map(T));
    R.add(rep ? 'regRep' : 'chao', 'regulagem', 'galvB', [cx(0, -0.173, 0, 0.152, 0.006, 0.066), ...[-1, 1].map((k) => cx(k * 0.0735, -0.29, 0, 0.006, 0.235, 0.066))].map(T));
    R.add(rep ? 'manRep' : 'chao', 'mancal', 'polimero', [aro.clone(), pe.clone()].map(T)); R.add(bl, 'mancal', 'polimero', tampa.clone().translate(0, 0, z));
    for (const k of [-1, 1]) {
      for (const y of [-0.285, -0.355]) fixar(R, 'chao', 'regulagem', { p: [X + k * 0.070, H + y, z], u: [-k, 0, 0], d: 0.012, L: 0.035, itens: [['PF', 0.007, 0.052], ['NF', -0.018, -0.13]] }, 'j13', rep);
      fixar(R, rep ? 'regRep' : 'chao', 'regulagem', { p: [X + k * 0.040, H - 0.173, z], u: [0, -1, 0], d: 0.012, L: 0.035, itens: [['PF', 0.003, 0.10], ['NF', -0.026, -0.075]] }, 'j13', rep);
    }
  }

  // ---------- braços: dois na motora (um de cada lado do acionador), um na irmã ----------
  const lobo = (x, z, y0, y1, r, e) => { const f = new THREE.Shape(); f.moveTo(-r, y0); f.lineTo(-r, y1); f.absarc(0, y1, r, Math.PI, 2 * Math.PI); f.lineTo(r, y0); return new THREE.ExtrudeGeometry(f, { depth: e, bevelEnabled: false, curveSegments: 12 }).translate(x, 0, z - e / 2); };
  const haste = (z, yt, w = 0.052) => [cx(-0.040, (yt - M.L + 0.10) / 2, z, 0.004, -M.L + 0.10 - yt, w * 2), ...[-1, 1].map((k) => cx(0, (yt - M.L + 0.10) / 2, z + k * w, 0.084, Math.abs(-M.L + 0.10 - yt), 0.005)), ...[-1, 1].map((k) => lobo(0, z + k * (w + 0.004), -M.L + 0.20, -M.L, 0.043, 0.006))];
  const pino = (z, w = 0.075) => [cilindro(0.013, w * 2 + 0.03, 0, -M.L, z, 'z', 16), ...[-1, 1].flatMap((k) => [cilindro(0.024, 0.006, 0, -M.L, z + k * w, 'z', 18), cilindro(0.003, 0.07, 0, -M.L, z + k * (w + 0.008), 'y', 6)])];
  for (const s of [-1, 1]) {
    const nome = s > 0 ? 'bracoS' : 'bracoN', zn = s > 0 ? 'sul' : ''; R.bloco(nome, 'rm', [0, 0, s * 0.42]);
    const z0 = s * 0.27, c = M.corr * s; // sela que envolve a viga, com orelhas para as travessas do painel dedicado
    R.add(nome, 'braco', 'galvB', [cx(0, 0.066, z0, 0.150, 0.008, 0.32), cx(0, -0.066, z0, 0.150, 0.008, 0.32), ...[-1, 1].map((k) => cx(k * 0.071, 0, z0, 0.008, 0.140, 0.32)), ...[-1, 1].flatMap((k) => [cx(k * 0.115, 0.086, s * 0.20, 0.07, 0.006, 0.05), cx(k * 0.079, 0.055, s * 0.20, 0.008, 0.062, 0.05)]), ...haste(c, -0.066)], zn);
    R.add(nome, 'braco', 'parafuso', pino(c), zn);
  }
  R.bloco('selaI', 'ri', null, { j5: [0, 0.20, 0] }); R.bloco('bracoI', 'ri', null, { j5: [0, -0.14, 0] });
  R.add('selaI', 'braco', 'galvB', chapeu(1, 0, 0.32)); R.add('bracoI', 'braco', 'galvB', [...chapeu(-1, 0, 0.32), ...haste(0, -0.070)]); R.add('bracoI', 'braco', 'parafuso', pino(0));
  for (const x of [-0.098, 0.098]) for (const z of [-0.105, 0, 0.105]) fixar(R, 'vigaI', 'braco', { p: [x, 0, z], u: [0, 1, 0], d: 0.016, L: 0.04, itens: [['P', 0.010, 0.36], ['A', 0.007, 0.28], ['A', -0.010, -0.21], ['N', -0.023, -0.27]] }, 'j5', true);

  // ---------- biela: tubo retangular da irmã até a junção, dois tubos curvos até os braços da motora ----------
  const xj = 1.80; R.add('bielaF', 'biela', 'galv', [cx((XI - 0.05 + 1.96) / 2, 0, 0, 1.96 - XI + 0.05, 0.09, 0.056), ...[-1, 1].map((k) => cx(1.86, 0, k * 0.032, 0.30, 0.13, 0.008)), ...[-1, 1].flatMap((k) => [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(1.92, 0, k * 0.062), v3(2.08, 0, k * 0.085), v3(2.30, 0, k * 0.20), v3(2.52, 0, k * 0.325), v3(2.72, 0, k * M.corr), v3(3.0, 0, k * M.corr)]), 36, 0.030, 14), cilindro(0.040, 0.075, XM, 0, k * M.corr, 'z', 18)])]);
  R.add('bielaF', 'biela', 'plastico', [cx(XI - 0.052, 0, 0, 0.006, 0.084, 0.05)]);
  for (const x of [xj - 0.03, xj + 0.07]) fixar(R, 'bielaF', 'biela', { p: [x, 0.02, 0], u: [0, 0, 1], d: 0.016, L: 0.13, itens: [['P', 0.039, 0.23], ['A', 0.0365, 0.155], ['A', -0.039, -0.12], ['N', -0.052, -0.19]] }, 'j19', true);

  // ---------- amortecedores nas quatro pontas ----------
  const PU = [-0.30, -0.115], PL = [-0.115, -0.95], am = []; R.bloco('ampBase');
  for (const [l, , bl, X] of lados) for (const s of [-1, 1]) {
    const zp = zMod(l, M.PA, s), z = zp - s * 0.13, rep = l === 'm' && s === 1; am.push({ g: l === 'm' ? 'rm' : 'ri', X, z, rep });
    R.add(bl, 'amortecedor', 'galvB', [cx(-0.12, -0.068, z, 0.44, 0.005, 0.078), ...[-1, 1].map((k) => cx(-0.12, -0.085, z + k * 0.036, 0.44, 0.036, 0.005)), ...[-1, 1].map((k) => { const f = new THREE.Shape(); f.moveTo(-0.34, -0.07); f.lineTo(-0.20, -0.07); f.lineTo(-0.255, -0.115); f.absarc(-0.30, -0.118, 0.036, 0, -Math.PI, true); f.lineTo(-0.34, -0.07); return new THREE.ExtrudeGeometry(f, { depth: 0.005, bevelEnabled: false }).translate(0, 0, z + k * 0.036 - 0.0025); }), ...[-0.028, 0.028].flatMap((d) => parU(z + d, 0.069, -0.085, 0.068).map((g) => g)), cx(0, 0.066, z, 0.15, 0.005, 0.078)]);
    fixar(R, bl, 'amortecedor', { p: [PU[0], PU[1], z], u: [0, 0, s], d: 0.012, L: 0.09, itens: [['P', 0.042, 0.20], ['A', 0.040, 0.105], ['A', -0.043, -0.10], ['N', -0.053, -0.16]] }, 'j17', rep);
    R.add('chao', 'amortecedor', 'galvB', [cx(-0.115, -0.95, z + s * 0.046, 0.13, 0.13, 0.006), cx(-0.115, -0.888, z + s * 0.075, 0.13, 0.005, 0.06), cx(-0.115, -1.012, z + s * 0.075, 0.13, 0.005, 0.06), cx(-0.068, -0.95, z + s * 0.095, 0.006, 0.13, 0.10)].map((g) => g.translate(X, H, 0)));
    fixar(R, 'chao', 'amortecedor', { p: [X + PL[0], H + PL[1], z], u: [0, 0, s], d: 0.012, L: 0.09, itens: [['P', 0.052, 0.25], ['A', 0.0495, 0.135], ['A', 0.040, -0.005], ['N', 0.030, -0.045], ['AL', 0.026, -0.085], ['AL', -0.029, -0.185], ['N', -0.040, -0.24]] }, 'j18', rep);
  }
  const olho = (y) => cilindro(0.022, 0.044, 0, y, 0, 'z', 18);
  const cima = juntar([olho(0), cilindro(0.030, 0.55, 0, -0.32, 0, 'y', 22), cilindro(0.032, 0.02, 0, -0.045, 0, 'y', 22)]), baixo = juntar([olho(0), cilindro(0.024, 0.50, 0, 0.27, 0, 'y', 20), cilindro(0.0265, 0.02, 0, 0.04, 0, 'y', 20)]), ha = juntar([cilindro(0.010, 0.52, 0, 0.72, 0, 'y', 12)]);
  const o1 = R.inst('est', 'amortecedor', 'plastico', cima, am.map(() => mat4(0, 0, 0))), o2 = R.inst('est', 'amortecedor', 'slew', baixo, am.map(() => mat4(0, 0, 0))), o3 = R.inst('est', 'amortecedor', 'usinado', ha, am.map(() => mat4(0, 0, 0))); for (const o of [o1, o2, o3]) o.frustumCulled = false; let ka = '';
  R.aoAplicar.push((e, a) => { const dj = e.jid === 'j18' ? e.junta : 0, k = `${a}|${dj}`; if (k === ka) return; ka = k; const ux = PU[0] * Math.cos(a) - PU[1] * Math.sin(a), uy = PU[0] * Math.sin(a) + PU[1] * Math.cos(a), t = Math.atan2(-(ux - PL[0]), uy - PL[1]);
    am.forEach((p, i) => { const z = p.z - (p.rep ? 0.13 * dj : 0); o1.setMatrixAt(i, mat4(p.X + ux, H + uy, z, 0, 0, t)); o2.setMatrixAt(i, mat4(p.X + PL[0], H + PL[1], z, 0, 0, t)); o3.setMatrixAt(i, mat4(p.X + PL[0], H + PL[1], z, 0, 0, t)); }); for (const o of [o1, o2, o3]) { o.instanceMatrix.needsUpdate = true; o.computeBoundingBox(); o.computeBoundingSphere(); } });
}
/** chapa em U sobre (k=1) ou sob (k=-1) a viga, com abas na meia altura */
function chapeu(k, z, L) { return [cx(0, k * 0.0645, z, 0.142, 0.006, L), ...[-1, 1].flatMap((s) => [cx(s * 0.068, k * 0.034, z, 0.006, 0.062, L), cx(s * 0.098, k * 0.0035, z, 0.064, 0.006, L)])]; }
export { cx, chapeu };
