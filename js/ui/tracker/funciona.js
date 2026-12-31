import { h, icone, I, num, passos, nota } from '../dom.js';
import { PASSOS_FUNCIONAMENTO as PASSOS } from '../../dados/tracker/conceitos.js';
import { anguloTracker, sombra, frente, sol, lado, relogio, LIMITE } from './logica.js';

const CAMADAS = [['energia', 'Energia', 'do sol ao inversor'], ['comando', 'Comando', 'da TCU ao motor'], ['forca', 'Força', 'gira as fileiras'], ['comunicacao', 'Rádio', 'TCU e NCU']];
const legenda = (cam) => h('ul', { class: 'camadas quatro', 'aria-label': 'Caminhos visíveis agora' }, CAMADAS.map(([id, n, d]) => h('li', { class: `${id} ${cam[id] ? '' : 'off'}` }, h('i'), h('span', {}, n, h('small', {}, cam[id] ? d : 'oculto')))));
const NASCE = 6, POE = 18, DIA = 40; // na velocidade 1x, o dia inteiro passa em 40 segundos
const VELOCIDADES = [[0.25, '¼x', 'quatro vezes mais lento'], [0.5, '½x', 'duas vezes mais lento'], [1, '1x', 'normal'], [2, '2x', 'duas vezes mais rápido'], [4, '4x', 'quatro vezes mais rápido']];
const SITUACOES = [['normal', 'Normal', 'segue o sol'], ['vento', 'Vento forte', 'posição de segurança'], ['radio', 'Sem rádio', 'mais de 240 min']];
export default (ctx) => {
  let aba = 'passos', i = 0, hora = 9, vel = 1, recuo = true, sit = 'normal';
  const angulo = () => (sit === 'normal' ? anguloTracker(hora, recuo) : 0);
  const cenaPasso = () => { const p = PASSOS[i]; ctx.palco.mostrar({ modo: 'funcionamento', vista: p.vista, camadas: p.camadas, foco: p.foco || null, sel: null, fluxo: true, hora: p.hora ?? 9, sol: true, angulo: p.angulo ?? -45, ...(p.cena || {}) }); };
  const quadroLab = () => ({ hora, angulo: angulo() });
  // sem o fluxo, a câmera enquadra o caminho inteiro do sol
  const cenaLab = () => ctx.palco.mostrar({ modo: 'funcionamento', sol: true, campo: true, ...quadroLab() });
  const cena = () => (aba === 'passos' ? cenaPasso() : cenaLab());
  const irPasso = (k) => { i = k; ctx.atualizar(); cenaPasso(); };
  function telaPassos() {
    const p = PASSOS[i];
    return { corpo: [legenda(p.camadas), h('h2', { class: 'passo-t' }, p.titulo), h('p', { class: 'abre' }, p.texto),
      h('ol', { class: 'trilha' }, PASSOS.map((q, k) => h('li', {}, h('button', { 'data-k': `passo-${k}`, 'aria-current': k === i ? 'step' : null, onclick: () => irPasso(k) }, q.titulo))))],
    rodape: passos({ i, n: PASSOS.length, aoIr: irPasso, fim: { t: 'Simulação', f: () => { aba = 'lab'; ctx.atualizar({ topo: true }); cena(); } } }) };
  }
  function telaLab() {
    const R = {}, saida = (k, c = '') => (R[k] = h('output', { class: c })), alerta = h('div', { 'aria-live': 'polite' });
    const rh = h('input', { type: 'range', id: 'hora', min: 6, max: 18, step: 0.25, valor: hora, 'data-k': 'hora', oninput: (e) => { if (estado === 'rodando') parar('pausado'); else if (estado === 'fim') estado = 'parado'; hora = +e.target.value; mudar(); pintar(); } });
    // simulação do dia: o relógio anda e o tracker segue o sol
    let estado = 'parado', antes = 0, lido = 0, chaveNota = '';
    const iniciar = h('button', { class: 'botao cheio', 'data-k': 'sim-iniciar', onclick: () => { if (estado === 'rodando') return parar('pausado'); if (estado !== 'pausado') hora = NASCE; estado = 'rodando'; rh.step = 'any'; antes = performance.now(); mudar(); pintar(); requestAnimationFrame(andar); } });
    const zerar = h('button', { class: 'botao', 'data-k': 'sim-zerar', onclick: () => { parar('parado'); hora = NASCE; mudar(); } }, 'Voltar ao início');
    const bv = VELOCIDADES.map(([v, n, d]) => h('button', { 'data-k': `vel-${v}`, 'aria-label': `Velocidade ${n}, ${d}`, onclick: () => { vel = v; pintar(); } }, n));
    const fase = h('p', { class: 'sim-fase' });
    function pintar() {
      iniciar.replaceChildren(icone(estado === 'rodando' ? I.pausar : I.tocar), { parado: 'Iniciar', rodando: 'Pausar', pausado: 'Continuar', fim: 'Iniciar de novo' }[estado]);
      zerar.disabled = estado === 'parado' && hora === NASCE; bv.forEach((b, k) => b.setAttribute('aria-pressed', String(VELOCIDADES[k][0] === vel)));
    }
    function parar(e) { estado = e; rh.step = 0.25; rh.value = hora; pintar(); calc(); }
    function andar(agora) {
      if (estado !== 'rodando') return; if (!iniciar.isConnected) { estado = 'parado'; return; }
      hora = Math.min(POE, hora + (Math.min(250, Math.max(0, agora - antes)) / 1000) * vel * ((POE - NASCE) / DIA)); antes = agora;
      ctx.palco.ajustar(quadroLab()); rh.value = hora; if (agora - lido > 100) { lido = agora; calc(); }
      if (hora >= POE) { parar('fim'); ctx.dizer('Fim do dia. O sol se pôs.'); } else requestAnimationFrame(andar);
    }
    function textoFase(a) {
      if (sit !== 'normal') return 'O sol anda, mas a placa fica deitada em 0°, na posição de segurança.';
      if (hora <= NASCE) return 'O sol está nascendo no leste.'; if (hora >= POE) return Math.abs(a) < 1 ? 'O sol se pôs no oeste. A placa deitou junto.' : 'O sol se pôs no oeste.';
      if (Math.abs(hora - 12) <= 0.3) return 'Meio-dia: o sol está a pino e a placa fica praticamente em 0°.';
      if (hora < 12) return a > -LIMITE ? (sol(hora) < -LIMITE ? 'Começo da manhã: a placa vira para o leste, buscando o sol.' : 'Manhã: a placa sobe junto com o sol, do leste para 0°.') : 'Manhã: a placa está no limite leste, esperando o sol subir.';
      return a < LIMITE ? (sol(hora) > LIMITE ? 'Fim da tarde: o sol desce e a placa vai deitando.' : 'Tarde: a placa desce junto com o sol, para o oeste.') : 'Tarde: a placa está no limite oeste.';
    }
    const mudar = () => { ctx.palco.ajustar(quadroLab()); calc(); };
    const br = [[true, 'Com recuo'], [false, 'Sem recuo']].map(([v, n]) => h('button', { 'data-k': `recuo-${v ? 'sim' : 'nao'}`, onclick: () => { recuo = v; mudar(); } }, n));
    const bs = SITUACOES.map(([id, n, d]) => h('button', { 'data-k': `sit-${id}`, onclick: () => { sit = id; mudar(); } }, n, h('small', {}, d)));
    function calc() {
      const a = angulo(), s = sombra(hora, a), f = frente(hora, a), fx = frente(hora, 0), z = sol(hora);
      R.hora.textContent = relogio(hora); R.ang.textContent = `${num(Math.abs(a), 0)}° ${lado(a)}`; R.sol.textContent = `${num(Math.abs(z), 0)}° ${Math.abs(z) < 0.5 ? 'a pino' : lado(z)}`;
      R.frente.textContent = `${num(f * 100)}%`; R.fixo.textContent = `${num(fx * 100)}%`; R.sombra.textContent = s > 0.005 ? `${num(s * 100)}% da fileira` : 'nenhuma';
      br.forEach((b, k) => { b.setAttribute('aria-pressed', String(recuo === (k === 0))); b.disabled = sit !== 'normal'; }); bs.forEach((b, k) => b.setAttribute('aria-pressed', String(SITUACOES[k][0] === sit)));
      const f0 = textoFase(a); if (fase.textContent !== f0) fase.textContent = f0; zerar.disabled = estado === 'parado' && hora === NASCE;
      const m = [];
      if (sit === 'vento') m.push(nota('atencao', 'Fileira na horizontal', 'Deitada, ela oferece menos área ao vento de lado. O tracker deixa de seguir o sol até o vento baixar. O documento não informa a velocidade que dispara essa proteção.'));
      else if (sit === 'radio') m.push(nota('atencao', 'Passou de 240 minutos sem comunicação', 'A TCU leva a fileira para a posição de segurança, 0° (folha 40). Antes disso, ela segue o sol sozinha.'));
      else if (s > 0.005) m.push(nota('perigo', 'Uma fileira faz sombra na outra', 'Poucas células na sombra já derrubam a produção da fileira. Ligue o recuo e veja a diferença.'));
      else if (recuo && Math.abs(z) > 71 && Math.abs(a) < LIMITE) m.push(nota('seguro', 'Recuo em ação', 'O sol está baixo. A fileira deita um pouco para a sombra não alcançar a vizinha. Parece que o tracker está errado, mas é assim que deve ser.'));
      else if (Math.abs(z) > LIMITE) m.push(nota('', 'No limite de giro', 'O sol está mais baixo que 55°. O tracker para no limite e espera.'));
      else m.push(nota('seguro', 'De frente para o sol', 'O módulo recebe toda a luz direta.'));
      const kn = m[0].textContent; if (kn !== chaveNota) { chaveNota = kn; alerta.replaceChildren(...m); } rh.setAttribute('aria-valuetext', `${relogio(hora)}, tracker a ${num(Math.abs(a))} graus, ${lado(a)}`);
    }
    const corpo = [h('div', { class: 'simular', role: 'group', 'aria-label': 'Simulação do dia' }, h('div', { class: 'sim-botoes' }, iniciar, zerar), h('div', { class: 'sim-vel', role: 'group', 'aria-label': 'Velocidade' }, h('span', {}, 'Velocidade'), bv), fase),
      h('div', { class: 'controle' }, h('label', { for: 'hora' }, 'Hora do dia'), saida('hora', 'grande'), rh),
      h('div', { class: 'secs' }, h('div', { class: 'sec leit' }, h('span', {}, 'Sol'), saida('sol')), h('div', { class: 'sec leit' }, h('span', {}, 'Tracker'), saida('ang'))),
      h('div', { class: 'conta-viva' }, h('div', {}, h('span', {}, 'Luz direta com tracker'), saida('frente', 'mono')), h('div', {}, h('span', {}, 'Luz direta com módulo deitado'), saida('fixo', 'mono')), h('div', {}, h('span', {}, 'Sombra na fileira vizinha'), saida('sombra', 'mono'))), alerta,
      h('p', { class: 'guia' }, 'Recuo contra sombra (backtracking)'), h('div', { class: 'escolha', role: 'group', 'aria-label': 'Recuo contra sombra' }, br),
      h('p', { class: 'guia' }, 'Situação'), h('div', { class: 'escolha', role: 'group', 'aria-label': 'Situação' }, bs),
      h('p', { class: 'miudo' }, 'Conta didática: sol das 6h às 18h passando a pino, terreno plano, 6 m entre eixos e fileira de 1,956 m, como na tela de exemplo da folha 47. Não serve para ajustar o equipamento.')];
    pintar(); calc(); return { corpo };
  }
  return {
    barra: { separar: false, caixa: false, rotulos: true }, entrar: cena,
    aoClicar(id) { if (id) { ctx.areas.pecas.abrir(id); ctx.ir('pecas'); } },
    tela: () => ({ titulo: 'Como funciona', chave: `${aba}${aba === 'passos' ? i : ''}`, voz: aba === 'passos' ? PASSOS[i].titulo : null, abas: [['passos', 'Um dia de sol'], ['lab', 'Simulação']], aba, aoAba: (a) => { aba = a; ctx.atualizar({ topo: true }); cena(); }, ...(aba === 'lab' ? telaLab() : telaPassos()) }),
  };
};
