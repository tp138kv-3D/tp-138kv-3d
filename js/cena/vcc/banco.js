// Banco de baterias: 60 elementos deitados, em serpentina, na estante de dois módulos, com interligações, saídas, régua e placa.
import * as THREE from 'three';
import { B, LIGACOES, xCol, yFil, elemento, polo, mat4, cx, macia, fio, face, recorte, sext, v3, juntar, por, cilindro, caixaMacia, torno, retArred, TAU } from './base.js';
import { tela, etiqueta, escrever, atlas } from './materiais.js';

export const TOPO = { regua: 1.70, cabo: 1.785 }, BANDEJA = { y: 2.235, zp: -0.47, zn: -0.42, x0: -2.56, x1: 2.12 };
const disco = (pts, seg = 20) => torno(pts, seg).rotateX(Math.PI / 2); // perfil [raio, altura] com a altura em +Z

// ---------- texturas da face ----------
const PX = 4654, FW = 768, FH = 1024;
function texFace() {
  return tela(FW, FH, (g) => {
    const X = (x) => (x + B.w / 2) * PX, Y = (y) => (B.h / 2 - y) * PX, cartao = (x0, y0, x1, y1, fundo, l, op) => { const x = X(x0), y = Y(y0), w = (x1 - x0) * PX, h = (y0 - y1) * PX; g.fillStyle = fundo; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(20,24,26,.55)'; g.lineWidth = 2; g.strokeRect(x, y, w, h); escrever(g, l, x + 4, y + 3, w - 8, h - 6, op); };
    cartao(-0.0790, 0.036, -0.0265, -0.030, '#fbfaf4', [['13HR-430', 1.32], ['2 V', 1.15], ['430 Ah', 1.15], ['10 h a 25 °C', 0.9], ['CHUMBO-ÁCIDA', 0.72], ['FAB. 06/2021', 0.8]], { tam: 42 });
    cartao(0.0265, 0.030, 0.0790, 0.003, '#fbfaf4', [['TORQUE', 1], ['10 à 12 Nm', 1.12]], { tam: 46 });
    cartao(0.0265, -0.003, 0.0790, -0.036, '#f7cf2a', [['NÃO REMOVA', 1], ['A(S) VÁLVULA(S)', 1]], { tam: 40 });
  }, { aniso: 16 });
}
const texValvula = () => tela(384, 384, (g, w) => {
  const c = w / 2; g.fillStyle = '#1d1e1e'; g.fillRect(0, 0, w, w); g.strokeStyle = '#3d4040'; g.lineWidth = 7; g.beginPath(); g.arc(c, c, 172, 0, 7); g.stroke(); g.beginPath(); g.arc(c, c, 92, 0, 7); g.stroke(); g.fillStyle = '#0c0d0d'; g.fillRect(c - 66, c - 15, 132, 30);
  g.fillStyle = '#e6e6de'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 48px Arial,"Liberation Sans",sans-serif';
  const arco = (s, a0, passo, vira) => [...s].forEach((l, i) => { const a = a0 + i * passo; g.save(); g.translate(c + Math.cos(a) * 132, c + Math.sin(a) * 132); g.rotate(a + (vira ? -Math.PI / 2 : Math.PI / 2)); g.fillText(l, 0, 0); g.restore(); });
  const t1 = 'NÃO ABRIR', t2 = 'DO NOT OPEN', p = 0.275; arco(t1, -Math.PI / 2 - p * (t1.length - 1) / 2, p); arco(t2, Math.PI / 2 + p * (t2.length - 1) / 2, -p, true);
}, { aniso: 16 });
const texPlacaBanco = () => tela(1400, 1000, (g, W, H) => {
  const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#dfe3e4'); q.addColorStop(0.5, '#f5f7f6'); q.addColorStop(1, '#d2d7d8'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.strokeStyle = '#14181a'; g.lineWidth = 8; g.strokeRect(16, 16, W - 32, H - 32);
  g.fillStyle = '#14181a'; g.fillRect(16, 16, W - 32, 128); escrever(g, [['BANCO DE BATERIAS', 1], ['réplica didática da placa', 0.52, 'normal']], 16, 16, W - 32, 128, { cor: '#ffffff', tam: 62 });
  const L = [['TIPO', '13HR-430'], ['ELEMENTOS', '60, série 001 a 060'], ['TENSÃO NOMINAL', '125 Vcc'], ['TENSÃO DE FLUTUAÇÃO', '136,2 Vcc'], ['DENSIDADE', 'N/A'], ['CAPACIDADE', null], ['TENSÃO DE CARGA', null], ['TENSÃO FINAL DE DESCARGA', null], ['CORRENTE DE CARGA', null], ['FABRICAÇÃO (MÊS/ANO)', ''], ['DATA DE INSTALAÇÃO', '']], h = (H - 144 - 30) / L.length;
  L.forEach(([a, b], i) => { const y = 148 + i * h; g.strokeStyle = 'rgba(20,24,26,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, y + h); g.lineTo(W - 30, y + h); g.stroke(); escrever(g, [a], 34, y, 560, h, { tam: 36, al: 'left' }); if (b) escrever(g, [b], 610, y, 750, h, { tam: 46, al: 'left' }); else if (b === null) escrever(g, [['ilegível na foto, conferir na placa', 1, 'italic']], 610, y, 750, h, { tam: 36, al: 'left', cor: '#7a2a1a' }); });
  g.beginPath(); g.moveTo(600, 148); g.lineTo(600, H - 26); g.stroke();
}, { aniso: 16 });

/** bloco de cantos redondos, de z = 0 a z = d, leve para repetir 60 vezes */
const pilha = (w, h, d, r, ch, seg) => new THREE.ExtrudeGeometry(retArred(w - 2 * ch, h - 2 * ch, r - ch), { depth: d - ch, bevelEnabled: ch > 0, bevelThickness: ch, bevelSize: ch, bevelSegments: 2, curveSegments: seg });
/** quanto a face estufada avança no ponto (x, y), medido do centro do elemento */
export const bojo = (x, y) => 0.0165 * Math.pow(Math.max(0, (1 - Math.pow(x / (B.w / 2), 2)) * (1 - Math.pow(y / (B.h / 2), 2))), 0.8);
// ---------- geometrias que se repetem ----------
export const G = {
  corpo: () => pilha(B.w, B.h, B.d - 0.045, 0.014, 0, 4).translate(0, 0, -B.d),
  tampa: () => pilha(B.w + 0.003, B.h + 0.003, 0.0442, 0.018, 0.005, 5).translate(0, 0, -0.0445),
  /** anel colorido em volta do polo */
  anel: () => disco([[0.0285, 0], [0.0285, 0.0022], [0.0268, 0.0042], [0.0195, 0.0042]], 32),
  /** polo de chumbo, terminal do cabo, arruela, porca 5/16" e ponta do prisioneiro */
  poloMontado: () => juntar([disco([[0.0185, 0], [0.0185, 0.006], [0.0165, 0.008], [0, 0.008]], 20), disco([[0.0138, 0.008], [0.0138, 0.0108], [0, 0.0108]], 18), disco([[0.0100, 0.0108], [0.0100, 0.0124], [0, 0.0124]], 16), sext(0.0078, 0.0068, 0, 0, 0.0158), cilindro(0.0040, 0.006, 0, 0, 0.0220, 'z', 10)]),
  valvula: () => juntar([disco([[0.0235, 0], [0.0235, 0.003], [0.0205, 0.005], [0.0205, 0.0105], [0.0190, 0.0120]], 24), ...Array.from({ length: 8 }, (_, i) => cx(0.0207, 0, 0.0075, 0.0022, 0.005, 0.006).rotateZ(i * TAU / 8))]),
  /** capa de borracha em L: tampa sobre a porca e manga no sentido +Y */
  capa: () => juntar([disco([[0.0188, 0.0052], [0.0188, 0.0270], [0.0165, 0.0305], [0, 0.0315]], 16), new THREE.CylinderGeometry(0.0100, 0.0112, 0.030, 11, 1, true).translate(0, 0.0295, 0.0165), cilindro(0.0118, 0.004, 0, 0.0440, 0.0165, 'y', 11)]),
  mais: () => juntar([cx(0, 0, 0.0014, 0.020, 0.0052, 0.0028), cx(0, 0, 0.0014, 0.0052, 0.020, 0.0028)]), menos: () => cx(0, 0, 0.0014, 0.020, 0.0052, 0.0028),
};
const ZERO = new THREE.Matrix4().makeScale(1e-6, 1e-6, 1e-6);

export function criarBanco(R) {
  const E = Array.from({ length: 60 }, (_, i) => elemento(i + 1)), ms = E.map((e) => mat4(e.x, e.y, 0)), add = (id, mt, g, z = '', op) => R.add('mundo', id, mt, g, z, op);
  const P = E.flatMap((e) => ['+', '-'].map((s) => polo(e.n, s))), pm = (l) => l.map((p) => mat4(p.x, p.y, 0)), pos = P.filter((p) => p.sinal === '+'), neg = P.filter((p) => p.sinal === '-');
  // ---------- elementos ----------
  const corpo = R.inst('mundo', 'elemento', 'vaso', G.corpo(), ms), tampa = R.inst('mundo', 'elemento', 'tampaB', G.tampa(), ms), tf = texFace(), tv = texValvula(), sobre = R.inst('mundo', 'elemento', etiqueta('etiqueta', tf, { transparente: true }), face(0, 0, 0.0012, B.w, B.h), ms, '', { sombra: false });
  for (const o of [corpo, tampa]) { for (let i = 0; i < 60; i++) o.setColorAt(i, BRANCO); }
  const [tn, un] = atlas(E, { cols: 10, w: 200, h: 116, pinta: (g, e, w, h) => { g.fillStyle = '#26292a'; g.fillRect(0, 0, w, h); escrever(g, [String(e.n).padStart(3, '0')], 0, 4, w, h, { cor: '#ffffff', tam: 102 }); } });
  const numeros = R.malha(new THREE.Mesh(juntar(E.map((e, i) => recorte(face(e.x + 0.0555, e.y + 0.0945, 0.0020, 0.040, 0.0232), ...un[i]))), R.mat('elemento', etiqueta('numero', tn, { brilho: 0.25 }))), 'mundo', 'elemento', '', { sombra: false });
  const sinais = [R.inst('mundo', 'polos', 'relevo', G.mais(), pos.map((p) => mat4(p.x - 0.043, p.y, 0)), '', { sombra: false }), R.inst('mundo', 'polos', 'relevo', G.menos(), neg.map((p) => mat4(p.x - 0.043, p.y, 0)), '', { sombra: false })];
  const aneis = [R.inst('mundo', 'polos', 'anelV', G.anel(), pm(pos), '', { sombra: false }), R.inst('mundo', 'polos', 'anelP', G.anel(), pm(neg), '', { sombra: false })];
  const bornes = R.inst('mundo', 'polos', 'estanho', G.poloMontado(), pm(P), '', { sombra: false }), nuAlem = [[1, '+'], [60, '-']]; // só os polos sem capa são desenhados
  const valv = R.inst('mundo', 'valvula', 'valvula', G.valvula(), ms), vface = R.inst('mundo', 'valvula', etiqueta('mostradorV', tv, { brilho: 0.10 }), new THREE.CircleGeometry(0.0186, 28).translate(0, 0, 0.0122), ms, '', { sombra: false });
  // ---------- interligações ----------
  const lv = LIGACOES.filter((l) => l.vertical), lh = LIGACOES.filter((l) => !l.vertical), cabo = (L, arco) => fio([[0, 0.040, 0.0165], [0, L * 0.35, 0.0165 + arco], [0, L * 0.65, 0.0165 + arco], [0, L - 0.040, 0.0165]], 0.0078, 6, 8), giro = (a, b) => Math.atan2(-(b.x - a.x), b.y - a.y);
  for (const L of [...new Set(LIGACOES.map((l) => l.L.toFixed(4)))]) { const l = LIGACOES.filter((q) => q.L.toFixed(4) === L); R.inst('mundo', 'interligacao', 'cabo', cabo(+L, +L > 0.15 ? 0.006 : 0.002), l.map((q) => mat4(q.a.x, q.a.y, 0, 0, 0, giro(q.a, q.b)))); }
  const mc = LIGACOES.flatMap((l) => [mat4(l.a.x, l.a.y, 0, 0, 0, giro(l.a, l.b)), mat4(l.b.x, l.b.y, 0, 0, 0, giro(l.b, l.a))]), capas = R.inst('mundo', 'interligacao', 'capa', G.capa(), mc);
  // terminal do cabo à vista, para os polos que ficam sem a capa
  const nuMetal = R.inst('mundo', 'interligacao', 'estanho', juntar([macia(0, 0.011, 0.0100, 0.017, 0.030, 0.0026, 0.006, 0.0005), new THREE.CylinderGeometry(0.0086, 0.0086, 0.018, 14).translate(0, 0.0300, 0.0150)]), mc.slice(), '', { sombra: false }), nuCabo = R.inst('mundo', 'interligacao', 'cabo', new THREE.CylinderGeometry(0.0078, 0.0078, 0.014, 12).translate(0, 0.0440, 0.0160), mc.slice(), '', { sombra: false }); nuMetal.count = nuCabo.count = 0;
  const iCapa = (n, s) => (s === '-' ? (n <= 59 ? 2 * (n - 1) : -1) : n >= 2 ? 2 * (n - 2) + 1 : -1); let semCapa = '';
  // ---------- estante: dois módulos, montante central, seis níveis ----------
  const xu = [B.x0 + 0.0225, (xCol(5) + xCol(6)) / 2, B.x1 - 0.0225], zu = [-0.032, -0.395], yT = 1.735, mod = [[xu[0] + 0.0225, xu[1] - 0.0225], [xu[1] + 0.0225, xu[2] - 0.0225]], paraf = [];
  for (const x of xu) for (const z of zu) { add('estante', 'estante', [cx(x, (B.pe + yT) / 2, z, 0.045, yT - B.pe, 0.006).translate(0, 0, z > -0.2 ? 0.018 : -0.018), cx(x - 0.0195, (B.pe + yT) / 2, z, 0.006, yT - B.pe, 0.036), cx(x + 0.0195, (B.pe + yT) / 2, z, 0.006, yT - B.pe, 0.036), cx(x, B.pe + 0.004, z, 0.07, 0.008, 0.07)]); }
  for (let f = 1; f <= 6; f++) { const y = yFil(f) - B.h / 2 - 0.0148; for (const [a, b] of mod) { for (const z of [-0.030, -0.395]) add('estante', 'estante', [cx((a + b) / 2, y, z, b - a, 0.026, 0.034)]); for (let c = 0; c < 5; c++) void c; } for (const x of xu) { add('estante', 'estante', cx(x, y, -0.213, 0.030, 0.024, 0.33)); for (const s of x === xu[1] ? [-1, 1] : [0]) paraf.push([x + s * 0.011, y, -0.011]); } }
  for (const x of [xu[0] - 0.024, xu[2] + 0.024]) for (const [y0, y1] of [[0.18, 0.86], [0.86, 1.60]]) { const L = Math.hypot(y1 - y0, 0.36); if (x < -1 || y1 < 1) add('estante', 'estante', por(new THREE.BoxGeometry(0.004, 0.030, L), x, (y0 + y1) / 2, -0.213, Math.atan2(y1 - y0, 0.36))); }
  for (const [a, b] of mod) for (const s of [-1, 1]) { const L = Math.hypot(b - a, 1.4); add('estante', 'estante', por(new THREE.BoxGeometry(L, 0.030, 0.004), (a + b) / 2, 0.92, -0.440 - (s > 0 ? 0.005 : 0), 0, 0, s * Math.atan2(1.4, b - a))); }
  R.parafusosEst = R.inst('mundo', 'estante', 'parafuso', juntar([cilindro(0.0085, 0.002, 0, 0, 0.001, 'z', 14), sext(0.0066, 0.006, 0, 0, 0.005)]), paraf.map((p) => mat4(...p)), '', { sombra: false }); R.parafEst = paraf;
  add('pes', 'pe', xu.flatMap((x) => zu.flatMap((z) => [torno([[0.056, 0], [0.056, 0.014], [0.046, 0.022], [0.034, 0.085], [0.034, B.pe - 0.012], [0, B.pe - 0.012]], 24).translate(x, 0, z)]))); add('pes', 'parafuso', xu.flatMap((x) => zu.map((z) => cilindro(0.010, 0.014, x, B.pe - 0.006, z, 'y', 10))));
  // ---------- régua isolante e saídas ----------
  const xa = xCol(1), xb = xCol(10), yP = yFil(1) + B.yP; add('estante', 'regua', macia((xa + xb) / 2, TOPO.regua, 0.0005, xb - xa + 0.11, 0.046, 0.016, 0.004, 0.0015)); add('estante', 'parafuso', [xa - 0.042, xu[1], xb + 0.042].map((x) => sext(0.006, 0.006, x, TOPO.regua, 0.0115)));
  R.cabos = {};
  for (const [id, x, s, z] of [['saida-pos', xa, 1, BANDEJA.zp], ['saida-neg', xb, -1, BANDEJA.zn]]) {
    add(id, 'barraE', macia(x, (yP - 0.018 + TOPO.cabo + 0.018) / 2, 0.0128, 0.034, TOPO.cabo - yP + 0.036, 0.0052, 0.005, 0.0008));
    for (const y of [yP, TOPO.regua, TOPO.cabo]) { const k = y === TOPO.cabo ? 0.0042 : 0; add(id, 'parafuso', [cilindro(0.0118, 0.0022, x, y, 0.0166 + k, 'z', 18), sext(0.0088, 0.0072, x, y, 0.0212 + k), cilindro(0.0042, 0.007, x, y, 0.0270 + k, 'z', 10)]); }
    add(id, 'estanho', [macia(x, TOPO.cabo + 0.006, 0.0175, 0.026, 0.040, 0.0040, 0.008, 0.0006), cilindro(0.0118, 0.034, x, TOPO.cabo + 0.040, 0.0190, 'y', 16)]);
    const r = 0.082, ox = x - s * r, oy = 1.965, L = [[x, TOPO.cabo + 0.045, 0.019], [x, 1.90, 0.026], ...[0, 45, 90, 135, 180, 225, 270, 315, 350].map((g) => [ox + s * r * Math.cos(g * TAU / 360), oy + r * Math.sin(g * TAU / 360), 0.050 - 0.135 * g / 360]), [x - s * 0.002, 2.06, -0.16], [x + 0.005, 2.18, -0.33], [x + 0.03, BANDEJA.y + 0.014, z + 0.02], [x + 0.10, BANDEJA.y, z]];
    R.cabos[id] = L; add(id, 'cabo', fio(L, 0.0108, 110, 10)); const c = new THREE.CatmullRomCurve3(L.map((p) => v3(...p))), fita = (a, b, mt, rr = 0.0125) => add(id, mt, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 6 }, (_, i) => c.getPointAt(a + (b - a) * i / 5))), 10, rr, 12)); fita(0.030, 0.085, s > 0 ? 'fitaV' : 'fitaA'); R.cabos[`${id}-curva`] = c;
  }
  // ---------- placa na lateral direita ----------
  const xp = B.x1 + 0.012, yp = 1.13, zp = -0.213; add('placa-banco', 'galvL', [cx(xp - 0.004, yp, zp, 0.004, 0.262, 0.352), cx(xp - 0.010, yp + 0.11, zp, 0.010, 0.02, 0.37), cx(xp - 0.010, yp - 0.11, zp, 0.010, 0.02, 0.37)]);
  R.malha(new THREE.Mesh(new THREE.PlaneGeometry(0.336, 0.24).rotateY(Math.PI / 2).translate(xp - 0.0012, yp, zp), R.mat('placa-banco', etiqueta('placa', texPlacaBanco(), { brilho: 0.10, rug: 0.4 }))), 'mundo', 'placa-banco', '', { sombra: false }); add('placa-banco', 'parafuso', [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => cilindro(0.005, 0.004, xp, yp + a * 0.112, zp + b * 0.160, 'x', 10)));
  // ---------- moldura de destaque ----------
  const s = retArred(B.w + 0.017, B.h + 0.024, 0.018); s.holes.push(new THREE.Path(retArred(B.w - 0.004, B.h - 0.004, 0.012).getPoints(6))); const mold = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.007, bevelEnabled: false, curveSegments: 6 }), new THREE.MeshBasicMaterial({ color: 0x00a0b8, toneMapped: false })); mold.visible = false; mold.raycast = () => {}; R.raiz.add(mold);

  const inst13 = [[corpo, 12], [tampa, 12], [sobre, 12], [valv, 12], [vface, 12]], m0 = new THREE.Matrix4(), cor = new THREE.Color(); let dAnt = '';
  return {
    tf, tv, corpo, tampa, sobre, numeros, sinais, aneis, valv, vface, capas,
    /** destaca um elemento: os outros 59 ficam mais escuros */
    destacar(n, forte = true) { const k = `${n}|${forte}`; if (k === dAnt) return false; dAnt = k; mold.visible = !!n; if (n) { const e = elemento(n); mold.position.set(e.x, e.y, 0.0005); } for (const o of [corpo, tampa]) { for (let i = 0; i < 60; i++) o.setColorAt(i, cor.setScalar(!n || !forte || i === n - 1 ? 1 : 0.66)); o.instanceColor.needsUpdate = true; } return true; },
    /** tira a capa de borracha dos polos indicados: [[n, '+'|'-'], ...] */
    descobrir(l) { const k = JSON.stringify(l); if (k === semCapa) return false; semCapa = k; mc.forEach((q, i) => capas.setMatrixAt(i, q)); let k2 = 0; for (const [n, sn] of l) { const i = iCapa(n, sn); if (i < 0) continue; capas.setMatrixAt(i, ZERO); nuMetal.setMatrixAt(k2, mc[i]); nuCabo.setMatrixAt(k2++, mc[i]); } nuMetal.count = nuCabo.count = k2; nuMetal.instanceMatrix.needsUpdate = nuCabo.instanceMatrix.needsUpdate = true; capas.instanceMatrix.needsUpdate = true; const nus = [...nuAlem, ...l]; bornes.count = nus.length; nus.forEach(([n, sn], i) => { const p = polo(n, sn); bornes.setMatrixAt(i, mat4(p.x, p.y, 0)); }); bornes.instanceMatrix.needsUpdate = true; return true; },
    /** afasta a face do 013 quando o vaso está estufado */
    estufar(v) { for (const [o, i] of inst13) { o.setMatrixAt(i, v > 0.01 && (o === sobre) ? ZERO : m0.copy(ms[i]).setPosition(ms[i].elements[12], ms[i].elements[13], o === valv || o === vface ? bojo(0, 0) * v : 0)); o.instanceMatrix.needsUpdate = true; }
      for (const [l, s] of [[pos, 0], [neg, 1]]) { const i = l.findIndex((p) => p.n === 13), p = l[i], z = bojo(0, p.y - yFil(elemento(13).f)) * v; aneis[s].setMatrixAt(i, mat4(p.x, p.y, z)); sinais[s].setMatrixAt(i, mat4(p.x - 0.043, p.y, bojo(0.043, p.y - yFil(elemento(13).f)) * v)); aneis[s].instanceMatrix.needsUpdate = sinais[s].instanceMatrix.needsUpdate = true; }
      const a = numeros.geometry.attributes.position, e = elemento(13); for (let i = 48; i < 52; i++) a.setZ(i, 0.0020 + 0.0012 * v + bojo(a.getX(i) - e.x, a.getY(i) - e.y) * v); a.needsUpdate = true; },
  };
}
const BRANCO = new THREE.Color(1, 1, 1);
