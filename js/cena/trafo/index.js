// Cena 3D do transformador de 110 MVA. Mesma API da cena do TP, sem o modo subestação.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { comum, CORES } from '../materiais.js';
import { pxMundo } from '../fluxo.js';
import { Rotulos } from '../rotulos.js';
import { comumT } from './materiais.js';
import { ESCALA } from './base.js';
import { criarTrafo, NUMEROS, NOMES, INTERNAS, CASCAS } from './modelo.js';
import { fluxoTrafo } from './fluxo.js';
import { criarLugar, criarEfeitos, CHAO } from './ambiente.js';

export { NUMEROS, NOMES, INTERNAS };
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.min(b, Math.max(a, Number.isFinite(+x) ? +x : a)), suave = (t) => t * t * (3 - 2 * t);
const DIR = { externa: v3(0.86, 0.42, 1), corte: v3(0.34, 0.24, 1), raiox: v3(0.45, 0.26, 1) }, FRENTE_CORTE = v3(0.12, 0, 1).normalize();
// direção da câmera e folga ao focar cada peça
const FOCO = {
  tanque: [[-0.9, 0.30, 0.75], 1.12], 'bucha-at': [[0.35, 0.22, 1], 1.15], 'bucha-h0': [[0.10, 0.50, 1], 1.7], 'bucha-bt': [[-0.45, 0.55, -1], 1.25], terciario: [[-1, 0.42, 0.25], 1.6], conservador: [[0.95, 0.22, 0.9], 1.12], radiadores: [[-0.55, 0.22, 1], 1.08], ventiladores: [[0.42, 0.03, 1], 1.02],
  'rele-gas': [[-0.25, 0.5, 1], 1.35], 'valvula-alivio': [[-0.95, 0.45, 0.8], 1.8], desumidificador: [[0.75, 0.08, 1], 1.35], 'indicador-nivel': [[-0.28, 0.05, -1], 2.0], 'termometro-oleo': [[1, 0.06, 0.30], 2.2], 'termometro-enrolamento': [[1, 0.06, 0.30], 1.8], painel: [[1, 0.08, 0.12], 1.16],
  'acionamento-comutador': [[1, 0.12, 0.30], 1.5], placa: [[1, 0.01, 0.02], 1.10], aterramento: [[-1, 0.12, -0.45], 1.12], 'valvula-amostra': [[-0.85, 0.40, 0.8], 1.7], base: [[-0.6, 0.45, 1], 1.05],
  nucleo: [[0.42, 0.28, 1], 1.12], 'enrolamento-at': [[-0.25, 0.22, 1], 1.10], 'enrolamento-bt': [[0.16, 0.24, 1], 1.12], 'enrolamento-terciario': [[0.20, 0.24, 1], 1.12], comutador: [[0.22, 0.14, 1], 1.12], bolsa: [[0.9, 0.55, 0.8], 1.15], oleo: [[0.34, 0.24, 1], 1.06], tcs: [[0.25, 0.45, 1], 1.1],
};
const QUENTES = { 'bucha-at': v3(1.1, 6.46, 0.78), 'bucha-bt': v3(-0.85, 4.62, -0.8), 'bucha-h0': v3(1.9, 4.48, 0.02), terciario: v3(-3.02, 4.38, -0.4), tanque: v3(3.42, 3.2, 1.05), radiadores: v3(-0.32, 3.4, 3.05), conservador: v3(4.6, 4.8, 1.7), painel: v3(4.2, 2.1, -0.75), ventiladores: v3(1.94, 1.0, 2.8), comutador: v3(2.62, 3.95, 0.42), 'acionamento-comutador': v3(3.88, 1.6, 0.42), aterramento: v3(-3.62, 0.8, -0.88), 'valvula-amostra': v3(-3.6, 0.66, -0.1), 'rele-gas': v3(3.05, 4.24, -0.4) };

export function criarCenaTrafo(container, { aoClicar = () => {}, aoPassar = () => {}, aoPronto = () => {} } = {}, opcoes = {}) {
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const prMax = Math.min(opcoes.pixelRatio || window.devicePixelRatio || 1, 2), prTravado = !!opcoes.pixelRatio; let pr = prMax;
  renderer.setPixelRatio(pr); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const el = renderer.domElement; el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none';
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Modelo 3D do transformador de 110 MVA, 138 por 34,5 kV'); container.appendChild(el);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.04, 200), ctl = new OrbitControls(camera, el); ctl.enableDamping = true; ctl.dampingFactor = 0.09; ctl.rotateSpeed = 0.75; ctl.zoomToCursor = false; ctl.minDistance = 0.3; ctl.maxDistance = 30; ctl.maxPolarAngle = 1.86; ctl.minPolarAngle = 0.08;
  const rmq = window.matchMedia('(prefers-reduced-motion: reduce)'), calmo = () => rmq.matches;

  // ---------- conteúdo ----------
  const est = criarLugar(renderer), tf = criarTrafo(); tf.raiz.position.y = CHAO; est.cena.add(tf.raiz); tf.raiz.updateMatrixWorld(true);
  const fl = fluxoTrafo(tf); tf.raiz.add(fl.grupo); const ef = criarEfeitos(tf);

  // ---------- estado ----------
  const S = { modo: 'peca', vista: 'externa', sel: null, foco: null, passa: null, explosao: 0, rotulos: false, porta: false, tap: 9, carga: 0.7, ventilacao: 0, fluxo: false, camadas: { primario: true, magnetico: true, secundario: true, oleo: true }, nivel: 0.5, silica: 0, termo: false, quente: null, defeito: null, defeitoVis: null, alerta: null, medicao: false, rotacao: false, m: { top: 0, right: 0, bottom: 0, left: 0 } };
  const A = { corte: 0, raio: 0, explosao: 0, porta: 0, nivel: 0.5, termo: 0, quente: 0, defeito: 0, silica: 0, calor: 0.6, v1: 0, v2: 0, ang: tf.est.ang, rev: 0, fantasma: 0 };
  let sombra = true, sujo = 30, W = 1, H = 1, vivo = true, triangulos = 0, chamadas = 0;
  const acordar = (n = 6) => { sujo = Math.max(sujo, n); };

  // ---------- rótulos ----------
  const rot = new Rotulos(container, { aoClicar: (id, t) => aoClicar(id, t), aoPassar: (id, t) => { S.passa = id; acordar(); aoPassar(id, t); } });
  const dirCam = v3(0, 0, 1), aberto = () => A.explosao > 0.25, tmpN = v3(0, 0, 0), BORDA = v3(3.4, 1.0, 1.32);
  rot.definir('tp', Object.keys(NUMEROS).map((id) => { const an = tf.ancoras[id]; return { id, n: NUMEROS[id], nome: NOMES[id], tipo: 'peca', pos: (v) => (an.o ? an.o.getWorldPosition(v) : v.copy(id === 'tanque' && A.corte > 0.5 ? BORDA : an.alt && dirCam.x < 0.1 ? an.alt : an.p).applyMatrix4(an.b.g.matrixWorld)),
    visivel: () => {
      if (S.sel === id || an.alt) return true;
      if (id === 'tcs' && S.vista === 'externa' && !aberto()) return false;
      if (INTERNAS.has(id)) return aberto() || S.vista === 'raiox' || (S.vista === 'corte' && A.corte > 0.5 && (id === 'bolsa' || dirCam.dot(FRENTE_CORTE) > 0.12));
      if (S.vista === 'corte' && (id === 'radiadores' || id === 'ventiladores') && !aberto()) return false;
      if (an.n && S.vista !== 'raiox') { tmpN.copy(an.n); if (an.o) tmpN.transformDirection(an.o.matrixWorld); return dirCam.dot(tmpN) > (S.vista === 'corte' ? 0.45 : 0.04); }
      return true;
    } }; }));

  // ---------- câmera ----------
  let viagem = null;
  const util = () => ({ w: Math.max(80, W - S.m.left - S.m.right), h: Math.max(80, H - S.m.top - S.m.bottom) });
  function projetar() { camera.aspect = W / H; camera.setViewOffset(W, H, -(S.m.left - S.m.right) / 2, -(S.m.top - S.m.bottom) / 2, W, H); camera.updateProjectionMatrix(); pxMundo.value = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / H; }
  /** menor distância em que todos os pontos cabem na área útil, com o alvo perto do centro deles */
  function enquadrar(pts, dir, folga = 1.06) {
    const { w, h } = util(), d = dir.clone().normalize(), f = d.clone().negate(), r = f.clone().cross(v3(0, 1, 0)).normalize(), u = r.clone().cross(f), tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), ty = tv * (h / H) / folga, tx = tv * (w / H) / folga;
    const ex = (e, t) => { let a = -1e9, b = -1e9; for (const p of pts) { const x = p.dot(e), z = p.dot(d) * t; a = Math.max(a, x + z); b = Math.max(b, z - x); } return [(a + b) / 2 / t, (a - b) / 2]; };
    const [Dx, cx] = ex(r, tx), [Dy, cy] = ex(u, ty), D = Math.max(Dx, Dy), c = new THREE.Box3().setFromPoints(pts).getCenter(v3(0, 0, 0)), pos = r.multiplyScalar(cx).add(u.multiplyScalar(cy)).addScaledVector(d, D);
    return { alvo: pos.clone().addScaledVector(d, -Math.max(0.12, D - c.dot(d))), pos };
  }
  /** a câmera nunca passa para baixo do piso */
  const PISO = CHAO + 0.07, polarMax = (alvo, d) => Math.min(1.86, Math.acos(lim((PISO - alvo.y) / Math.max(d, 1e-3), -1, 1)));
  function voar(q, animar = true, dur = 1.1) {
    if (q.pos.y < PISO) q.pos.y = PISO;
    if (!animar || calmo()) { viagem = null; ctl.target.copy(q.alvo); camera.position.copy(q.pos); ctl.update(); acordar(); return; }
    const e0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(ctl.target)), e1 = new THREE.Spherical().setFromVector3(q.pos.clone().sub(q.alvo));
    let dt = e1.theta - e0.theta; dt = ((dt + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; e1.theta = e0.theta + dt;
    viagem = { t: 0, dur, a0: ctl.target.clone(), a1: q.alvo, e0, e1 }; acordar();
  }
  const mundo = (l) => l.map((p) => v3(...p).multiplyScalar(ESCALA).add(tf.raiz.position)), cantos = (a, b) => { const l = []; for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) l.push([x, y, z]); return l; };
  function pontosGerais() {
    const e = S.explosao, P = [...cantos([-3.9, 0, -1.8], [4.3, 0.3, 1.8]), ...cantos([-2.9, 1, -3.1], [2.3, 3.8, 3.1]), ...cantos([3.6, 4.3, -1.75], [4.95, 5.75, 1.75]), [-2.1, 6.7, 0.8], [1.1, 6.7, 0.8], [4.2, 0.7, -1.1]];
    if (S.medicao && e < 0.1) P.push(...cantos([-4.85, 0, -4.2], [5.35, 2.8, 4.2]));
    if (e < 0.02) return mundo(P);
    const Q = [...P, ...cantos([-2.9, 0.4, -6.5], [2.3, 3.8, 6.5]), ...cantos([6, 5.8, -1.75], [7.4, 8.9, 1.75]), [-2.1, 13.9, 0.8], [1.1, 13.9, 0.8], [6.4, 1, 0], [-4.6, 1, 0]]; return mundo(P.concat(Q.slice(P.length).map((q, i) => { const b = q; return [b[0] * Math.min(1, 0.55 + 0.45 * e), b[1] > 4 ? 6.7 + (b[1] - 6.7) * e : b[1], b[2] * (0.5 + 0.5 * e)]; })));
  }
  const geral = (dir) => enquadrar(pontosGerais(), dir || DIR[S.explosao > 0.02 && S.vista === 'externa' ? 'corte' : S.vista], S.explosao > 0.02 ? 1.03 : 1.05);
  const caixaMalha = (m, t) => { if (m.isInstancedMesh) { if (!m.boundingBox) m.computeBoundingBox(); return t.copy(m.boundingBox).applyMatrix4(m.matrixWorld); } if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); return t.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); };
  function caixaDe(id) {
    const cx = new THREE.Box3(), t = new THREE.Box3(), ant = { ...tf.est }; Object.assign(tf.est, { explosao: S.explosao, porta: portaAlvo(), corte: 0 }); tf.aplicar(); tf.raiz.updateMatrixWorld(true);
    let l = tf.pecas.get(id).malhas.filter((m) => !m.userData.fora);
    if (id === 'radiadores' || id === 'ventiladores') l = l.filter((m) => m.userData.zona === 'quarto');
    if (id === 'painel') l = l.filter((m) => m.parent !== tf.porta);
    for (const m of l) cx.union(caixaMalha(m, t));
    Object.assign(tf.est, ant); tf.aplicar(); tf.raiz.updateMatrixWorld(true); return cx;
  }
  const portaAlvo = () => (S.porta && S.sel !== 'placa' ? 1 : 0);
  function quadroDe(id) {
    if (!tf.pecas.has(id)) return null; const c = caixaDe(id); if (c.isEmpty()) return null; let [d, k] = FOCO[id]; const P = [];
    if (id === 'painel' && S.porta) d = [1, 0.10, 0.10];
    for (const x of [c.min.x, c.max.x]) for (const y of [c.min.y, c.max.y]) for (const z of [c.min.z, c.max.z]) P.push(v3(x, y, z));
    return enquadrar(P, v3(...d), k);
  }
  ctl.addEventListener('start', () => { viagem = null; S.gesto = true; S.foco = null; acordar(); }); ctl.addEventListener('end', () => { S.gesto = false; acordar(60); }); ctl.addEventListener('change', () => acordar(3));

  // ---------- aparência ----------
  const verDentro = () => S.vista !== 'externa' || A.explosao > 0.02;
  function alvoPeca(p) {
    const id = p.id, sel = S.sel, corte = S.vista === 'corte', rx = S.vista === 'raiox', inter = INTERNAS.has(id), expl = S.explosao > 0.02; let o = 1, r = 0, a = 0;
    if (rx) { if (id === 'radiadores') { o = 0.018; r = 0.5; } else if (id === 'ventiladores') o = 0.14; else if (CASCAS.has(id)) { o = id === 'bucha-at' ? 0.75 : id === 'tanque' ? 0.28 : 0.5; r = 1; } else if (id === 'oleo') o = 0.4; else if (!inter && id !== 'base' && id !== 'bucha-bt' && id !== 'bucha-h0') o = 0.75; }
    if (sel && sel !== id) {
      const si = INTERNAS.has(sel);
      if (si && !corte && !(expl && aberto())) { // peça de dentro com o tanque fechado: o resto vira fantasma
        if (id === 'base') a = 0.5; else if (id === 'radiadores') o = 0; else if (id === 'ventiladores') o = 0; else if (id === 'tanque') { o = 0.10; r = 0.8; } else if (id === 'oleo') o = 0.12; else if (inter) { o = id === 'nucleo' ? 0.30 : 0.16; r = 0.7; } else { o = 0.20; r = 1; }
      } else if (si) { a = 0.55; if (id === 'oleo') o = 0.35; if (inter && id !== 'oleo' && !expl && ordem(id) < ordem(sel)) { o = 0.22; r = 0.7; } if (sel === 'tcs' && id === 'bucha-at') { o = 0.35; r = 0.8; } }
      else { a = 0.5; if (OCULTA[sel] && OCULTA[sel].includes(id)) { o = 0.10; r = 0.7; } }
    }
    return { o, r, a, h: sel === id ? 1 : S.passa === id && !sel ? 0.55 : 0, al: S.alerta === id ? 1 : 0 };
  }
  const ordem = (id) => ({ 'enrolamento-at': 1, 'enrolamento-bt': 2, 'enrolamento-terciario': 3, nucleo: 4 }[id] || 9);
  const OCULTA = { 'valvula-amostra': ['valvula-alivio'], 'indicador-nivel': [], 'bucha-bt': [], aterramento: ['valvula-alivio'], ventiladores: ['radiadores'], tanque: [] }; OCULTA.ventiladores = [];
  const chega = (x, y, k) => { const d = y - x; return Math.abs(d) < 0.002 ? y : x + d * k; };
  function vestir(k) {
    let mexeu = false; const dentro = verDentro() || A.corte > 0.01 || A.raio > 0.01 || INTERNAS.has(S.sel);
    for (const p of tf.pecas.values()) {
      const t = alvoPeca(p), q = p.v || (p.v = { o: 1, r: 0, a: 0, h: 0, al: 0, qz: 1 });
      const qz = S.vista === 'corte' && !(S.sel === p.id && VOLTA.has(p.id)) ? (p.id === 'radiadores' ? 0.2 * A.fantasma : 0) : 1;
      for (const [n, y] of [['o', t.o], ['r', t.r], ['a', t.a], ['h', t.h], ['al', t.al], ['qz', qz]]) { const x = chega(q[n], y, k); if (x !== q[n]) { q[n] = x; mexeu = true; } }
      const inter = INTERNAS.has(p.id), longe = Math.max(0, 1 - A.explosao * 5);
      for (const m of p.mats.values()) {
        const u = m.userData, op = u.op0 * q.o * (p.id === 'tanque' && m.name === 'preto' ? 1 - q.r : 1) * (u.zona === 'quarto' ? (m.name === 'aleta' && q.qz < 0.5 ? 0 : q.qz) : u.zona === 'longe' ? longe : 1), transp = u.op0 < 0.99 || op < 0.985 || q.r > 0.01;
        m.opacity = op; if (m.transparent !== transp) { m.transparent = transp; m.needsUpdate = true; } m.depthWrite = !transp || (u.op0 > 0.99 && op > 0.6 && q.r < 0.01);
        m.visible = op > 0.012 && (m.name !== 'corteTinta' || A.corte > 0.004) && (!inter || dentro || u.sempre);
        u.u.uRaio.value = Math.max(q.r, u.zona === 'quarto' && q.qz < 0.9 ? 0.6 : 0); u.u.uApaga.value = q.a; u.u.uAlerta.value = q.al; u.u.uRealce.value = p.id === 'placa' || /^(most|visorTap|montagem|monitor)/.test(m.name) ? 0 : q.h * 0.9;
      }
      // peça quase invisível não projeta sombra
      if (mexeu || A.explosao || p.sb === undefined) { p.sb = 1; for (const m of p.malhas) { const mm = [].concat(m.material)[0], u = m.userData; if (u.sb === undefined) u.sb = m.castShadow; m.castShadow = u.sb && mm.opacity > 0.5 * mm.userData.op0; } }
    }
    return mexeu;
  }
  const VOLTA = new Set(['radiadores', 'ventiladores']); // no corte, reaparecem inteiros quando escolhidos
  const RECEBE = { sujeira: { 'bucha-at': 1, 'bucha-bt': 0.9, 'bucha-h0': 0.9, terciario: 0.9, radiadores: 0.95, tanque: 0.5, conservador: 0.5, ventiladores: 0.8 }, oxidacao: { radiadores: 0.8, tanque: 0.55, conservador: 0.5, ventiladores: 0.7, 'rele-gas': 0.6, 'valvula-amostra': 0.8, aterramento: 0.7, 'acionamento-comutador': 0.5, painel: 0.45 } };
  function defeitos() {
    const alvo = RECEBE[S.defeitoVis] || {}, tipo = S.defeitoVis === 'sujeira' ? 1 : S.defeitoVis === 'oxidacao' ? 2 : 0;
    for (const p of tf.pecas.values()) for (const m of p.mats.values()) { const u = m.userData.u; u.uDefTipo.value = tipo; const px = S.defeitoVis === 'oxidacao' && m.name === 'parafuso', fora = S.defeitoVis === 'oxidacao' && ['porcelana', 'vermelho', 'preto', 'fibra', 'pvc'].includes(m.name) || /^(most|montagem|monitor|visorTap|branco)/.test(m.name) || m.name === 'fibra'; u.uDef.value = (px ? 1 : fora ? 0 : alvo[p.id] || 0) * A.defeito; }
  }
  // cor da sílica: laranja (seca), amarela (cerca de 20 % de umidade), amarelo-claro (saturada)
  const SIL = [0xe0561a, 0xe9b01e, 0xf3e9b4].map((c) => new THREE.Color(c)), matSil = [...tf.pecas.get('desumidificador').mats.values()].find((m) => m.name === 'silica');
  const pintaSilica = (x) => { if (x < 0.35) matSil.color.lerpColors(SIL[0], SIL[1], x / 0.35); else matSil.color.lerpColors(SIL[1], SIL[2], (x - 0.35) / 0.65); matSil.emissive.copy(matSil.color); };

  // ---------- energia, óleo e vento ----------
  const FQ = v3(0, 0, 0), pas = tf.ventiladores, mp = new THREE.Matrix4(); let giro = 0, fv = 0;
  const nVent = () => (A.v1 + A.v2) / 2;
  function energia(dt) {
    const on = S.fluxo && A.explosao < 0.04, c = S.camadas, dentro = S.vista !== 'externa', selI = S.sel && S.modo === 'peca' ? 0.5 : 1, g = S.carga, inst = calmo();
    const anda = fl.atualizar(inst ? 0.2 : dt, (it) => { if (!on || !c[it.camada]) return 0; if (!dentro && (it.camada === 'magnetico' || it.camada === 'oleo' && it.extra.k < 0)) return 0; if (it.camada === 'magnetico') return 0.9 * selI; return (g < 0.005 && it.camada !== 'oleo' ? 0.22 : 0.55 + 0.45 * Math.min(1, g)) * selI; },
      (it) => (inst ? 0 : it.camada === 'magnetico' ? 1 : it.camada === 'oleo' ? 0.25 + 0.75 * g + 0.35 * nVent() : 0.12 + 1.05 * g));
    const nu = on && c.magnetico && dentro ? 0.12 : 0; for (const m of tf.pecas.get('nucleo').mats.values()) if (m.name === 'ferro') { m.emissive.setHex(CORES.magnetico); m.emissiveIntensity = nu; }
    return anda && !(inst && !viagem && sujo <= 0);
  }
  function ventila(dt) {
    const inst = calmo(); if (!inst) { giro = (giro + dt * 15) % (Math.PI * 2 * 100); fv = (fv + dt * 0.75) % 1; }
    const liga = A.v1 > 0.01 || A.v2 > 0.01;
    if (liga || ventila.pend) { for (const v of pas) { v.pos.forEach((p, i) => { const f = p.g === 1 ? A.v1 : A.v2; p.a = ((p.a || p.i * 0.7) + (inst ? 0 : dt * 15 * f)); mp.makeRotationY(-p.a); mp.setPosition(p.x, v.y, p.z); v.pas.setMatrixAt(i, mp); }); v.pas.instanceMatrix.needsUpdate = true; } ventila.pend = false; }
    ef.venta(fv, A.explosao < 0.05 && !S.termo ? [A.v1, A.v2] : [0, 0], A.corte); return liga && !inst;
  }

  // ---------- laço ----------
  let ant = performance.now(), fps = 60, janela = 0, quadros = 0, raf = 0;
  function passo(agora) {
    raf = requestAnimationFrame(passo); const real = (agora - ant) / 1000; ant = agora; if (!vivo || document.hidden || !container.clientWidth) return;
    const dt = Math.min(0.06, real), inst = calmo(), k = inst ? 1 : 1 - Math.exp(-dt * 5.5); let anda = false, mec = false;
    const V = { corte: S.vista === 'corte' ? 1 : 0, raio: S.vista === 'raiox' ? 1 : 0, explosao: S.explosao, porta: portaAlvo(), nivel: S.nivel, termo: S.termo ? 1 : 0, quente: S.termo && S.quente ? 1 : 0, defeito: S.defeito && S.defeito === S.defeitoVis ? 1 : 0, silica: S.silica, calor: 0.25 + 0.75 * Math.min(1.1, S.carga) * (1 - 0.18 * (S.ventilacao & 1 ? 1 : 0) - 0.18 * (S.ventilacao & 2 ? 1 : 0)), v1: S.ventilacao & 1 ? 1 : 0, v2: S.ventilacao & 2 ? 1 : 0, ang: tf.angTap(S.tap), rev: Math.sign(S.tap - 9) || (A.rev >= 0 ? 1 : -1), fantasma: S.fluxo && S.camadas.oleo && S.vista === 'corte' ? 1 : 0 };
    for (const n in V) { const x = chega(A[n], V[n], n === 'v1' || n === 'v2' ? k * 0.35 : k); if (x !== A[n]) { A[n] = x; anda = true; if (['corte', 'explosao', 'porta', 'nivel', 'ang', 'rev', 'fantasma'].includes(n)) mec = true; } }
    if (S.defeito !== S.defeitoVis && A.defeito < 0.03) { S.defeitoVis = S.defeito; anda = true; }
    if (mec) { Object.assign(tf.est, { corte: A.corte, explosao: A.explosao, porta: A.porta, nivel: A.nivel, ang: A.ang, rev: A.rev, fantasma: A.fantasma }); tf.aplicar(); sombra = true; }
    if (anda) { pintaSilica(A.silica); tf.poeTemp(28 + 55 * A.calor, 30 + 72 * A.calor); }
    comum.uTermo.value = A.termo; comumT.uCalor.value = A.calor;
    if (S.quente) { const p = QUENTES[S.quente] || (tf.ancoras[S.quente] && tf.ancoras[S.quente].p); if (p) { const an = tf.ancoras[S.quente]; FQ.copy(p).applyMatrix4(an ? an.b.g.matrixWorld : tf.raiz.matrixWorld); comum.uQuente.value.set(FQ.x, FQ.y, FQ.z, A.quente); } } else comum.uQuente.value.w = A.quente;
    if (S.termo && !inst) { comum.uTempo.value += dt * 0.7; anda = true; }
    if (S.alerta) { comumT.uPulso.value = inst ? 0.75 : 0.5 + 0.5 * Math.sin(agora * 0.0055); if (!inst) anda = true; }
    if (vestir(k)) { anda = true; if (S.vista !== 'raiox') sombra = true; } defeitos();
    const vz = S.defeitoVis === 'vazamento' && A.explosao < 0.05 ? A.defeito : 0; ef.pinga(inst ? 0 : dt, vz, S.vista === 'externa' ? A.corte : 1); if (vz > 0.02 && !inst) anda = true;
    ef.med.visible = S.medicao && A.explosao < 0.05;
    if (ventila(dt)) anda = true; if (energia(dt)) anda = true;
    if (viagem) {
      viagem.t = Math.min(1, viagem.t + dt / viagem.dur); const e = suave(viagem.t), { e0, e1, a0, a1 } = viagem;
      ctl.target.lerpVectors(a0, a1, e); camera.position.setFromSpherical(new THREE.Spherical(e0.radius * Math.pow(e1.radius / e0.radius, e), e0.phi + (e1.phi - e0.phi) * e, e0.theta + (e1.theta - e0.theta) * e)).add(ctl.target); camera.position.y = Math.max(PISO, camera.position.y); camera.lookAt(ctl.target); if (viagem.t >= 1) viagem = null; anda = true;
    }
    ctl.autoRotate = S.rotacao && !viagem && !inst && !S.gesto; ctl.autoRotateSpeed = 0.9; if (ctl.autoRotate) anda = true;
    if (!viagem) { ctl.maxPolarAngle = polarMax(ctl.target, camera.position.distanceTo(ctl.target)); ctl.update(dt); } if (anda) acordar(2); if (sujo <= 0) return; sujo--; desenhar();
    if (real < 0.5) { janela += real; quadros++; }
    if (janela > 1.2) { fps = quadros / janela; janela = 0; quadros = 0; if (!prTravado && fps < 26 && pr > 0.85) { pr = Math.max(0.85, pr * 0.8); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); acordar(); } }
  }
  const pv = v3(0, 0, 0);
  function silhueta() { let a = 1e9, b = -1e9; for (const p of pontosGerais()) { pv.copy(p).project(camera); const x = (pv.x * 0.5 + 0.5) * W; a = Math.min(a, x); b = Math.max(b, x); } return { esq: a, dir: b, eixo: (a + b) / 2 }; }
  function desenhar() {
    if (sombra) { renderer.shadowMap.needsUpdate = true; sombra = false; }
    renderer.render(est.cena, camera); triangulos = renderer.info.render.triangles; chamadas = renderer.info.render.calls; camera.updateMatrixWorld(); dirCam.copy(camera.position).sub(ctl.target).normalize();
    rot.atualizar({ ligado: S.rotulos, chave: 'tp', camera, W, H, m: S.m, sel: S.sel, borda: silhueta(), descruzar: true });
  }

  // ---------- toque e clique ----------
  const raio = new THREE.Raycaster(), pt = new THREE.Vector2(); let ini = null, ultPassa = 0;
  const FURA = new Set(['oleo', 'radiadores', 'ventiladores']);
  function acha(ev) {
    const r = el.getBoundingClientRect(); pt.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); raio.setFromCamera(pt, camera);
    const l = []; for (const p of tf.pecas.values()) { if (p.v && p.v.o < 0.3 && S.sel !== p.id && !(S.vista === 'raiox' && FURA.has(p.id))) continue; for (const m of p.malhas) { const mm = [].concat(m.material)[0]; if (mm.visible && (mm.opacity > 0.3 || p.id === 'oleo' || mm.userData.op0 < 0.9 || S.vista === 'raiox') && (mm.userData.zona !== 'quarto' || p.v.qz > 0.5)) l.push(m); } }
    const hs = raio.intersectObjects(l, false); if (!hs.length) return null;
    if (S.vista !== 'externa' || aberto() || INTERNAS.has(S.sel)) { const n = (h) => h.object.userData.id, i = hs.find((h) => S.vista === 'raiox' ? INTERNAS.has(n(h)) && n(h) !== 'oleo' : n(h) !== 'oleo'), o = hs.find((h) => n(h) === 'oleo'); if (i && (S.vista === 'raiox' || !o || INTERNAS.has(n(i)) || i.distance < o.distance)) return n(i); if (o && S.vista !== 'raiox') return 'oleo'; }
    return hs[0].object.userData.id;
  }
  const baixo = (e) => { ini = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; };
  const cima = (e) => { if (!ini || ini.id !== e.pointerId) return; const d = Math.hypot(e.clientX - ini.x, e.clientY - ini.y), t = performance.now() - ini.t; ini = null; if (d < 8 && t < 600) aoClicar(acha(e), 'peca'); };
  const move = (e) => { if (e.pointerType === 'touch' || e.buttons || performance.now() - ultPassa < 60) return; ultPassa = performance.now(); const id = acha(e); if (id !== S.passa) { S.passa = id; el.style.cursor = id ? 'pointer' : 'grab'; acordar(); aoPassar(id, 'peca'); } };
  const sai = () => { if (S.passa) { S.passa = null; acordar(); aoPassar(null, 'peca'); } };
  el.addEventListener('pointerdown', baixo); el.addEventListener('pointerup', cima); el.addEventListener('pointermove', move); el.addEventListener('pointerleave', sai); el.addEventListener('pointercancel', () => { ini = null; });
  const visib = () => { ant = performance.now(); acordar(); }; document.addEventListener('visibilitychange', visib);
  const perdeu = (e) => e.preventDefault(), voltou = () => { sombra = true; acordar(60); }; el.addEventListener('webglcontextlost', perdeu); el.addEventListener('webglcontextrestored', voltou);
  function redimensionar() { const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return; const primeiro = W === 1, a0 = W / H; if (w === W && h === H) { acordar(); return; } W = w; H = h; renderer.setSize(W, H, false); projetar(); if (primeiro) voar(geral(), false); else if (Math.abs(a0 - W / H) > 0.02) reenquadrar(false); acordar(); desenhar(); }
  const ro = new ResizeObserver(redimensionar);
  const reenquadrar = (animar = true) => { const q = S.foco && quadroDe(S.foco); if (q) voar(q, animar, 0.5); else voar(geral(viagem ? v3(0, 0, 0).setFromSpherical(viagem.e1) : camera.position.clone().sub(ctl.target)), animar, 0.5); };

  const api = {
    irPara(modo, { animar = true, entao = null } = {}) {
      if (!['peca', 'funcionamento'].includes(modo)) return;
      if (modo !== S.modo) { S.modo = modo; S.sel = null; tf.est.volta = null; tf.aplicar(); S.foco = null; S.passa = null; if (modo === 'funcionamento') { S.fluxo = true; if (S.vista === 'externa') S.vista = 'corte'; S.explosao = 0; } else S.fluxo = false; sombra = true; voar(geral(), animar); acordar(); }
      if (entao) entao();
    },
    definirVista(v) {
      if (!['externa', 'corte', 'raiox'].includes(v)) return; const mudou = v !== S.vista; S.vista = v; sombra = true;
      if (mudou && v === 'corte' && !S.foco) { const d = viagem ? v3(0, 0, 0).setFromSpherical(viagem.e1) : camera.position.clone().sub(ctl.target), hor = v3(d.x, 0, d.z).normalize(); if (hor.dot(FRENTE_CORTE) < 0.86) voar(geral(DIR.corte)); }
      acordar();
    },
    definirExplosao(x) { const y = lim(x, 0, 1); if (y === S.explosao) return; S.explosao = y; reenquadrar(); acordar(); },
    selecionar(id) { S.sel = id && tf.pecas.has(id) ? id : null; sombra = true; tf.est.volta = VOLTA.has(S.sel) ? S.sel : null; tf.aplicar(); acordar(); },
    focar(id) { S.foco = id && tf.pecas.has(id) ? id : null; if (!S.foco) { voar(geral()); return; } voar(quadroDe(id)); },
    /** giro (rad) e zoom (fator) para teclado e botões */
    mover(dx = 0, dy = 0, zoom = 1) { const e = new THREE.Spherical().setFromVector3(viagem ? v3(0, 0, 0).setFromSpherical(viagem.e1) : camera.position.clone().sub(ctl.target)); e.theta += dx; e.phi = lim(e.phi + dy, ctl.minPolarAngle + 0.02, ctl.maxPolarAngle - 0.02); e.radius = lim(e.radius * zoom, ctl.minDistance, ctl.maxDistance); const a = viagem ? viagem.a1.clone() : ctl.target.clone(); e.phi = Math.min(e.phi, polarMax(a, e.radius)); voar({ alvo: a, pos: a.clone().add(v3(0, 0, 0).setFromSpherical(e)) }, true, 0.28); },
    definirRotulos(b) { S.rotulos = !!b; acordar(); },
    definirRotacao(b) { S.rotacao = !!b; acordar(); },
    definirCaixaAberta(b) { S.porta = !!b; if (S.foco === 'painel') reenquadrar(); acordar(); },
    definirTermovisor(b) { S.termo = !!b; acordar(); },
    definirPontoQuente(id) { S.quente = id && tf.pecas.has(id) ? id : null; if (!S.quente) A.quente = 0; acordar(); },
    definirDefeito(id) { S.defeito = ['vazamento', 'sujeira', 'oxidacao'].includes(id) ? id : null; acordar(); },
    definirNivelOleo(x) { S.nivel = lim(x, 0, 1); acordar(); },
    definirSilica(x) { S.silica = lim(x, 0, 1); acordar(); },
    definirFluxo(b) { S.fluxo = !!b; acordar(); },
    definirCamadaFluxo(c = {}) { for (const n of ['primario', 'magnetico', 'secundario', 'oleo']) if (n in c) S.camadas[n] = !!c[n]; acordar(); },
    definirTap(t) { const n = Math.round(lim(t, 1, 17)); if (n !== S.tap) { S.tap = n; tf.escreveTap(n); } acordar(); },
    definirCarga(c) { S.carga = lim(c, 0, 1.1); acordar(); },
    definirVentilacao(n) { S.ventilacao = Math.round(lim(n, 0, 3)); acordar(); },
    definirAlerta(id) { S.alerta = id && tf.pecas.has(id) ? id : null; acordar(); },
    definirMedicao(b) { if (!!b === S.medicao) return; S.medicao = !!b; if (!S.foco) reenquadrar(); acordar(); },
    reiniciarCamera(animar = true) { S.foco = null; voar(geral(), animar); },
    definirMargens(m = {}) { const antes = JSON.stringify(S.m); for (const n of ['top', 'right', 'bottom', 'left']) if (n in m) S.m[n] = Math.max(0, +m[n] || 0); if (antes === JSON.stringify(S.m)) return; projetar(); reenquadrar(!!S.pronto); acordar(); },
    estado: () => ({ modo: S.modo, vista: S.vista, selecionado: S.sel, foco: S.foco, explosao: S.explosao, tap: S.tap, carga: S.carga, ventilacao: S.ventilacao, nivel: S.nivel, silica: S.silica, fluxo: S.fluxo, camadas: { ...S.camadas }, caixa: S.porta, termovisor: S.termo, pontoQuente: S.quente, defeito: S.defeito, alerta: S.alerta, medicao: S.medicao, rotulos: S.rotulos, rotacao: S.rotacao, pontosMedicao: ef.nPontos * 2, triangulos, chamadas, fps: Math.round(fps) }),
    destruir() {
      vivo = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', visib); ctl.dispose(); rot.destruir();
      est.cena.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [].concat(o.material || [])) { for (const n in m) if (m[n] && m[n].isTexture) m[n].dispose(); m.dispose(); } }); if (est.cena.environment) est.cena.environment.dispose();
      comum.uTermo.value = 0; comum.uQuente.value.w = 0; renderer.dispose(); el.remove();
    },
  };
  ro.observe(container); redimensionar(); raf = requestAnimationFrame(passo);
  requestAnimationFrame(() => requestAnimationFrame(() => { S.pronto = true; aoPronto(); }));
  return api;
}
