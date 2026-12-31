// Cena 3D do TP 138 kV. API descrita em docs/CONTRATO.md.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { comum } from './materiais.js';
import { criarTP, NUMEROS, NOMES, INTERNAS, CASCAS } from './tp.js';
import { fluxoTP, pxMundo } from './fluxo.js';
import { criarEstudio, criarPatio } from './ambiente.js';
import { criarSubestacao, NOMES_EQ } from './subestacao.js';
import { Rotulos } from './rotulos.js';

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ALT_BASE = 0.55; // topo do suporte no estúdio
const lim = (x, a, b) => Math.min(b, Math.max(a, Number.isFinite(+x) ? +x : a));
const suave = (t) => t * t * (3 - 2 * t);
const FRENTE_CORTE = v3(1, 0, 1).normalize();
const DIR = { externa: v3(-0.62, 0.20, 1), corte: v3(0.42, 0.20, 1), raiox: v3(0.25, 0.16, 1), se: v3(-0.62, 0.42, 1) };
const PECA_EQ = new Set(Object.keys(NOMES_EQ));

export function criarCena(container, { aoClicar = () => {}, aoPassar = () => {}, aoPronto = () => {} } = {}, opcoes = {}) {
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const prMax = Math.min(opcoes.pixelRatio || window.devicePixelRatio || 1, 2);
  let pr = prMax, prTravado = !!opcoes.pixelRatio;
  renderer.setPixelRatio(pr); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none';
  renderer.domElement.setAttribute('role', 'img'); renderer.domElement.setAttribute('aria-label', 'Modelo 3D do transformador de potencial de 138 kV');
  container.appendChild(renderer.domElement);
  const veu = document.createElement('div'); veu.style.cssText = 'position:absolute;inset:0;background:#f3efe6;opacity:0;pointer-events:none;transition:opacity .28s;z-index:3'; container.appendChild(veu);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 900);
  const ctl = new OrbitControls(camera, renderer.domElement); ctl.enableDamping = true; ctl.dampingFactor = 0.09; ctl.rotateSpeed = 0.75; ctl.zoomToCursor = false;
  const rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const calmo = () => rmq.matches;

  // ---------- conteúdo ----------
  const est = criarEstudio(renderer);
  const tp = criarTP(); tp.raiz.position.y = ALT_BASE; est.cena.add(tp.raiz);
  const flTP = fluxoTP(tp); tp.raiz.add(flTP.grupo);
  let se = null, patio = null; // montados sob demanda
  const montarSE = () => { if (se) return; patio = criarPatio(renderer); se = criarSubestacao(patio); se.painel.desenhar(S.kV, se.trechos(), se.alvo); defRotulosSE(); };

  // ---------- estado ----------
  const S = { modo: 'peca', vista: 'externa', sel: null, passa: null, explosao: 0, rotulos: false, porta: false, kV: 138, carga: 0.5, fluxo: false, camadas: { primario: true, magnetico: true, secundario: true }, nivel: 0.5, termo: false, quente: null, defeito: null, rotacao: false, m: { top: 0, right: 0, bottom: 0, left: 0 } };
  const A = { corte: 0, raio: 0, explosao: 0, porta: 0, nivel: 0.5, termo: 0, quente: 0, defeito: 0 }; // valores animados
  let sombra = true, sujo = 30, W = 1, H = 1, vivo = true, triangulos = 0;
  const acordar = (n = 30) => { sujo = Math.max(sujo, n); };
  const cenaAtiva = () => (S.modo === 'subestacao' ? patio.cena : est.cena);

  // ---------- rótulos ----------
  const rot = new Rotulos(container, { aoClicar: (id, t) => { aoClicar(id, t); }, aoPassar: (id, t) => { S.passa = id; acordar(); aoPassar(id, t); } });
  const dirCam = v3(0, 0, 0);
  const aberto = () => A.explosao > 0.25;
  rot.definir('tp', Object.keys(NUMEROS).concat(['placa', 'bornes', 'suporte']).map((id) => {
    const an = tp.ancoras[id];
    return { id, n: NUMEROS[id] || null, nome: NOMES[id], tipo: 'peca', pos: (v) => v.copy(an.e && aberto() ? an.e : an.p).applyMatrix4(an.b.g.matrixWorld),
      visivel: () => {
        if (id === 'placa' && S.sel !== 'placa' || id === 'suporte' && S.sel !== 'suporte') return false;
        if (id === 'bornes') return A.porta > 0.6 && dirCam.x < -0.05;
        if (INTERNAS.has(id)) { if (S.sel === id || aberto() || S.vista === 'raiox') return true; return S.vista === 'corte' && A.corte > 0.5 && dirCam.dot(FRENTE_CORTE) > 0.12; }
        if (an.n && S.vista !== 'raiox') return dirCam.dot(an.n) > 0.02;
        return true;
      } };
  }));
  function defRotulosSE() {
    rot.definir('se', Object.keys(NOMES_EQ).map((id) => ({ id, n: null, nome: NOMES_EQ[id], tipo: 'equipamento', pos: (v) => v.copy(se.ancoras[id]), visivel: () => true })));
  }

  // ---------- câmera ----------
  let viagem = null;
  const util = () => { const w = Math.max(80, W - S.m.left - S.m.right), h = Math.max(80, H - S.m.top - S.m.bottom); return { w, h }; };
  function projetar() {
    camera.aspect = W / H;
    const dx = (S.m.left - S.m.right) / 2, dy = (S.m.top - S.m.bottom) / 2;
    camera.setViewOffset(W, H, -dx, -dy, W, H); camera.updateProjectionMatrix();
    pxMundo.value = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / H;
  }
  /** distância para o tamanho t (caixa) caber na área útil olhando por dir */
  function enquadrar(centro, tam, dir, folga = 1.08) {
    const { w, h } = util(), d = dir.clone().normalize();
    const f = d.clone().negate(), r = f.clone().cross(v3(0, 1, 0)).normalize(), u = r.clone().cross(f);
    const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), ty = tv * (h / H), tx = tv * (w / H);
    let D = 0;
    for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) { const p = v3(tam.x * sx, tam.y * sy, tam.z * sz), z = p.dot(d); D = Math.max(D, z + Math.abs(p.dot(r)) * folga / tx, z + Math.abs(p.dot(u)) * folga / ty); }
    return { alvo: centro.clone(), pos: centro.clone().addScaledVector(d, D) };
  }
  /** menor distância em que todos os pontos cabem na área útil (perspectiva exata, centrada) */
  function enquadrarPontos(pts, dir, folga = 1.04) {
    const { w, h } = util(), d = dir.clone().normalize(), f = d.clone().negate(), r = f.clone().cross(v3(0, 1, 0)).normalize(), u = r.clone().cross(f);
    const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), ty = tv * (h / H) / folga, tx = tv * (w / H) / folga;
    const ex = (e, t) => { let a = -1e9, b = -1e9; for (const p of pts) { const x = p.dot(e), z = p.dot(d) * t; a = Math.max(a, x + z); b = Math.max(b, z - x); } return [(a + b) / 2 / t, (a - b) / 2]; };
    const [Dx, cx] = ex(r, tx), [Dy, cy] = ex(u, ty), D = Math.max(Dx, Dy), pos = r.multiplyScalar(cx).add(u.multiplyScalar(cy)).addScaledVector(d, D);
    const alvo = pos.clone().addScaledVector(d, -Math.max(6, D * 0.95)); return { alvo, pos };
  }
  function voar(q, animar = true, dur = 1.1) {
    if (!animar || calmo()) { viagem = null; ctl.target.copy(q.alvo); camera.position.copy(q.pos); ctl.update(); acordar(); return; }
    const e0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(ctl.target)), e1 = new THREE.Spherical().setFromVector3(q.pos.clone().sub(q.alvo));
    let dt = e1.theta - e0.theta; dt = ((dt + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; e1.theta = e0.theta + dt;
    viagem = { t: 0, dur, a0: ctl.target.clone(), a1: q.alvo, e0, e1 }; acordar();
  }
  const geral = (dir) => {
    if (S.modo === 'subestacao') {
      // quanto mais estreita a área livre, mais a câmera gira para olhar ao longo do vão
      const { w, h } = util(), a = lim((w / h - 0.8) / 1.1, 0, 1), P = [];
      for (const [x, y] of [[-15.2, 5.6], [-10.2, 5], [1.6, 5.2], [14.6, 4.9]]) for (const z of [-3.2, 3.6]) P.push(v3(x, y, z), v3(x, 0, z));
      if (a > 0.45) P.push(v3(-17, 9.4, 3), v3(-12.7, 3.2, -11));
      return enquadrarPontos(P, dir || v3(-1 + 0.42 * a, 0.31 - 0.05 * a, 0.60 + 0.36 * a), 1.0);
    }
    const e = S.explosao, alt = 2.86 + 3.15 * e;
    return enquadrar(v3(-0.06 * (1 - e), alt / 2, 0), v3(1.02 + 0.6 * e, alt, 0.62), dir || DIR[S.vista], 1.07);
  };
  function caixaDe(id) {
    const cx = new THREE.Box3(), t = new THREE.Box3(), antigo = tp.est.explosao;
    if (Math.abs(antigo - S.explosao) > 1e-3) { tp.est.explosao = S.explosao; tp.aplicar(); } tp.raiz.updateMatrixWorld(true);
    let malhas = tp.pecas.get(id).malhas;
    if (id === 'terminal-aterramento' || id === 'terminal-h2') malhas = malhas.slice(0, 2);
    if (id === 'caixa-secundaria') malhas = malhas.filter((m) => m.material.name !== 'borracha');
    if (S.vista === 'corte' && !['bobinas', 'nucleo', 'fole', 'indicador-oleo'].includes(id)) malhas = malhas.filter((m) => [].concat(m.material)[0].userData.zona !== 'quarto');
    for (const m of malhas) { m.geometry.boundingBox || m.geometry.computeBoundingBox(); cx.union(t.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)); }
    if (antigo !== tp.est.explosao) { tp.est.explosao = antigo; tp.aplicar(); tp.raiz.updateMatrixWorld(true); }
    return cx;
  }
  const DIR_PECA = { domo: [-0.6, 0.25, 1], fole: [0.7, 0.18, 1], 'indicador-oleo': [-0.18, 0.05, 1], 'terminal-primario': [-0.75, 0.5, 1], isolador: [-0.45, 0.18, 1], oleo: [0.65, 0.15, 1], 'tubo-primario': [0.65, 0.12, 1], 'isolacao-papel': [0.65, 0.15, 1], tanque: [-0.45, 0.42, 1], olhais: [-0.5, 0.5, 1], 'caixa-secundaria': [-1, 0.22, 0.75], 'terminal-h2': [0.85, 0.3, 0.8], 'terminal-aterramento': [-0.35, 0.15, 1], bobinas: [0.75, 0.5, 1], nucleo: [0.65, 0.85, 1], placa: [-1, 0.02, 0.04], bornes: [-1, 0.06, 0.14], suporte: [-0.5, 0.25, 1] };
  const FOLGA = { domo: 1.5, 'indicador-oleo': 2.0, 'terminal-primario': 2.2, isolador: 1.15, tanque: 1.3, olhais: 1.35, 'terminal-h2': 2.4, 'terminal-aterramento': 2.8, 'tubo-primario': 1.12, placa: 1.12, bornes: 1.3, bobinas: 1.7, nucleo: 1.5, fole: 1.6, 'caixa-secundaria': 1.5, suporte: 1.3 };
  function quadroDe(id) {
    if (S.modo === 'subestacao') { const f = se && se.focos[id]; return f ? enquadrar(f[0], f[1], f[2], 1.05) : null; }
    if (!tp.pecas.has(id)) return null;
    if (id === 'terminal-aterramento') { const a = tp.ancoras[id]; const c = a.p.clone().applyMatrix4(a.b.g.matrixWorld); return enquadrar(c, v3(0.1, 0.12, 0.06), v3(...DIR_PECA[id]), 2.4); }
    const c = caixaDe(id); if (c.isEmpty()) return null;
    return enquadrar(c.getCenter(v3()), c.getSize(v3()), v3(...DIR_PECA[id]), FOLGA[id] || 1.25);
  }
  function limites() {
    const s = S.modo === 'subestacao';
    ctl.minDistance = s ? 4 : 0.35; ctl.maxDistance = s ? 95 : 45; ctl.maxPolarAngle = s ? 1.53 : 1.72; ctl.minPolarAngle = 0.08; camera.near = s ? 0.3 : 0.04; projetar();
  }
  ctl.addEventListener('start', () => { viagem = null; S.gesto = true; S.foco = null; acordar(); });
  ctl.addEventListener('end', () => { S.gesto = false; acordar(60); });
  ctl.addEventListener('change', () => acordar(3));

  // ---------- opacidade, destaque ----------
  function alvoPeca(p) {
    const id = p.id, sel = S.modo === 'subestacao' ? null : S.sel, corte = S.vista === 'corte', rx = S.vista === 'raiox', interna = INTERNAS.has(id);
    let o = 1, r = 0, a = 0;
    if (rx) { if (CASCAS.has(id)) { o = 0.62; r = 1; } else if (id === 'oleo') { o = 0.16; } else if (id === 'isolacao-papel') { o = 0.6; r = 0.75; } else if (id === 'suporte' || id === 'placa') { o = 1; } else if (id === 'fole') { o = 0.95; } }
    if (sel && sel !== id) {
      const selInt = INTERNAS.has(sel);
      const cobre = CASCAS.has(id) || interna || id === 'placa' || id === 'olhais' || id === 'terminal-h2' || id === 'terminal-aterramento' || id === 'terminal-primario';
      if (sel === 'bornes') { a = 0.45; }
      else if (selInt && !corte && !aberto()) { if (id !== 'suporte') { o = id === 'oleo' ? 0 : 0.30; r = 1; } else a = 0.55; }
      else if (selInt && corte && cobre) { a = 0.62; if (id === 'oleo' && sel !== 'oleo') a = 0.45; }
      else a = 0.55;
    }
    return { o, r, a, h: sel === id ? 1 : S.passa === id && !sel ? 0.45 : 0 };
  }
  const chega = (x, y, k) => { const d = y - x; if (Math.abs(d) < 0.002) return y; return x + d * k; };
  function vestir(k) {
    let mexeu = false;
    const abreInt = S.vista !== 'externa' || A.corte > 0.01 || A.raio > 0.01 || A.explosao > 0.01 || INTERNAS.has(S.sel);
    for (const p of tp.pecas.values()) {
      const t = alvoPeca(p), q = p.v || (p.v = { o: 1, r: 0, a: 0, h: 0, qz: 1 });
      const qz = (S.vista === 'corte' && p.id !== 'fole' && /* na Figura 03 o fole aparece inteiro */ !(S.sel === p.id && (p.id === 'indicador-oleo' || p.id === 'bobinas' || p.id === 'nucleo')) ? (p.id === 'nucleo' && S.modo === 'funcionamento' ? 0.16 : 0) : 1);
      for (const [n, y] of [['o', t.o], ['r', t.r], ['a', t.a], ['h', t.h], ['qz', qz]]) { const x = chega(q[n], y, k); if (x !== q[n]) { q[n] = x; mexeu = true; } }
      const mostra = !INTERNAS.has(p.id) || abreInt || q.o < 0.98;
      for (const m of p.mats.values()) {
        const u = m.userData, op = u.op0 * q.o * (u.zona === 'quarto' ? q.qz : 1), transp = op < 0.985 || q.r > 0.01;
        m.opacity = op; if (m.transparent !== transp) { m.transparent = transp; m.needsUpdate = true; }
        m.depthWrite = !transp || (p.id === 'fole' && op > 0.7);
        const cortado = A.corte > 0.002 || A.explosao > 0.9 && false;
        m.visible = mostra && op > 0.012 && (!u.corte || cortado || (p.id === 'bobinas' || p.id === 'nucleo') && S.vista === 'corte');
        u.u.uRaio.value = q.r; u.u.uApaga.value = q.a; u.u.uRealce.value = p.id === 'placa' || p.id === 'bornes' ? 0 : q.h * 0.9;
      }
    }
    return mexeu;
  }
  function defeitos() { // quem recebe cada efeito
    const alvo = { sujeira: { isolador: 1, tanque: 0.55, domo: 0.35 }, oxidacao: { suporte: 1, olhais: 1, tanque: 0.35, 'terminal-aterramento': 0.8, 'terminal-primario': 0.7 }, vazamento: { tanque: 1, isolador: 1 } }[S.defeitoVis] || {};
    const tipo = { sujeira: 1, oxidacao: 2, vazamento: 3 }[S.defeitoVis] || 0;
    for (const p of tp.pecas.values()) for (const m of p.mats.values()) { m.userData.u.uDefTipo.value = tipo; if (m.name === 'concreto') { m.userData.u.uDef.value = 0; continue; } const parafuso = S.defeitoVis === 'oxidacao' && m.name === 'parafuso'; m.userData.u.uDef.value = (parafuso ? 1 : (S.defeitoVis === 'vazamento' && m.name === 'porcelana' ? 0 : alvo[p.id] || 0)) * A.defeito; }
  }
  // gotas e poça do vazamento
  const gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0075, 10, 8).scale(1, 1.35, 1), new THREE.MeshStandardMaterial({ color: 0x5a2c06, roughness: 0.05, metalness: 0.1 }), 7); gotas.raycast = () => {}; gotas.visible = false; gotas.frustumCulled = false; tp.raiz.add(gotas);
  const poca = new THREE.Mesh(new THREE.CircleGeometry(0.10, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1d0d02, roughness: 0.04, metalness: 0.15, transparent: true, opacity: 0.86 })); { const p = poca.geometry.attributes.position; for (let i = 1; i < p.count; i++) { const a = i / (p.count - 2) * Math.PI * 2, k = 1 + 0.16 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5); p.setX(i, p.getX(i) * k * 1.25); p.setZ(i, p.getZ(i) * k * 0.62); } } poca.position.set(0.05, 0.002, 0.245); poca.raycast = () => {}; poca.visible = false; tp.raiz.add(poca);
  const mg = new THREE.Matrix4(); let tGota = 0;
  function vaza(dt) {
    const v = S.defeitoVis === 'vazamento' ? A.defeito : 0; gotas.visible = poca.visible = v > 0.02 && A.explosao < 0.05; if (!gotas.visible) return;
    tGota += dt; poca.scale.setScalar(0.3 + 0.7 * v);
    for (let i = 0; i < 7; i++) { const f = (tGota * 0.55 + i / 7) % 1, a = 0.5 + i * 0.93, x = Math.cos(a) * 0.206, z = Math.abs(Math.sin(a)) * 0.206; const cai = Math.max(0, f - 0.45) / 0.55; mg.makeTranslation(x, 0.503 - cai * cai * 0.115, z); const s = Math.min(1, f * 2.4); mg.scale(v3(s, s, s)); gotas.setMatrixAt(i, mg); } gotas.instanceMatrix.needsUpdate = true;
  }

  // ---------- energia ----------
  const ligadoTP = () => (S.fluxo || S.modo === 'funcionamento') && S.fluxo !== false;
  const FQ = v3();
  function energia(dt) {
    const k = S.kV / 138, c = S.camadas;
    let anda = false;
    if (S.modo !== 'subestacao') {
      const on = ligadoTP() && S.kV > 0.5 && A.explosao < 0.04 && S.modo !== 'subestacao' && (S.vista !== 'externa' || true);
      const sel = S.sel && S.modo === 'peca';
      anda = flTP.atualizar(dt, (it) => {
        if (!on || !c[it.camada]) return 0; if (it.camada === 'magnetico' && S.vista === 'externa') return 0;
        const b = it.camada === 'secundario' ? 0.45 + 0.55 * S.carga : 0.5 + 0.5 * Math.min(1, k); return Math.min(1, b * Math.min(1, 0.25 + k)) * (sel ? 0.35 : 1);
      }, (it) => (calmo() ? 0 : it.camada === 'secundario' ? (0.25 + 1.1 * S.carga) * Math.min(1.2, k + 0.1) : it.camada === 'magnetico' ? 0.35 + 0.75 * k : (0.4 + 0.6 * k) * (0.75 + 0.35 * S.carga)));
      // o núcleo "acende" de leve com o fluxo
      const nu = on && c.magnetico && S.vista !== 'externa' ? 0.10 * k : 0; for (const m of tp.pecas.get('nucleo').mats.values()) { m.emissive.setHex(0x2b5fd9); m.emissiveIntensity = nu; }
      const co = on && c.primario && S.vista !== 'externa' ? 0.16 * k : 0; for (const m of tp.pecas.get('tubo-primario').mats.values()) { m.emissive.setHex(0xe0401a); m.emissiveIntensity = co; }
    } else {
      const t = se.trechos(), on = S.fluxo && S.kV > 0.5;
      anda = se.fluxo.atualizar(dt, (it) => {
        if (!on) return 0; if (it.camada === 'SEC') return t.T0 && c.secundario ? 0.45 + 0.55 * S.carga : 0; if (!c.primario) return 0; if (it.camada === 'antesRemota') return 0.9; return t[it.camada] ? 0.55 + 0.45 * Math.min(1, k) : 0;
      }, (it) => (calmo() ? 0 : it.camada === 'SEC' ? 0.4 + 0.9 * S.carga : 0.35 + 0.5 * k));
      // com tudo fechado a usina gera: a energia vai do transformador para a linha
      const gera = t.T2 ? -1 : 1; for (const it of se.fluxo.itens) if (it.camada !== 'SEC') it.u.uSentido.value = gera;
    }
    return anda;
  }
  const QUENTES = { 'terminal-primario': v3(-0.25, 1.84, 0.02), isolador: v3(0.05, 1.45, 0.17), tanque: v3(-0.1, 0.27, 0.27), 'caixa-secundaria': v3(-0.58, 0.23, 0.05), 'terminal-h2': v3(0.40, 0.112, 0), 'terminal-aterramento': v3(-0.105, 0.108, 0.30), domo: v3(-0.09, 2.2, 0.15) };

  // ---------- laço ----------
  let ant = performance.now(), fps = 60, janela = 0, quadros = 0, raf = 0;
  function passo(agora) {
    raf = requestAnimationFrame(passo);
    const real = (agora - ant) / 1000; ant = agora; if (!vivo || document.hidden || !container.clientWidth) return; // parado também na tela de equipamentos
    const dt = Math.min(0.06, real);
    let anda = false;
    // valores animados
    const inst = calmo(), k = inst ? 1 : 1 - Math.exp(-dt * 5.5);
    const V = { corte: S.vista === 'corte' ? 1 : 0, raio: S.vista === 'raiox' ? 1 : 0, explosao: S.explosao, porta: S.porta || S.sel === 'bornes' && S.modo !== 'subestacao' ? 1 : 0, nivel: S.nivel, termo: S.termo ? 1 : 0, quente: S.termo && S.quente ? 1 : 0, defeito: S.defeito && S.defeito === S.defeitoVis ? 1 : 0 };
    let mec = false;
    for (const n in V) { const x = chega(A[n], V[n], k); if (x !== A[n]) { A[n] = x; anda = true; if (['corte', 'explosao', 'porta', 'nivel'].includes(n)) mec = true; } }
    if (S.defeito !== S.defeitoVis && A.defeito < 0.03) { S.defeitoVis = S.defeito; anda = true; }
    if (mec) { Object.assign(tp.est, { corte: A.corte, explosao: A.explosao, porta: A.porta, nivel: A.nivel }); tp.aplicar(); sombra = true; }
    comum.uTermo.value = A.termo; comum.uQuente.value.w = A.quente;
    if (S.quente) { const id = S.quente === 'tp' ? 'terminal-primario' : S.quente, p = QUENTES[id] || (tp.ancoras[id] && tp.ancoras[id].p); if (S.modo !== 'subestacao' && p) { FQ.copy(p).applyMatrix4(tp.ancoras[id].b.g.matrixWorld); } else if (se) { const e = se.ancoras[id] || (p ? FQ.set(-10.2 + p.x, 2.35 + p.y, 3 + p.z) : null); if (e) FQ.copy(e); } comum.uQuente.value.set(FQ.x, FQ.y, FQ.z, A.quente); }
    if (S.termo || S.defeito === 'vazamento') { comum.uTempo.value += dt * 0.7; anda = !calmo() || anda; }

    if (S.modo !== 'subestacao') { if (vestir(k)) { anda = true; if (S.vista !== 'raiox') sombra = true; } defeitos(); vaza(calmo() ? 0 : dt); }
    else {
      let mv = false; for (const n in se.man) { const y = se.alvo[n] ? 1 : 0, d = y - se.man[n]; if (d) { se.man[n] = inst ? y : Math.abs(d) < 0.01 ? y : se.man[n] + Math.sign(d) * Math.min(Math.abs(d), dt * (n === 'd52' ? 3.4 : 0.75)); mv = true; } }
      if (mv) { se.aplicar(); sombra = true; anda = true; }
      for (const e of se.eq.values()) {
        const sel = S.sel, h = sel === e.id ? 0.85 : S.passa === e.id && !sel ? 0.4 : 0, a = sel && sel !== e.id && PECA_EQ.has(sel) ? 0.5 : 0, h1 = chega(e.realce, h, k), a1 = chega(e.apaga, a, k);
        if (h1 !== e.realce || a1 !== e.apaga) { e.realce = h1; e.apaga = a1; anda = true; for (const m of e.mats.values()) { m.userData.u.uRealce.value = h1; m.userData.u.uApaga.value = a1; } }
      }
      const mt = chega(se.malhaT.opacity, S.sel === 'malha-terra' ? 0.95 : 0, k); if (mt !== se.malhaT.opacity) { se.malhaT.opacity = mt; anda = true; } se.malhaT.userData.o.visible = mt > 0.01;
    }
    if (energia(dt)) anda = true;
    if (viagem) {
      viagem.t = Math.min(1, viagem.t + dt / viagem.dur); const e = suave(viagem.t), { e0, e1, a0, a1 } = viagem;
      ctl.target.lerpVectors(a0, a1, e); camera.position.setFromSpherical(new THREE.Spherical(e0.radius * Math.pow(e1.radius / e0.radius, e), e0.phi + (e1.phi - e0.phi) * e, e0.theta + (e1.theta - e0.theta) * e)).add(ctl.target);
      camera.lookAt(ctl.target); if (viagem.t >= 1) viagem = null; anda = true; ctl.enabled = true;
    }
    ctl.autoRotate = S.rotacao && !viagem && !calmo() && !S.gesto; ctl.autoRotateSpeed = 0.9; if (ctl.autoRotate) anda = true;
    if (!viagem) ctl.update(dt);
    if (anda) acordar(2);
    if (sujo <= 0) return; sujo--;
    desenhar();
    // qualidade automática
    if (real < 0.5) { janela += real; quadros++; }
    if (janela > 1.2) { fps = quadros / janela; janela = 0; quadros = 0; if (!prTravado && fps < 26 && pr > 0.85) { pr = Math.max(0.85, pr * 0.8); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); acordar(); } }
  }
  const pv = v3();
  function silhueta() { // extremos do TP na tela, para as colunas de rótulos
    let a = 1e9, b = -1e9; const e = A.explosao, pts = [[-0.22, 0.3, 0.3], [0.38, 0.1, 0.2], [0.38, 0.1, -0.2], [-0.62, 0.2, 0.2], [-0.62, 0.2, -0.2], [0.2, 2.2, 0], [-0.4, 1.83, 0], [0.62 * e, 0.6, 0], [-0.62 * e, 0.6, 0]];
    for (const p of pts) { pv.set(p[0], p[1] + ALT_BASE, p[2]).project(camera); const x = (pv.x * 0.5 + 0.5) * W; a = Math.min(a, x); b = Math.max(b, x); } pv.set(0, 1.5, 0).project(camera); return { esq: a, dir: b, eixo: (pv.x * 0.5 + 0.5) * W };
  }
  function desenhar() {
    const c = cenaAtiva();
    if (sombra) { renderer.shadowMap.needsUpdate = true; sombra = false; }
    renderer.render(c, camera); triangulos = renderer.info.render.triangles;
    camera.updateMatrixWorld(); dirCam.copy(camera.position).sub(ctl.target).normalize();
    rot.atualizar({ ligado: S.rotulos, chave: S.modo === 'subestacao' ? 'se' : 'tp', camera, W, H, m: S.m, sel: S.sel, borda: S.modo === 'subestacao' ? null : silhueta() });
  }

  // ---------- toque e clique ----------
  const raio = new THREE.Raycaster(), pt = new THREE.Vector2(); let ini = null, ultPassa = 0;
  function acha(ev) {
    const r = renderer.domElement.getBoundingClientRect(); pt.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); raio.setFromCamera(pt, camera);
    if (S.modo === 'subestacao') { const h = raio.intersectObjects([...se.eq.values()].flatMap((e) => e.malhas), false)[0]; return h ? h.object.userData.id : null; }
    const l = []; for (const p of tp.pecas.values()) { if (p.v && p.v.o < 0.35 && S.sel !== p.id) continue; for (const m of p.malhas) { const mm = Array.isArray(m.material) ? m.material[0] : m.material; if (mm.visible && mm.opacity > 0.3) l.push(m); } }
    const hs = raio.intersectObjects(l, false); if (!hs.length) return null;
    if (S.vista === 'raiox') { const i = hs.find((h) => INTERNAS.has(h.object.userData.id) && !['oleo', 'isolacao-papel'].includes(h.object.userData.id)); if (i) return i.object.userData.id; }
    return hs[0].object.userData.id;
  }
  const el = renderer.domElement;
  const baixo = (e) => { ini = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; };
  const cima = (e) => { if (!ini || ini.id !== e.pointerId) return; const d = Math.hypot(e.clientX - ini.x, e.clientY - ini.y), t = performance.now() - ini.t; ini = null; if (d < 8 && t < 600) { const id = acha(e); aoClicar(id, S.modo === 'subestacao' ? 'equipamento' : 'peca'); } };
  const move = (e) => { if (e.pointerType === 'touch' || e.buttons || performance.now() - ultPassa < 60) return; ultPassa = performance.now(); const id = acha(e); if (id !== S.passa) { S.passa = id; el.style.cursor = id ? 'pointer' : 'grab'; acordar(); aoPassar(id, S.modo === 'subestacao' ? 'equipamento' : 'peca'); } };
  const sai = () => { if (S.passa) { S.passa = null; acordar(); aoPassar(null, S.modo === 'subestacao' ? 'equipamento' : 'peca'); } };
  el.addEventListener('pointerdown', baixo); el.addEventListener('pointerup', cima); el.addEventListener('pointermove', move); el.addEventListener('pointerleave', sai); el.addEventListener('pointercancel', () => { ini = null; });
  const visib = () => { ant = performance.now(); acordar(); }; document.addEventListener('visibilitychange', visib);

  function redimensionar() {
    const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return; const primeiro = W === 1;
    const ant0 = W / H; W = w; H = h; renderer.setSize(W, H, false); projetar();
    if (primeiro) voar(geral(), false); else if (Math.abs(ant0 - W / H) > 0.02) reenquadrar(false); acordar(); desenhar();
  }
  const ro = new ResizeObserver(redimensionar);

  let trocaN = 0, alvoModo = 'peca', depois = null;
  const reenquadrar = (animar = true) => { const q = S.foco && quadroDe(S.foco); if (q) voar(q, animar, 0.5); else voar(geral(S.modo === 'subestacao' ? null : camera.position.clone().sub(ctl.target)), animar, 0.5); };
  const api = {
    /** entao(): chamada quando a troca de cena termina (na hora, se já estiver nela) */
    irPara(modo, { animar = true, entao = null } = {}) {
      if (!['peca', 'funcionamento', 'subestacao'].includes(modo)) return;
      if (modo === alvoModo) { if (alvoModo !== S.modo) depois = entao; else if (entao) entao(); return; }
      alvoModo = modo; depois = entao;
      if (modo === S.modo) { trocaN++; veu.style.opacity = 0; const f = depois; depois = null; if (f) f(); return; }
      const muda = (modo === 'subestacao') !== (S.modo === 'subestacao'), n = ++trocaN;
      const ir = () => {
        if (n !== trocaN) return;
        if (modo === 'subestacao') montarSE();
        S.modo = modo; S.sel = null; S.foco = null; S.passa = null;
        if (modo === 'funcionamento') { S.fluxo = true; if (S.vista === 'externa') S.vista = 'corte'; S.explosao = 0; }
        if (modo === 'subestacao') S.fluxo = true;
        if (modo === 'peca') S.fluxo = false;
        limites(); sombra = true; voar(geral(), animar && !muda);
        if (muda && animar && !calmo()) { const q = geral(), d = q.pos.clone().sub(q.alvo); camera.position.copy(q.alvo).addScaledVector(d, modo === 'subestacao' ? 1.35 : 1.15); voar(q, true, 1.6); }
        acordar(); const f = depois; depois = null; if (f) f();
      };
      if (muda && animar && !calmo()) { veu.style.opacity = 1; setTimeout(() => { ir(); if (vivo) desenhar(); requestAnimationFrame(() => { veu.style.opacity = 0; }); }, 290); } else ir();
    },
    definirVista(v) {
      if (!['externa', 'corte', 'raiox'].includes(v)) return; const mudou = v !== S.vista; S.vista = v; sombra = true;
      if (mudou && S.modo !== 'subestacao' && v === 'corte') { const c = viagem ? viagem.a1.clone() : ctl.target.clone(), d = viagem ? v3(0, 0, 0).setFromSpherical(viagem.e1) : camera.position.clone().sub(c), hor = v3(d.x, 0, d.z).normalize(); if (hor.dot(FRENTE_CORTE) < 0.72) voar({ alvo: c, pos: c.clone().addScaledVector(DIR.corte.clone().normalize(), d.length()) }); }
      acordar();
    },
    definirExplosao(x) { const y = lim(x, 0, 1); if (y === S.explosao) return; S.explosao = y; if (S.modo !== 'subestacao') reenquadrar(); acordar(); },
    selecionar(id) { S.sel = id && (tp.pecas.has(id) || PECA_EQ.has(id)) ? id : null; sombra = true; acordar(); },
    focar(id) { S.foco = id || null; if (!id) { voar(geral()); return; } const q = quadroDe(id); if (q) voar(q); },
    /** giro (rad) e zoom (fator) para teclado e botões */
    mover(dx = 0, dy = 0, zoom = 1) { const e = new THREE.Spherical().setFromVector3((viagem ? v3(0, 0, 0).setFromSpherical(viagem.e1) : camera.position.clone().sub(ctl.target))); e.theta += dx; e.phi = lim(e.phi + dy, ctl.minPolarAngle + 0.02, ctl.maxPolarAngle - 0.02); e.radius = lim(e.radius * zoom, ctl.minDistance, ctl.maxDistance); const a = viagem ? viagem.a1.clone() : ctl.target.clone(); voar({ alvo: a, pos: a.clone().add(v3(0, 0, 0).setFromSpherical(e)) }, true, 0.28); },
    definirRotulos(b) { S.rotulos = !!b; acordar(); },
    definirCaixaAberta(b) { S.porta = !!b; acordar(); },
    definirTensao(k) { S.kV = lim(k, 0, 170); if (se) se.painel.desenhar(S.kV, se.trechos(), se.alvo); acordar(); },
    definirCarga(c) { S.carga = lim(c, 0, 1); acordar(); },
    definirFluxo(b) { S.fluxo = !!b; acordar(); },
    definirCamadaFluxo(c = {}) { for (const n of ['primario', 'magnetico', 'secundario']) if (n in c) S.camadas[n] = !!c[n]; acordar(); },
    definirNivelOleo(x) { S.nivel = lim(x, 0, 1); acordar(); },
    definirManobra(m = {}) { montarSE(); for (const n of ['cRemota', 'd52', 's891', 't891']) if (n in m) se.alvo[n] = !!m[n]; se.aplicar(); se.painel.desenhar(S.kV, se.trechos(), se.alvo); acordar(); return api.estado().manobra; },
    definirTermovisor(b) { S.termo = !!b; acordar(); },
    definirPontoQuente(id) { S.quente = id || null; if (!id) A.quente = 0; acordar(); },
    definirDefeito(id) { S.defeito = ['vazamento', 'sujeira', 'oxidacao'].includes(id) ? id : null; acordar(); },
    definirRotacao(b) { S.rotacao = !!b; acordar(); },
    reiniciarCamera(animar = true) { S.foco = null; voar(geral(), animar); },
    definirMargens(m = {}) { const antes = JSON.stringify(S.m); for (const n of ['top', 'right', 'bottom', 'left']) if (n in m) S.m[n] = Math.max(0, +m[n] || 0); if (antes === JSON.stringify(S.m)) return; projetar(); reenquadrar(!S.pronto ? false : true); acordar(); },
    estado() { const t = se && se.trechos(); return { modo: S.modo, vista: S.vista, selecionado: S.sel, triangulos, fps: Math.round(fps), explosao: S.explosao, tensao: S.kV, carga: S.carga, manobra: se ? { ...se.alvo, energizado: { linha: t.T0, aposSeccionadora: t.T1, aposDisjuntor: t.T2 }, tpEnergizado: t.T0 && S.kV > 0, conflito: t.conflito } : null }; },
    destruir() {
      vivo = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', visib); ctl.dispose(); rot.destruir(); veu.remove();
      for (const c of [est.cena, patio && patio.cena]) if (c) c.traverse((o) => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { for (const n in m) if (m[n] && m[n].isTexture) m[n].dispose(); m.dispose(); } });
      renderer.dispose(); renderer.domElement.remove();
    },
  };
  limites(); ro.observe(container); redimensionar(); raf = requestAnimationFrame(passo);
  requestAnimationFrame(() => requestAnimationFrame(() => { S.pronto = true; aoPronto(); }));
  return api;
}
