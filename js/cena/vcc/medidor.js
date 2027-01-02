// Multímetro didático com visor de texto e duas pontas de prova. O tamanho cresce quando a câmera está longe, para o visor ser lido.
import * as THREE from 'three';
import { v3, cx, macia, cilindro, torno, face } from './base.js';
import { etiqueta, tela, escrever, letreiro } from './materiais.js';

export function criarMedidor(R) {
  const g = R.bloco('mm').g, A = (id, mt, q) => R.add('mm', id, mt, q); g.visible = false; const W = 0.092, H = 0.186;
  A('multimetro', 'laranjaM', macia(0, 0, 0, W, H, 0.040, 0.014, 0.005)); A('multimetro', 'cinzaE', macia(0, 0, 0.018, W - 0.014, H - 0.014, 0.012, 0.009, 0.003)); A('multimetro', 'pretoL', [macia(0, 0.052, 0.0235, 0.072, 0.048, 0.004, 0.004, 0.001), cilindro(0.021, 0.008, 0, -0.018, 0.026, 'z', 32), cx(0, -0.018, 0.033, 0.0075, 0.038, 0.008)]);
  A('multimetro', 'branco', cx(0, -0.0045, 0.0374, 0.0020, 0.010, 0.0008)); A('multimetro', 'botaoV', torno([[0.0070, 0], [0.0070, 0.005], [0.0040, 0.005], [0.0040, 0.001]], 18).rotateX(Math.PI / 2).translate(0.022, -0.072, 0.0235)); A('multimetro', 'pretoL', torno([[0.0070, 0], [0.0070, 0.005], [0.0040, 0.005], [0.0040, 0.001]], 18).rotateX(Math.PI / 2).translate(-0.022, -0.072, 0.0235));
  const cv = tela(512, 320, (q, w, h) => { q.fillStyle = '#c8d2bd'; q.fillRect(0, 0, w, h); }, { aniso: 8 }), mv = etiqueta('visorMM', cv, { brilho: 0.55, rug: 0.25 }); R.malha(new THREE.Mesh(face(0, 0.052, 0.0262, 0.066, 0.0412), R.mat('multimetro', mv)), 'mm', 'multimetro', '', { sombra: false });
  const esc = {}; for (const [t, x, c] of [['COM', -0.022, '#fff'], ['V', 0.022, '#ff9a8f'], ['V CC', 0, '#fff'], ['V CA', 0, '#fff']]) esc[t] = R.malha(new THREE.Mesh(face(x, t[2] === 'C' ? 0.013 : -0.0585, 0.0246, t[2] === 'C' ? 0.026 : 0.018, 0.0095), R.mat('multimetro', etiqueta(`mm${t}`, letreiro([t], { w: 160, h: 72, fundo: '#474d50', cor: c, tam: 56 }), { brilho: 0.3 }))), 'mm', 'multimetro', '', { sombra: false });
  // pontas: a ponta metálica fica na origem e o cabo sai no sentido +Z
  const ponta = (nome, mt) => { const b = R.bloco(nome); b.g.visible = false; R.add(nome, 'multimetro', 'inox', torno([[0, 0], [0.0009, 0.004], [0.0011, 0.020]], 10).rotateX(Math.PI / 2)); R.add(nome, 'multimetro', mt, [torno([[0.0022, 0.018], [0.0040, 0.024], [0.0042, 0.030], [0.0078, 0.032], [0.0078, 0.036], [0.0046, 0.039], [0.0050, 0.080], [0.0042, 0.112], [0.0026, 0.122], [0, 0.122]], 16).rotateX(Math.PI / 2)]); return b.g; };
  const pv = ponta('pontaV', 'botaoV'), pp = ponta('pontaP', 'pretoL'), mk = (mt) => { const o = new THREE.Mesh(new THREE.BufferGeometry(), R.mat('multimetro', mt, 'cabo')); o.raycast = () => {}; o.visible = false; R.raiz.add(o); return o; }, cv1 = mk('fitaV'), cp1 = mk('cabo');
  let tAnt = null, ant = ''; const zz = v3(0, 0, 1), up = v3(0, 1, 0);
  return { g,
    /** alternada: tomada TM1, medida em V CA; o resto do serviço auxiliar é em V CC */
    texto(s, alternada = false) { const k = `${s}|${alternada}`; if (k === tAnt) return false; tAnt = k; esc['V CC'].visible = !alternada; esc['V CA'].visible = alternada; const c = cv.image, q = c.getContext('2d'); q.fillStyle = '#c9d4be'; q.fillRect(0, 0, 512, 320); if (s != null && s !== '') { q.textBaseline = 'middle'; q.textAlign = 'right'; q.fillStyle = '#10160f'; let t = 190; const txt = String(s); q.font = `bold ${t}px "Liberation Mono","Courier New",monospace`; while (q.measureText(txt).width > 478 && t > 40) { t -= 6; q.font = `bold ${t}px "Liberation Mono","Courier New",monospace`; } q.fillText(txt, 494, 170); escrever(q, [alternada ? 'CA' : 'CC'], 14, 12, 90, 50, { cor: '#10160f', tam: 44 }); escrever(q, ['V'], 424, 264, 80, 50, { cor: '#10160f', tam: 50 }); } cv.needsUpdate = true; return true; },
    /** q: null ou { pos, k (escala), v: {p, d}, p: {p, d}, kp } : d = para onde o cabo da ponta aponta */
    por(q) {
      const k = JSON.stringify(q); if (k === ant) return false; ant = k; g.visible = !!q; pv.visible = cv1.visible = !!(q && q.v); pp.visible = cp1.visible = !!(q && q.p); if (!q) return true; g.position.set(...q.pos); g.scale.setScalar(q.k); g.updateMatrixWorld(true);
      for (const [n, o, fio, x] of [['v', pv, cv1, 0.022], ['p', pp, cp1, -0.022]]) { const a = q[n]; if (!a) continue; const d = v3(...a.d).normalize(), P = v3(...a.p); o.position.copy(P); o.quaternion.setFromUnitVectors(zz, d); o.scale.setScalar(q.kp);
        const A0 = P.clone().addScaledVector(d, 0.118 * q.kp), B0 = g.localToWorld(v3(x, -0.072, 0.026)), L = A0.distanceTo(B0), a1 = A0.clone().addScaledVector(d, 0.05 * q.kp + 0.10 * L).addScaledVector(up, -0.05 * L), b1 = B0.clone().add(v3(0, -0.03 * q.k, 0.045 * q.k)), b2 = B0.clone().add(v3(0, -0.075 * q.k - 0.06 * L, 0.03 * q.k)), m = a1.clone().lerp(b2, 0.5).addScaledVector(up, -0.12 * L - 0.02); m.z += 0.03 * q.k;
        fio.geometry.dispose(); fio.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A0, a1, m, b2, b1, B0], false, 'catmullrom', 0.5), 60, 0.0019 * Math.sqrt(q.k * q.kp), 8); }
      return true;
    } };
}
