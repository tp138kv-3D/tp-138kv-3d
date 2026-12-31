// Entrada do sistema: tela de início com os equipamentos e abertura do escolhido.
// O 3D só é montado quando o equipamento é aberto pela primeira vez.
import { montarEquipamentos } from './ui/equipamentos.js';

const HUB = 'equipamentos', $ = (id) => document.getElementById(id);
const hub = $('equipamentos'), modelo = $('modelo'), voz = $('voz');
const daHash = () => location.hash.replace(/^#/, '').split('/')[0] || HUB;
const AREAS_TP = ['inicio', 'pecas', 'funciona', 'subestacao', 'manutencao', 'placa', 'quiz', 'consulta'];
const baixarTP = () => import('./tp.js');
let tela = null, tp = null;

function mostrar(nova) {
  const mudou = tela !== null && tela !== nova; tela = nova;
  const noHub = nova === HUB; hub.hidden = !noHub; modelo.hidden = noHub; $('nav').hidden = noHub; $('todos').hidden = noHub;
  $('marca').href = noHub ? `#${HUB}` : '#inicio'; $('marca').setAttribute('aria-label', noHub ? 'Equipamentos em 3D, início' : 'TP 138 kV, início'); $('marca-texto').textContent = noHub ? 'Equipamentos em 3D' : 'TP 138 kV';
  document.body.dataset.tela = noHub ? HUB : 'tp'; document.title = noHub ? 'Equipamentos em 3D' : 'TP 138 kV em 3D';
  return mudou;
}
async function rota() {
  const id = daHash();
  if (!AREAS_TP.includes(id)) {
    const mudou = mostrar(HUB); document.body.dataset.area = HUB;
    if (mudou) { voz.textContent = 'Equipamentos em 3D'; $('eqs-titulo').focus({ preventScroll: true }); }
    baixarTP().catch(() => {}); // adianta o download; a montagem fica para a abertura
    return;
  }
  const mudou = mostrar('tp');
  if (!tp) {
    try {
      const { criarTP } = await baixarTP();
      await new Promise((r) => setTimeout(r, 30)); // deixa "Montando o modelo" aparecer antes do trabalho pesado
      if (tela !== 'tp') return; // voltou antes de abrir
      if (!tp) tp = criarTP();
    } catch (e) { console.error(e); const c = $('carregando'); if (c) c.textContent = 'Não abriu. Confira a internet e recarregue a página.'; return; }
  }
  tp.entrar(daHash()); if (mudou) $('titulo').focus({ preventScroll: true });
}
montarEquipamentos(hub);
$('pular').addEventListener('click', (e) => { e.preventDefault(); if (tela === HUB) $('eqs-titulo').focus(); else if (tp) tp.focar(); });
window.addEventListener('hashchange', rota);
rota();
