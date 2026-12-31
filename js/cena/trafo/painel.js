// Lado do conservador: painel de comando com porta, placa, termômetros, acionamento do comutador, desumidificador e indicador de nível.
import * as THREE from 'three';
import { v3, TAU, caixa, caixaMacia, cilindro, torno, tubo, juntar, retArred } from '../geometria.js';
import { tela } from '../materiais.js';
import { avulso } from './materiais.js';
import { M, s, mat4, sext } from './base.js';
import { vaiCons } from './corpo.js';

const FT = 'Arial, "Liberation Sans", Helvetica, sans-serif';
const rosto = (w, h, tex, brilho = 0.3) => { const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: brilho }); return [new THREE.PlaneGeometry(w, h).rotateY(Math.PI / 2), m]; }; // olha para +X

function texMostrador(titulo, uni, marcas, faixa) {
  return tela(384, 384, (g, W) => {
    const c = W / 2; g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, W, W); g.fillStyle = '#17130f'; g.beginPath(); g.arc(c, c, 184, 0, 7); g.fill(); g.fillStyle = '#faf7ec'; g.beginPath(); g.arc(c, c, 172, 0, 7); g.fill();
    const a = (f) => Math.PI * (0.75 + 1.5 * f); if (faixa) { g.lineWidth = 16; g.strokeStyle = '#c8321e'; g.beginPath(); g.arc(c, c, 150, a(faixa), a(1)); g.stroke(); }
    g.strokeStyle = g.fillStyle = '#17130f'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = (marcas.length - 1) * 5; for (let i = 0; i <= n; i++) { const q = a(i / n), L = i % 5 ? 12 : 26; g.lineWidth = i % 5 ? 3 : 6; g.beginPath(); g.moveTo(c + Math.cos(q) * 164, c + Math.sin(q) * 164); g.lineTo(c + Math.cos(q) * (164 - L), c + Math.sin(q) * (164 - L)); g.stroke(); }
    g.font = `bold 30px ${FT}`; marcas.forEach((t, i) => { const q = a(i / (marcas.length - 1)); g.fillText(t, c + Math.cos(q) * 112, c + Math.sin(q) * 112); });
    g.font = `bold ${titulo.length > 6 ? 21 : 26}px ${FT}`; g.fillText(titulo, c, c + 44); g.font = `bold 26px ${FT}`; g.fillText(uni, c, c + 88);
  }, { aniso: 8 });
}
/** Réplica didática da placa: só dados técnicos, sem fabricante nem série. */
function texPlaca() {
  return tela(1536, 1100, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#c9ced0'); gr.addColorStop(0.5, '#eef1f1'); gr.addColorStop(1, '#bfc5c8'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const T = (t, x, y, z = 30, al = 'left', p = '') => { g.fillStyle = '#14181a'; g.font = `${p} ${z}px ${FT}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(t, x, y); };
    const Q = (x, y, w, h) => { g.strokeStyle = '#14181a'; g.lineWidth = 3; g.strokeRect(x, y, w, h); };
    g.lineWidth = 8; g.strokeStyle = '#14181a'; g.strokeRect(12, 12, W - 24, H - 24);
    T('TRANSFORMADOR DE POTÊNCIA', W / 2, 66, 58, 'center', 'bold'); T('réplica didática da placa de características', W / 2, 122, 32, 'center'); g.fillRect(12, 158, W - 24, 5);
    const tab = (x, y, w, tit, lin, cols, hl = 48) => { Q(x, y, w, hl * (lin.length + 1)); T(tit, x + w / 2, y + hl / 2, 28, 'center', 'bold'); lin.forEach((l, i) => { const yy = y + hl * (i + 1); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); l.forEach((t, j) => T(t, x + cols[j], yy + hl / 2 + 1, 28, j ? 'center' : 'left')); }); };
    tab(40, 185, 700, 'POTÊNCIA CONTÍNUA (kVA)', [['RESFRIAMENTO', 'ONAN', 'ONAF1', 'ONAF2'], ['AT', '70000', '90000', '110000'], ['BT', '70000', '90000', '110000']], [14, 320, 465, 610]);
    Q(780, 185, 716, 92); T('RELAÇÃO (kV)', 800, 231, 27); T('138,0 ±8 x 1,25% - 34,5', 1240, 231, 36, 'center', 'bold');
    Q(780, 285, 350, 92); T('FREQUÊNCIA  60 Hz', 955, 331, 30, 'center'); Q(1146, 285, 350, 92); T('FASES  3', 1321, 331, 30, 'center');
    tab(40, 400, 700, 'ALTA TENSÃO: H1, H2, H3, NEUTRO H0', [['POSIÇÃO', 'TENSÃO (V)', 'A (110 MVA)'], ['1', '151800', '418,4'], ['9A 9B 9C', '138000', '460,2'], ['17', '124200', '511,3']], [14, 340, 570]);
    tab(40, 660, 700, 'BAIXA TENSÃO: X1, X2, X3, NEUTRO X0', [['TENSÃO (V)', '34500', ''], ['CORRENTE A 110 MVA (A)', '1840,8', '']], [14, 560, 0]);
    tab(780, 400, 716, 'MASSAS APROXIMADAS (kg)', [['PARTE ATIVA', '55100'], ['TANQUE E ACESSÓRIOS', '26700'], ['LÍQUIDO ISOLANTE   30100 L', '26560']], [14, 610]);
    Q(780, 610, 716, 194); T('DIAGRAMA FASORIAL (YNyn0d1)', 1138, 636, 28, 'center', 'bold');
    const es = (x, r) => { g.lineWidth = 5; for (const a of [-90, 30, 150]) { g.beginPath(); g.moveTo(x, 735); g.lineTo(x + Math.cos(a * Math.PI / 180) * r, 735 + Math.sin(a * Math.PI / 180) * r); g.stroke(); } }; es(900, 62); es(1130, 62); g.beginPath(); g.moveTo(1310, 735); g.lineTo(1400, 672); g.lineTo(1400, 780); g.closePath(); g.stroke(); T('H', 850, 690, 30); T('X', 1080, 690, 30); T('Y', 1425, 735, 30);
    Q(40, 830, 1456, 56); T('TERCIÁRIO (Y1-Y2): SÓ PARA COMPENSAÇÃO DE HARMÔNICAS. EM SERVIÇO, UNIR Y1 COM Y2 E ATERRAR.', W / 2, 859, 27, 'center');
    Q(40, 902, 712, 56); T('ÓLEO MINERAL NAFTÊNICO NYTRO 11GBX-US', 396, 931, 28, 'center'); Q(772, 902, 724, 56); T('NÍVEL DE RUÍDO MÁXIMO A 110000 kVA (dB): 81', 1134, 931, 28, 'center');
    Q(40, 974, 1456, 56); T('COMUTADOR DE DERIVAÇÃO EM CARGA, 17 POSIÇÕES', W / 2, 1003, 28, 'center');
    for (const [x, y] of [[44, 46], [W - 44, 46], [44, H - 40], [W - 44, H - 40]]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.lineWidth = 4; g.stroke(); }
  }, { aniso: 16 });
}
/** Placa de montagem do painel com canaletas, trilhos e etiquetas. */
const PB = { w: 0.92, h: 1.78 };
const FILAS = { q: 0.76, mon: 0.42, k1: 0.02, k2: -0.33, x: -0.70 };
function texMontagem() {
  return tela(1024, 1980, (g, W, H) => {
    const e = W / PB.w, X = (u) => W / 2 + u * e, Y = (v) => H / 2 - v * e; g.fillStyle = '#dfe1dc'; g.fillRect(0, 0, W, H);
    const cana = (v, h = 0.06) => { g.fillStyle = '#b9bdbd'; g.fillRect(X(-0.44), Y(v) - h * e / 2, 0.88 * e, h * e); g.fillStyle = '#8e9393'; for (let x = X(-0.435); x < X(0.44); x += 14) g.fillRect(x, Y(v) - h * e / 2, 5, h * e); g.fillStyle = '#a7abab'; g.fillRect(X(-0.44), Y(v) - h * e / 4, 0.88 * e, h * e / 2); };
    const trilho = (v) => { g.fillStyle = '#a9b0b2'; g.fillRect(X(-0.40), Y(v) - 18, 0.80 * e, 36); g.fillStyle = '#7d8587'; g.fillRect(X(-0.40), Y(v) - 4, 0.80 * e, 8); };
    cana(0.86, 0.04); cana(0.60); cana(0.22); cana(-0.155, 0.045); cana(-0.52); cana(-0.86, 0.04); for (const v of [FILAS.q, FILAS.k1, FILAS.k2, FILAS.x]) trilho(v);
    g.fillStyle = '#14181a'; g.textAlign = 'center'; g.textBaseline = 'middle'; const T = (t, u, v, z) => { g.font = `bold ${z}px ${FT}`; g.fillText(t, X(u), Y(v)); };
    ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'KA1', 'KA2', 'KT1'].forEach((t, i) => T(t, -0.36 + i * 0.10 + (i > 4 ? 0.02 : 0), FILAS.q - 0.082, 30));
    T('MONITOR DE TEMPERATURA', -0.20, FILAS.mon - 0.125, 25); T('S21', 0.12, FILAS.mon - 0.085, 32); T('S22', 0.30, FILAS.mon - 0.085, 32);
    for (let i = 0; i < 9; i++) { T(`K${101 + i}`, -0.36 + i * 0.09, FILAS.k1 + 0.115, 24); T(`K${110 + i}`, -0.36 + i * 0.09, FILAS.k2 + 0.115, 24); }
    T('X1', -0.33, FILAS.x + 0.085, 28); T('ENTRADAS E SAÍDAS DIGITAIS', 0.24, FILAS.x + 0.095, 22);
  }, { aniso: 16 });
}
const texMonitor = () => tela(512, 384, (g, W, H) => {
  g.fillStyle = '#d9cf5a'; g.fillRect(0, 0, W, H); g.fillStyle = '#123d2a'; g.fillRect(28, 26, W - 56, 170); g.strokeStyle = '#0b2519'; g.lineWidth = 6; g.strokeRect(28, 26, W - 56, 170);
  g.fillStyle = '#7dff9a'; g.font = `bold 44px ${FT}`; g.textAlign = 'left'; g.fillText('ÓLEO', 50, 92); g.fillText('ENROLAMENTO', 50, 160);
  for (let i = 0; i < 8; i++) { g.fillStyle = i === 0 ? '#28c04c' : '#5d6a24'; g.beginPath(); g.arc(56 + i * 56, 236, 14, 0, 7); g.fill(); } g.fillStyle = '#26302a'; for (let i = 0; i < 5; i++) g.fillRect(40 + i * 88, 284, 70, 58);
}, { aniso: 8 });

export function criarPainel(R) {
  const A = R.ancoras, mk = (id, b, p, n) => { A[id] = { b, p: v3(...p), n: n ? v3(...n).normalize() : null }; };
  // ---------- 15 painel de comando ----------
  const Pn = { x0: 3.60, x1: 4.18, y0: 0.72, y1: 2.60, z0: -1.13, z1: -0.11 }, yc = (Pn.y0 + Pn.y1) / 2, zc = (Pn.z0 + Pn.z1) / 2, H = Pn.y1 - Pn.y0, W = Pn.z1 - Pn.z0;
  const vai = (e) => [1.9 * s(0.1, 0.9, e), 0, -0.3 * s(0.1, 0.9, e)], p = R.bloco('painel', vai), g = 0.018;
  p.add([caixa(Pn.x0, Pn.y0, Pn.z0, Pn.x0 + g, Pn.y1, Pn.z1), caixa(Pn.x0 + g, Pn.y0, Pn.z0, Pn.x1, Pn.y1, Pn.z0 + g), caixa(Pn.x0 + g, Pn.y0, Pn.z1 - g, Pn.x1, Pn.y1, Pn.z1), caixa(Pn.x0 + g, Pn.y0, Pn.z0 + g, Pn.x1, Pn.y0 + g, Pn.z1 - g), caixa(Pn.x0 - 0.05, Pn.y1, Pn.z0 - 0.04, Pn.x1 + 0.07, Pn.y1 + 0.03, Pn.z1 + 0.04),
    caixa(Pn.x1 - 0.02, Pn.y0 + g, Pn.z0 + g, Pn.x1, Pn.y0 + 0.05, Pn.z1 - g), caixa(Pn.x1 - 0.02, Pn.y1 - 0.05, Pn.z0 + g, Pn.x1, Pn.y1, Pn.z1 - g), caixa(Pn.x1 - 0.02, Pn.y0 + 0.05, Pn.z0 + g, Pn.x1, Pn.y1 - 0.05, Pn.z0 + 0.05), caixa(Pn.x1 - 0.02, Pn.y0 + 0.05, Pn.z1 - 0.05, Pn.x1, Pn.y1 - 0.05, Pn.z1 - g)], 'painel');
  // venezianas e perfis que prendem o painel na parede do tanque
  p.add([...[0, 1, 2, 3, 4].map((i) => caixa(3.78, 2.34 + i * 0.035, Pn.z0 - 0.012, 4.02, 2.355 + i * 0.035, Pn.z0)), ...[-0.98, -0.26].flatMap((z) => [caixa(3.4, 0.60, z - 0.04, 4.15, Pn.y0, z + 0.04), caixa(3.4, 2.30, z - 0.04, Pn.x0, 2.38, z + 0.04)])], 'tinta', { fora: true });
  p.add([torno([[0, 0.33], [0.055, 0.33], [0.055, 0.5], [0.15, 0.72], [0, 0.72]], 18).translate(3.95, 0, -0.62), cilindro(0.04, 0.40, 3.95, 0.16, -0.62, 'y', 12)], 'preto', { fora: true });
  p.add([0, 1, 2, 3].map((i) => { const z = -1.17 - i * 0.045, x = 3.72; return tubo([v3(x + 0.1, 1.55 - i * 0.12, Pn.z0 + 0.01), v3(x + 0.08, 1.55 - i * 0.12, z), v3(3.60, 1.75, z - 0.02), v3(3.56, 2.4, z - 0.02), v3(3.55, 3.3, z), v3(3.56, 3.78, -1.18 - i * 0.03), v3(3.44, 3.87, -1.10 + i * 0.03), v3(3.1, 3.86, -1.08 + i * 0.03), v3(2.7, 3.84, -1.06 + i * 0.03)], 0.016, 46, 6); }), 'preto', { zona: 'longe' });
  // placa de montagem e componentes; u para a direita de quem olha de frente (-Z), v para cima
  const xm = 3.78, U = (u) => zc - u, V = (v) => yc + v, tm = texMontagem();
  p.add(caixa(xm - 0.012, V(-PB.h / 2), U(PB.w / 2), xm - 0.001, V(PB.h / 2), U(-PB.w / 2)), 'branco', { fora: true });
  { const [gg, m] = rosto(PB.w, PB.h, tm, 0.36); p.add(gg.translate(xm, V(0), zc), avulso('montagem', m, 0.36)); }
  const bx = (u, v, w, h, d, d0 = 0) => caixa(xm + 0.001 + d0, V(v - h / 2), U(u + w / 2), xm + d0 + d, V(v + h / 2), U(u - w / 2)), k = { branco: [], preto: [], azul: [], amarelo: [], usinado: [], verde: [] };
  for (let i = 0; i < 5; i++) { const u = -0.36 + i * 0.10; k.branco.push(bx(u, FILAS.q, 0.062, 0.105, 0.07)); k.azul.push(bx(u, FILAS.q + 0.012, 0.030, 0.026, 0.016, 0.07)); k.preto.push(bx(u, FILAS.q - 0.038, 0.050, 0.012, 0.002, 0.07), bx(u, FILAS.q + 0.042, 0.050, 0.012, 0.002, 0.07)); }
  for (const [i, u] of [[0, 0.16], [1, 0.26], [2, 0.36]]) { (i < 2 ? k.preto : k.azul).push(bx(u, FILAS.q, 0.066, 0.10, 0.08)); k.branco.push(bx(u, FILAS.q, 0.04, 0.026, 0.004, 0.08)); }
  for (const f of [FILAS.k1, FILAS.k2]) for (let i = 0; i < 9; i++) { const u = -0.36 + i * 0.09; // disjuntor-motor em cima, contator embaixo
    k.azul.push(bx(u, f + 0.045, 0.066, 0.085, 0.07)); k.branco.push(bx(u, f + 0.045, 0.030, 0.034, 0.014, 0.07)); k.preto.push(bx(u, f - 0.055, 0.070, 0.10, 0.085), bx(u, f + 0.048, 0.012, 0.022, 0.010, 0.084)); k.branco.push(bx(u, f - 0.055, 0.046, 0.030, 0.004, 0.085)); for (const d of [-0.022, 0, 0.022]) k.usinado.push(bx(u + d, f - 0.094, 0.012, 0.012, 0.004, 0.085)); }
  for (const u of [0.12, 0.30]) k.usinado.push(cilindro(0.052, 0.02, xm + 0.012, V(FILAS.mon), U(u), 'x', 24)), k.preto.push(cilindro(0.040, 0.03, xm + 0.036, V(FILAS.mon), U(u), 'x', 20), caixa(xm + 0.05, V(FILAS.mon) - 0.036, U(u) - 0.009, xm + 0.072, V(FILAS.mon) + 0.036, U(u) + 0.009));
  k.amarelo.push(bx(-0.20, FILAS.mon, 0.28, 0.20, 0.06)); for (let i = 0; i < 22; i++) (i % 6 === 5 ? k.amarelo : i % 2 ? k.preto : k.branco).push(bx(-0.40 + i * 0.0165, FILAS.x, 0.014, 0.085, 0.05)); 
  k.azul.push(bx(0.24, FILAS.x, 0.30, 0.115, 0.06)); for (let i = 0; i < 10; i++) k.verde.push(bx(0.125 + i * 0.0255, FILAS.x + 0.035, 0.018, 0.024, 0.016, 0.06), bx(0.125 + i * 0.0255, FILAS.x - 0.035, 0.018, 0.024, 0.016, 0.06));
  for (const n of ['branco', 'preto', 'azul', 'amarelo', 'usinado']) p.add(k[n], n, { fora: true, sombra: false });
  p.add(k.verde, avulso('borne', new THREE.MeshStandardMaterial({ color: 0x2c9a4b, roughness: 0.5 }), 0.32), { fora: true, sombra: false });
  { const [gg, m] = rosto(0.272, 0.192, texMonitor(), 0.45); p.add(gg.translate(xm + 0.0625, V(FILAS.mon), U(-0.20)), avulso('monitor', m, 0.36), { fora: true }); }
  p.add(caixa(3.86, Pn.y1 - 0.06, zc - 0.2, 3.92, Pn.y1 - 0.03, zc + 0.2), avulso('lampada', new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1d0, emissiveIntensity: 0.9 }), 0.4), { fora: true, sombra: false });
  // porta com visor; gira para fora, dobradiça do lado da BT
  const porta = new THREE.Group(); porta.position.set(Pn.x1 + 0.004, 0, Pn.z0); p.fixo.add(porta); R.porta = porta;
  { const sh = new THREE.Shape(); sh.moveTo(0, Pn.y0); sh.lineTo(W, Pn.y0); sh.lineTo(W, Pn.y1); sh.lineTo(0, Pn.y1); sh.closePath(); const vx0 = 0.33, vx1 = 0.69, vy0 = 1.86, vy1 = 2.28;
    const f = new THREE.Path(); f.moveTo(vx0, vy0 + 0.03); f.lineTo(vx0, vy1 - 0.03); f.quadraticCurveTo(vx0, vy1, vx0 + 0.03, vy1); f.lineTo(vx1 - 0.03, vy1); f.quadraticCurveTo(vx1, vy1, vx1, vy1 - 0.03); f.lineTo(vx1, vy0 + 0.03); f.quadraticCurveTo(vx1, vy0, vx1 - 0.03, vy0); f.lineTo(vx0 + 0.03, vy0); f.quadraticCurveTo(vx0, vy0, vx0, vy0 + 0.03); sh.holes.push(f);
    const ch = new THREE.ExtrudeGeometry(sh, { depth: 0.028, bevelEnabled: false, curveSegments: 4 }); ch.applyMatrix4(new THREE.Matrix4().makeBasis(v3(0, 0, 1), v3(0, 1, 0), v3(1, 0, 0))); inverte(ch); ch.clearGroups(); // x da forma -> z
    p.add([ch, ...[1.0, 1.65, 2.3].map((y) => cilindro(0.016, 0.12, 0.004, y, -0.016, 'y', 10))], 'painel', { pai: porta });
    p.add(caixa(0.010, vy0 - 0.01, vx0 - 0.01, 0.016, vy1 + 0.01, vx1 + 0.01), 'vidro', { pai: porta, sombra: false });
    p.add([caixa(0.028, vy0 - 0.03, vx0 - 0.03, 0.036, vy0, vx1 + 0.03), caixa(0.028, vy1, vx0 - 0.03, 0.036, vy1 + 0.03, vx1 + 0.03), caixa(0.028, vy0, vx0 - 0.03, 0.036, vy1, vx0), caixa(0.028, vy0, vx1, 0.036, vy1, vx1 + 0.03), caixa(0.029, 1.52, W - 0.10, 0.045, 1.72, W - 0.065), caixa(0.045, 1.60, W - 0.125, 0.06, 1.64, W - 0.04)], 'preto', { pai: porta });
  }
  R.aoAplicar.push((e) => { porta.rotation.y = e.porta * 1.92; });
  mk('painel', p, [Pn.x1 + 0.03, 2.42, zc - 0.1], [1, 0, 0]);
  // ---------- 17 placa ----------
  const pl = R.bloco('placa', vai), gp = new THREE.Group(); pl.fixo.add(gp); R.aoAplicar.push(() => { gp.position.copy(porta.position); gp.rotation.copy(porta.rotation); });
  { const [gg, m] = rosto(0.42, 0.30, texPlaca(), 0.30); m.metalness = 0.3; pl.add(gg.translate(0.0385, 1.52, 0.42), avulso('placa', m, 0.3), { pai: gp, sombra: false }).receiveShadow = false; pl.add(caixa(0.028, 1.364, 0.204, 0.0375, 1.676, 0.636), 'inox', { pai: gp }); }
  const op = new THREE.Object3D(); op.position.set(0.05, 1.52, 0.42); gp.add(op); A.placa = { b: pl, p: v3(0, 0, 0), o: op, n: v3(1, 0, 0) };

  // ---------- 13 e 14 termômetros ----------
  const vt = (e) => [1.2 * s(0.1, 0.9, e), 0, 0.5 * s(0.1, 0.9, e)], zt = 0.97; R.ponteiros = [];
  const pontM = (b, nome, x, y, z, r) => { const gr = new THREE.Group(); gr.position.set(x, y, z); b.fixo.add(gr); b.add([caixa(0, -r * 0.18, -0.004, 0.003, r * 0.72, 0.004), cilindro(r * 0.09, 0.006, 0.002, 0, 0, 'x', 12)], nome, { pai: gr, sombra: false, fora: true }); return gr; };
  const to = R.bloco('termometro-oleo', vt), yo = 2.36;
  to.add([cilindro(0.115, 0.075, 3.62, yo, zt, 'x', 30), cilindro(0.128, 0.018, 3.665, yo, zt, 'x', 30)], 'tintaClara'); to.add([caixa(3.4, yo - 0.05, zt - 0.05, 3.585, yo + 0.05, zt + 0.05)], 'tinta', { fora: true });
  { const g1 = new THREE.CircleGeometry(0.112, 32).rotateY(Math.PI / 2), t = texMostrador('ÓLEO', '°C', ['0', '30', '60', '90', '120', '150'], 0.63); to.add(g1.translate(3.6755, yo, zt), avulso('mostO', new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3 }), 0.3), { sombra: false }); }
  R.pOleo = pontM(to, 'preto', 3.677, yo, zt, 0.11);
  to.add([tubo([v3(3.62, yo - 0.11, zt), v3(3.60, yo - 0.22, zt - 0.03), v3(3.52, yo - 0.18, zt - 0.16), v3(3.50, yo + 0.2, zt - 0.18), v3(3.52, 3.3, zt - 0.2), v3(3.56, 3.78, zt - 0.2), v3(3.45, 3.89, zt - 0.22), v3(3.28, 3.87, zt - 0.24), v3(3.2, 3.93, zt - 0.24)], 0.009, 50, 6)], 'cobre', { zona: 'longe' });
  to.add([cilindro(0.03, 0.10, 3.2, 3.86, zt - 0.24, 'y', 12), cilindro(0.02, 0.06, 3.2, 3.93, zt - 0.24, 'y', 6)], 'latao', { zona: 'longe' });
  mk('termometro-oleo', to, [3.68, yo + 0.02, zt + 0.05], [1, 0, 0]);
  const te = R.bloco('termometro-enrolamento', vt), ye = 1.88;
  te.add(caixaMacia(0.12, 0.40, 0.27, 0.03, 0.012, 'x').translate(3.62, ye, zt), 'tintaClara'); te.add([caixa(3.4, ye - 0.12, zt - 0.05, 3.565, ye + 0.12, zt + 0.05)], 'tinta', { fora: true });
  { const g1 = new THREE.CircleGeometry(0.105, 32).rotateY(Math.PI / 2), t = texMostrador('ENROLAMENTO', '°C', ['0', '30', '60', '90', '120', '150'], 0.70); te.add(g1.translate(3.6815, ye + 0.07, zt), avulso('mostE', new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3 }), 0.3), { sombra: false }); }
  te.add([torno([[0.105, 0], [0.118, 0], [0.118, 0.012], [0.105, 0.012], [0.105, 0]], 30).rotateZ(-Math.PI / 2).translate(3.678, ye + 0.07, zt)], 'preto'); for (let i = 0; i < 4; i++) te.add(caixa(3.679, ye - 0.145, zt - 0.085 + i * 0.047, 3.688, ye - 0.105, zt - 0.055 + i * 0.047), i === 3 ? 'vermelho' : 'preto', { fora: true });
  R.pEnr = pontM(te, 'preto', 3.683, ye + 0.07, zt, 0.10);
  te.add([tubo([v3(3.62, ye - 0.19, zt), v3(3.58, ye - 0.28, zt - 0.04), v3(3.50, ye - 0.2, zt - 0.20), v3(3.485, ye + 0.3, zt - 0.23), v3(3.49, 3.3, zt - 0.26), v3(3.57, 3.8, zt - 0.27), v3(3.45, 3.89, zt - 0.32), v3(3.15, 3.86, zt - 0.36), v3(3.02, 3.93, zt - 0.36)], 0.009, 56, 6)], 'cobre', { zona: 'longe' });
  te.add([cilindro(0.03, 0.10, 3.02, 3.86, zt - 0.36, 'y', 12), cilindro(0.02, 0.06, 3.02, 3.93, zt - 0.36, 'y', 6)], 'latao', { zona: 'longe' });
  mk('termometro-enrolamento', te, [3.69, ye - 0.02, zt + 0.08], [1, 0, 0]);

  // ---------- 16 acionamento do comutador ----------
  const ac = R.bloco('acionamento-comutador', (e) => [1.4 * s(0.1, 0.9, e), 0, 0]), za = M.cdc.z, ya = 1.72;
  ac.add([caixaMacia(0.32, 0.86, 0.46, 0.03, 0.012, 'x').translate(3.70, ya, za), caixaMacia(0.03, 0.78, 0.40, 0.03, 0.006, 'x').translate(3.873, ya, za)], 'tintaClara'); ac.add([caixa(3.4, ya - 0.34, za - 0.18, 3.545, ya - 0.28, za + 0.18), caixa(3.4, ya + 0.28, za - 0.18, 3.545, ya + 0.34, za + 0.18)], 'tinta', { fora: true });
  const tT = document.createElement('canvas'); tT.width = 256; tT.height = 192; const ttx = new THREE.CanvasTexture(tT); ttx.colorSpace = THREE.SRGBColorSpace;
  R.escreveTap = (t) => { const q = tT.getContext('2d'); q.fillStyle = '#101412'; q.fillRect(0, 0, 256, 192); q.fillStyle = '#f7f3e4'; q.fillRect(38, 26, 180, 140); q.fillStyle = '#14181a'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `bold 112px ${FT}`; q.fillText(String(t), 128, 102); ttx.needsUpdate = true; }; R.escreveTap(9);
  { const [gg, m] = rosto(0.18, 0.135, ttx, 0.5); ac.add(gg.translate(3.8895, ya + 0.20, za), avulso('visorTap', m, 0.33), { sombra: false }); }
  ac.add([caixa(3.888, ya - 0.10, za + 0.13, 3.905, ya + 0.02, za + 0.155), cilindro(0.03, 0.03, 3.90, ya - 0.20, za, 'x', 14), caixa(3.888, ya + 0.12, za - 0.10, 3.8893, ya + 0.28, za + 0.10)], 'preto');
  ac.add([cilindro(0.018, 1.72, 3.70, 3.01, za, 'y', 12), cilindro(0.032, 0.09, 3.70, 2.20, za, 'y', 12), cilindro(0.032, 0.09, 3.70, 3.75, za, 'y', 12), caixaMacia(0.13, 0.13, 0.13, 0.02, 0.008, 'y').translate(3.70, 3.93, za), cilindro(0.018, 0.80, 3.24, 3.93, za, 'x', 12), cilindro(0.032, 0.09, 3.58, 3.93, za, 'x', 12), caixaMacia(0.12, 0.11, 0.12, 0.02, 0.008, 'y').translate(2.93, 3.925, za), caixa(3.4, 3.05, za - 0.02, 3.70, 3.09, za + 0.02)], 'usinado', { fora: true });
  mk('acionamento-comutador', ac, [3.89, ya + 0.02, za + 0.1], [1, 0, 0]);

  // ---------- 11 desumidificador ----------
  const ds = R.bloco('desumidificador', (e) => [1.1 * s(0.1, 0.9, e), 0, 1.0 * s(0.1, 0.9, e)]), xd = 3.86, zd = 1.30, yd = 1.72, C = M.cons;
  ds.add([tubo([v3(C.x - 0.1, C.y - C.r + 0.03, 1.38), v3(C.x - 0.1, 4.25, 1.38), v3(C.x - 0.14, 4.05, 1.37), v3(xd + 0.03, 3.8, 1.32), v3(xd, 3.55, zd), v3(xd, 3.0, zd), v3(xd, yd + 0.33, zd)], 0.022, 50, 10)], 'tintaClara', { fora: true }); 
  ds.add([caixa(3.4, 3.2, zd - 0.05, xd, 3.23, zd - 0.02), caixa(xd - 0.03, 3.19, zd - 0.05, xd + 0.03, 3.24, zd + 0.03), caixa(3.4, yd + 0.38, zd - 0.05, xd, yd + 0.41, zd - 0.02), caixa(xd - 0.03, yd + 0.37, zd - 0.05, xd + 0.03, yd + 0.42, zd + 0.03)], 'tinta', { fora: true });
  // corpo oitavado com janelas redondas; a sílica aparece por elas
  ds.add([cilindro(0.115, 0.03, xd, yd + 0.285, zd, 'y', 20), cilindro(0.05, 0.05, xd, yd + 0.32, zd, 'y', 14), cilindro(0.115, 0.03, xd, yd - 0.285, zd, 'y', 20), ...Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * TAU; return cilindro(0.017, 0.56, xd + Math.cos(a) * 0.103, yd, zd + Math.sin(a) * 0.103, 'y', 8); }), cilindro(0.113, 0.05, xd, yd, zd, 'y', 24)], 'usinado');
  ds.add(cilindro(0.094, 0.545, xd, yd, zd, 'y', 24), 'silica');
  ds.add(cilindro(0.108, 0.53, xd, yd, zd, 'y', 24), avulso('vidroClaro', new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transparent: true, opacity: 0.16, clearcoat: 1 }), 0.25), { sombra: false });
  ds.add(torno([[0, yd - 0.44], [0.07, yd - 0.44], [0.075, yd - 0.43], [0.075, yd - 0.30], [0, yd - 0.30]], 20).translate(xd, 0, zd), avulso('copo', new THREE.MeshPhysicalMaterial({ color: 0xf0ead8, roughness: 0.05, transparent: true, opacity: 0.42, clearcoat: 1 }), 0.25), { sombra: false });
  ds.add(cilindro(0.068, 0.05, xd, yd - 0.405, zd, 'y', 20), 'vidroOleo');
  mk('desumidificador', ds, [xd + 0.06, yd + 0.05, zd + 0.09]);

  // ---------- 12 indicador de nível, na tampa do conservador do lado da BT ----------
  const iv = R.bloco('indicador-nivel', vaiCons), ix = C.x - 0.27, iy = C.y - 0.38, iz = -C.l;
  iv.add([cilindro(0.055, 0.12, ix, iy, iz - 0.05, 'z', 18), cilindro(0.10, 0.02, ix, iy, iz - 0.012, 'z', 22), cilindro(0.135, 0.07, ix, iy, iz - 0.125, 'z', 30), cilindro(0.145, 0.016, ix, iy, iz - 0.157, 'z', 30), cilindro(0.022, 0.10, ix, iy - 0.16, iz - 0.125, 'y', 10)], 'fundido');
  { const t = tela(384, 384, (q, w) => { const c = w / 2; q.fillStyle = '#f7f4e9'; q.fillRect(0, 0, w, w); const a = (f) => Math.PI * (1.15 + 0.70 * f); q.lineWidth = 20; for (const [f0, f1, cor] of [[0, 0.15, '#c8321e'], [0.15, 0.85, '#3a8f4e'], [0.85, 1, '#c8321e']]) { q.strokeStyle = cor; q.beginPath(); q.arc(c, c + 40, 150, a(f0), a(f1)); q.stroke(); }
      q.strokeStyle = q.fillStyle = '#17130f'; q.textAlign = 'center'; q.textBaseline = 'middle'; for (let i = 0; i <= 8; i++) { const f = a(i / 8); q.lineWidth = i % 4 ? 3 : 7; q.beginPath(); q.moveTo(c + Math.cos(f) * 138, c + 40 + Math.sin(f) * 138); q.lineTo(c + Math.cos(f) * 112, c + 40 + Math.sin(f) * 112); q.stroke(); }
      q.font = `bold 34px ${FT}`; q.fillText('MÍN', 74, c + 4 + 40); q.fillText('MÁX', w - 74, c + 4 + 40); q.font = `bold 28px ${FT}`; q.fillText('NÍVEL', c, c + 104); q.fillText('DE ÓLEO', c, c + 138); }, { aniso: 8 });
    iv.add(new THREE.CircleGeometry(0.13, 32).rotateY(Math.PI).translate(ix, iy, iz - 0.1665), avulso('mostN', new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3 }), 0.3), { sombra: false }); }
  const pn = new THREE.Group(); pn.position.set(ix, iy - 0.027, iz - 0.170); iv.fixo.add(pn); iv.add([caixa(-0.004, -0.02, -0.003, 0.004, 0.088, 0), cilindro(0.011, 0.006, 0, 0, -0.002, 'z', 12)], 'preto', { pai: pn, sombra: false });
  R.aoAplicar.push((e) => { pn.rotation.z = (e.nivel - 0.5) * 0.70 * Math.PI; });
  mk('indicador-nivel', iv, [ix, iy + 0.06, iz - 0.17], [0, 0.05, -1]);
  // graus -> ângulo dos ponteiros (escala 0 a 150 em 270 graus)
  R.poeTemp = (o, e) => { R.pOleo.rotation.x = (o / 150 * 1.5 - 0.75) * -Math.PI; R.pEnr.rotation.x = (e / 150 * 1.5 - 0.75) * -Math.PI; };
}
/** inverte a ordem dos triângulos (usada quando a troca de eixos espelha a forma) */
function inverte(g) { const p = g.attributes.position; for (const n of ['position', 'normal', 'uv']) { const a = g.attributes[n], k = a.itemSize, v = a.array; for (let i = 0; i < p.count; i += 3) for (let c = 0; c < k; c++) { const t = v[(i + 1) * k + c]; v[(i + 1) * k + c] = v[(i + 2) * k + c]; v[(i + 2) * k + c] = t; } } }
