// Fluxos do transformador: energia entra pela BT e sai pela AT; fluxo magnético no núcleo; circulação do óleo.
import * as THREE from 'three';
import { CORES, comum } from '../materiais.js';
import { Fluxo } from '../fluxo.js';
import { v3, TAU } from '../geometria.js';
import { M } from './base.js';
import { NUC } from './interno.js';

export function fluxoTrafo(R) {
  const f = new Fluxo(), col = M.col, topo = M.tampa;
  const helice = (x, r, y0, y1, n, a0, ab) => { // espiras; na parte cortada do enrolamento a linha segue solta, para dar leitura
    const P = [], N = n * 14; for (let i = 0; i <= N; i++) { const a = a0 + (i / N) * n * TAU; P.push(v3(x + Math.cos(a) * r, y0 + (y1 - y0) * i / N, Math.sin(a) * r)); } return P; };
  const add = (cam, P, o) => f.add(cam, P, { passo: 0.62, vel: 1.3, ...o });
  // 1. BT (entra): cabo, barramento, bucha, enrolamento de baixo para cima e volta
  R.BT.forEach((P, i) => {
    const q = M.BT.x[i], d = R.lbt[i];
    add('secundario', [...[...R.BTcabos[i]].reverse(), ...[...P].reverse().slice(1), v3(q, topo + 0.3, M.BT.z), ...[...d].reverse()], { raio: 0.056, cor: CORES.secundario, seg: 170, fantasma: 0.5 });
    add('secundario', helice(col[i], 0.492, 2.74, 1.26, 5, -Math.PI / 2, 1), { raio: 0.018, cor: CORES.secundario, seg: 340, fantasma: 0.16 });
  });
  // 2. AT (sai): enrolamento, ligação, bucha, condutor
  col.forEach((x, i) => {
    add('primario', helice(x, 0.712, 1.26, 2.74, 5, Math.PI * 0.64, 1), { raio: 0.020, cor: CORES.primario, seg: 340, fantasma: 0.14 });
    add('primario', [...R.lat[i], v3(x, topo + 0.7, M.AT.z), v3(x, 5.4, M.AT.z), v3(x, R.ATtopo.y - 0.12, M.AT.z), v3(x, R.ATtopo.y, M.AT.z + 0.05), v3(x, R.ATtopo.y + 0.02, M.AT.z + 0.3), v3(x, R.ATtopo.y - 0.10, M.AT.z + 1.55)], { raio: 0.046, cor: CORES.primario, seg: 140, fantasma: 0.34 });
  });
  // 3. fluxo magnético: sobe por uma coluna e desce pela vizinha
  const laco = (xa, xb, z, r) => { const yb = (NUC.y0 + NUC.yb) / 2, yt = (NUC.yt + NUC.y1) / 2, L = [[xa, yb], [xa, yt], [xb, yt], [xb, yb]], P = [];
    for (let i = 0; i < 4; i++) { const a = L[i], b = L[(i + 1) % 4], d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const t of [r, d * 0.35, d * 0.65, d - r]) P.push(v3(a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d, z)); } return P; };
  for (const [xa, xb, k] of [[col[1] + 0.08, col[0], 0], [col[1] - 0.08, col[2], 0.4]]) for (const z of [0.262, -0.262]) add('magnetico', laco(xa, xb, z, 0.16), { raio: 0.030, cor: CORES.magnetico, passo: 0.5, vel: 1, fechado: true, defasagem: k, seg: 220, fantasma: 0.30 });
  // 4. óleo: sobe quente no tanque, desce esfriando nos radiadores
  const r = M.rad, YH = r.y1 - 0.22, YB = r.y0 + 0.16;
  for (const k of [1, -1]) for (const [n, i] of [1, 4, 7].entries()) {
    const x = r.x0 + i * r.p, a = 0.98, m = 2.42, it = add('oleo', [v3(x, 0.80, k * a), v3(x, 1.7, k * a), v3(x, 2.7, k * a), v3(x, 3.32, k * a), v3(x, YH, k * 1.22), v3(x, YH, k * 1.75), v3(x, YH, k * (m - 0.2)), v3(x, YH - 0.2, k * m), v3(x, 2.7, k * m), v3(x, 2.1, k * m), v3(x, YB + 0.2, k * m), v3(x, YB, k * (m - 0.2)), v3(x, YB, k * 1.75), v3(x, YB, k * 1.22), v3(x, YB - 0.25, k * a), v3(x, 0.95, k * a)], { raio: 0.036, cor: 0xff7a12, passo: 0.55, vel: 0.8, fechado: true, defasagem: n * 0.31, seg: 230, fantasma: 0.34, extra: { k } });
    it.g.traverse((o) => { const q = o.material; if (!q) return; // cor pela altura: frio embaixo, quente em cima
      q.vertexShader = 'varying float vAl;\n' + q.vertexShader.replace('void main(){', 'void main(){ vAl=smoothstep(1.0,3.35,position.y);');
      q.fragmentShader = 'varying float vAl;\n' + q.fragmentShader.replace('void main(){', 'void main(){ vec3 cQ=mix(vec3(.02,.42,.62),mix(vec3(.85,.62,.10),vec3(.93,.13,.01),smoothstep(.45,1.,vAl)),smoothstep(0.,.5,vAl));').replace(/uCor\*/g, 'cQ*'); });
  }
  // setas que caminham junto com os pulsos
  const cam = { primario: 0xc2300e, secundario: 0x0a7d46, magnetico: 0x1f4fc4, oleo: 0xffffff }, cone = new THREE.ConeGeometry(1, 2.3, 10).rotateX(Math.PI / 2), setas = [];
  for (const it of f.itens) { const L = it.u.uLen.value, n = Math.max(1, Math.round(L / 2.1)), T = [], P = []; const m = 160; for (let i = 0; i < m; i++) { P.push(it.curva.getPointAt(i / m)); T.push(it.curva.getTangentAt(i / m)); } it.setas = { n, P, T, m, u: 0, L, r: it.u.uR.value * (it.u.uR.value < 0.025 ? 2.4 : 1.95) }; }
  const total = f.itens.reduce((a, it) => a + it.setas.n, 0), mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95, toneMapped: false }), im = new THREE.InstancedMesh(cone, mat, total);
  im.frustumCulled = false; im.raycast = () => {}; im.renderOrder = 13; const c = new THREE.Color(), q = new THREE.Quaternion(), z = v3(0, 0, 1), mm = new THREE.Matrix4(), e = v3(1, 1, 1); f.grupo.add(im);
  im.setColorAt(0, c);
  const base = f.atualizar.bind(f);
  f.atualizar = (dt, int, vel) => {
    const vivo = base(dt, int, vel); let i = 0, algum = false;
    for (const it of f.itens) { const g = it.setas; g.u = (g.u + dt * it.vel * vel(it) * it.u.uPasso.value / g.L) % 1;
      for (let k = 0; k < g.n; k++, i++) { const t = (g.u + k / g.n) % 1, j = Math.floor(t * g.m), forte = it.int > 0.05 ? Math.min(1, it.int * 1.4) : 0, ponta = it.camada === 'magnetico' || it.camada === 'oleo' ? 1 : Math.min(1, t * 14, (1 - t) * 14);
        e.setScalar(g.r * forte * ponta + 1e-6); if (forte) algum = true; const a = g.P[j], b = g.P[(j + 1) % g.m], ff = t * g.m - j; mm.compose(j === g.m - 1 ? a : TMP.lerpVectors(a, b, ff), q.setFromUnitVectors(z, g.T[j]), e); im.setMatrixAt(i, mm);
        if (it.camada === 'oleo') { const h = Math.min(1, Math.max(0, (a.y - 1.0) / 2.35)); c.setRGB(0.05 + 0.9 * h, 0.45 - 0.30 * h * h, 0.62 * (1 - h)); } else c.setHex(cam[it.camada]); im.setColorAt(i, c); } }
    im.visible = algum && comum.uTermo.value < 0.5; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; return vivo;
  };
  return f;
}
const TMP = v3(0, 0, 0);
