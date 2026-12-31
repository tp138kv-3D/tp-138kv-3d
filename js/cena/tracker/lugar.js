// Lugar: terra clara avermelhada, pouca vegetação, fundo de papel (estúdio) ou céu com sol na hora escolhida, e fileiras extras.
import * as THREE from 'three';
import { comum } from '../materiais.js';
import { M, v3, juntar, cilindro, mat4 } from './base.js';
import { cx } from './estrutura.js';
import { material, texTracker, avulso } from './materiais.js';

const mudo = (o) => { o.raycast = () => {}; return o; };
/** direção do sol (didática): leste de manhã, um pouco ao norte ao meio-dia, oeste à tarde */
export function direcaoSol(h, v = v3(0, 0, 0)) { const a = ((h - 12) / 12) * Math.PI, k = 0.36; return v.set(-Math.sin(a), Math.cos(a) * Math.cos(k), -Math.cos(a) * Math.sin(k) - 0.0001).normalize(); }
const SOL_ESTUDIO = v3(0.62, 0.80, 0.42).normalize();

const CEU = `varying vec3 vD; varying vec4 vP; uniform vec3 uSol; uniform float uTermo, uCeu, uHdr;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float r2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float f2(vec2 p){return r2(p)*.5+r2(p*2.1)*.27+r2(p*4.3)*.15+r2(p*9.)*.08;}
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.), alto=smoothstep(-.02,.42,uSol.y);
 vec3 hz=mix(vec3(.98,.66,.40),vec3(.80,.87,.90),alto), ze=mix(vec3(.30,.38,.58),vec3(.25,.50,.78),alto);
 vec3 c=mix(hz,ze,pow(smoothstep(0.,.8,y),.58));
 if(d.y>.02){ vec2 p=d.xz/(d.y+.14)*1.1; float n=smoothstep(.55,.84,f2(p+7.)); c=mix(c,mix(vec3(1.,.80,.62),vec3(.97),alto),n*.65*smoothstep(.03,.24,d.y)); }
 float s=max(dot(d,uSol),0.); vec3 cs=mix(vec3(1.,.62,.28),vec3(1.,.93,.75),alto);
 c+=cs*(pow(s,9.)*.16+pow(s,120.)*.45)*uCeu; c=mix(c,vec3(1.,.98,.88)*(1.+uHdr*8.),smoothstep(.99935,.9996,s)*uCeu);
 float a=atan(d.z,d.x)*7.; float m1=.022+.026*r2(vec2(a,3.))+.010*r2(vec2(a*3.3,8.)); c=mix(c,mix(vec3(.62,.50,.46),vec3(.62,.70,.72),alto),1.-smoothstep(m1-.0015,m1+.0015,d.y));
 if(d.y<0.) c=uHdr>.5?vec3(.62,.49,.39):mix(vec3(.91,.71,.55),vec3(.78,.81,.81),alto);
 if(uHdr<.5){ vec2 q=vP.xy/vP.w; float r=length(q*vec2(.75,.8)-vec2(0.,.12)); vec3 papel=mix(vec3(.945,.93,.895),vec3(.80,.775,.725),smoothstep(.1,1.35,r)); c=mix(papel,c*c*.35+c*.65,uCeu); }
 c=mix(c,vec3(.05,.02,.13),uTermo); gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
function abobada(hdr, uni) {
  const frag = hdr ? CEU.replace('#include <colorspace_fragment>', '') : CEU.replace('gl_FragColor=vec4(c,1.);', 'gl_FragColor=vec4(pow(c,vec3(2.2)),1.);');
  const o = mudo(new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...uni, uHdr: { value: hdr }, uTermo: comum.uTermo }, vertexShader: 'varying vec3 vD; varying vec4 vP; void main(){ vD=position; vP=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=vP; }', fragmentShader: frag }))); o.frustumCulled = false; o.renderOrder = -10; return o;
}

export function criarLugar(renderer) {
  const cena = new THREE.Scene(), uni = { uSol: { value: SOL_ESTUDIO.clone() }, uCeu: { value: 0 } };
  { const t = new THREE.Scene(), u = { uSol: { value: SOL_ESTUDIO }, uCeu: { value: 0.35 } }; t.add(abobada(1, u)); const pm = new THREE.PMREMGenerator(renderer); cena.environment = pm.fromScene(t, 0.015, 1, 1000).texture; pm.dispose(); }
  const ceu = abobada(0, uni); cena.add(ceu); cena.fog = new THREE.Fog(0xccc4b4, 1e5, 1e6);
  const sol = new THREE.DirectionalLight(0xfff1dc, 3.0); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 2.2; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02; cena.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight(0xe9f1f7, 0xdcc3ae, 0.90); cena.add(hemi); const enche = new THREE.DirectionalLight(0xfff6ea, 0.55); enche.position.set(-4, 0.9, 2.2); cena.add(enche);

  // ---------- terra ----------
  const tex = texTracker().terra, uG = { uBorda: { value: new THREE.Vector2(13, 20) }, uSuave: { value: 5.5 }, uTermo: comum.uTermo, uFuro: { value: [new THREE.Vector4(0, 0, 1, 0), new THREE.Vector4(0, 0, 1, 0)] } };
  const g = new THREE.CircleGeometry(260, 64).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 3.4, p.getZ(i) / 3.4);
  const mt = new THREE.MeshStandardMaterial({ color: 0xe3b795, map: tex, bumpMap: tex, bumpScale: 0.8, roughness: 1, transparent: true, envMapIntensity: 0.5 });
  mt.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uG); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vC; uniform vec2 uBorda; uniform float uSuave,uTermo; uniform vec4 uFuro[2];
      float hh(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);} float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      for(int i=0;i<2;i++){ vec2 q=(vC-uFuro[i].xy); float a=atan(q.y,q.x); float R=uFuro[i].z*(1.+.16*sin(a*3.+1.)+.09*sin(a*7.)); float l=length(q*vec2(1.,.8)); if(uFuro[i].w>.01 && l<R) discard; diffuseColor.rgb*=1.-.35*uFuro[i].w*(1.-smoothstep(R,R*1.35,l)); }
      float nb=vn(vC*.23)*.6+vn(vC*.9)*.3+vn(vC*3.1)*.1; diffuseColor.rgb*=mix(.88,1.10,nb); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.93,.72),smoothstep(.56,.80,vn(vC*.55+9.))*.55);
      { float t1=abs(abs(vC.x)-.78); float tr=(1.-smoothstep(.10,.26,t1))*(.5+.5*vn(vC*vec2(6.,2.))); diffuseColor.rgb*=1.-.13*tr; }`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
      { vec2 q=max(abs(vC)-uBorda,0.); gl_FragColor.a=1.-smoothstep(0.,uSuave,length(q)+1.2*(vn(vC*.7)-.5)*step(.001,length(q))); if(gl_FragColor.a<.01) discard; }`)
      .replace('#include <fog_fragment>', `#include <fog_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.17,.045,.30)+.10*diffuseColor.rgb,uTermo);`);
  };
  const chao = mudo(new THREE.Mesh(g, mt)); chao.receiveShadow = true; chao.renderOrder = -5; cena.add(chao);

  // ---------- pouca vegetação e pedras ----------
  let e = 91; const r = () => (e = (e * 16807) % 2147483647) / 2147483647;
  const tufo = (n, h, l) => { const P = [], N = [], U = []; for (let i = 0; i < n; i++) { const a = r() * 6.28, c = Math.cos(a), s = Math.sin(a), hh = h * (0.55 + r() * 0.45), o = l * (0.5 + r()), w = 0.006 + r() * 0.005, bx = c * 0.02 * r(), bz = s * 0.02 * r(); const q = [[bx - s * w, 0, bz + c * w], [bx + s * w, 0, bz - c * w], [bx + c * o * 0.4 + s * w * 0.7, hh * 0.65, bz + s * o * 0.4 - c * w * 0.7], [bx + c * o * 0.4 - s * w * 0.7, hh * 0.65, bz + s * o * 0.4 + c * w * 0.7], [bx + c * o, hh, bz + s * o]]; for (const t of [[0, 1, 2], [0, 2, 3], [3, 2, 4]]) for (const k of t) { P.push(...q[k]); N.push(0, 1, 0); U.push(0, 0); } } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return G; };
  const mm = [], cor = [], pd = [], dentro = (x, z) => !(Math.abs(x) < 1.6 && Math.abs(z) < 12) && !(z > 12.3 && z < 15.5 && x > -2 && x < 4.6);
  for (let i = 0; i < 230; i++) { const x = (r() - 0.5) * 24, z = (r() - 0.5) * 36; if (!dentro(x, z)) continue; mm.push(mat4(x, 0, z, 0, r() * 6.3, 0, 0.5 + r() * 0.8)); cor.push(new THREE.Color().setHSL(0.13 + r() * 0.09, 0.24 + r() * 0.14, 0.17 + r() * 0.10)); }
  const mato = mudo(new THREE.InstancedMesh(tufo(9, 0.20, 0.09), material('mato'), mm.length)); mato.material.color.set(0xffffff); mm.forEach((q, i) => { mato.setMatrixAt(i, q); mato.setColorAt(i, cor[i]); }); mato.receiveShadow = true; cena.add(mato);
  for (let i = 0; i < 170; i++) pd.push(mat4((r() - 0.5) * 24, 0.004, (r() - 0.5) * 36, r() * 3, r() * 6, r() * 3, [0.012 + r() * 0.03, 0.010 + r() * 0.018, 0.012 + r() * 0.03]));
  const pedra = mudo(new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), material('terraB'), pd.length)); pd.forEach((q, i) => pedra.setMatrixAt(i, q)); pedra.material.map = null; pedra.material.color.set(0xb98c6e); pedra.castShadow = pedra.receiveShadow = true; cena.add(pedra);

  // ---------- campo: fileiras extras leves, que giram junto ----------
  const cg = new THREE.Group(); cg.visible = false; cena.add(cg); const Lf = M.N * M.P, pos = [];
  const luz = avulso('vidroPV', new THREE.MeshStandardMaterial({ map: texTracker().frente.clone(), roughness: 0.16, envMapIntensity: 1.15 }), 0.62), ver = material('verso'), gal = material('galv'); luz.map.wrapS = luz.map.wrapT = THREE.RepeatWrapping; luz.map.repeat.set(1, 1);
  const chapas = (face) => juntar([-1, 1].map((s) => { const q = new THREE.PlaneGeometry(M.ML, Lf).rotateX(face * -Math.PI / 2).translate(0, face > 0 ? 0.153 : 0.120, s * (0.35 + Lf / 2)), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i), u.getY(i) * M.N); return q; }));
  ver.map = null; const bord = juntar([-1, 1].flatMap((s) => [...[-1, 1].map((k) => cx(k * M.ML / 2, 0.137, s * (0.35 + Lf / 2), 0.010, 0.036, Lf)), ...[0, 1].map((k) => cx(0, 0.137, s * (0.35 + Lf * k), M.ML, 0.036, 0.01))])), vg = cx(0, 0, 0, 0.12, 0.12, Lf * 2 + 1.0), post = juntar([-10.6, -7, -3.5, 0, 3.5, 7, 10.6].map((z) => cx(0, (M.H - 0.1) / 2 - 0.2, z, 0.12, M.H + 0.2, 0.07)));
  for (let i = -5; i <= 4; i++) for (const zo of [-25.6, 0, 27.8]) { const x = 3 + i * 6; if (zo === 0 && (x === 3 || x === -3)) continue; pos.push([x, zo]); }
  const mk = (g, m) => { const o = mudo(new THREE.InstancedMesh(g, m, pos.length)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; cg.add(o); return o; }, gm = [mk(chapas(1), luz), mk(chapas(-1), ver), mk(bord, material('aluminio')), mk(vg, gal)], pp = mk(post, gal); pos.forEach(([x, z], i) => pp.setMatrixAt(i, mat4(x, 0, z))); let ac = null;
  const giraCampo = (a) => { if (!cg.visible || a === ac) return; ac = a; for (const o of gm) { pos.forEach(([x, z], i) => o.setMatrixAt(i, mat4(x, M.H, z, 0, 0, a))); o.instanceMatrix.needsUpdate = true; } };

  // ---------- luz conforme a hora ----------
  const est = { dir: SOL_ESTUDIO.clone(), centro: v3(0, 0, 0), meia: 16 }, QH = new THREE.Color(0xffb27a), QA = new THREE.Color(0xfff1dc), c0 = new THREE.Color(0xccc4b4), c1 = new THREE.Color(0.80, 0.50, 0.30), c2 = new THREE.Color(0.58, 0.63, 0.63);
  /** dir: direção do sol; ceu: 0 estúdio .. 1 céu; campo: 0..1 */
  function luzes(dir, ceu, campo) {
    est.dir.copy(dir); uni.uSol.value.copy(dir); uni.uCeu.value = ceu; const alto = Math.min(1, Math.max(0, (dir.y + 0.02) / 0.42)), forte = Math.min(1, Math.max(0, (dir.y + 0.015) / 0.12)), k = 1 - ceu;
    sol.intensity = 3.0 * (k + ceu * forte * (0.72 + 0.35 * alto)); sol.color.copy(QA).lerp(QH, ceu * (1 - alto)); hemi.intensity = 0.85 * (k + ceu * (0.42 + 0.5 * alto)); enche.intensity = 0.55 * (k + ceu * 0.45); cena.environmentIntensity = 0.80 * (k + ceu * (0.42 + 0.68 * alto));
    const lon = Math.max(ceu, campo); cena.fog.near = ceu > 0.02 ? 45 + 200 * k : 1e5; cena.fog.far = ceu > 0.02 ? 230 + 1200 * k : 1e6; cena.fog.color.copy(c1).lerp(c2, alto); void c0;
    uG.uBorda.value.set(13 + 230 * ceu + (campo && !ceu ? 22 * campo : 0), 20 + 230 * ceu + (campo && !ceu ? 22 * campo : 0)); uG.uSuave.value = 5.5 + 10 * lon; cg.visible = campo > 0.5;
  }
  /** encaixa a sombra na região olhada */
  function sombra(centro, meia) {
    const c = sol.shadow.camera; est.centro.copy(centro); est.meia = meia; sol.target.position.copy(centro); const d = est.dir.clone(); d.y = Math.max(d.y, 0.035); d.normalize(); sol.position.copy(centro).addScaledVector(d, 60);
    if (c.right !== meia) { c.left = c.bottom = -meia; c.right = c.top = meia; c.near = 1; c.far = 140; c.updateProjectionMatrix(); sol.shadow.normalBias = 0.0022 * meia; sol.shadow.bias = -0.00012; } sol.target.updateMatrixWorld();
  }
  return { cena, sol, luzes, sombra, est, giraCampo, campo: cg, furo: uG.uFuro.value, tufo, SOL_ESTUDIO };
}
