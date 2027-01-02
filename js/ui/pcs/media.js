// Área "Média tensão": frente do painel, treino de manobra, gás e relé.
import { h, icone, I, nota } from '../dom.js';
import { MEDIA, RELES } from '../../dados/pcs/painel.js';
import { abrirPara } from './modelo.js';
import { telaItens } from './itens.js';
import { SERVICO, manobrar, cenaManobra, comTensao, META } from './logica.js';

export const LIMITE_GAS = 0.53; // onde a faixa verde começa no mostrador do modelo
export default (ctx) => {
  let aba = 'frente', item = null, s = { ...SERVICO }, aviso = null, gas = 0.72, rele = null;
  const quadroRele = () => { const r = RELES.find((x) => x.id === rele); return { vista: 'corte', caixa: true, foco: 'rele', ...(r ? { mt: { mv2: { disj: 'aberto', sec: 'linha' } }, leds: { mv2: ['funcionamento', 'trip', r.id, 'aberto'] }, rele: { mv2: r.linhas } } : {}) }; };
  function cena() {
    if (aba === 'manobra') return ctx.palco.mostrar({ sel: null, ...cenaManobra(s) }); if (aba === 'gas') return ctx.palco.mostrar({ vista: 'corte', caixa: true, foco: 'gas', gas }); if (aba === 'rele') return ctx.palco.mostrar(quadroRele());
    const x = item === null ? null : MEDIA[item]; ctx.palco.mostrar(x ? { foco: x.peca, ...abrirPara(x.peca) } : { foco: 'qgmt', sel: null, caixa: true });
  }
  const abrir = (k) => { item = k; ctx.atualizar({ topo: k === null }); cena(); };
  const agir = (a) => { const r = manobrar(s, a); if (r.s) s = r.s; aviso = r.nao ? ['perigo', 'Não pode', r.nao] : r.perigo ? ['perigo', 'Pare', r.perigo] : ['seguro', 'Feito', r.ok]; ctx.atualizar(); ctx.palco.ajustar(cenaManobra(s)); ctx.dizer(`${aviso[1]}. ${aviso[2]}`); };
  function manobra() {
    const b = (a, n, d, on) => h('button', { 'data-k': `acao-${a}`, 'aria-pressed': on === undefined ? null : String(on), onclick: () => agir(a) }, n, h('small', {}, d)), prox = META.findIndex((m) => !m[2](s));
    return { corpo: [h('p', { class: 'guia' }, 'Missão: desligar o lado do transformador e aterrar o cabo do MV2, com segurança. Toque nos comandos. O treino explica quando algo não pode.'),
      h('div', { class: 'escolha dois', role: 'group', 'aria-label': 'Comandos' }, b('q', 'Q1 e Q2', s.q ? 'fechados' : 'abertos', s.q), b('disj', 'Disjuntor MV2', s.disj ? 'fechado' : 'aberto', s.disj)),
      h('div', { class: 'escolha', role: 'group', 'aria-label': 'Seccionadora do MV2' }, b('linha', 'Linha', 'ligada', s.sec === 'linha'), b('aberta', 'Aberta', 'separada', s.sec === 'aberta'), b('terra', 'Terra', 'aterrada', s.sec === 'terra')),
      h('div', { class: 'escolha dois', role: 'group', 'aria-label': 'Segurança' }, b('trava', 'Bloqueio', s.trava ? 'colocado' : 'sem cadeado', s.trava), b('teste', 'Testar tensão', s.testado ? 'sem tensão' : 'usar o detector', s.testado)),
      h('p', { class: `estado ${s.sec === 'terra' ? 'seguro' : comTensao(s) ? 'perigo' : 'atencao'}`, 'aria-live': 'polite' }, s.sec === 'terra' ? 'Cabo aterrado' : comTensao(s) ? 'Cabo com tensão' : 'Cabo sem fonte ligada, mas ainda não aterrado'),
      aviso && nota(...aviso), prox < 0 && nota('seguro', 'Missão cumprida', 'Para voltar, é o caminho contrário: tirar o aterramento, o bloqueio, normalizar a seccionadora, fechar o disjuntor e, por último, Q1 e Q2.'),
      h('h2', {}, 'Conferência'), h('ul', { class: 'confere' }, META.map(([id, t, f]) => h('li', { class: f(s) ? 'ok' : '', 'data-m': id }, icone(f(s) ? I.certo : I.vai), h('span', {}, t)))),
      h('button', { class: 'botao largo', 'data-k': 'recomecar', onclick: () => { s = { ...SERVICO }; aviso = null; ctx.atualizar(); cena(); } }, 'Recomeçar'),
      nota('conferir', 'Conferir no manual do painel', 'O treino mostra a lógica, não a sequência oficial. Em alguns painéis, o cabo só fica aterrado depois de fechar o disjuntor com a seccionadora em terra. Siga a ordem de manobra do local.')] };
  }
  function gasTela() {
    const fora = h('output'), alerta = h('div', { 'aria-live': 'polite' }); let chave = null;
    const faixa = h('input', { type: 'range', id: 'gas', min: 0, max: 100, step: 1, valor: gas * 100, 'data-k': 'gas', oninput: (e) => { gas = +e.target.value / 100; mudar(); } });
    function mudar() {
      ctx.palco.ajustar({ gas }); const v = gas >= LIMITE_GAS; fora.textContent = v ? 'faixa verde' : 'zona vermelha'; faixa.setAttribute('aria-valuetext', fora.textContent); if (v === chave) return; chave = v;
      alerta.replaceChildren(v ? nota('seguro', 'Gás suficiente', 'O painel está isolado. As manobras podem ser feitas, com autorização.') : nota('perigo', 'NÃO OPERE', 'É a ordem do documento (folha 17). Sem gás, a manobra pode causar arco dentro da cuba. Afaste a equipe e comunique. O desligamento tem de vir de outro ponto.'));
    }
    mudar();
    return { corpo: [h('p', {}, 'Arraste e veja o ponteiro se mover no modelo.'), h('div', { class: 'controle' }, h('label', { for: 'gas' }, 'Pressão do gás'), fora, faixa), alerta,
      h('h2', {}, 'Se houver vazamento'), h('ul', { class: 'pontos' }, ['O SF6 é mais pesado que o ar e se acumula embaixo.', 'Em canaleta ou sala fechada, pode tirar o oxigênio. Saia e ventile.', 'Depois de um arco, pode haver pó e gases tóxicos. Não toque e não respire.', 'Não complete o gás por conta própria: é serviço de equipe especializada.'].map((x) => h('li', {}, x))),
      h('p', {}, 'O alarme de pressão baixa usa os contatos 4-1 do monitor ou os bornes 33-34 da régua XD3 (folha 20).'), nota('conferir', 'Conferir no mostrador', 'Ao lado do mostrador está escrito Pe = 0,4 bar, P1 = 0,2 bar e P2 = 0,2 bar, a 20 °C. Confira no manual o que cada limite significa.')] };
  }
  function releTela() {
    const r = RELES.find((x) => x.id === rele);
    return { corpo: [h('p', { class: 'guia' }, 'Escolha um número e veja o relé F2 atuar.'), h('div', { class: 'escolha', role: 'group', 'aria-label': 'Função de proteção' }, RELES.map((x) => h('button', { 'data-k': `rele-${x.id}`, 'aria-pressed': String(x.id === rele), onclick: () => { rele = x.id === rele ? null : x.id; ctx.atualizar(); cena(); } }, x.id))),
      r ? [h('h2', {}, `${r.id}: ${r.nome}`), h('p', { class: 'abre' }, r.texto), h('dl', { class: 'ficha' }, h('div', { class: 'falha' }, h('dt', {}, 'Causa comum'), h('dd', {}, r.causa)), h('div', { class: 'campo' }, h('dt', {}, 'Resultado'), h('dd', {}, 'O disjuntor do MV2 abre e a PCS para de entregar.'))), nota('atencao', 'Antes de apagar o alarme', 'Anote o número, a hora e a corrente. Salve eventos e oscilografia (folha 46).')] : nota('seguro', 'Em serviço, sem alarme', 'É assim que o relé deve estar na inspeção.'),
      h('p', { class: 'miudo' }, 'O texto do visor é didático. A posição das luzes segue as fotos, mas confirme a função de cada uma no local.')] };
  }
  return {
    barra: { separar: false, caixa: false }, entrar: cena, aoClicar(id) { const k = aba === 'frente' ? MEDIA.findIndex((x) => x.peca === id) : -1; if (k >= 0) abrir(k); },
    tela: () => ({ titulo: 'Média tensão', chave: aba, abas: [['frente', 'Painel'], ['manobra', 'Manobra'], ['gas', 'Gás'], ['rele', 'Relé']], aba, aoAba: (a) => { aba = a; item = null; ctx.atualizar({ topo: true }); cena(); }, ...(aba === 'manobra' ? manobra() : aba === 'gas' ? gasTela() : aba === 'rele' ? releTela() : telaItens({ l: MEDIA, k: item, abrir, volta: 'Painel de média tensão', topo: [h('p', { class: 'guia' }, 'Três funções lado a lado. Toque em cada item.'), nota('perigo', 'Ponteiro do gás no vermelho: NÃO OPERE', 'Olhe o manômetro antes de qualquer manobra.')] })) }),
  };
};
