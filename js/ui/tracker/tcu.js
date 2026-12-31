// TCU: teclado que funciona, comissionamento guiado, reset local, alarmes e exercícios.
import { h, icone, I, num, nota, passos } from '../dom.js';
import { TECLAS, LEDS, MODOS, COMISSIONAMENTO, RESET, ALARMES_TREINO } from '../../dados/tracker/tcu.js';
import { ALARMES } from '../../dados/tracker/procedimentos.js';
import { criarCasos } from '../casos.js';
import { INTERNAS } from './modelo.js';
import { anguloTracker, lado, LIMITE } from './logica.js';

const CICLO = ['auto', 'manual', 'off'], NOME = { auto: 'Automático', manual: 'Manual', off: 'Desligado' }, LED = { auto: 'pisca uma vez, com pausa', manual: 'pisca sem parar', off: 'apagado', fixo: 'aceso, sem piscar' };
const mesmas = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
export default (ctx) => {
  let aba = 'teclado', modo = 'auto', ang = anguloTracker(9), emerg = false, dormindo = false, bat = false, msg = 'Em automático, a TCU segue o sol sozinha.';
  let nPasso = 0, presas = [], aviso = null, feito = false, nReset = 0, alarme = null;
  const casos = criarCasos(ctx, { SITUACOES: ALARMES_TREINO, quadro: (c) => ({ foco: c.peca, vista: INTERNAS.has(c.peca) ? 'corte' : 'externa' }), ir: () => ir({ topo: true }) });
  const cena = () => {
    if (aba === 'teclado') return ctx.palco.mostrar({ foco: 'tcu', sel: null, angulo: ang, led: dormindo ? 'off' : modo, emergencia: emerg });
    if (aba === 'nova') return ctx.palco.mostrar({ foco: 'tcu', sel: null, angulo: 0, ...(COMISSIONAMENTO[nPasso].cena || {}) });
    if (aba === 'reset') return ctx.palco.mostrar({ foco: 'fusivel', sel: null, ...(RESET[nReset].cena || {}) });
    if (aba === 'casos') return casos.cena();
    const a = ALARMES.find((x) => x.id === alarme); return ctx.palco.mostrar(a ? { foco: a.peca, vista: INTERNAS.has(a.peca) ? 'corte' : 'externa', alarme: true, bateria: a.limite ? a.limite - 5 : 90 } : { foco: 'tcu', sel: null });
  };
  function ir(o) { ctx.atualizar(o); cena(); }
  const diz = (t) => { msg = t; ctx.atualizar(); ctx.dizer(t); };

  /** painel da TCU desenhado; ligadas = teclas presas, led = estado do verde */
  const painel = ({ led, ligadas = [], alarmeOn = false, carga = 90, aoTecla }) => h('div', { class: 'tcu', role: 'group', 'aria-label': 'Teclado da TCU' },
    h('div', { class: 'tcu-luzes' }, h('span', {}, 'Alarm', h('i', { class: `luz verm ${alarmeOn ? 'on' : ''}` })), h('span', {}, 'Mode', h('i', { class: `luz verde ${led}` })), h('span', { class: 'tcu-bat', 'aria-label': `Bateria em ${carga}%` }, [20, 45, 70, 85].map((v) => h('i', { class: carga >= v ? 'on' : '' })))),
    h('div', { class: 'tcu-teclas' }, TECLAS.map((t) => h('button', { 'data-k': `tecla-${t.id}`, class: `t-${t.id}`, 'aria-pressed': ligadas.includes(t.id) ? 'true' : null, onclick: () => aoTecla(t.id) }, t.nome))));

  function apertar(t) {
    bat = false;
    if (t === 'sleep') { dormindo = !dormindo; diz(dormindo ? 'Tela em repouso. As luzes apagam.' : 'Tela ligada de novo.'); return cena(); }
    if (dormindo) return diz('A tela está em repouso. Aperte Sleep ON/OFF para acordar.');
    if (t === 'battery') { bat = true; return diz('A barra mostra a carga da bateria. Com luz amarela ou vermelha, meça a corrente de carga e a tensão que vêm do painel dedicado (folha 43).'); }
    if (t === 'mode') { modo = CICLO[(CICLO.indexOf(modo) + 1) % 3]; if (modo === 'auto' && !emerg) ang = anguloTracker(9); diz({ auto: emerg ? 'Automático, mas a emergência está apertada: a fileira não anda.' : 'Automático: a fileira volta a seguir o sol.', manual: 'Manual: agora quem manda são as teclas WEST e EAST.', off: 'Desligado: a fileira não se move.' }[modo]); return cena(); }
    if (emerg) return diz('Nada acontece: o botão de emergência está apertado.');
    if (modo !== 'manual') return diz(modo === 'auto' ? 'Em automático as setas não movem. Aperte MODE até entrar em manual.' : 'Desligado não move. Aperte MODE.');
    if (t === 'zero') return diz('Sozinha, a tecla ZERO não aparece no documento. Junto com EAST, ela grava a posição atual como 0°. Treine isso na aba TCU nova.'); { const n = ang + (t === 'west' ? 10 : -10); ang = Math.max(-LIMITE, Math.min(LIMITE, Math.round(n / 5) * 5)); diz(Math.abs(n) > LIMITE ? `Limite de ${LIMITE}°. Passar daqui gera o alarme Out Of Range.` : `Girando para ${t === 'west' ? 'oeste' : 'leste'}. Agora está em ${num(Math.abs(ang))}°${ang ? ` ${lado(ang)}` : ''}.`); }
    cena();
  }
  const teclado = () => ({ chave: 'teclado', corpo: [h('p', { class: 'guia' }, 'Aperte as teclas e veja a fileira responder no modelo.'),
    painel({ led: dormindo ? 'off' : modo, carga: 90, ligadas: bat ? ['battery'] : [], aoTecla: apertar }),
    h('button', { class: `botao largo emerg ${emerg ? 'on' : ''}`, 'data-k': 'emerg', 'aria-pressed': String(emerg), onclick: () => { emerg = !emerg; if (!emerg && modo === 'auto') ang = anguloTracker(9); diz(emerg ? 'Emergência apertada. O motor não gira. Para trabalhar na fileira, ainda é preciso bloquear o disjuntor (folha 21).' : 'Emergência liberada.'); cena(); } }, emerg ? 'Soltar a emergência' : 'Apertar a emergência'),
    h('div', { class: 'conta-viva' }, h('div', {}, h('span', {}, 'Modo'), h('b', {}, NOME[modo])), h('div', {}, h('span', {}, 'LED verde'), h('b', {}, dormindo ? LED.off : LED[modo])), h('div', {}, h('span', {}, 'Ângulo'), h('b', {}, `${num(Math.abs(ang))}° ${lado(ang)}`))),
    h('p', { class: 'nota tcu-msg' }, msg),
    h('h2', {}, 'O que faz cada tecla'), h('dl', { class: 'ficha' }, TECLAS.map((t) => h('div', {}, h('dt', {}, t.nome), h('dd', {}, t.funcao), t.obs && h('dd', { class: 'miudo' }, t.obs)))),
    h('h2', {}, 'O que dizem os LEDs'), h('dl', { class: 'ficha' }, LEDS.map((l) => h('div', {}, h('dt', {}, l.nome), h('dd', {}, l.significado), l.obs && h('dd', { class: 'miudo' }, l.obs)))),
    h('h2', {}, 'Modos de operação'), h('dl', { class: 'ficha' }, MODOS.map((m) => h('div', {}, h('dt', {}, m.nome), h('dd', {}, m.texto), h('dd', { class: 'liga' }, m.cuidado), m.obs && h('dd', { class: 'miudo' }, m.obs)))),
    h('p', { class: 'miudo' }, 'Simulação de estudo. A ordem dos modos na tecla MODE, o passo de 10° e a hora fixa em 9h são escolhas deste modelo. O efeito da tecla Sleep também: o documento não explica essa tecla.')] });

  const irPasso = (k) => { nPasso = k; presas = []; aviso = null; feito = false; ir({ topo: true }); };
  function tentar(t) {
    const p = COMISSIONAMENTO[nPasso], alvo = p.acao; if (feito || !alvo) return;
    if (!alvo.includes(t)) { aviso = 'Essa tecla não faz parte deste passo. Leia de novo.'; presas = []; } else { aviso = null; presas = presas.includes(t) ? presas.filter((x) => x !== t) : [...presas, t]; if (mesmas(presas, alvo)) { feito = true; } else if (alvo.length > 1) aviso = 'Segure essa e aperte a outra junto.'; }
    ctx.atualizar(); ctx.dizer(feito ? 'Certo. Siga para o próximo passo.' : aviso || '');
  }
  function nova() {
    const p = COMISSIONAMENTO[nPasso], led = (p.cena && p.cena.led) || 'auto';
    return { chave: `nova${nPasso}`, voz: p.titulo, corpo: [h('p', { class: 'placar' }, `Passo ${nPasso + 1} de ${COMISSIONAMENTO.length}, folhas 29 a 31`), h('h2', { class: 'passo-t' }, p.titulo), h('p', { class: 'abre' }, p.texto),
      p.acao && [h('p', { class: 'guia' }, p.acao.length > 1 ? 'Sua vez: aperte as teclas juntas.' : 'Sua vez: aperte a tecla certa.'), painel({ led, ligadas: presas, aoTecla: tentar }), h('div', { 'aria-live': 'polite' }, feito ? nota('seguro', 'Certo', p.depois || 'Siga para o próximo passo.') : aviso && nota('atencao', 'Ainda não', aviso))], p.porque && nota('', 'Por quê', p.porque), p.obs && nota('conferir', 'Conferir com o fabricante', p.obs)],
    rodape: passos({ i: nPasso, n: COMISSIONAMENTO.length, aoIr: irPasso, fim: { t: 'Ver o reset', f: () => { aba = 'reset'; nReset = 0; ir({ topo: true }); } } }) };
  }
  function reset() {
    const p = RESET[nReset];
    return { chave: 'reset', voz: p.titulo, corpo: [h('p', { class: 'guia' }, 'O reset local resolve muitos alarmes. São sete passos, folhas 44 a 46.'), h('h2', { class: 'passo-t' }, p.titulo), h('p', { class: 'abre' }, p.texto), p.porque && nota('', 'Por quê', p.porque), p.obs && nota('conferir', 'Conferir com o fabricante', p.obs),
      h('ol', { class: 'trilha' }, RESET.map((q, k) => h('li', {}, h('button', { 'data-k': `reset-${k}`, 'aria-current': k === nReset ? 'step' : null, onclick: () => { nReset = k; ir(); } }, q.titulo)))), nota('perigo', 'Conector MC4 com sol', 'O módulo tem tensão sempre que há luz. Não abra MC4 com corrente passando e não toque nos contatos.')],
    rodape: passos({ i: nReset, n: RESET.length, aoIr: (k) => { nReset = k; ir({ topo: true }); }, fim: { t: 'Ver os alarmes', f: () => { aba = 'alarmes'; ir({ topo: true }); } } }) };
  }
  function alarmes() {
    if (!alarme) return { chave: 'alarmes', corpo: [h('p', { class: 'guia' }, 'São os alarmes da tela da TCU, na ordem do documento.'), h('ul', { class: 'lista' }, ALARMES.map((a) => h('li', {}, h('button', { class: 'item', 'data-k': `alarme-${a.id}`, onclick: () => { alarme = a.id; ir({ topo: true }); } }, h('span', {}, h('strong', {}, a.nome), h('small', {}, a.significado)), icone(I.vai)))))] };
    const a = ALARMES.find((x) => x.id === alarme), k = ALARMES.indexOf(a);
    return { titulo: a.nome, chave: a.id, volta: { t: 'Alarmes', f: () => { alarme = null; ir({ topo: true }); } }, corpo: [h('p', { class: 'abre' }, a.significado), h('h2', {}, 'O que fazer'), [].concat(a.oQueFazer || 'O documento não explica este alarme.').map((t) => h('p', {}, t)), h('small', { class: 'folha' }, `Folha ${a.folhas || a.folha}`), a.obs && nota('conferir', 'Conferir com o fabricante', a.obs)],
      rodape: passos({ i: k, n: ALARMES.length, aoIr: (n) => { alarme = ALARMES[n].id; ir({ topo: true }); }, fim: { t: 'Exercícios', f: () => { alarme = null; aba = 'casos'; ir({ topo: true }); } } }) };
  }
  return {
    barra: { vista: true, separar: false, caixa: false, rotulos: true }, entrar: cena, aoClicar(id) { if (id) ctx.palco.ajustar({ sel: id }); },
    tela: () => { const t = { teclado, nova, reset, alarmes, casos: () => casos.tela() }[aba](); return { titulo: 'TCU: o cérebro da fileira', ...(!t.volta && { abas: [['teclado', 'Teclado'], ['nova', 'TCU nova'], ['reset', 'Reset'], ['alarmes', 'Alarmes'], ['casos', 'Exercícios']], aba, aoAba: (a) => { aba = a; alarme = null; casos.sair(); ir({ topo: true }); } }), ...t }; },
  };
};
