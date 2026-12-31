import { h, num, passos, nota } from '../dom.js';
import { PASSOS_FUNCIONAMENTO as PASSOS } from '../../dados/tracker/conceitos.js';
import { anguloTracker, sombra, frente, sol, lado, relogio, LIMITE } from './logica.js';

const CAMADAS = [['energia', 'Energia', 'do sol ao inversor'], ['comando', 'Comando', 'da TCU ao motor'], ['forca', 'Força', 'gira as fileiras'], ['comunicacao', 'Rádio', 'TCU e NCU']];
const legenda = (cam) => h('ul', { class: 'camadas quatro', 'aria-label': 'Caminhos visíveis agora' }, CAMADAS.map(([id, n, d]) => h('li', { class: `${id} ${cam[id] ? '' : 'off'}` }, h('i'), h('span', {}, n, h('small', {}, cam[id] ? d : 'oculto')))));
const SITUACOES = [['normal', 'Normal', 'segue o sol'], ['vento', 'Vento forte', 'posição de segurança'], ['radio', 'Sem rádio', 'mais de 240 min']];
export default (ctx) => {
  let aba = 'passos', i = 0, hora = 9, recuo = true, sit = 'normal';
  const angulo = () => (sit === 'normal' ? anguloTracker(hora, recuo) : 0);
  const cenaPasso = () => { const p = PASSOS[i]; ctx.palco.mostrar({ modo: 'funcionamento', vista: p.vista, camadas: p.camadas, foco: p.foco || null, sel: null, fluxo: true, hora: p.hora ?? 9, sol: true, angulo: p.angulo ?? -45, ...(p.cena || {}) }); };
  const quadroLab = () => ({ hora, angulo: angulo() });
  const cenaLab = () => ctx.palco.mostrar({ modo: 'funcionamento', sol: true, fluxo: true, campo: true, camadas: { energia: true, comando: false, forca: false, comunicacao: false }, ...quadroLab() });
  const cena = () => (aba === 'passos' ? cenaPasso() : cenaLab());
  const irPasso = (k) => { i = k; ctx.atualizar(); cenaPasso(); };
  function telaPassos() {
    const p = PASSOS[i];
    return { corpo: [legenda(p.camadas), h('h2', { class: 'passo-t' }, p.titulo), h('p', { class: 'abre' }, p.texto),
      h('ol', { class: 'trilha' }, PASSOS.map((q, k) => h('li', {}, h('button', { 'data-k': `passo-${k}`, 'aria-current': k === i ? 'step' : null, onclick: () => irPasso(k) }, q.titulo))))],
    rodape: passos({ i, n: PASSOS.length, aoIr: irPasso, fim: { t: 'Laboratório', f: () => { aba = 'lab'; ctx.atualizar({ topo: true }); cena(); } } }) };
  }
  function telaLab() {
    const R = {}, saida = (k, c = '') => (R[k] = h('output', { class: c })), alerta = h('div', { 'aria-live': 'polite' });
    const rh = h('input', { type: 'range', id: 'hora', min: 6, max: 18, step: 0.25, valor: hora, 'data-k': 'hora', oninput: (e) => { hora = +e.target.value; mudar(); } });
    const mudar = () => { ctx.palco.ajustar(quadroLab()); calc(); };
    const br = [[true, 'Com recuo'], [false, 'Sem recuo']].map(([v, n]) => h('button', { 'data-k': `recuo-${v ? 'sim' : 'nao'}`, onclick: () => { recuo = v; mudar(); } }, n));
    const bs = SITUACOES.map(([id, n, d]) => h('button', { 'data-k': `sit-${id}`, onclick: () => { sit = id; mudar(); } }, n, h('small', {}, d)));
    function calc() {
      const a = angulo(), s = sombra(hora, a), f = frente(hora, a), fx = frente(hora, 0), z = sol(hora);
      R.hora.textContent = relogio(hora); R.ang.textContent = `${num(Math.abs(a), 0)}° ${lado(a)}`; R.sol.textContent = `${num(Math.abs(z), 0)}° ${Math.abs(z) < 0.5 ? 'a pino' : lado(z)}`;
      R.frente.textContent = `${num(f * 100)}%`; R.fixo.textContent = `${num(fx * 100)}%`; R.sombra.textContent = s > 0.005 ? `${num(s * 100)}% da fileira` : 'nenhuma';
      br.forEach((b, k) => { b.setAttribute('aria-pressed', String(recuo === (k === 0))); b.disabled = sit !== 'normal'; }); bs.forEach((b, k) => b.setAttribute('aria-pressed', String(SITUACOES[k][0] === sit)));
      const m = [];
      if (sit === 'vento') m.push(nota('atencao', 'Fileira na horizontal', 'Deitada, ela oferece menos área ao vento de lado. O tracker deixa de seguir o sol até o vento baixar. O documento não informa a velocidade que dispara essa proteção.'));
      else if (sit === 'radio') m.push(nota('atencao', 'Passou de 240 minutos sem comunicação', 'A TCU leva a fileira para a posição de segurança, 0° (folha 40). Antes disso, ela segue o sol sozinha.'));
      else if (s > 0.005) m.push(nota('perigo', 'Uma fileira faz sombra na outra', 'Poucas células na sombra já derrubam a produção da fileira. Ligue o recuo e veja a diferença.'));
      else if (recuo && Math.abs(z) > 71 && Math.abs(a) < LIMITE) m.push(nota('seguro', 'Recuo em ação', 'O sol está baixo. A fileira deita um pouco para a sombra não alcançar a vizinha. Parece que o tracker está errado, mas é assim que deve ser.'));
      else if (Math.abs(z) > LIMITE) m.push(nota('', 'No limite de giro', 'O sol está mais baixo que 55°. O tracker para no limite e espera.'));
      else m.push(nota('seguro', 'De frente para o sol', 'O módulo recebe toda a luz direta.'));
      alerta.replaceChildren(...m); rh.setAttribute('aria-valuetext', `${relogio(hora)}, tracker a ${num(Math.abs(a))} graus, ${lado(a)}`);
    }
    const corpo = [h('div', { class: 'controle' }, h('label', { for: 'hora' }, 'Hora do dia'), saida('hora', 'grande'), rh),
      h('div', { class: 'secs' }, h('div', { class: 'sec leit' }, h('span', {}, 'Sol'), saida('sol')), h('div', { class: 'sec leit' }, h('span', {}, 'Tracker'), saida('ang'))),
      h('div', { class: 'conta-viva' }, h('div', {}, h('span', {}, 'Luz direta com tracker'), saida('frente', 'mono')), h('div', {}, h('span', {}, 'Luz direta com módulo deitado'), saida('fixo', 'mono')), h('div', {}, h('span', {}, 'Sombra na fileira vizinha'), saida('sombra', 'mono'))), alerta,
      h('p', { class: 'guia' }, 'Recuo contra sombra (backtracking)'), h('div', { class: 'escolha', role: 'group', 'aria-label': 'Recuo contra sombra' }, br),
      h('p', { class: 'guia' }, 'Situação'), h('div', { class: 'escolha', role: 'group', 'aria-label': 'Situação' }, bs),
      h('p', { class: 'miudo' }, 'Conta didática: sol das 6h às 18h passando a pino, terreno plano, 6 m entre eixos e fileira de 1,956 m, como na tela de exemplo da folha 47. Não serve para ajustar o equipamento.')];
    calc(); return { corpo };
  }
  return {
    barra: { separar: false, caixa: false, rotulos: true }, entrar: cena,
    aoClicar(id) { if (id) { ctx.areas.pecas.abrir(id); ctx.ir('pecas'); } },
    tela: () => ({ titulo: 'Como funciona', chave: `${aba}${aba === 'passos' ? i : ''}`, voz: aba === 'passos' ? PASSOS[i].titulo : null, abas: [['passos', 'Um dia de sol'], ['lab', 'Laboratório']], aba, aoAba: (a) => { aba = a; ctx.atualizar({ topo: true }); cena(); }, ...(aba === 'lab' ? telaLab() : telaPassos()) }),
  };
};
