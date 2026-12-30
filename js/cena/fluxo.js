// Fluxo de energia: tubos com pulsos que caminham. Cada tubo é desenhado duas vezes:
// nítido onde está à vista e esmaecido onde passa por trás/dentro de outra peça.
import * as THREE from 'three';
import { comum, CORES } from './materiais.js';
import { v3 } from './geometria.js';

const VERT = `varying float vU; varying vec3 vN; varying vec3 vV; uniform float uLen,uR,uRMin,uPxMax,uPx;
void main(){ vU=uv.x*uLen; vec4 mv=modelViewMatrix*vec4(position,1.);
 // de perto o tubo afina até quase o cabo; de longe engrossa um pouco para não sumir
 if(uPxMax>0.){ float u=-mv.z*uPx; float r=clamp(uR,min(uR*3.,1.3*u),max(uRMin,uPxMax*u)); mv=modelViewMatrix*vec4(position+normal*(r-uR),1.); } vN=normalize(normalMatrix*normal); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`;
const FRAG = `varying float vU; varying vec3 vN; varying vec3 vV; uniform vec3 uCor; uniform float uFase,uInt,uPasso,uFantasma,uTermo,uSentido;
void main(){ float f=fract(uSentido*vU/uPasso-uFase); float p=smoothstep(0.,.55,f)*(1.-smoothstep(.86,1.,f));
 float n=clamp(dot(normalize(vN),normalize(vV)),0.,1.);
 vec3 c=mix(uCor*.55,uCor*(.85+.35*n)+vec3(.30)*pow(p*n,3.),.15+.85*p);
 float a=uInt*(.55+.45*p)*uFantasma*(1.-uTermo); if(a<.01) discard; gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
}`;

export const pxMundo = { value: 0.001 }; // metros por pixel a 1 m da câmera

export class Fluxo {
  constructor() { this.grupo = new THREE.Group(); this.itens = []; }
  /** camada: chave de ligar/desligar; passo: distância entre pulsos (m); vel: pulsos/s */
  add(camada, pontos, { raio = 0.006, cor, passo = 0.12, vel = 1, seg = 0, fechado = false, defasagem = 0, fantasma = 0.3, tensao = 0.5, raioMin = 0, pxMax = 0, extra = {} }) {
    const curva = Array.isArray(pontos) ? new THREE.CatmullRomCurve3(pontos, fechado, 'catmullrom', tensao) : pontos;
    const L = curva.getLength();
    const geo = new THREE.TubeGeometry(curva, seg || Math.max(12, Math.min(420, Math.round(L / (raio * 2.2)))), raio, 7, fechado);
    const passoR = L / Math.max(1, Math.round(L / passo));
    const u = { uCor: { value: new THREE.Color(cor) }, uFase: { value: 0 }, uInt: { value: 0 }, uPasso: { value: passoR }, uLen: { value: L }, uTermo: comum.uTermo, uSentido: { value: 1 }, uR: { value: raio }, uRMin: { value: raioMin }, uPxMax: { value: pxMax }, uPx: pxMundo };
    const mk = (fantasmaV, dt) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...u, uFantasma: { value: fantasmaV } }, transparent: true, depthTest: dt, depthWrite: false });
    const g = new THREE.Group();
    const a = new THREE.Mesh(geo, mk(1, true)); a.renderOrder = 12;
    g.add(a);
    if (fantasma > 0) { const b = new THREE.Mesh(geo, mk(fantasma, false)); b.renderOrder = 11; g.add(b); }
    g.traverse((o) => { o.raycast = () => {}; });
    this.grupo.add(g);
    const it = { camada, g, u, curva, vel, defasagem, int: 0, alvo: 0, fase: defasagem, extra };
    this.itens.push(it); return it;
  }
  /** intensidade(it) → 0..1 ; velocidade(it) → multiplicador */
  atualizar(dt, intensidade, velocidade) {
    let vivo = false;
    for (const it of this.itens) {
      it.alvo = intensidade(it);
      it.int += (it.alvo - it.int) * Math.min(1, dt * 6);
      if (Math.abs(it.alvo - it.int) > 0.004) vivo = true;
      it.fase = (it.fase + dt * it.vel * velocidade(it)) % 1;
      it.u.uFase.value = it.fase; it.u.uInt.value = it.int; it.g.visible = it.int > 0.015;
      if (it.g.visible) vivo = true;
    }
    return vivo;
  }
}

/** Fluxos internos do TP (coordenadas locais do TP). */
export function fluxoTP(tp) {
  const f = new Fluxo();
  const CY = 0.2625, A = 0.0725, B = 0.0495;
  const volta = (d, x0, x1, n) => { // hélice acompanhando a seção arredondada da bobina
    const P = [], cant = [[1, -1], [-1, -1], [-1, 1], [1, 1]];
    for (let k = 0; k < n; k++) for (let q = 0; q < 4; q++) for (let i = 0; i < 4; i++) {
      const t = (k + (q + i / 4) / 4) / n, a = (i / 3) * Math.PI / 2, [sy, sz] = cant[q], par = q % 2 === 0;
      const c = par ? Math.cos(a) : Math.sin(a), s = par ? Math.sin(a) : Math.cos(a);
      P.push(v3(x0 + (x1 - x0) * t, CY + sy * (A + d * c), sz * (B + d * s)));
    }
    return P;
  };
  // 1. primário: barra → tubo → bobina → H2 → terra
  f.add('primario', [v3(-1.02, 2.12, 0), v3(-0.78, 1.98, 0), v3(-0.55, 1.875, 0), v3(-0.40, 1.843, 0), v3(-0.25, 1.841, 0), v3(-0.205, 1.82, 0.003), v3(-0.12, 1.806, 0.003), v3(-0.03, 1.80, 0.003), v3(0.0, 1.76, 0.004), v3(0, 1.4, 0.004), v3(0, 1.0, 0.004), v3(0, 0.6, 0.004), v3(0, 0.47, 0.004), v3(-0.03, 0.452, 0), v3(-0.075, 0.445, 0)], { raio: 0.009, cor: CORES.primario, passo: 0.16, vel: 1.5 });
  f.add('primario', volta(0.1085, -0.075, 0.075, 7), { raio: 0.0045, cor: CORES.primario, passo: 0.16, vel: 1.5, seg: 460 });
  f.add('primario', [v3(0.078, 0.44, 0), v3(0.135, 0.38, 0.004), v3(0.156, 0.33, 0.012), v3(0.158, 0.2, 0.012), v3(0.175, 0.13, 0.006), v3(0.23, 0.112, 0), v3(0.33, 0.112, 0), v3(0.428, 0.112, 0), ...tp.caminhos.cordH2.slice(1)], { raio: 0.0072, cor: CORES.primario, passo: 0.16, vel: 1.5 });
  f.add('primario', tp.caminhos.aterra, { raio: 0.0074, cor: CORES.terra, passo: 0.16, vel: 1.5, fantasma: 0.15 });
  // 2. fluxo magnético: circula pela perna central e volta pelas laterais
  const laco = (y, z0, zr, xr) => { const P = [], r = 0.035, sg = Math.sign(zr);
    const L = [[-xr, z0], [xr, z0], [xr, zr], [-xr, zr]];
    for (let i = 0; i < 4; i++) { const a = L[i], b = L[(i + 1) % 4], d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uz = (b[1] - a[1]) / d; for (const t of [r, d * 0.35, d * 0.65, d - r]) P.push(v3(a[0] + ux * t, y, a[1] + uz * t)); }
    return P; };
  [0.212, 0.2625, 0.313].forEach((y, i) => {
    f.add('magnetico', laco(y, 0.004, 0.208, 0.2), { raio: 0.0058, cor: CORES.magnetico, passo: 0.13, vel: 1.1, fechado: true, defasagem: i * 0.33, seg: 200 });
    f.add('magnetico', laco(y, -0.022, -0.208, 0.2), { raio: 0.0058, cor: CORES.magnetico, passo: 0.13, vel: 1.1, fechado: true, defasagem: i * 0.33 + 0.15, seg: 200, fantasma: 0.22 });
  });
  // 3. secundários: bobina interna → caixa → bornes → cabo
  const bp = tp.bornesPos, sai = (n, zc, x0, cor, d) => {
    const p = bp[n];
    f.add('secundario', volta(d, 0.12, -0.12, 4), { raio: 0.0036, cor, passo: 0.1, vel: 1.2, seg: 260 });
    f.add('secundario', [v3(-0.13, 0.35, 0), v3(-0.165, 0.352, zc * 0.4), v3(-0.215, 0.33, zc * 0.8), v3(-0.27, 0.285, zc), v3(-0.36, p.y, p.z), v3(-0.47, p.y, p.z), v3(-0.505, p.y, p.z), v3(-0.520, p.y - 0.03, p.z), v3(-0.517, p.y - 0.09, (p.z + zc) / 2), v3(-0.47, 0.105, zc), v3(-0.44, 0.065, zc), v3(-0.435, 0, zc), v3(-0.44, -0.2, zc), v3(-0.42, -0.42, zc), v3(-0.45, -0.538, zc * 1.3), v3(-0.60, -0.541, zc * 1.5)], { raio: 0.0062, cor, passo: 0.11, vel: 1.2, fantasma: 0.4 });
  };
  sai('1X2', -0.055, 0, CORES.secundario, 0.028); sai('2X2', 0.055, 0, 0x57a639, 0.014);
  return f;
}
