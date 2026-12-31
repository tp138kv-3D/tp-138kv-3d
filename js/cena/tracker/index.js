// Cena 3D do tracker solar de um eixo. Mesma API comum da cena do transformador, mais junta, ângulo, hora, sol, campo, TCU e graxa.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { comum } from '../materiais.js';
import { pxMundo } from '../fluxo.js';
import { Rotulos } from '../rotulos.js';
import { comumT } from './materiais.js';
import { M, zMod, rad } from './base.js';
import { criarTracker, NUMEROS, NOMES, INTERNAS, ANCORAS, FOCO, FOCO_DEFEITO } from './modelo.js';
import { criarLugar, direcaoSol } from './lugar.js';
import { criarJuntas, JUNTA } from './juntas.js';
import { criarFluxos, criarSol, criarArco, ARCO, criarGraxa, criarDefeitos, DEFEITOS } from './efeitos.js';
import { LUGAR } from './eletrica.js';

export { NUMEROS, NOMES, INTERNAS };
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.min(b, Math.max(a, Number.isFinite(+x) ? +x : a)), suave = (t) => t * t * (3 - 2 * t), PISO = 0.16;
const DIR = { externa: v3(0.62, 0.46, 1), corte: v3(-0.78, 0.16, 0.86), raiox: v3(0.80, 0.42, 1), separado: v3(-0.90, 0.30, 0.90) };
const CAMADAS = ['energia', 'comando', 'comunicacao', 'forca'], BLOCO = { motorredutor: 'motorB', acionador: 'slew', tcu: 'tcuB', emergencia: 'tcuB', antena: 'tcuB', bateria: 'tcuB', 'placa-tcu': 'tcuB', inclinometro: 'tcuB', fusivel: 'tcuB', 'painel-dedicado': 'painelB', braco: 'bracoS', coroa: 'coroaB' };
const QUENTE = { modulos: ['rm', -0.30, 0.15, zMod('m', 1, 1) + 0.1], mc4: ['rm', -0.225, -0.07, 0.49], motorredutor: ['dr', -0.42, -0.17, 0], acionador: ['dr', 0, -0.20, 0.06], inversor: ['est', LUGAR.inv[0] + 0.2, LUGAR.inv[1], LUGAR.inv[2] + 0.15], tcu: ['rm', -0.07, -0.2, 0.86] };

export function criarCenaTracker(container, { aoClicar = () => {}, aoPassar = () => {}, aoPronto = () => {} } = {}, opcoes = {}) {
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const prMax = Math.min(opcoes.pixelRatio || window.devicePixelRatio || 1, 2), prTravado = !!opcoes.pixelRatio; let pr = prMax;
  renderer.setPixelRatio(pr); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const el = renderer.domElement; el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none';
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Modelo 3D de um tracker solar com duas fileiras de módulos fotovoltaicos'); container.appendChild(el);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 700), ctl = new OrbitControls(camera, el); ctl.enableDamping = true; ctl.dampingFactor = 0.09; ctl.rotateSpeed = 0.75; ctl.zoomToCursor = false; ctl.minDistance = 0.22; ctl.maxDistance = 75; ctl.maxPolarAngle = 2.6; ctl.minPolarAngle = 0.08;
  const rmq = window.matchMedia('(prefers-reduced-motion: reduce)'), calmo = () => rmq.matches;

  // ---------- conteúdo ----------
  const lugar = criarLugar(renderer), tk = criarTracker(); lugar.cena.add(tk.raiz); tk.raiz.updateMatrixWorld(true);
  const J = criarJuntas(tk), fl = criarFluxos(tk), raios = criarSol(tk), arco = criarArco(tk, direcaoSol), graxa = criarGraxa(tk), def = criarDefeitos(tk, lugar);

  // ---------- estado ----------
  const S = { modo: 'peca', vista: 'externa', sel: null, foco: null, passa: null, explosao: 0, junta: null, ang: -25, hora: null, sol: false, campo: false, alarme: false, led: 'auto', bateria: 90, emergencia: false, graxa: null, rotulos: false, porta: false, fluxo: false, camadas: { energia: true, comando: true, comunicacao: true, forca: true }, termo: false, quente: null, defeito: null, defeitoVis: null, alerta: null, rotacao: false, m: { top: 0, right: 0, bottom: 0, left: 0 } };
  const A = { corte: 0, explosao: 0, porta: 0, termo: 0, quente: 0, defeito: 0, junta: 0, ang: -25, ceu: 0, hora: 9, sol: 0, emerg: 0 }; let jid = null, tapa = new Set(), livre = false, pend = 0, dirPend = null, pendAnim = true;
  let sombra = true, sujo = 30, W = 1, H = 1, vivo = true, triangulos = 0, chamadas = 0; const acordar = (n = 6) => { sujo = Math.max(sujo, n); };

  // ---------- rótulos ----------
  const rot = new Rotulos(container, { aoClicar: (id, t) => aoClicar(id, t), aoPassar: (id, t) => { S.passa = id; acordar(); aoPassar(id, t); } }), tv = v3(0, 0, 0), geralAtivo = () => !S.foco && !S.junta && S.vista !== 'corte' && S.explosao < 0.02 && !livre;
  const ancora = (id, v) => { const l = id === 'braco' && S.vista === 'corte' ? [['rm', -0.04, -0.55, -0.36]] : ANCORAS[id], pe = (a, o) => tk.g[a[0]].localToWorld(o.set(a[1], a[2], a[3])); if (l.length === 1 || geralAtivo()) { pe(l[0], v); if (A.explosao > 0.01) v.add(desloc(id, tv)); return v; } let b = 1e9, m = l[0]; for (const a of l) { const d = pe(a, tv).distanceToSquared(ctl.target); if (d < b) { b = d; m = a; } } pe(m, v); if (A.explosao > 0.01) v.add(desloc(id, tv)); return v; };
  const desloc = (id, o) => { o.set(0, 0, 0); const b = tk.blocos.get(BLOCO[id]); if (!b || !tk.est.explosao) return o; o.copy(b.g.position); if (BLOCO[id] === 'painelB') o.add(tk.blocos.get('trav').g.position); return FOCO[id].g === 'rm' || ['rm', 'ri'].includes(ANCORAS[id][0][0]) ? o.applyAxisAngle(EZ, tk.g.rm.rotation.z) : o; }, EZ = v3(0, 0, 1);
  rot.definir('tp', Object.keys(NUMEROS).map((id) => ({ id, n: NUMEROS[id], nome: NOMES[id], tipo: 'peca', pos: (v) => ancora(id, v), visivel: () => S.sel === id || (!S.junta && (!INTERNAS.has(id) || S.vista !== 'externa')) })));

  // ---------- câmera ----------
  let viagem = null;
  const util = () => ({ w: Math.max(80, W - S.m.left - S.m.right), h: Math.max(80, H - S.m.top - S.m.bottom) });
  function projetar() { camera.aspect = W / H; camera.setViewOffset(W, H, -(S.m.left - S.m.right) / 2, -(S.m.top - S.m.bottom) / 2, W, H); camera.updateProjectionMatrix(); pxMundo.value = 2 * Math.tan(rad(camera.fov / 2)) / H; }
  /** menor distância em que todos os pontos cabem na área útil */
  function enquadrar(pts, dir, folga = 1.06) {
    const { w, h } = util(), d = dir.clone().normalize(), f = d.clone().negate(), r = f.clone().cross(v3(0, 1, 0)).normalize(), u = r.clone().cross(f), t = Math.tan(rad(camera.fov / 2)), ty = t * (h / H) / folga, tx = t * (w / H) / folga;
    const ex = (e, q) => { let a = -1e9, b = -1e9; for (const p of pts) { const x = p.dot(e), z = p.dot(d) * q; a = Math.max(a, x + z); b = Math.max(b, z - x); } return [(a + b) / 2 / q, (a - b) / 2]; };
    const [Dx, cx] = ex(r, tx), [Dy, cy] = ex(u, ty), D = Math.max(Dx, Dy), c = new THREE.Box3().setFromPoints(pts).getCenter(v3(0, 0, 0)), pos = r.multiplyScalar(cx).add(u.multiplyScalar(cy)).addScaledVector(d, D);
    return { alvo: pos.clone().addScaledVector(d, -Math.max(0.12, D - c.dot(d))), pos };
  }
  /** enquadra sem nunca passar para baixo do chão: levanta a direção até caber */
  function enquadrarSeguro(pts, dir, folga) { const d = dir.clone().normalize(); let q = enquadrar(pts, d, folga); for (let i = 0; i < 24 && q.pos.y < PISO; i++) { const hz = Math.hypot(d.x, d.z) || 1e-3, a = Math.atan2(d.y, hz) + 0.05; d.set(d.x / hz * Math.cos(a), Math.sin(a), d.z / hz * Math.cos(a)); q = enquadrar(pts, d, folga); } return q; }
  const polarMax = (alvo, d) => Math.min(2.6, Math.acos(lim((PISO - alvo.y) / Math.max(d, 1e-3), -1, 1)));
  function voar(q, animar = true, dur = 1.1) {
    if (q.pos.y < PISO) q.pos.y = PISO; const meia = meiaDe(q.pos.distanceTo(q.alvo)); if (meia > lugar.est.meia) encaixaSombra(q.alvo, meia);
    if (!animar || calmo()) { viagem = null; ctl.target.copy(q.alvo); camera.position.copy(q.pos); ctl.maxPolarAngle = 3; ctl.update(); acordar(); return; }
    if (viagem && viagem.a1.distanceTo(q.alvo) < 1e-3 && viagem.p1.distanceTo(q.pos) < 1e-3) return;
    if (!viagem && ctl.target.distanceTo(q.alvo) < 1e-3 && camera.position.distanceTo(q.pos) < 1e-3) return;
    const e0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(ctl.target)), e1 = new THREE.Spherical().setFromVector3(q.pos.clone().sub(q.alvo));
    let dt = e1.theta - e0.theta; dt = ((dt + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; e1.theta = e0.theta + dt; viagem = { t: 0, dur, a0: ctl.target.clone(), a1: q.alvo.clone(), p1: q.pos.clone(), e0, e1 }; acordar();
  }
  const cantos = (a, b) => { const l = []; for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) l.push(v3(x, y, z)); return l; };
  /** aplica por um instante o estado final, para medir onde as peças vão parar */
  function noFim(f) { const ant = { ...tk.est }; Object.assign(tk.est, { ang: S.ang, explosao: S.explosao, junta: S.junta ? 1 : 0, jid: S.junta, porta: S.porta ? 1 : 0 }); tk.aplicar(); tk.raiz.updateMatrixWorld(true); const r = f(); Object.assign(tk.est, ant); tk.aplicar(); tk.raiz.updateMatrixWorld(true); return r; }
  function pontosGerais() {
    const c = S.camadas, soh = S.fluxo ? CAMADAS.filter((n) => c[n]) : [];
    if (S.explosao > 0.02) { const e = S.explosao; return cantos([3 - 1.05 * (0.6 + 0.4 * e), 0.95 - 0.25 * e, -0.7], [3.45, 1.85 + 0.65 * e, 1.1 + 0.25 * e]); }
    if (S.vista === 'corte' && !(S.fluxo && soh.some((n) => n !== 'comando' && n !== 'forca'))) { if (soh.length && soh.includes('forca')) return cantos([-3.4, 0.45, -0.5], [3.5, 1.9, 1.0]); return cantos([2.3, 0.98, -0.32], [3.28, 1.88, 1.05]); }
    if (soh.length === 1 && soh[0] === 'comando') return cantos([2.1, 0.9, -0.4], [3.4, 1.9, 1.15]);
    if (soh.length === 1 && soh[0] === 'forca') return cantos([-3.9, 0.4, -0.9], [3.9, 2.0, 1.1]);
    if (soh.length === 1 && soh[0] === 'comunicacao') return cantos([0.6, 0.7, 0.2], [3.3, 3.3, 13.2]);
    if (S.hora !== null && !S.fluxo) return [...cantos([-3.95, 0.4, -5], [3.95, 2.0, 11.6]), v3(3.7, 0, 13.3), v3(-1.1, 0, 13.3), ...[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((h) => direcaoSol(h, v3(0, 0, 0)).multiplyScalar(ARCO.r + 0.9).add(v3(...ARCO.c))).filter((p, i, l) => (p.y = Math.max(0.1, p.y)) && l)];
    return [...cantos([-3.95, 0.4, -11.6], [3.95, 2.0, 11.6]), ...cantos([-1.1, 0.1, 13], [3.7, 1.8, 13.3]), v3(1.06, 3.4, 13)];
  }
  const dirGeral = () => { if (S.explosao > 0.02) return DIR.separado; const c = S.camadas, soh = S.fluxo ? CAMADAS.filter((n) => c[n]) : []; if (soh.length === 1) return { comando: v3(-0.85, 0.12, 0.62), forca: v3(-0.12, 0.40, 1), comunicacao: v3(-1, 0.34, 0.62), energia: DIR.externa }[soh[0]]; if (S.vista === 'corte' && soh.length && !(soh.includes('energia') || soh.includes('comunicacao'))) return v3(-0.35, 0.22, 1); return S.vista === 'corte' && soh.length ? DIR.externa : S.hora !== null && S.vista === 'externa' ? v3(0.30, 0.20, 1) : S.campo && S.vista === 'externa' ? v3(0.80, 0.44, 1) : DIR[S.vista]; };
  const geral = (dir) => { livre = false; tapa = new Set(); return enquadrarSeguro(noFim(pontosGerais), dir || dirGeral(), 1.05); };
  // peças entre a câmera e o que se quer ver quase desaparecem
  const rc = new THREE.Raycaster();
  function acharTapa(q, pts, fica) {
    const c = pts.reduce((a, p) => a.add(p), v3(0, 0, 0)).multiplyScalar(1 / pts.length), am = [c, ...pts.map((p) => p.clone().lerp(c, 0.35))], n = {}; const l = [...tk.pecas.values()].filter((p) => !fica.has(p.id) && !INTERNAS.has(p.id)).flatMap((p) => p.malhas);
    for (const p of am) { const d = p.clone().sub(q.pos), L = d.length(); rc.set(q.pos, d.normalize()); rc.near = 0.01; rc.far = L * 0.97; const vis = new Set(rc.intersectObjects(l, false).map((h) => h.object.userData.id)); for (const id of vis) n[id] = (n[id] || 0) + 1; }
    return new Set(Object.keys(n).filter((id) => n[id] / am.length > 0.18));
  }
  const SOME = { acionador: ['mc4', 'braco', 'biela', 'painel-dedicado', 'aterramento'], coroa: ['mc4', 'braco', 'viga', 'aterramento'], motorredutor: ['mc4'], braco: ['mc4'], omega: ['mc4'], mancal: ['aterramento'], regulagem: ['aterramento'] };
  const DENTRO = { tcu: ['emergencia', 'antena', 'fusivel', 'mc4'], emergencia: ['tcu', 'fusivel', 'mc4'], antena: ['tcu'], 'painel-dedicado': [], ncu: [], inversor: ['mc4', 'aterramento'], smartlogger: [], biela: ['braco', 'aterramento'], braco: ['biela', 'aterramento', 'viga', 'acionador'], acionador: ['estacas', 'motorredutor', 'coroa'], motorredutor: ['acionador', 'estacas'], mancal: ['regulagem', 'viga', 'estacas'], regulagem: ['mancal', 'estacas'], omega: ['viga'], viga: ['omega', 'mancal'], estacas: ['mancal', 'regulagem', 'acionador'], modulos: [], coroa: ['acionador'], mc4: [], aterramento: ['mancal', 'regulagem', 'estacas', 'viga'], amortecedor: ['viga', 'estacas', 'mancal'] };
  function quadroDe(id) {
    const fd = S.defeito && FOCO_DEFEITO[`${id}|${S.defeito}`], f = fd || FOCO[id]; if (!f) return null; return noFim(() => {
      ptsFoco = null; const pj = S.porta && f.porta, q0 = pj || f, P = cantos(q0.a, q0.b).map((p) => tk.g[f.g].localToWorld(p).add(desloc(id, tv))), d = v3(...q0.d); let k = pj ? 1.05 : f.k;
      if (id === 'acionador' && S.graxa) { d.set(...(S.graxa === 'A' ? [-0.75, 0.62, 0.85] : [-0.55, 0.06, 1])); k = 1.12; P.push(...(S.graxa === 'A' ? [v3(0, 0.50, 0)] : [v3(0.30, -0.27, 0.2)]).map((p) => tk.g.dr.localToWorld(p))); } if (id === 'acionador' && S.defeito === 'vazamento') { k = 2.0; d.set(-0.75, 0.10, 0.9); }
      ptsFoco = P; if (f.loc) d.applyAxisAngle(EZ, rad(S.ang)); const q = enquadrarSeguro(P, d, k); tapa = acharTapa(q, P, new Set([id, ...(DENTRO[id] || [])])); if (id === 'acionador' && S.graxa) for (const n of ['braco', 'viga', 'painel-dedicado', 'tcu', 'biela', 'mc4', 'aterramento']) tapa.add(n); for (const n of SOME[id] || []) tapa.add(n); if (fd) for (const n of ['modulos', ...(DENTRO[id] || [])]) if (id !== 'mc4') tapa.delete(n); if (id === 'braco' && S.ang > 5) tapa.add('painel-dedicado'); if (INTERNAS.has(id)) { tapa.delete('tcu'); tapa.delete('acionador'); } return q; });
  }
  function quadroJunta(id) { const j = JUNTA[id]; tapa = new Set(); return noFim(() => enquadrarSeguro(J.pontos(id), v3(...j.d), j.k * 1.06)); }
  const destino = () => (S.junta ? quadroJunta(S.junta) : S.foco ? quadroDe(S.foco) : geral(dirPend));
  /** junta vários pedidos do mesmo instante num só voo */
  const pedir = (dir = null, animar = true) => { livre = false; pend = 1; dirPend = dir; pendAnim = animar; acordar(); };
  function atendeCamera() { if (!pend || W < 2) return; pend = 0; voar(destino(), pendAnim && !!S.pronto); dirPend = null; }
  const dirAtual = () => (viagem ? v3(0, 0, 0).setFromSpherical(viagem.e1) : camera.position.clone().sub(ctl.target));
  ctl.addEventListener('start', () => { viagem = null; pend = 0; S.gesto = true; S.foco = null; livre = true; acordar(); }); ctl.addEventListener('end', () => { S.gesto = false; acordar(60); }); ctl.addEventListener('change', () => acordar(3));
  const meiaDe = (d) => { const x = Math.min(S.campo ? 38 : 19, Math.max(1.6, d * 0.62)); return Math.pow(1.35, Math.ceil(Math.log(x) / Math.log(1.35))); };
  const cs = v3(0, 0, 0); function encaixaSombra(c, meia) { const p = meia / 6; cs.set(Math.round(c.x / p) * p, Math.max(0, Math.round(c.y / p) * p), Math.round(c.z / p) * p); if (meia > 14 && !S.campo) cs.set(0, 0.8, 0); if (cs.equals(lugar.est.centro) && meia === lugar.est.meia) return; lugar.sombra(cs, meia); sombra = true; }

  // ---------- aparência ----------
  const RX = { modulos: [0.40, 0.55], tcu: [0.24, 1], acionador: [0.34, 1], viga: [0.45, 0.5], 'painel-dedicado': [0.45, 0.6], ncu: [0.6, 0.6], smartlogger: [0.6, 0.6], inversor: [0.6, 0.6], motorredutor: [0.65, 0.5], emergencia: [0.7, 0] };
  const soForca = () => S.camadas.forca && !S.camadas.energia && !S.camadas.comunicacao && S.explosao < 0.02;
  function alvoPeca(p) {
    const id = p.id, sel = S.sel; let o = 1, r = 0, a = 0;
    if (S.vista === 'raiox' && RX[id]) [o, r] = RX[id]; if (id === 'modulos' && S.fluxo && !sel && !S.junta && soForca()) { o = 0.22; r = 0.5; }
    if (S.junta) { const j = JUNTA[S.junta]; if (j.some.includes(id)) { o = 0.055; r = 0.7; } else if (!j.pecas.includes(id)) a = 0.62; return { o, r, a, h: 0, al: S.alerta === id ? 1 : 0 }; }
    if (sel && sel !== id) {
      if (INTERNAS.has(sel) && S.vista !== 'corte' && (id === 'tcu' || id === 'acionador' || id === 'emergencia')) { o = 0.13; r = 0.9; } else a = INTERNAS.has(sel) || INTERNAS.has(id) ? 0.34 : 0.42;
      if (S.vista !== 'raiox' && tapa.has(id)) { o = 0.07; r = 0.7; }
    } else if (!sel && S.foco && tapa.has(id) && S.foco !== id) { o = 0.07; r = 0.7; }
    return { o, r, a, h: sel === id ? 1 : S.passa === id && !sel ? 0.55 : 0, al: S.alerta === id ? 1 : 0 };
  }
  const chega = (x, y, k, tol = 0.002) => { const d = y - x; return Math.abs(d) < tol ? y : x + d * k; }, soltoK = () => (S.defeitoVis === 'solto' ? 0.24 * A.defeito : 0), SUL = new Set(['sul', 'j:j3', 'j:j20']);
  function vestir(k) {
    let mexeu = false; const ks = soltoK();
    for (const p of tk.pecas.values()) {
      const t = alvoPeca(p), q = p.v || (p.v = { o: 1, r: 0, a: 0, h: 0, al: 0 }); for (const n of ['o', 'r', 'a', 'h', 'al']) { const x = chega(q[n], t[n], k); if (x !== q[n]) { q[n] = x; mexeu = true; } }
      const inter = INTERNAS.has(p.id), dentro = A.corte > 0.01 || S.vista === 'raiox' || INTERNAS.has(S.sel) || (p.id === 'coroa' && A.explosao > 0.02);
      for (const m of p.mats.values()) {
        const u = m.userData, z = u.zona; let f = 1;
        if (z === 'tampa') f = 1 - A.corte; else if (SUL.has(z) && !(S.sel === 'braco' || S.sel === 'viga')) f = 1 - 0.90 * A.corte;
        const op = u.op0 * q.o * f, transp = u.op0 < 0.99 || op < 0.985 || q.r > 0.01; m.opacity = op; if (m.transparent !== transp) { m.transparent = transp; m.needsUpdate = true; } m.depthWrite = !transp || (u.op0 > 0.99 && op > 0.6 && q.r < 0.01);
        const aberta = z.startsWith('j:') && ((z === `j:${jid}` && A.junta > 0.001) || (ks > 0.001 && (z === 'j:j9' || z === 'j:j2'))); m.visible = op > 0.012 && !aberta && !(jid === 'j15' && S.junta && p.id === 'motorredutor' && m.name === 'cabo') && (!inter || dentro || z === 'sempre');
        u.u.uRaio.value = Math.max(q.r, f < 0.6 ? 0.6 : 0); u.u.uApaga.value = q.a; u.u.uAlerta.value = q.al; u.u.uRealce.value = /^mostrador/.test(m.name) ? 0 : q.h * (p.id === 'modulos' ? 0.30 : /plastico|cabo|polimero|motor/.test(m.name) ? 0.40 : 0.80);
      }
      if (mexeu || A.corte || p.sb === undefined) { p.sb = 1; for (const o of p.malhas) { const m = o.material, u = o.userData; if (u.sb === undefined) u.sb = o.castShadow; const c = u.sb && m.visible && m.opacity > 0.5 * m.userData.op0 && m.userData.op0 > 0.9; if (o.castShadow !== c) { o.castShadow = c; sombra = true; } } }
    }
    return mexeu;
  }
  const FERRO = new Set(['viga', 'omega', 'estacas', 'mancal', 'regulagem', 'braco', 'biela', 'amortecedor', 'acionador', 'aterramento']); let defAnt = '';
  function defeitos(dt) {
    const v = A.defeito, tipo = S.defeitoVis, c = `${tipo}|${v}`; if (c !== defAnt) { defAnt = c; const ox = tipo === 'oxidacao' ? v : 0; for (const p of tk.pecas.values()) for (const m of p.mats.values()) { const u = m.userData.u; u.uDefTipo.value = 2; u.uDef.value = FERRO.has(p.id) && /galv|parafuso|slew|usinado/.test(m.name) ? ox * (m.name === 'slew' ? 0.5 : 0.85) : 0; } sombra = true; }
    return def.atualizar(dt, tipo, v, calmo());
  }

  // ---------- LEDs: só redesenha quando mudam ----------
  let ledAnt = ''; function leds(agora) {
    const t = agora / 1000, inst = calmo(), led = S.led === 'fixo' ? 1 : S.led === 'off' ? 0 : inst ? 1 : S.led === 'manual' ? (t % 0.5 < 0.25 ? 1 : 0) : t % 2 < 0.22 ? 1 : 0, k = `${led}|${S.alarme}|${S.emergencia}`;
    if (k === ledAnt) return; ledAnt = k; tk.tcu.mV.emissiveIntensity = led * 1.7; tk.tcu.mA.emissiveIntensity = S.alarme ? 1.9 : 0; tk.tcu.mEm.emissive.setHex(0xff1500); tk.tcu.mEm.emissiveIntensity = S.emergencia ? 0.45 : 0; if (camera.position.distanceTo(tk.g.rm.position) < 9) acordar(1);
  }

  // ---------- laço ----------
  let ant = performance.now(), fps = 60, janela = 0, quadros = 0, raf = 0; const dirSol = v3(0, 1, 0), dirR = v3(0, 1, 0), FQ = v3(0, 0, 0); let luzAnt = '';
  function passo(agora) {
    raf = requestAnimationFrame(passo); const real = (agora - ant) / 1000; ant = agora; if (!vivo || document.hidden || !container.clientWidth) return;
    const dt = Math.min(0.06, real), inst = calmo(), k = inst ? 1 : 1 - Math.exp(-dt * 5.5); let anda = false, mec = false; atendeCamera();
    if (jid !== S.junta && (S.junta || A.junta < 0.01)) { if (S.junta && jid) A.junta = 0; jid = S.junta; mec = true; }
    const V = { corte: S.vista === 'corte' ? 1 : 0, explosao: S.explosao, porta: S.porta ? 1 : 0, termo: S.termo ? 1 : 0, quente: S.termo && S.quente ? 1 : 0, defeito: S.defeito && S.defeito === S.defeitoVis ? 1 : 0, junta: S.junta ? 1 : 0, ang: S.ang, ceu: S.hora === null ? 0 : 1, hora: S.hora === null ? A.hora : S.hora, sol: S.sol ? 1 : 0, emerg: S.emergencia ? 1 : 0 };
    for (const n in V) { const x = chega(A[n], V[n], n === 'ang' ? k * 0.55 : n === 'junta' ? k * 0.6 : k, n === 'ang' ? 0.02 : 0.002); if (x !== A[n]) { A[n] = x; anda = true; if (['corte', 'explosao', 'porta', 'junta', 'ang', 'emerg', 'defeito'].includes(n)) mec = true; } }
    if (S.defeito !== S.defeitoVis && A.defeito < 0.03) { S.defeitoVis = S.defeito; anda = true; }
    if (mec) {
      Object.assign(tk.est, { corte: A.corte, explosao: A.explosao, porta: A.porta, junta: A.junta, jid, ang: A.ang, emerg: A.emerg, desal: S.defeitoVis === 'desalinhado' ? A.defeito : 0 }); tk.aplicar(); lugar.giraCampo(rad(A.ang)); const ks = soltoK(); for (const id of J.ids) J.abre(id, id === jid ? A.junta : ks > 0.001 && (id === 'j9' || id === 'j2') ? ks : 0); tk.raiz.updateMatrixWorld(true); sombra = true; anda = true; }
    direcaoSol(A.hora, dirSol).lerp(lugar.SOL_ESTUDIO, 1 - A.ceu).normalize(); const la = `${A.hora}|${A.ceu}|${S.campo}`; if (la !== luzAnt) { luzAnt = la; lugar.luzes(dirSol, A.ceu, S.campo ? 1 : 0); if (S.campo) lugar.giraCampo(rad(A.ang)); lugar.sombra(lugar.est.centro.clone(), lugar.est.meia); sombra = true; anda = true; }
    comum.uTermo.value = A.termo; comumT.uCalor.value = 0.7;
    if (S.quente) { const f = QUENTE[S.quente] || [...ANCORAS[S.quente]].pop(); tk.g[f[0]].localToWorld(FQ.set(f[1], f[2], f[3])); comum.uQuente.value.set(FQ.x, FQ.y, FQ.z, A.quente); } else comum.uQuente.value.w = A.quente;
    if (S.termo && !inst) { comum.uTempo.value += dt * 0.7; anda = true; } if (S.alerta) { comumT.uPulso.value = inst ? 0.75 : 0.5 + 0.5 * Math.sin(agora * 0.0055); if (!inst) anda = true; }
    if (vestir(k)) anda = true; if (defeitos(inst ? 0 : dt)) anda = true; leds(agora);
    graxa(A.explosao < 0.1 && !S.termo ? S.graxa : null, inst ? 0.5 : 0.5 + 0.5 * Math.sin(agora * 0.005)); if (S.graxa && !inst) anda = true;
    if (S.hora === null) dirR.set(-Math.sin(rad(A.ang)), Math.cos(rad(A.ang)), -0.12).normalize(); else dirR.copy(dirSol); if (raios(dt, A.sol, dirR, inst)) anda = true;
    arco(A.ceu, dirSol, camera);
    if (fl.atualizar(dt, (c) => (S.fluxo && S.camadas[c] && A.explosao < 0.04 && !S.junta ? 0.95 : 0), inst)) anda = true;
    if (viagem) {
      viagem.t = Math.min(1, viagem.t + dt / viagem.dur); const e = suave(viagem.t), { e0, e1, a0, a1 } = viagem;
      ctl.target.lerpVectors(a0, a1, e); camera.position.setFromSpherical(new THREE.Spherical(e0.radius * Math.pow(e1.radius / e0.radius, e), e0.phi + (e1.phi - e0.phi) * e, e0.theta + (e1.theta - e0.theta) * e)).add(ctl.target); camera.position.y = Math.max(PISO, camera.position.y); camera.lookAt(ctl.target); if (viagem.t >= 1) viagem = null; anda = true;
    }
    ctl.autoRotate = S.rotacao && !viagem && !inst && !S.gesto; ctl.autoRotateSpeed = 0.9; if (ctl.autoRotate) anda = true;
    if (!viagem) { ctl.maxPolarAngle = polarMax(ctl.target, camera.position.distanceTo(ctl.target)); ctl.update(dt); } if (anda) acordar(2); if (sujo <= 0) return; sujo--; desenhar();
    if (real < 0.5) { janela += real; quadros++; } if (janela > 1.2) { fps = quadros / janela; janela = 0; quadros = 0; if (!prTravado && fps < 26 && pr > 0.85) { pr = Math.max(0.85, pr * 0.8); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); acordar(); } }
  }
  const pv = v3(0, 0, 0); let bordaP = null, bordaK = '', ptsFoco = null;
  function silhueta() { const kk = `${S.hora === null}${S.vista}${S.explosao}${S.fluxo}${JSON.stringify(S.camadas)}`; if (kk !== bordaK) { bordaK = kk; bordaP = pontosGerais(); } let a = 1e9, b = -1e9; for (const p of S.foco && ptsFoco ? ptsFoco : bordaP) { pv.copy(p).project(camera); if (pv.z > 1) continue; const x = (pv.x * 0.5 + 0.5) * W; a = Math.min(a, x); b = Math.max(b, x); } if (a > b) { a = S.m.left; b = W - S.m.right; } const e = Math.max(S.m.left, a), d = Math.min(W - S.m.right, b); return { esq: a, dir: b, eixo: e < d ? (e + d) / 2 : (S.m.left + W - S.m.right) / 2 }; }
  function desenhar() {
    const d = camera.position.distanceTo(ctl.target), n = Math.min(0.5, Math.max(0.02, d * 0.03)); if (Math.abs(camera.near - n) > n * 0.2) { camera.near = n; camera.updateProjectionMatrix(); }
    if (!viagem && !S.gesto) encaixaSombra(ctl.target, meiaDe(d)); if (sombra) { renderer.shadowMap.needsUpdate = true; sombra = false; }
    renderer.render(lugar.cena, camera); triangulos = renderer.info.render.triangles; chamadas = renderer.info.render.calls; camera.updateMatrixWorld();
    rot.atualizar({ ligado: S.rotulos && !S.junta, chave: 'tp', camera, W, H, m: S.m, sel: S.sel, borda: silhueta(), descruzar: true });
  }

  // ---------- toque e clique ----------
  const raio = new THREE.Raycaster(), pt = new THREE.Vector2(); let ini = null, ultPassa = 0;
  function acha(ev) {
    const r = el.getBoundingClientRect(); pt.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); raio.setFromCamera(pt, camera); const l = [];
    for (const p of tk.pecas.values()) { if (p.v && p.v.o < 0.3 && S.sel !== p.id) continue; for (const m of p.malhas) if (m.material.visible && m.material.opacity > 0.3) l.push(m); }
    const hs = raio.intersectObjects(l, false); if (!hs.length) return null; if (S.vista === 'raiox') { const i = hs.find((h) => INTERNAS.has(h.object.userData.id)); if (i) return i.object.userData.id; } return hs[0].object.userData.id;
  }
  const baixo = (e) => { ini = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; };
  const cima = (e) => { if (!ini || ini.id !== e.pointerId) return; const d = Math.hypot(e.clientX - ini.x, e.clientY - ini.y), t = performance.now() - ini.t; ini = null; if (d < 8 && t < 600) aoClicar(acha(e), 'peca'); };
  const move = (e) => { if (e.pointerType === 'touch' || e.buttons || performance.now() - ultPassa < 60) return; ultPassa = performance.now(); const id = acha(e); if (id !== S.passa) { S.passa = id; el.style.cursor = id ? 'pointer' : 'grab'; acordar(); aoPassar(id, 'peca'); } };
  const sai = () => { if (S.passa) { S.passa = null; acordar(); aoPassar(null, 'peca'); } };
  el.addEventListener('pointerdown', baixo); el.addEventListener('pointerup', cima); el.addEventListener('pointermove', move); el.addEventListener('pointerleave', sai); el.addEventListener('pointercancel', () => { ini = null; });
  const visib = () => { ant = performance.now(); acordar(); }; document.addEventListener('visibilitychange', visib);
  const perdeu = (e) => e.preventDefault(), voltou = () => { sombra = true; acordar(60); }; el.addEventListener('webglcontextlost', perdeu); el.addEventListener('webglcontextrestored', voltou);
  function redimensionar() { const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return; const primeiro = W === 1, a0 = W / H; if (w === W && h === H) { acordar(); return; } W = w; H = h; renderer.setSize(W, H, false); projetar(); if (primeiro) voar(destino(), false); else if (Math.abs(a0 - W / H) > 0.02) reenquadrar(false); acordar(); desenhar(); }
  const ro = new ResizeObserver(redimensionar);
  const reenquadrar = (animar = true) => { const l = livre; pend = 0; if (l || (!S.junta && !S.foco)) voar(geral(dirAtual()), animar, 0.5); else voar(destino(), animar, 0.5); };
  const muda = (n, v) => { if (S[n] === v) return false; S[n] = v; acordar(); return true; };

  const api = {
    irPara(modo, { entao = null } = {}) { if (!['peca', 'funcionamento'].includes(modo)) return; if (modo !== S.modo) { S.modo = modo; S.sel = null; S.foco = null; S.passa = null; S.junta = null; S.explosao = 0; S.fluxo = modo === 'funcionamento'; sombra = true; pedir(); } if (entao) entao(); },
    definirVista(v) { if (!['externa', 'corte', 'raiox'].includes(v) || v === S.vista) return; S.vista = v; sombra = true; if (!S.junta) pedir(); acordar(); },
    definirExplosao(x) { if (muda('explosao', lim(x, 0, 1))) pedir(); },
    selecionar(id) { if (muda('sel', id && tk.pecas.has(id) ? id : null)) sombra = true; },
    focar(id) { const n = id && FOCO[id] ? id : null, mudou = n !== S.foco; S.foco = n; if (mudou || livre || !n) pedir(); },
    /** 'j1'...|null: a câmera vai à junta e as fixações saem em ordem; tem prioridade sobre focar() */
    definirJunta(id) { const n = id && J.tem(id) ? id : null; if (muda('junta', n)) { sombra = true; pedir(); } else if (n && livre) pedir(); },
    definirAngulo(g) { if (muda('ang', lim(g, -55, 55)) && (S.foco || S.junta) && !livre) pedir(); },
    definirHora(h) { const antes = S.hora === null; if (muda('hora', h === null || h === undefined || h === '' ? null : lim(h, 6, 18)) && antes !== (S.hora === null) && !S.foco && !S.junta) pedir(); },
    definirSol(b) { muda('sol', !!b); }, definirCampo(b) { if (muda('campo', !!b)) { sombra = true; if (!S.foco && !S.junta) pedir(); } }, definirAlarme(b) { muda('alarme', !!b); }, definirEmergencia(b) { muda('emergencia', !!b); },
    definirLed(s) { muda('led', ['auto', 'manual', 'fixo', 'off'].includes(s) ? s : 'auto'); }, definirBateria(n) { const x = lim(n, 0, 100); if (muda('bateria', x)) tk.tcu.bateria(x); }, definirGraxa(s) { if (muda('graxa', s === 'A' || s === 'B' ? s : null) && S.foco) pedir(); },
    /** giro (rad) e zoom (fator) para teclado e botões */
    mover(dx = 0, dy = 0, zoom = 1) { const e = new THREE.Spherical().setFromVector3(dirAtual()), a = viagem ? viagem.a1.clone() : ctl.target.clone(); e.theta += dx; e.radius = lim(e.radius * zoom, ctl.minDistance, ctl.maxDistance); e.phi = lim(e.phi + dy, 0.1, polarMax(a, e.radius)); pend = 0; livre = true; voar({ alvo: a, pos: a.clone().add(v3(0, 0, 0).setFromSpherical(e)) }, true, 0.28); },
    definirRotulos(b) { muda('rotulos', !!b); }, definirRotacao(b) { muda('rotacao', !!b); },
    definirCaixaAberta(b) { if (muda('porta', !!b) && FOCO[S.foco] && FOCO[S.foco].porta) pedir(); },
    definirTermovisor(b) { muda('termo', !!b); }, definirPontoQuente(id) { muda('quente', id && tk.pecas.has(id) ? id : null); if (!S.quente) A.quente = 0; },
    definirDefeito(id) { if (muda('defeito', DEFEITOS.includes(id) ? id : null) && S.foco) pedir(); }, definirAlerta(id) { muda('alerta', id && tk.pecas.has(id) ? id : null); },
    definirFluxo(b) { if (muda('fluxo', !!b) && !S.foco && !S.junta) pedir(); }, definirCamadaFluxo(c = {}) { let m = false; for (const n of CAMADAS) if (c && n in c && S.camadas[n] !== !!c[n]) { S.camadas[n] = !!c[n]; m = true; } if (m) { acordar(); if (S.fluxo && !S.foco && !S.junta) pedir(); } },
    reiniciarCamera(animar = true) { S.foco = null; S.junta = null; pedir(null, animar); },
    definirMargens(m = {}) { const antes = JSON.stringify(S.m); for (const n of ['top', 'right', 'bottom', 'left']) if (n in m) S.m[n] = Math.max(0, +m[n] || 0); if (antes === JSON.stringify(S.m)) return; projetar(); if (livre) reenquadrar(!!S.pronto); else pedir(dirPend, !!S.pronto); acordar(); },
    redimensionar,
    estado: () => ({ modo: S.modo, vista: S.vista, sel: S.sel, selecionado: S.sel, foco: S.foco, explosao: S.explosao, junta: S.junta, angulo: S.ang, anguloAtual: Math.round(A.ang * 100) / 100, hora: S.hora, sol: S.sol, fluxo: S.fluxo, camadas: { ...S.camadas }, campo: S.campo, alarme: S.alarme, led: S.led, bateria: S.bateria, emergencia: S.emergencia, caixa: S.porta, alerta: S.alerta, defeito: S.defeito, graxa: S.graxa, termo: S.termo, termovisor: S.termo, quente: S.quente, pontoQuente: S.quente, rotulos: S.rotulos, rotacao: S.rotacao, camera: { pos: camera.position.toArray(), alvo: ctl.target.toArray() }, parado: sujo <= 0 && !viagem, triangulos, chamadas, fps: Math.round(fps) }),
    destruir() {
      vivo = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', visib); ctl.dispose(); rot.destruir();
      lugar.cena.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [].concat(o.material || [])) { for (const n in m) if (m[n] && m[n].isTexture) m[n].dispose(); m.dispose(); } }); if (lugar.cena.environment) lugar.cena.environment.dispose();
      comum.uTermo.value = 0; comum.uQuente.value.w = 0; renderer.dispose(); el.remove();
    },
  };
  api.margens = api.definirMargens;
  if (opcoes.teste) api._t = { tk, lugar, camera, ctl, renderer, J };
  ro.observe(container); redimensionar(); raf = requestAnimationFrame(passo);
  requestAnimationFrame(() => requestAnimationFrame(() => { S.pronto = true; aoPronto(); }));
  return api;
}
void M;
