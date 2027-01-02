// Cena 3D do serviço auxiliar CC 125 V: banco de 60 elementos, painel PSA-CC e retificador. Mesma API comum das outras cenas, mais portas, multímetro, disjuntores, lâmpadas e fuga à terra.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { comum } from '../materiais.js';
import { pxMundo } from '../fluxo.js';
import { Rotulos } from '../rotulos.js';
import { comumT } from './materiais.js';
import { B, PN, RT, EX, SL, v3, rad, lim, passo, xCol, yFil, elemento, polo } from './base.js';
import { criarModelo, NUMEROS, NOMES, INTERNAS, NA_PORTA, NO_PAINEL, NO_RETIFICADOR, FAMILIA, ANCORAS, ANCORAS_FOCO, FOCO, FOCO_DEFEITO } from './modelo.js';
import { FOTO, TM } from './painel.js';
import { criarFluxos, criarPonto, criarDefeitos, CAMADAS, DEFEITOS } from './efeitos.js';

export { NUMEROS, NOMES, INTERNAS };
const PISO = 0.10, ELEMENTAR = new Set(['elemento', 'valvula', 'polos', 'interligacao', 'placas-chumbo']), SO_FORA = new Set(['elemento', 'valvula', 'polos', 'interligacao', 'estante', 'pes', 'saida-pos', 'saida-neg', 'placa-banco', 'ar', 'exaustor', 'supervisao']), MEIO = (B.x0 + B.x1) / 2, suave = (t) => t * t * (3 - 2 * t);
const DIR = { externa: [0.24, 0.13, 1], corte: [-0.04, 0.16, 1], raiox: [0.20, 0.22, 1], explosao: [0.20, 0.24, 1], estreita: [0.86, 0.36, 1], fluxo: [0.12, 0.14, 1] };
// volumes em que a câmera não entra
const VOLUMES = [[B.x0, 0, -0.45, B.x1, 1.76, 0.04], [PN.x - PN.w / 2, 0, PN.z - PN.d, PN.x + PN.w / 2, PN.y1 + 0.02, PN.z + 0.06], [RT.x - RT.w / 2, 0, RT.z - RT.d, RT.x + RT.w / 2, RT.y1 + 0.02, RT.z + 0.06]];
const mesmo = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function criarCenaVcc(container, { aoClicar = () => {}, aoPassar = () => {}, aoPronto = () => {} } = {}, opcoes = {}) {
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }), prMax = Math.min(opcoes.pixelRatio || window.devicePixelRatio || 1, 2), prTravado = !!opcoes.pixelRatio; let pr = prMax;
  renderer.setPixelRatio(pr); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const el = renderer.domElement; el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Modelo 3D do serviço auxiliar em corrente contínua: banco de 60 baterias, painel PSA-CC e retificador'); container.appendChild(el);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 150), ctl = new OrbitControls(camera, el); ctl.enableDamping = true; ctl.dampingFactor = 0.09; ctl.rotateSpeed = 0.7; ctl.minDistance = 0.16; ctl.maxDistance = 24; ctl.minPolarAngle = 0.08;
  const rmq = window.matchMedia('(prefers-reduced-motion: reduce)'), calmo = () => rmq.matches;

  // ---------- conteúdo ----------
  const { R, banco, ex, painel, ret, sala, mm } = criarModelo(renderer); sala.cena.add(R.raiz); R.raiz.updateMatrixWorld(true);
  const fl = criarFluxos(R), ponto = criarPonto(R), def = criarDefeitos(R, banco, banco.tf), bl = (n) => R.blocos.get(n).g;

  // ---------- estado ----------
  const S = { modo: 'peca', vista: 'externa', sel: null, foco: null, explosao: 0, caixa: false, interior: false, retificador: false, elemento: null, pontas: null, visor: null, disj: {}, lampadas: { pos: 0.45, neg: 0.45 }, tensao: 136, corrente: 15, ligado: true, alarme: false, ca: true, fluxo: false, camadas: Object.fromEntries(CAMADAS.map((c) => [c, true])), sentido: 'flutua', ponto: null, torque: null, defeito: null, alerta: null, termo: false, quente: null, rotulos: false, rotacao: false, passa: null, passaN: null, m: { top: 0, right: 0, bottom: 0, left: 0 } };
  const A = { caixa: 0, interior: 0, ret: 0, explosao: 0, corte: 0, torque: 0, lp: 0.45, ln: 0.45, tensao: 136, corrente: 15, termo: 0, quente: 0, defeito: 0 };
  let tipo = 'macho', defVis = null, livre = false, pend = 0, dirPend = null, pendAnim = true, sombra = true, sujo = 30, W = 1, H = 1, vivo = true, triangulos = 0, chamadas = 0, pronto = false, gesto = false;
  const acordar = (n = 4) => { sujo = Math.max(sujo, n); };
  /** o que precisa estar aberto ou à vista para a tela pedida fazer sentido */
  function ef() {
    const f = S.foco, q = f || (S.vista === 'raiox' ? null : S.sel), corte = S.vista === 'corte', tm = !!S.pontas && [S.pontas.v, S.pontas.p].some((a) => a && a.startsWith('tm1')), can = S.defeito === 'canaleta';
    let caixa = S.caixa || S.interior || corte || tm || can, interior = S.interior || corte || tm || can, r = S.retificador || corte;
    if (NO_PAINEL.has(q)) caixa = interior = true; if (q === 'disjuntores' || q === 'iluminacao') caixa = true; if (NO_RETIFICADOR.has(q)) r = true;
    if (NA_PORTA.has(f)) caixa = interior = false; if (f === 'disjuntores' && !S.interior) interior = false; if (f === 'supervisao') r = false;
    const elementar = !f || ELEMENTAR.has(f), expl = S.explosao > 0.02 && elementar && !S.torque, exVis = !!S.torque || expl || q === 'placas-chumbo' || ((corte || S.vista === 'raiox') && (!f || f === 'elemento') && !S.pontas && !S.elemento);
    return { caixa, interior, ret: r, expl, exVis, cortado: !S.torque && (corte || (q === 'placas-chumbo' && S.vista !== 'raiox')) };
  }

  // ---------- rótulos ----------
  const rot = new Rotulos(container, { aoClicar: (id, t) => aoClicar(id, t), aoPassar: (id, t) => { S.passa = id; S.passaN = null; acordar(); aoPassar(id, t); } });
  const rotuloVisivel = (id) => { const e = ef(), rx = S.vista === 'raiox'; if (S.torque || (e.expl && !ELEMENTAR.has(id))) return false; if (id === 'placas-chumbo') return e.exVis; if (id === S.sel) return true; if (S.vista !== 'externa' && !e.expl && (NA_PORTA.has(id) || SO_FORA.has(id))) return false; if (NO_PAINEL.has(id)) return e.interior || rx; if (id === 'iluminacao' || id === 'disjuntores') return e.caixa || rx; if (NO_RETIFICADOR.has(id)) return e.ret || rx; if (NA_PORTA.has(id)) return !e.caixa; if (id === 'supervisao') return !e.ret; return !e.expl; };
  const ancora = (id, v) => { const [b, ...p] = (S.foco && (ELEMENTAR.has(S.foco) || (S.foco === id && !S.interior)) && ANCORAS_FOCO[id]) || ANCORAS[id]; return R.mundo(b, p, v); };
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
  const deFoco = (f, aberta = false) => { const q = aberta && f.aberta ? { ...f, ...f.aberta } : f, g = bl(q.b), antes = g.rotation.y, porta = q.b === 'porta' || q.b === 'portaR'; if (porta) { g.rotation.y = 0; g.updateMatrixWorld(true); } const P = cantos(q.a, q.z).map((p) => R.mundo(q.b, p.toArray())); if (porta) { g.rotation.y = antes; g.updateMatrixWorld(true); } return { P, d: v3(...(q.dm || q.d)), k: q.k }; };
  const altoEx = (f) => { const g = ex.raiz, y = g.position.y; g.position.y = EX.y + 0.30 * passo(0, 1, ef().expl ? S.explosao : 0); g.updateMatrixWorld(true); const r = f(); g.position.y = y; g.updateMatrixWorld(true); return r; };
  function quadroGeral() {
    const e = ef(), nar = estreito(); if (e.expl) return altoEx(() => ({ P: ex.pontosExpl(S.explosao), d: v3(...DIR.explosao), k: 1.10 }));
    if (S.fluxo) { const c = CAMADAS.filter((n) => S.camadas[n] && (n !== 'terra' || S.ponto)), so = c.length === 1 ? c[0] : null; if (so === 'bateria') return { P: cantos([B.x0, 0.1, -0.1], [PN.x, 2.45, 0.05]), d: v3(0.16, 0.14, 1), k: 1.06 }; if (so === 'ca' || so === 'retificador') return { P: cantos([0.2, 0.35, -0.3], [SL.x1, 2.62, 0.1]), d: v3(0.1, 0.12, 1), k: 1.05 }; if (so === 'cargas') return { P: cantos([0.2, 0.5, -0.3], [1.35, 3.05, 0.1]), d: v3(0.1, 0.12, 1), k: 1.06 }; return { P: cantos([-2.68, 0, nar ? -0.5 : -0.1], [2.72, 3.10, nar ? 0.2 : 0.05]), d: v3(...(nar ? [0.55, 0.26, 1] : DIR.fluxo)), k: 1.04 }; }
    if (S.vista === 'corte') return { P: [...cantos([-0.70, 0, 0.9], [-0.1, 1.08, 1.2]), ...cantos([0.2, 0, -0.5], [1.15, 2.2, 0.1]), ...cantos([1.1, 0, 0.9], [1.6, 2.1, 0.9]), ...cantos([1.6, 0, -0.4], [2.5, 2.05, 0.66])], d: v3(...DIR.corte), k: 1.04 };
    return { P: [...cantos([B.x0 - 0.10, 0, nar ? -0.5 : -0.1], [RT.x + 0.38, 2.10, nar ? 0.2 : 0.1]), v3(-2.1, 2.70, -0.5), v3(2.12, 2.72, -0.6)], d: v3(...(nar ? DIR.estreita : DIR[S.vista])), k: nar ? 1.11 : 1.06 };
  }
  function quadroTorque() { return { P: [[0, B.yP - 0.085, -0.03], [0, B.yP - 0.085, 0.25], [0, B.yP + 0.325, 0.25], [0, B.yP + 0.20, -0.03], [-0.07, B.yP, 0], [0.07, B.yP, 0]].map((p) => v3(EX.x + p[2], EX.y + p[1], EX.z - p[0])), d: v3(0.42, 0.20, 1), k: 1.06 }; }
  const P0 = (p) => [p.x, p.y, 0.0255];
  /** posição de uma âncora das pontas; o ponto de terra escolhe a coluna da estante mais perto da outra ponta */
  function posAncora(a, outra) {
    if (!a) return null; if (a === 'total+') { const p = polo(1, '+'); return [p.x, p.y, 0.0312]; } if (a === 'total-') { const p = polo(60, '-'); return [p.x, p.y, 0.0312]; }
    if (a === 'terra') { const o = outra && outra !== 'terra' ? posAncora(outra) : [-2.4, 1.2, 0]; const dir = o[0] > MEIO; return [dir ? B.x1 - 0.0225 : B.x0 + 0.0225, lim(o[1] - 0.10, 0.42, 1.50), -0.0105]; }
    if (a === 'tm1f' || a === 'tm1n') return R.mundo('painel', [TM.x + (a === 'tm1f' ? -0.0095 : 0.0095), TM.y + 0.0035, -0.281]).toArray();
    const m = /^e(\d+)([+-])$/.exec(a); return m && +m[1] >= 1 && +m[1] <= 60 ? P0(polo(+m[1], m[2])) : null;
  }
  const arranjo = () => {
    const q = S.pontas; if (!q) return null; const pv = posAncora(q.v, q.p), pp = posAncora(q.p, q.v), l = [pv, pp].filter(Boolean); if (!l.length) return null; const c = l.reduce((a, p) => a.map((x, i) => x + p[i] / l.length), [0, 0, 0]), vao = l.length > 1 ? Math.hypot(pv[0] - pp[0], pv[1] - pp[1]) : 0, tm = [q.v, q.p].some((a) => a && a.startsWith('tm1')); let pos, k = 1.15, kp = 1, dv, dp;
    if (tm) { pos = [PN.x + 0.02, 0.56, PN.z - 0.02]; k = 0.95; kp = 0.8; dv = [-0.30, 0.34, 1]; dp = [0.34, -0.30, 1]; }
    else if (vao > 1) { const n = estreito(); pos = n ? [MEIO, 0.66, 0.40] : [-0.13, 1.02, 0.30]; k = n ? 4.4 : 2.9; kp = n ? 2.4 : 1.9; dv = [0.30, -0.50, 1]; dp = [-0.30, -0.50, 1]; }
    else { const e = vao ? 0 : 0.02, dir = c[0] < MEIO + 0.5 ? 1 : -1; k = 1.15 + 0.9 * vao; kp = 1 + 0.5 * vao; pos = [c[0] + dir * (0.235 + e + 0.35 * vao), Math.max(0.30, c[1] - 0.10 - 0.25 * vao), 0.17]; const s = pv && pp ? Math.sign(pv[1] - pp[1]) || 1 : 1; dv = [dir * 0.34, 0.42 * s, 1]; dp = [dir * 0.34, -0.42 * s, 1]; }
    return { pos, k, v: pv && { p: pv, d: dv }, p: pp && { p: pp, d: dp }, kp };
  };
  function quadroPontas(a) {
    const P = [...cantos([a.pos[0] - 0.052 * a.k, a.pos[1] - 0.118 * a.k, a.pos[2]], [a.pos[0] + 0.052 * a.k, a.pos[1] + 0.098 * a.k, a.pos[2]])]; for (const n of [a.v, a.p]) if (n) { const d = v3(...n.d).normalize(); P.push(v3(...n.p), v3(...n.p).addScaledVector(d, 0.14 * a.kp)); } const tm = a.pos[0] > 0; if (!tm && a.k < 2) for (const t of [S.pontas.v, S.pontas.p]) { const m = /^e(\d+)/.exec(t || ''); if (m) { const e = elemento(+m[1]); P.push(...cantos([e.x - 0.09, e.y - 0.12, 0], [e.x + 0.09, e.y + 0.12, 0.02])); } }
    return { P, d: v3(...(tm ? [-0.16, 0.16, 1] : a.k > 2 ? [0.14, 0.10, 1] : [a.pos[0] > a.v?.p[0] || 0 ? 0.20 : -0.20, 0.12, 1])), k: 1.10 };
  }
  function destino() {
    let q; const e = ef(), a = arranjo(), fd = S.defeito && FOCO_DEFEITO[S.defeito]; if (S.torque) q = quadroTorque(); else if (a) q = quadroPontas(a); else if (e.expl) q = quadroGeral();
    else if (fd && fd.f && ((!S.foco && !S.elemento) || fd.de.includes(S.foco))) q = deFoco(fd.f); else if (S.foco === 'elemento' && e.exVis) q = deFoco(FOCO['placas-chumbo']); else if (S.foco) q = deFoco(FOCO[S.foco], S.foco === 'painel' ? e.caixa : S.foco === 'retificador' && e.ret);
    else if (S.elemento) { const n = elemento(S.elemento); q = { P: cantos([n.x - 0.20, n.y - 0.20, 0], [n.x + 0.20, n.y + 0.19, 0.03]), d: v3(0.18, 0.10, 1), k: 1.12 }; } else q = quadroGeral();
    reserva = S.rotulos && !S.foco && !a && !S.torque && !S.elemento && !(fd && fd.f); livre = false; ptsQuadro = q.P; return seguro(q.P, dirPend || q.d, q.k);
  }
  /** junta vários pedidos do mesmo instante num só voo */
  const pedir = (dir = null, animar = true) => { livre = false; pend = 1; dirPend = dir; pendAnim = animar; acordar(); };
  function atende() { if (!pend || W < 2) return; pend = 0; voar(destino(), pendAnim && pronto); dirPend = null; }
  const dirAtual = () => (viagem ? v3(0, 0, 0).setFromSpherical(viagem.e1) : camera.position.clone().sub(ctl.target));
  ctl.addEventListener('start', () => { viagem = null; pend = 0; gesto = true; livre = true; acordar(); }); ctl.addEventListener('end', () => { gesto = false; acordar(60); }); ctl.addEventListener('change', () => acordar(3));
  const meiaDe = (d) => { const x = Math.min(3.4, Math.max(0.55, d * 0.62)); return Math.pow(1.4, Math.ceil(Math.log(x) / Math.log(1.4))); }, cs = v3(0, 0, 0);
  function encaixaSombra(c, meia) { const p = meia / 6; cs.set(Math.round(c.x / p) * p, Math.max(0, Math.round(c.y / p) * p), Math.round(c.z / p) * p); if (meia > 3) cs.set(0, 1, 0); if (sala.sombra(cs, meia)) sombra = true; }

  // ---------- aparência ----------
  const RX = { chapa: [0.20, 0.85], exChapa: [0.24, 0.8], exParede: [0.20, 0.8], exTampaZ: [0.30, 0.7] }, chega = (x, y, k, tol = 0.002) => { const d = y - x; return Math.abs(d) < tol ? y : x + d * k; }, FIXO = new Set(['sala', 'cabos', 'bancada', 'multimetro', 'torquimetro']), LETRA = /^(luz|led|lamp|visor|mostrador|etiqueta|placa$|plaqueta|numero|rosto|frente|escala|legenda|sinal|pos$|mm)/;
  const EXZ = /^(ex|junta|macho|femea|chave)/, parente = (sel, id) => sel === id || (FAMILIA[sel] || []).includes(id) || (FAMILIA[id] || []).includes(sel); let vestAnt = '';
  function vestir(k, e) {
    let mexeu = false; const fundo = S.torque || e.expl, s = S.sel, rx = S.vista === 'raiox' ? 1 : 0, dv = defVis === 'poeira' ? 1 : defVis === 'ferrugem' || defVis === 'oxidacao' ? 2 : 0, chave = `${s}|${S.passa}|${S.alerta}|${rx}|${A.corte}|${A.explosao}|${defVis}|${A.defeito}|${tipo}|${S.torque}|${e.expl}`; if (chave === vestAnt && !vestir.viva) return false; vestAnt = chave;
    for (const p of R.pecas.values()) {
      const id = p.id, fixo = FIXO.has(id), t = { a: !s || fixo || parente(s, id) ? 0 : 0.32, h: s === id && id !== 'elemento' ? 1 : S.passa === id && !s && id !== 'elemento' && !fixo ? 0.5 : 0, al: S.alerta === id ? 1 : 0, r: rx }, q = p.v || (p.v = { a: 0, h: 0, al: 0, r: 0 }); for (const n in t) { const x = chega(q[n], t[n], k); if (x !== q[n]) { q[n] = x; mexeu = true; } }
      for (const m of p.mats.values()) {
        const u = m.userData, z = u.zona, X = RX[z], op = u.op0 * (X ? 1 - q.r * (1 - X[0]) : 1), tr = u.transp || op < 0.985; m.opacity = op; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.depthWrite = !tr || (u.op0 > 0.99 && op > 0.6);
        const cort = A.corte > 0.5, des = cort && A.explosao < 0.02; m.visible = z === 'exParede' ? !cort : z === 'exJanela' ? cort : z === 'exInteira' ? !des : z === 'macho' || z === 'femea' ? tipo === z : z === 'canaleta' ? !(defVis === 'canaleta' && A.defeito > 0.02) : true;
        u.u.uRaio.value = X ? q.r * X[1] : 0; u.u.uApaga.value = Math.max(q.a, fundo && !EXZ.test(z) && id !== 'bancada' ? 0.62 : 0); u.u.uAlerta.value = q.al; u.u.uRealce.value = q.h * (LETRA.test(m.name) ? 0.14 : 0.85);
        u.u.uDefTipo.value = dv; u.u.uDef.value = !dv ? 0 : A.defeito * (dv === 1 ? (fixo || LETRA.test(m.name) ? (id === 'sala' ? 0.25 : 0.55) : 0.9) : defVis === 'ferrugem' ? (id === 'estante' && /estante|parafuso/.test(m.name) ? 0.9 : 0) : id === 'saida-neg' && /barraE|parafuso|estanho/.test(m.name) ? 0.55 : 0);
      }
      for (const o of p.malhas) { const m = o.material, c = o.userData.sb && m.visible && m.opacity > 0.5; if (o.castShadow !== c) { o.castShadow = c; sombra = true; } }
    }
    bl('exDesc').visible = A.corte > 0.5 && A.explosao < 0.02; vestir.viva = mexeu; return true;
  }

  // ---------- laço ----------
  let ant = performance.now(), fps = 60, janela = 0, quadros = 0, raf = 0, mecAnt = '', luzAnt = '', pontoAnt = null; const FQ = v3(0, 0, 0);
  function passoQ(agora) {
    raf = requestAnimationFrame(passoQ); const real = (agora - ant) / 1000; ant = agora; if (!vivo || document.hidden || !container.clientWidth) return;
    const dt = Math.min(0.06, real), inst = calmo(), k = inst ? 1 : 1 - Math.exp(-dt * 5.5), kr = inst ? 1 : 1 - Math.exp(-dt * 11); let anda = false; atende(); const e = ef();
    if (S.torque && S.torque !== tipo) { tipo = S.torque; anda = true; } if (S.defeito !== defVis && A.defeito < 0.03) { defVis = S.defeito; anda = true; }
    const V = { caixa: e.caixa ? 1 : 0, interior: e.interior ? 1 : 0, ret: e.ret ? 1 : 0, explosao: e.expl ? S.explosao : 0, corte: e.cortado ? 1 : 0, torque: S.torque ? 1 : 0, lp: S.lampadas.pos, ln: S.lampadas.neg, tensao: S.tensao, corrente: S.corrente, termo: S.termo ? 1 : 0, quente: S.termo && S.quente ? 1 : 0, defeito: S.defeito && S.defeito === defVis ? 1 : 0 };
    for (const n in V) { const dura = n === 'tensao' || n === 'corrente', x = n === 'corte' ? V[n] : chega(A[n], V[n], dura || n === 'lp' || n === 'ln' ? kr : k, dura ? 0.05 : 0.002); if (x !== A[n]) { A[n] = x; anda = true; } }
    const mec = `${A.caixa}|${A.interior}|${A.ret}|${A.defeito}|${defVis}`; if (mec !== mecAnt) { mecAnt = mec; bl('porta').rotation.y = rad(106) * A.caixa; bl('contra').rotation.y = rad(97) * Math.min(A.interior, passo(0.30, 0.95, A.caixa)); bl('portaR').rotation.y = rad(112) * A.ret; def.atualizar(defVis, A.defeito); sombra = true; anda = true; }
    bl('dentroP').visible = bl('contra').visible = A.caixa > 0.01 || S.vista === 'raiox'; bl('dentroR').visible = A.ret > 0.01 || S.vista === 'raiox';
    if (ex.aplicar({ visivel: e.exVis || A.explosao > 0.02, expl: A.explosao, junta: A.torque, corte: A.corte, tipo, torque: S.torque ? 1 : 0, legendas: !S.rotulos })) { sombra = true; anda = true; }
    Object.assign(painel.alvo, FOTO, S.disj); if (painel.alavancas(inst ? 1 : kr)) anda = true; painel.ponteiro('V1', A.tensao); painel.ponteiro('A1', A.corrente);
    const some = A.termo > 0.5, lz = `${A.lp}|${A.ln}|${S.ligado}|${S.alarme}|${S.ca}|${A.caixa}|${A.ret}|${some}|${painel.alvo.G1}|${painel.alvo.A39}`; if (lz !== luzAnt) {
      luzAnt = lz; const ac = (n, v, f = 1) => { const { m, s } = painel.LA[n]; m.emissiveIntensity = v * 1.9 * f; s.visible = v > 0.03 && !some; s.material.opacity = Math.min(1, v * 0.85); s.scale.setScalar(0.045 + 0.085 * v); }; ac('LA1', A.lp ** 2); ac('LA2', A.ln ** 2); ac('HL1', S.ligado ? 0.72 : 0); ac('HD1', S.ligado ? 0 : 0.72); ac('HA1', S.alarme ? 0.85 : 0);
      ret.leds.ca.emissiveIntensity = ret.leds.serv.emissiveIntensity = S.ca ? 1.7 : 0; ret.leds.al.emissiveIntensity = S.alarme ? 2 : 0; ret.visor(S.ca, S.alarme); const inv = painel.alvo.G1 && painel.alvo.A39; painel.mVout.emissiveIntensity = inv ? 1.7 : 0; painel.mInvA.emissiveIntensity = inv ? 0 : 1.7;
      for (const [q, a] of [[painel, A.caixa], [ret, A.ret]]) { q.lp.intensity = 0.55 * a; q.lp2.intensity = 0.26 * a; (q.mLP || q.mL).emissiveIntensity = 1.35 * a; } anda = true; }
    comum.uTermo.value = A.termo; comumT.uCalor.value = S.termo ? 0.7 : 0.6; if (S.quente) { ancora(S.quente, FQ); comum.uQuente.value.set(FQ.x, FQ.y, FQ.z, A.quente); } else comum.uQuente.value.w = A.quente;
    if (S.termo && !inst) { comum.uTempo.value += dt * 0.7; anda = true; } if (S.alerta) { comumT.uPulso.value = inst ? 0.75 : 0.5 + 0.5 * Math.sin(agora * 0.0055); if (!inst) anda = true; }
    if (vestir(k, e)) anda = true; const n = S.elemento || (S.sel === 'elemento' || S.foco === 'elemento' ? 13 : null); if (banco.destacar(n || S.passaN, !!S.elemento || S.sel === 'elemento')) anda = true;
    { const nus = []; for (const a of S.pontas ? [S.pontas.v, S.pontas.p] : []) { const q = /^e(\d+)([+-])$/.exec(a || ''); if (q) nus.push([+q[1], q[2]]); } if (S.sel === 'polos' || S.foco === 'polos') nus.push([13, '+'], [13, '-']); if (defVis === 'azinhavre') nus.push([13, '+'], [12, '-']); if (banco.descobrir(nus)) { sombra = true; anda = true; } }
    if (mm.texto(S.visor, !!S.pontas && [S.pontas.v, S.pontas.p].some((a) => a && a.startsWith('tm1')))) anda = true; if (mm.por(arranjo())) { sombra = true; anda = true; }
    const letras = S.fluxo && !S.rotulos && !S.foco && !S.pontas && !S.torque && !S.elemento, peso = (c, it) => { if (!S.fluxo || !S.camadas[c] || e.expl || S.torque) return 0; if (c === 'ca' || c === 'retificador') return S.ca ? 0.95 : 0; if (c === 'bateria') return S.ca || S.sentido === 'descarga' ? 0.95 : 0; if (c === 'cargas') return painel.alvo.G1 ? 0.95 : 0; return S.ponto && it.ponto === S.ponto ? 0.95 : 0; };
    if (fl.atualizar(dt, { peso, sentido: S.sentido, calmo: inst, letras })) anda = true; if (S.ponto || pontoAnt) { ponto(S.ponto, inst ? 0.6 : 0.5 + 0.5 * Math.sin(agora * 0.011) * Math.sin(agora * 0.0037)); if (!inst || pontoAnt !== S.ponto) anda = true; pontoAnt = S.ponto; }
    const quem = S.foco || S.sel; if (!inst && S.ca && quem === 'ventiladores' && A.ret > 0.1) { for (const o of ret.pas) o.rotation.z -= dt * 9; anda = true; } if (!inst && quem === 'exaustor') { sala.paEx.rotation.z -= dt * 7; anda = true; }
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
    if (!viagem && !gesto) encaixaSombra(ctl.target, meiaDe(d)); sala.paredes(camera.position); if (sombra) { renderer.shadowMap.needsUpdate = true; sombra = false; }
    renderer.render(sala.cena, camera); triangulos = renderer.info.render.triangles; chamadas = renderer.info.render.calls; camera.updateMatrixWorld(); rot.atualizar({ ligado: S.rotulos && !S.torque, chave: 'tp', camera, W, H, m: S.m, sel: S.sel, borda: silhueta(), descruzar: true });
  }

  // ---------- toque e clique ----------
  const raio = new THREE.Raycaster(), pt = new THREE.Vector2(), visivel = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }; let ini = null, ultPassa = 0;
  const qual = (h) => { const id = h.object.userData.id; if (!NOMES[id]) return null; let n = null; if (ELEMENTAR.has(id)) { if (/^ex/.test(h.object.userData.zona || '') || h.point.z > 0.6) n = 13; else if (id !== 'interligacao') { let b = 1e9; for (let i = 1; i <= 60; i++) { const e = elemento(i), d = Math.max(Math.abs(e.x - h.point.x), Math.abs(e.y - h.point.y) * 0.8); if (d < b) { b = d; n = i; } } } } return { id, n }; };
  function acha(ev) { const r = el.getBoundingClientRect(); pt.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); raio.setFromCamera(pt, camera); const l = []; for (const p of R.pecas.values()) for (const m of p.malhas) if (m.material.visible && m.material.opacity > 0.3 && visivel(m)) l.push(m); const hs = raio.intersectObjects(l, false); if (!hs.length) return null; if (S.vista === 'raiox') { const i = hs.find((h) => INTERNAS.has(h.object.userData.id)); if (i) return qual(i); } return qual(hs[0]); }
  const baixo = (e) => { ini = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; }, cima = (e) => { if (!ini || ini.id !== e.pointerId) return; const d = Math.hypot(e.clientX - ini.x, e.clientY - ini.y), t = performance.now() - ini.t; ini = null; if (d < 8 && t < 600) { const a = acha(e); if (a && a.n) aoClicar(a.id, 'peca', a.n); else aoClicar(a ? a.id : null, 'peca'); } };
  const move = (e) => { if (e.pointerType === 'touch' || e.buttons || performance.now() - ultPassa < 60) return; ultPassa = performance.now(); const a = acha(e), id = a ? a.id : null, n = a && id === 'elemento' ? a.n : null; if (id !== S.passa || n !== S.passaN) { const novo = id !== S.passa; S.passa = id; S.passaN = n; el.style.cursor = id ? 'pointer' : 'grab'; acordar(); if (novo) aoPassar(id, 'peca'); } }, sai = () => { if (S.passa) { S.passa = null; S.passaN = null; acordar(); aoPassar(null, 'peca'); } };
  el.addEventListener('pointerdown', baixo); el.addEventListener('pointerup', cima); el.addEventListener('pointermove', move); el.addEventListener('pointerleave', sai); el.addEventListener('pointercancel', () => { ini = null; });
  const visib = () => { ant = performance.now(); acordar(); }; document.addEventListener('visibilitychange', visib); const perdeu = (e) => e.preventDefault(), voltou = () => { sombra = true; acordar(60); }; el.addEventListener('webglcontextlost', perdeu); el.addEventListener('webglcontextrestored', voltou);
  function redimensionar() { const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return; const primeiro = W === 1, a0 = W / H; if (w === W && h === H) { acordar(); return; } W = w; H = h; renderer.setSize(W, H, false); projetar(); if (primeiro) { pend = 0; voar(destino(), false); } else if (Math.abs(a0 - W / H) > 0.02) reenquadrar(false); acordar(); desenhar(); }
  const reenquadrar = (animar = true) => { const l = livre; if (l) dirPend = dirAtual(); pend = 0; voar(destino(), animar, 0.5); dirPend = null; livre = l; }, ro = new ResizeObserver(redimensionar);
  const muda = (n, v) => { if (S[n] === v) return false; S[n] = v; acordar(); return true; }, sem = () => !S.foco && !S.pontas && !S.torque && !S.elemento, peca = (id) => (id && NOMES[id] ? id : null);

  const api = {
    irPara(modo, { entao = null } = {}) { if (!['peca', 'funcionamento'].includes(modo)) return; if (modo !== S.modo) { S.modo = modo; Object.assign(S, { sel: null, foco: null, passa: null, passaN: null, explosao: 0, torque: null, pontas: null, elemento: null, fluxo: modo === 'funcionamento' }); sombra = true; pedir(); } if (entao) entao(); },
    definirVista(v) { if (['externa', 'corte', 'raiox'].includes(v) && muda('vista', v)) { sombra = true; if (!S.torque && !S.pontas) pedir(); } },
    definirExplosao(x) { if (muda('explosao', lim(x, 0, 1)) && !S.torque && !S.pontas) pedir(); },
    selecionar(id) { if (muda('sel', peca(id))) sombra = true; },
    focar(id) { const n = id && FOCO[id] ? id : null, mudou = n !== S.foco; S.foco = n; if (mudou || livre) pedir(); },
    definirCaixaAberta(b) { if (muda('caixa', !!b) && S.foco === 'painel') pedir(); }, definirInterior(b) { if (muda('interior', !!b) && S.foco === 'painel') pedir(); }, definirRetificador(b) { if (muda('retificador', !!b) && S.foco === 'retificador') pedir(); },
    /** destaca um dos 60 elementos; leva a câmera até ele quando não há peça em foco */
    definirElemento(n) { const x = Number.isInteger(+n) && +n >= 1 && +n <= 60 ? +n : null; if (muda('elemento', x) && !S.foco) pedir(); },
    /** { v: âncora|null, p: âncora|null } ou null */
    definirPontas(q) { const ok = (a) => (a && posAncora(String(a)) ? String(a) : null), x = q ? { v: ok(q.v), p: ok(q.p) } : null, y = x && (x.v || x.p) ? x : null; if (!mesmo(y, S.pontas)) { S.pontas = y; pedir(); } },
    definirVisor(s) { muda('visor', s === null || s === undefined ? null : String(s)); },
    definirDisjuntores(d) { const x = {}; for (const k in d || {}) { const t = String(k).replace(/^72\./, ''); if (t in FOTO) x[t] = !!d[k]; } if (!mesmo(x, S.disj)) { S.disj = x; acordar(); } },
    definirLampadas(l) { const x = { pos: lim(l?.pos ?? 0.45, 0, 1), neg: lim(l?.neg ?? 0.45, 0, 1) }; if (x.pos !== S.lampadas.pos || x.neg !== S.lampadas.neg) { S.lampadas = x; acordar(); } },
    definirTensao(v) { muda('tensao', lim(v ?? 136, 0, 150)); }, definirCorrente(v) { muda('corrente', lim(v ?? 15, 0, 100)); }, definirLigado(b) { muda('ligado', !!b); }, definirAlarme(b) { muda('alarme', !!b); }, definirCa(b) { muda('ca', !!b); },
    definirSentido(s) { muda('sentido', ['carga', 'flutua', 'descarga'].includes(s) ? s : 'flutua'); }, definirPonto(p) { if (muda('ponto', p === 'pos' || p === 'neg' ? p : null) && S.fluxo && sem()) pedir(); },
    /** 'macho' | 'femea' | null: vai ao polo do elemento exemplo, com a junta separada e o torquímetro */
    definirTorque(t) { if (muda('torque', t === 'macho' || t === 'femea' ? t : null)) { sombra = true; pedir(); } },
    /** giro (rad) e zoom (fator) para teclado e botões */
    mover(dx = 0, dy = 0, zoom = 1) { const e = new THREE.Spherical().setFromVector3(dirAtual()), a = viagem ? viagem.a1.clone() : ctl.target.clone(); e.theta += dx; e.radius = lim(e.radius * zoom, ctl.minDistance, ctl.maxDistance); e.phi = lim(e.phi + dy, 0.1, polarMax(a, e.radius)); pend = 0; livre = true; voar({ alvo: a, pos: a.clone().add(v3(0, 0, 0).setFromSpherical(e)) }, true, 0.28); },
    definirRotulos(b) { if (muda('rotulos', !!b) && sem() && !livre) pedir(); }, definirRotacao(b) { muda('rotacao', !!b); }, definirTermovisor(b) { muda('termo', !!b); }, definirPontoQuente(id) { muda('quente', peca(id)); if (!S.quente) A.quente = 0; },
    definirDefeito(id) { if (muda('defeito', DEFEITOS.includes(id) ? id : null) && !S.torque && !S.pontas) pedir(); }, definirAlerta(id) { muda('alerta', peca(id)); },
    definirFluxo(b) { if (muda('fluxo', !!b) && sem()) pedir(); }, definirCamadaFluxo(c = {}) { let m = false; for (const n of CAMADAS) if (c && n in c && S.camadas[n] !== !!c[n]) { S.camadas[n] = !!c[n]; m = true; } if (m) { acordar(); if (S.fluxo && sem()) pedir(); } },
    reiniciarCamera(animar = true) { Object.assign(S, { foco: null }); pedir(null, animar); },
    definirMargens(m = {}) { const antes = JSON.stringify(S.m); for (const n of ['top', 'right', 'bottom', 'left']) if (n in m) S.m[n] = Math.max(0, +m[n] || 0); if (antes === JSON.stringify(S.m)) return; projetar(); if (livre) reenquadrar(pronto); else pedir(dirPend, pronto); acordar(); },
    redimensionar,
    estado: () => ({ modo: S.modo, vista: S.vista, sel: S.sel, selecionado: S.sel, foco: S.foco, explosao: S.explosao, caixa: S.caixa, interior: S.interior, retificador: S.retificador, elemento: S.elemento, pontas: S.pontas && { ...S.pontas }, visor: S.visor, disj: { ...FOTO, ...S.disj }, lampadas: { ...S.lampadas }, tensao: S.tensao, corrente: S.corrente, ligado: S.ligado, alarme: S.alarme, ca: S.ca, fluxo: S.fluxo, camadas: { ...S.camadas }, sentido: S.sentido, ponto: S.ponto, torque: S.torque, defeito: S.defeito, alerta: S.alerta, termo: S.termo, termovisor: S.termo, quente: S.quente, pontoQuente: S.quente, rotulos: S.rotulos, rotacao: S.rotacao, camera: { pos: camera.position.toArray(), alvo: ctl.target.toArray() }, parado: sujo <= 0 && !viagem && !pend, triangulos, chamadas, fps: Math.round(fps) }),
    destruir() { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', visib); ctl.dispose(); rot.destruir(); sala.cena.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [].concat(o.material || [])) { for (const n in m) if (m[n] && m[n].isTexture) m[n].dispose(); m.dispose(); } }); if (sala.cena.environment) sala.cena.environment.dispose(); comum.uTermo.value = 0; comum.uQuente.value.w = 0; renderer.dispose(); el.remove(); },
  };
  api.margens = api.definirMargens; if (opcoes.teste) api._t = { R, sala, banco, ex, painel, camera, ctl, renderer, dentro, xCol, yFil, polo, elemento };
  ro.observe(container); redimensionar(); raf = requestAnimationFrame(passoQ); requestAnimationFrame(() => requestAnimationFrame(() => { pronto = true; aoPronto(); }));
  return api;
}
