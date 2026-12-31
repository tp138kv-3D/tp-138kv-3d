// TCU: caixa preta pendurada na viga, com teclado, LEDs, botão de emergência, porta-fusível, antena e o que há dentro.
import * as THREE from 'three';
import { v3, juntar, cilindro, TAU } from './base.js';
import { retArred, caixaMacia } from '../geometria.js';
import { cx } from './estrutura.js';
import { avulso, tela, telaTeclado, pintaBateria, texTracker } from './materiais.js';

export const TCU = { z: 0.80, y0: -0.335, y1: -0.095, l: 0.36, x: 0.066 };
export function criarTcu(R) {
  const { z: Z, y0, y1, l, x: X } = TCU, ym = (y0 + y1) / 2, h = y1 - y0, zA = Z - l / 2, zB = Z + l / 2;
  R.bloco('tcuB', 'rm', [-0.34, -0.06, 0.10]);
  R.add('tcuB', 'tcu', 'plastico', [cx(X - 0.004, ym, Z, 0.008, h, l), cx(0, y1 - 0.004, Z, X * 2, 0.008, l), cx(0, y0 + 0.004, Z, X * 2, 0.008, l), cx(0, ym, zA + 0.004, X * 2, h, 0.008), cx(0, ym, zB - 0.004, X * 2, h, 0.008), ...[-1, 1].map((s) => cx(-X + 0.010, ym, Z + s * (l / 2 - 0.012), 0.02, h, 0.016))]);
  R.add('tcuB', 'tcu', 'galv', [-0.11, 0.11].flatMap((d) => [cx(0, 0.065, Z + d, 0.150, 0.005, 0.034), cx(0.0725, -0.055, Z + d, 0.005, 0.24, 0.034), cx(-0.0725, -0.012, Z + d, 0.005, 0.156, 0.034), cx(-0.052, -0.0915, Z + d, 0.046, 0.005, 0.034)]));
  R.add('tcuB', 'tcu', 'parafuso', [-0.11, 0.11].flatMap((d) => [-0.125, -0.150].map((y) => cilindro(0.007, 0.007, 0.078, y, Z + d, 'x', 6))));
  // ---------- tampa com o teclado: abre girando para baixo ----------
  const tb = new THREE.Group(); tb.position.set(-X, y0 + 0.004, Z); R.blocos.get('tcuB').g.add(tb); const T = { g: tb }, hc = h - 0.006;
  R.malha(new THREE.Mesh(juntar([caixaMacia(0.014, hc, l, 0.014, 0.003, 'x').translate(-0.007, hc / 2, 0)]), R.mat('tcu', 'plastico')), T, 'tcu');
  R.malha(new THREE.Mesh(juntar([-1, 1].flatMap((s) => [-1, 1].map((k) => cilindro(0.005, 0.003, -0.0145, hc / 2 + k * (hc / 2 - 0.011), s * (l / 2 - 0.011), 'x', 10)))), R.mat('tcu', 'parafuso')), T, 'tcu');
  const lw = 0.322, lh = lw * 660 / 1024, pl = (a, b) => new THREE.PlaneGeometry(a, b).rotateY(-Math.PI / 2), yc = hc / 2, tk = telaTeclado();
  const mk = avulso('mostrador', new THREE.MeshStandardMaterial({ map: tk, roughness: 0.42, emissive: 0xffffff, emissiveMap: tk, emissiveIntensity: 0.16 }), 0.36);
  R.malha(new THREE.Mesh(pl(lw, lh).translate(-0.0145, yc, 0), R.mat('tcu', mk)), T, 'tcu', '', { sombra: false });
  const ponto = (px, py) => [-0.0152, yc + (0.5 - py / 660) * lh, (px / 1024 - 0.5) * lw], led = (px, cor) => { const m = avulso('mostradorLed', new THREE.MeshStandardMaterial({ color: 0x241c1a, emissive: cor, emissiveIntensity: 0, roughness: 0.3 }), 0.4), o = R.malha(new THREE.Mesh(pl(0.0265, 0.0115).translate(...ponto(px, 82)), R.mat('tcu', m)), T, 'tcu', '', { sombra: false }); return o.material; };
  const mA = led(464, 0xff2a10), mV = led(722, 0x19e65c), tBat = tela(130, 44, () => {}, { aniso: 8 }), mB = avulso('mostradorBat', new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tBat, emissiveIntensity: 0.95, roughness: 0.4 }), 0.4); pintaBateria(tBat, 90);
  R.malha(new THREE.Mesh(pl(0.0435, 0.0155).translate(...ponto(881, 82)), R.mat('tcu', mB)), T, 'tcu', '', { sombra: false });
  // ---------- face de baixo: emergência, porta-fusível, prensa-cabos e tomada de comunicação ----------
  const zE = Z - 0.02, zF = Z + 0.075; R.add('tcuB', 'emergencia', 'amareloB', cilindro(0.044, 0.004, 0, y0 - 0.002, zE, 'y', 36));
  { const t = tela(256, 256, (g) => { g.fillStyle = '#f2c118'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1a1712'; g.font = 'bold 27px Arial,"Liberation Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'EMERGENCY'].forEach((c, i) => { g.save(); g.translate(128, 128); g.rotate((i - 4) * 0.30); g.fillText(c, 0, -104); g.restore(); }); }, { aniso: 8 }); const d = new THREE.CircleGeometry(0.0435, 36).rotateX(Math.PI / 2).rotateY(-Math.PI / 2).translate(0, y0 - 0.0042, zE); R.malha(new THREE.Mesh(d, R.mat('emergencia', avulso('mostradorEm', new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), 0.3))), 'tcuB', 'emergencia', '', { sombra: false }); }
  const bt = new THREE.Group(); R.blocos.get('tcuB').g.add(bt); const mEm = R.mat('emergencia', 'vermelhoB');
  R.malha(new THREE.Mesh(juntar([new THREE.LatheGeometry([[0, 0], [0.020, 0.001], [0.026, 0.005], [0.027, 0.010], [0.024, 0.0145], [0.017, 0.017], [0.0155, 0.030], [0, 0.030]].map((p) => new THREE.Vector2(...p)), 36).translate(0, y0 - 0.0335, zE), ...[0, 1, 2].map((i) => { const a = i * TAU / 3; return new THREE.TorusGeometry(0.0135, 0.0016, 6, 12, 1.2).rotateZ(a).rotateX(Math.PI / 2).translate(0, y0 - 0.0335, zE); })]), mEm), { g: bt }, 'emergencia');
  R.add('tcuB', 'tcu', 'polimero', [[-0.10, 0.012], [-0.135, 0.012], [0.135, 0.013]].flatMap(([d, r], i) => [cilindro(r, 0.012, i ? 0.022 : -0.022, y0 - 0.006, Z + d, 'y', 6), cilindro(r * 0.8, 0.012, i ? 0.022 : -0.022, y0 - 0.017, Z + d, 'y', 16)]));
  R.add('tcuB', 'tcu', 'polimero', [cilindro(0.019, 0.018, 0.0, ym + 0.05, zB + 0.009, 'z', 24), cilindro(0.015, 0.020, 0.0, ym + 0.05, zB + 0.025, 'z', 8)]);
  R.add('tcuB', 'fusivel', 'polimero', [cilindro(0.0155, 0.006, 0, y0 - 0.003, zF, 'y', 6), cilindro(0.0115, 0.014, 0, y0 - 0.011, zF, 'y', 22)], 'sempre'); R.add('tcuB', 'fusivel', 'slew', cx(0, y0 - 0.0182, zF, 0.003, 0.0012, 0.016), 'sempre');
  // ---------- antena ----------
  const zN = zA - 0.004; R.add('tcuB', 'antena', 'latao', [cilindro(0.008, 0.014, 0.01, ym - 0.03, zN - 0.005, 'z', 6), cilindro(0.0055, 0.012, 0.01, ym - 0.03, zN - 0.016, 'z', 12)]);
  R.add('tcuB', 'antena', 'plastico', [new THREE.SphereGeometry(0.0095, 14, 10).translate(0.01, ym - 0.03, zN - 0.027), cilindro(0.0085, 0.16, 0.01, ym - 0.115, zN - 0.027, 'y', 16, 0.0095), new THREE.SphereGeometry(0.0085, 14, 10).translate(0.01, ym - 0.195, zN - 0.027)]); R.antenaTcu = v3(0.01, ym - 0.13, zN - 0.027);
  // ---------- dentro da caixa ----------
  const yP = y1 - 0.085; const mp = R.mat('placa-tcu', 'placa'); R.malha(new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.135, 0.205), mp), 'tcuB', 'placa-tcu').position.set(X - 0.024, yP, Z - 0.058); void texTracker;
  const px = X - 0.0265; R.add('tcuB', 'placa-tcu', 'plastico', [cx(px - 0.004, yP + 0.018, Z - 0.055, 0.008, 0.034, 0.034), cx(px - 0.003, yP - 0.028, Z - 0.10, 0.006, 0.018, 0.030), cx(px - 0.003, yP + 0.040, Z - 0.12, 0.006, 0.015, 0.022), cx(px - 0.006, yP - 0.050, Z - 0.03, 0.012, 0.014, 0.060)]);
  R.add('tcuB', 'placa-tcu', 'usinado', [[0.030, -0.02], [0.030, 0.0], [-0.045, 0.015]].map(([a, b]) => cilindro(0.007, 0.018, px - 0.009, yP + a, Z + b, 'x', 16))); R.add('tcuB', 'placa-tcu', 'latao', Array.from({ length: 6 }, (_, i) => cilindro(0.0026, 0.004, px - 0.013, yP - 0.050, Z - 0.053 + i * 0.0095, 'x', 10)));
  R.add('tcuB', 'placa-tcu', 'azul', cx(px - 0.004, yP + 0.050, Z - 0.075, 0.007, 0.022, 0.032));
  const bz = Z + 0.100; R.add('tcuB', 'bateria', 'bateria', caixaMacia(0.062, 0.120, 0.105, 0.010, 0.004, 'z').translate(0.020, y1 - 0.082, bz)); R.add('tcuB', 'bateria', 'branco', cx(-0.0115, y1 - 0.075, bz, 0.001, 0.055, 0.075)); R.add('tcuB', 'bateria', 'vermelho', cx(0.0, y1 - 0.0195, bz - 0.022, 0.014, 0.010, 0.014)); R.add('tcuB', 'bateria', 'cabo', cx(0.0, y1 - 0.0195, bz + 0.022, 0.014, 0.010, 0.014));
  R.add('tcuB', 'bateria', 'caboV', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(0, y1 - 0.014, bz - 0.022), v3(-0.004, y1 - 0.020, bz - 0.048), v3(0.016, y1 - 0.060, bz - 0.070), v3(px - 0.008, yP - 0.046, Z - 0.010)]), 16, 0.0026, 6)); R.add('tcuB', 'bateria', 'cabo', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(0, y1 - 0.014, bz + 0.022), v3(-0.012, y1 - 0.018, bz - 0.01), v3(0.0, y1 - 0.075, bz - 0.068), v3(px - 0.008, yP - 0.052, Z - 0.018)]), 18, 0.0026, 6));
  // inclinômetro: módulo com nível de bolha desenhado
  const iz = Z - 0.145, iy = y0 + 0.052; R.add('tcuB', 'inclinometro', 'amareloB', cx(0.026, iy, iz, 0.030, 0.050, 0.050)); R.add('tcuB', 'inclinometro', 'usinado', [-1, 1].map((s) => cx(0.034, iy - 0.022, iz + s * 0.031, 0.014, 0.004, 0.012)));
  { const t = tela(256, 256, (g) => { g.fillStyle = '#f6f4ec'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#1c2326'; g.lineWidth = 7; g.beginPath(); g.arc(128, 172, 96, Math.PI, 0); g.stroke(); for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10; g.beginPath(); g.moveTo(128 + Math.cos(a) * 96, 172 + Math.sin(a) * 96); g.lineTo(128 + Math.cos(a) * (i % 5 ? 82 : 68), 172 + Math.sin(a) * (i % 5 ? 82 : 68)); g.stroke(); } g.fillStyle = '#1c2326'; g.font = 'bold 46px Arial,"Liberation Sans",sans-serif'; g.textAlign = 'center'; g.fillText('0°', 128, 52); g.fillText('graus', 128, 232); }, { aniso: 8 }); R.malha(new THREE.Mesh(pl(0.046, 0.046).translate(0.0105, iy, iz), R.mat('inclinometro', avulso('mostradorInc', new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), 0.35))), 'tcuB', 'inclinometro', '', { sombra: false });
    const ag = new THREE.Group(); ag.position.set(0.0098, iy - 0.0079, iz); R.blocos.get('tcuB').g.add(ag); R.malha(new THREE.Mesh(cx(0, 0.0085, 0, 0.0008, 0.017, 0.0022), R.mat('inclinometro', 'vermelhoB')), { g: ag }, 'inclinometro', '', { sombra: false }); R.aoAplicar.push((e, a) => { ag.rotation.x = a; }); }
  // fusível de vidro logo acima da tampa do porta-fusível
  const yf = y0 + 0.036; R.add('tcuB', 'fusivel', 'polimero', [cx(0.019, yf, zF, 0.006, 0.055, 0.022), cx(0.006, yf - 0.026, zF, 0.026, 0.005, 0.020)]); R.add('tcuB', 'fusivel', 'latao', [cilindro(0.0062, 0.010, 0, yf - 0.018, zF, 'y', 18), cilindro(0.0062, 0.010, 0, yf + 0.018, zF, 'y', 18)]); R.add('tcuB', 'fusivel', 'vidro', cilindro(0.0056, 0.030, 0, yf, zF, 'y', 18)); R.add('tcuB', 'fusivel', 'usinado', cilindro(0.0008, 0.030, 0, yf, zF, 'y', 5));
  R.tcu = { mA, mV, mEm, bateria: (x) => pintaBateria(tBat, x), zF, zE, y0 };
  R.aoAplicar.push((e) => { tb.rotation.z = e.corte * 2.45; bt.position.y = 0.010 * e.emerg; });
}
