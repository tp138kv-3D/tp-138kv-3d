// Dois ambientes: estúdio (fundo de papel claro) e pátio (céu do norte de Minas, brita).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { comum, tela, ruido, remendar } from './materiais.js';

export const SOL = new THREE.Vector3(0.55, 0.78, 0.62).normalize();

const CEU_F = `varying vec3 vD; uniform vec3 uSol; uniform float uTermo, uHdr;
float h(float n){return fract(sin(n)*43758.5);} float r1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float r2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float f2(vec2 p){return r2(p)*.5+r2(p*2.1)*.27+r2(p*4.3)*.15+r2(p*9.)*.08;}
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.);
 vec3 c=mix(vec3(.80,.87,.90),vec3(.33,.57,.80),pow(smoothstep(0.,.75,y),.62));
 if(d.y>.02){ vec2 p=d.xz/(d.y+.12)*1.3; float n=smoothstep(.52,.80,f2(p+3.)); c=mix(c,vec3(.97,.97,.96),n*.8*smoothstep(.03,.22,d.y)); }
 float s=max(dot(d,uSol),0.); c+=vec3(1.,.9,.7)*(pow(s,300.)*(1.+uHdr*14.)+pow(s,10.)*.10);
 float a=atan(d.z,d.x)*9.; float m1=.028+.030*r1(a+4.)+.012*r1(a*3.1); float m2=.010+.020*r1(a*1.7+20.)+.006*r1(a*7.);
 c=mix(c,vec3(.70,.76,.77),1.-smoothstep(m1-.002,m1+.002,d.y)); c=mix(c,vec3(.66,.70,.64),1.-smoothstep(m2-.001,m2+.001,d.y));
 if(d.y<0.) c=mix(vec3(.68,.72,.66),vec3(.66,.62,.54),smoothstep(0.,-.08,d.y));
 c=mix(c,mix(vec3(.10,.03,.24),vec3(.02,.015,.09),smoothstep(0.,.4,d.y)),uTermo);
 gl_FragColor=vec4(c,1.); }`;
export function criarCeu(hdr = 0) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSol: { value: SOL }, uTermo: comum.uTermo, uHdr: { value: hdr } },
    vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: hdr ? CEU_F : CEU_F.replace('gl_FragColor=vec4(c,1.);', 'gl_FragColor=vec4(c*c,1.);\n#include <colorspace_fragment>\n') });
  const o = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), m); o.frustumCulled = false; o.renderOrder = -10; o.raycast = () => {};
  return o;
}

export function criarEstudio(renderer) {
  const cena = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  const sala = new RoomEnvironment(); const env = pm.fromScene(sala, 0.03); cena.environment = env.texture; cena.environmentIntensity = 0.7; pm.dispose();
  const fundo = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTermo: comum.uTermo },
    vertexShader: 'varying vec4 vP; void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); vP=gl_Position; }',
    fragmentShader: `varying vec4 vP; uniform float uTermo; void main(){ vec2 p=vP.xy/vP.w; float r=length(p*vec2(.75,.8)-vec2(0.,.12)); vec3 c=mix(vec3(.955,.94,.905),vec3(.79,.765,.715),smoothstep(.1,1.35,r)); c=mix(c,vec3(.05,.02,.13),uTermo); gl_FragColor=vec4(c,1.); }` }));
  fundo.frustumCulled = false; fundo.renderOrder = -10; fundo.raycast = () => {}; cena.add(fundo);
  const sol = new THREE.DirectionalLight(0xfff3e0, 2.6); sol.position.set(-1.9, 6.6, 3.0); sol.target.position.set(0, 1.3, 0);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.012;
  const c = sol.shadow.camera; c.left = -2; c.right = 2; c.top = 3.4; c.bottom = -2.6; c.near = 1; c.far = 14; c.updateProjectionMatrix();
  cena.add(sol, sol.target);
  const contra = new THREE.DirectionalLight(0xdfeaf5, 1.1); contra.position.set(3.5, 3, -3); cena.add(contra);
  const frente = new THREE.DirectionalLight(0xfff8ee, 0.7); frente.position.set(3, 1.2, 4); cena.add(frente);
  // piso: some na borda para se fundir com o fundo; só recebe sombra
  const piso = new THREE.Mesh(new THREE.CircleGeometry(3.4, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: 0x3a2a1c, opacity: 0.34 })); piso.receiveShadow = true;
  piso.material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vC;').replace('#include <tonemapping_fragment>', 'gl_FragColor.a*=1.-smoothstep(.9,3.2,length(vC));\n#include <tonemapping_fragment>'); }; piso.raycast = () => {}; cena.add(piso);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.08, 0.02, 96), remendar(new THREE.MeshStandardMaterial({ color: 0xa3a19b, roughness: 0.95 }), 0.2)); base.position.y = -0.0105; base.receiveShadow = true; base.raycast = () => {}; cena.add(base);
  piso.position.y = -0.021;
  return { cena, sol };
}

export function criarPatio(renderer) {
  const cena = new THREE.Scene();
  const tmp = new THREE.Scene(); tmp.add(criarCeu(1));
  const pm = new THREE.PMREMGenerator(renderer); cena.environment = pm.fromScene(tmp, 0.01, 1, 1000).texture; cena.environmentIntensity = 0.85; pm.dispose();
  cena.add(criarCeu(0));
  cena.fog = new THREE.Fog(0xaeb8a8, 90, 280);
  const sol = new THREE.DirectionalLight(0xfff0d8, 3.1); sol.target.position.set(-1, 0, -2); sol.position.copy(SOL).multiplyScalar(45).add(sol.target.position);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 3; sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.05;
  const c = sol.shadow.camera; c.left = -24; c.right = 24; c.top = 18; c.bottom = -18; c.near = 5; c.far = 95; c.updateProjectionMatrix();
  cena.add(sol, sol.target);
  // terreno e brita
  const terra = tela(512, 512, (g, w, h) => { ruido(16000, 212, 22, 3)(g, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${90 + (i * 37) % 60},${110 + (i * 17) % 40},60,.07)`; g.beginPath(); g.arc((i * 97) % w, (i * 211) % h, 4 + (i % 22), 0, 7); g.fill(); } }, { repetir: [34, 34], aniso: 8 });
  const chao = new THREE.Mesh(new THREE.CircleGeometry(300, 48).rotateX(-Math.PI / 2), remendar(new THREE.MeshStandardMaterial({ color: 0xb39a72, map: terra, roughness: 1 }), 0.3)); chao.position.y = -0.03; chao.receiveShadow = true; chao.raycast = () => {};
  const br = tela(512, 512, (g, w, h) => { g.fillStyle = '#6d6a64'; g.fillRect(0, 0, w, h); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5200; i++) { const x = r() * w, y = r() * h, t = 3 + r() * 6, v = 125 + r() * 105 | 0; for (const [ox, oy] of [[0, 0], [w, 0], [0, h]]) { g.fillStyle = `rgb(${v},${v - 3},${v - 9})`; g.beginPath(); const a0 = r() * 6; for (let k = 0; k < 5; k++) { const a = a0 + k * 1.256, q = t * (0.7 + r() * 0.5); g.lineTo(x - ox + Math.cos(a) * q, y - oy + Math.sin(a) * q * 0.8); } g.fill(); if (x > 10 && y > 10) break; } } }, { repetir: [16, 9], aniso: 8 });
  const brita = new THREE.Mesh(new THREE.PlaneGeometry(44, 27).rotateX(-Math.PI / 2), remendar(new THREE.MeshStandardMaterial({ map: br, bumpMap: br, bumpScale: 2.5, roughness: 0.97 }), 0.27)); brita.position.set(0, 0, -3); brita.receiveShadow = true; brita.raycast = () => {};
  cena.add(chao, brita);
  return { cena, sol, brita, chao };
}
