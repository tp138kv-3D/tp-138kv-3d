// Casca comum a todos os equipamentos: navegação, painel, barra e ligação com a cena.
// Cada equipamento (js/tp.js, js/trafo.js) entrega suas áreas e seu modelo. Montada por js/app.js na primeira abertura.
import { h } from './ui/dom.js';
import { criarPalco } from './ui/palco.js';
import { criarBarra } from './ui/barra.js';
import { criarFolha } from './ui/folha.js';

/** eq = { base: 'trafo/' (prefixo do endereço), areas: [[id, nome, criar]], modelo: configuração do palco } */
export function criarCasca(eq) {
  const $ = (id) => document.getElementById(id);
  const raiz = $('molde').content.firstElementChild.cloneNode(true); $('modelo').replaceChildren(raiz); // um equipamento por vez na página
  const nav = $('nav'), titulo = $('titulo'), abas = $('abas'), corpo = $('corpo'), rodape = $('rodape'), voz = $('voz'), painel = $('painel');

  const areas = {}, AREAS = eq.areas, links = []; let atual = null, ultimaTela = '', pronto = false;
  const palco = criarPalco($('cena'), {
    aoClicar: (id, tipo, n) => { if (areas[atual].aoClicar) areas[atual].aoClicar(id, tipo, n); dica(false); },
    aoPronto: () => { pronto = true; if (raiz.isConnected) document.body.classList.add('pronto'); raiz.querySelector('#carregando')?.remove(); },
    aoMudar: () => barra && barra.atualizar(),
  }, eq.modelo);
  const barra = criarBarra($('barra'), $('selo'), palco, eq.modelo);
  const folha = criarFolha({ painel, palco, barra: $('barra') });
  barra.aoSeparar = () => { if (window.innerHeight < 900) folha.recolher(); };

  const ctx = {
    palco, ir: (area) => { if (daHash() !== area) try { history.pushState(null, '', `#${eq.base}${area}`); } catch { /* página embutida: segue sem histórico */ } entrar(area); },
    areas, href: (area) => `#${eq.base}${area}`,
    /** redesenha o painel; guarda rolagem e foco quando a tela é a mesma */
    atualizar({ topo = false } = {}) {
      const t = areas[atual].tela(), chave = `${atual}/${t.chave || t.titulo}`, mesma = chave === ultimaTela && !topo, y = corpo.scrollTop;
      const k = painel.contains(document.activeElement) ? document.activeElement.dataset.k : null; ultimaTela = chave;
      titulo.replaceChildren(t.titulo);
      $('volta').hidden = !t.volta; $('volta').onclick = t.volta ? t.volta.f : null; if (t.volta) $('volta-texto').textContent = t.volta.t;
      abas.hidden = !t.abas; abas.replaceChildren(...(t.abas || []).map(([id, nome]) => h('button', { class: 'aba', 'data-k': `aba-${id}`, 'aria-pressed': String(id === t.aba), onclick: () => t.aoAba(id) }, nome)));
      corpo.replaceChildren(...[].concat(t.corpo).flat(9).filter(Boolean)); rodape.hidden = !t.rodape; rodape.replaceChildren(...(t.rodape || []).flat(9));
      corpo.scrollTop = mesma ? y : 0;
      if (k) { const a = painel.querySelector(`[data-k="${k}"]:not([disabled])`); if (a) a.focus({ preventScroll: true }); else titulo.focus({ preventScroll: true }); }
      if (!mesma) voz.textContent = t.voz || t.titulo;
      const ativa = abas.querySelector('[aria-pressed=true]'); if (ativa) rolarAte(abas, ativa);
      folha.medir();
    },
    dizer: (t) => { voz.textContent = t; },
    abrirFolha: () => folha.garantir(),
  };
  for (const [id, , criar] of AREAS) areas[id] = criar(ctx);

  function rolarAte(cx, el) { cx.scrollTo({ left: el.offsetLeft - (cx.clientWidth - el.offsetWidth) / 2, behavior: 'auto' }); }
  for (const [id, nome] of AREAS) links.push(h('a', { href: `#${eq.base}${id}`, id: `nav-${id}` }, nome));
  function entrar(id) {
    if (!areas[id]) id = 'inicio';
    atual = id; document.body.dataset.area = id;
    if (nav.firstElementChild !== links[0]) nav.replaceChildren(...links);
    for (const a of links) { const s = a.id === `nav-${id}`; if (s) { a.setAttribute('aria-current', 'page'); rolarAte(nav, a); } else a.removeAttribute('aria-current'); }
    folha.garantir(); barra.configurar(areas[id].barra || {}); ctx.atualizar({ topo: true }); areas[id].entrar();
  }
  const daHash = () => location.hash.replace(/^#/, '').slice(eq.base.length).split('/')[0] || 'inicio';

  // dica de uso do modelo, some no primeiro gesto
  const elDica = $('dica'); function dica(v) { if (!v && elDica) elDica.classList.add('fora'); }
  $('cena').addEventListener('pointerdown', () => dica(false), { once: true });

  // teclado no modelo
  $('cena').addEventListener('keydown', (e) => {
    if (!palco.cena || e.target.closest('button')) return;
    const t = { ArrowLeft: [-0.2, 0, 1], ArrowRight: [0.2, 0, 1], ArrowUp: [0, -0.12, 1], ArrowDown: [0, 0.12, 1], '+': [0, 0, 0.82], '=': [0, 0, 0.82], '-': [0, 0, 1.22] }[e.key];
    if (t) { e.preventDefault(); palco.cena.mover(...t); dica(false); } else if (e.key === '0') palco.centralizar();
  });

  if (palco.erro) {
    pronto = true; document.body.classList.add('sem3d'); $('carregando').remove(); barra.esconder(); dica(false);
    $('cena').append(h('div', { class: 'aviso3d', role: 'status' }, h('h2', {}, 'O modelo 3D não abriu'), h('p', {}, 'Este navegador está sem WebGL 2. Atualize o navegador ou ative a aceleração gráfica. Os textos, a manutenção e o quiz funcionam normalmente.')));
  }
  const api = { palco, areas, ctx, folha };
  return {
    /** volta a pôr na página o equipamento que estava guardado e abre a área */
    entrar(id) { if (!raiz.isConnected) { $('modelo').replaceChildren(raiz); folha.refazer(); } document.body.classList.toggle('pronto', pronto && !palco.erro); window.tp = api; entrar(id); },
    focar() { folha.garantir(); titulo.focus(); },
  };
}
