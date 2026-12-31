// Materiais do transformador: reaproveita a fábrica do TP e troca o remendo de shader
// por um próprio (alerta pulsante, temperatura que sobe com a altura, manchas na escala do equipamento).
import * as THREE from 'three';
import { comum, material as materialTP, tela, ruido } from '../materiais.js';

export const comumT = { uPulso: { value: 0 }, uCalor: { value: 0.6 }, uCorAlerta: { value: new THREE.Color(0xff3b12) } };

const GLSL_F = `
varying vec3 vWp; varying vec3 vLp; varying float vCima;
uniform float uTermo, uTempo, uTemp, uSobe, uRaio, uRealce, uDef, uDefTipo, uApaga, uAlerta, uPulso, uCalor; uniform vec4 uQuente; uniform vec3 uCorRealce, uCorAlerta;
float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return ns(p)*.5+ns(p*2.1)*.3+ns(p*4.7)*.2; }
vec3 ferro(float t){ t=clamp(t,0.,1.);
 vec3 c=mix(vec3(.03,.02,.16),vec3(.36,.05,.50),smoothstep(0.,.28,t)); c=mix(c,vec3(.85,.22,.28),smoothstep(.25,.52,t));
 c=mix(c,vec3(.99,.62,.10),smoothstep(.5,.76,t)); return mix(c,vec3(1.,.98,.80),smoothstep(.76,1.,t)); }
`;

/** temp: temperatura relativa 0..1 no termovisor; sobe: quanto esquenta do pé ao topo com a carga. */
export function remendar(m, temp = 0.3, sobe = 0) {
  const u = { uTemp: { value: temp }, uSobe: { value: sobe }, uRaio: { value: 0 }, uRealce: { value: 0 }, uDef: { value: 0 }, uDefTipo: { value: 0 }, uApaga: { value: 0 }, uAlerta: { value: 0 } };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, comum, comumT);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vLp; varying float vCima;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wpp = vec4(transformed,1.); vec3 nn = objectNormal;
      #ifdef USE_INSTANCING
        wpp = instanceMatrix * wpp; nn = mat3(instanceMatrix) * nn;
      #endif
      vLp = wpp.xyz; vWp = (modelMatrix * wpp).xyz; vCima = normalize(mat3(modelMatrix) * nn).y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL_F}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      if (uDef > .001) {
        if (uDefTipo < 1.5) { // poeira: assenta em cima e escorre
          float d = smoothstep(.30,.66, fb(vLp*vec3(5.,1.6,5.)) + .10 + .22*max(vCima,0.));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.23,.165,.09), d*uDef*.82); roughnessFactor = mix(roughnessFactor,.97,d*uDef);
        } else { // oxidação
          float d = smoothstep(.50,.62, fb(vLp*vec3(6.,4.,6.)) );
          vec3 fr = mix(vec3(.16,.05,.02), vec3(.40,.15,.045), ns(vLp*34.));
          diffuseColor.rgb = mix(diffuseColor.rgb, fr, d*uDef); roughnessFactor = mix(roughnessFactor,.95,d*uDef);
        }
      }`)
      .replace('#include <opaque_fragment>', `
      float ndv = clamp(abs(dot(normal, normalize(vViewPosition))),0.,1.);
      float borda = pow(1.-ndv, 2.2);
      outgoingLight = mix(outgoingLight, outgoingLight*.90 + uCorRealce*(.075 + 1.3*borda*borda), uRealce);
      outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight,vec3(.3,.6,.1)))*.35 + vec3(.40,.385,.36), uApaga);
      outgoingLight = mix(outgoingLight, uCorAlerta*(.55+.5*ndv), uAlerta*(.18+.62*uPulso));
      diffuseColor.a = mix(diffuseColor.a, diffuseColor.a*(.30+1.9*borda), uRaio);
      #include <opaque_fragment>`)
      .replace('#include <fog_fragment>', `
      float lumT = dot(outgoingLight, vec3(.3,.6,.1));
      #include <fog_fragment>
      if (uTermo > .001) {
        float q = uQuente.w * exp(-dot(vWp-uQuente.xyz, vWp-uQuente.xyz)*150.);
        float t = uTemp*(.62+.38*uCalor) + uSobe*uCalor*(vWp.y*.62-.42) + clamp(lumT,0.,1.)*.10 - .05 + q*.95 + .012*ns(vWp*40.+uTempo);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, ferro(t), uTermo);
      }`);
  };
  m.customProgramCacheKey = () => 'trafo-remendo-1';
  return m;
}

let cache = null;
function tex() {
  if (cache) return cache;
  const pintura = tela(256, 256, ruido(5000, 128, 16, 3), { repetir: [2, 2], srgb: false });
  const manta = tela(64, 256, (g) => { g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, 64, 256); g.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 64, 3); }, { repetir: [14, 1], aniso: 8 });
  const discos = tela(32, 64, (g) => { g.fillStyle = '#d9a06a'; g.fillRect(0, 0, 32, 64); for (let y = 0; y < 64; y += 8) { const q = g.createLinearGradient(0, y, 0, y + 8); q.addColorStop(0, '#8a4a20'); q.addColorStop(0.4, '#f3b47a'); q.addColorStop(1, '#8a4a20'); g.fillStyle = q; g.fillRect(0, y, 32, 8); } }, { repetir: [1, 1 / 0.06], aniso: 8 });
  const espiras = tela(32, 64, (g) => { const q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#4c2010'); q.addColorStop(0.15, '#b5623a'); q.addColorStop(0.45, '#f0a27a'); q.addColorStop(0.85, '#b5623a'); q.addColorStop(1, '#4c2010'); g.fillStyle = q; g.fillRect(0, 0, 32, 64); }, { repetir: [1, 1 / 0.05], aniso: 8 });
  const ouro = tela(32, 64, (g) => { const q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#5a3d08'); q.addColorStop(0.15, '#c79424'); q.addColorStop(0.45, '#ffe08a'); q.addColorStop(0.85, '#c79424'); q.addColorStop(1, '#5a3d08'); g.fillStyle = q; g.fillRect(0, 0, 32, 64); }, { repetir: [1, 1 / 0.05], aniso: 8 });
  const lam = tela(128, 8, (g) => { for (let i = 0; i < 16; i++) { const v = 150 + ((i * 53) % 40); g.fillStyle = `rgb(${v},${v + 4},${v + 9})`; g.fillRect(i * 8, 0, 8, 8); g.fillStyle = '#4a5055'; g.fillRect(i * 8, 0, 1.6, 8); } }, { repetir: [7, 1], aniso: 8 });
  const cobreCorte = tela(64, 64, (g) => { g.fillStyle = '#4a220c'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#efa064'; g.fillRect(6, 6, 52, 52); g.fillStyle = 'rgba(255,220,180,.5)'; g.fillRect(6, 6, 52, 14); }, { repetir: [36, 30], aniso: 8 });
  const concreto = tela(256, 256, (g, w, h) => { ruido(6000, 214, 24, 2.5)(g, w, h); for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(178,120,78,.07)'; g.beginPath(); g.ellipse((i * 83) % w, (i * 131) % h, 40, 22, i, 0, 7); g.fill(); } }, { repetir: [0.5, 0.5] });
  cache = { ouro, pintura, manta, discos, espiras, lam, cobreCorte, concreto };
  return cache;
}

const S = (o) => new THREE.MeshStandardMaterial(o);
/** Devolve sempre um material novo: cada peça controla a própria opacidade. */
export function material(nome) {
  const t = tex();
  const f = {
    tinta: () => [S({ color: 0x949da1, metalness: 0.08, roughness: 0.46, bumpMap: t.pintura, bumpScale: 0.15 }), 0.36, 0.42],
    tintaClara: () => [S({ color: 0xa3a9a8, metalness: 0.06, roughness: 0.44, bumpMap: t.pintura, bumpScale: 0.15 }), 0.34, 0.10],
    painel: () => [S({ color: 0x9fa6a6, metalness: 0.06, roughness: 0.5 }), 0.24],
    escuro: () => [S({ color: 0x5b6164, metalness: 0.2, roughness: 0.55 }), 0.3],
    radiador: () => [S({ color: 0x747f7e, metalness: 0.3, roughness: 0.5 }), 0.32, 0.55],
    aleta: () => [S({ color: 0x8b9695, metalness: 0.25, roughness: 0.55, vertexColors: true, envMapIntensity: 0.6 }), 0.32, 0.55],
    porcelana: () => [new THREE.MeshPhysicalMaterial({ color: 0x35100a, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.16 }), 0.24],
    grade: () => [S({ color: 0x9da3a4, metalness: 0.6, roughness: 0.42 }), 0.26],
    pa: () => [S({ color: 0x2f3639, metalness: 0.3, roughness: 0.45, side: THREE.DoubleSide }), 0.24],
    vermelho: () => [S({ color: 0x5e1612, metalness: 0, roughness: 0.5 }), 0.44],
    pvc: () => [S({ color: 0x9c8779, metalness: 0, roughness: 0.6 }), 0.24],
    preto: () => [S({ color: 0x23211f, metalness: 0, roughness: 0.7 }), 0.28],
    branco: () => [S({ color: 0xe6e4dc, roughness: 0.5 }), 0.32],
    azul: () => [S({ color: 0x1f55a5, roughness: 0.45 }), 0.32],
    amarelo: () => [S({ color: 0xe5b417, roughness: 0.45 }), 0.3],
    vidro: () => [new THREE.MeshPhysicalMaterial({ color: 0x5e4a33, roughness: 0.05, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.34 }), 0.24],
    vidroOleo: () => [S({ color: 0xd99a2c, roughness: 0.08, emissive: 0x7a4600, emissiveIntensity: 0.4 }), 0.36],
    silica: () => [S({ color: 0xe0641c, roughness: 0.35, emissive: 0xe0641c, emissiveIntensity: 0.18 }), 0.25],
    manta: () => [S({ color: 0xe7d7ae, map: t.manta, roughness: 0.92 }), 0.5],
    presspahn: () => [S({ color: 0xcfae76, roughness: 0.92 }), 0.5],
    at: () => [S({ map: t.discos, color: 0xf4c79a, metalness: 0.45, roughness: 0.42 }), 0.72],
    bt: () => [S({ map: t.espiras, color: 0xf2a184, metalness: 0.55, roughness: 0.36 }), 0.72],
    terc: () => [S({ map: t.ouro, metalness: 0.4, roughness: 0.36 }), 0.7],
    corteCobre: () => [S({ map: t.cobreCorte, metalness: 0.35, roughness: 0.5 }), 0.72],
    ferro: () => [S({ color: 0xd3dde6, map: t.lam, metalness: 0.22, roughness: 0.5 }), 0.62],
    viga: () => [S({ color: 0x4d6a7d, metalness: 0.3, roughness: 0.55 }), 0.55],
    fibra: () => [S({ color: 0xd8c07c, roughness: 0.55 }), 0.5],
    corteTinta: () => [S({ color: 0xb04a3a, roughness: 0.7 }), 0.4],
    bolsa: () => [S({ color: 0x35403a, roughness: 0.62, side: THREE.DoubleSide }), 0.3],
    oleoT: () => [S({ color: 0xe0a02c, roughness: 0.15, transparent: true, opacity: 0.25, emissive: 0x8a5200, emissiveIntensity: 0.35 }), 0.5, 0.4],
    oleoC: () => [S({ color: 0xd98812, roughness: 0.12, transparent: true, opacity: 0.68, emissive: 0x8a4a00, emissiveIntensity: 0.5 }), 0.46],
    tc: () => [S({ color: 0x1f8a8a, roughness: 0.5, emissive: 0x0b3a3a, emissiveIntensity: 0.4 }), 0.5],
    concretoB: () => [S({ color: 0xd9d2c6, map: t.concreto, roughness: 0.95 }), 0.16],
  }[nome];
  let m, temp, sobe;
  if (f) [m, temp, sobe] = f(); else { m = materialTP(nome); temp = m.userData.u.uTemp.value; }
  m.name = nome;
  return remendar(m, temp, sobe || 0);
}
/** material avulso (texturas próprias) com o mesmo remendo */
export const avulso = (nome, m, temp = 0.3) => { m.name = nome; return remendar(m, temp); };
