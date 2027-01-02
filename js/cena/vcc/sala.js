// Sala didática: piso cerâmico, faixa amarela, paredes recortadas (somem quando a câmera passa para trás), ar-condicionado, exaustor, leito de cabos e luz.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { comum } from '../materiais.js';
import { SL, PN, RT, cx, macia, fio, caixa, cilindro, torno, TAU } from './base.js';
import { BANDEJA } from './banco.js';
import { helice } from './retificador.js';
import { luz } from './materiais.js';

export const AR = { x: -1.55, y: 2.545, z: SL.z0 + 0.11 }, EXA = { x: 1.95, y: 2.53, z: SL.z0 };
export function criarSala(R, renderer) {
  const cena = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), amb = new RoomEnvironment(); cena.environment = pm.fromScene(amb, 0.03).texture; cena.environmentIntensity = 0.55; pm.dispose(); amb.dispose?.();
  const fundo = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTermo: comum.uTermo }, vertexShader: 'varying vec4 vP; void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); vP=gl_Position; }',
    fragmentShader: 'varying vec4 vP; uniform float uTermo; void main(){ vec2 p=vP.xy/vP.w; float r=length(p*vec2(.75,.8)-vec2(0.,.12)); vec3 c=mix(vec3(.945,.93,.895),vec3(.80,.775,.725),smoothstep(.1,1.35,r)); c=mix(c,vec3(.05,.02,.13),uTermo); gl_FragColor=vec4(c,1.); }' })); fundo.frustumCulled = false; fundo.renderOrder = -10; fundo.raycast = () => {}; cena.add(fundo);
  const sol = new THREE.DirectionalLight(0xfff5e6, 1.95); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 3; cena.add(sol, sol.target); const contra = new THREE.DirectionalLight(0xe6eef6, 0.75); contra.position.set(4, 2.4, 4.5); cena.add(contra); cena.add(new THREE.HemisphereLight(0xf4f6f8, 0xd8cfc0, 0.55));
  const dir = new THREE.Vector3(-0.50, 0.92, 0.98).normalize(), est = { centro: new THREE.Vector3(1e3, 0, 0), meia: 0 };
  /** encaixa a sombra na região olhada */
  const sombra = (c, meia) => { if (meia === est.meia && c.distanceTo(est.centro) < 1e-6) return false; est.centro.copy(c); est.meia = meia; const s = sol.shadow.camera; sol.target.position.copy(c); sol.position.copy(c).addScaledVector(dir, 9); s.left = s.bottom = -meia; s.right = s.top = meia; s.near = 0.5; s.far = 20; s.updateProjectionMatrix(); sol.shadow.normalBias = 0.0035 * meia; sol.shadow.bias = -0.00018; sol.target.updateMatrixWorld(); return true; };
  // ---------- piso e faixa ----------
  const A = (b, id, mt, g, z = '', op) => R.add(b, id, mt, g, z, op), { x0, x1, z0, z1, h } = SL; R.bloco('sala'); { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 0.45, p.getZ(i) / 0.45); A('sala', 'sala', 'piso', g, '', { sombra: false }); }
  A('sala', 'sala', 'cortePar', [caixa(x0 - 0.08, -0.08, z0 - 0.08, x1 + 0.08, -0.002, z1)], '', { sombra: false }); A('sala', 'sala', 'faixa', cx((x0 + x1) / 2, 0.0015, 0.70, x1 - x0, 0.003, 0.09), '', { sombra: false });
  // ---------- paredes: fundo inteiro, laterais em rampa ----------
  const lados = [], parede = (nome, faz) => { const b = R.bloco(nome); faz(b); lados.push(nome); }, rampa = (x, e) => { const s = new THREE.Shape(); s.moveTo(-z0, 0); s.lineTo(-z0, h); s.lineTo(-z0 - 0.50, h); s.lineTo(-0.95, 1.05); s.lineTo(-0.95, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x, 0, 0); };
  parede('pFundo', () => { A('pFundo', 'sala', 'parede', caixa(x0, 0, z0 - 0.08, x1, h, z0), '', { sombra: false }); A('pFundo', 'sala', 'cortePar', [caixa(x0 - 0.08, h, z0 - 0.081, x1 + 0.08, h + 0.004, z0 + 0.001)], '', { sombra: false }); A('pFundo', 'sala', 'cinzaE', cx((x0 + x1) / 2, 0.04, z0 + 0.006, x1 - x0, 0.08, 0.012), '', { sombra: false }); });
  parede('pEsq', () => A('pEsq', 'sala', 'parede', rampa(x0 - 0.08, 0.08), '', { sombra: false })); parede('pDir', () => A('pDir', 'sala', 'parede', rampa(x1, 0.08), '', { sombra: false }));
  // ---------- leito de cabos ----------
  const { y, x0: bx0, x1: bx1, zp, zn } = BANDEJA, zb = -0.445; A('sala', 'sala', 'galvL', [cx((bx0 + bx1) / 2, y - 0.014, zb, bx1 - bx0, 0.003, 0.15), ...[-1, 1].map((s) => cx((bx0 + bx1) / 2, y + 0.006, zb + s * 0.075, bx1 - bx0, 0.042, 0.003)), ...[-2.3, -1.3, -0.3, 0.05, 1.35, 2.05].map((x) => cx(x, y - 0.030, zb - 0.055, 0.030, 0.014, 0.26))]);
  const desce = (x, xt, z, yt) => [[x, y, z], [xt - Math.sign(xt - x) * 0.09, y, z], [xt - Math.sign(xt - x) * 0.02, y - 0.012, z], [xt, y - 0.06, z], [xt, yt, z]], T = PN.y1 + 0.03, px = (v) => PN.x + v, rx = (v) => RT.x + v, dz = PN.z;
  const pos = [[-2.30, y, zp], [-1.5, y, zp], ...desce(-0.6, px(-0.26), zp, T)], neg = [[-0.60, y, zn], ...desce(-0.3, px(-0.21), zn, T)], rp = desce(px(0.35), px(0.10), zp, T).reverse().concat(desce(1.2, rx(-0.15), zp, RT.y1 + 0.03)), rn = desce(px(0.38), px(0.15), zn, T).reverse().concat(desce(1.2, rx(-0.10), zn, RT.y1 + 0.03)); void dz;
  A('sala', 'cabos', 'cabo', [pos, neg, rp, rn].map((p) => fio(p, 0.0105, 90, 9))); const ca = [[x1, y + 0.10, -0.34], [RT.x + 0.45, y + 0.10, -0.34], [RT.x + 0.20, y + 0.09, -0.34], [RT.x + 0.15, y + 0.02, -0.34], [RT.x + 0.15, RT.y1 + 0.03, -0.34]]; A('sala', 'cabos', 'cinzaE', fio(ca, 0.014, 50, 10)); A('sala', 'cabos', 'galvL', cilindro(0.045, 0.012, x1 - 0.006, y + 0.10, -0.34, 'x', 24));
  R.rotas = { pos, neg, rp, rn, ca };
  // ---------- ar-condicionado ----------
  R.bloco('ar'); { const { x, y: ya, z } = AR; A('ar', 'ar', 'arB', [macia(x, ya, z, 0.86, 0.28, 0.20, 0.045, 0.010, 'x')]); A('ar', 'ar', 'cinzaE', [cx(x, ya - 0.115, z + 0.075, 0.74, 0.016, 0.050), cx(x + 0.30, ya + 0.02, z + 0.1005, 0.060, 0.018, 0.001)]); A('ar', 'ar', 'arB', cx(x, ya - 0.128, z + 0.096, 0.74, 0.004, 0.046).translate(0, 0, 0)); A('ar', 'ar', 'chapaI', [cx(x, ya + 0.050, z + 0.1002, 0.80, 0.0025, 0.0012), ...Array.from({ length: 9 }, (_, i) => cx(x - 0.32 + i * 0.08, ya + 0.1402, z, 0.05, 0.001, 0.12))]); const m = luz('ledAr', 0x35ff7a, 0x1c6b3c); m.userData.fixo = true; m.emissiveIntensity = 1.2; A('ar', 'ar', R.mat('ar', m), cilindro(0.004, 0.002, x + 0.355, ya + 0.02, z + 0.101, 'z', 12)); A('ar', 'ar', 'branco', fio([[x - 0.38, ya - 0.08, z - 0.06], [x - 0.47, ya - 0.10, z - 0.075], [x - 0.49, ya - 0.06, z - 0.08], [x - 0.49, ya + 0.24, z - 0.08]], 0.016, 20, 10)); }
  // ---------- exaustor na parede ----------
  R.bloco('exa'); let paEx; { const { x, y: ye, z } = EXA, s = 0.165; A('exa', 'exaustor', 'branco', [caixa(x - s, ye - s, z, x + s, ye - s + 0.022, z + 0.055), caixa(x - s, ye + s - 0.022, z, x + s, ye + s, z + 0.055), caixa(x - s, ye - s + 0.022, z, x - s + 0.022, ye + s - 0.022, z + 0.055), caixa(x + s - 0.022, ye - s + 0.022, z, x + s, ye + s - 0.022, z + 0.055)]); A('exa', 'exaustor', 'pretoL', cx(x, ye, z + 0.003, 2 * s - 0.04, 2 * s - 0.04, 0.006)); A('exa', 'exaustor', 'branco', new THREE.TorusGeometry(0.132, 0.010, 8, 48).translate(x, ye, z + 0.048)); A('exa', 'exaustor', 'inox', [0.045, 0.075, 0.105].map((r) => new THREE.TorusGeometry(r, 0.0016, 6, 44).translate(x, ye, z + 0.058)).concat([0, 1, 2, 3].map((k) => cilindro(0.0018, 0.268, 0, 0, 0, 'y', 6).rotateZ(k * Math.PI / 4).translate(x, ye, z + 0.059)))); paEx = new THREE.Mesh(helice(0.122, 6), R.mat('exaustor', 'cinzaE', 'pa')); paEx.position.set(x, ye, z + 0.030); R.malha(paEx, 'exa', 'exaustor', 'pa', { sombra: false }); }
  const bl = (n) => R.blocos.get(n).g; let vis = '';
  return { cena, sombra, est, paEx,
    /** paredes de costas para a câmera saem da frente */
    paredes(c) { const a = c.z > z0 - 0.02, b = c.x > x0 - 0.02, d = c.x < x1 + 0.02, k = `${a}${b}${d}`; if (k === vis) return; vis = k; bl('pFundo').visible = bl('ar').visible = bl('exa').visible = a; bl('pEsq').visible = b; bl('pDir').visible = d; } };
}
void torno; void TAU;
