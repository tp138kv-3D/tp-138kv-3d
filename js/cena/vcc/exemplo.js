// Elemento exemplo (013) na bancada didática: corte, explosão e junta do polo, com torquímetro. As placas internas são ilustrativas.
import * as THREE from 'three';
import { B, EX, mat4, passo, cx, macia, fio, face, sext, v3, juntar, cilindro, caixaMacia, torno, retArred, TAU } from './base.js';
import { G } from './banco.js';
import { etiqueta, letreiro, balao, tela, escrever } from './materiais.js';

const disco = (pts, seg = 24) => torno(pts, seg).rotateX(Math.PI / 2), anel = (ri, re, z0, z1, seg = 28) => disco([[ri, z0], [re, z0], [re, z1], [ri, z1], [ri, z0]], seg);
const hexFuro = (r, h, furo) => { const s = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const f = new THREE.Path(); f.absarc(0, 0, furo, 0, TAU); s.holes.push(f); return new THREE.ExtrudeGeometry(s, { depth: h - 0.0012, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 1, curveSegments: 12 }).translate(0, 0, 0.0006); };
const rosca = (r, z0, z1, p = 0.00145) => Array.from({ length: Math.floor((z1 - z0) / p) }, (_, i) => new THREE.TorusGeometry(r, 0.00042, 4, 16).translate(0, 0, z0 + (i + 0.5) * p));
// separação da junta ao longo do eixo do polo
const TP = 0.11, J = { terminal: 0.050, arruela: 0.082, pressao: 0.104, porca: 0.130, chave: 0.172 };

export function criarExemplo(R, face013, faceV) {
  const raiz = R.bloco('ex').g; raiz.position.set(EX.x, EX.y, EX.z); raiz.rotation.y = Math.PI / 2; raiz.visible = false; // +Z do elemento = direita da sala
  const A = (b, id, mt, g, z = '', op) => R.add(b, id, mt, g, z, op), bl = (n) => R.bloco(n, 'ex');
  ['exVaso', 'exTampa', 'exPos', 'exSep', 'exNeg', 'exDesc', 'exLug', 'exArr', 'exPres', 'exPorca', 'exFem', 'exChave'].forEach(bl);
  // ---------- bancada ----------
  const mesa = R.bloco('mesa'), mx = EX.x - 0.21, yT = EX.y - B.h / 2 - 0.022; A('mesa', 'bancada', 'madeira', macia(mx, yT - 0.014, EX.z, 0.62, 0.028, 0.34, 0.012, 0.003, 'y')); A('mesa', 'bancada', 'cinzaE', [cilindro(0.032, yT - 0.05, mx, (yT - 0.05) / 2 + 0.02, EX.z, 'y', 24), cilindro(0.17, 0.02, mx, 0.01, EX.z, 'y', 40), cx(mx, yT - 0.036, EX.z, 0.30, 0.016, 0.16)]);
  A('mesa', 'bancada', 'pretoL', [cx(mx - 0.13, yT + 0.011, EX.z, 0.03, 0.022, 0.16), cx(mx + 0.13, yT + 0.011, EX.z, 0.03, 0.022, 0.16)]); mesa.g.visible = false;
  R.malha(new THREE.Mesh(face(mx, yT - 0.014, EX.z + 0.1715, 0.40, 0.024), R.mat('bancada', etiqueta('legenda', letreiro(['ELEMENTO EXEMPLO 013: INTERIOR ILUSTRATIVO'], { w: 1024, h: 62, fundo: '#2b211a', tam: 38 })))), 'mesa', 'bancada', '', { sombra: false });
  // ---------- vaso: casca aberta na frente; a parede do lado de quem olha (-X local) sai no corte ----------
  const w = B.w, h = B.h, e = 0.0045, z1 = -0.045, z0 = -B.d, zc = (z0 + z1) / 2, L = z1 - z0, cv = (k = 1) => cx(0, 0, 0, k, k, k); void cv;
  A('exVaso', 'elemento', 'vaso', [cx(w / 2 - e / 2, 0, zc, e, h, L), cx(0, h / 2 - e / 2, zc, w - 2 * e, e, L), cx(0, -h / 2 + e / 2, zc, w - 2 * e, e, L), cx(0, 0, z0 + e / 2, w - 2 * e, h - 2 * e, e)], 'exChapa');
  A('exVaso', 'elemento', 'vaso', cx(-w / 2 + e / 2, 0, zc, e, h, L), 'exParede');
  const jan = (() => { const s = retArred(L, h, 0.002); s.holes.push(new THREE.Path(retArred(L - 0.034, h - 0.034, 0.016).getPoints(8))); return s; })(), ext = (sh, d) => new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 8 }).rotateY(Math.PI / 2);
  A('exVaso', 'elemento', 'vaso', ext(jan, e).translate(-w / 2, 0, zc), 'exJanela'); { const s = retArred(L - 0.033, h - 0.033, 0.0165); s.holes.push(new THREE.Path(retArred(L - 0.041, h - 0.041, 0.013).getPoints(8))); A('exVaso', 'elemento', 'corteVaso', ext(s, e + 0.0008).translate(-w / 2 - 0.0006, 0, zc), 'exJanela'); }
  // ---------- tampa com polos, válvula e etiquetas ----------
  A('exTampa', 'elemento', 'tampaB', caixaMacia(w + 0.003, h + 0.003, 0.043, 0.016, 0.006).translate(0, 0, -0.0225), 'exTampaZ'); const sob = face(0, 0, 0.0012, w, h);
  R.malha(new THREE.Mesh(sob, R.mat('elemento', etiqueta('etiqueta', face013, { transparente: true }), 'ex')), 'exTampa', 'elemento', 'ex', { sombra: false });
  R.malha(new THREE.Mesh(face(0.0555, 0.0945, 0.0020, 0.040, 0.0232), R.mat('elemento', etiqueta('numero', letreiro(['013'], { w: 200, h: 116, fundo: '#26292a', tam: 102 }), { brilho: 0.25 }), 'ex')), 'exTampa', 'elemento', 'ex', { sombra: false });
  A('exTampa', 'valvula', 'valvula', G.valvula(), 'ex'); R.malha(new THREE.Mesh(new THREE.CircleGeometry(0.0190, 28).translate(0, 0, 0.0121), R.mat('valvula', etiqueta('mostradorV', faceV), 'ex')), 'exTampa', 'valvula', 'ex', { sombra: false }); A('exTampa', 'polos', 'relevo', [G.mais().translate(-0.043, B.yP, 0), G.menos().translate(-0.043, -B.yP, 0)], 'ex'); A('exTampa', 'polos', 'anelV', G.anel().translate(0, B.yP, 0), 'ex'); A('exTampa', 'polos', 'anelP', G.anel().translate(0, -B.yP, 0), 'ex');
  A('exTampa', 'polos', 'estanho', G.poloMontado().translate(0, -B.yP, 0), 'ex'); A('exTampa', 'polos', 'chumbo', disco([[0.0185, 0], [0.0185, 0.006], [0.0165, 0.008], [0.0046, 0.008], [0.0046, -0.004]], 26).translate(0, B.yP, 0), 'ex');
  // macho: prisioneiro; fêmea: inserto de latão
  const topo = (g) => [].concat(g).map((q) => q.translate(0, B.yP, 0)); A('exTampa', 'polos', 'inox', topo([cilindro(0.0036, 0.034, 0, 0, 0.0110, 'z', 14), ...rosca(0.0036, 0.009, 0.028)]), 'macho');
  A('exTampa', 'polos', 'latao', topo([anel(0.0041, 0.0088, 0.0004, 0.0084), ...rosca(0.0043, 0.001, 0.008)]), 'femea');
  // ---------- placas: positivas (marrons), separadores (brancos), negativas (cinza), em pilha de lado a lado ----------
  const nP = 6, nN = 7, pz = -0.235, pL = 0.345, pH = 0.186, passoP = (w - 0.022) / (nP + nN - 1), xi = (i) => -(w - 0.022) / 2 + i * passoP, chapa = (x, z = pz, l = pL, hh = pH, esp = 0.0052) => cx(x, 0, z, esp, hh, l), frente = pz + pL / 2;
  for (let i = 0; i < nP + nN; i++) { const pos = i % 2 === 1, x = xi(i), b = pos ? 'exPos' : 'exNeg', y = pos ? 0.068 : -0.068, mt = pos ? 'placaPos' : 'placaNeg'; A(b, 'placas-chumbo', mt, chapa(x), i < 2 ? 'exInteira' : 'ex'); A(b, 'placas-chumbo', 'chumbo', cx(x, y, frente + 0.006, 0.0042, 0.026, 0.013), i < 2 ? 'exInteira' : 'ex'); if (i < nP + nN - 1) A('exSep', 'placas-chumbo', 'separador', chapa(x + passoP / 2, pz, pL + 0.008, pH + 0.008, 0.0030), i < 2 ? 'exInteira' : 'ex'); }
  for (const [b, y] of [['exPos', 0.068], ['exNeg', -0.068]]) A(b, 'placas-chumbo', 'chumbo', [cx(0, y, frente + 0.015, w - 0.016, 0.026, 0.009), cilindro(0.0125, 0.030, 0, y > 0 ? B.yP : -B.yP, frente + 0.032, 'z', 20)], 'ex');
  // versão descascada, para o corte: cada camada recua e mostra a de trás
  const desc = [[0, 'placaNeg', 0.34], [0.5, 'separador', 0.55], [1, 'placaPos', 0.80], [1.5, 'separador', 0.93]]; for (const [i, mt, f] of desc) { const sep = mt === 'separador', l = pL * f; A('exDesc', 'placas-chumbo', mt, chapa(xi(i), pz - pL / 2 + l / 2, l, sep ? pH + 0.008 : pH, sep ? 0.003 : 0.0052), 'ex'); }
  // ---------- junta do polo + ----------
  const ter = [anel(0.0044, 0.0138, 0.0084, 0.0112), cx(0, 0.0185, 0.0098, 0.016, 0.016, 0.0028), cilindro(0.0086, 0.022, 0, 0.034, 0.0112, 'y', 18)], T = (b, id, mt, g, z) => A(b, id, mt, topo(g), z);
  T('exLug', 'interligacao', 'cobreL', ter, 'junta'); T('exLug', 'interligacao', 'cabo', fio([[0, 0.042, 0.0112], [0, 0.066, 0.0112], [0, 0.090, 0.0112]], 0.0078, 8, 14), 'junta'); T('exLug', 'interligacao', 'capa', [cilindro(0.0112, 0.026, 0, 0.066, 0.0112, 'y', 18, 0.0098)], 'junta');
  T('exArr', 'polos', 'inox', anel(0.0044, 0.0102, 0.0114, 0.0130), 'junta'); { const q = new THREE.TorusGeometry(0.0062, 0.0013, 6, 30, TAU * 0.94).translate(0, 0, 0.0143); T('exPres', 'polos', 'inox', q, 'junta'); }
  T('exPorca', 'polos', 'inox', hexFuro(0.0083, 0.0068, 0.0037).translate(0, 0, 0.0156), 'macho'); T('exFem', 'polos', 'inox', [sext(0.0083, 0.0062, 0, 0, 0.0187), cilindro(0.0037, 0.026, 0, 0, 0.0026, 'z', 14), ...rosca(0.0037, -0.0095, 0.006)], 'femea');
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.0007, 0.0007, 1, 6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe01414, toneMapped: false })); eixo.raycast = () => {}; raiz.add(eixo);
  // ---------- torquímetro de estalo: soquete no eixo do polo, cabo para cima ----------
  T('exChave', 'torquimetro', 'inox', [anel(0.0092, 0.0120, 0.016, 0.036, 24), disco([[0.0120, 0.036], [0.0100, 0.040], [0, 0.040]], 20), cilindro(0.0065, 0.014, 0, 0, 0.046, 'z', 14), macia(0, 0.004, 0.060, 0.030, 0.050, 0.018, 0.012, 0.003), cilindro(0.0072, 0.20, 0, 0.125, 0.060, 'y', 18)], 'chave');
  T('exChave', 'torquimetro', 'pretoL', [cilindro(0.0120, 0.092, 0, 0.262, 0.060, 'y', 20), ...[0, 1, 2, 3, 4, 5].map((i) => new THREE.TorusGeometry(0.0121, 0.0011, 5, 22).rotateX(Math.PI / 2).translate(0, 0.226 + i * 0.014, 0.060))], 'chave'); T('exChave', 'torquimetro', 'amarelo', cilindro(0.0125, 0.008, 0, 0.212, 0.060, 'y', 20), 'chave');
  const esc = (txt) => { const o = R.malha(new THREE.Mesh(new THREE.PlaneGeometry(0.084, 0.0150).rotateZ(Math.PI / 2).rotateY(-Math.PI * 0.36).translate(-0.0068, B.yP + 0.130, 0.0632), R.mat('torquimetro', etiqueta(`escala${txt}`, letreiro([txt], { w: 512, h: 100, fundo: '#f6f4ea', cor: '#14181a', tam: 74 })), 'chave')), 'exChave', 'torquimetro', 'chave', { sombra: false }); return o; }, eM = esc('10 a 12 Nm'), eF = esc('18 a 20 Nm');
  // setas de giro, no sentido de apertar visto de quem está de frente para o polo
  const giro = new THREE.Group(), mg = new THREE.MeshBasicMaterial({ color: 0xe8761a, toneMapped: false }); giro.add(new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.0018, 8, 40, TAU * 0.62).rotateZ(Math.PI * 0.62), mg)); { const a = Math.PI * 0.62, c = new THREE.Mesh(new THREE.ConeGeometry(0.0062, 0.016, 14), mg); c.position.set(Math.cos(a) * 0.030, Math.sin(a) * 0.030, 0); c.rotation.z = a + Math.PI; giro.add(c); } giro.children.forEach((c) => { c.raycast = () => {}; }); R.blocos.get('exChave').g.add(giro); giro.position.set(0, B.yP, 0.026);
  const bal = { macho: balao(['POLO MACHO', 'porca 5/16": 10 a 12 Nm'], { larg: 0.17, tam: 62 }), femea: balao(['POLO FÊMEA', 'parafuso 5/16": 18 a 20 Nm'], { larg: 0.17, tam: 62 }) }; for (const k in bal) { bal[k].visible = false; bal[k].position.set(0, B.yP + 0.118, 0.018); raiz.add(bal[k]); }
  // legendas da vista separada
  const leg = [['TAMPA, POLOS E VÁLVULA', 'exTampa', 0, -0.150, -0.02], ['PLACAS POSITIVAS', 'exPos', 0, 0.125, pz], ['SEPARADORES', 'exSep', 0, 0.125, pz], ['PLACAS NEGATIVAS', 'exNeg', 0, -0.128, pz], ['VASO', 'exVaso', 0, -0.150, zc]].map(([t, b, x, y, z]) => { const o = balao(t, { larg: 0.20, tam: 50 }); o.position.set(x, y, z); R.blocos.get(b).g.add(o); return o; });
  const g = (n) => R.blocos.get(n).g; let ant = '';
  const est = { expl: 0, junta: 0, corte: 0, tipo: 'macho', torque: 0 };
  return { raiz, mesa: mesa.g, est, J,
    /** pontos locais que a câmera deve ver */
    pontosExpl: (k) => [[0, 0.28 * k + 0.12, -0.43 - 0.475 * k], [0, -0.13 - 0.26 * k, 0.03 + 0.26 * k], [-0.1, 0.28 * k + 0.12, 0.03 + 0.26 * k], [0.1, -0.13 - 0.26 * k, -0.43 - 0.475 * k]].map((p) => raiz.localToWorld(v3(...p))),
    aplicar({ visivel, expl, junta, corte, tipo, torque, legendas }) {
      const k = [visivel, expl, junta, corte, tipo, torque, legendas].join('|'); if (k === ant) return false; ant = k; raiz.visible = mesa.g.visible = visivel; if (!visivel) return true;
      const e = passo(0, 1, expl), jt = Math.max(junta, passo(0.35, 1, expl)), ab = 1 + 0.55 * e; raiz.position.y = EX.y + 0.30 * e;
      g('exVaso').position.z = -0.475 * e; g('exTampa').position.z = TP * e; for (const n of ['exLug', 'exArr', 'exPres', 'exPorca', 'exFem', 'exChave']) g(n).position.z = TP * e; g('exPos').position.y = 0.255 * e; g('exNeg').position.y = -0.245 * e; for (const n of ['exPos', 'exSep', 'exNeg']) { g(n).scale.x = ab; g(n).position.z = -0.055 * e; }
      g('exLug').position.z += J.terminal * jt; g('exArr').position.z += J.arruela * jt; g('exPres').position.z += J.pressao * jt; g('exPorca').position.z += J.porca * jt; g('exFem').position.z += (J.porca + 0.012) * jt; g('exChave').position.z += J.chave * jt;
      est.expl = expl; est.junta = jt; est.corte = corte; est.tipo = tipo; est.torque = torque; eixo.visible = jt > 0.03; { const a = 0.01, b = (torque ? J.chave + 0.02 : J.porca + 0.035) * jt + 0.02; eixo.scale.z = b - a; eixo.position.set(0, B.yP, TP * e + (a + b) / 2); }
      g('exChave').visible = torque > 0.5; eM.visible = tipo === 'macho'; eF.visible = !eM.visible; bal.macho.visible = torque > 0.5 && tipo === 'macho'; bal.femea.visible = torque > 0.5 && tipo === 'femea'; leg.forEach((o) => { o.visible = expl > 0.72 && !!legendas; }); return true;
    } };
}
void tela; void escrever; void mat4;
