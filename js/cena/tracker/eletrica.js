// Cabos MC4, aterramento, inversor em estrutura, quadro da NCU e quadro do smartlogger.
import * as THREE from 'three';
import { M, v3, juntar, por, cilindro, mat4, zMod, fixar } from './base.js';
import { caixaMacia } from '../geometria.js';
import { cx, vivo } from './estrutura.js';
import { avulso, rotulo, tela } from './materiais.js';
import { TCU } from './tcu.js';

export const LUGAR = { inv: [3, 1.20, 13.15], ncu: [0.75, 1.25, 13.15], smart: [-0.75, 1.25, 13.15] };
const gira = (x, y, z, a) => v3(x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z);
const fio = (P, r = 0.0042, n = 30, k = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => (p.isVector3 ? p : v3(...p)))), n, r, k);
export function criarEletrica(R) {
  const { H, XM, XI, L } = M; R.bloco('cabosD', 'rm');
  // ---------- painel dedicado -> TCU, com par de conectores MC4 ----------
  const y0 = TCU.y0, par = [[0.022, 'caboV', 0], [-0.022, 'cabo', 1]]; R.mc4 = [];
  for (const [d, mt, k] of par) {
    const A = [[-0.55, 0.142, d], [-0.545, 0.078, 0.06 + d], [-0.44, 0.0, 0.22 + d], [-0.335, -0.035, 0.36 + d], [-0.27, -0.055, 0.44 + d]], B = [[-0.18, -0.085, 0.545 + d], [-0.115, -0.17, 0.60 + d], [-0.075, -0.36, 0.64], [-0.02 - 0.02 * k, y0 - 0.055, 0.70 - k * 0.035], [k ? 0.022 : -0.022, y0 - 0.02, TCU.z - 0.10 - k * 0.035]];
    R.add('cabosD', 'mc4', mt, [fio(A, 0.0042), fio(B, 0.0042)]); const a = v3(...A[4]), b = v3(...B[0]), u = b.clone().sub(a).normalize(), q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), u), c = a.clone().lerp(b, 0.5);
    const mc = juntar([cilindro(0.0085, 0.050, 0, -0.036, 0, 'y', 14), cilindro(0.0112, 0.030, 0, -0.012, 0, 'y', 6), cilindro(0.0100, 0.016, 0, 0.010, 0, 'y', 16), cilindro(0.0085, 0.045, 0, 0.036, 0, 'y', 14), cx(0, 0.006, 0, 0.026, 0.022, 0.005)]); mc.applyMatrix4(new THREE.Matrix4().compose(c, q, v3(1.15, 1.15, 1.15))); R.add('cabosD', 'mc4', 'plastico', mc); R.mc4.push(c);
  }
  // TCU -> motorredutor: acompanha o giro
  vivo(R, 'dr', 'motorredutor', 'cabo', (e, a) => { const p = gira(0.022, TCU.y0 - 0.02, TCU.z + 0.135, a), p2 = gira(0.022, TCU.y0 - 0.075, TCU.z + 0.10, a), x = -0.42 * e.explosao; return [p, p2, gira(-0.02, TCU.y0 - 0.09, 0.62, a), v3(-0.30 + x * 0.5, -0.30, 0.34), v3(-0.46 + x, -0.20, 0.13), v3(-0.485 + x, -0.115, 0.03), v3(-0.482 + x, -0.142, 0)]; }, { r: 0.0065, seg: 40, sempre: true });

  // ---------- aterramento: cordoalhas nos mancais, tiras nos braços e hastes de cobre ----------
  const pts = R.postes.map((p) => mat4(p.x, H, p.z - p.s * 0.055)), cord = (e, a) => { const p = gira(-0.052, -0.066, 0, a), q = gira(-0.075, -0.074, 0, a); return [p, q, v3(-0.150, -0.150, 0), v3(-0.165, -0.24, 0), v3(-0.120, -0.335, 0.010), v3(-0.076, -0.385, 0.045)]; };
  vivo(R, 'est', 'aterramento', 'cobre', cord, { r: 0.0052, seg: 26, em: pts });
  for (const p of R.postes) { const rep = p.l === 'm' && p.s === 1 && p.i === 3, bl = p.l === 'm' ? 'vigaM' : 'vigaI';
    R.add(bl, 'aterramento', 'cobre', cx(-0.045, -0.0625, p.z - p.s * 0.055, 0.032, 0.003, 0.018)); R.add('chao', 'aterramento', 'cobre', cx(p.x - 0.0795, H - 0.392, p.z - p.s * 0.012, 0.003, 0.034, 0.018));
    fixar(R, bl, 'aterramento', { p: [-0.040, -0.064, p.z - p.s * 0.055], u: [0, -1, 0], d: 0.0085, L: 0.025, itens: [['S', 0.001, 0.085]] }, 'j38', rep); fixar(R, 'chao', 'aterramento', { p: [p.x - 0.081, H - 0.398, p.z - p.s * 0.012], u: [-1, 0, 0], d: 0.0085, L: 0.025, itens: [['S', 0.001, 0.095]] }, 'j38', rep); }
  // tira flexível entre braço e biela (braço gira, biela só anda)
  for (const [k, em] of [[1, [mat4(XI, 0, 0)]], [-1, [mat4(XM, 0, -M.corr), mat4(XM, 0, M.corr)]]]) {
    const y = k > 0 ? 0.047 : 0.032, xq = k > 0 ? 0.17 : 0.19; vivo(R, 'bi', 'aterramento', 'cobre', (e, a) => { const s = k > 0 && e.jid === 'j12' ? 1 : 1, p = gira(k * 0.046, 0.30, 0, a), p2 = gira(k * 0.048, 0.235, 0, a), p3 = gira(k * 0.062, 0.17, 0, a); void s; return [p, p2, p3, v3(k * 0.135, 0.125, 0).lerp(v3(p3.x + k * 0.06, 0.12, 0), 0.5), v3(k * (xq + 0.055), 0.095, 0), v3(k * (xq + 0.05), y + 0.012, 0), v3(k * xq, y, 0), v3(k * (xq - 0.055), y, 0)]; }, { r: 0.0018, seg: 34, escalaZ: 9, em });
  }
  fixar(R, 'bracoI', 'aterramento', { p: [0.0475, -L + 0.27, 0], u: [1, 0, 0], d: 0.0085, L: 0.025, itens: [['S', 0.002, 0.11]] }, 'j12', true); fixar(R, 'bielaF', 'aterramento', { p: [XI + 0.135, 0.048, 0], u: [0, 1, 0], d: 0.0085, L: 0.025, itens: [['S', 0.001, 0.12]] }, 'j12', true);
  for (const s of [-1, 1]) { fixar(R, s > 0 ? 'bracoS' : 'bracoN', 'aterramento', { p: [-0.0475, -L + 0.27, s * M.corr], u: [-1, 0, 0], d: 0.0085, L: 0.025, itens: [['S', 0.002, 0.1]] }); fixar(R, 'bielaF', 'aterramento', { p: [XM - 0.155, 0.033, s * M.corr], u: [0, 1, 0], d: 0.0085, L: 0.025, itens: [['S', 0.001, 0.1]] }); }
  // haste e cabo de descida
  for (const [x, z] of [[XM + 0.30, zMod('m', 10, 1)], [XI - 0.30, zMod('i', 10, 1)], [LUGAR.inv[0] + 0.85, 13.2], [LUGAR.smart[0] - 0.65, 13.2]]) { R.add('chao', 'aterramento', 'cobre', [cilindro(0.008, 0.42, x, 0.01, z, 'y', 12)]); R.add('chao', 'aterramento', 'latao', cx(x, 0.12, z, 0.030, 0.032, 0.026)); }
  for (const [x, z, k] of [[XM, zMod('m', 10, 1), 1], [XI, zMod('i', 10, 1), -1]]) R.add('chao', 'aterramento', 'cobre', [fio([[x + k * 0.068, 0.62, z - 0.02], [x + k * 0.085, 0.45, z - 0.02], [x + k * 0.10, 0.16, z - 0.015], [x + k * 0.20, 0.09, z], [x + k * 0.30, 0.12, z]], 0.005), cx(x + k * 0.0705, 0.63, z - 0.02, 0.004, 0.036, 0.018)]);
  R.add('chao', 'aterramento', 'cobre', [fio([[LUGAR.inv[0] + 0.50, 0.80, 13.12], [LUGAR.inv[0] + 0.62, 0.50, 13.14], [LUGAR.inv[0] + 0.66, 0.14, 13.16], [LUGAR.inv[0] + 0.85, 0.12, 13.2]], 0.005), fio([[LUGAR.smart[0] - 0.26, 0.98, 13.12], [LUGAR.smart[0] - 0.40, 0.6, 13.16], [LUGAR.smart[0] - 0.45, 0.13, 13.2], [LUGAR.smart[0] - 0.65, 0.12, 13.2]], 0.005)]);

  // ---------- estrutura e inversor ----------
  const tr = (l, [x, y, z]) => l.map((g) => g.translate(x, y, z)), I = LUGAR.inv, W = 1.04, HI = 0.64, D = 0.30, fz = D / 2;
  R.add('chao', 'inversor', 'galv', tr([...[-1, 1].flatMap((s) => [cx(s * 0.42, (0.42 - I[1] - 0.5) / 2, -0.24, 0.06, I[1] + 0.92, 0.05)]), ...[-0.20, 0.20].map((y) => cx(0, y, -0.195, 1.16, 0.045, 0.035)), cx(0, 0.50, 0.0, 1.30, 0.006, 0.66), ...[-1, 1].map((s) => cx(s * 0.42, 0.475, 0.0, 0.035, 0.045, 0.62))], I));
  R.add('chao', 'inversor', 'inversor', tr([caixaMacia(W, HI, D * 0.52, 0.05, 0.012, 'z').translate(0, 0, fz - D * 0.26)], I)); R.add('chao', 'inversor', 'escuro', tr([cx(0, 0.02, -0.075, W * 0.94, HI * 0.86, 0.10), ...Array.from({ length: 26 }, (_, i) => cx(-0.47 + i * 0.0376, 0.02, -0.12, 0.006, HI * 0.84, 0.09))], I));
  R.add('chao', 'inversor', 'escuro', tr([cx(0, -HI / 2 + 0.075, fz + 0.002, W - 0.06, 0.09, 0.006)], I)); R.add('chao', 'inversor', 'plastico', tr([...Array.from({ length: 16 }, (_, i) => cilindro(0.010, 0.040, -0.40 + i * 0.033, -HI / 2 - 0.018, 0.02 + (i % 2) * 0.05, 'y', 10)), cilindro(0.028, 0.05, 0.36, -HI / 2 - 0.02, 0.03, 'y', 18), cilindro(0.030, 0.03, -0.44, -HI / 2 + 0.075, fz + 0.016, 'z', 20)], I));
  R.add('chao', 'inversor', 'vermelhoB', tr([cx(-0.44, -HI / 2 + 0.075, fz + 0.035, 0.012, 0.045, 0.014)], I));
  const leds = R.malha(new THREE.Mesh(juntar(tr([0, 1, 2].map((i) => cilindro(0.009, 0.004, -0.06 + i * 0.06, 0.15, fz + 0.002, 'z', 16)), I)), R.mat('inversor', avulso('mostradorInv', new THREE.MeshStandardMaterial({ color: 0x0c3a1c, emissive: 0x1fd063, emissiveIntensity: 0.9 }), 0.5))), 'chao', 'inversor'); void leds;
  const placaT = (txt, w, h, p, id, op) => R.malha(new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(...p), R.mat(id, avulso('mostradorPl', new THREE.MeshStandardMaterial({ map: rotulo(txt, op), roughness: 0.6 }), 0.3))), op.pai || 'chao', id, '', { sombra: false });
  placaT(['INVERSOR'], 0.26, 0.065, [I[0] + 0.30, I[1] + 0.20, I[2] + fz + 0.003], 'inversor', { w: 512, h: 128, tam: 78, fundo: '#e3e5e3' });
  // cabos: ponta da fileira motora -> inversor; fileira irmã por eletroduto no chão; saída CA
  const zf = zMod('m', 10, 1) + 0.50; R.fimM = v3(XM, H, zf);
  vivo(R, 'est', 'mc4', 'cabo', (e, a) => { const p = gira(-0.07, -0.075, 0, a), q = gira(-0.09, -0.11, 0, a); return [v3(XM + p.x, H + p.y, zf - 0.25), v3(XM + q.x, H + q.y, zf + 0.02), v3(XM - 0.10, H - 0.34, zf + 0.30), v3(XM - 0.24, 0.80, zf + 0.68), v3(I[0] - 0.26, 0.66, I[2] - 0.10), v3(I[0] - 0.24, 0.72, I[2] + 0.02), v3(I[0] - 0.24, I[1] - HI / 2 - 0.03, I[2] + 0.02)]; }, { r: 0.012, seg: 44 });
  R.add('chao', 'mc4', 'cabo', [fio([[I[0] - 0.40, -0.05, 13.0], [I[0] - 0.40, 0.3, 13.02], [I[0] - 0.38, 0.62, 13.10], [I[0] - 0.36, I[1] - HI / 2 - 0.03, 13.17]], 0.012), fio([[XI - 0.09, H - 0.30, zMod('i', 10, 1)], [XI - 0.085, 0.8, zMod('i', 10, 1)], [XI - 0.085, 0.3, zMod('i', 10, 1)], [XI - 0.085, -0.05, zMod('i', 10, 1)]], 0.012)]); R.add('chao', 'inversor', 'polimero', [fio([[I[0] + 0.36, I[1] - HI / 2 - 0.04, 13.18], [I[0] + 0.36, 0.5, 13.18], [I[0] + 0.36, -0.05, 13.18]], 0.026, 12, 14)]);
  R.add('chao', 'mc4', 'polimero', [cilindro(0.022, 0.32, I[0] - 0.40, 0.12, 13.0, 'y', 14), cilindro(0.022, 0.32, XI - 0.085, 0.12, zMod('i', 10, 1), 'y', 14)]);

  // ---------- quadros com porta ----------
  R.portas = [];
  const quadro = (id, [x, y, z], w, h, d, titulo) => {
    const P = [x, y, z], e = 0.012; R.add('chao', id, 'galv', tr([cx(-w * 0.32, (-y - 0.45 + h * 0.4) / 2, -d / 2 - 0.03, 0.05, y + 0.45 + h * 0.4, 0.05), cx(w * 0.32, (-y - 0.45 + h * 0.4) / 2, -d / 2 - 0.03, 0.05, y + 0.45 + h * 0.4, 0.05)], P));
    R.add('chao', id, 'quadro', tr([cx(0, 0, -d / 2 + e / 2, w, h, e), cx(0, h / 2 - e / 2, 0, w, e, d), cx(0, -h / 2 + e / 2, 0, w, e, d), cx(-w / 2 + e / 2, 0, 0, e, h, d), cx(w / 2 - e / 2, 0, 0, e, h, d), por(cx(0, 0, 0, w + 0.10, 0.012, d + 0.14), 0, h / 2 + 0.035, 0.02, 0.10)], P)); R.add('chao', id, 'branco', tr([cx(0, 0, -d / 2 + 0.022, w * 0.86, h * 0.86, 0.004)], P));
    const g = new THREE.Group(); g.position.set(x - w / 2, y, z + d / 2 + 0.002); R.blocos.get('chao').g.add(g); R.portas.push(g); const T = { g };
    R.malha(new THREE.Mesh(juntar([caixaMacia(w, h, 0.022, 0.012, 0.003, 'z').translate(w / 2, 0, 0.011)]), R.mat(id, 'quadro')), T, id); R.malha(new THREE.Mesh(juntar([cilindro(0.016, 0.014, w - 0.05, 0, 0.029, 'z', 20), cx(w - 0.05, 0, 0.040, 0.012, 0.05, 0.012), ...[-1, 1].map((s) => cilindro(0.008, 0.07, -0.004, s * h * 0.33, 0.012, 'y', 10))]), R.mat(id, 'usinado')), T, id);
    placaT(titulo, w * 0.62, w * 0.62 * (titulo.length > 1 ? 0.5 : 0.3), [w / 2, h * 0.20, 0.0235], id, { pai: T, w: 512, h: titulo.length > 1 ? 256 : 154, tam: titulo.length > 1 ? 74 : 92 });
    R.add('chao', id, 'polimero', tr([-0.12, 0, 0.12].map((q) => cilindro(0.016, 0.03, q, -h / 2 - 0.012, 0, 'y', 12)), P)); return P;
  };
  const N = quadro('ncu', LUGAR.ncu, 0.50, 0.60, 0.22, ['NCU']), Sm = quadro('smartlogger', LUGAR.smart, 0.50, 0.60, 0.22, ['SMART', 'LOGGER']);
  // NCU por dentro, e mastro com antena
  R.add('chao', 'ncu', 'usinado', tr([cx(0, 0.10, -0.075, 0.40, 0.035, 0.008), cx(0, -0.12, -0.075, 0.40, 0.035, 0.008)], N)); R.add('chao', 'ncu', 'plastico', tr([cx(-0.09, 0.10, -0.035, 0.17, 0.12, 0.07), ...[0, 1, 2].map((i) => cx(0.075 + i * 0.022, 0.10, -0.040, 0.018, 0.085, 0.06)), cx(0.06, -0.12, -0.045, 0.12, 0.10, 0.05)], N)); R.add('chao', 'ncu', 'azul', tr([cx(-0.09, 0.135, 0.001, 0.15, 0.03, 0.002), ...Array.from({ length: 9 }, (_, i) => cx(-0.17 + i * 0.013, -0.12, -0.050, 0.011, 0.055, 0.04))], N));
  R.add('chao', 'ncu', 'galv', tr([cilindro(0.021, 2.55, 0.31, 0.28, -0.14, 'y', 16), cx(0.27, 0.15, -0.14, 0.09, 0.03, 0.02), cx(0.27, -0.2, -0.14, 0.09, 0.03, 0.02)], N)); R.add('chao', 'ncu', 'inversor', tr([cilindro(0.016, 0.62, 0.31, 1.86, -0.14, 'y', 16, 0.013), new THREE.SphereGeometry(0.0135, 12, 8).translate(0.31, 2.17, -0.14)], N)); R.add('chao', 'ncu', 'latao', tr([cilindro(0.019, 0.05, 0.31, 1.56, -0.14, 'y', 12)], N)); R.antenaNcu = v3(N[0] + 0.31, N[1] + 1.95, N[2] - 0.14);
  R.add('chao', 'ncu', 'cabo', tr([fio([[0.31, 1.53, -0.115], [0.335, 1.2, -0.115], [0.335, 0.3, -0.115], [0.33, -0.25, -0.115], [0.24, -0.40, -0.05], [0.12, -0.33, 0]], 0.005, 40)], N));
  // smartlogger por dentro
  R.add('chao', 'smartlogger', 'plastico', tr([cx(-0.02, 0.10, -0.045, 0.30, 0.09, 0.05), cx(0.10, -0.12, -0.045, 0.10, 0.10, 0.05)], Sm)); R.add('chao', 'smartlogger', 'usinado', tr([cx(0, -0.12, -0.080, 0.40, 0.035, 0.008)], Sm)); R.add('chao', 'smartlogger', 'azul', tr([cx(-0.02, 0.125, -0.0185, 0.27, 0.022, 0.002)], Sm)); R.add('chao', 'smartlogger', 'branco', tr([0, 1, 2].map((i) => cx(-0.13 + i * 0.04, -0.12, -0.050, 0.034, 0.085, 0.055)), Sm));
  R.add('chao', 'smartlogger', 'cabo', tr([fio([[-0.12, 0.055, -0.03], [-0.12, -0.03, -0.02], [-0.12, -0.2, -0.03], [-0.12, -0.30, 0]], 0.005), fio([[0.04, 0.055, -0.03], [0.03, -0.03, -0.01], [0.0, -0.2, -0.01], [0, -0.30, 0]], 0.005)], Sm));
  for (const [q, P] of [[0.12, N], [0, N], [-0.12, Sm], [0, Sm]]) R.add('chao', P === N ? 'ncu' : 'smartlogger', 'polimero', cilindro(0.014, P[1] - 0.25, P[0] + q, (P[1] - 0.33) / 2 - 0.02, P[2], 'y', 12));
  R.aoAplicar.push((e) => { R.portas.forEach((g) => { g.rotation.y = -1.95 * e.porta; }); }); void tela;
}
export { gira, fio };
