import { h, s, icone, I, passos, nota } from './dom.js';
import { EQUIPAMENTOS, SINAL } from '../dados/subestacao.js';
import { DESENERGIZACAO, CONDICOES_DESLIGADO } from '../dados/procedimentos.js';
import { MANOBRA_NORMAL } from './modelo-tp.js';
import { trechos, avisos, estadoTP } from './logica.js';

const CHAVES = [['cRemota', 'Remota', 'Na outra subestação', 'remota', 'a'], ['s891', '89-1', 'Seccionadora do vão', 'seccionadora', 'a'], ['d52', '52-1', 'Disjuntor', 'disjuntor', 'o'], ['t891', '89-1T', 'Lâmina de terra', '89-1t', 'a']];

/** Unifilar didático: linha cheia = com tensão, tracejada = sem tensão, dupla verde = aterrado */
export function unifilar(m) {
  const t = trechos(m), seg = (x0, x1, e) => s('line', { x1: x0, y1: 40, x2: x1, y2: 40, class: e });
  const chave = (x, on, nome, e) => s('g', {}, s('circle', { cx: x, cy: 40, r: 2.6, class: 'ponto' }), s('circle', { cx: x + 26, cy: 40, r: 2.6, class: 'ponto' }), s('line', { x1: x, y1: 40, x2: x + (on ? 26 : 21), y2: on ? 40 : 24, class: on ? e : 'aberta' }), s('text', { x: x + 13, y: 16 }, nome));
  const v = trechos(m).linha;
  return s('svg', { viewBox: '0 0 360 118', class: 'unifilar', role: 'img', 'aria-label': `Linha: ${v === 'viva' ? 'com tensão' : v === 'falta' ? 'em curto para a terra' : v === 'terra' ? 'aterrada' : 'sem tensão'}. ${estadoTP(m).texto}.` },
    seg(4, 34, 'viva'), chave(34, m.cRemota, 'Remota', t.linha), seg(60, 176, t.linha),
    s('line', { x1: 98, y1: 40, x2: 98, y2: 62, class: t.linha }), s('circle', { cx: 98, cy: 71, r: 9, class: 'simb' }), s('circle', { cx: 98, cy: 83, r: 9, class: 'simb' }), s('text', { x: 122, y: 82 }, 'TP'),
    s('line', { x1: 152, y1: 40, x2: 152, y2: 56, class: t.linha }), s('line', { x1: 152, y1: 78, x2: m.t891 ? 152 : 138, y2: m.t891 ? 56 : 60, class: m.t891 ? t.linha : 'aberta' }), s('path', { d: 'M152 78v10M143 88h18M146 92h12M149 96h6', class: 'simb' }), s('text', { x: 166, y: 112 }, '89-1T'),
    chave(176, m.s891, '89-1', t.meio), seg(202, 246, t.meio), s('circle', { cx: 224, cy: 40, r: 7, class: 'simb' }), s('text', { x: 224, y: 62 }, 'TC'),
    s('rect', { x: 246, y: 30, width: 20, height: 20, class: `disj ${m.d52 ? 'f' : 'a'}` }), m.d52 && s('line', { x1: 246, y1: 40, x2: 266, y2: 40, class: t.usina }), s('text', { x: 256, y: 16 }, '52-1'),
    seg(266, 312, t.usina), s('circle', { cx: 321, cy: 40, r: 9, class: 'simb' }), s('circle', { cx: 333, cy: 40, r: 9, class: 'simb' }), s('text', { x: 327, y: 66 }, 'Usina'), s('text', { x: 16, y: 58 }, 'Linha'));
}

export default (ctx) => {
  let aba = 'sinal', i = 0, eq = null, m = { ...MANOBRA_NORMAL }, ult = null, antes = m;
  let ex = { feitos: 0, erro: null, m: { ...MANOBRA_NORMAL }, fala: null };
  const base = { modo: 'subestacao', fluxo: true, rotulos: true };
  const cena = () => {
    if (aba === 'sinal') ctx.palco.mostrar({ ...base, foco: SINAL[i].foco });
    else if (aba === 'equip') ctx.palco.mostrar({ ...base, foco: eq });
    else if (aba === 'manobra') ctx.palco.mostrar({ ...base, manobra: m });
    else { const u = DESENERGIZACAO[ex.feitos - 1]; ctx.palco.mostrar({ ...base, manobra: ex.m, foco: u ? u.foco : null }); }
  };
  const mudar = (a) => { aba = a; ctx.atualizar({ topo: true }); cena(); };
  const abrirEq = (id) => { aba = 'equip'; eq = id; ctx.atualizar(); ctx.palco.mostrar({ ...base, foco: eq }); };

  const telaSinal = () => { const p = SINAL[i], ir = (k) => { i = k; ctx.atualizar(); cena(); }; return { corpo: [
    h('h2', { class: 'passo-t' }, `${p.etapa}. ${p.titulo}`), h('p', { class: 'abre' }, p.texto),
    h('ol', { class: 'trilha' }, SINAL.map((q, k) => h('li', {}, h('button', { 'data-k': `sinal-${k}`, 'aria-current': k === i ? 'step' : null, onclick: () => ir(k) }, `${q.etapa}. ${q.titulo}`)))),
    h('p', { class: 'miudo' }, 'Pulsos vermelhos: energia da usina saindo para a rede. Pulsos verdes: sinal de tensão indo para a casa de comando.')],
  rodape: passos({ i, n: SINAL.length, aoIr: ir, fim: { t: 'Operar as chaves', f: () => mudar('manobra') } }) }; };

  const telaEquip = () => {
    if (!eq) return { corpo: [h('p', { class: 'guia' }, 'Toque num equipamento, aqui ou no pátio.'), h('ul', { class: 'lista' }, EQUIPAMENTOS.map((e) => h('li', {}, h('button', { class: 'item', 'data-k': `eq-${e.id}`, onclick: () => abrirEq(e.id) }, h('span', {}, h('strong', {}, e.nome), h('small', {}, e.sigla)), icone(I.vai)))))] };
    const k = EQUIPAMENTOS.findIndex((e) => e.id === eq), e = EQUIPAMENTOS[k];
    return { titulo: e.nome, voz: `${e.nome}. ${e.funcao}`, volta: { t: 'Todos os equipamentos', f: () => { eq = null; ctx.atualizar(); cena(); } }, abas: null,
      corpo: [h('p', { class: 'etiqueta' }, h('span', {}, e.sigla)), h('p', { class: 'abre' }, e.funcao), h('dl', { class: 'ficha' }, h('div', { class: 'campo' }, h('dt', {}, 'Relação com o TP'), h('dd', {}, e.relacaoComTP))), e.id === 'tp' && h('button', { class: 'botao largo', 'data-k': 'ver-tp', onclick: () => ctx.ir('pecas') }, 'Ver as peças do TP', icone(I.vai))],
      rodape: passos({ i: k, n: EQUIPAMENTOS.length, aoIr: (q) => abrirEq(EQUIPAMENTOS[q].id) }) };
  };

  const manobrar = (k, foco) => { antes = m; m = { ...m, [k]: !m[k] }; ult = k; ctx.atualizar(); { const n = document.querySelector('.estado'), u = document.querySelector('.nota'); (u || n).scrollIntoView({ block: 'nearest' }); } ctx.palco.mostrar({ ...base, manobra: m, foco }); ctx.dizer(avisos(m, ult, antes).map((a) => `${a.titulo}. ${a.texto}`).join(' ') || estadoTP(m).texto); };
  const telaManobra = () => { const t = estadoTP(m); return { corpo: [
    unifilar(m),
    h('div', { class: 'chaves' }, CHAVES.map(([k, n, d, foco, g]) => h('button', { class: `chave ${m[k] ? 'on' : ''}`, role: 'switch', 'aria-checked': String(m[k]), 'aria-label': `${n}, ${d}`, 'data-k': `ch-${k}`, onclick: () => manobrar(k, foco) }, h('strong', {}, n), h('i'), h('small', {}, d), h('span', { class: 'pos' }, `${m[k] ? 'Fechad' : 'Abert'}${g}`)))),
    h('p', { class: `estado ${t.cor}` }, t.texto), avisos(m, ult, antes).map((a) => nota(a.tipo, a.titulo, a.texto)),
    h('ul', { class: 'leg-uni' }, h('li', { class: 'viva' }, h('i'), 'Com tensão'), h('li', { class: 'morta' }, h('i'), 'Sem tensão'), h('li', { class: 'terra' }, h('i'), 'Aterrado'), h('li', { class: 'falta' }, h('i'), 'Curto')),
    h('div', { class: 'linha-botoes' }, h('button', { class: 'botao', 'data-k': 'normal', onclick: () => { antes = m; m = { ...MANOBRA_NORMAL }; ult = null; ctx.atualizar(); cena(); } }, 'Voltar ao normal'), h('button', { class: 'botao', 'data-k': 'todo', onclick: () => ctx.palco.centralizar() }, 'Ver o pátio todo')),
    h('p', { class: 'miudo' }, 'Modelo de estudo. No campo, só opera chave quem é autorizado, com confirmação do COG.')] }; };

  function escolher(id) {
    const certo = DESENERGIZACAO[ex.feitos];
    if (id !== certo.id) { ex.erro = id; ctx.atualizar(); ctx.dizer(`Ainda não. ${certo.por}`); const a = document.querySelector('.nota.atencao'); if (a) a.scrollIntoView({ block: 'nearest' }); return; }
    ex = { ...ex, feitos: ex.feitos + 1, erro: null, m: { ...ex.m, ...(certo.manobra || {}) } }; ctx.atualizar({ topo: true }); ctx.palco.mostrar({ ...base, manobra: ex.m, foco: certo.foco }); ctx.dizer(certo.feito);
  }
  const telaDeslig = () => {
    const n = DESENERGIZACAO.length, k = ex.feitos, u = DESENERGIZACAO[k - 1], fim = k >= n;
    // três opções: a certa e as duas seguintes (ou anteriores, no fim), em ordem fixa que não entrega a resposta
    const ops = fim ? [] : [k, (k + 2) % n, (k + 1) % n].sort((a, b) => ((a * 7) % n) - ((b * 7) % n)).map((x) => DESENERGIZACAO[x]);
    return { corpo: [
      h('div', { class: 'progresso', role: 'progressbar', 'aria-valuenow': k, 'aria-valuemin': 0, 'aria-valuemax': n, 'aria-label': 'Etapas cumpridas' }, h('i', { style: `width:${(k / n) * 100}%` })),
      !u && h('p', { class: 'abre' }, 'O TP precisa ser desligado para a manutenção. Escolha a próxima etapa, na ordem certa.'),
      u && h('div', { class: 'nota seguro' }, h('b', {}, icone(I.certo), u.acao), h('p', {}, u.feito), h('details', {}, h('summary', {}, 'O que diz o procedimento'), h('blockquote', {}, CONDICOES_DESLIGADO[u.doc]), h('small', {}, 'Folhas 9, 13, 16 e 18'))),
      fim ? [h('h2', {}, 'Condições cumpridas'), h('p', {}, 'Agora, e só com APR e PT aprovadas, o serviço pode começar. Para religar, retire os aterramentos e siga a sequência autorizada pelo COG.')] : [h('h2', {}, k ? 'E agora?' : 'Por onde começar?'), h('div', { class: 'opcoes' }, ops.map((o) => h('button', { class: `opcao ${ex.erro === o.id ? 'errada' : ''}`, 'data-k': `et-${o.id}`, onclick: () => escolher(o.id) }, ex.erro === o.id && icone(I.errado), o.acao))), ex.erro && nota('atencao', 'Ainda não', DESENERGIZACAO[k].por)],
      unifilar(ex.m), h('p', { class: `estado ${estadoTP(ex.m).cor}` }, estadoTP(ex.m).texto),
      h('div', { class: 'linha-botoes' }, h('button', { class: 'botao', 'data-k': 'refazer', disabled: !k && !ex.erro, onclick: () => { ex = { feitos: 0, erro: null, m: { ...MANOBRA_NORMAL } }; ctx.atualizar({ topo: true }); cena(); } }, 'Recomeçar'), fim && h('button', { class: 'botao cheio', 'data-k': 'ir-man', onclick: () => ctx.ir('manutencao') }, 'Ir para a manutenção')),
      nota('conferir', 'Conferir com a operação e a engenharia', 'O texto do procedimento cita fechar a 89-1T antes de certificar a seccionadora remota. Neste modelo a 89-1T aterra o lado da linha: fechá-la antes seria um curto. A posição real da 89-1T está no unifilar. Vale sempre a ordem autorizada pelo COG.')] };
  };

  return {
    barra: { vista: false }, entrar: cena, abrir(id) { aba = 'equip'; eq = id; }, abrirAba(a) { aba = a; },
    aoClicar(id) { if (id && aba !== 'desligar' && aba !== 'manobra') abrirEq(id); },
    tela: () => ({ titulo: 'Na subestação', chave: `${aba}${aba === 'sinal' ? i : aba === 'equip' ? eq : ''}`, voz: aba === 'sinal' ? SINAL[i].titulo : null, abas: [['sinal', 'Sinal'], ['equip', 'Equipamentos'], ['manobra', 'Manobra'], ['desligar', 'Desligar']], aba, aoAba: (a) => { if (a === 'equip') eq = null; mudar(a); }, ...{ sinal: telaSinal, equip: telaEquip, manobra: telaManobra, desligar: telaDeslig }[aba]() }),
  };
};
