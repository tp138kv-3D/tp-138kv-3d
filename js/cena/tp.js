// Transformador de Potencial Indutivo 138 kV, modelado sobre a Figura 03 (corte) e a Figura 01 (foto) do procedimento.
// Origem no centro da base (sola dos pés). Altura total 2,31 m. Terminal primário e caixa em -X, bucha H2 em +X, visor em +Z.
import * as THREE from 'three';
import { TAU, v3, revolver, revolverDividido, bobina, caixa, caixaMacia, parafuso, cilindro, torno, tubo, barra, por, juntar, perfilSaias, retArred } from './geometria.js';
import { material, texturaPlaca, texturaVisor, tela, remendar } from './materiais.js';

export const NUMEROS = { domo: 1, fole: 2, 'indicador-oleo': 3, 'terminal-primario': 4, isolador: 5, oleo: 6, 'tubo-primario': 7, 'isolacao-papel': 8, tanque: 9, olhais: 10, 'caixa-secundaria': 11, 'terminal-h2': 12, 'terminal-aterramento': 13, bobinas: 14, nucleo: 15 };
export const NOMES = { domo: 'Domo', fole: 'Fole metálico', 'indicador-oleo': 'Indicador de nível', 'terminal-primario': 'Terminal primário', isolador: 'Isolador de porcelana', oleo: 'Óleo isolante', 'tubo-primario': 'Tubo primário', 'isolacao-papel': 'Isolação de papel', tanque: 'Tanque', olhais: 'Olhais', 'caixa-secundaria': 'Caixa secundária', 'terminal-h2': 'Terminal H2', 'terminal-aterramento': 'Aterramento', bobinas: 'Bobinas', nucleo: 'Núcleo', placa: 'Placa', bornes: 'Bornes', suporte: 'Suporte' };
export const INTERNAS = new Set(['fole', 'oleo', 'tubo-primario', 'isolacao-papel', 'bobinas', 'nucleo']);
export const CASCAS = new Set(['domo', 'isolador', 'tanque', 'caixa-secundaria', 'indicador-oleo']);

const s = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function criarTP({ detalhe = 'alto' } = {}) {
  const alto = detalhe === 'alto';
  const SEG = alto ? 96 : 24;
  const raiz = new THREE.Group(); raiz.name = 'tp';
  const pecas = new Map(), blocos = [];

  const pecaDe = (id) => { if (!pecas.has(id)) pecas.set(id, { id, mats: new Map(), malhas: [], opac: 1, alvo: 1, realce: 0 }); return pecas.get(id); };
  const mat = (id, nome, zona) => {
    const p = pecaDe(id), k = `${nome.uuid || nome}|${zona}`;
    if (!p.mats.has(k)) { const m = typeof nome === 'string' ? material(nome) : nome; m.userData.zona = zona; m.userData.corte = m.name.startsWith('corte'); m.userData.op0 = m.opacity; p.mats.set(k, m); }
    return p.mats.get(k);
  };
  class Bloco {
    constructor(id, desloca = () => [0, 0, 0]) {
      this.id = id; this.desloca = desloca;
      this.g = new THREE.Group(); this.fixo = new THREE.Group(); this.quarto = new THREE.Group();
      this.g.add(this.fixo, this.quarto); raiz.add(this.g); blocos.push(this); pecaDe(id);
    }
    malha(geo, m, zona = 'fixo', pai = null, sub = null) {
      const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; o.userData.id = this.id; if (sub) o.userData.sub = sub;
      (pai || this[zona]).add(o); pecas.get(this.id).malhas.push(o); return o;
    }
    add(geo, nome, zona = 'fixo', pai = null, sub = null) { return this.malha(geo, mat(this.id, nome, zona), zona, pai, sub); }
    /** revolução com quarto removível */
    rev(perfil, nome, corte, op = {}, pai = null) {
      const d = revolverDividido(perfil, { seg: op.seg || SEG, folga: op.folga || 0 });
      const r = [];
      for (const z of ['fixo', 'quarto']) r.push(this.malha(d[z], [mat(this.id, nome, z), mat(this.id, corte, z)], z, pai ? pai[z] : null, op.sub));
      return r;
    }
    /** parafusos espalhados; os que caem no quarto cortado vão com ele */
    parafusos(lista, { r = 0.011, h = 0.009, baixo = false, porca = false, nome = 'parafuso' } = {}) {
      if (!alto) return;
      const L = { fixo: [], quarto: [] };
      for (const [x, y, z, inv] of lista) L[x > 1e-4 && z > 1e-4 ? 'quarto' : 'fixo'].push(por(parafuso(r, h, porca), x, y, z, inv || baixo ? Math.PI : 0, x * 9 + z * 5, 0));
      for (const z of ['fixo', 'quarto']) if (L[z].length) this.add(juntar(L[z]), nome, z);
    }
  }
  const roda = (n, r, y, f0 = 0, inv = false) => Array.from({ length: n }, (_, i) => { const a = f0 + (i / n) * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r, inv]; });

  // ---------- suporte ----------
  const sup = new Bloco('suporte');
  if (alto) {
    sup.add(caixaMacia(0.86, 0.018, 0.6, 0.02, 0.003, 'y').translate(0, -0.009, 0), 'galvanizado');
    const L = [];
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      L.push(caixa(x * 0.17 - 0.03, -0.5, z * 0.17 - 0.004 + z * 0.026, x * 0.17 + 0.03, -0.018, z * 0.17 + 0.004 + z * 0.026));
      L.push(caixa(x * 0.17 - 0.004 + x * 0.026, -0.5, z * 0.17 - 0.03, x * 0.17 + 0.004 + x * 0.026, -0.018, z * 0.17 + 0.03));
    }
    for (const z of [-1, 1]) L.push(barra(v3(-0.17, -0.47, z * 0.2), v3(0.17, -0.05, z * 0.2), 0.012, 4), barra(v3(0.17, -0.47, z * 0.2), v3(-0.17, -0.05, z * 0.2), 0.012, 4));
    for (const x of [-1, 1]) L.push(barra(v3(x * 0.2, -0.47, -0.17), v3(x * 0.2, -0.05, 0.17), 0.012, 4), barra(v3(x * 0.2, -0.47, 0.17), v3(x * 0.2, -0.05, -0.17), 0.012, 4));
    L.push(caixa(-0.27, -0.515, -0.27, 0.27, -0.5, 0.27));
    sup.add(juntar(L), 'galvanizado');
    sup.add(caixaMacia(0.72, 0.035, 0.72, 0.02, 0.006, 'y').translate(0, -0.5325, 0), 'concreto');
    sup.parafusos([[-0.24, -0.5, -0.24], [0.24, -0.5, -0.24], [-0.24, -0.5, 0.24], [0.24, -0.5, 0.24]].map((p) => [p[0], p[1], p[2]]), { r: 0.016, h: 0.014, porca: true });
  }

  // ---------- 9 tanque ----------
  const sobe = (y, x0 = 0, x1 = 0.62) => (t) => [0, y * s(x0, x1, t), 0];
  const tq = new Bloco('tanque', sobe(0.1));
  tq.rev([[0, 0.030], [0.165, 0.030, 1], [0.185, 0.036, 1], [0.196, 0.052, 1], [0.201, 0.176, 1], [0.236, 0.184, 1], [0.256, 0.192, 1], [0.262, 0.206, 1], [0.266, 0.326, 1], [0.270, 0.333, 1], [0.300, 0.334, 0.95], [0.300, 0.354, 0.95],
    [0.249, 0.354, 1], [0.247, 0.208, 1], [0.186, 0.190, 1], [0.181, 0.066, 1], [0.165, 0.048, 1], [0, 0.048]], 'fundido', 'corteMetal');
  const pe = (x0, x1, z0, z1, xs) => juntar([
    caixaMacia(x1 - x0, 0.172, z1 - z0, 0.012, 0.005, 'y').translate((x0 + x1) / 2, 0.106, (z0 + z1) / 2),
    caixaMacia(xs > 0 ? 0.375 - x0 : x1 + 0.375, 0.026, z1 - z0 + 0.012, 0.012, 0.004, 'y').translate(xs > 0 ? (0.375 + x0) / 2 : (x1 - 0.375) / 2, 0.013, (z0 + z1) / 2)]);
  tq.add(juntar([pe(-0.257, -0.046, 0.165, 0.257, -1), pe(0.046, 0.257, -0.257, -0.165, 1), pe(-0.257, -0.165, -0.257, -0.165, -1)]), 'fundido');
  tq.add(pe(0.165, 0.257, 0.165, 0.257, 1), 'fundido', 'quarto');
  tq.add(cilindro(0.05, 0.095, 0.243, 0.112, 0, 'x', 32), 'fundido');
  tq.parafusos([[-0.32, 0.026, 0.21], [-0.32, 0.026, -0.21], [0.32, 0.026, -0.21], [0.32, 0.026, 0.21]], { r: 0.017, h: 0.014, porca: true });
  // tampa com pescoço
  const tp2 = new Bloco('tanque', sobe(1.02));
  tp2.rev([[0.300, 0.357, 0.95], [0.300, 0.377, 0.95], [0.266, 0.381, 0.95], [0.236, 0.392, 0.8], [0.206, 0.411, 0.5], [0.180, 0.437, 0.2], [0.164, 0.467, 0], [0.156, 0.500, 0], [0.156, 0.509, 0], [0.205, 0.509, 0], [0.205, 0.526, 0],
    [0.118, 0.526, 0], [0.120, 0.472, 0], [0.136, 0.440, 0], [0.166, 0.414, 0.2], [0.203, 0.394, 0.5], [0.242, 0.374, 0.9], [0.249, 0.357, 1]], 'fundido', 'corteMetal');
  const bt = []; for (const a of [-0.19, -0.065, 0.065, 0.19]) for (const q of [-0.284, 0.284]) bt.push([a, 0.377, q], [q, 0.377, a]);
  tp2.parafusos(bt, { r: 0.011, h: 0.010 });
  tq.parafusos(bt.map((b) => [b[0], 0.334, b[2]]), { baixo: true, r: 0.011, h: 0.010, porca: true });
  tq.rev([[0.252, 0.3545, 1], [0.297, 0.3545, 0.95], [0.297, 0.3568, 0.95], [0.252, 0.3568, 1]], 'borracha', 'corteMetal');

  // ---------- 10 olhais ----------
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const o = new Bloco('olhais', (t) => { const y = 1.02 * s(0, 0.62, t), l = 0.16 * s(0.5, 1, t); return [x * l, y, z * l]; });
    const zona = x > 0 && z > 0 ? 'quarto' : 'fixo';
    const gx = [new THREE.TorusGeometry(0.031, 0.0095, alto ? 14 : 6, alto ? 36 : 12).translate(0, 0.053, 0), cilindro(0.016, 0.014, 0, 0.007, 0, 'y', 18, 0.012), cilindro(0.010, 0.075, 0, -0.03, 0, 'y', 12)];
    if (alto) gx.push(por(parafuso(0.015, 0.012), 0, -0.043, 0, Math.PI));
    o.add(juntar(gx).translate(x * 0.262, 0.377, z * 0.262), 'usinado', zona);
  }

  // ---------- 5 isolador ----------
  const iso = new Bloco('isolador', sobe(2.35));
  const ext = perfilSaias({ rNucleo: 0.120, rGrande: 0.193, rPequena: 0.170, y0: 0.529, y1: 1.789, yPrim: 0.752, yUlt: 1.553, n: 17 });
  iso.rev([...ext, [0.098, 1.789], [0.098, 0.529]], 'porcelana', 'cortePorcelana');
  iso.rev([[0.1202, 0.529], [0.205, 0.529], [0.205, 0.545], [0.156, 0.547], [0.147, 0.556], [0.146, 0.652], [0.141, 0.660], [0.1202, 0.664]], 'fundido', 'corteMetal');
  iso.rev([[0.1202, 1.789], [0.200, 1.789], [0.200, 1.773], [0.156, 1.770], [0.147, 1.761], [0.146, 1.662], [0.141, 1.654], [0.1202, 1.650]], 'fundido', 'corteMetal');
  iso.rev([[0.0365, 1.792], [0.210, 1.792], [0.214, 1.796], [0.214, 1.811], [0.210, 1.815], [0.0365, 1.815]], 'usinado', 'corteMetal');
  iso.parafusos([...roda(12, 0.180, 0.545, 0.13)], { r: 0.013, h: 0.012 });
  tp2.parafusos([...roda(12, 0.180, 0.509, 0.13, true)], { r: 0.013, h: 0.012, porca: true });
  iso.parafusos([...roda(8, 0.178, 1.773, 0.2, true)], { r: 0.012, h: 0.011, porca: true });

  // ---------- 4 terminal primário ----------
  const tprim = new Bloco('terminal-primario', (t) => [-0.24 * s(0.6, 1, t), 2.35 * s(0, 0.62, t), 0]);
  {
    const sh = new THREE.Shape(); sh.moveTo(-0.225, -0.045); sh.lineTo(-0.41, -0.045); sh.lineTo(-0.418, -0.037); sh.lineTo(-0.418, 0.037); sh.lineTo(-0.41, 0.045); sh.lineTo(-0.225, 0.045); sh.closePath();
    for (const x of [-0.392, -0.342]) for (const y of [-0.022, 0.022]) { const h = new THREE.Path(); h.absarc(x, y, 0.0072, 0, TAU, true); sh.holes.push(h); }
    const b = new THREE.ExtrudeGeometry(sh, { depth: 0.009, bevelEnabled: true, bevelSize: 0.001, bevelThickness: 0.001, bevelSegments: 1, curveSegments: 16 }); b.rotateX(Math.PI / 2); b.translate(0, 1.834, 0);
    const mis = new THREE.Shape(); mis.moveTo(-0.209, 1.785); mis.lineTo(-0.232, 1.785); mis.lineTo(-0.250, 1.800); mis.lineTo(-0.285, 1.824); mis.lineTo(-0.209, 1.824); mis.closePath();
    const mg = new THREE.ExtrudeGeometry(mis, { depth: 0.066, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 }); mg.translate(0, 0, -0.033);
    tprim.add(juntar([b, mg]), 'usinado');
    if (alto) tprim.add(juntar([por(parafuso(0.009, 0.008), -0.245, 1.834, 0.02), por(parafuso(0.009, 0.008), -0.245, 1.834, -0.02)]), 'parafuso');
  }

  // ---------- 2 fole ----------
  const fole = new Bloco('fole', sobe(2.60));
  fole.rev([[0.045, 1.816], [0.150, 1.816], [0.150, 1.828], [0.117, 1.830], [0.117, 1.886], [0.113, 1.886], [0.113, 1.824], [0.045, 1.824]], 'inox', 'corteMetal');
  const mola = { fixo: new THREE.Group(), quarto: new THREE.Group() }, topo = { fixo: new THREE.Group(), quarto: new THREE.Group() };
  for (const z of ['fixo', 'quarto']) { mola[z].position.y = 1.886; fole[z].add(mola[z], topo[z]); }
  {
    const on = 11, H = 0.2, e = [], i = [], N = on * (alto ? 10 : 4);
    for (let k = 0; k <= N; k++) { const f = k / N, r = 0.128 - 0.0155 * Math.cos(f * on * TAU); e.push([r, f * H]); i.unshift([r - 0.003, f * H]); }
    fole.rev([...e, ...i], 'inox', 'corteMetal', {}, mola);
    fole.rev([[0, 2.136], [0.113, 2.136], [0.113, 2.086], [0.117, 2.086], [0.117, 2.132], [0.140, 2.134], [0.140, 2.146], [0, 2.148]], 'inox', 'corteMetal', {}, topo);
  }
  // ---------- 6 óleo ----------
  const papelExt = [[0.074, 0.548], [0.066, 0.646], [0.058, 0.773], [0.0525, 0.915], [0.0535, 0.985], [0.0475, 1.09], [0.046, 1.14], [0.0415, 1.20], [0.0405, 1.63]];
  const papelBaixo = [[0.163, 0.372], [0.163, 0.392], [0.152, 0.418], [0.128, 0.447], [0.110, 0.478], [0.087, 0.518]];
  const ol = new Bloco('oleo', sobe(2.05));
  ol.rev([[0.0975, 0.53], [0.0975, 1.788], [0.0362, 1.788], [0.0362, 1.632], ...[...papelExt].reverse().map((p) => [p[0] + 0.0004, p[1]]), [0.082, 0.53]], 'oleo', 'corteOleo', { folga: 0.006 });
  const olp = new Bloco('oleo', sobe(1.02));
  olp.rev([[0.1172, 0.5285], [0.0825, 0.5285], [0.0875, 0.518], [0.1105, 0.478], [0.1285, 0.447], [0.1525, 0.418], [0.1635, 0.392], [0.1635, 0.357], [0.246, 0.357, 1], [0.240, 0.373, 0.9], [0.201, 0.393, 0.5], [0.165, 0.413, 0.2], [0.135, 0.439, 0], [0.119, 0.471, 0]], 'oleo', 'corteOleo', { folga: 0.006 });
  const olt = new Bloco('oleo', sobe(0.1));
  olt.rev([[0, 0.049], [0.163, 0.049, 1], [0.180, 0.067, 1], [0.185, 0.191, 1], [0.246, 0.209, 1], [0.246, 0.3535, 1], [0, 0.3535]], 'oleo', 'corteOleo', { folga: 0.012 });
  const olf = new Bloco('oleo', sobe(2.60));
  const oleoFole = { fixo: new THREE.Group(), quarto: new THREE.Group() };
  for (const z of ['fixo', 'quarto']) { oleoFole[z].position.y = 1.826; olf[z].add(oleoFole[z]); }
  olf.rev([[0, 0], [0.1085, 0], [0.1085, 0.31], [0, 0.31]], 'oleo', 'corteOleo', { folga: 0.01 }, oleoFole);

  // ---------- 7 tubo primário ----------
  const tb = new Bloco('tubo-primario', sobe(1.12));
  tb.rev([[0.0345, 0.452], [0.0345, 1.848], [0.0325, 1.852], [0.0265, 1.852], [0.0265, 0.452]], 'tubo', 'corteMetal', { seg: 48 });
  // ---------- 8 isolação de papel e óleo ----------
  const pp = new Bloco('isolacao-papel', sobe(0.62));
  pp.rev([[0.0355, 0.449], [0.088, 0.449], [0.098, 0.4385], [0.151, 0.372], ...papelBaixo, ...papelExt, [0.0355, 1.632]], 'papel', 'cortePapel');
  const pb = new Bloco('isolacao-papel', sobe(0.36));
  pb.rev([[0, 0.052], [0.098, 0.052], [0.140, 0.082], [0.170, 0.128], [0.172, 0.158], [0.156, 0.158], [0.151, 0.150], [0.098, 0.0875], [0.088, 0.077], [0, 0.077]], 'papel', 'cortePapel');

  // ---------- 14 bobinas ----------
  const bo = new Bloco('bobinas', sobe(0.42));
  {
    const CY = 0.2625, OP = { a: 0.0725, b: 0.0495, cy: CY, arco: alto ? 10 : 4 };
    const enrola = (d0, d1, x0, x1, nome, corte, sub) => {
      // três blocos: metade -X inteira, +X/fundo fixa, +X/frente removível
      const E = perfilBobina(d0, d1, x0, x1, -1), D = perfilBobina(d0, d1, x0, x1, 1);
      bo.malha(bobina(E, OP), [mat('bobinas', nome, 'fixo'), mat('bobinas', corte, 'fixo')], 'fixo', null, sub);
      bo.malha(bobina(D, { ...OP, metade: true }), [mat('bobinas', nome, 'fixo'), mat('bobinas', corte, 'fixo')], 'fixo', null, sub);
      const q = bobina(D, { ...OP, metade: true }); q.scale(1, 1, -1);
      const id = q.index.array; for (let i = 0; i < id.length; i += 3) { const t = id[i]; id[i] = id[i + 1]; id[i + 1] = t; }
      bo.malha(q, [mat('bobinas', nome, 'quarto'), mat('bobinas', corte, 'quarto')], 'quarto', null, sub);
      // face de corte em x=0 (vista de +X) da metade esquerda
      const f = bobina([[d0, -0.0006], [d1, -0.0006], [d1, 0.0002], [d0, 0.0002]], { ...OP, metade: true }); f.scale(1, 1, -1);
      const fi = f.index.array; for (let i = 0; i < fi.length; i += 3) { const t = fi[i]; fi[i] = fi[i + 1]; fi[i + 1] = t; }
      const u = f.attributes.uv, p = f.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getZ(i), p.getY(i));
      f.clearGroups(); bo.add(f, corte, 'fixo', null, sub);
    };
    enrola(0.0025, 0.0065, 0.152, 0.152, 'presspahn', 'presspahn', 'isolante');
    enrola(0.0075, 0.0195, 0.146, 0.146, 'sec2', 'corteSec2', 'secundario2');
    enrola(0.0215, 0.0335, 0.146, 0.146, 'sec1', 'corteSec1', 'secundario1');
    enrola(0.0350, 0.0390, 0.150, 0.150, 'presspahn', 'presspahn', 'isolante');
    enrola(0.0400, 0.1050, 0.144, 0.085, 'primario', 'cortePrimario', 'primario');
  }
  // ---------- 15 núcleo ----------
  {
    const Y0 = 0.1925, Y1 = 0.3325;
    for (const l of [-1, 1]) {
      const nu = new Bloco('nucleo', (t) => [l * 0.36 * s(0.56, 1, t), 0.42 * s(0, 0.62, t), 0]);
      const cx = (x0, x1, z0, z1, zona) => nu.add(caixa(Math.min(l * x0, l * x1), Y0, z0, Math.max(l * x0, l * x1), Y1, z1), 'nucleo', zona);
      cx(0, 0.235, -0.047, 0, 'fixo'); cx(0, 0.235, 0, 0.047, l > 0 ? 'quarto' : 'fixo');
      cx(0.165, 0.235, -0.243, -0.047, 'fixo'); cx(0.165, 0.235, 0.047, 0.243, l > 0 ? 'quarto' : 'fixo');
      cx(0, 0.165, -0.243, -0.173, 'fixo'); cx(0, 0.165, 0.173, 0.243, l > 0 ? 'quarto' : 'fixo');
      if (l > 0) nu.add(caixa(0.0005, Y0, 0, 0.2345, Y1, 0.0006), 'corteNucleo');
    }
  }

  // ---------- 1 domo ----------
  const dm = new Bloco('domo', sobe(3.15));
  dm.rev([[0.177, 1.816], [0.192, 1.816], [0.192, 1.834], [0.1835, 1.838], [0.181, 1.846], [0.177, 2.252], [0.1745, 2.272], [0.167, 2.288], [0.152, 2.298], [0.125, 2.303], [0, 2.308], [0, 2.304], [0.125, 2.299], [0.150, 2.294], [0.164, 2.285], [0.171, 2.270], [0.1735, 2.252], [0.177, 1.85]], 'domo', 'corteMetal');
  dm.parafusos(roda(8, 0.203, 1.815, 0.2), { r: 0.009, h: 0.009 });

  // ---------- 3 indicador ----------
  const vis = new Bloco('indicador-oleo', (t) => [0, 3.15 * s(0, 0.62, t), 0.16 * s(0.6, 1, t)]);
  const RV = 0.1795, VY = 2.146, VH = 0.207, VW = 0.080;
  const pont = { fixo: new THREE.Group(), quarto: new THREE.Group() };
  {
    const tv = texturaVisor();
    const mv = () => { const m = remendar(new THREE.MeshPhysicalMaterial({ map: tv, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 }), 0.33); m.name = 'visor'; return m; };
    const mb = () => { const m = remendar(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.25 }), 0.33); m.name = 'ponteiro'; return m; };
    for (const [z, l] of [['fixo', -1], ['quarto', 1]]) {
      const M = mv(); mat('indicador-oleo', M, z);
      vis.malha(oblongo(VW, VH, RV, l, alto ? 40 : 14).translate(0, VY, 0), M, z);
      const c = []; const R = RV + 0.002, hw = VW / 2, hs = VH / 2 - hw;
      const P = (x, y) => v3(R * Math.sin(x / R), VY + y, R * Math.cos(x / R));
      for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI / 2; c.push(P(l * hw * Math.sin(a), hs + hw * Math.cos(a))); }
      for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI / 2; c.push(P(l * hw * Math.cos(a), -hs - hw * Math.sin(a))); }
      vis.add(tubo(c, 0.0052, alto ? 60 : 20, 8), 'resina', z);
      const B = mb(); mat('indicador-oleo', B, z);
      vis.malha(caixa(l > 0 ? 0 : -0.027, -0.0065, RV + 0.001, l > 0 ? 0.027 : 0, 0.0065, RV + 0.005), B, z, pont[z]);
      vis.add(caixa(l > 0 ? 0 : -0.027, -0.0095, RV, l > 0 ? 0.027 : 0, 0.0095, RV + 0.0035), 'borracha', z, pont[z]);
      pont[z].position.y = VY; vis[z].add(pont[z]);
    }
    vis.add(caixa(-0.016, -0.004, 0.128, -0.006, 0.004, RV - 0.006), 'usinado', 'fixo', pont.fixo);
  }

  // ---------- 11 caixa de terminais secundários ----------
  const cxs = new Bloco('caixa-secundaria', (t) => [-0.24 * s(0.55, 1, t), 0.1 * s(0, 0.62, t), 0]);
  const CX = { y: 0.222, h: 0.275, w: 0.375, x0: -0.535, x1: -0.325 };
  const porta = new THREE.Group();
  {
    const quadro = retArred(CX.w, CX.h, 0.03), furo = retArred(CX.w - 0.022, CX.h - 0.022, 0.022);
    quadro.holes.push(new THREE.Path(furo.getPoints(8)));
    const g = new THREE.ExtrudeGeometry(quadro, { depth: CX.x1 - CX.x0, bevelEnabled: false, curveSegments: 8 });
    g.rotateY(Math.PI / 2); g.translate(CX.x0, CX.y, 0);
    const beira = retArred(CX.w + 0.018, CX.h + 0.018, 0.034); beira.holes.push(new THREE.Path(furo.getPoints(8)));
    const g2 = new THREE.ExtrudeGeometry(beira, { depth: 0.012, bevelEnabled: false, curveSegments: 8 }); g2.rotateY(Math.PI / 2); g2.translate(CX.x0, CX.y, 0);
    const L = [g, g2, caixaMacia(0.014, CX.h - 0.004, CX.w - 0.004, 0.026, 0.002, 'x').translate(CX.x1 - 0.004, CX.y, 0),
      caixaMacia(0.075, 0.215, 0.27, 0.03, 0.004, 'x').translate(-0.288, 0.222, 0),
      cilindro(0.036, 0.008, -0.43, CX.y + 0.012, CX.w / 2 + 0.002, 'z', 36), cilindro(0.036, 0.008, -0.43, CX.y + 0.012, -CX.w / 2 - 0.002, 'z', 36)];
    // orelha do fecho (lado +Z) e dobradiças (lado -Z)
    const or = new THREE.Shape(); or.moveTo(0, -0.05); or.lineTo(0.044, -0.018); or.lineTo(0.044, 0.018); or.lineTo(0, 0.05); or.closePath();
    const og = (x) => { const e = new THREE.ExtrudeGeometry(or, { depth: 0.012, bevelEnabled: false }); e.rotateY(-Math.PI / 2); return e.translate(x, CX.y, CX.w / 2 + 0.005); };
    L.push(og(CX.x0 + 0.013));
    for (const y of [0.14, 0.305]) L.push(cilindro(0.0085, 0.03, CX.x0 - 0.002, y + 0.018, -CX.w / 2 - 0.018, 'y', 16), caixa(CX.x0, y + 0.004, -CX.w / 2 - 0.018, CX.x0 + 0.012, y + 0.032, -CX.w / 2 + 0.002));
    cxs.add(juntar(L), 'fundido');
    // prensa-cabos embaixo
    cxs.add(juntar([caixa(-0.50, CX.y - CX.h / 2 - 0.006, -0.115, -0.37, CX.y - CX.h / 2 + 0.001, 0.115), cilindro(0.030, 0.026, -0.435, CX.y - CX.h / 2 - 0.018, -0.055, 'y', 24), cilindro(0.030, 0.026, -0.435, CX.y - CX.h / 2 - 0.018, 0.055, 'y', 24)]), 'usinado');
    // porta
    porta.position.set(CX.x0 - 0.002, 0, -CX.w / 2 - 0.018);
    const LZ = CX.w / 2 + 0.018, PL = [
      caixaMacia(0.012, CX.h + 0.018, CX.w + 0.018, 0.034, 0.003, 'x').translate(-0.007, CX.y, LZ),
      caixaMacia(0.034, CX.h - 0.012, CX.w - 0.012, 0.03, 0.007, 'x').translate(-0.026, CX.y, LZ)];
    const o2 = og(-0.002); o2.translate(0, 0, LZ); PL.push(o2);
    for (const y of [0.14, 0.305]) PL.push(cilindro(0.0085, 0.03, 0, y - 0.014, 0, 'y', 16), caixa(-0.012, y - 0.028, 0, -0.001, y, 0.03));
    cxs.add(juntar(PL), 'fundido', 'fixo', porta);
    if (alto) cxs.add(juntar([por(parafuso(0.012, 0.012), -0.014, CX.y, CX.w + 0.018 + 0.028, 0, 0, Math.PI / 2), cilindro(0.0055, 0.05, 0.01, CX.y, CX.w + 0.018 + 0.028, 'x', 10)]), 'inox', 'fixo', porta);
    cxs.fixo.add(porta);
  }
  // ---------- placa ----------
  const pl = new Bloco('placa');
  {
    const g = new THREE.PlaneGeometry(0.245, 0.176); g.rotateY(-Math.PI / 2); g.translate(-0.0452, CX.y, CX.w / 2 + 0.018);
    const m = remendar(new THREE.MeshStandardMaterial({ map: texturaPlaca(), metalness: 0.25, roughness: 0.45, emissive: 0xffffff, emissiveIntensity: 0.38 }), 0.3); m.emissiveMap = m.map; m.name = 'placa'; mat('placa', m, 'fixo');
    pl.malha(g, m, 'fixo', porta);
    pl.add(caixa(-0.0448, CX.y - 0.09, CX.w / 2 + 0.018 - 0.1245, -0.042, CX.y + 0.09, CX.w / 2 + 0.018 + 0.1245), 'latao', 'fixo', porta);
  }
  // ---------- bornes ----------
  const br = new Bloco('bornes', (t) => [-0.24 * s(0.55, 1, t), 0.1 * s(0, 0.62, t), 0]);
  const BX = -0.494, K = 1.16, bornesPos = {};
  {
    ['1X1', '1X2', '1X3', null, '2X1', '2X2', '2X3'].forEach((n, i) => { if (n) bornesPos[n] = v3(BX - 0.012, CX.y + 0.044 * K, (i - 3) * 0.028 * K); });
    bornesPos.terra = v3(BX - 0.012, CX.y - 0.040 * K, 3 * 0.028 * K);
    const tx = tela(1112, 720, (g, W, H) => {
      g.fillStyle = '#d8d2c2'; g.fillRect(0, 0, W, H);
      const e = W / 0.278, px = (mm) => W / 2 + (mm * e) / 1000, py = (mm) => H / 2 - (mm * e) / 1000;
      g.strokeStyle = '#6b665a'; g.lineWidth = 5; g.beginPath(); const q = 100; g.moveTo(q, 22); g.lineTo(W - q, 22); g.lineTo(W - 30, q); g.lineTo(W - 30, H - q); g.lineTo(W - q, H - 22); g.lineTo(q, H - 22); g.lineTo(30, H - q); g.lineTo(30, q); g.closePath(); g.stroke();
      g.setLineDash([16, 12]); g.lineWidth = 3; g.strokeStyle = '#a49d8c';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { g.beginPath(); g.arc(px((c - 3) * 28), py(44 - r * 28), 38, 0, 7); g.stroke(); }
      g.setLineDash([]); g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const [a, n] of [[-3, 1], [1, 2]]) {
        g.fillStyle = '#17130d'; g.fillRect(px(a * 28 - 11), py(74), px(a * 28 + 67) - px(a * 28 - 11), 66);
        g.fillStyle = '#ffe9ad'; g.font = 'bold 48px Arial, "Liberation Sans", sans-serif'; [1, 2, 3].forEach((k, i) => g.fillText(`${n}X${k}`, px((a + i) * 28), py(74) + 35));
        g.fillStyle = '#17130d'; g.beginPath(); g.arc(px(a * 28 - 15), py(30), 11, 0, 7); g.fill();
      }
      const gx = px(84), gy = py(-64); g.strokeStyle = '#17130d'; g.lineWidth = 7; g.beginPath(); g.moveTo(gx, gy - 22); g.lineTo(gx, gy); [34, 22, 10].forEach((w, i) => { g.moveTo(gx - w, gy + i * 12); g.lineTo(gx + w, gy + i * 12); }); g.stroke();
    });
    const mp = remendar(new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 }), 0.36); mp.name = 'painel'; mat('bornes', mp, 'fixo');
    const g = new THREE.PlaneGeometry(0.278 * K, 0.18 * K); g.rotateY(-Math.PI / 2); g.translate(BX - 0.0005, CX.y, 0);
    br.malha(g, mp);
    br.add(caixaMacia(0.012, 0.18 * K + 0.004, 0.278 * K + 0.004, 0.01, 0.002, 'x').translate(BX + 0.006, CX.y, 0), 'resina');
    const L = []; for (const p of Object.values(bornesPos)) L.push(cilindro(0.0125, 0.003, BX - 0.002, p.y, p.z, 'x', 24), por(parafuso(0.0095, 0.007), BX - 0.004, p.y, p.z, 0, 0, Math.PI / 2), cilindro(0.0045, 0.012, BX - 0.014, p.y, p.z, 'x', 12));
    br.add(juntar(L), 'latao');
    const fio = (n, z2, cor) => { const p = bornesPos[n]; const m = remendar(new THREE.MeshStandardMaterial({ color: cor, roughness: 0.55 }), 0.36); m.name = 'fio' + n; mat('bornes', m, 'fixo'); const o = br.malha(tubo([v3(BX - 0.010, p.y, p.z), v3(BX - 0.024, p.y - 0.03, p.z), v3(BX - 0.022, p.y - 0.09, (p.z + z2) / 2), v3(-0.47, CX.y - CX.h / 2 + 0.02, z2), v3(-0.44, CX.y - CX.h / 2 - 0.02, z2)], 0.0042, 24, 8), m); return o; };
    if (alto) { fio('1X2', -0.062, 0xb3261e); fio('1X3', -0.050, 0x26303a); fio('2X2', 0.048, 0xe0a800); fio('2X3', 0.060, 0x26303a); fio('terra', 0.055, 0x2e7d32); }
  }

  // ---------- 12 terminal H2 ----------
  const h2 = new Bloco('terminal-h2', (t) => [0.24 * s(0.55, 1, t), 0.1 * s(0, 0.62, t), 0]);
  {
    const L = torno([[0, 0.291], [0.066, 0.291], [0.068, 0.294], [0.068, 0.322], [0.066, 0.325], [0.047, 0.326], [0.047, 0.338], [0.041, 0.341], [0.043, 0.352], [0.035, 0.356], [0.037, 0.367], [0.029, 0.372], [0.030, 0.382], [0.022, 0.387], [0.020, 0.398], [0, 0.399]], alto ? 40 : 16);
    L.rotateZ(-Math.PI / 2); L.translate(0, 0.112, 0); h2.add(L, 'porcelanaH2');
    h2.add(juntar([cilindro(0.0065, 0.05, 0.42, 0.112, 0, 'x', 14), por(parafuso(0.012, 0.009), 0.400, 0.112, 0, 0, 0, -Math.PI / 2), por(parafuso(0.012, 0.009), 0.418, 0.112, 0, 0, 0, -Math.PI / 2)]), 'latao');
    if (alto) { const p = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p.push(por(parafuso(0.007, 0.006), 0.325, 0.112 + Math.cos(a) * 0.056, Math.sin(a) * 0.056, 0, 0, -Math.PI / 2)); } h2.add(juntar(p), 'parafuso'); }
  }
  // cordoalha de H2 até o conector de aterramento (ligação que nunca pode faltar)
  const TRAS = v3(0.10, 0.108, -0.257), FRENTE = v3(-0.105, 0.108, 0.257);
  const cordH2 = [v3(0.432, 0.112, 0), v3(0.452, 0.095, -0.035), v3(0.440, 0.072, -0.14), v3(0.375, 0.075, -0.27), v3(0.24, 0.098, -0.289), v3(0.10, 0.108, -0.2745), v3(0.055, 0.108, -0.2745)];
  const cabH2 = new Bloco('terminal-h2', (t) => [0.24 * s(0.55, 1, t), 0.1 * s(0, 0.62, t), -0.1 * s(0.55, 1, t)]);
  cabH2.add(tubo(cordH2, 0.0062, alto ? 70 : 24, 8), 'cobre');

  // ---------- 13 terminal de aterramento (conector da página 15) ----------
  const aterra = [v3(-0.045, 0.108, 0.2745), v3(-0.105, 0.108, 0.2745), v3(-0.165, 0.106, 0.276), v3(-0.225, 0.085, 0.296), v3(-0.25, 0.02, 0.322), v3(-0.25, -0.1, 0.318), v3(-0.235, -0.32, 0.27), v3(-0.23, -0.47, 0.262), v3(-0.25, -0.545, 0.30)];
  const conector = () => juntar([
    caixaMacia(0.040, 0.108, 0.010, 0.005, 0.0015, 'z').translate(0, 0, 0.007),
    caixaMacia(0.040, 0.108, 0.018, 0.005, 0.002, 'z').translate(0, 0, 0.033),
    caixa(-0.018, 0.010, 0.012, 0.018, 0.016, 0.026), caixa(-0.018, -0.016, 0.012, 0.018, -0.010, 0.026)]);
  const paraf = () => juntar([-0.035, 0.035].flatMap((y) => [por(parafuso(0.0115, 0.011), 0, y, 0.042, Math.PI / 2), cilindro(0.0062, 0.05, 0, y, 0.02, 'z', 12)]));
  const at1 = new Bloco('terminal-aterramento', (t) => [0, 0.1 * s(0, 0.62, t), 0.2 * s(0.55, 1, t)]);
  at1.add(conector().translate(FRENTE.x, FRENTE.y, FRENTE.z), 'latao'); at1.add(paraf().translate(FRENTE.x, FRENTE.y, FRENTE.z), 'inox');
  if (alto) at1.add(tubo(aterra, 0.0062, 90, 10), 'cobre');
  const at2 = new Bloco('terminal-aterramento', (t) => [0, 0.1 * s(0, 0.62, t), -0.2 * s(0.55, 1, t)]);
  at2.add(conector().rotateY(Math.PI).translate(TRAS.x, TRAS.y, TRAS.z), 'latao'); at2.add(paraf().rotateY(Math.PI).translate(TRAS.x, TRAS.y, TRAS.z), 'inox');

  // cabos secundários blindados que descem ao suporte
  if (alto) cxs.add(juntar([-0.055, 0.055].map((z) => tubo([v3(-0.435, 0.062, z), v3(-0.435, 0.0, z), v3(-0.44, -0.2, z), v3(-0.42, -0.42, z), v3(-0.45, -0.538, z * 1.3), v3(-0.60, -0.541, z * 1.5)], 0.0125, 60, 10))), 'borracha');

  // ---------- estado mecânico ----------
  const est = { explosao: 0, corte: 0, porta: 0, nivel: 0.5 };
  const vq = v3(0.30, 0, 0.30);
  function aplicar() {
    for (const b of blocos) {
      const d = b.desloca(est.explosao); b.g.position.set(d[0], d[1], d[2]);
      b.quarto.position.copy(vq).multiplyScalar(est.corte * est.corte * (['bobinas', 'nucleo', 'fole', 'indicador-oleo'].includes(b.id) ? 0 : 1));
    }
    porta.rotation.y = est.porta * 1.95;
    if (est.explosao > 0.5) porta.position.x = CX.x0 - 0.002 - 0.05 * s(0.6, 1, est.explosao); else porta.position.x = CX.x0 - 0.002;
    const esc = 0.72 + 0.56 * est.nivel, dy = 0.2 * (esc - 1);
    for (const z of ['fixo', 'quarto']) {
      mola[z].scale.y = esc; topo[z].position.y = dy; pont[z].position.y = VY + dy; oleoFole[z].scale.y = (0.31 + dy) / 0.31;
    }
  }
  aplicar();
  raiz.updateMatrixWorld(true);

  return {
    raiz, pecas, blocos, est, aplicar, bornesPos, porta,
    caminhos: { cordH2, aterra },
    ancoras: {
      domo: { p: v3(-0.12, 2.12, 0.137), b: dm }, fole: { p: v3(0.143, 1.97, 0.0), b: fole }, 'indicador-oleo': { p: v3(0, 2.146, 0.186), b: vis, n: v3(0, 0, 1) },
      'terminal-primario': { p: v3(-0.39, 1.834, 0), b: tprim }, isolador: { p: v3(-0.15, 1.25, 0.11), b: iso }, oleo: { p: v3(0.082, 1.42, 0), e: v3(0.09, 0.67, 0.03), b: ol }, 'tubo-primario': { p: v3(0.03, 1.08, 0.01), e: v3(0.03, 1.29, 0.01), b: tb },
      'isolacao-papel': { p: v3(0.052, 0.70, 0), e: v3(0.05, 0.97, 0), b: pp }, tanque: { p: v3(-0.12, 0.27, 0.265), b: tq }, olhais: { p: v3(-0.262, 0.44, 0.262), b: blocos.filter((q) => q.id === 'olhais')[2] }, 'caixa-secundaria': { p: v3(-0.43, 0.30, 0.19), b: cxs },
      'terminal-h2': { p: v3(0.37, 0.14, 0), b: h2, n: v3(1, 0, 0.5).normalize() }, 'terminal-aterramento': { p: v3(-0.105, 0.108, 0.302), b: at1, n: v3(0, 0, 1) }, bobinas: { p: v3(0.06, 0.40, 0.004), b: bo }, nucleo: { p: v3(0.13, 0.26, 0.002), b: blocos.filter((q) => q.id === 'nucleo')[1] },
      placa: { p: v3(-0.582, 0.24, 0.06), b: cxs, n: v3(-1, 0, 0) }, bornes: { p: v3(BX - 0.02, 0.27, 0.0), b: br, n: v3(-1, 0, 0) }, suporte: { p: v3(-0.2, -0.3, 0.2), b: sup },
    },
  };
}

function perfilBobina(d0, d1, x0, x1, l) { return l < 0 ? [[d0, -x0], [d0, 0], [d1, 0], [d1, -x1]] : [[d0, 0], [d0, x0], [d1, x1], [d1, 0]]; }

/** Metade (l=-1 esquerda, +1 direita) de um mostrador oblongo curvado sobre o cilindro do domo. */
function oblongo(w, h, R, l, ny) {
  const P = [], N = [], U = [], I = [], nx = 8, hw = w / 2, hs = h / 2 - hw;
  for (let j = 0; j <= ny; j++) {
    const y = -h / 2 + (h * j) / ny, e = Math.max(0, Math.abs(y) - hs), W = Math.sqrt(Math.max(0, hw * hw - e * e));
    for (let i = 0; i <= nx; i++) { const x = l * W * (i / nx), a = x / R; P.push(R * Math.sin(a), y, R * Math.cos(a)); N.push(Math.sin(a), 0, Math.cos(a)); U.push(x / w + 0.5, y / h + 0.5); }
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (l > 0) I.push(a, b, d, a, d, c); else I.push(a, d, b, a, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  return g;
}
