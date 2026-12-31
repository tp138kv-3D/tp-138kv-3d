import { h, icone, I, nota, memoria } from './dom.js';
import { QUIZ } from '../dados/quiz.js';

/** o = { QUIZ, INTERNAS, caixaPeca, chave (memória) } */
export const criarQuiz = ({ QUIZ, INTERNAS, caixaPeca, chave }) => {
const BOM = Math.round(QUIZ.length * 0.73);
const valido = (r) => Array.isArray(r) && r.length <= QUIZ.length && r.every((x) => Number.isInteger(x) && x >= 0 && x < 4);
return (ctx) => {
  let resp = memoria.ler(chave, []); if (!valido(resp)) resp = [];
  let i = Math.min(resp.length, QUIZ.length); // i === QUIZ.length: resultado
  const certas = () => resp.filter((r, k) => r === QUIZ[k].correta).length;
  const verPeca = (id) => ctx.palco.mostrar({ foco: id, vista: INTERNAS.has(id) ? 'corte' : 'externa', caixa: id === caixaPeca, rotulos: true });
  const responder = (k) => { if (resp.length > i) return; resp.push(k); memoria.gravar(chave, resp); ctx.atualizar(); const q = QUIZ[i]; ctx.dizer(`${k === q.correta ? 'Certo.' : 'Errado.'} ${q.explicacao}`); const n = document.querySelector('.nota.explica'); if (n) n.scrollIntoView({ block: 'nearest' }); };
  const ir = (k) => { i = k; ctx.atualizar({ topo: true }); ctx.palco.mostrar({}); };
  const zerar = () => { resp = []; memoria.gravar(chave, resp); ir(0); };
  return {
    barra: { separar: false, caixa: false }, entrar() { ctx.palco.mostrar({}); }, aoClicar(id) { if (id) ctx.palco.ajustar({ sel: id }); },
    tela() {
      const placar = h('p', { class: 'placar' }, h('b', {}, `${certas()} ${certas() === 1 ? 'acerto' : 'acertos'}`), ` em ${resp.length} ${resp.length === 1 ? 'resposta' : 'respostas'}`);
      if (i >= QUIZ.length) {
        const c = certas(), er = QUIZ.map((q, k) => [q, k]).filter(([q, k]) => resp[k] !== q.correta);
        return { titulo: 'Resultado', chave: 'fim', voz: `${c} de ${QUIZ.length} acertos`, corpo: [h('p', { class: 'resultado' }, h('b', {}, c), ` de ${QUIZ.length}`),
          h('p', { class: 'abre' }, c === QUIZ.length ? 'Tudo certo. Agora leve o conhecimento para o pátio.' : c >= BOM ? 'Bom resultado. Reveja os pontos abaixo.' : 'Volte às peças e ao passo a passo, depois tente de novo.'),
          er.length > 0 && [h('h2', {}, 'Para rever'), h('ul', { class: 'lista' }, er.map(([q, k]) => h('li', {}, h('button', { class: 'item', 'data-k': `rev-${k}`, onclick: () => ir(k) }, h('b', { class: 'n' }, k + 1), h('span', {}, h('strong', {}, q.pergunta), h('small', {}, q.opcoes[q.correta])), icone(I.vai)))))],
          h('button', { class: 'botao cheio largo', 'data-k': 'zerar', onclick: zerar }, 'Fazer de novo')] };
      }
      const q = QUIZ[i], r = resp[i], ok = r !== undefined;
      return { titulo: 'Quiz', chave: `q${i}`, voz: `Pergunta ${i + 1}: ${q.pergunta}`, corpo: [
        h('div', { class: 'progresso', role: 'progressbar', 'aria-valuenow': i + 1, 'aria-valuemin': 1, 'aria-valuemax': QUIZ.length, 'aria-label': 'Pergunta' }, h('i', { style: `width:${((i + (ok ? 1 : 0)) / QUIZ.length) * 100}%` })), placar,
        h('h2', { class: 'pergunta' }, q.pergunta),
        h('div', { class: 'opcoes' }, q.opcoes.map((o, k) => h('button', { class: `opcao ${ok && k === q.correta ? 'certa' : ok && k === r ? 'errada' : ''}`, 'data-k': `op-${k}`, 'aria-disabled': ok ? 'true' : null, onclick: () => responder(k) }, h('b', { class: 'letra' }, ok && k === q.correta ? icone(I.certo) : ok && k === r ? icone(I.errado) : 'ABCD'[k]), h('span', {}, o, ok && k === q.correta ? h('span', { class: 'sr' }, ' (resposta certa)') : ok && k === r ? h('span', { class: 'sr' }, ' (sua resposta)') : '')))),
        ok && h('div', { class: `nota explica ${r === q.correta ? 'seguro' : 'perigo'}` }, h('b', {}, r === q.correta ? 'Certo' : 'Não foi essa'), h('p', {}, q.explicacao), q.peca && h('button', { class: 'botao', 'data-k': 'ver3d', onclick: () => verPeca(q.peca) }, icone(I.olho), 'Ver no 3D'))],
      rodape: [h('button', { class: 'botao', 'data-k': 'ant', disabled: i === 0, onclick: () => ir(i - 1) }, icone(I.volta), 'Anterior'), h('span', { class: 'conta' }, `${i + 1} de ${QUIZ.length}`), h('button', { class: 'botao cheio', 'data-k': 'prox', disabled: !ok, onclick: () => ir(i + 1) }, i === QUIZ.length - 1 ? 'Ver resultado' : 'Próxima', icone(I.vai))] };
    },
  };
};
};
export default criarQuiz({ QUIZ, INTERNAS: new Set(['fole', 'oleo', 'tubo-primario', 'isolacao-papel', 'bobinas', 'nucleo']), caixaPeca: 'bornes', chave: 'quiz' });
