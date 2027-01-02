// Medidas e registro de peças da PCS em skid. Metros. +X = ponta do painel de média tensão, +Y = cima, +Z = lado das portas dos disjuntores Q1 e Q2.
// O documento não traz cotas: as proporções foram tiradas das fotos e são didáticas.
import * as THREE from 'three';
import { Registro as RegistroBase, mat4, rad, lim, passo, cx, macia, fio, face, recorte, v3, juntar, por, cilindro, caixa, caixaMacia, torno, tubo, retArred, TAU } from '../vcc/base.js';
import { material } from './materiais.js';

export const Y0 = 0.62;                                                                 // topo do piso do skid
export const SK = { x0: -5.0, x1: 5.0, z0: -1.25, z1: 1.25 };                           // base
export const QG = { x0: -4.35, x1: -0.45, z0: -0.75, z1: 0.35, h: 2.25, c: [-4.35, -3.40, -2.40, -1.45, -0.45] }; // QGBT, 4 colunas
export const TR = { x: 1.35, w: 1.72, d: 1.24, r: 0.44, y0: 0.92, y1: 3.02 };           // tanque do transformador
export const MT = { x: 4.45, w: 1.50, d: 1.20, h: 2.35, m: 0.46, zp: -0.17 };           // cabine; a frente olha para +X
export class Registro extends RegistroBase {
  mat(id, nome, zona = '') {
    const p = this.peca(id), k = `${nome.uuid || nome}|${zona}`;
    if (!p.mats.has(k)) { const m = typeof nome === 'string' ? material(nome) : nome; Object.assign(m.userData, { zona, op0: m.opacity, transp: m.transparent }); p.mats.set(k, m); }
    return p.mats.get(k);
  }
}
/** furo escuro, para ventilação e grades */
export const ranhuras = (x, y, z, w, h, n) => Array.from({ length: n }, (_, i) => cx(x, y - h / 2 + (i + 0.5) * h / n, z, w, h / n * 0.45, 0.002));
export const parafusos = (pts, r = 0.008, h = 0.007, eixo = 'z') => pts.map(([x, y, z]) => cilindro(r, h, x, y, z, eixo, 6));
export { THREE, mat4, rad, lim, passo, cx, macia, fio, face, recorte, v3, juntar, por, cilindro, caixa, caixaMacia, torno, tubo, retArred, TAU };
