// Rótulos em HTML (botões reais: nítidos, tocáveis e acessíveis) com linhas de chamada em SVG.
import * as THREE from 'three';

const CSS = `
.cena-rotulos{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2;font-family:var(--fonte-texto,"Segoe UI",Roboto,"Noto Sans","Helvetica Neue",Arial,sans-serif)}
.cena-rotulos svg{position:absolute;inset:0;width:100%;height:100%}
.cena-rotulos path{fill:none;stroke:#2b211a;stroke-width:1.4;opacity:.75}
.cena-rotulos circle{fill:#fff;stroke:#2b211a;stroke-width:1.6}
.cena-rotulos .sel path,.cena-rotulos .sel circle{stroke:#00667a;stroke-width:2.4;opacity:1}
.cena-rotulo{position:absolute;left:0;top:0;display:flex;align-items:center;gap:6px;height:30px;padding:0 11px 0 3px;border:1.5px solid #2b211a;border-radius:15px;background:#fffdf8;color:#2b211a;font:600 13px/1 inherit;font-family:inherit;white-space:nowrap;cursor:pointer;pointer-events:auto;box-shadow:0 1px 3px rgba(43,33,26,.28);will-change:transform;touch-action:manipulation}
.cena-rotulo::after{content:"";position:absolute;inset:-6px}
.cena-rotulo b{display:grid;place-items:center;min-width:24px;height:24px;padding:0 3px;box-sizing:border-box;border-radius:12px;background:#7a2a1a;color:#fff;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}
.cena-rotulo.num{padding:0;width:30px;justify-content:center;gap:0}.cena-rotulo.num span{display:none}
.cena-rotulo.nome{padding:0 11px}
.cena-rotulo:hover{background:#f6e7d6}.cena-rotulo:focus-visible{outline:3px solid #00667a;outline-offset:2px}
.cena-rotulo.sel{background:#00667a;border-color:#00667a;color:#fff}.cena-rotulo.sel b{background:#fff;color:#00556a}
.cena-rotulo[hidden]{display:none}`;

export class Rotulos {
  constructor(container, { aoClicar, aoPassar }) {
    if (!document.getElementById('cena-rotulos-css')) { const st = document.createElement('style'); st.id = 'cena-rotulos-css'; st.textContent = CSS; document.head.appendChild(st); }
    this.el = document.createElement('div'); this.el.className = 'cena-rotulos';
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('aria-hidden', 'true'); this.el.appendChild(this.svg);
    container.appendChild(this.el);
    this.itens = new Map(); this.cb = { aoClicar, aoPassar }; this.v = new THREE.Vector3();
  }
  /** defs: [{id, n, nome, tipo, pos(v)→Vector3 mundo, visivel(cam)→bool}] */
  definir(chave, defs) {
    for (const d of defs) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cena-rotulo'; b.hidden = true;
      b.innerHTML = d.n ? `<b>${d.n}</b><span></span>` : '<span></span>'; b.querySelector('span').textContent = d.nome;
      if (!d.n) b.classList.add('nome');
      b.setAttribute('aria-label', d.n ? `${d.n} ${d.nome}` : d.nome); b.title = d.nome;
      b.addEventListener('click', (e) => { e.stopPropagation(); this.cb.aoClicar(d.id, d.tipo); });
      b.addEventListener('pointerenter', () => this.cb.aoPassar(d.id, d.tipo)); b.addEventListener('pointerleave', () => this.cb.aoPassar(null, d.tipo));
      this.el.appendChild(b);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = '<path/><circle r="3.4"/>'; g.style.display = 'none'; this.svg.appendChild(g);
      this.itens.set(`${chave}/${d.id}`, { ...d, chave, b, g, path: g.firstChild, ponto: g.lastChild, larg: 0 });
    }
  }
  medir(it, soNum) { const k = soNum ? 'ln' : 'lt'; if (!it[k]) { it.b.hidden = false; it[k] = it.b.offsetWidth || 30; } return it[k]; }
  /** op: {ligado, chave, camera, W, H, m (margens), sel, borda:{esq,dir} px da silhueta} */
  atualizar({ ligado, chave, camera, W, H, m, sel, borda, descruzar = false }) {
    const vis = [];
    const util = { x0: m.left + 6, x1: W - m.right - 6, y0: m.top + 6, y1: H - m.bottom - 6 };
    for (const it of this.itens.values()) {
      let ok = it.chave === chave && (ligado || it.id === sel) && it.visivel(camera);
      if (ok) {
        it.pos(this.v); this.v.project(camera);
        it.x = (this.v.x * 0.5 + 0.5) * W; it.y = (-this.v.y * 0.5 + 0.5) * H;
        ok = this.v.z < 1 && it.x > util.x0 - 4 && it.x < util.x1 + 4 && it.y > util.y0 - 4 && it.y < util.y1 + 4;
      }
      it.ok = ok;
      if (ok) vis.push(it); else if (!it.oculto) { it.b.hidden = true; it.g.style.display = 'none'; it.oculto = true; }
    }
    if (!vis.length) return;
    const ALT = vis.length * 18 > util.y1 - util.y0 ? 31 : 36, largUtil = util.x1 - util.x0;
    if (chave === 'tp') {
      const meio = borda.eixo;
      for (const it of vis) {
        it.fora = false; const n = largUtil < 620; it.num = n && it.id !== sel; it.b.classList.toggle('num', it.num);
        it.larg = this.medir(it, it.num);
        const d = it.x - meio; if (!it.lado || Math.abs(d) > 14) it.lado = d < 0 ? -1 : 1;
      }
      // equilibra as colunas se uma não couber
      const cabe = Math.max(1, Math.floor((util.y1 - util.y0) / ALT));
      for (const l of [-1, 1]) { const c = vis.filter((q) => q.lado === l); if (c.length > cabe) c.sort((a, b) => Math.abs(a.x - meio) - Math.abs(b.x - meio)).slice(0, c.length - cabe).forEach((q) => { q.lado = -l; }); }
      for (const l of [-1, 1]) {
        const c = vis.filter((q) => q.lado === l).sort((a, b) => a.y - b.y);
        // o que não cabe na altura some do modelo (continua na lista); os selecionados ficam
        while (c.length > cabe) { let i = 1; for (let k = 2; k < c.length - 1; k++) if (c[k].id !== sel && c[k + 1].y - c[k - 1].y < c[i + 1].y - c[i - 1].y) i = k; const q = c.splice(i, 1)[0]; if (!q) break; q.fora = true; q.b.hidden = true; q.g.style.display = 'none'; q.oculto = true; }
        espalhar(c, ALT, util.y0 + 15, util.y1 - 15);
        const lim = l < 0 ? Math.max(util.x0 + 32, borda.esq - 30) : Math.min(util.x1 - 32, borda.dir + 30);
        for (const it of c) { it.lx = l < 0 ? Math.max(util.x0, lim - it.larg) : Math.min(util.x1 - it.larg, lim); it.px = l < 0 ? it.lx + it.larg : it.lx; }
        if (descruzar) descruza(c);
      }
    } else {
      const ord = vis.sort((a, b) => b.y - a.y), postos = [];
      for (const it of ord) {
        it.larg = this.medir(it, false); it.lx = Math.min(util.x1 - it.larg, Math.max(util.x0, it.x - it.larg / 2)); const dy = it.id === 'cabo-secundario' ? 34 : -34; let y = it.y + dy; it.baixo = dy > 0;
        let k = 0; for (; k < 12; k++) { const h = postos.find((p) => Math.abs(p.y - y) < 33 && it.lx < p.x1 + 5 && it.lx + it.larg > p.x0 - 5); if (!h) break; y = h.y + dy; }
        // em tela estreita, some o rótulo que não coube perto do equipamento
        if (largUtil < 620 && (k > 2 || y < util.y0 + 12) && it.id !== sel) { it.fora = true; it.b.hidden = true; it.g.style.display = 'none'; it.oculto = true; continue; } it.fora = false;
        it.ly = Math.min(util.y1 - 15, Math.max(util.y0 + 15, y)); it.px = Math.min(it.lx + it.larg - 12, Math.max(it.lx + 12, it.x)); postos.push({ x0: it.lx, x1: it.lx + it.larg, y: it.ly });
      }
    }
    for (const it of vis) {
      if (it.fora) continue;
      if (it.oculto !== false) { it.b.hidden = false; it.g.style.display = ''; it.oculto = false; }
      it.b.style.transform = `translate(${it.lx.toFixed(1)}px,${(it.ly - 15).toFixed(1)}px)`;
      const s = it.id === sel; if (it.sel !== s) { it.sel = s; it.b.classList.toggle('sel', s); it.g.classList.toggle('sel', s); it.b.setAttribute('aria-pressed', s); }
      const yb = chave === 'tp' ? it.ly : it.baixo ? it.ly - 15 : it.ly + 15;
      it.path.setAttribute('d', `M${it.px.toFixed(1)} ${yb.toFixed(1)}L${it.x.toFixed(1)} ${it.y.toFixed(1)}`);
      it.ponto.setAttribute('cx', it.x.toFixed(1)); it.ponto.setAttribute('cy', it.y.toFixed(1));
    }
  }
  destruir() { this.el.remove(); }
}

/** troca a altura de rótulos do mesmo lado enquanto houver linhas de chamada cruzadas */
function descruza(c) {
  const lado = (ax, ay, bx, by, x, y) => Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax));
  const cruza = (p, q) => lado(p.px, p.ly, p.x, p.y, q.px, q.ly) !== lado(p.px, p.ly, p.x, p.y, q.x, q.y) && lado(q.px, q.ly, q.x, q.y, p.px, p.ly) !== lado(q.px, q.ly, q.x, q.y, p.x, p.y);
  for (let n = 0, troca = true; troca && n < 40; n++) { troca = false; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (cruza(c[i], c[j])) { const y = c[i].ly; c[i].ly = c[j].ly; c[j].ly = y; troca = true; } }
}

function espalhar(c, alt, y0, y1) {
  c.forEach((q) => { q.ly = Math.min(y1, Math.max(y0, q.y)); });
  for (let i = 1; i < c.length; i++) if (c[i].ly < c[i - 1].ly + alt) c[i].ly = c[i - 1].ly + alt;
  if (c.length && c[c.length - 1].ly > y1) { c[c.length - 1].ly = y1; for (let i = c.length - 2; i >= 0; i--) if (c[i].ly > c[i + 1].ly - alt) c[i].ly = c[i + 1].ly - alt; }
}
