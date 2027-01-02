import { h, icone, I, passos, nota, memoria } from './dom.js';
import { PROCEDIMENTOS, TORQUES } from '../dados/procedimentos.js';
import { MANOBRA_NORMAL, MANOBRA_SERVICO } from './modelo-tp.js';

export const tabela = (t) => [h('h2', {}, t.titulo), h('div', { class: 'rola', tabindex: 0, role: 'group', 'aria-label': t.titulo }, h('table', { class: 'tab' }, h('thead', {}, h('tr', {}, t.colunas.map((c) => h('th', { scope: 'col' }, c)))), h('tbody', {}, t.linhas.map((l) => h('tr', {}, l.map((c, k) => (k ? h('td', {}, c) : h('th', { scope: 'row' }, c)))))))), t.folha && h('small', { class: 'folha' }, `Folha ${t.folha}`), t.nota && h('p', { class: 'miudo' }, t.nota), t.obs && nota('conferir', 'Conferir com o fabricante', t.obs)];
const plano = (p) => p.blocos.flatMap((b) => b.passos.map((x, k) => ({ ...x, bloco: b, primeiro: k === 0 })));
/** o = { PROCEDIMENTOS, TORQUES, nome ('TP'), chave (memória), cenaLista, cenaPreparo(p), cenaPasso(passo, p), treinar(ctx) | null, extra(ctx) => { nome, corpo, cena } | null } */
export const criarManutencao = ({ PROCEDIMENTOS, TORQUES, nome, chave, cenaLista = {}, cenaPreparo, cenaPasso, treinar = null, extra = null, daPeca = 'peca' }) => (ctx) => {
  let proc = null, aba = 'passos', i = 0, geral = 'lista'; const feitos = memoria.ler(chave, {}), mais = extra && extra(ctx);
  const marcado = (p, k) => (feitos[p.id] || []).includes(k), total = (p) => (feitos[p.id] || []).length;
  function marcar(p, k, v) { const l = new Set(feitos[p.id] || []); if (v) l.add(k); else l.delete(k); feitos[p.id] = [...l].sort((a, b) => a - b); memoria.gravar(chave, feitos); }
  const cena = () => {
    if (!proc) return ctx.palco.mostrar(geral === 'lista' ? cenaLista : mais.cena());
    if (aba !== 'passos') return ctx.palco.mostrar(cenaPreparo(proc));
    ctx.palco.mostrar(cenaPasso(plano(proc)[i], proc));
  };
  const ir = (k) => { i = k; ctx.atualizar(); cena(); const a = document.querySelector('.tarefa.atual'); if (a) a.scrollIntoView({ block: 'nearest' }); };
  const abrir = (id) => { proc = PROCEDIMENTOS.find((p) => p.id === id); aba = 'passos'; const f = plano(proc).findIndex((_, k) => !marcado(proc, k)); i = Math.max(0, f); ctx.atualizar({ topo: true }); cena(); };
  const lst = (t, l, obs) => l && [h('h2', {}, t), h('ul', { class: 'pontos' }, l.map((x) => h('li', {}, x))), obs && nota('conferir', 'Conferir com a engenharia', obs)];

  const lista = () => ({ titulo: 'Manutenção', chave: geral, ...(mais && { abas: [['lista', 'Procedimentos'], ['extra', mais.nome]], aba: geral, aoAba: (a) => { geral = a; ctx.atualizar({ topo: true }); cena(); } }), corpo: geral === 'extra' ? mais.corpo() : [
    h('p', { class: 'guia' }, 'Escolha um procedimento. Cada passo mostra a peça no modelo.'),
    h('ul', { class: 'lista procs' }, PROCEDIMENTOS.map((p) => { const n = plano(p).length, f = total(p); return h('li', {}, h('button', { class: 'item', 'data-k': `proc-${p.id}`, onclick: () => abrir(p.id) },
      h('b', { class: 'n largo' }, p.id), h('span', {}, h('strong', {}, p.nome), h('small', {}, `${p.periodicidade}, ${p.pessoal}, ${p.horas}`), h('small', { class: p.energizado ? 'liga' : 'desliga' }, p.situacao || (p.energizado ? `${nome} energizado: só à distância` : `${nome} desenergizado e aterrado`)), f > 0 && h('small', {}, `${f} de ${n} passos marcados`)), icone(I.vai))); })),
    h('h2', {}, 'Torques do documento'),
    h('ul', { class: 'torques' }, TORQUES.map((t) => h('li', {}, h('strong', {}, t.valor), h('span', {}, t.onde, h('small', {}, `${t.extra ? `${t.extra}. ` : ''}Seção ${t.proc}, folha ${t.folha}`), t.conferir && h('small', { class: 'conf' }, 'Conferir com o fabricante antes de aplicar'))))),
    h('p', { class: 'miudo' }, 'Os textos dos passos seguem a redação do documento, com nomes e códigos internos trocados por termos genéricos. As ressalvas aparecem à parte.')] });

  function prep(p) { return [
    h('dl', { class: 'quadro' }, [['Frequência', p.periodicidade], ['Pessoal', p.pessoal], ['Horas', p.horas], ['Mão de obra', p.hh], ['Tipo', p.tipo], ['Folhas', p.folhas]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))),
    p.obsHoras && nota('conferir', 'Conferir com a engenharia', p.obsHoras),
    h('h2', {}, 'Objetivo'), h('p', {}, p.objetivo), p.obsObjetivo && nota('conferir', 'Conferir com a engenharia', p.obsObjetivo),
    h('h2', {}, 'Condições necessárias'), !treinar ? [h('ol', { class: 'pontos' }, p.condicoes.map((x) => h('li', {}, x))), p.obsCondicoes && nota('conferir', 'Conferir com a engenharia', p.obsCondicoes)] : p.energizado ? h('p', {}, p.condicoes[0]) : [h('ol', { class: 'pontos' }, p.condicoes.map((x) => h('li', {}, x))), h('button', { class: 'botao largo', 'data-k': 'treinar', onclick: () => treinar(ctx) }, 'Treinar esta sequência', icone(I.vai))],
    lst('EPI e EPC', p.epi, p.obsEpi), lst('Materiais', p.materiais, p.obsMateriais), lst('Documentação necessária', p.documentos), lst('Documentos de referência', p.referencias, p.obsReferencias),
    lst(`Resumo da atividade (folha ${p.folhaResumo || 3})`, p.resumoFolha3, p.obsResumo), !p.resumoFolha3 && p.obsResumo && nota('conferir', 'Conferir com a engenharia', p.obsResumo)]; }

  function tarefas(p) {
    const l = plano(p), f = total(p); let bloco = null;
    return [
      h('p', { class: `estado ${p.energizado ? 'atencao' : 'seguro'}` }, p.aviso || (p.energizado ? `Feito com o ${nome} energizado. Observe do chão, sem tocar.` : `Só com o ${nome} desenergizado, testado e aterrado.`)),
      p.nota && h('p', { class: 'nota' }, h('b', {}, `NOTA (folha ${p.nota.folha})`), p.nota.texto),
      p.notas && h('div', { class: 'nota' }, h('details', {}, h('summary', {}, `Leia antes: ${p.notas.length} notas do documento`), p.notas.map((n) => [h('p', {}, n.texto, h('small', { class: 'folha' }, `Folha ${n.folha}`)), n.obs && nota('conferir', 'Conferir com a engenharia', n.obs)]))),
      p.blocos.length > 6 && h('label', { class: 'campo-sel', for: 'ir-bloco' }, h('span', {}, 'Ir para'), h('select', { id: 'ir-bloco', 'data-k': 'ir-bloco', onchange: (e) => ir(+e.target.value) }, p.blocos.map((b) => { const k = l.findIndex((x) => x.bloco === b); return h('option', { value: k, selected: l[i].bloco === b }, `${b.item} ${b.titulo}`); }))),
      h('ol', { class: 'tarefas' }, l.map((x, k) => { const cab = x.bloco !== bloco; bloco = x.bloco; const at = k === i, id = `t-${p.id}-${k}`; return [
        cab && h('li', { class: 'bloco' }, h('h2', {}, `${x.bloco.item} ${x.bloco.titulo}`), x.bloco.intro && h('p', {}, x.bloco.intro)),
        h('li', { class: `tarefa ${at ? 'atual' : ''} ${marcado(p, k) ? 'feita' : ''}` },
          h('label', { class: 'caixinha' }, h('input', { type: 'checkbox', id, 'data-k': id, checked: marcado(p, k), 'aria-label': `Passo ${k + 1} verificado`, onchange: (e) => { marcar(p, k, e.target.checked); if (k !== i) i = k; ctx.atualizar(); cena(); } }), h('i', {}, icone(I.certo))),
          h('div', {}, h('button', { class: 'texto', 'data-k': `tx-${k}`, 'aria-current': at ? 'step' : null, onclick: () => ir(k) }, x.texto),
            h('small', { class: 'folha' }, `Folha ${x.folha}`, x.figura ? `. ${x.figura}` : ''),
            x.torque && h('div', { class: 'torque' }, h('strong', {}, x.torque.valor), h('span', {}, x.torque.extra && h('small', {}, x.torque.extra), x.torque.onde)),
            x.ligado !== undefined && x.ligado !== p.energizado && h('small', { class: x.ligado ? 'liga' : 'desliga' }, x.ligado ? 'Este passo é feito energizado' : 'Este passo é feito desenergizado'), at && x.dica && h('p', { class: 'dica-passo' }, x.dica), x.obs && (at || x.torque) && nota('conferir', 'Conferir com o fabricante', x.obs)))]; })),
      (p.tabelas || []).map(tabela),
      h('div', { class: 'linha-botoes' }, h('span', { class: 'conta' }, `${f} de ${l.length} marcados`), h('button', { class: 'botao', 'data-k': 'limpar', disabled: !f, onclick: () => { feitos[p.id] = []; memoria.gravar(chave, feitos); ctx.atualizar(); } }, 'Desmarcar tudo')),
      h('p', { class: 'miudo' }, 'Marcação só para estudo. O registro do serviço vai para o sistema de manutenção, como manda o procedimento.')];
  }
  return {
    barra: { separar: false, caixa: true }, entrar: cena, abrirProc: abrir,
    aoClicar(id, tipo) { if (id && tipo === daPeca) ctx.palco.ajustar({ sel: id }); },
    tela() {
      if (!proc) return lista(); const p = proc, n = plano(p).length;
      return { titulo: p.nome, chave: `${p.id}-${aba}`, volta: { t: 'Procedimentos', f: () => { proc = null; ctx.atualizar({ topo: true }); cena(); } }, abas: [['passos', 'Passo a passo'], ['prep', 'Preparação']], aba, aoAba: (a) => { aba = a; ctx.atualizar({ topo: true }); cena(); },
        corpo: [h('p', { class: 'codigo' }, `${p.codigo}, ${p.periodicidade.toLowerCase()}`), aba === 'prep' ? prep(p) : tarefas(p)], rodape: aba === 'passos' ? passos({ i, n, aoIr: ir }) : [h('span'), h('button', { class: 'botao cheio', 'data-k': 'ir-passos', onclick: () => { aba = 'passos'; ctx.atualizar({ topo: true }); cena(); } }, 'Ir para os passos', icone(I.vai))] };
    },
  };
};
const comManobra = (c, serv) => ({ ...c, fluxo: c.modo === 'subestacao' || !!c.fluxo, manobra: serv ? MANOBRA_SERVICO : MANOBRA_NORMAL });
export default criarManutencao({ PROCEDIMENTOS, TORQUES, nome: 'TP', chave: 'manutencao',
  cenaPreparo: (p) => (p.energizado ? {} : { modo: 'subestacao', fluxo: true, manobra: MANOBRA_SERVICO, rotulos: true }),
  cenaPasso: (x, p) => { const { desligado, ...c } = x.cena || {}; return comManobra({ foco: x.foco, ...c }, desligado || !p.energizado); },
  treinar: (ctx) => { ctx.areas.subestacao.abrirAba('desligar'); ctx.ir('subestacao'); } });
