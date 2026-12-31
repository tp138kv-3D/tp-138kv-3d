// Painel: ao lado no computador; no celular, folha inferior com três alturas (recolhida, meia, alta).
export const lateral = window.matchMedia('(min-width: 900px), (min-width: 600px) and (orientation: landscape) and (max-height: 560px)');

export function criarFolha({ painel, palco, barra }) {
  const alca = document.getElementById('alca'), raiz = document.documentElement;
  let estado = 'meia', arrasto = null;
  const topo = () => document.getElementById('topo').offsetHeight, H = () => window.innerHeight - topo();
  const alt = (e) => (e === 'recolhida' ? 84 : e === 'alta' ? Math.round(H() * 0.86) : Math.round(H() * 0.52));
  const aplicar = (px) => raiz.style.setProperty('--folha', `${Math.round(px)}px`);
  const selo = document.getElementById('selo'), livre = () => (selo.hidden ? 8 : selo.offsetHeight + 16);
  function medir() {
    if (!painel.offsetParent) return; // na tela de equipamentos o painel está oculto
    const l = lateral.matches, bh = barra.hidden ? 0 : barra.offsetHeight + 10;
    if (l) { const r = painel.getBoundingClientRect(); palco.margens({ top: livre(), left: 0, right: window.innerWidth - r.left, bottom: bh }); }
    else if (estado !== 'alta') palco.margens({ top: livre(), left: 0, right: 0, bottom: alt(estado) + bh }); // na alta o 3D fica como estava
  }
  function por(e) {
    estado = e; painel.dataset.altura = e; if (!lateral.matches) aplicar(alt(e));
    alca.setAttribute('aria-expanded', String(e !== 'recolhida')); alca.setAttribute('aria-label', e === 'recolhida' ? 'Abrir o painel' : 'Recolher o painel'); medir();
  }
  alca.addEventListener('click', () => { if (alca.arrastou) { alca.arrastou = false; return; } por(estado === 'recolhida' ? 'meia' : 'recolhida'); });
  const cab = document.getElementById('cabeca');
  const ini = (e) => { if (lateral.matches || e.target.closest('button:not(#alca), a')) return; arrasto = { y: e.clientY, h: painel.offsetHeight, id: e.pointerId, mexeu: false, t: performance.now() }; };
  const move = (e) => { if (!arrasto || e.pointerId !== arrasto.id) return; const d = arrasto.y - e.clientY; if (!arrasto.mexeu && Math.abs(d) < 6) return; if (!arrasto.mexeu) { arrasto.mexeu = true; cab.setPointerCapture(e.pointerId); painel.classList.add('arrastando'); } aplicar(Math.max(70, Math.min(H() * 0.92, arrasto.h + d))); };
  const fim = (e) => { if (!arrasto || e.pointerId !== arrasto.id) return; const a = arrasto; arrasto = null; painel.classList.remove('arrastando'); if (!a.mexeu) return; alca.arrastou = e.target === alca; setTimeout(() => { alca.arrastou = false; }, 60);
    const v = (a.y - e.clientY) / Math.max(1, performance.now() - a.t), px = painel.offsetHeight, ordem = ['recolhida', 'meia', 'alta']; let k = ordem.map((o) => Math.abs(alt(o) - px)).reduce((m, x, i, l) => (x < l[m] ? i : m), 0); if (Math.abs(v) > 0.5) k = Math.max(0, Math.min(2, ordem.indexOf(estado) + Math.sign(v))); por(ordem[k]); };
  cab.addEventListener('pointerdown', ini); cab.addEventListener('pointermove', move); cab.addEventListener('pointerup', fim); cab.addEventListener('pointercancel', fim);
  const refaz = () => { if (painel.isConnected) por(estado); }; window.addEventListener('resize', refaz); lateral.addEventListener('change', refaz);
  new ResizeObserver(medir).observe(barra); new ResizeObserver(medir).observe(selo);
  por('meia');
  return { medir, refazer: refaz, garantir() { if (!lateral.matches && estado !== 'meia') por('meia'); }, recolher() { if (!lateral.matches) por('recolhida'); }, get estado() { return estado; } };
}
