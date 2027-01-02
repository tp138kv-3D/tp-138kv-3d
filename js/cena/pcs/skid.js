// Chão, base do skid com bacia coletora aberta, aterramento e luz do lugar.
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { comum } from '../materiais.js';
import { THREE, SK, QG, Y0, v3, cx, macia, caixa, cilindro, fio, parafusos } from './base.js';
import { tela } from './materiais.js';

const PIT = { x0: 0.16, x1: 2.98, z0: -1.10, z1: 1.10 }; // trecho aberto embaixo do transformador
export function criarLugar(R, renderer) {
  const cena = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), amb = new RoomEnvironment(); cena.environment = pm.fromScene(amb, 0.03).texture; cena.environmentIntensity = 0.5; pm.dispose(); amb.dispose?.();
  const fundo = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTermo: comum.uTermo }, vertexShader: 'varying vec4 vP; void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); vP=gl_Position; }',
    fragmentShader: 'varying vec4 vP; uniform float uTermo; void main(){ vec2 p=vP.xy/vP.w; float r=length(p*vec2(.75,.8)-vec2(0.,.12)); vec3 c=mix(vec3(.945,.93,.895),vec3(.80,.775,.725),smoothstep(.1,1.35,r)); c=mix(c,vec3(.05,.02,.13),uTermo); gl_FragColor=vec4(c,1.); }' })); fundo.frustumCulled = false; fundo.renderOrder = -10; fundo.raycast = () => {}; cena.add(fundo);
  const sol = new THREE.DirectionalLight(0xfff3df, 2.1); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 3; cena.add(sol, sol.target); const contra = new THREE.DirectionalLight(0xe2ecf6, 0.7); contra.position.set(-5, 3, -4); cena.add(contra, new THREE.HemisphereLight(0xf3f6fa, 0xd9b396, 0.62));
  const dir = v3(0.62, 0.95, 0.78).normalize(), est = { centro: v3(1e3, 0, 0), meia: 0 };
  /** encaixa a sombra na região olhada */
  const sombra = (c, meia) => { if (meia === est.meia && c.distanceTo(est.centro) < 1e-6) return false; est.centro.copy(c); est.meia = meia; const s = sol.shadow.camera; sol.target.position.copy(c); sol.position.copy(c).addScaledVector(dir, 16); s.left = s.bottom = -meia; s.right = s.top = meia; s.near = 0.5; s.far = 34; s.updateProjectionMatrix(); sol.shadow.normalBias = 0.0035 * meia; sol.shadow.bias = -0.0002; sol.target.updateMatrixWorld(); return true; };

  const A = (b, id, mt, g, z = '', op) => R.add(b, id, mt, g, z, op);
  R.bloco('chao'); { const m = R.mat('chao', 'chao'); m.alphaMap = tela(256, 256, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, w * 0.28, w / 2, w / 2, w * 0.5); q.addColorStop(0, '#fff'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, w); }, { srgb: false }); const g = new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2).scale(10.5, 1, 6.2); A('chao', 'chao', m, g, '', { sombra: false }); }
  A('chao', 'chao', 'concreto', caixa(SK.x0 - 0.35, 0.002, SK.z0 - 0.35, SK.x1 + 0.35, 0.16, SK.z1 + 0.35));
  // ---------- vigas e piso ----------
  R.bloco('base'); const { x0, x1, z0, z1 } = SK, y = Y0, yb = 0.16, viga = (a, b, c, d) => caixa(a, yb, b, c, y - 0.008, d);
  A('base', 'base', 'skid', [viga(x0, z1 - 0.06, x1, z1), viga(x0, z0, x1, z0 + 0.06), viga(x0, z0, x0 + 0.06, z1), viga(x1 - 0.06, z0, x1, z1), viga(PIT.x0 - 0.08, z0, PIT.x0, z1), viga(PIT.x1, z0, PIT.x1 + 0.08, z1), ...[z1 - 0.005, z0 - 0.055].map((z) => caixa(x0, yb, z, x1, yb + 0.03, z + 0.06)), ...[-3.3, -1.6, 3.9].flatMap((x) => [caixa(x, yb, z1, x + 0.03, y - 0.01, z1 + 0.05), caixa(x, yb, z0 - 0.05, x + 0.03, y - 0.01, z0)])]);
  const chapaPiso = (a, b, c, d) => { const g = new THREE.BoxGeometry(c - a, 0.012, d - b).translate((a + c) / 2, y - 0.006, (b + d) / 2), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 0.16, p.getZ(i) / 0.16); return g; };
  A('base', 'base', 'piso', [chapaPiso(x0, z0, PIT.x0 - 0.04, z1), chapaPiso(PIT.x1 + 0.04, z0, x1, z1)]);
  // ---------- bacia coletora ----------
  A('base', 'bacia', 'skid', [caixa(PIT.x0, yb, z0 + 0.06, PIT.x1, yb + 0.02, z1 - 0.06), ...[0.78, 1.92].map((x) => caixa(x, y - 0.20, z0, x + 0.18, y - 0.02, z1)), ...[-0.62, 0.44].map((z) => caixa(PIT.x0, y - 0.20, z, PIT.x1, y - 0.02, z + 0.18)),
    ...[1, -1].map((s) => { const g = new THREE.BoxGeometry(PIT.x1 - PIT.x0, 0.016, 0.52).rotateX(-s * 0.16).translate((PIT.x0 + PIT.x1) / 2, y + 0.02, s * (z1 + 0.22)); return g; }), ...[1, -1].map((s) => cx((PIT.x0 + PIT.x1) / 2, y + 0.085, s * (z1 + 0.475), PIT.x1 - PIT.x0, 0.07, 0.016))]);
  A('base', 'bacia', 'galvP', [-0.30, -0.18, -0.06].map((z) => cilindro(0.032, PIT.x1 - PIT.x0, (PIT.x0 + PIT.x1) / 2, 0.30, z, 'x', 12)));
  // ---------- aterramento: barras na viga, cordoalha até o chão ----------
  const barra = (x, z, s) => { A('base', 'aterramento', 'galvP', [cx(x, 0.42, z + s * 0.05, 0.30, 0.05, 0.008), ...[-1, 1].map((k) => cx(x + k * 0.14, 0.42, z + s * 0.025, 0.03, 0.05, 0.05))]); A('base', 'aterramento', 'parafuso', parafusos([-0.07, 0, 0.07].map((k) => [x + k, 0.42, z + s * 0.058]), 0.012, 0.012)); A('base', 'aterramento', 'cobreP', [-0.07, 0.07].map((k) => fio([[x + k, 0.42, z + s * 0.07], [x + k * 1.4, 0.36, z + s * 0.16], [x + k * 1.6, 0.19, z + s * 0.34], [x + k * 1.9, 0.02, z + s * 0.50]], 0.009, 30, 8))); };
  barra(-4.1, z1, 1); barra(3.9, z0, -1);
  A('base', 'aterramento', 'verdeP', [fio([[QG.x0 + 0.1, Y0 + 0.10, QG.z1 + 0.01], [QG.x0 + 0.1, Y0 + 0.02, QG.z1 + 0.07], [QG.x0 + 0.06, Y0 + 0.012, 0.9], [QG.x0 + 0.1, Y0 + 0.012, z1 - 0.03]], 0.008, 30, 7), fio([[3.60, Y0 + 0.16, 0.765], [3.60, Y0 + 0.05, 0.80], [3.66, Y0 + 0.012, 0.92], [3.9, Y0 + 0.012, z1 - 0.03]], 0.008, 30, 7), fio([[0.60, 1.02, 0.60], [0.56, 0.90, 0.70], [0.5, Y0 - 0.01, 0.9], [0.45, Y0 - 0.01, 1.2]], 0.008, 30, 7)]);
  A('base', 'aterramento', 'amareloP', [cilindro(0.030, 0.004, 3.60, Y0 + 0.22, 0.754, 'z', 24)]);
  void macia;
  return { cena, sombra, est };
}
