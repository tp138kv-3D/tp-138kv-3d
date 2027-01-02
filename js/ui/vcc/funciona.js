import { h, icone, I, num, passos, nota } from '../dom.js';
import { PASSOS_FUNCIONAMENTO as PASSOS } from '../../dados/vcc/conceitos.js';
import { falta, FIM, FLUTUACAO, CARGA, terra, fraco, FAIXA, julgar, tag } from './logica.js';

const CAMADAS = [['ca', 'Rede CA', 'alimenta o retificador'], ['retificador', 'Retificador', 'CA vira CC'], ['bateria', 'Banco', 'reserva de energia'], ['cargas', 'Cargas', 'proteção e comando']];
const legenda = (cam) => h('ul', { class: 'camadas quatro', 'aria-label': 'Caminhos visíveis agora' }, CAMADAS.map(([id, n, d]) => h('li', { class: `v-${id} ${cam[id] ? '' : 'off'}` }, h('i'), h('span', {}, n, h('small', {}, cam[id] ? d : 'oculto')))));
const DURA = 40; // na velocidade 1x, a falta de energia inteira passa em 40 segundos
const VELOCIDADES = [[0.5, '½x', 'duas vezes mais lento'], [1, '1x', 'normal'], [2, '2x', 'duas vezes mais rápido'], [4, '4x', 'quatro vezes mais rápido']];
const CENARIOS = [['falta', 'Falta de energia', 'o banco assume'], ['fuga', 'Fuga à terra', 'e a segunda fuga'], ['elemento', 'Elemento ruim', 'o total engana'], ['circuito', 'Circuito aberto', 'alimentação dupla']];
const FRACO = 27;
const linha = (nome, r) => h('div', {}, h('span', {}, nome), r);

export default (ctx) => {
  let aba = 'passos', i = 0, cen = 'falta', t = 0, vel = 1, polo = 'pos', grau = 0, segunda = false, vf = 2.15, d1 = true, d2 = true;
  const cenaPasso = () => { const p = PASSOS[i]; ctx.palco.mostrar({ modo: 'funcionamento', vista: p.vista, camadas: p.camadas, foco: p.foco || null, sel: null, fluxo: true, ...(p.cena || {}) }); };
  const TODAS = { ca: true, retificador: true, bateria: true, cargas: true, terra: true };
  function quadro() {
    if (cen === 'falta') { const s = falta(t); return { ca: s.ca, tensao: s.tensao, sentido: s.sentido, alarme: !s.ca, camadas: { ...TODAS, ca: s.ca, retificador: s.ca } }; }
    if (cen === 'fuga') { const f = terra(polo, grau); return { lampadas: f.lampadas, ponto: grau > 0.02 ? polo : null, alarme: segunda }; }
    if (cen === 'circuito') return { disj: { A5: d1, A6: d2 }, alarme: !d1 && !d2 };
    return {};
  }
  const cena = () => {
    if (aba === 'passos') return cenaPasso();
    const q = quadro();
    if (cen === 'elemento') ctx.palco.mostrar({ elemento: FRACO, sel: null, ...q });
    else if (cen === 'circuito') ctx.palco.mostrar({ foco: 'disjuntores', sel: null, caixa: true, ...q });
    else if (cen === 'fuga') ctx.palco.mostrar({ foco: 'lampadas', sel: null, ...q });
    else ctx.palco.mostrar({ modo: 'funcionamento', fluxo: true, ...q });
  };
  const irPasso = (k) => { i = k; ctx.atualizar(); cenaPasso(); };
  function telaPassos() {
    const p = PASSOS[i];
    return { corpo: [legenda(p.camadas), h('h2', { class: 'passo-t' }, p.titulo), h('p', { class: 'abre' }, p.texto),
      h('ol', { class: 'trilha' }, PASSOS.map((q, k) => h('li', {}, h('button', { 'data-k': `passo-${k}`, 'aria-current': k === i ? 'step' : null, onclick: () => irPasso(k) }, q.titulo))))],
    rodape: passos({ i, n: PASSOS.length, aoIr: irPasso, fim: { t: 'Simulação', f: () => { aba = 'lab'; ctx.atualizar({ topo: true }); cena(); } } }) };
  }

  /** cada cenário devolve { corpo, pintar } e chama mudar() quando algo muda */
  const TELAS = {
    falta() {
      const R = {}, saida = (k) => (R[k] = h('output', { class: 'mono' })), alerta = h('div'), barra = h('i'), fase = h('p', { class: 'sim-fase', 'aria-live': 'polite' });
      let estado = 'parado', antes = 0, lido = 0, chave = '';
      const faixa = h('input', { type: 'range', id: 'momento', min: 0, max: FIM, step: 1, valor: t, 'data-k': 'momento', oninput: (e) => { if (estado === 'rodando') parar('pausado'); else if (estado === 'fim') estado = 'parado'; t = +e.target.value; mudar(); pintar(); } });
      const iniciar = h('button', { class: 'botao cheio', 'data-k': 'sim-iniciar', onclick: () => { if (estado === 'rodando') return parar('pausado'); if (estado !== 'pausado') t = 0; estado = 'rodando'; faixa.step = 'any'; antes = performance.now(); mudar(); pintar(); requestAnimationFrame(andar); } });
      const zerar = h('button', { class: 'botao', 'data-k': 'sim-zerar', onclick: () => { parar('parado'); t = 0; mudar(); pintar(); } }, 'Voltar ao início');
      const bv = VELOCIDADES.map(([v, n, d]) => h('button', { 'data-k': `vel-${v}`, 'aria-label': `Velocidade ${n}, ${d}`, onclick: () => { vel = v; pintar(); } }, n));
      function pintar() {
        iniciar.replaceChildren(icone(estado === 'rodando' ? I.pausar : I.tocar), { parado: 'Iniciar', rodando: 'Pausar', pausado: 'Continuar', fim: 'Iniciar de novo' }[estado]);
        zerar.disabled = estado === 'parado' && t === 0; bv.forEach((b, k) => b.setAttribute('aria-pressed', String(VELOCIDADES[k][0] === vel)));
      }
      function parar(novo) { estado = novo; faixa.step = 1; pintar(); }
      function andar(agora) {
        if (estado !== 'rodando') return; if (!iniciar.isConnected) { estado = 'pausado'; return; }
        t = Math.min(FIM, t + (Math.min(agora - antes, 250) / 1000) * (FIM / DURA) * vel); antes = agora;
        if (agora - lido > 90 || t >= FIM) { lido = agora; mudar(); }
        if (t >= FIM) { parar('fim'); ctx.dizer('Fim da simulação. O banco voltou a ficar cheio.'); } else requestAnimationFrame(andar);
      }
      const FASES = { normal: ['Tudo normal: o retificador alimenta as cargas e mantém o banco cheio.', '', 'Flutuação', 'O banco fica ligado em paralelo, recebendo só o necessário para não descarregar.'], descarga: ['Faltou a rede CA. O banco assumiu sem interrupção.', 'perigo', 'Só a bateria segura agora', 'A tensão cai aos poucos. Se o banco acabar, a proteção para de atuar e o disjuntor não abre. O documento não informa por quanto tempo o banco aguenta.'], recarga: ['A rede voltou. O retificador alimenta as cargas e recarrega o banco.', 'atencao', 'Recarga', 'Na carga a bateria pode soltar hidrogênio. Ventilação ligada, sem chama e sem faísca.'], volta: ['Banco cheio. O sistema voltou para a flutuação.', 'seguro', 'De volta ao normal', 'Confira a tensão de flutuação e registre.'] };
      function mudar() {
        ctx.palco.ajustar(quadro()); const s = falta(t), f = FASES[s.fase]; faixa.value = t; zerar.disabled = estado === 'parado' && t === 0;
        R.v.textContent = `${num(s.tensao, 1)} V`; R.ret.textContent = s.ca ? `${num(CARGA + Math.max(0, s.banco))} A` : '0 A'; R.car.textContent = `${CARGA} A`;
        R.bat.textContent = Math.abs(s.banco) < 0.5 ? 'quase zero' : `${num(Math.abs(s.banco))} A ${s.banco < 0 ? 'saindo' : 'entrando'}`;
        barra.style.width = `${s.carga * 100}%`; barra.className = s.carga < 0.6 ? 'baixa' : ''; R.carga.textContent = s.carga > 0.97 ? 'cheio' : s.carga > 0.7 ? 'um pouco usado' : 'bem usado';
        faixa.setAttribute('aria-valuetext', f[0]); if (chave !== s.fase) { chave = s.fase; fase.textContent = f[0]; alerta.replaceChildren(nota(f[1], f[2], f[3])); }
      }
      return { mudar, pintar, corpo: [h('div', { class: 'simular', role: 'group', 'aria-label': 'Simulação da falta de energia' }, h('div', { class: 'sim-botoes' }, iniciar, zerar), h('div', { class: 'sim-vel', role: 'group', 'aria-label': 'Velocidade' }, h('span', {}, 'Velocidade'), bv), fase),
        h('div', { class: 'controle' }, h('label', { for: 'momento' }, 'Momento'), h('span'), faixa),
        h('div', { class: 'conta-viva' }, linha('Tensão no barramento', saida('v')), linha('Corrente do retificador', saida('ret')), linha('Corrente do banco', saida('bat')), linha('Corrente das cargas', saida('car'))),
        h('div', { class: 'energia' }, h('span', {}, 'Energia no banco'), saida('carga'), h('div', { class: 'nivel', 'aria-hidden': 'true' }, barra)), alerta,
        h('p', { class: 'miudo' }, 'Curva e correntes ilustrativas, para entender a ordem das coisas. Não use para calcular autonomia: ela não consta no documento.')] };
    },
    fuga() {
      const R = {}, saida = (k) => (R[k] = h('output', { class: 'mono' })), alerta = h('div', { 'aria-live': 'polite' }); let chave = '';
      const la = ['LA1, positivo', 'LA2, negativo'].map((n) => h('div', { class: 'lampada' }, h('i'), h('span', {}, n)));
      const faixa = h('input', { type: 'range', id: 'grau', min: 0, max: 100, step: 5, valor: grau * 100, 'data-k': 'grau', oninput: (e) => { grau = +e.target.value / 100; if (grau < 0.9) segunda = false; mudar(); } });
      const bp = [['pos', 'Fuga no positivo'], ['neg', 'Fuga no negativo']].map(([v, n]) => h('button', { 'data-k': `polo-${v}`, onclick: () => { polo = v; segunda = false; mudar(); } }, n));
      const seg = h('button', { class: 'botao largo', 'data-k': 'segunda', onclick: () => { segunda = !segunda; mudar(); } });
      function mudar() {
        ctx.palco.ajustar(quadro()); const f = terra(polo, grau), nome = polo === 'pos' ? 'positivo' : 'negativo', outro = polo === 'pos' ? 'negativo' : 'positivo';
        R.pos.textContent = `${num(f.pos, 1)} V`; R.neg.textContent = `${num(f.neg, 1)} V`; R.soma.textContent = `${num(FLUTUACAO, 1)} V`; R.grau.textContent = grau === 0 ? 'nenhuma' : grau < 0.5 ? 'fraca' : grau < 1 ? 'forte' : 'polo na terra';
        la.forEach((l, k) => l.firstChild.style.setProperty('--b', f.lampadas[k ? 'neg' : 'pos'])); bp.forEach((b, k) => b.setAttribute('aria-pressed', String(polo === ['pos', 'neg'][k])));
        seg.disabled = grau < 0.9; seg.textContent = segunda ? 'Tirar a segunda fuga' : `Criar uma segunda fuga, no ${outro}`; seg.setAttribute('aria-pressed', String(segunda)); faixa.setAttribute('aria-valuetext', R.grau.textContent);
        const k = segunda ? 'curto' : grau === 0 ? 'ok' : `${polo}${grau < 0.5 ? 'fraca' : 'forte'}`; if (k === chave) return; chave = k;
        alerta.replaceChildren(segunda ? nota('perigo', 'Duas fugas em polos diferentes: curto', 'A corrente passa pela terra de um polo ao outro. O disjuntor do circuito pode desarmar e a proteção daquele painel fica sem CC.') : grau === 0 ? nota('seguro', 'Sistema isolado, sem fuga', 'Cada polo fica perto da metade da tensão para a terra e as duas lâmpadas brilham fraco e igual.') : nota('atencao', `Fuga no ${nome}`, `O ${nome} fica com a tensão menor para a terra. É para esse lado que a fuga tende. O sistema continua trabalhando, e por isso é fácil deixar para depois. Procure a causa antes que apareça outra no ${outro}.`));
      }
      return { mudar, corpo: [h('div', { class: 'escolha', role: 'group', 'aria-label': 'Polo com fuga' }, bp), h('div', { class: 'controle' }, h('label', { for: 'grau' }, 'Tamanho da fuga'), saida('grau'), faixa), h('div', { class: 'lampadas' }, la),
        h('div', { class: 'conta-viva' }, linha('Positivo para a terra', saida('pos')), linha('Terra para o negativo', saida('neg')), linha('Soma: tensão total', saida('soma'))), alerta, seg,
        h('p', { class: 'miudo' }, 'Aqui a lâmpada do polo com fuga enfraquece. No painel real isso depende da ligação: confira no esquema.')] };
    },
    elemento() {
      const R = {}, saida = (k) => (R[k] = h('output', { class: 'mono' })), alerta = h('div', { 'aria-live': 'polite' }); let chave = '';
      const faixa = h('input', { type: 'range', id: 'fraco', min: 2, max: 2.27, step: 0.01, valor: vf, 'data-k': 'fraco', oninput: (e) => { vf = +e.target.value; mudar(); } });
      function mudar() {
        const f = fraco(vf), v = julgar(vf, 'elemento'); R.vf.textContent = `${num(vf, 3)} V`; R.tot.textContent = `${num(f.total, 1)} V`; R.out.textContent = `${num(f.outros, 3)} V`; R.jt.textContent = 'dentro'; R.je.textContent = v === 'dentro' ? 'dentro' : 'fora, abaixo';
        faixa.setAttribute('aria-valuetext', `${num(vf, 3)} volts`); if (v === chave) return; chave = v;
        alerta.replaceChildren(v === 'dentro' ? nota('seguro', 'Elemento dentro da faixa', `Entre ${num(FAIXA.elemento[0], 3)} e ${num(FAIXA.elemento[1], 3)} V em flutuação.`) : nota('atencao', 'O total está certo e o elemento está ruim', 'O retificador segura a tensão do banco inteiro. Os outros 59 sobem só um pouquinho e escondem o fraco. Por isso a preventiva manda medir um por um. Elemento fora da faixa deve ser reparado ou substituído, diz o documento.'));
      }
      return { mudar, corpo: [h('p', {}, `Mude a tensão do elemento ${tag(FRACO)} e olhe o total do banco.`), h('div', { class: 'controle' }, h('label', { for: 'fraco' }, `Elemento ${tag(FRACO)}`), saida('vf'), faixa),
        h('div', { class: 'conta-viva' }, linha('Tensão total', saida('tot')), linha('Total está', saida('jt')), linha('Os outros 59, em média', saida('out')), linha(`Elemento ${tag(FRACO)} está`, saida('je'))), alerta, h('p', { class: 'miudo' }, 'Conta ideal, com o total fixo em 136,0 V. O defeito é simulado.')] };
    },
    circuito() {
      const alerta = h('div', { 'aria-live': 'polite' });
      const bs = ['A5', 'A6'].map((n, k) => h('button', { 'data-k': `d-${n}`, onclick: () => { if (k) d2 = !d2; else d1 = !d1; mudar(); } }));
      function mudar() {
        ctx.palco.ajustar(quadro()); [d1, d2].forEach((v, k) => { bs[k].replaceChildren(`72.${['A5', 'A6'][k]}`, h('small', {}, v ? 'ligado' : 'desligado')); bs[k].setAttribute('aria-pressed', String(v)); });
        alerta.replaceChildren(d1 && d2 ? nota('seguro', 'Duas alimentações', 'O painel de proteção da linha recebe CC por dois disjuntores.') : d1 || d2 ? nota('atencao', `Só a alimentação ${d1 ? 1 : 2} segura o painel`, 'Nada apaga e ninguém percebe de longe. Mas acabou a reserva: se o outro abrir, a proteção fica sem CC. Por isso a inspeção olha disjuntor por disjuntor.') : nota('perigo', 'Painel de proteção da linha sem CC', 'O relé apaga. Se houver um curto na linha, ninguém manda o disjuntor abrir. Este é o motivo de o serviço auxiliar CC ser tão importante.'));
      }
      return { mudar, corpo: [h('p', {}, 'Toque para abrir ou fechar cada disjuntor do painel de proteção da linha.'), h('div', { class: 'escolha', role: 'group', 'aria-label': 'Disjuntores do painel de proteção da linha' }, bs), alerta, h('p', { class: 'miudo' }, 'Simulação. No campo, não manobre disjuntor de CC sem autorização e sem combinar com a operação.')] };
    },
  };
  function telaLab() {
    const c = TELAS[cen](); if (c.pintar) c.pintar(); c.mudar();
    return { chave: `lab-${cen}`, corpo: [h('div', { class: 'escolha dois', role: 'group', 'aria-label': 'Situação' }, CENARIOS.map(([id, n, d]) => h('button', { 'data-k': `cen-${id}`, 'aria-pressed': String(id === cen), onclick: () => { cen = id; ctx.atualizar(); cena(); } }, n, h('small', {}, d)))), c.corpo] };
  }
  return {
    barra: { separar: false, caixa: true }, entrar: cena, aoClicar() {},
    tela: () => ({ titulo: 'Como funciona', chave: aba, abas: [['passos', 'Passo a passo'], ['lab', 'Simulação']], aba, aoAba: (a) => { aba = a; ctx.atualizar({ topo: true }); cena(); }, ...(aba === 'passos' ? telaPassos() : telaLab()) }),
  };
};
