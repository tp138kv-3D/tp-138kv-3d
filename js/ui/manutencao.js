import { h, icone, I, passos, nota, memoria } from './dom.js';
import { PROCEDIMENTOS, TORQUES } from '../dados/procedimentos.js';
import { MANOBRA_NORMAL, MANOBRA_SERVICO } from './palco.js';

const plano = (p) => p.blocos.flatMap((b) => b.passos.map((x, k) => ({ ...x, bloco: b, primeiro: k === 0 })));
export default (ctx) => {
  let proc = null, aba = 'passos', i = 0; const feitos = memoria.ler('manutencao', {});
  const marcado = (p, k) => (feitos[p.id] || []).includes(k), total = (p) => (feitos[p.id] || []).length;
  function marcar(p, k, v) { const l = new Set(feitos[p.id] || []); if (v) l.add(k); else l.delete(k); feitos[p.id] = [...l].sort((a, b) => a - b); memoria.gravar('manutencao', feitos); }
  const cena = () => {
    if (!proc) return ctx.palco.mostrar({});
    if (aba !== 'passos') return ctx.palco.mostrar(proc.energizado ? {} : { modo: 'subestacao', fluxo: true, manobra: MANOBRA_SERVICO, rotulos: true });
    const p = plano(proc)[i], c = { ...(p.cena || {}) }, serv = c.desligado || !proc.energizado; delete c.desligado;
    ctx.palco.mostrar({ foco: p.foco, ...c, fluxo: c.modo === 'subestacao' || !!c.fluxo, manobra: serv ? MANOBRA_SERVICO : MANOBRA_NORMAL });
  };
  const ir = (k) => { i = k; ctx.atualizar(); cena(); const a = document.querySelector('.tarefa.atual'); if (a) a.scrollIntoView({ block: 'nearest' }); };
  const abrir = (id) => { proc = PROCEDIMENTOS.find((p) => p.id === id); aba = 'passos'; const f = plano(proc).findIndex((_, k) => !marcado(proc, k)); i = Math.max(0, f); ctx.atualizar({ topo: true }); cena(); };
  const lst = (t, l, obs) => l && [h('h2', {}, t), h('ul', { class: 'pontos' }, l.map((x) => h('li', {}, x))), obs && nota('conferir', 'Conferir com a engenharia', obs)];

  const lista = () => ({ titulo: 'Manutenção', chave: 'lista', corpo: [
    h('p', { class: 'guia' }, 'Escolha um procedimento. Cada passo mostra a peça no modelo.'),
    h('ul', { class: 'lista procs' }, PROCEDIMENTOS.map((p) => { const n = plano(p).length, f = total(p); return h('li', {}, h('button', { class: 'item', 'data-k': `proc-${p.id}`, onclick: () => abrir(p.id) },
      h('b', { class: 'n largo' }, p.id), h('span', {}, h('strong', {}, p.nome), h('small', {}, `${p.periodicidade}, ${p.pessoal}, ${p.horas}`), h('small', { class: p.energizado ? 'liga' : 'desliga' }, p.energizado ? 'TP energizado: só à distância' : 'TP desenergizado e aterrado'), f > 0 && h('small', {}, `${f} de ${n} passos marcados`)), icone(I.vai))); })),
    h('h2', {}, 'Torques do documento'),
    h('ul', { class: 'torques' }, TORQUES.map((t) => h('li', {}, h('strong', {}, t.valor), h('span', {}, t.onde, h('small', {}, `${t.extra ? `${t.extra}. ` : ''}Seção ${t.proc}, folha ${t.folha}`), t.conferir && h('small', { class: 'conf' }, 'Conferir com o fabricante antes de aplicar'))))),
    h('p', { class: 'miudo' }, 'Os textos dos passos seguem a redação do documento, com nomes e códigos internos trocados por termos genéricos. As ressalvas aparecem à parte.')] });

  function prep(p) { return [
    h('dl', { class: 'quadro' }, [['Frequência', p.periodicidade], ['Pessoal', p.pessoal], ['Horas', p.horas], ['Mão de obra', p.hh], ['Tipo', p.tipo], ['Folhas', p.folhas]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))),
    h('h2', {}, 'Objetivo'), h('p', {}, p.objetivo),
    h('h2', {}, 'Condições necessárias'), p.energizado ? h('p', {}, p.condicoes[0]) : [h('ol', { class: 'pontos' }, p.condicoes.map((x) => h('li', {}, x))), h('button', { class: 'botao largo', 'data-k': 'treinar', onclick: () => { ctx.areas.subestacao.abrirAba('desligar'); ctx.ir('subestacao'); } }, 'Treinar esta sequência', icone(I.vai))],
    lst('EPI e EPC', p.epi, p.obsEpi), lst('Materiais', p.materiais, p.obsMateriais), lst('Documentação necessária', p.documentos), lst('Documentos de referência', p.referencias, p.obsReferencias),
    lst(`Resumo da atividade (folha ${p.folhaResumo || 3})`, p.resumoFolha3, p.obsResumo)]; }

  function tarefas(p) {
    const l = plano(p), f = total(p); let bloco = null;
    return [
      h('p', { class: `estado ${p.energizado ? 'atencao' : 'seguro'}` }, p.energizado ? 'Feito com o TP energizado. Observe do chão, sem tocar.' : 'Só com o TP desenergizado, testado e aterrado.'),
      p.nota && h('p', { class: 'nota' }, h('b', {}, `NOTA (folha ${p.nota.folha})`), p.nota.texto),
      h('ol', { class: 'tarefas' }, l.map((x, k) => { const cab = x.bloco !== bloco; bloco = x.bloco; const at = k === i, id = `t-${p.id}-${k}`; return [
        cab && h('li', { class: 'bloco' }, h('h2', {}, `${x.bloco.item} ${x.bloco.titulo}`), x.bloco.intro && h('p', {}, x.bloco.intro)),
        h('li', { class: `tarefa ${at ? 'atual' : ''} ${marcado(p, k) ? 'feita' : ''}` },
          h('label', { class: 'caixinha' }, h('input', { type: 'checkbox', id, 'data-k': id, checked: marcado(p, k), 'aria-label': `Passo ${k + 1} verificado`, onchange: (e) => { marcar(p, k, e.target.checked); if (k !== i) i = k; ctx.atualizar(); cena(); } }), h('i', {}, icone(I.certo))),
          h('div', {}, h('button', { class: 'texto', 'data-k': `tx-${k}`, 'aria-current': at ? 'step' : null, onclick: () => ir(k) }, x.texto),
            h('small', { class: 'folha' }, `Folha ${x.folha}`, x.figura ? `. ${x.figura}` : ''),
            x.torque && h('div', { class: 'torque' }, h('strong', {}, x.torque.valor), h('span', {}, x.torque.extra && h('small', {}, x.torque.extra), x.torque.onde)),
            at && x.dica && h('p', { class: 'dica-passo' }, x.dica), x.obs && (at || x.torque) && nota('conferir', 'Conferir com o fabricante', x.obs)))]; })),
      h('div', { class: 'linha-botoes' }, h('span', { class: 'conta' }, `${f} de ${l.length} marcados`), h('button', { class: 'botao', 'data-k': 'limpar', disabled: !f, onclick: () => { feitos[p.id] = []; memoria.gravar('manutencao', feitos); ctx.atualizar(); } }, 'Desmarcar tudo')),
      h('p', { class: 'miudo' }, 'Marcação só para estudo. O registro do serviço vai para o sistema de manutenção, como manda o procedimento.')];
  }
  return {
    barra: { separar: false, caixa: true }, entrar: cena, abrirProc: abrir,
    aoClicar(id, tipo) { if (id && tipo === 'peca') ctx.palco.ajustar({ sel: id }); },
    tela() {
      if (!proc) return lista(); const p = proc, n = plano(p).length;
      return { titulo: p.nome, chave: `${p.id}-${aba}`, volta: { t: 'Procedimentos', f: () => { proc = null; ctx.atualizar({ topo: true }); cena(); } }, abas: [['passos', 'Passo a passo'], ['prep', 'Preparação']], aba, aoAba: (a) => { aba = a; ctx.atualizar({ topo: true }); cena(); },
        corpo: [h('p', { class: 'codigo' }, `${p.codigo}, ${p.periodicidade.toLowerCase()}`), aba === 'prep' ? prep(p) : tarefas(p)], rodape: aba === 'passos' ? passos({ i, n, aoIr: ir }) : [h('span'), h('button', { class: 'botao cheio', 'data-k': 'ir-passos', onclick: () => { aba = 'passos'; ctx.atualizar({ topo: true }); cena(); } }, 'Ir para os passos', icone(I.vai))] };
    },
  };
};
