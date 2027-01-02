// Energia da PCS: entradas dos inversores, baixa tensão, média tensão e serviço auxiliar. Caminhos didáticos.
import * as THREE from 'three';
import { comum } from '../materiais.js';
import { Fluxo } from '../fluxo.js';
import { QG, TR, MT, Y0, v3 } from './base.js';
import { BR, FU } from './qgbt.js';
import { balao } from './materiais.js';

export const CAMADAS = ['entradas', 'bt', 'mt', 'aux'], COR = { entradas: 0xf08a00, bt: 0xe0281a, mt: 0x8a3fd0, aux: 0x1c8f4e };
const mudo = (o) => { o.raycast = () => {}; return o; };
export function criarFluxos(R) {
  const f = new Fluxo(), itens = [], cone = new THREE.ConeGeometry(1, 2.4, 12).rotateX(Math.PI / 2), Y = (y) => Y0 + y; R.raiz.add(f.grupo);
  const add = (cam, grupo, P, o = {}) => { const cor = COR[cam], it = f.add(cam, P.map((p) => v3(...p)), { raio: 0.022, cor, passo: 0.45, vel: 1.1, fantasma: 0.45, pxMax: 1.7, raioMin: 0.006, ...o }), n = Math.max(1, Math.round(it.u.uLen.value / 0.8)), im = mudo(new THREE.InstancedMesh(cone, new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(0.85), transparent: true, opacity: 0.96, toneMapped: false, depthTest: false }), n)); im.frustumCulled = false; im.renderOrder = 13; f.grupo.add(im); const m = 120, PP = [], TT = []; for (let i = 0; i <= m; i++) { PP.push(it.curva.getPointAt(i / m)); TT.push(it.curva.getTangentAt(i / m)); } it.st = { im, n, u: o.defasagem || 0, r: o.seta || 0.055, PP, TT, m }; it.grupo = grupo; itens.push(it); };
  const xf = (g) => (QG.c[g === 1 ? 1 : 3] + QG.c[g === 1 ? 2 : 4]) / 2, yb = Y(1.93), zb = -0.35, xt = TR.x;
  for (const g of [1, 2]) {
    const x = xf(g), q = g === 1 ? BR.Q1 : BR.Q2; for (const [s, d] of [[1, -0.26], [1, 0.26], [-1, 0]]) { const z = s > 0 ? FU.z : QG.z0 + 0.13; add('entradas', g, [[x + d, 0.03, s * 2.35], [x + d, 0.10, s * 1.75], [x + d, 0.30, s * 1.35], [x + d, 0.55, z + s * 0.35], [x + d, Y(0.35), z - s * 0.04], [x + d, FU.y[2], z + s * 0.05], [x + d, FU.y[0], z + s * 0.05], [x + d, Y(1.72), z - s * 0.03], [x + d * 0.5, yb, zb]], { defasagem: 0.3 * (d + 0.3) }); }
    add('bt', g, [[x, yb, zb], [(x + q) / 2, yb + 0.02, zb], [q + 0.05, yb - 0.04, zb], [q, Y(1.55), zb], [q, Y(1.02), zb], [q, BR.y + 0.14, BR.z - 0.05], [q, BR.y - 0.12, BR.z - 0.05], [q + 0.16, Y(0.55), zb - 0.1], [q + 0.30, Y(0.9), zb - 0.16], [q + 0.30, Y(1.6), zb - 0.16], [q + 0.45, Y(1.86), g === 1 ? -0.50 : -0.20], [QG.x1 - 0.2, 2.50, g === 1 ? -0.34 : 0], [0.1, 2.52, g === 1 ? -0.24 : 0.16], [xt - 0.62, 2.50, g === 1 ? -0.22 : 0.18], [xt - (g === 1 ? 0.5 : 0), 2.28, 0.17], [xt - (g === 1 ? 0.5 : 0), 1.7, 0.18]], { defasagem: g * 0.2 });
  }
  const xa = xt + TR.w / 2, Wm = (x, y, z) => [MT.x + z, y, -x]; // ponto do painel de MT em coordenadas do skid
  add('mt', 'trafo', [[xt, 1.5, 0.26], [xt, 2.2, 0.26], [xt + 0.2, 2.60, 0.10], [xa + 0.05, 2.52, 0], [xa + 0.17, 2.30, 0], [xa + 0.17, 1.6, 0], [xa + 0.17, 1.0, 0], [xa + 0.25, 0.66, 0], [xa + 0.7, 0.42, -0.1], [3.7, 0.40, -0.40], Wm(MT.m * 1.04, 0.50, -0.17), Wm(MT.m * 1.04, Y(0.35), -0.13), Wm(MT.m * 1.04, Y(0.62), -0.13), Wm(MT.m, Y(1.0), -0.30), Wm(MT.m, Y(1.49), -0.45), Wm(0.28, Y(1.50), -0.45), Wm(0.02, Y(1.49), -0.45)], { raio: 0.018 });
  add('mt', 'rede', [Wm(0, Y(1.49), -0.45), Wm(0, Y(1.0), -0.30), Wm(0, Y(0.62), -0.13), Wm(0, Y(0.35), -0.13), Wm(0, 0.50, -0.10), Wm(0, 0.12, 0.35), Wm(0, 0.05, 0.75), Wm(0, 0.03, 1.5)], { raio: 0.018, defasagem: 0.4 });
  add('mt', 'mv1', [Wm(0, Y(1.49), -0.45), Wm(-0.28, Y(1.50), -0.45), Wm(-MT.m, Y(1.49), -0.45), Wm(-MT.m, Y(1.0), -0.30), Wm(-MT.m, Y(0.62), -0.13), Wm(-MT.m, Y(0.35), -0.13), Wm(-MT.m, 0.50, -0.10), Wm(-MT.m, 0.12, 0.35), Wm(-MT.m, 0.05, 0.75), Wm(-MT.m, 0.03, 1.5)], { raio: 0.018, defasagem: 0.2 });
  add('aux', 'aux', [[-0.8, yb, zb], [-0.52, Y(1.5), 0.1], [-0.52, Y(0.4), 0.28], [-0.62, Y(0.06), 0.42], [-0.62, Y(0.06), 0.75], [-0.40, Y(0.28), 0.92], [-0.30, Y(0.10), 0.62], [-0.7, Y(0.05), 0.42], [-1.6, Y(0.08), 0.24], [-3.0, Y(0.08), 0.24], [-3.6, Y(0.16), 0.20], [-3.55, Y(1.15), 0.02], [-3.9, Y(1.20), 0.02]], { raio: 0.014, seta: 0.040 });
  const let_ = [[['INVERSORES', '40 entradas'], [-1.0, 0.35, 2.15], 'entradas', 1.25], ['BAIXA TENSÃO', [-2.4, 3.28, 0.5], 'bt', 1.25], ['MÉDIA TENSÃO', [3.7, 3.35, 0.2], 'mt', 1.25], ['AUXILIARES', [-0.35, 1.42, 1.0], 'aux', 0.95], ['REDE', [5.7, 0.42, 0.3], 'mt', 0.75]].map(([t, p, c, l]) => { const o = balao(t, { larg: l, tam: 64 }); o.position.set(...p); o.visible = false; o.userData.c = c; R.raiz.add(o); return o; });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = v3(0, 0, 0), zz = v3(0, 0, 1), p = v3(0, 0, 0);
  return { itens,
    atualizar(dt, { peso, vel, calmo, letras }) {
      const vivo = f.atualizar(calmo ? 0.2 : dt, peso, calmo ? () => 0 : vel), some = comum.uTermo.value > 0.5;
      for (const it of itens) { const s = it.st; s.im.visible = it.int > 0.04 && !some; if (!s.im.visible) continue; if (!calmo) s.u = (s.u + dt * it.vel * vel(it) * it.u.uPasso.value / it.u.uLen.value) % 1; const T = s.r * Math.min(1, it.int * 1.4);
        for (let k = 0; k < s.n; k++) { const t = (s.u + (k + 0.5) / s.n) % 1, i = Math.min(s.m - 1, Math.floor(t * s.m)), b = Math.min(1, t * 12, (1 - t) * 12); p.lerpVectors(s.PP[i], s.PP[i + 1], t * s.m - i); e3.setScalar(T * b + 1e-6); s.im.setMatrixAt(k, m4.compose(p, q.setFromUnitVectors(zz, s.TT[i]), e3)); } s.im.instanceMatrix.needsUpdate = true; }
      for (const o of let_) { const c = o.userData.c; o.visible = letras && !some && itens.some((it) => it.camada === c && it.int > 0.1); } return vivo && !calmo;
    } };
}
