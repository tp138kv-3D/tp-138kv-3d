// Ferramentas de geometria: superfícies de revolução com corte de verdade (faces fechadas), parafusos, tubos.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const TAU = Math.PI * 2;
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

/**
 * Varredura genérica de um perfil fechado.
 * perfil: [[a, b, s?]...] fechado (sem repetir o primeiro ponto). a = "para fora", b = "ao longo".
 * nj: número de passos; pos(a, b, s, j) → Vector3; fora(j) → direção "para fora"; eixo = direção "ao longo".
 * tampas: fecha as pontas da varredura com o próprio perfil (face de corte).
 * O resultado tem dois grupos de material: 0 superfície, 1 face de corte.
 */
export function varrer(perfil, nj, pos, fora, eixo, tampas) {
  let pts = perfil.map((p) => ({ a: p[0], b: p[1], s: p[2] || 0 }));
  if (THREE.ShapeUtils.area(pts.map((p) => new THREE.Vector2(p.a, p.b))) < 0) pts = pts.reverse();
  const n = pts.length;
  const P = [], N = [], U = [], I = [];
  const grade = [];
  for (let i = 0; i < n; i++) {
    const linha = [];
    for (let j = 0; j <= nj; j++) linha.push(pos(pts[i].a, pts[i].b, pts[i].s, j));
    grade.push(linha);
  }
  // normal de cada aresta do perfil em cada passo
  const normalAresta = (i, j) => {
    const k = (i + 1) % n;
    const e = grade[k][j].clone().sub(grade[i][j]);
    const j0 = Math.max(0, j - 1), j1 = Math.min(nj, j + 1);
    const fechado = !tampas;
    const m = (l) => fechado ? grade[l][(j + 1) % nj].clone().sub(grade[l][(j - 1 + nj) % nj]) : grade[l][j1].clone().sub(grade[l][j0]);
    const t = m(i).lengthSq() > m(k).lengthSq() ? m(i) : m(k);
    const nn = e.cross(t).normalize();
    const da = pts[k].a - pts[i].a, db = pts[k].b - pts[i].b;
    const ref = fora(j).clone().multiplyScalar(db).addScaledVector(eixo, -da);
    if (nn.dot(ref) < 0) nn.negate();
    if (nn.lengthSq() < 0.5) nn.copy(ref).normalize();
    return nn;
  };
  const NA = [];
  for (let i = 0; i < n; i++) { const l = []; for (let j = 0; j <= nj; j++) l.push(normalAresta(i, j)); NA.push(l); }
  const quina = (i, k) => { // ângulo entre arestas consecutivas do perfil
    const d = (q) => { const r = (q + 1) % n; return new THREE.Vector2(pts[r].a - pts[q].a, pts[r].b - pts[q].b).normalize(); };
    return d(i).dot(d(k)) < 0.76;
  };
  let comp = 0;
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n, ant = (i - 1 + n) % n;
    const c = Math.hypot(pts[k].a - pts[i].a, pts[k].b - pts[i].b);
    if (pts[i].a < 1e-6 && pts[k].a < 1e-6 && !pos.semEixo) { comp += c; continue; } // aresta sobre o eixo
    const q0 = quina(ant, i), q1 = quina(i, k);
    const base = P.length / 3;
    for (let j = 0; j <= nj; j++) {
      const n0 = q0 ? NA[i][j] : NA[i][j].clone().add(NA[ant][j]).normalize();
      const n1 = q1 ? NA[i][j] : NA[i][j].clone().add(NA[k][j]).normalize();
      P.push(...grade[i][j].toArray(), ...grade[k][j].toArray());
      N.push(...n0.toArray(), ...n1.toArray());
      U.push(j / nj, comp, j / nj, comp + c);
    }
    for (let j = 0; j < nj; j++) {
      const a = base + j * 2, b = a + 1, d = a + 2, e = a + 3;
      const pa = grade[i][j], pb = grade[k][j], pd = grade[i][j + 1], pe = grade[k][j + 1];
      let fn = pb.clone().sub(pa).cross(pd.clone().sub(pa));
      if (fn.lengthSq() < 1e-18) fn = pe.clone().sub(pb).cross(pd.clone().sub(pb));
      const certo = fn.dot(NA[i][j]) > 0;
      if (pa.distanceToSquared(pd) > 1e-14) I.push(...(certo ? [a, b, d] : [a, d, b]));
      if (pb.distanceToSquared(pe) > 1e-14) I.push(...(certo ? [b, e, d] : [b, d, e]));
    }
    comp += c;
  }
  const nSup = I.length;
  if (tampas) {
    const contorno = pts.map((p) => new THREE.Vector2(p.a, p.b));
    const tri = THREE.ShapeUtils.triangulateShape(contorno, []);
    for (const j of [0, nj]) {
      const base = P.length / 3;
      const viz = j === 0 ? 1 : nj - 1;
      let dir = v3(0, 0, 0);
      let melhor = 0;
      for (let i = 0; i < n; i++) { const d = grade[i][j].clone().sub(grade[i][viz]); if (d.lengthSq() > melhor) { melhor = d.lengthSq(); dir = d; } }
      dir.addScaledVector(fora(j), -dir.dot(fora(j))).addScaledVector(eixo, -dir.dot(eixo)).normalize();
      for (let i = 0; i < n; i++) { P.push(...grade[i][j].toArray()); N.push(...dir.toArray()); U.push(pts[i].a, pts[i].b); }
      for (const t of tri) {
        const [a, b, c] = t.map((q) => grade[q][j]);
        const f = b.clone().sub(a).cross(c.clone().sub(a)).dot(dir) > 0;
        I.push(base + t[0], base + t[f ? 1 : 2], base + t[f ? 2 : 1]);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.addGroup(0, nSup, 0);
  if (I.length > nSup) g.addGroup(nSup, I.length - nSup, 1);
  g.userData.nSup = nSup;
  return g;
}

/** Revolução em torno de Y. Perfil em (raio, altura, quadratura 0..1). Ângulo 0 = +X, PI/2 = +Z. */
export function revolver(perfil, { seg = 64, de = 0, ate = TAU, folga = 0 } = {}) {
  const total = ate - de;
  const inteiro = Math.abs(total - TAU) < 1e-6;
  const a0 = de + (inteiro ? 0 : folga), a1 = ate - (inteiro ? 0 : folga);
  const nj = Math.max(3, Math.round((seg * total) / TAU));
  const ang = (j) => a0 + ((a1 - a0) * j) / nj;
  const pos = (r, y, s, j) => {
    const t = ang(j), c = Math.cos(t), z = Math.sin(t);
    let R = r;
    if (s > 0) { const e = 2 / (1 - s * 0.8); R = r / Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(z), e), 1 / e); }
    return v3(R * c, y, R * z);
  };
  return varrer(perfil, nj, pos, (j) => v3(Math.cos(ang(j)), 0, Math.sin(ang(j))), v3(0, 1, 0), !inteiro);
}

/** Peça de revolução dividida: 3/4 fixos + 1/4 (x>0, z>0) removível no corte. */
export function revolverDividido(perfil, op = {}) {
  return {
    fixo: revolver(perfil, { ...op, de: Math.PI / 2, ate: TAU }),
    quarto: revolver(perfil, { ...op, de: 0, ate: Math.PI / 2 }),
  };
}

/** Bobina enrolada na perna horizontal do núcleo (eixo X), com seção retangular arredondada. Perfil em (d, x). */
export function bobina(perfil, { a, b, cy, arco = 8, metade = false }) {
  const L = [];
  const cant = (sy, sz, inv) => { for (let i = 0; i <= arco; i++) { const f = ((inv ? arco - i : i) / arco) * Math.PI / 2; L.push([sy * a, sz * b, sy * Math.cos(f), sz * Math.sin(f)]); } };
  L.push([a, 0, 1, 0]);
  cant(1, -1, false); cant(-1, -1, true);
  L.push([-a, 0, -1, 0]);
  if (!metade) { cant(-1, 1, false); cant(1, 1, true); L.push([a, 0, 1, 0]); }
  const pos = (d, x, s, j) => { const q = L[j]; return v3(x, cy + q[0] + d * q[2], q[1] + d * q[3]); };
  pos.semEixo = true;
  return varrer(perfil, L.length - 1, pos, (j) => v3(0, L[j][2], L[j][3]), v3(1, 0, 0), metade);
}

/** Caixa entre dois cantos, com uv em metros. */
export function caixa(x0, y0, z0, x1, y1, z1) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(n.getY(i)) > 0.5) u.setXY(i, p.getX(i), p.getZ(i));
    else if (Math.abs(n.getX(i)) > 0.5) u.setXY(i, p.getZ(i), p.getY(i));
    else u.setXY(i, p.getX(i), p.getY(i));
  }
  g.clearGroups();
  return g;
}

/** Caixa com cantos arredondados (extrusão com chanfro). Eixo de extrusão: 'x' | 'y' | 'z'. */
export function caixaMacia(lx, ly, lz, r = 0.02, ch = 0.006, eixo = 'z') {
  const [w, h, d] = eixo === 'x' ? [lz, ly, lx] : eixo === 'y' ? [lx, lz, ly] : [lx, ly, lz];
  const s = retArred(w - 2 * ch, h - 2 * ch, Math.max(0.001, r - ch));
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * ch, bevelEnabled: ch > 0, bevelThickness: ch, bevelSize: ch, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -(d - 2 * ch) / 2);
  if (eixo === 'x') g.rotateY(Math.PI / 2);
  if (eixo === 'y') g.rotateX(-Math.PI / 2);
  g.clearGroups();
  return g;
}
export function retArred(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

/** Parafuso sextavado com arruela, apontando para +Y, assentado em y=0. */
export function parafuso(r = 0.011, h = 0.009, porca = false) {
  const l = [new THREE.CylinderGeometry(r * 1.35, r * 1.35, h * 0.25, 14).translate(0, h * 0.125, 0), new THREE.CylinderGeometry(r * 0.96, r, h, 6).translate(0, h * 0.75, 0)];
  if (porca) l.push(new THREE.CylinderGeometry(r * 0.5, r * 0.5, h * 0.9, 8).translate(0, h * 1.6, 0));
  return juntar(l);
}

export function cilindro(r, h, x = 0, y = 0, z = 0, eixo = 'y', seg = 24, r2 = r) {
  const g = new THREE.CylinderGeometry(r2, r, h, seg);
  if (eixo === 'x') g.rotateZ(-Math.PI / 2);
  if (eixo === 'z') g.rotateX(Math.PI / 2);
  return g.translate(x, y, z);
}
export function torno(pts, seg = 32) { // LatheGeometry simples, perfil aberto
  return new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg);
}
export function tubo(pontos, r, seg = 40, rad = 8, tensao = 0.5) {
  const c = new THREE.CatmullRomCurve3(pontos, false, 'catmullrom', tensao);
  return new THREE.TubeGeometry(c, seg, r, rad, false);
}
/** Barra reta entre dois pontos (seção redonda ou quadrada). */
export function barra(a, b, r, seg = 8) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), seg, 1, false);
  if (seg === 4) g.rotateY(Math.PI / 4);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()));
  return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}
export function por(g, x, y, z, rx = 0, ry = 0, rz = 0) {
  return g.applyMatrix4(new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), v3(1, 1, 1)));
}

function normalizar(g) {
  if (!g.index) { const n = g.attributes.position.count, i = new Uint32Array(n); for (let k = 0; k < n; k++) i[k] = k; g.setIndex(new THREE.BufferAttribute(i, 1)); }
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  return g;
}
export function juntar(lista) {
  const l = lista.map((g) => { const c = normalizar(g); c.clearGroups(); return c; });
  return l.length === 1 ? l[0] : mergeGeometries(l, false);
}

/** Perfil de isolador com saias alternadas (externo), de y0 a y1. Saias com pingadeira inclinada. */
export function perfilSaias({ rNucleo, rGrande, rPequena, y0, y1, yPrim, yUlt, n }) {
  const p = [[rNucleo, y0]];
  const passo = (yUlt - yPrim) / (n - 1);
  for (let i = 0; i < n; i++) {
    const y = yPrim + i * passo, R = i % 2 === 0 ? rGrande : rPequena, w = R - rNucleo;
    p.push([rNucleo, y - passo * 0.26], [rNucleo + w * 0.12, y - passo * 0.2], [rNucleo + w * 0.55, y - passo * 0.13],
      [R - 0.003, y - passo * 0.15], [R, y - passo * 0.07], [R - 0.004, y + passo * 0.0],
      [rNucleo + w * 0.5, y + passo * 0.2], [rNucleo + w * 0.12, y + passo * 0.42], [rNucleo, y + passo * 0.52]);
  }
  p.push([rNucleo, y1]);
  return p;
}
