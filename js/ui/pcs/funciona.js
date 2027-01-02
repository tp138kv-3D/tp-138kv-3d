// Área "Como funciona": passo a passo, simulação (dia de sol, defeitos e lados) e exercícios.
import { h, icone, I, num, passos, nota } from '../dom.js';
import { criarCasos } from '../casos.js';
import { PASSOS_FUNCIONAMENTO as PASSOS } from '../../dados/pcs/conceitos.js';
import { SITUACOES } from '../../dados/pcs/exercicios.js';
import { dia, hora, INICIO, FIM_H, DEFEITOS, MVA } from './logica.js';
import { abrirPara } from './modelo.js';

const CAMADAS = [['entradas', 'Entradas', 'dos inversores'], ['bt', 'Baixa tensão', 'soma no QGBT'], ['mt', 'Média tensão', 'vai para a rede'], ['aux', 'Auxiliar', 'consumo próprio']];
const legenda = (cam) => h('ul', { class: 'camadas quatro', 'aria-label': 'Caminhos visíveis agora' }, CAMADAS.map(([id, n, d]) => h('li', { class: `p-${id} ${cam[id] ? '' : 'off'}` }, h('i'), h('span', {}, n, h('small', {}, cam[id] ? d : 'oculto')))));
const DURA = 40; // na velocidade 1x, o dia inteiro passa em 40 segundos
const VELOCIDADES = [[0.5, '½x', 'duas vezes mais lento'], [1, '1x', 'normal'], [2, '2x', 'duas vezes mais rápido'], [4, '4x', 'quatro vezes mais rápido']];
const CENARIOS = [['dia', 'Um dia de sol', 'do amanhecer à noite'], ['defeito', 'Defeitos', 'quem desliga'], ['lados', 'Q1 e Q2', 'abrir um lado']];
const linha = (nome, r) => h('div', {}, h('span', {}, nome), r);

export default (ctx) => {
  let aba = 'passos', i = 0, cen = 'dia', t = INICIO, vel = 1, def = null, q1 = true, q2 = true;
  const ir = () => { ctx.atualizar({ topo: true }); cena(); }, casos = criarCasos(ctx, { SITUACOES, quadro: (c) => ({ foco: c.peca, ...abrirPara(c.peca) }), ir });
  const cenaPasso = () => { const p = PASSOS[i]; ctx.palco.mostrar({ modo: 'funcionamento', vista: p.vista, camadas: p.camadas, foco: p.foco || null, sel: null, fluxo: true, ...(p.cena || {}) }); };
  const quadroDia = () => { const d = dia(t); return { potencia: d.p, medidas: { nivel: d.nivel, mano: d.mano, oleo: d.oleo, enrol: d.enrol } }; };
  const quadroLados = () => ({ disj: { Q1: q1 ? 'fechado' : 'aberto', Q2: q2 ? 'fechado' : 'aberto' }, potencia: 0.35 * (q1 + q2) });
  function cena() {
    if (aba === 'passos') return cenaPasso(); if (aba === 'casos') return casos.cena();
    if (cen === 'defeito') return ctx.palco.mostrar(def ? { modo: 'funcionamento', ...DEFEITOS[def].cena, fluxo: !DEFEITOS[def].cena.foco && !DEFEITOS[def].cena.entrada, sel: null } : { modo: 'funcionamento', fluxo: true });
    ctx.palco.mostrar({ modo: 'funcionamento', fluxo: true, ...(cen === 'dia' ? quadroDia() : quadroLados()) });
  }
  const irPasso = (k) => { i = k; ctx.atualizar(); cenaPasso(); };
  function telaPassos() {
    const p = PASSOS[i];
    return { corpo: [legenda(p.camadas), h('h2', { class: 'passo-t' }, p.titulo), h('p', { class: 'abre' }, p.texto),
      h('ol', { class: 'trilha' }, PASSOS.map((q, k) => h('li', {}, h('button', { 'data-k': `passo-${k}`, 'aria-current': k === i ? 'step' : null, onclick: () => irPasso(k) }, q.titulo))))],
    rodape: passos({ i, n: PASSOS.length, aoIr: irPasso, fim: { t: 'Simulação', f: () => { aba = 'lab'; ir(); } } }) };
  }

  const TELAS = {
    dia() {
      const R = {}, saida = (k) => (R[k] = h('output', { class: 'mono' })), alerta = h('div'), barra = h('i'), fase = h('p', { class: 'sim-fase', 'aria-live': 'polite' });
      let estado = 'parado', antes = 0, lido = 0, chave = '';
      const faixa = h('input', { type: 'range', id: 'momento', min: INICIO, max: FIM_H, step: 0.25, valor: t, 'data-k': 'momento', oninput: (e) => { if (estado === 'rodando') parar('pausado'); else if (estado === 'fim') estado = 'parado'; t = +e.target.value; mudar(); pintar(); } });
      const iniciar = h('button', { class: 'botao cheio', 'data-k': 'sim-iniciar', onclick: () => { if (estado === 'rodando') return parar('pausado'); if (estado !== 'pausado') t = INICIO; estado = 'rodando'; faixa.step = 'any'; antes = performance.now(); mudar(); pintar(); requestAnimationFrame(andar); } });
      const zerar = h('button', { class: 'botao', 'data-k': 'sim-zerar', onclick: () => { parar('parado'); t = INICIO; mudar(); pintar(); } }, 'Voltar ao início');
      const bv = VELOCIDADES.map(([v, n, d]) => h('button', { 'data-k': `vel-${v}`, 'aria-label': `Velocidade ${n}, ${d}`, onclick: () => { vel = v; pintar(); } }, n));
      function pintar() {
        iniciar.replaceChildren(icone(estado === 'rodando' ? I.pausar : I.tocar), { parado: 'Iniciar', rodando: 'Pausar', pausado: 'Continuar', fim: 'Iniciar de novo' }[estado]);
        zerar.disabled = estado === 'parado' && t === INICIO; bv.forEach((b, k) => b.setAttribute('aria-pressed', String(VELOCIDADES[k][0] === vel)));
      }
      function parar(novo) { estado = novo; faixa.step = 0.25; pintar(); }
      function andar(agora) {
        if (estado !== 'rodando') return; if (!iniciar.isConnected) { estado = 'pausado'; return; }
        t = Math.min(FIM_H, t + (Math.min(agora - antes, 250) / 1000) * ((FIM_H - INICIO) / DURA) * vel); antes = agora;
        if (agora - lido > 90 || t >= FIM_H) { lido = agora; mudar(); }
        if (t >= FIM_H) { parar('fim'); ctx.dizer('Fim do dia. A geração parou e o transformador está esfriando.'); } else requestAnimationFrame(andar);
      }
      const FASES = { antes: ['Ainda não há sol. A rede mantém o transformador ligado e alimenta o auxiliar.', '', 'Parado não é desligado', 'Sem geração, a PCS continua com tensão. O risco é o mesmo.'], manha: ['O sol sobe e os inversores começam a entregar.', '', 'A carga sobe, o óleo ainda não', 'O óleo esquenta com atraso. Uma leitura de manhã cedo não diz como ele estará à tarde.'], pico: ['Perto do meio-dia: maior corrente do dia.', 'atencao', 'Hora boa para a termografia', 'Com carga acima de 70%, o contato ruim aparece. Aqui a simulação chega a 94%.'], tarde: ['A geração cai, mas o óleo continua quente.', '', 'O calor fica guardado', 'O óleo demora a esfriar. Nível e pressão acompanham a temperatura.'], noite: ['Sem sol, sem geração. O transformador esfria.', 'seguro', 'Nível e pressão descem', 'O óleo encolhe ao esfriar. Por isso compare sempre o nível com a temperatura.'] };
      function mudar() {
        ctx.palco.ajustar(quadroDia()); const d = dia(t), f = FASES[d.fase]; faixa.value = t; zerar.disabled = estado === 'parado' && t === INICIO;
        R.h.textContent = hora(t); R.p.textContent = `${num(d.mva, 1)} MVA`; R.ent.textContent = `${num(d.p * 100)}%`; R.o.textContent = `${num(d.oleo)} °C`; R.e.textContent = `${num(d.enrol)} °C`; R.n.textContent = d.nivel < 0.4 ? 'mais baixo' : d.nivel < 0.6 ? 'no meio' : 'mais alto'; R.m.textContent = d.mano < -0.04 ? 'vácuo leve' : d.mano > 0.04 ? 'pressão leve' : 'perto de zero'; barra.style.width = `${d.p * 100}%`;
        faixa.setAttribute('aria-valuetext', `${hora(t)}. ${f[0]}`); if (chave !== d.fase) { chave = d.fase; fase.textContent = f[0]; alerta.replaceChildren(nota(f[1], f[2], f[3])); }
      }
      return { mudar, pintar, corpo: [h('div', { class: 'simular', role: 'group', 'aria-label': 'Simulação de um dia de geração' }, h('div', { class: 'sim-botoes' }, iniciar, zerar), h('div', { class: 'sim-vel', role: 'group', 'aria-label': 'Velocidade' }, h('span', {}, 'Velocidade'), bv), fase),
        h('div', { class: 'controle' }, h('label', { for: 'momento' }, 'Hora do dia'), saida('h'), faixa),
        h('div', { class: 'energia' }, h('span', {}, `Carga, de ${MVA} MVA`), saida('ent'), h('div', { class: 'nivel', 'aria-hidden': 'true' }, barra)),
        h('div', { class: 'conta-viva' }, linha('Potência', saida('p')), linha('Temperatura do óleo', saida('o')), linha('Temperatura do enrolamento', saida('e')), linha('Nível do óleo', saida('n')), linha('Pressão no tanque', saida('m'))), alerta,
        h('p', { class: 'miudo' }, 'Curvas ilustrativas, para entender a ordem das coisas. Os limites de temperatura não constam no documento: leia na placa e no manual.')] };
    },
    defeito() {
      const d = def && DEFEITOS[def];
      return { mudar() {}, corpo: [h('p', { class: 'guia' }, 'Escolha onde acontece o defeito e veja quem desliga.'), h('div', { class: 'escolha dois', role: 'group', 'aria-label': 'Defeito' }, Object.entries(DEFEITOS).map(([id, x]) => h('button', { 'data-k': `def-${id}`, 'aria-pressed': String(id === def), onclick: () => { def = id === def ? null : id; ctx.atualizar(); cena(); } }, x.nome, h('small', {}, x.onde)))),
        h('div', { class: 'conta-viva', 'aria-live': 'polite' }, linha('Quem desliga', h('output', {}, d ? d.quem : 'ninguém')), linha('Entradas que continuam', h('output', { class: 'mono' }, `${d ? d.resta : 40} de 40`))),
        d ? nota(d.tipo, d.titulo, d.texto) : nota('seguro', 'Sem defeito', 'Tudo fechado e em serviço.'), h('p', { class: 'miudo' }, 'Mostra a ideia da seletividade: desliga quem está mais perto do defeito. Os ajustes reais estão no estudo de proteção.')] };
    },
    lados() {
      const n = (q1 + q2) * 20;
      return { mudar() {}, corpo: [h('p', { class: 'guia' }, 'Toque para abrir ou fechar cada disjuntor geral.'), h('div', { class: 'escolha dois', role: 'group', 'aria-label': 'Disjuntores gerais' }, [['Q1', q1, () => { q1 = !q1; }], ['Q2', q2, () => { q2 = !q2; }]].map(([x, v, f]) => h('button', { 'data-k': `d-${x}`, 'aria-pressed': String(v), onclick: () => { f(); ctx.atualizar(); cena(); } }, x, h('small', {}, v ? 'fechado' : 'aberto')))),
        h('div', { class: 'conta-viva', 'aria-live': 'polite' }, linha('Entradas ligadas', h('output', { class: 'mono' }, `${n} de 40`)), linha('Potência que pode passar', h('output', { class: 'mono' }, n === 40 ? 'toda' : n ? 'metade' : 'nenhuma'))),
        n === 40 ? nota('seguro', 'Os dois lados em serviço', 'Cada lado leva 20 entradas até o transformador.') : n ? nota('atencao', 'Metade parada, mas não morta', 'O lado aberto ainda pode ter tensão dos inversores nas entradas. O lado de cima do disjuntor tem tensão do transformador. Não toque.') : nota('perigo', 'Sem geração, e ainda com tensão', 'Com o MV2 fechado, o transformador continua ligado pela rede. Os terminais de Q1 e Q2 do lado do trafo estão vivos.'),
        h('p', { class: 'miudo' }, 'Simulação. No campo, só manobre com autorização e combinado com a operação.')] };
    },
  };
  function telaLab() {
    const c = TELAS[cen](); if (c.pintar) c.pintar(); c.mudar();
    return { chave: `lab-${cen}`, corpo: [h('div', { class: 'escolha', role: 'group', 'aria-label': 'Situação' }, CENARIOS.map(([id, n, d]) => h('button', { 'data-k': `cen-${id}`, 'aria-pressed': String(id === cen), onclick: () => { cen = id; ctx.atualizar(); cena(); } }, n, h('small', {}, d)))), c.corpo] };
  }
  return {
    barra: { separar: false, caixa: true }, entrar: cena, aoClicar() {},
    tela: () => ({ titulo: 'Como funciona', chave: aba, abas: [['passos', 'Passo a passo'], ['lab', 'Simulação'], ['casos', 'Exercícios']], aba, aoAba: (a) => { aba = a; casos.sair(); ir(); }, ...(aba === 'passos' ? telaPassos() : aba === 'casos' ? casos.tela() : telaLab()) }),
  };
};
