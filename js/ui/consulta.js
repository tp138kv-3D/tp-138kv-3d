import { h, formula, nota } from './dom.js';
import { RESUMO, CONCEITOS, GLOSSARIO, FONTES } from '../dados/conceitos.js';

const LIMITES = [
  ['Não substitui documento nem treinamento', 'Este sistema não substitui o procedimento oficial da sua instalação, a APR, a PT nem a NR-10. Se houver diferença, vale o documento aprovado e a orientação do responsável.'],
  ['Não serve para medir', 'As proporções seguem a Figura 03, mas não há cotas completas. Altura, folgas e espessuras são aproximadas.'],
  ['O arranjo do vão é didático', 'O diagrama unifilar não estava disponível. A ordem dos equipamentos foi deduzida do texto. A seccionadora remota aparece mais perto do que está.'],
  ['A corrente é alternada', 'Os pulsos andam num sentido só para mostrar o caminho. Na rede, a corrente vai e volta em 60 ciclos por segundo.'],
  ['Óleo e espiras são representação', 'O óleo aparece âmbar para não se confundir com a porcelana. O número de voltas e a forma do núcleo fora do corte são ilustrativos.'],
  ['Defeitos e cores térmicas são simulados', 'Vazamento, oxidação, sujeira e pontos quentes servem para treinar o olhar. Não são registros do equipamento.'],
  ['Valores calculados são ideais', 'O laboratório usa só a relação da placa. Erro de exatidão, queda no cabo e fator de potência ficam de fora.'],
];
const PENDENCIAS = [
  'Torque de 14,7 Nm em borne M6 de aço inox: alto para essa rosca. Confirmar no manual do TPI.',
  'Ordem entre fechar a 89-1T e abrir a seccionadora remota: o texto cita a 89-1T primeiro.',
  'Bloqueio do circuito secundário contra retorno: não aparece nas condições.',
  'Detector de tensão, luvas isolantes e aterramento temporário: não estão nas listas de material.',
  'Critérios de aprovação para nível de óleo, temperatura e ensaios de isolamento.',
  'Critério de 70% de carga na termografia: como aplicar a um TP.',
  'Referências das seções P5 e P6: são do transformador auxiliar, não do TPI.',
];
/** o = { RESUMO, CONCEITOS, GLOSSARIO, FONTES, LIMITES, PENDENCIAS } */
export const criarConsulta = ({ RESUMO, CONCEITOS, GLOSSARIO, FONTES, LIMITES, PENDENCIAS, notaFontes, vista = 'raiox' }) => (ctx) => {
  let aba = 'resumo', busca = '';
  const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const telas = {
    resumo: () => [h('p', { class: 'abre' }, RESUMO.emUmaFrase), h('h2', {}, 'O que é'), h('p', {}, RESUMO.oQueE), h('h2', {}, 'Finalidade'), h('p', {}, RESUMO.finalidade), h('h2', {}, 'Onde fica'), h('p', {}, RESUMO.ondeFica),
      h('h2', {}, 'Conceitos'), h('div', { class: 'conceitos' }, CONCEITOS.map((c) => h('details', { name: 'conceito' }, h('summary', {}, c.titulo), h('p', {}, c.texto), c.formula && formula(c.formula), c.analogia && h('p', { class: 'analogia' }, h('b', {}, 'Compare: '), c.analogia), c.destaque && h('p', { class: 'destaque' }, c.destaque))))],
    glossario: () => {
      const l = h('dl', { class: 'glossario' }), enche = () => { const b = semAcento(busca), r = GLOSSARIO.filter((g) => semAcento(`${g.termo} ${g.significado}`).includes(b)); l.replaceChildren(...(r.length ? r.map((g) => h('div', {}, h('dt', {}, g.termo), h('dd', {}, g.significado))) : [h('p', {}, 'Nenhum termo encontrado.')])); }; enche();
      return [h('label', { for: 'busca' }, 'Buscar termo'), h('input', { type: 'search', id: 'busca', class: 'busca', 'data-k': 'busca', valor: busca, autocomplete: 'off', oninput: (e) => { busca = e.target.value; enche(); } }), l];
    },
    fontes: () => [h('p', {}, notaFontes),
      h('ul', { class: 'fontes' }, Object.values(FONTES).map((f) => h('li', {}, f.url ? h('a', { href: f.url, target: '_blank', rel: 'noopener noreferrer' }, f.titulo) : h('strong', {}, f.titulo), h('small', {}, f.autor), h('small', { class: f.url && !f.lido ? 'nao' : 'sim' }, f.url && !f.lido ? 'Link para consulta, não verificado na íntegra' : f.url ? 'Página lida' : 'Lido na íntegra')))), h('p', { class: 'miudo' }, 'Os links precisam de internet. O resto do sistema não.')],
    limites: () => [h('dl', { class: 'ficha' }, LIMITES.map(([t, x]) => h('div', {}, h('dt', {}, t), h('dd', {}, x)))), nota('conferir', 'Conferir com o fabricante e a engenharia', h('ul', { class: 'pontos' }, PENDENCIAS.map((p) => h('li', {}, p))))],
  };
  return {
    barra: { separar: true, caixa: true }, abrir(a) { aba = a; }, entrar() { ctx.palco.mostrar({ vista, rotulos: true }); }, aoClicar(id) { if (id) { ctx.areas.pecas.abrir(id); ctx.ir('pecas'); } },
    tela: () => ({ titulo: 'Consulta', chave: aba, abas: [['resumo', 'Resumo'], ['glossario', 'Glossário'], ['fontes', 'Fontes'], ['limites', 'Limites']], aba, aoAba: (a) => { aba = a; ctx.atualizar({ topo: true }); }, corpo: telas[aba]() }),
  };
};
export default criarConsulta({ RESUMO, CONCEITOS, GLOSSARIO, FONTES, LIMITES, PENDENCIAS, notaFontes: 'O procedimento foi lido por inteiro. Os demais são links para consulta, não verificados na íntegra: vimos só o resumo da busca.' });
