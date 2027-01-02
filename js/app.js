// Entrada do sistema: tela de início com os equipamentos e abertura do escolhido.
// O 3D de cada equipamento só é baixado e montado quando ele é aberto pela primeira vez.
import { montarEquipamentos } from './ui/equipamentos.js';
import { EQUIPAMENTOS } from './dados/equipamentos.js';

const MODULOS = { 'tp-138': () => import('./tp.js'), 'trafo-110': () => import('./trafo.js'), 'tracker': () => import('./tracker.js'), 'vcc': () => import('./vcc.js'), 'pcs': () => import('./pcs.js') };
const HUB = 'equipamentos', $ = (id) => document.getElementById(id);
const hub = $('equipamentos'), modelo = $('modelo'), voz = $('voz');
const abertos = {}; // equipamentos já montados
let tela = null;

/** endereço -> { eq, area }: '#pecas' é do TP; '#trafo/pecas' é do transformador */
function lerEndereco() {
  const h = location.hash.replace(/^#/, '');
  for (const eq of EQUIPAMENTOS) {
    if (eq.base && h === eq.base.slice(0, -1)) return { eq, area: 'inicio' };
    if (eq.base ? h.startsWith(eq.base) : !EQUIPAMENTOS.some((o) => o.base && h.startsWith(o.base))) { const area = h.slice(eq.base.length).split('/')[0]; if (eq.areas.includes(area) || eq.base) return { eq, area }; }
  }
  return { eq: null, area: HUB };
}
function mostrar(eq) {
  const nova = eq ? eq.id : HUB, mudou = tela !== null && tela !== nova; tela = nova;
  hub.hidden = !!eq; modelo.hidden = !eq; $('nav').hidden = !eq; $('todos').hidden = !eq;
  const nome = eq ? eq.nome : 'Equipamentos em 3D'; $('marca').href = eq ? `#${eq.base}inicio` : `#${HUB}`; $('marca').setAttribute('aria-label', `${nome}, início`); $('marca-texto').textContent = nome;
  document.body.dataset.tela = nova; document.title = eq ? eq.titulo : nome;
  return mudou;
}
const aviso = (t) => { const p = document.createElement('p'); p.id = 'carregando'; p.setAttribute('role', 'status'); p.textContent = t; $('nav').replaceChildren(); modelo.replaceChildren(p); };
async function rota() {
  const { eq, area } = lerEndereco(), mudou = mostrar(eq);
  if (!eq) { document.body.dataset.area = HUB; if (mudou) { voz.textContent = 'Equipamentos em 3D'; $('eqs-titulo').focus({ preventScroll: true }); } return; }
  if (!abertos[eq.id]) {
    document.body.classList.remove('pronto'); document.body.dataset.area = ''; aviso('Montando o modelo');
    try {
      const m = await MODULOS[eq.id]();
      await new Promise((r) => setTimeout(r, 30)); // deixa o aviso aparecer antes do trabalho pesado
      if (tela !== eq.id) return; // a pessoa já foi para outra tela
      if (!abertos[eq.id]) abertos[eq.id] = m.criar();
    } catch (e) { console.error(e); if (tela === eq.id) aviso('Não abriu. Confira a internet e recarregue a página.'); return; }
  }
  abertos[eq.id].entrar(lerEndereco().area); if (mudou) $('titulo').focus({ preventScroll: true });
}
montarEquipamentos(hub);
$('pular').addEventListener('click', (e) => { e.preventDefault(); if (tela === HUB) $('eqs-titulo').focus(); else if (abertos[tela]) abertos[tela].focar(); });
window.addEventListener('hashchange', rota);
rota();
