// Exercícios de diagnóstico, usados pelo transformador e pelo tracker.
import { h, icone, I, passos } from './dom.js';

/** o = { SITUACOES, quadro(caso) => cena quando não vier no caso, ir() redesenha painel e cena } */
export function criarCasos(ctx, { SITUACOES, quadro, ir }) {
  let ex = null, resp = null; const irCaso = (k) => { ex = k; resp = null; ir(); };
  return {
    sair() { ex = null; resp = null; },
    cena() { const c = ex === null ? null : SITUACOES[ex]; ctx.palco.mostrar(!c || resp === null ? {} : { ...quadro(c), ...(c.cena || {}) }); },
    tela() {
      if (ex === null) return { chave: 'casos', corpo: [h('p', { class: 'guia' }, 'Leia os sinais e decida o que está acontecendo ou o que fazer.'), h('ol', { class: 'lista' }, SITUACOES.map((c, k) => h('li', {}, h('button', { class: 'item', 'data-k': `caso-${k}`, onclick: () => irCaso(k) }, h('b', { class: 'n' }, k + 1), h('span', {}, h('strong', {}, c.titulo)), icone(I.vai)))))] };
      const c = SITUACOES[ex], ok = resp !== null;
      return { titulo: c.titulo, chave: `caso${ex}`, volta: { t: 'Exercícios', f: () => irCaso(null) }, corpo: [
        h('h2', {}, 'Sinais'), h('ul', { class: 'pontos' }, c.sinais.map((x) => h('li', {}, x))),
        h('h2', {}, c.pergunta || 'Qual é a melhor resposta?'),
        h('div', { class: 'opcoes' }, c.opcoes.map((o, k) => h('button', { class: `opcao ${ok && k === c.correta ? 'certa' : ok && k === resp ? 'errada' : ''}`, 'data-k': `op-${k}`, 'aria-disabled': ok ? 'true' : null, onclick: () => { if (resp !== null) return; resp = k; ctx.atualizar(); this.cena(); ctx.dizer(`${k === c.correta ? 'Certo.' : 'Errado.'} ${c.explicacao}`); document.querySelector('.nota.explica')?.scrollIntoView({ block: 'nearest' }); } }, h('b', { class: 'letra' }, ok && k === c.correta ? icone(I.certo) : ok && k === resp ? icone(I.errado) : 'ABCD'[k]), h('span', {}, o)))),
        ok && h('div', { class: `nota explica ${resp === c.correta ? 'seguro' : 'perigo'}` }, h('b', {}, resp === c.correta ? 'Certo' : 'Não foi essa'), h('p', {}, c.explicacao))],
      rodape: passos({ i: ex, n: SITUACOES.length, aoIr: irCaso, fim: { t: 'Ir para o quiz', f: () => ctx.ir('quiz') } }) };
    },
  };
}
