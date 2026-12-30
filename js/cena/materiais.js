// Materiais PBR procedurais + remendo único de shader (raio-x, destaque, termovisor, defeitos).
import * as THREE from 'three';

export const CORES = {
  porcelana: 0x4d160c, porcelanaCorte: 0xb0573f, aluminio: 0xc9c7c0, fundido: 0xb4b6b3, cobre: 0xb8692e,
  papel: 0xe2cd9b, oleo: 0xd9982c, aco: 0x8f979b, realce: 0x00798c,
  primario: 0xe0401a, magnetico: 0x2b5fd9, secundario: 0x0f9d58, terra: 0x2f7d32,
};

export const comum = {
  uTermo: { value: 0 }, uTempo: { value: 0 }, uQuente: { value: new THREE.Vector4(0, 0, 0, 0) },
  uCorRealce: { value: new THREE.Color(CORES.realce) },
};

let semente = 7;
const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };

export function tela(w, h, pinta, { repetir = null, srgb = true, aniso = 4 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pinta(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repetir) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repetir); }
  t.anisotropy = aniso;
  return t;
}
export function ruido(n, base, amp, tam = 1) {
  return (g, w, h) => {
    g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { const v = Math.round(base + (rnd() - 0.5) * 2 * amp); g.fillStyle = `rgba(${v},${v},${v},.6)`; const s = tam * (0.5 + rnd()); g.fillRect(rnd() * w, rnd() * h, s, s); }
  };
}

const GLSL_V = `varying vec3 vWp; varying vec3 vLp;`;
const GLSL_F = `
varying vec3 vWp; varying vec3 vLp;
uniform float uTermo, uTempo, uTemp, uRaio, uRealce, uDef, uDefTipo, uApaga; uniform vec4 uQuente; uniform vec3 uCorRealce;
float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return ns(p)*.5+ns(p*2.1)*.3+ns(p*4.7)*.2; }
vec3 ferro(float t){ t=clamp(t,0.,1.);
 vec3 c=mix(vec3(.03,.02,.16),vec3(.36,.05,.50),smoothstep(0.,.28,t)); c=mix(c,vec3(.85,.22,.28),smoothstep(.25,.52,t));
 c=mix(c,vec3(.99,.62,.10),smoothstep(.5,.76,t)); return mix(c,vec3(1.,.98,.80),smoothstep(.76,1.,t)); }
`;

/** Aplica o remendo. temp: temperatura relativa 0..1 para o termovisor. */
export function remendar(m, temp = 0.3) {
  const u = { uTemp: { value: temp }, uRaio: { value: 0 }, uRealce: { value: 0 }, uDef: { value: 0 }, uDefTipo: { value: 0 }, uApaga: { value: 0 } };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, comum);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${GLSL_V}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wpp = vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wpp = instanceMatrix * wpp;
      #endif
      vLp = wpp.xyz; vWp = (modelMatrix * wpp).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL_F}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      if (uDef > .001) {
        if (uDefTipo < 1.5) { // sujeira: poeira acumulada em cima das saias e escorrida
          float d = smoothstep(.30,.62, fb(vLp*vec3(14.,9.,14.)) + .12);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.17,.125,.07), d*uDef*.85); roughnessFactor = mix(roughnessFactor,.97,d*uDef);
        } else if (uDefTipo < 2.5) { // oxidação
          float d = smoothstep(.47,.60, fb(vLp*22.));
          vec3 fr = mix(vec3(.30,.10,.03), vec3(.62,.25,.07), ns(vLp*90.));
          diffuseColor.rgb = mix(diffuseColor.rgb, fr, d*uDef); roughnessFactor = mix(roughnessFactor,.95,d*uDef);
        } else { // vazamento: escorridos de óleo
          float a = atan(vLp.z, vLp.x)*6. + .25*ns(vLp*vec3(9.,30.,9.));
          float col = ns(vec3(a*1.6,0.,3.)); float comp = mix(.0,.75,ns(vec3(a*3.1,1.,9.)));
          float d = smoothstep(.66,.72,col)*smoothstep(.56-comp,.66-comp, vLp.y)*smoothstep(.70,.64,vLp.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.055,.022,.004), d*uDef*.9); roughnessFactor = mix(roughnessFactor,.10,d*uDef);
        }
      }`)
      .replace('#include <opaque_fragment>', `
      float ndv = clamp(abs(dot(normal, normalize(vViewPosition))),0.,1.);
      float borda = pow(1.-ndv, 2.2);
      outgoingLight = mix(outgoingLight, outgoingLight*.96 + uCorRealce*(.035 + 1.5*borda*borda), uRealce);
      outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight,vec3(.3,.6,.1)))*.35 + vec3(.40,.385,.36), uApaga);
      diffuseColor.a = mix(diffuseColor.a, diffuseColor.a*(.30+1.9*borda), uRaio);
      #include <opaque_fragment>`)
      .replace('#include <fog_fragment>', `
      float lumT = dot(outgoingLight, vec3(.3,.6,.1));
      #include <fog_fragment>
      if (uTermo > .001) {
        float q = uQuente.w * exp(-dot(vWp-uQuente.xyz, vWp-uQuente.xyz)*95.);
        float t = uTemp + clamp(lumT,0.,1.)*.12 - .06 + q*.95 + .012*ns(vWp*40.+uTempo);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, ferro(t), uTermo);
      }`);
  };
  m.customProgramCacheKey = () => 'tp-remendo-1';
  return m;
}

let cache = null;
function texturas() {
  if (cache) return cache;
  const fund = tela(256, 256, ruido(9000, 128, 52, 2.2), { repetir: [6, 5], srgb: false });
  const escov = tela(256, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 100 + rnd() * 60 | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(rnd() * w, 0, 1, h); } }, { repetir: [6, 1], srgb: false });
  const fios = (passo, cor, fundo) => tela(64, 64, (g) => {
    g.fillStyle = fundo; g.fillRect(0, 0, 64, 64);
    const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, fundo); gr.addColorStop(0.18, cor[0]); gr.addColorStop(0.42, cor[1]); gr.addColorStop(0.8, cor[0]); gr.addColorStop(1, fundo);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }, { repetir: [1, 1 / passo], aniso: 8 });
  const seccao = (passo, cor, fundo) => tela(64, 64, (g) => {
    g.fillStyle = fundo; g.fillRect(0, 0, 64, 64);
    const gr = g.createRadialGradient(26, 24, 2, 32, 32, 29); gr.addColorStop(0, cor[1]); gr.addColorStop(1, cor[0]);
    g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill();
  }, { repetir: [1 / passo, 1 / passo], aniso: 8 });
  const lam = tela(8, 128, (g) => { for (let i = 0; i < 16; i++) { const v = 150 + rnd() * 40 | 0; g.fillStyle = `rgb(${v},${v + 5},${v + 10})`; g.fillRect(0, i * 8, 8, 8); g.fillStyle = '#3d4247'; g.fillRect(0, i * 8, 8, 1.6); } }, { repetir: [1, 16], aniso: 8 });
  const papel = tela(128, 256, (g, w, h) => { ruido(2500, 236, 16, 2)(g, w, h); g.strokeStyle = 'rgba(120,85,30,.38)'; g.lineWidth = 2; for (let i = -4; i < 10; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32 + 32); g.stroke(); } }, { repetir: [4, 5], aniso: 8 });
  const papelCorte = tela(64, 64, (g) => { g.fillStyle = '#f6ecd0'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(150,110,45,.45)'; for (let i = 0; i < 64; i += 16) g.fillRect(i, 0, 3, 64); }, { repetir: [42, 42], aniso: 8 });
  const concreto = tela(256, 256, ruido(7000, 205, 28, 2.5), { repetir: [2, 2] });
  cache = { fund, escov, fios, seccao, lam, papel, papelCorte, concreto };
  return cache;
}

const S = (o) => new THREE.MeshStandardMaterial(o);
/** Fábrica: devolve sempre um material novo (cada peça controla a própria opacidade). */
export function material(nome) {
  const t = texturas();
  const f = {
    domo: () => [S({ color: 0xd3cbbb, metalness: 0.92, roughness: 0.34, bumpMap: t.escov, bumpScale: 0.25 }), 0.32],
    fundido: () => [S({ color: 0x9fa2a0, metalness: 0.5, roughness: 0.5, bumpMap: t.fund, bumpScale: 0.6 }), 0.34],
    usinado: () => [S({ color: 0xc3c7c8, metalness: 0.85, roughness: 0.36 }), 0.33],
    corteMetal: () => [S({ color: 0xd4d7d6, metalness: 0.25, roughness: 0.5 }), 0.34],
    inox: () => [S({ color: 0xd2dade, metalness: 0.95, roughness: 0.22 }), 0.36],
    parafuso: () => [S({ color: 0x8d9294, metalness: 0.9, roughness: 0.38 }), 0.33],
    porcelana: () => [new THREE.MeshPhysicalMaterial({ color: CORES.porcelana, roughness: 0.42, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.16 }), 0.24],
    cortePorcelana: () => [S({ color: CORES.porcelanaCorte, roughness: 0.85 }), 0.26],
    porcelanaH2: () => [new THREE.MeshPhysicalMaterial({ color: 0x6d1a12, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12 }), 0.3],
    oleo: () => [S({ color: CORES.oleo, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.42, emissive: 0x5a2f00, emissiveIntensity: 0.35 }), 0.4],
    corteOleo: () => [S({ color: 0xd6a448, roughness: 0.28, emissive: 0x6a4000, emissiveIntensity: 0.12 }), 0.4],
    papel: () => [S({ color: 0xe6cf9c, map: t.papel, roughness: 0.92 }), 0.44],
    cortePapel: () => [S({ color: 0xf3e2b8, map: t.papelCorte, roughness: 0.95 }), 0.44],
    tubo: () => [S({ color: 0xc8d3da, metalness: 0.88, roughness: 0.26, side: THREE.DoubleSide }), 0.42],
    primario: () => [S({ map: t.fios(0.0042, ['#a4551c', '#f0a55c'], '#4c2108'), metalness: 0.45, roughness: 0.38 }), 0.55],
    cortePrimario: () => [S({ map: t.seccao(0.0042, ['#9c4d18', '#f4ae66'], '#3a1906'), metalness: 0.3, roughness: 0.5 }), 0.56],
    sec1: () => [S({ map: t.fios(0.0125, ['#8c3a1b', '#e0764a'], '#2c0f05'), metalness: 0.6, roughness: 0.32 }), 0.55],
    corteSec1: () => [S({ map: t.seccao(0.0105, ['#93401f', '#ee8a5c'], '#2c0f05'), metalness: 0.4, roughness: 0.45 }), 0.55],
    sec2: () => [S({ map: t.fios(0.0125, ['#7a4a12', '#d79a3c'], '#2b1804'), metalness: 0.6, roughness: 0.32 }), 0.55],
    corteSec2: () => [S({ map: t.seccao(0.0105, ['#865114', '#e8ad4c'], '#2b1804'), metalness: 0.4, roughness: 0.45 }), 0.55],
    presspahn: () => [S({ color: 0xb98f57, roughness: 0.9 }), 0.5],
    nucleo: () => [S({ color: 0xc9d3dc, map: t.lam, metalness: 0.7, roughness: 0.42 }), 0.5],
    corteNucleo: () => [S({ color: 0xdfe8f0, map: t.lam, metalness: 0.35, roughness: 0.5 }), 0.5],
    borracha: () => [S({ color: 0x1f1d1b, roughness: 0.85 }), 0.3],
    resina: () => [S({ color: 0x2f2a26, roughness: 0.6 }), 0.36],
    latao: () => [S({ color: 0xc79a3f, metalness: 0.9, roughness: 0.3 }), 0.37],
    cobre: () => [S({ color: CORES.cobre, metalness: 0.9, roughness: 0.35 }), 0.36],
    galvanizado: () => [S({ color: 0x9ea6a8, metalness: 0.55, roughness: 0.52, bumpMap: t.fund, bumpScale: 0.3 }), 0.27],
    concreto: () => [S({ color: 0xd2cdc3, map: t.concreto, roughness: 0.95 }), 0.22],
  }[nome];
  const [m, temp] = f();
  m.name = nome;
  return remendar(m, temp);
}

/** Placa de características, com os dados da página 10 do procedimento. */
export function texturaPlaca() {
  return tela(1536, 1104, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#d9c48c'); gr.addColorStop(0.5, '#efe0b1'); gr.addColorStop(1, '#cdb67a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const F = 'Arial, "Liberation Sans", Helvetica, sans-serif';
    const T = (s, x, y, t = 30, al = 'left', peso = '') => { g.fillStyle = '#17120a'; g.font = `${peso} ${t}px ${F}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
    const Q = (x, y, w, h, l = 3) => { g.strokeStyle = '#17120a'; g.lineWidth = l; g.strokeRect(x, y, w, h); };
    const C = (rot, x, y, val, xv, w) => { T(rot, x, y, 31); Q(xv, y - 22, w, 44); T(val, xv + w / 2, y + 1, 31, 'center'); };
    Q(10, 10, W - 20, H - 20, 8);
    T('TRANSFORMADOR DE POTENCIAL INDUTIVO 145kV', 768, 58, 48, 'center', 'bold');
    T('réplica didática da placa de características', 768, 116, 32, 'center');
    g.fillRect(10, 160, W - 20, 5);
    let y = 200;
    C('TIPO', 30, y, 'TPI-145', 115, 140); C('Nº', 275, y, '*', 325, 215); C('ANO', 560, y, '2021', 640, 95); C('USO', 752, y, 'EXTERIOR', 830, 190); C('GRUPO', 1036, y, '2', 1160, 55);
    y = 252; C('Umáx.', 30, y, '145', 130, 78); T('kV', 216, y); C('f', 290, y, '60', 315, 60); T('Hz', 384, y); C('N.I.', 455, y, '19/550/-', 518, 165); T('kV', 692, y); C('NORMA/ANO', 765, y, 'NBR-6855/18', 975, 240);
    y = 304; C('U Induz.', 30, y, '230', 155, 105); T('kV', 270, y); C('P. Térm.', 355, y, '324 TOTAL', 492, 245); T('VA', 746, y); C('Fst. cont.', 815, y, '1,2/1,5-30s', 960, 255);
    const X = [30, 225, 485, 735, 900, 1215], Y = [345, 390, 500, 610, 720, 830, 880];
    Q(X[0], Y[0], X[5] - X[0], Y[6] - Y[0], 5);
    for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(X[i], Y[0]); g.lineTo(X[i], Y[5]); g.stroke(); }
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X[0], Y[i]); g.lineTo(i === 2 || i === 4 ? X[4] : X[5], Y[i]); g.stroke(); }
    const m = (i) => (X[i] + X[i + 1]) / 2;
    ['TERMINAIS', 'U. Prim. (V)', 'U. Sec. (V)', 'Rn', 'EXATIDÃO'].forEach((s, i) => T(s, m(i), 369, 29, 'center'));
    [['1X2 - 1X3', '138000/√3', '115/√3', '1200:1'], ['1X1 - 1X3', '138000/√3', '~115', '700:1'], ['2X2 - 2X3', '138000/√3', '115/√3', '1200:1'], ['2X1 - 2X3', '138000/√3', '~115', '700:1']]
      .forEach((l, r) => l.forEach((s, i) => T(s, m(i), Y[r + 1] + 56, 36, 'center')));
    T('75VA 0,3', m(4), 500, 37, 'center'); T('75VA 0,6', m(4), 720, 37, 'center');
    T('CARGA DE EXATIDÃO SIMULTÂNEA', 42, 856, 30); T('150 VA', 1200, 856, 32, 'right');
    // diagrama de ligação
    g.fillRect(1346, 240, 13, 592); g.fillRect(1372, 240, 13, 250); g.fillRect(1372, 560, 13, 272);
    const B = (s, x0, x1, yy, xt, al) => { g.lineWidth = 5; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); g.beginPath(); g.arc(x1, yy, 9, 0, 7); g.fillStyle = '#efe0b1'; g.fill(); g.stroke(); T(s, xt, yy, 34, al, 'bold'); };
    B('H1', 1350, 1312, 240, 1294, 'right'); B('H2', 1350, 1312, 828, 1294, 'right');
    [['1X1', 240], ['1X2', 365], ['1X3', 487], ['2X1', 563], ['2X2', 695], ['2X3', 828]].forEach(([s, yy]) => B(s, 1382, 1420, yy, 1440, 'left'));
    [[1352, 208], [1378, 208], [1378, 530]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 7, 0, 7); g.fillStyle = '#17120a'; g.fill(); });
    g.beginPath(); g.moveTo(1312, 838); g.lineTo(1312, 872); g.stroke(); [44, 30, 16].forEach((w, i) => { g.beginPath(); g.moveTo(1312 - w, 872 + i * 11); g.lineTo(1312 + w, 872 + i * 11); g.stroke(); });
    y = 932; C('ÓLEO TIPO', 22, y, 'NAFTÊNICO - NYTRO 4000 A', 195, 470); C('M. ÓLEO', 685, y, '63', 835, 80); T('kg', 926, y); C('VOL.', 985, y, '71', 1070, 70); T('L', 1150, y); T('MANUAL', 1290, y);
    y = 986; C('M. TOTAL', 22, y, '315', 185, 90); T('kg', 286, y); C('ENCOM.', 350, y, '*', 490, 580); C('', 0, y, '*', 1110, 396);
    Q(300, 1020, 930, 66);
    [[225, 1052], [1300, 1052], [60, 60], [1475, 60]].forEach(([a, b]) => { g.lineWidth = 4; g.beginPath(); g.arc(a, b, 15, 0, 7); g.stroke(); g.beginPath(); g.arc(a, b, 5, 0, 7); g.fillStyle = '#17120a'; g.fill(); });
  }, { aniso: 16 });
}

/** Mostrador do indicador de nível (vermelho nas pontas, faixa verde no meio). */
export function texturaVisor() {
  return tela(256, 640, (g, w, h) => {
    g.fillStyle = '#12100e'; g.fillRect(0, 0, w, h);
    const x = 46, l = w - 92;
    g.fillStyle = '#c62a1e'; g.fillRect(x, 0, l, h * 0.27); g.fillRect(x, h * 0.73, l, h * 0.27);
    g.fillStyle = '#1e9a50'; g.fillRect(x, h * 0.27 + 8, l, h * 0.46 - 16);
    g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 9; i++) g.fillRect(x, h * 0.1 + i * h * 0.1 - 2, i % 4 === 0 ? 56 : 32, 4);
  }, { aniso: 8 });
}
