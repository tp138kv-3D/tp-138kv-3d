// Cena 3D da PCS em skid: QGBT, transformador de 7 MVA e painel de média tensão. Mesma API comum das outras cenas, mais portas, entradas, disjuntores, manobra da média tensão, relés e instrumentos.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { comum } from '../materiais.js';
import { pxMundo } from '../fluxo.js';
import { Rotulos } from '../rotulos.js';
import { comumT } from './materiais.js';
import { QG, TR, MT, Y0, v3, rad, lim } from './base.js';
import { criarModelo, NUMEROS, NOMES, INTERNAS, NA_PORTA, NO_QGBT, NO_MT, NO_TRAFO, MODULO, ATRAS, FAMILIA, ANCORAS, FOCO } from './modelo.js';
import { entrada, ENTRADAS } from './qgbt.js';
import { LED } from './mt.js';
import { criarFluxos, CAMADAS } from './efeitos.js';

export { NUMEROS, NOMES, INTERNAS, ENTRADAS, LED };
const PISO = 0.10, suave = (t) => t * t * (3 - 2 * t), DIR = { externa: [0.50, 0.30, 1], corte: [0.80, 0.24, 1], raiox: [0.42, 0.28, 1], explosao: [0.46, 0.24, 1], estreita: [1.1, 0.42, 1], fluxo: [0.40, 0.34, 1] };
// volumes em que a câmera não entra
const VOLUMES = [[QG.x0 - 0.35, 0, QG.z0, QG.x1, Y0 + QG.h + 0.1, QG.z1 + 0.04], [TR.x - 0.98, 0, -1.25, TR.x + 1.2, TR.y1 + 0.05, 1.25], [MT.x - MT.d, 0, -MT.w / 2, MT.x + 0.04, Y0 + MT.h, MT.w / 2], [-5, 0, -1.25, 5, Y0, 1.25]];
const mesmo = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const MT_PADRAO = { mv1: { disj: 'fechado', sec: 'linha' }, central: { chave: 'linha' }, mv2: { disj: 'fechado', sec: 'linha' } };
const PAD = { disj: { Q1: 'fechado', Q2: 'fechado' }, mt: MT_PADRAO, tensao: { mv1: true, central: true, mv2: true }, rele: { mv1: ['EM SERVIÇO'], mv2: ['EM SERVIÇO'] }, leds: { mv1: ['funcionamento', 'fechado', 'clp', 'pronto'], mv2: ['funcionamento', 'fechado', 'clp', 'pronto'] }, medidas: { nivel: 0.5, mano: 0.05, oleo: 55, enrol: 62 } };
export const PADRAO = PAD;

export function criarCenaPcs(container, { aoClicar = () => {}, aoPassar = () => {}, aoPronto = () => {} } = {}, opcoes = {}) {
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }), prMax = Math.min(opcoes.pixelRatio || window.devicePixelRatio || 1, 2), prTravado = !!opcoes.pixelRatio; let pr = prMax;
  renderer.setPixelRatio(pr); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const el = renderer.domElement; el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Modelo 3D da PCS em skid: QGBT de baixa tensão, transformador de 7 MVA e painel de média tensão'); container.appendChild(el);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 150), ctl = new OrbitControls(camera, el); ctl.enableDamping = true; ctl.dampingFactor = 0.09; ctl.rotateSpeed = 0.7; ctl.minDistance = 0.22; ctl.maxDistance = 40; ctl.minPolarAngle = 0.08;
  const rmq = window.matchMedia('(prefers-reduced-motion: reduce)'), calmo = () => rmq.matches;

  // ---------- conteúdo ----------
  const { R, lugar, qg, tr, mt } = criarModelo(renderer), sala = lugar; sala.cena.add(R.raiz); R.raiz.updateMatrixWorld(true);
  const fl = criarFluxos(R), bl = (n) => R.blocos.get(n).g, FRENTE = ['pQ1', 'pQ2', 'pF1a', 'pF1b', 'pF2a', 'pF2b'], FUNDO = ['t0', 't1', 't2', 't3'], PORTAS = new Set([...FRENTE, ...FUNDO, 'mE', 'mD']);

  // ---------- estado ----------
  const S = { modo: 'peca', vista: 'externa', sel: null, foco: null, explosao: 0, caixa: false, tras: false, cabos: false, entrada: null, queimada: null, ...structuredClone(PAD), gas: 0.72, potencia: 0.7, fluxo: false, camadas: Object.fromEntries(CAMADAS.map((c) => [c, true])), alerta: null, termo: false, quente: null, rotulos: false, rotacao: false, passa: null, passaN: null, m: { top: 0, right: 0, bottom: 0, left: 0 } };
  const A = { caixa: 0, tras: 0, mt: 0, cabos: 0, explosao: 0, corte: 0, gas: 0.72, nivel: 0.5, mano: 0.05, oleo: 55, enrol: 62, termo: 0, quente: 0 };
  let livre = false, pend = 0, dirPend = null, pendAnim = true, sombra = true, sujo = 30, W = 1, H = 1, vivo = true, triangulos = 0, chamadas = 0, pronto = false, gesto = false;
  const acordar = (n = 4) => { sujo = Math.max(sujo, n); }, doFundo = (t) => !!t && !!entrada(t) && entrada(t).s < 0;
  /** o que precisa estar aberto ou à vista para a tela pedida fazer sentido */
  function ef() {
    const f = S.foco, q = f || (S.vista === 'raiox' ? null : S.sel), corte = S.vista === 'corte', ent = S.entrada || S.queimada, expl = S.explosao > 0.02 && !f;
    let caixa = S.caixa || corte, tras = S.tras || (corte && !f), cab = S.caixa || corte, cabos = S.cabos || corte;
    if (ent) { if (doFundo(ent)) tras = true; else caixa = true; } if (NO_QGBT.has(q)) { if (ATRAS.has(q)) tras = true; else caixa = true; } if (NO_MT.has(q)) { if (q === 'cabos-mt') cabos = true; cab = true; }
    if (NA_PORTA.has(f)) caixa = false; return { caixa, tras, mt: cab, cabos, expl, cortado: corte || NO_TRAFO.has(q) && S.vista !== 'raiox' };
  }

  // ---------- rótulos ----------
  const rot = new Rotulos(container, { aoClicar: (id, t) => aoClicar(id, t), aoPassar: (id, t) => { S.passa = id; S.passaN = null; acordar(); aoPassar(id, t); } });
  const rotuloVisivel = (id) => { const e = ef(), rx = S.vista === 'raiox'; if (id === S.sel) return true; if (S.foco && !(S.foco === id || (FAMILIA[S.foco] || []).includes(id))) return false; if ((id === 'termometros' || id === 'caixa-trafo') && !S.foco && camera.position.z > 0) return false; if (id === 'radiadores' || id === 'nivel' || id === 'manometro') return !e.cortado; if (NO_TRAFO.has(id)) return e.cortado || rx || (e.expl && id !== 'oleo'); if (ATRAS.has(id)) return e.tras || rx; if (NO_QGBT.has(id)) return e.caixa || rx; if (NO_MT.has(id)) return id === 'cabos-mt' ? e.cabos : e.mt || rx; if (NA_PORTA.has(id)) return !e.caixa && !rx; if (S.vista !== 'externa' && !e.expl && ['cobertura', 'bacia', 'aterramento', 'alivio', 'rele-pressao', 'comutador', 'caixa-trafo', 'comunicacao', 'base'].includes(id)) return false; return true; };
  const ancora = (id, v) => { const [b, ...p] = ANCORAS[id]; return R.mundo(b, p, v); };
  rot.definir('tp', Object.keys(NUMEROS).map((id) => ({ id, n: NUMEROS[id], nome: NOMES[id], tipo: 'peca', pos: (v) => ancora(id, v), visivel: () => rotuloVisivel(id) })));

  // ---------- câmera ----------
  let viagem = null, ptsQuadro = null, reserva = false; const util = () => ({ w: Math.max(80, W - S.m.left - S.m.right), h: Math.max(80, H - S.m.top - S.m.bottom) }), estreito = () => { const u = util(); return u.w / u.h < 1.2; };
  function projetar() { camera.aspect = W / H; camera.setViewOffset(W, H, -(S.m.left - S.m.right) / 2, -(S.m.top - S.m.bottom) / 2, W, H); camera.updateProjectionMatrix(); pxMundo.value = 2 * Math.tan(rad(camera.fov / 2)) / H; }
  /** menor distância em que todos os pontos cabem na área útil */
  function enquadrar(pts, dir, folga = 1.06) {
    const { w: w0, h } = util(), w = reserva && w0 > 620 ? w0 - 260 : w0, d = dir.clone().normalize(), f = d.clone().negate(), r = f.clone().cross(v3(0, 1, 0)).normalize(), u = r.clone().cross(f), t = Math.tan(rad(camera.fov / 2)), ty = t * (h / H) / folga, tx = t * (w / H) / folga;
    const e = (ax, q) => { let a = -1e9, b = -1e9; for (const p of pts) { const x = p.dot(ax), z = p.dot(d) * q; a = Math.max(a, x + z); b = Math.max(b, z - x); } return [(a + b) / 2 / q, (a - b) / 2]; };
    const [Dx, cx] = e(r, tx), [Dy, cy] = e(u, ty), D = Math.max(Dx, Dy), c = new THREE.Box3().setFromPoints(pts).getCenter(v3(0, 0, 0)), pos = r.multiplyScalar(cx).add(u.multiplyScalar(cy)).addScaledVector(d, D); return { alvo: pos.clone().addScaledVector(d, -Math.max(0.12, D - c.dot(d))), pos };
  }
  /** nunca passa para baixo do piso: levanta a direção até caber */
  function seguro(pts, dir, folga) { const d = dir.clone().normalize(); let q = enquadrar(pts, d, folga); for (let i = 0; i < 24 && q.pos.y < PISO; i++) { const hz = Math.hypot(d.x, d.z) || 1e-3, a = Math.atan2(d.y, hz) + 0.05; d.set(d.x / hz * Math.cos(a), Math.sin(a), d.z / hz * Math.cos(a)); q = enquadrar(pts, d, folga); } return q; }
  const dentro = (p) => VOLUMES.find((v) => p.x > v[0] && p.x < v[3] && p.y > v[1] && p.y < v[4] && p.z > v[2] && p.z < v[5]), TV = v3(0, 0, 0);
  const polarMax = (alvo, d) => Math.min(2.6, Math.acos(lim((PISO - alvo.y) / Math.max(d, 1e-3), -1, 1)));
  function voar(q, animar = true, dur = 1.1) {
    if (q.pos.y < PISO) q.pos.y = PISO; if (!animar || calmo()) { viagem = null; ctl.target.copy(q.alvo); camera.position.copy(q.pos); ctl.maxPolarAngle = 3; ctl.update(); acordar(); return; }
    if (viagem && viagem.a1.distanceTo(q.alvo) < 1e-3 && viagem.p1.distanceTo(q.pos) < 1e-3) return; if (!viagem && ctl.target.distanceTo(q.alvo) < 1e-3 && camera.position.distanceTo(q.pos) < 1e-3) return;
    const e0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(ctl.target)), e1 = new THREE.Spherical().setFromVector3(q.pos.clone().sub(q.alvo)); let dt = e1.theta - e0.theta; dt = ((dt + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; e1.theta = e0.theta + dt; viagem = { t: 0, dur, a0: ctl.target.clone(), a1: q.alvo.clone(), p1: q.pos.clone(), e0, e1 }; acordar();
  }
  const cantos = (a, b) => { const l = []; for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) l.push(v3(x, y, z)); return l; };
  const deFoco = (f, aberta = false) => { const q = aberta && f.aberta ? { ...f, ...f.aberta } : f, g = bl(q.b), antes = g.rotation.y, porta = PORTAS.has(q.b); if (porta) { g.rotation.y = 0; g.updateMatrixWorld(true); } const P = cantos(q.a, q.z).map((p) => R.mundo(q.b, p.toArray())); if (porta) { g.rotation.y = antes; g.updateMatrixWorld(true); } return { P, d: v3(...(q.dm || q.d)), k: q.k }; };
  function quadroGeral() {
    const e = ef(), nar = estreito(), x = S.explosao; if (e.expl) return { P: cantos([-5.1 - 1.3 * x, 0, -1.3 - 0.9 * x], [5 + 0.9 * x, 3.5 + 2.4 * x, 1.3 + 0.9 * x]), d: v3(...(nar ? DIR.estreita : DIR.explosao)), k: 1.02 };
    if (S.fluxo) { const c = CAMADAS.filter((n) => S.camadas[n]), so = c.length === 1 ? c[0] : null, d = v3(...(nar ? DIR.estreita : DIR.fluxo)); if (so === 'entradas') return { P: cantos([-4.5, 0, -0.9], [-0.3, 3.0, 2.3]), d, k: 1.05 }; if (so === 'bt') return { P: cantos([-4.5, 0.6, -0.7], [2.3, 3.3, 0.7]), d, k: 1.05 }; if (so === 'mt') return { P: cantos([0.4, 0, -0.9], [6.0, 3.4, 0.9]), d: v3(0.75, 0.28, 1), k: 1.05 }; if (so === 'aux') return { P: cantos([-4.4, 0.6, -0.2], [0.1, 2.6, 1.1]), d, k: 1.05 }; return { P: cantos([-4.7, 0, -1.1], [5.9, 3.5, nar ? 1.2 : 2.2]), d, k: 1.0 }; }
    return { P: [...cantos([-4.85, 0.1, -1.25], [5.0, 3.0, 1.3]), v3(TR.x, 3.3, 0)], d: v3(...(nar ? DIR.estreita : DIR[S.vista])), k: 1.03 };
  }
  function destino() {
    let q; const e = ef(), en = entrada(S.entrada || S.queimada); if (en && (!S.foco || S.foco === 'fusiveis')) q = { P: cantos([en.x - 0.30, en.y - 0.36, en.z], [en.x + 0.30, en.y + 0.36, en.z + en.s * 0.03]), d: v3(0.10 * en.s, 0.06, en.s), k: 1.10 };
    else if (S.foco) q = deFoco(FOCO[S.foco], S.foco === 'qgbt' || S.foco === 'disj-bt' ? e.caixa : S.foco === 'qgmt' && e.mt); else q = quadroGeral();
    reserva = S.rotulos && !S.foco && !en; livre = false; ptsQuadro = q.P; return seguro(q.P, dirPend || q.d, q.k);
  }
  /** junta vários pedidos do mesmo instante num só voo */
  const pedir = (dir = null, animar = true) => { livre = false; pend = 1; dirPend = dir; pendAnim = animar; acordar(); };
  function atende() { if (!pend || W < 2) return; pend = 0; voar(destino(), pendAnim && pronto); dirPend = null; }
  const dirAtual = () => (viagem ? v3(0, 0, 0).setFromSpherical(viagem.e1) : camera.position.clone().sub(ctl.target));
  ctl.addEventListener('start', () => { viagem = null; pend = 0; gesto = true; livre = true; acordar(); }); ctl.addEventListener('end', () => { gesto = false; acordar(60); }); ctl.addEventListener('change', () => acordar(3));
  const meiaDe = (d) => { const x = Math.min(9, Math.max(0.7, d * 0.62)); return Math.pow(1.4, Math.ceil(Math.log(x) / Math.log(1.4))); }, cs = v3(0, 0, 0);
  function encaixaSombra(c, meia) { const p = meia / 6; cs.set(Math.round(c.x / p) * p, Math.max(0, Math.round(c.y / p) * p), Math.round(c.z / p) * p); if (meia > 5) { meia = 8.5; cs.set(0, 1, 0); } if (sala.sombra(cs, meia)) sombra = true; }

  // ---------- aparência ----------
  const RX = { chapa: [0.16, 0.85], chapaT: [0.20, 0.8], chapaR: [0.22, 0.8], tanqueF: [0.16, 0.8], tampa: [0.30, 0.7], face: [0.30, 0.6], cubas: [0.12, 0.6], placa: [0.30, 0.5], tampaMT: [0.16, 0.8] }, chega = (x, y, k, tol = 0.002) => { const d = y - x; return Math.abs(d) < tol ? y : x + d * k; }, FIXO = new Set(['chao']), LETRA = /^(luz|led|lamp|visor|mostrador|etiqueta|placa$|plaqueta|numero|rosto|frenteP)/;
  const parente = (sel, id) => sel === id || (FAMILIA[sel] || []).includes(id) || (FAMILIA[id] || []).includes(sel); let vestAnt = '';
  function vestir(k, e) {
    let mexeu = false; const s = S.sel, rx = S.vista === 'raiox' ? 1 : 0, cort = A.corte > 0.5, semTampa = A.cabos > 0.5, chave = `${s}|${S.passa}|${S.alerta}|${rx}|${cort}|${semTampa}`; if (chave === vestAnt && !vestir.viva) return false; vestAnt = chave; void e;
    for (const p of R.pecas.values()) {
      const id = p.id, fixo = FIXO.has(id), t = { a: !s || fixo || parente(s, id) ? 0 : 0.32, h: s === id ? 1 : S.passa === id && !s && !fixo ? 0.5 : 0, al: S.alerta === id ? 1 : 0, r: rx }, q = p.v || (p.v = { a: 0, h: 0, al: 0, r: 0 }); for (const n in t) { const x = chega(q[n], t[n], k); if (x !== q[n]) { q[n] = x; mexeu = true; } }
      for (const m of p.mats.values()) {
        const u = m.userData, z = u.zona, X = RX[z], op = u.op0 * (X ? 1 - q.r * (1 - X[0]) : 1), tr_ = u.transp || op < 0.985; m.opacity = op; if (m.transparent !== tr_) { m.transparent = tr_; m.needsUpdate = true; } m.depthWrite = !tr_ || (u.op0 > 0.99 && op > 0.6);
        m.visible = z === 'tanqueF' ? !cort : z === 'tampaMT' ? !semTampa : z === 'barraG' ? rx > 0 : true;
        u.u.uRaio.value = X ? q.r * X[1] : 0; u.u.uApaga.value = q.a; u.u.uAlerta.value = q.al; u.u.uRealce.value = q.h * (MODULO.has(id) ? 0.12 : LETRA.test(m.name) ? 0.14 : 0.85); u.u.uDef.value = 0;
      }
      for (const o of p.malhas) { const m = o.material, c = o.userData.sb && m.visible && m.opacity > 0.5; if (o.castShadow !== c) { o.castShadow = c; sombra = true; } }
    }
    for (const o of R.pecas.get('qgmt').malhas) if (/^plaqTampa/.test(o.material.name)) o.visible = !semTampa && !rx;
    vestir.viva = mexeu; return true;
  }

  // ---------- laço ----------
  let ant = performance.now(), fps = 60, janela = 0, quadros = 0, raf = 0, mecAnt = '', luzAnt = ''; const FQ = v3(0, 0, 0), alavs = Object.entries(mt.alavs);
  const mtLigado = () => S.mt.mv2.disj === 'fechado' && S.mt.mv2.sec === 'linha' && S.mt.central.chave === 'linha';
  function passoQ(agora) {
    raf = requestAnimationFrame(passoQ); const real = (agora - ant) / 1000; ant = agora; if (!vivo || document.hidden || !container.clientWidth) return;
    const dt = Math.min(0.06, real), inst = calmo(), k = inst ? 1 : 1 - Math.exp(-dt * 5.5), kr = inst ? 1 : 1 - Math.exp(-dt * 11); let anda = false; atende(); const e = ef(), md = S.medidas;
    const V = { caixa: e.caixa ? 1 : 0, tras: e.tras ? 1 : 0, mt: e.mt ? 1 : 0, cabos: e.cabos ? 1 : 0, explosao: e.expl ? S.explosao : 0, corte: e.cortado ? 1 : 0, gas: S.gas, nivel: md.nivel, mano: md.mano, oleo: md.oleo, enrol: md.enrol, termo: S.termo ? 1 : 0, quente: S.termo && S.quente ? 1 : 0 };
    for (const n in V) { const graus = n === 'oleo' || n === 'enrol', x = n === 'corte' || n === 'cabos' ? V[n] : chega(A[n], V[n], k, graus ? 0.1 : 0.002); if (x !== A[n]) { A[n] = x; anda = true; } }
    const mec = `${A.caixa}|${A.tras}|${A.mt}|${A.explosao}|${A.cabos}|${A.corte}|${S.vista}`; if (mec !== mecAnt) {
      mecAnt = mec; for (const n of FRENTE) bl(n).rotation.y = rad(n.startsWith('pQ') ? 86 : n.endsWith('a') ? 86 : 100) * qg.portas[n] * A.caixa; for (const n of FUNDO) bl(n).rotation.y = rad(98) * qg.portas[n] * A.tras; bl('mE').rotation.y = -rad(112) * A.mt; bl('mD').rotation.y = rad(112) * A.mt;
      const x = A.explosao; bl('qg').position.x = -1.1 * x; bl('com').position.x = -0.35 * x; bl('cob').position.y = 0.75 * x; bl('mt').position.x = MT.x + 0.9 * x; bl('radF').position.z = 0.9 * x; bl('radT').position.z = -0.9 * x; bl('ativa').position.y = 2.15 * x; bl('tampaTr').position.y = 2.35 * x; for (const n of [...FRENTE, 'mE', 'mD']) bl(n).visible = S.vista !== 'corte'; bl('canto').visible = A.corte < 0.5; bl('radF').visible = bl('canto2').visible = A.corte < 0.5; R.raiz.updateMatrixWorld(true); sombra = true; anda = true; }
    const rx = S.vista === 'raiox'; bl('dentroBT').visible = A.caixa > 0.01 || A.tras > 0.01 || rx; bl('dentroMT').visible = A.mt > 0.01 || A.cabos > 0.5 || rx; bl('ativa').visible = A.corte > 0.5 || A.explosao > 0.01 || rx; bl('oleoB').visible = (A.corte > 0.5 && S.foco !== 'nucleo' && S.foco !== 'enrolamentos' && S.sel !== 'nucleo' && S.sel !== 'enrolamentos') || (rx && !S.foco);
    tr.medir(A); mt.gas(A.gas); if (qg.marca(S.entrada, S.queimada)) anda = true; if (mt.aplicar(S.mt, S.tensao, S.rele)) anda = true;
    const al = mt.alvoAlav(S.mt); for (const [n, o] of alavs) { const x = chega(o.rotation.z, al[n] ?? 0, kr, 0.004); if (x !== o.rotation.z) { o.rotation.z = x; anda = true; } }
    const lz = `${JSON.stringify([S.disj, S.leds])}|${A.caixa.toFixed(2)}|${A.mt.toFixed(2)}`; if (lz !== luzAnt) { luzAnt = lz; const s = R.sinais; for (const q of ['Q1', 'Q2']) { s[`${q}aberto`].emissiveIntensity = S.disj[q] === 'aberto' ? 1.5 : 0; s[`${q}fechado`].emissiveIntensity = S.disj[q] === 'fechado' ? 1.5 : 0; } for (const n in s) if (/^(clp|nobreak|rede)$/.test(n)) s[n].emissiveIntensity = 1.5; for (const n of [1, 2]) s[`lamp${n}`].emissiveIntensity = 1.3 * A.caixa; qg.lamp.forEach((l) => { l.intensity = 0.9 * A.caixa; }); mt.lamp.intensity = 0.7 * A.mt; for (const n in mt.leds) { const [p, l] = n.split('.'); mt.leds[n].emissiveIntensity = (S.leds[p] || []).includes(l) ? 1.8 : 0; } anda = true; }
    comum.uTermo.value = A.termo; comumT.uCalor.value = S.termo ? 0.7 : 0.6; if (S.quente) { ancora(S.quente, FQ); comum.uQuente.value.set(FQ.x, FQ.y, FQ.z, A.quente); } else comum.uQuente.value.w = A.quente;
    if (S.termo && !inst) { comum.uTempo.value += dt * 0.7; anda = true; } if (S.alerta) { comumT.uPulso.value = inst ? 0.75 : 0.5 + 0.5 * Math.sin(agora * 0.0055); if (!inst) anda = true; }
    if (vestir(k, e)) anda = true;
    const fq = (g) => S.disj[g === 1 ? 'Q1' : 'Q2'] === 'fechado', P = S.potencia, lig = mtLigado(), peso = (it) => { const c = it.camada, g = it.grupo; if (!S.fluxo || !S.camadas[c] || e.expl) return 0; if (c === 'entradas' || c === 'bt') return P > 0.01 && fq(g) && lig ? 0.95 : 0; if (c === 'aux') return lig && (fq(1) || fq(2)) ? 0.95 : 0; if (g === 'mv1') return S.mt.mv1.disj === 'fechado' && S.mt.mv1.sec === 'linha' && lig && P > 0.01 ? 0.55 : 0; return lig && P > 0.01 && (fq(1) || fq(2)) ? 0.95 : 0; };
    if (fl.atualizar(dt, { peso, vel: (it) => (it.camada === 'aux' ? 0.7 : 0.35 + 1.1 * P), calmo: inst, letras: S.fluxo && !S.rotulos && !S.foco && !S.entrada })) anda = true;
    if (viagem) { viagem.t = Math.min(1, viagem.t + dt / viagem.dur); const q = suave(viagem.t), { e0, e1, a0, a1 } = viagem; ctl.target.lerpVectors(a0, a1, q); camera.position.setFromSpherical(new THREE.Spherical(e0.radius * Math.pow(e1.radius / e0.radius, q), e0.phi + (e1.phi - e0.phi) * q, e0.theta + (e1.theta - e0.theta) * q)).add(ctl.target); camera.position.y = Math.max(PISO, camera.position.y); camera.lookAt(ctl.target); if (viagem.t >= 1) viagem = null; anda = true; }
    ctl.autoRotate = S.rotacao && !viagem && !inst && !gesto; ctl.autoRotateSpeed = 0.9; if (ctl.autoRotate) anda = true;
    if (!viagem) { ctl.maxPolarAngle = polarMax(ctl.target, camera.position.distanceTo(ctl.target)); ctl.update(dt); if (livre || ctl.autoRotate) for (let i = 0; i < 60 && dentro(camera.position); i++) { camera.position.addScaledVector(TV.copy(camera.position).sub(ctl.target).normalize(), 0.03); anda = true; } }
    if (anda) acordar(2); if (sujo <= 0) return; sujo--; desenhar();
    if (real < 0.5) { janela += real; quadros++; } if (janela > 1.2) { fps = quadros / janela; janela = 0; quadros = 0; if (!prTravado && fps < 26 && pr > 0.85) { pr = Math.max(0.85, pr * 0.8); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); acordar(); } }
  }
  const pv = v3(0, 0, 0);
  function silhueta() { let a = 1e9, b = -1e9; for (const p of ptsQuadro || []) { pv.copy(p).project(camera); if (pv.z > 1) continue; const x = (pv.x * 0.5 + 0.5) * W; a = Math.min(a, x); b = Math.max(b, x); } if (a > b) { a = S.m.left; b = W - S.m.right; } const e = Math.max(S.m.left, a), d = Math.min(W - S.m.right, b); return { esq: a, dir: b, eixo: e < d ? (e + d) / 2 : (S.m.left + W - S.m.right) / 2 }; }
  function desenhar() {
    const d = camera.position.distanceTo(ctl.target), n = Math.min(0.10, Math.max(0.01, d * 0.03)); if (Math.abs(camera.near - n) > n * 0.2) { camera.near = n; camera.updateProjectionMatrix(); }
    if (!viagem && !gesto) encaixaSombra(ctl.target, meiaDe(d)); if (sombra) { renderer.shadowMap.needsUpdate = true; sombra = false; }
    renderer.render(sala.cena, camera); triangulos = renderer.info.render.triangles; chamadas = renderer.info.render.calls; camera.updateMatrixWorld(); rot.atualizar({ ligado: S.rotulos , chave: 'tp', camera, W, H, m: S.m, sel: S.sel, borda: silhueta(), descruzar: true });
  }

  // ---------- toque e clique ----------
  const raio = new THREE.Raycaster(), pt = new THREE.Vector2(), visivel = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }; let ini = null, ultPassa = 0;
  const daEntrada = (p) => { let n = null, b = 1e9; for (const e of ENTRADAS) { const q = entrada(e.tag), d = Math.abs(q.x + bl('qg').position.x - p.x) + (q.s * p.z > 0 ? 0 : 1); if (d < b) { b = d; n = e.tag; } } return n; };
  const qual = (h) => { const id = h.object.userData.id; return NOMES[id] ? { id, n: id === 'fusiveis' ? daEntrada(h.point) : null } : null; };
  function acha(ev) { const r = el.getBoundingClientRect(); pt.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); raio.setFromCamera(pt, camera); const l = []; for (const p of R.pecas.values()) for (const m of p.malhas) if (m.material.visible && m.material.opacity > 0.3 && visivel(m)) l.push(m); const hs = raio.intersectObjects(l, false); if (!hs.length) return null; if (S.vista === 'raiox') { const i = hs.find((h) => INTERNAS.has(h.object.userData.id)); if (i) return qual(i); } return qual(hs[0]); }
  const baixo = (e) => { ini = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; }, cima = (e) => { if (!ini || ini.id !== e.pointerId) return; const d = Math.hypot(e.clientX - ini.x, e.clientY - ini.y), t = performance.now() - ini.t; ini = null; if (d < 8 && t < 600) { const a = acha(e); if (a && a.n) aoClicar(a.id, 'peca', a.n); else aoClicar(a ? a.id : null, 'peca'); } };
  const move = (e) => { if (e.pointerType === 'touch' || e.buttons || performance.now() - ultPassa < 60) return; ultPassa = performance.now(); const a = acha(e), id = a ? a.id : null, n = a && id === 'fusiveis' ? a.n : null; if (id !== S.passa || n !== S.passaN) { const novo = id !== S.passa; S.passa = id; S.passaN = n; el.style.cursor = id ? 'pointer' : 'grab'; acordar(); if (novo) aoPassar(id, 'peca'); } }, sai = () => { if (S.passa) { S.passa = null; S.passaN = null; acordar(); aoPassar(null, 'peca'); } };
  el.addEventListener('pointerdown', baixo); el.addEventListener('pointerup', cima); el.addEventListener('pointermove', move); el.addEventListener('pointerleave', sai); el.addEventListener('pointercancel', () => { ini = null; });
  const visib = () => { ant = performance.now(); acordar(); }; document.addEventListener('visibilitychange', visib); const perdeu = (e) => e.preventDefault(), voltou = () => { sombra = true; acordar(60); }; el.addEventListener('webglcontextlost', perdeu); el.addEventListener('webglcontextrestored', voltou);
  function redimensionar() { const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return; const primeiro = W === 1, a0 = W / H; if (w === W && h === H) { acordar(); return; } W = w; H = h; renderer.setSize(W, H, false); projetar(); if (primeiro) { pend = 0; voar(destino(), false); } else if (Math.abs(a0 - W / H) > 0.02) reenquadrar(false); acordar(); desenhar(); }
  const reenquadrar = (animar = true) => { const l = livre; if (l) dirPend = dirAtual(); pend = 0; voar(destino(), animar, 0.5); dirPend = null; livre = l; }, ro = new ResizeObserver(redimensionar);
  const muda = (n, v) => { if (S[n] === v) return false; S[n] = v; acordar(); return true; }, obj = (n, v) => { if (mesmo(S[n], v)) return false; S[n] = v; acordar(); return true; }, sem = () => !S.foco && !S.entrada, peca = (id) => (id && NOMES[id] ? id : null), tag = (t) => (t && entrada(String(t)) ? String(t) : null);

  const api = {
    irPara(modo, { entao = null } = {}) { if (!['peca', 'funcionamento'].includes(modo)) return; if (modo !== S.modo) { S.modo = modo; Object.assign(S, { sel: null, foco: null, passa: null, passaN: null, explosao: 0, entrada: null, fluxo: modo === 'funcionamento' }); sombra = true; pedir(); } if (entao) entao(); },
    definirVista(v) { if (['externa', 'corte', 'raiox'].includes(v) && muda('vista', v)) { sombra = true; pedir(); } },
    definirExplosao(x) { if (muda('explosao', lim(x, 0, 1)) && sem()) pedir(); },
    selecionar(id) { if (muda('sel', peca(id))) sombra = true; },
    focar(id) { const n = id && FOCO[id] ? id : null, mudou = n !== S.foco; S.foco = n; if (mudou || livre) pedir(); },
    definirCaixaAberta(b) { if (muda('caixa', !!b) && ['qgbt', 'qgmt', 'disj-bt'].includes(S.foco)) pedir(); }, definirTras(b) { muda('tras', !!b); }, definirCabos(b) { muda('cabos', !!b); },
    /** entrada em destaque ('1Q1' a '2Q20') e entrada com fusível queimado */
    definirEntrada(t) { if (muda('entrada', tag(t))) pedir(); }, definirQueimada(t) { if (muda('queimada', tag(t)) && !S.entrada) pedir(); },
    definirDisjuntores(d) { obj('disj', { ...PAD.disj, ...(d || {}) }); }, definirMt(m) { const b = m || {}; obj('mt', { mv1: { ...PAD.mt.mv1, ...b.mv1 }, central: { ...PAD.mt.central, ...b.central }, mv2: { ...PAD.mt.mv2, ...b.mv2 } }); }, definirTensao(t) { obj('tensao', { ...PAD.tensao, ...(t || {}) }); },
    definirRele(r) { obj('rele', { ...PAD.rele, ...(r || {}) }); }, definirLeds(l) { obj('leds', { ...PAD.leds, ...(l || {}) }); }, definirGas(v) { muda('gas', lim(v ?? 0.72, 0, 1)); }, definirMedidas(m) { obj('medidas', { ...PAD.medidas, ...(m || {}) }); }, definirPotencia(v) { muda('potencia', lim(v ?? 0.7, 0, 1)); },
    /** giro (rad) e zoom (fator) para teclado e botões */
    mover(dx = 0, dy = 0, zoom = 1) { const e = new THREE.Spherical().setFromVector3(dirAtual()), a = viagem ? viagem.a1.clone() : ctl.target.clone(); e.theta += dx; e.radius = lim(e.radius * zoom, ctl.minDistance, ctl.maxDistance); e.phi = lim(e.phi + dy, 0.1, polarMax(a, e.radius)); pend = 0; livre = true; voar({ alvo: a, pos: a.clone().add(v3(0, 0, 0).setFromSpherical(e)) }, true, 0.28); },
    definirRotulos(b) { if (muda('rotulos', !!b) && sem() && !livre) pedir(); }, definirRotacao(b) { muda('rotacao', !!b); }, definirTermovisor(b) { muda('termo', !!b); }, definirPontoQuente(id) { muda('quente', peca(id)); if (!S.quente) A.quente = 0; },
definirAlerta(id) { muda('alerta', peca(id)); },
    definirFluxo(b) { if (muda('fluxo', !!b) && sem()) pedir(); }, definirCamadaFluxo(c = {}) { let m = false; for (const n of CAMADAS) if (c && n in c && S.camadas[n] !== !!c[n]) { S.camadas[n] = !!c[n]; m = true; } if (m) { acordar(); if (S.fluxo && sem()) pedir(); } },
    reiniciarCamera(animar = true) { Object.assign(S, { foco: null }); pedir(null, animar); },
    definirMargens(m = {}) { const antes = JSON.stringify(S.m); for (const n of ['top', 'right', 'bottom', 'left']) if (n in m) S.m[n] = Math.max(0, +m[n] || 0); if (antes === JSON.stringify(S.m)) return; projetar(); if (livre) reenquadrar(pronto); else pedir(dirPend, pronto); acordar(); },
    redimensionar,
    estado: () => ({ modo: S.modo, vista: S.vista, sel: S.sel, selecionado: S.sel, foco: S.foco, explosao: S.explosao, caixa: S.caixa, tras: S.tras, cabos: S.cabos, entrada: S.entrada, queimada: S.queimada, disj: { ...S.disj }, mt: structuredClone(S.mt), tensao: { ...S.tensao }, rele: structuredClone(S.rele), leds: structuredClone(S.leds), gas: S.gas, medidas: { ...S.medidas }, potencia: S.potencia, fluxo: S.fluxo, camadas: { ...S.camadas }, alerta: S.alerta, termo: S.termo, termovisor: S.termo, quente: S.quente, pontoQuente: S.quente, rotulos: S.rotulos, rotacao: S.rotacao, camera: { pos: camera.position.toArray(), alvo: ctl.target.toArray() }, parado: sujo <= 0 && !viagem && !pend, triangulos, chamadas, fps: Math.round(fps) }),
    destruir() { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', visib); ctl.dispose(); rot.destruir(); sala.cena.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [].concat(o.material || [])) { for (const n in m) if (m[n] && m[n].isTexture) m[n].dispose(); m.dispose(); } }); if (sala.cena.environment) sala.cena.environment.dispose(); comum.uTermo.value = 0; comum.uQuente.value.w = 0; renderer.dispose(); el.remove(); },
  };
  api.margens = api.definirMargens; if (opcoes.teste) api._t = { R, sala, camera, ctl, renderer, dentro };
  ro.observe(container); redimensionar(); raf = requestAnimationFrame(passoQ); requestAnimationFrame(() => requestAnimationFrame(() => { pronto = true; aoPronto(); }));
  return api;
}
