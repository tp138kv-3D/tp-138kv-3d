// Teste de ponta a ponta. Uso: python3 -m http.server 8103 (na raiz) e depois: node testes/e2e.js [url]
// Aceita também o arquivo único: node testes/e2e.js file:///.../dist/tp-138kv-offline.html
const { chromium } = require('playwright');
const URL0 = process.argv[2] || 'http://localhost:8103/index.html', ARQ = URL0.startsWith('file:');
const PARTE = process.argv[3]; // opcional: 0, 1, 2 (tamanho de tela), equip (tela de início), trafo0 a trafo2, tracker0 a tracker2, vcc0 a vcc2, pcs0 a pcs2 ou extra, para rodar em paralelo
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const TELAS = [[1440, 900], [768, 1024], [390, 844]];
let ok = 0; const falhas = [];
const certo = (c, m) => { if (c) ok++; else { falhas.push(m); console.log('FALHA', m); } };

async function abrir(b, w, h, hash = 'inicio', init) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 900 });
  p.msgs = []; p.rede = []; p.setDefaultTimeout(60000);
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver Message/.test(m.text())) p.msgs.push(m.text()); });
  p.on('pageerror', (e) => p.msgs.push(String(e)));
  p.on('request', (r) => { const u = r.url(); if (!/^(data|blob):/.test(u) && !(ARQ ? u.startsWith('file:') : u.startsWith(new URL(URL0).origin))) p.rede.push(u); });
  if (init) await p.addInitScript(init);
  await p.goto(`${URL0}#${hash}`); await p.waitForFunction(() => document.body.matches('.pronto,.sem3d'), null, { timeout: 120000 });
  return p;
}
const k = (p, id) => p.locator(`#painel [data-k="${id}"]`).click();
const nav = async (p, id) => { if (process.env.PASSO) console.log(new Date().toISOString().slice(14, 19), id); await p.locator(`#nav-${id}`).click(); await p.waitForFunction((x) => document.body.dataset.area === x, id); };
const estado = (p) => p.evaluate(() => tp.palco.cena.estado());
async function layout(p, onde) {
  const r = await p.evaluate(() => { const c = document.getElementById('corpo'), pn = document.getElementById('painel').getBoundingClientRect(), t = document.getElementById('topo').offsetHeight, lado = pn.left > 40;
    const peq = [...document.querySelectorAll('button:not(.cena-rotulo),#nav a,.caixinha')].filter((b) => b.offsetParent && !b.disabled).filter((b) => { const q = b.getBoundingClientRect(); return b.id !== 'alca' && (q.height < 43.5 || q.width < 40); }).map((b) => b.dataset.k || b.id || b.textContent);
    return { pag: document.documentElement.scrollWidth - innerWidth, corpo: c.scrollWidth - c.clientWidth, vis: lado ? pn.left / innerWidth : (pn.top - t) / (innerHeight - t), peq }; });
  certo(r.pag <= 0 && r.corpo <= 0, `${onde}: rolagem horizontal ${r.pag}/${r.corpo}`); certo(r.vis >= 0.45, `${onde}: 3D com ${r.vis.toFixed(2)}`); certo(!r.peq.length, `${onde}: alvo pequeno ${r.peq}`);
}

async function percorrer(b, w, h) {
  const t = `${w}x${h}`, p = await abrir(b, w, h);
  await layout(p, `${t} início`); certo(await p.locator('#titulo').innerText() === 'TP 138 kV em 3D', `${t} título`);
  // peças
  await nav(p, 'pecas'); const ids = await p.locator('[data-k^="peca-"]').evaluateAll((l) => l.map((x) => x.dataset.k)); certo(ids.length === 18, `${t} 18 peças, veio ${ids.length}`);
  for (const id of ids) { await k(p, id); const e = await estado(p); certo(e.selecionado === id.slice(5), `${t} ${id} selecionou ${e.selecionado}`); await layout(p, `${t} ${id}`); await k(p, 'volta'); }
  await k(p, ids[0]); await k(p, 'prox'); certo((await estado(p)).selecionado === ids[1].slice(5), `${t} próxima peça`); await k(p, 'volta');
  await k(p, 'aba-externas'); const fora = await p.locator('[data-k^="peca-"]').count(); certo(fora > 0 && fora < 18, `${t} filtro por fora: ${fora}`);
  for (const v of ['corte', 'raiox', 'externa']) { await p.locator(`[data-v=${v}]`).click(); certo((await estado(p)).vista === v, `${t} vista ${v}`); }
  await p.locator('[data-b=separar]').click(); certo((await estado(p)).explosao === 1, `${t} separar`); await p.locator('[data-b=separar]').click(); certo((await estado(p)).explosao === 0, `${t} montar`);
  await p.locator('[data-b=caixa]').click(); certo((await estado(p)).selecionado === 'bornes', `${t} abrir caixa`);
  // como funciona
  await nav(p, 'funciona'); for (let i = 0; i < 7; i++) { await k(p, `passo-${i}`); await layout(p, `${t} passo ${i + 1}`); }
  await k(p, 'aba-lab'); await layout(p, `${t} laboratório`); const txt = () => p.locator('#corpo').innerText(); let x = await txt(); certo(x.includes('66,4 V') && x.includes('113,8 V') && x.includes('79.674'), `${t} leituras nominais`);
  await p.locator('[data-k=kv]').fill('0'); x = await txt(); certo(!x.includes('66,4 V') && (await estado(p)).tensao === 0, `${t} tensão zero`); await p.locator('[data-k=va]').fill('75');
  await k(p, 'aba-tc'); await layout(p, `${t} TP x TC`); await k(p, 'aba-riscos'); await k(p, 'curto'); certo((await txt()).includes('Bobinas aquecendo'), `${t} curto`); await p.locator('[data-k=volts]').fill('66'); await layout(p, `${t} riscos`);
  // subestação
  await nav(p, 'subestacao'); await p.waitForFunction(() => tp.palco.cena.estado().manobra, null, { timeout: 90000 });
  for (let i = 0; i < 8; i++) await k(p, `sinal-${i}`); await layout(p, `${t} sinal`);
  await k(p, 'aba-equip'); const eqs = await p.locator('[data-k^="eq-"]').evaluateAll((l) => l.map((q) => q.dataset.k)); certo(eqs.length === 11, `${t} equipamentos ${eqs.length}`);
  for (const id of eqs) { await k(p, id); certo((await estado(p)).selecionado === id.slice(3), `${t} ${id}`); await k(p, 'volta'); }
  await k(p, 'aba-manobra'); const m = async () => (await estado(p)).manobra;
  await k(p, 'ch-s891'); certo((await txt()).includes('89-\u20601 manobrada com o 52-\u20601 fechado'), `${t} aviso 89-1 com carga`); let e = await m(); certo(e.energizado.linha && !e.energizado.aposSeccionadora && e.tpEnergizado, `${t} TP segue energizado com a 89-1 aberta`);
  await k(p, 'ch-t891'); certo((await txt()).includes('Conflito: seccionadora remota'), `${t} aviso de conflito`); certo((await m()).conflito, `${t} conflito na cena`); await layout(p, `${t} manobra`);
  await k(p, 'ch-t891'); await k(p, 'ch-d52'); await k(p, 'ch-cRemota'); await k(p, 'ch-t891'); certo((await txt()).includes('Chaves na posição'), `${t} posição do procedimento`); e = await m(); certo(!e.tpEnergizado && !e.conflito, `${t} TP desligado`);
  await k(p, 'normal'); certo((await m()).tpEnergizado, `${t} voltar ao normal`);
  await k(p, 'aba-desligar'); for (const [n, id] of ['umidade', 'mt', 'd52', 's891', 'cRemota', 'teste', 't891', 'terra', 'carcaca'].entries()) {
    const er = await p.locator(`[data-k^="et-"]:not([data-k="et-${id}"])`).first().getAttribute('data-k'); await k(p, er); certo((await txt()).includes('Ainda não'), `${t} etapa ${n + 1} recusa a errada`); await k(p, `et-${id}`); }
  certo((await txt()).includes('Condições cumpridas'), `${t} exercício completo`); e = await m(); certo(e.t891 && !e.cRemota && !e.s891 && !e.d52, `${t} chaves no fim do exercício`);
  // manutenção
  await nav(p, 'manutencao'); let total = 0; for (const id of ['P1', 'P2', 'P3', 'P4', 'P5', 'P6']) {
    await k(p, `proc-${id}`); const n = await p.locator('[data-k^="tx-"]').count(); total += n; for (let i = 0; i < n; i++) await k(p, `tx-${i}`); await layout(p, `${t} ${id}`);
    await p.locator('.caixinha').first().click(); certo(await p.locator('.tarefa.feita').count() === 1, `${t} ${id} marcar`); await k(p, 'aba-prep'); certo(/EPI/.test(await txt()), `${t} ${id} preparação`); await layout(p, `${t} ${id} preparação`); await k(p, 'volta'); }
  certo(total === 44, `${t} 44 passos, veio ${total}`); x = await txt(); certo(['14,7 Nm', '47 Nm', '15 Nm'].every((q) => x.includes(q)), `${t} torques`);
  // placa
  await nav(p, 'placa'); const np = await p.locator('[data-k^="placa-"]').count(); certo(np === 24, `${t} placa ${np}`); for (let i = 0; i < np; i++) await k(p, `placa-${i}`); await layout(p, `${t} placa`);
  // quiz: erra as duas primeiras, acerta o resto
  await nav(p, 'quiz'); for (let i = 0; i < 15; i++) {
    const certaN = GABARITO[i]; await k(p, `op-${i < 2 ? (certaN + 1) % 4 : certaN}`); const v = p.locator('[data-k=ver3d]'); if (await v.count()) { await v.click(); certo(!!(await estado(p)).selecionado, `${t} quiz ${i + 1} peça no 3D`); } if (i === 0) await layout(p, `${t} quiz`); await k(p, 'prox'); }
  certo((await txt()).replace(/\s+/g, ' ').includes('13 de 15'), `${t} placar`); certo(await p.locator('[data-k^="rev-"]').count() === 2, `${t} revisão`); await k(p, 'zerar');
  // consulta
  await nav(p, 'consulta'); for (const a of await p.locator('#abas button').evaluateAll((l) => l.map((q) => q.dataset.k))) { await k(p, a); await layout(p, `${t} consulta ${a}`); }
  x = await txt(); await k(p, 'aba-glossario'); await p.locator('[data-k=busca]').fill('torque'); await k(p, 'aba-fontes'); const nf = await txt(); certo(nf.includes('não verificado na íntegra'), `${t} rótulo das fontes`);
  // sem painel lateral: folha recolhe e volta
  if (w < 900) { await p.locator('#alca').click(); certo(await p.locator('#painel').getAttribute('data-altura') === 'recolhida', `${t} recolher`); await p.locator('#alca').click();
    const bx = await p.locator('#cabeca').boundingBox(); await p.mouse.move(bx.x + 200, bx.y + 30); await p.mouse.down(); await p.mouse.move(bx.x + 200, bx.y - 150, { steps: 6 }); await p.waitForTimeout(400); await p.mouse.up(); certo(await p.locator('#painel').getAttribute('data-altura') === 'alta', `${t} arrastar para cima`); }
  certo(!p.msgs.length, `${t} console: ${p.msgs.slice(0, 3)}`); certo(!p.rede.length, `${t} rede externa: ${p.rede}`); await p.close(); console.log(t, 'concluído');
}

async function percorrerTrafo(b, w, h) {
  const t = `trafo ${w}x${h}`, p = await abrir(b, w, h, 'trafo/inicio'), txt = () => p.locator('#corpo').innerText(), abas = () => p.locator('#abas button').evaluateAll((l) => l.map((q) => q.dataset.k));
  await layout(p, `${t} início`); certo(await p.locator('#titulo').innerText() === 'Transformador 110 MVA em 3D', `${t} título`);
  // peças
  await nav(p, 'pecas'); const ids = await p.locator('[data-k^="peca-"]').evaluateAll((l) => l.map((x) => x.dataset.k)); certo(ids.length === 28, `${t} 28 peças, veio ${ids.length}`);
  for (const id of ids) { await k(p, id); const e = await estado(p); certo(e.selecionado === id.slice(5), `${t} ${id} selecionou ${e.selecionado}`); await layout(p, `${t} ${id}`); await k(p, 'volta'); }
  for (const v of ['corte', 'raiox', 'externa']) { await p.locator(`[data-v=${v}]`).click(); certo((await estado(p)).vista === v, `${t} vista ${v}`); }
  await p.locator('[data-b=separar]').click(); certo((await estado(p)).explosao === 1, `${t} separar`); await p.locator('[data-b=separar]').click(); certo((await estado(p)).explosao === 0, `${t} montar`);
  // como funciona e laboratório
  await nav(p, 'funciona'); for (let i = 0; i < 9; i++) { await k(p, `passo-${i}`); await layout(p, `${t} passo ${i + 1}`); }
  await k(p, 'aba-lab'); await layout(p, `${t} laboratório`); await p.locator('[data-k=mva]').fill('110'); let x = await txt(); certo(x.includes('1.840,8 A') && x.includes('460,2 A') && x.includes('138,000 kV'), `${t} leituras nominais`); certo(x.includes('Acima de 70 MVA'), `${t} aviso sem ventilador`);
  await k(p, 'vent-3'); certo((await txt()).includes('Dentro da placa') && (await estado(p)).ventilacao === 3, `${t} ventiladores`); await p.locator('[data-k=tap]').fill('1'); certo((await txt()).includes('151,800 kV') && (await estado(p)).tap === 1, `${t} tap 1`); await p.locator('[data-k=mva]').fill('120'); certo((await txt()).includes('Acima de 110 MVA'), `${t} sobrecarga`);
  // proteções
  await nav(p, 'protecoes'); const pr = await p.locator('[data-k^="prot-"]').evaluateAll((l) => l.map((q) => q.dataset.k)); certo(pr.length === 7, `${t} proteções ${pr.length}`);
  for (const id of pr) { await k(p, id); const n = await p.locator('[data-k^="est-"]').count(); for (let i = 0; i < n; i++) { await k(p, `est-${i}`); certo(!!(await estado(p)).alerta, `${t} ${id} alerta ${i}`); } await layout(p, `${t} ${id}`); await k(p, 'normal'); certo(!(await estado(p)).alerta, `${t} ${id} normal`); await k(p, 'volta'); }
  await k(p, 'aba-vent'); await k(p, 'S22-3'); certo((await estado(p)).ventilacao === 0, `${t} remoto ignora S22`); await k(p, 'S21-manual'); certo((await estado(p)).ventilacao === 3, `${t} manual liga`); await layout(p, `${t} ventiladores`);
  await k(p, 'aba-casos'); for (const [i, c] of DADOS.SITUACOES.entries()) { await k(p, `caso-${i}`); await k(p, `op-${i ? c.correta : (c.correta + 1) % 4}`); certo((await p.locator('.explica').innerText()).startsWith(i ? 'Certo' : 'Não foi essa'), `${t} exercício ${i + 1}`); await layout(p, `${t} exercício ${i + 1}`); await k(p, 'volta'); }
  // manutenção
  await nav(p, 'manutencao'); for (const q of DADOS.PROCEDIMENTOS) {
    await k(p, `proc-${q.id}`); const n = await p.locator('[data-k^="tx-"]').count(), esp = q.blocos.reduce((s, y) => s + y.passos.length, 0); certo(n === esp, `${t} ${q.id} passos ${n} de ${esp}`);
    for (let i = 0; i < n; i += w === 768 ? 1 : 4) await k(p, `tx-${i}`); await layout(p, `${t} ${q.id}`);
    if (q.blocos.length > 6) { await p.locator('#ir-bloco').selectOption({ index: 5 }); certo(await p.locator('#ir-bloco').evaluate((s) => s.selectedIndex) === 5, `${t} ${q.id} ir para a seção`); }
    await k(p, 'aba-prep'); certo(/EPI/.test(await txt()), `${t} ${q.id} preparação`); await layout(p, `${t} ${q.id} preparação`); await k(p, 'volta'); }
  await k(p, 'aba-extra'); await layout(p, `${t} torques`); x = await txt(); certo(['50 Nm', '1.375', '47 Nm'].every((q) => x.includes(q)), `${t} valores de torque`);
  await p.locator('#t-diam').selectOption('M8'); await p.locator('#t-tipo').selectOption('3'); certo((await txt()).includes('Sem valor'), `${t} torque sem valor`);
  for (const f of [4, 6, 10]) { await k(p, `furos-${f}`); await k(p, 'par-2'); certo((await txt()).includes('Ainda não'), `${t} flange ${f} recusa`); for (let e = 0; e < 3; e++) for (let i = 1; i <= f; i++) await k(p, `par-${i}`); certo((await txt()).includes('Sequência completa'), `${t} flange ${f}`); await layout(p, `${t} flange ${f}`); }
  // placa, taps e TCs
  await nav(p, 'placa'); const np = await p.locator('[data-k^="placa-"]').count(); for (let i = 0; i < np; i++) await k(p, `placa-${i}`); await layout(p, `${t} placa`);
  const [, ta, tc] = await abas(); await k(p, ta); certo(await p.locator('.taps tbody tr').count() === 17, `${t} 17 posições`); await k(p, 'tap-17'); certo((await estado(p)).tap === 17, `${t} tap no 3D`); await layout(p, `${t} taps`); await k(p, tc); await layout(p, `${t} TCs`);
  // quiz e consulta
  await nav(p, 'quiz'); for (let i = 0; i < 20; i++) { const c = DADOS.QUIZ[i].correta; await k(p, `op-${i < 2 ? (c + 1) % 4 : c}`); if (i === 0) await layout(p, `${t} quiz`); await k(p, 'prox'); } certo((await txt()).replace(/\s+/g, ' ').includes('18 de 20'), `${t} placar`); await k(p, 'zerar');
  await nav(p, 'consulta'); for (const a of await abas()) { await k(p, a); await layout(p, `${t} consulta ${a}`); }
  certo(!p.msgs.length, `${t} console: ${p.msgs.slice(0, 3)}`); certo(!p.rede.length, `${t} rede externa: ${p.rede}`); await p.close(); console.log(t, 'concluído');
}

async function percorrerTracker(b, w, h) {
  const t = `tracker ${w}x${h}`, D = TRACKER, p = await abrir(b, w, h, 'tracker/inicio'), txt = () => p.locator('#corpo').innerText();
  await layout(p, `${t} início`); certo(await p.locator('#titulo').innerText() === 'Tracker solar em 3D', `${t} título`);
  // peças
  await nav(p, 'pecas'); const ids = await p.locator('[data-k^="peca-"]').evaluateAll((l) => l.map((x) => x.dataset.k)); certo(ids.length === 25, `${t} 25 peças, veio ${ids.length}`);
  for (const id of ids) { await k(p, id); const e = await estado(p); certo(e.selecionado === id.slice(5), `${t} ${id} selecionou ${e.selecionado}`); await layout(p, `${t} ${id}`); await k(p, 'volta'); }
  for (const v of ['corte', 'raiox', 'externa']) { await p.locator(`[data-v=${v}]`).click(); certo((await estado(p)).vista === v, `${t} vista ${v}`); }
  await p.locator('[data-b=separar]').click(); certo((await estado(p)).explosao === 1, `${t} separar`); await p.locator('[data-b=separar]').click(); certo((await estado(p)).explosao === 0, `${t} montar`);
  // um dia de sol e laboratório
  await nav(p, 'funciona'); const np = await p.locator('[data-k^="passo-"]').count(); certo(np === D.PASSOS_FUNCIONAMENTO.length, `${t} passos ${np}`); for (let i = 0; i < np; i++) { await k(p, `passo-${i}`); await layout(p, `${t} passo ${i + 1}`); }
  await k(p, 'aba-lab'); const hora = (v) => p.locator('[data-k=hora]').fill(String(v)), ang = async () => (await estado(p)).angulo;
  await hora(12); certo(Math.abs(await ang()) < 0.5 && (await txt()).includes('100%'), `${t} meio-dia`); await hora(9); certo(Math.abs(await ang() + 45) < 0.5, `${t} 9h a 45° leste: ${await ang()}`); await hora(8); certo(Math.abs(await ang() + 55) < 0.5, `${t} limite de 55°`);
  await hora(6.5); certo(await ang() > -55 && (await txt()).includes('Recuo em ação'), `${t} recuo`); await k(p, 'recuo-nao'); certo((await txt()).includes('Uma fileira faz sombra'), `${t} sombra sem recuo`); await layout(p, `${t} laboratório`); await k(p, 'sit-vento'); certo(Math.abs(await ang()) < 0.5, `${t} vento`); await k(p, 'sit-radio'); certo((await txt()).includes('240 minutos'), `${t} sem rádio`); await k(p, 'sit-normal'); await k(p, 'recuo-sim');
  // botão Iniciar: o dia corre sozinho, com pausa e velocidades
  const hr = async () => (await estado(p)).hora, rot = () => p.locator('[data-k=sim-iniciar]').innerText(); certo((await rot()).trim() === 'Iniciar', `${t} botão Iniciar`); await k(p, 'vel-1'); await k(p, 'sim-iniciar'); await p.waitForTimeout(1500); const h1 = await hr(); certo(h1 > 6 && h1 < 11 && (await rot()).trim() === 'Pausar', `${t} simulação anda: ${h1}`);
  await k(p, 'sim-iniciar'); const h2 = await hr(); await p.waitForTimeout(500); certo(await hr() === h2 && (await rot()).trim() === 'Continuar', `${t} pausa`); await hora(11.75); certo((await txt()).includes('Meio-dia'), `${t} fase do meio-dia`); await layout(p, `${t} simulação`); for (const v of ['0.25', '0.5', '2', '4']) { await k(p, `vel-${v}`); certo(await p.locator(`[data-k="vel-${v}"]`).getAttribute('aria-pressed') === 'true', `${t} velocidade ${v}`); }
  await k(p, 'sim-iniciar'); await p.waitForFunction(() => /Iniciar de novo/.test(document.querySelector('[data-k=sim-iniciar]').innerText), null, { timeout: 90000 }); certo(await hr() === 18 && Math.abs(await ang()) < 0.5 && (await txt()).includes('O sol se pôs'), `${t} pôr do sol`); await k(p, 'sim-zerar'); certo(await hr() === 6, `${t} volta ao início`);
  await k(p, 'sim-iniciar'); await k(p, 'aba-passos'); await p.waitForTimeout(400); const h3 = await hr(); await p.waitForTimeout(500); certo(await hr() === h3, `${t} simulação para ao sair`); await k(p, 'aba-lab');
  // juntas e treino
  await nav(p, 'juntas'); const js = await p.locator('[data-k^="junta-"]').evaluateAll((l) => l.map((x) => x.dataset.k)); certo(js.length === D.JUNTAS.length, `${t} juntas ${js.length}`);
  for (const [i, id] of js.entries()) { await k(p, id); certo((await estado(p)).junta === id.slice(6), `${t} ${id} no 3D`); if (D.JUNTAS[i].torque) certo((await p.locator('.torque strong').first().innerText()) === D.JUNTAS[i].torque, `${t} ${id} torque`); await layout(p, `${t} ${id}`); await k(p, 'volta'); }
  await k(p, 'aba-regras'); await layout(p, `${t} regras`); await k(p, 'aba-treino'); const T = D.JUNTAS.filter((j) => /^\d+ Nm$/.test(j.torque || '')); for (const [i, j] of T.entries()) { await k(p, `v-${parseInt(j.torque, 10)}`); certo((await p.locator('.nota').first().innerText()).startsWith('Certo'), `${t} treino ${j.num}`); if (!i) await layout(p, `${t} treino`); if (i < T.length - 1) await k(p, 'prox'); }
  // TCU
  await nav(p, 'tcu'); await layout(p, `${t} teclado`); await k(p, 'tecla-west'); certo((await txt()).includes('Em automático as setas não movem'), `${t} automático ignora seta`); await k(p, 'tecla-mode'); const a0 = await ang(); await k(p, 'tecla-west'); await p.waitForTimeout(100); certo(await ang() > a0, `${t} WEST vai para oeste`); const az = await ang(); await k(p, 'tecla-zero'); certo(await ang() === az && (await txt()).includes('grava a posição atual'), `${t} ZERO sozinha não move`); await k(p, 'tecla-east'); certo(await ang() < az, `${t} EAST vai para leste`);
  await k(p, 'emerg'); const a1 = await ang(); await k(p, 'tecla-east'); certo(await ang() === a1 && (await estado(p)).emergencia, `${t} emergência trava`); await k(p, 'emerg'); await k(p, 'tecla-sleep'); await k(p, 'tecla-mode'); certo((await txt()).includes('repouso'), `${t} repouso`); await k(p, 'tecla-sleep'); await k(p, 'tecla-battery');
  await k(p, 'aba-nova'); for (const [i, c] of D.COMISSIONAMENTO.entries()) { if (c.acao) { const er = ['sleep', 'battery', 'zero'].find((x) => !c.acao.includes(x)); await k(p, `tecla-${er}`); certo((await txt()).includes('Ainda não'), `${t} passo ${i + 1} recusa`); for (const x of c.acao) await k(p, `tecla-${x}`); certo((await p.locator('.nota.seguro').count()) === 1, `${t} passo ${i + 1} aceita`); } await layout(p, `${t} TCU nova ${i + 1}`); if (i < D.COMISSIONAMENTO.length - 1) await k(p, 'prox'); }
  await k(p, 'aba-reset'); for (let i = 0; i < D.RESET.length; i++) { await k(p, `reset-${i}`); await layout(p, `${t} reset ${i + 1}`); }
  await k(p, 'aba-alarmes'); certo(await p.locator('[data-k^="alarme-"]').count() === 12, `${t} 12 alarmes`); for (const a of D.ALARMES) { await k(p, `alarme-${a.id}`); await layout(p, `${t} ${a.nome}`); await k(p, 'volta'); }
  await k(p, 'aba-casos'); for (const [i, c] of D.ALARMES_TREINO.entries()) { await k(p, `caso-${i}`); await k(p, `op-${i ? c.correta : (c.correta + 1) % 4}`); certo((await p.locator('.explica').innerText()).startsWith(i ? 'Certo' : 'Não foi essa'), `${t} exercício ${i + 1}`); await layout(p, `${t} exercício ${i + 1}`); await k(p, 'volta'); }
  // manutenção
  await nav(p, 'manutencao'); for (const q of D.PROCEDIMENTOS) {
    await k(p, `proc-${q.id}`); const n = await p.locator('[data-k^="tx-"]').count(), esp = q.blocos.reduce((s, y) => s + y.passos.length, 0); certo(n === esp, `${t} ${q.id} passos ${n} de ${esp}`);
    for (let i = 0; i < n; i += w === 768 ? 1 : 4) await k(p, `tx-${i}`); await layout(p, `${t} ${q.id}`); await k(p, 'aba-prep'); certo(/EPI/.test(await txt()), `${t} ${q.id} preparação`); await layout(p, `${t} ${q.id} preparação`); await k(p, 'volta'); }
  // quiz e consulta
  await nav(p, 'quiz'); for (let i = 0; i < 20; i++) { const c = D.QUIZ[i].correta; await k(p, `op-${i < 2 ? (c + 1) % 4 : c}`); if (i === 0) await layout(p, `${t} quiz`); await k(p, 'prox'); } certo((await txt()).replace(/\s+/g, ' ').includes('18 de 20'), `${t} placar`); await k(p, 'zerar');
  await nav(p, 'consulta'); for (const a of await p.locator('#abas button').evaluateAll((l) => l.map((q) => q.dataset.k))) { await k(p, a); await layout(p, `${t} consulta ${a}`); }
  certo(!p.msgs.length, `${t} console: ${p.msgs.slice(0, 3)}`); certo(!p.rede.length, `${t} rede externa: ${p.rede}`); await p.close(); console.log(t, 'concluído');
}

async function percorrerPcs(b, w, h) {
  const t = `pcs ${w}x${h}`, D = PCS, p = await abrir(b, w, h, 'pcs/inicio'), txt = () => p.locator('#corpo').innerText(), todos = w === 768;
  await layout(p, `${t} início`); certo(await p.locator('#titulo').innerText() === 'PCS em skid em 3D', `${t} título`);
  // peças
  await nav(p, 'pecas'); const ids = await p.locator('[data-k^="peca-"]').evaluateAll((l) => l.map((x) => x.dataset.k)); certo(ids.length === D.PECAS.length && ids.length === 44, `${t} 44 peças, veio ${ids.length}`);
  for (const id of ids) { await k(p, id); const e = await estado(p); certo(e.selecionado === id.slice(5), `${t} ${id} selecionou ${e.selecionado}`); await layout(p, `${t} ${id}`); await k(p, 'volta'); }
  for (const v of ['corte', 'raiox', 'externa']) { await p.locator(`[data-v=${v}]`).click(); certo((await estado(p)).vista === v, `${t} vista ${v}`); }
  await p.locator('[data-b=separar]').click(); certo((await estado(p)).explosao === 1, `${t} separar`); await p.locator('[data-b=separar]').click(); certo((await estado(p)).explosao === 0, `${t} montar`);
  // funcionamento, simulações e exercícios
  await nav(p, 'funciona'); const np = await p.locator('[data-k^="passo-"]').count(); certo(np === D.PASSOS_FUNCIONAMENTO.length, `${t} passos ${np}`); for (let i = 0; i < np; i++) { await k(p, `passo-${i}`); await layout(p, `${t} passo ${i + 1}`); }
  await k(p, 'aba-lab'); const mom = (v) => p.locator('[data-k=momento]').fill(String(v)), rot = async () => (await p.locator('[data-k=sim-iniciar]').innerText()).trim();
  certo(await rot() === 'Iniciar' && (await estado(p)).potencia === 0, `${t} dia parado`); await layout(p, `${t} dia`); await mom(12); let e = await estado(p); const o12 = e.medidas.oleo; certo(Math.abs(e.potencia - 0.94) < 0.001 && (await txt()).includes('6,6 MVA'), `${t} meio-dia ${e.potencia}`); await mom(16); e = await estado(p); certo(e.potencia < 0.7 && e.medidas.oleo > o12 - 6, `${t} óleo atrasado: ${o12} e ${e.medidas.oleo}`); await mom(20); certo((await estado(p)).potencia === 0, `${t} noite`);
  await k(p, 'sim-zerar'); await k(p, 'vel-4'); await k(p, 'sim-iniciar'); await p.waitForTimeout(700); certo(await rot() === 'Pausar', `${t} anda`); await k(p, 'sim-iniciar'); certo(await rot() === 'Continuar', `${t} pausa`); await k(p, 'sim-iniciar'); await p.waitForFunction(() => /Iniciar de novo/.test(document.querySelector('[data-k=sim-iniciar]').innerText), null, { timeout: 90000 }); certo((await estado(p)).potencia === 0, `${t} fim do dia`);
  await k(p, 'cen-defeito'); await layout(p, `${t} sem defeito`); for (const [d, n] of [['entrada', 39], ['barra', 20], ['trafo', 0], ['terra', 0]]) { await k(p, `def-${d}`); e = await estado(p); certo((await txt()).replace(/\s+/g, ' ').includes(`${n} de 40`), `${t} defeito ${d} texto`); certo(d === 'entrada' ? e.queimada === '1Q7' : d === 'barra' ? e.disj.Q2 === 'aberto' && e.disj.Q1 === 'fechado' : e.mt.mv2.disj === 'aberto' && e.leds.mv2.includes('trip'), `${t} defeito ${d} no 3D`); await layout(p, `${t} defeito ${d}`); }
  await k(p, 'cen-lados'); await k(p, 'd-Q1'); e = await estado(p); certo(e.disj.Q1 === 'aberto' && e.disj.Q2 === 'fechado' && (await txt()).includes('20 de 40'), `${t} um lado`); await k(p, 'd-Q2'); certo((await txt()).includes('ainda com tensão'), `${t} dois lados`); await layout(p, `${t} lados`);
  await k(p, 'aba-casos'); for (const [i, c] of D.SITUACOES.entries()) { await k(p, `caso-${i}`); await k(p, `op-${i ? c.correta : (c.correta + 1) % 4}`); certo((await p.locator('.explica').innerText()).startsWith(i ? 'Certo' : 'Não foi essa'), `${t} exercício ${i + 1}`); await layout(p, `${t} exercício ${i + 1}`); await k(p, 'volta'); }
  // QGBT
  await nav(p, 'qgbt'); for (const [a, l] of [['frente', D.FRENTE], ['dentro', D.INTERIOR]]) { await k(p, `aba-${a}`); await layout(p, `${t} ${a}`); for (const x of l) { await k(p, `it-${x.id}`); certo((await estado(p)).selecionado === x.peca, `${t} ${x.id} no 3D`); await layout(p, `${t} ${x.id}`); await k(p, 'volta'); } }
  await k(p, 'aba-entradas'); for (const g of [1, 2]) { await k(p, `lado-${g}`); certo(await p.locator('[data-k^="ent-"]').count() === 20, `${t} 20 entradas do lado ${g}`); await layout(p, `${t} entradas ${g}`); for (let i = 1; i <= 20; i += todos ? 1 : 6) { const x = `${g}Q${i}`; await k(p, `ent-${x}`); await k(p, 'queimar'); e = await estado(p); certo(e.entrada === x && e.queimada === x, `${t} ${x} no 3D`); await layout(p, `${t} ${x}`); await k(p, 'queimar'); certo(!(await estado(p)).queimada, `${t} ${x} trocado`); await k(p, 'volta'); } }
  await k(p, 'aba-tags'); await layout(p, `${t} TAGs`); for (let i = 0; i < D.TAGS.length; i += todos ? 1 : 5) { await k(p, `tag-${i}`); certo((await estado(p)).foco === D.TAGS[i][3], `${t} TAG ${D.TAGS[i][0]}`); }
  // média tensão
  await nav(p, 'media'); await layout(p, `${t} média`); for (const x of D.MEDIA) { await k(p, `it-${x.id}`); certo((await estado(p)).selecionado === x.peca, `${t} ${x.id} no 3D`); await layout(p, `${t} média ${x.id}`); await k(p, 'volta'); }
  await k(p, 'aba-manobra'); await layout(p, `${t} manobra`); const ac = async (a, r) => { await k(p, `acao-${a}`); const n = await p.locator('#corpo .nota').first().innerText(); certo(n.startsWith(r), `${t} manobra ${a}: ${n.slice(0, 40)}`); };
  await ac('aberta', 'Não pode'); await ac('disj', 'Feito'); await ac('terra', 'Não pode'); await ac('aberta', 'Feito'); await ac('terra', 'Não pode'); await ac('teste', 'Pare'); await ac('trava', 'Não pode'); await ac('q', 'Feito'); await ac('teste', 'Não pode'); await ac('trava', 'Feito'); await ac('terra', 'Não pode'); await ac('teste', 'Feito'); await ac('terra', 'Feito'); e = await estado(p); certo(e.mt.mv2.sec === 'terra' && e.mt.mv2.disj === 'aberto' && !e.tensao.mv2 && e.disj.Q1 === 'aberto' && (await txt()).includes('Missão cumprida'), `${t} aterrado no 3D`); await layout(p, `${t} aterrado`);
  await ac('q', 'Não pode'); await ac('linha', 'Não pode'); await ac('trava', 'Não pode'); await ac('aberta', 'Feito'); await ac('trava', 'Feito'); await ac('linha', 'Feito'); await ac('disj', 'Feito'); await ac('q', 'Feito'); e = await estado(p); certo(e.mt.mv2.sec === 'linha' && e.mt.mv2.disj === 'fechado' && e.tensao.mv2, `${t} normalizado`);
  await k(p, 'aba-gas'); certo((await txt()).includes('Gás suficiente'), `${t} gás verde`); await p.locator('[data-k=gas]').fill('20'); certo((await txt()).includes('NÃO OPERE') && Math.abs((await estado(p)).gas - 0.2) < 0.001, `${t} gás vermelho`); await layout(p, `${t} gás`);
  await k(p, 'aba-rele'); for (const r of D.RELES) { await k(p, `rele-${r.id}`); certo((await estado(p)).leds.mv2.includes(r.id), `${t} relé ${r.id}`); await layout(p, `${t} relé ${r.id}`); }
  // manutenção
  await nav(p, 'manutencao'); for (const q of D.PROCEDIMENTOS) {
    await k(p, `proc-${q.id}`); const n = await p.locator('[data-k^="tx-"]').count(), esp = q.blocos.reduce((s, y) => s + y.passos.length, 0); certo(n === esp, `${t} ${q.id} passos ${n} de ${esp}`);
    for (let i = 0; i < n; i += todos ? 2 : 9) await k(p, `tx-${i}`); await layout(p, `${t} ${q.id}`); await k(p, 'aba-prep'); certo(/EPI/.test(await txt()), `${t} ${q.id} preparação`); await layout(p, `${t} ${q.id} preparação`); await k(p, 'volta'); }
  // placa, quiz e consulta
  await nav(p, 'placa'); for (let i = 0; i < D.PLACA.length; i++) { await k(p, `placa-${i}`); } await layout(p, `${t} placa`);
  await nav(p, 'quiz'); for (let i = 0; i < 20; i++) { const c = D.QUIZ[i].correta; await k(p, `op-${i < 2 ? (c + 1) % 4 : c}`); if (i === 0) await layout(p, `${t} quiz`); await k(p, 'prox'); } certo((await txt()).replace(/\s+/g, ' ').includes('18 de 20'), `${t} placar`); await k(p, 'zerar');
  await nav(p, 'consulta'); for (const a of await p.locator('#abas button').evaluateAll((l) => l.map((q) => q.dataset.k))) { await k(p, a); await layout(p, `${t} consulta ${a}`); }
  certo(!p.msgs.length, `${t} console: ${p.msgs.slice(0, 3)}`); certo(!p.rede.length, `${t} rede externa: ${p.rede}`); await p.close(); console.log(t, 'concluído');
}

async function percorrerVcc(b, w, h) {
  const t = `vcc ${w}x${h}`, D = VCC, p = await abrir(b, w, h, 'vcc/inicio'), txt = () => p.locator('#corpo').innerText(), visor = async () => (await p.locator('.visor strong').innerText()).trim();
  await layout(p, `${t} início`); certo(await p.locator('#titulo').innerText() === 'Serviço auxiliar CC em 3D', `${t} título`);
  // peças
  await nav(p, 'pecas'); const ids = await p.locator('[data-k^="peca-"]').evaluateAll((l) => l.map((x) => x.dataset.k)); certo(ids.length === D.PECAS.length && ids.length === 31, `${t} 31 peças, veio ${ids.length}`);
  for (const id of ids) { await k(p, id); const e = await estado(p); certo(e.selecionado === id.slice(5), `${t} ${id} selecionou ${e.selecionado}`); await layout(p, `${t} ${id}`); await k(p, 'volta'); }
  for (const v of ['corte', 'raiox', 'externa']) { await p.locator(`[data-v=${v}]`).click(); certo((await estado(p)).vista === v, `${t} vista ${v}`); }
  await p.locator('[data-b=separar]').click(); certo((await estado(p)).explosao === 1, `${t} separar`); await p.locator('[data-b=separar]').click(); certo((await estado(p)).explosao === 0, `${t} montar`);
  // funcionamento e simulações
  await nav(p, 'funciona'); const np = await p.locator('[data-k^="passo-"]').count(); certo(np === D.PASSOS_FUNCIONAMENTO.length, `${t} passos ${np}`); for (let i = 0; i < np; i++) { await k(p, `passo-${i}`); await layout(p, `${t} passo ${i + 1}`); }
  await k(p, 'aba-lab'); const mom = (v) => p.locator('[data-k=momento]').fill(String(v)), rot = async () => (await p.locator('[data-k=sim-iniciar]').innerText()).trim();
  certo(await rot() === 'Iniciar' && (await estado(p)).ca, `${t} simulação parada`); await layout(p, `${t} falta de energia`); await mom(20); let e = await estado(p); certo(!e.ca && e.sentido === 'descarga' && e.tensao < 126, `${t} banco assume: ${e.tensao}`); certo((await txt()).includes('O banco assumiu'), `${t} texto da falta`); await mom(45); e = await estado(p); certo(e.ca && e.sentido === 'carga', `${t} recarga`);
  await k(p, 'sim-zerar'); await k(p, 'vel-4'); await k(p, 'sim-iniciar'); await p.waitForTimeout(700); certo(await rot() === 'Pausar', `${t} anda`); await k(p, 'sim-iniciar'); certo(await rot() === 'Continuar', `${t} pausa`); await k(p, 'sim-iniciar'); await p.waitForFunction(() => /Iniciar de novo/.test(document.querySelector('[data-k=sim-iniciar]').innerText), null, { timeout: 90000 }); e = await estado(p); certo(e.ca && e.tensao === 136 && e.sentido === 'flutua', `${t} fim da simulação`);
  await k(p, 'cen-fuga'); await layout(p, `${t} fuga`); for (const [q, lado, outro] of [['pos', 'pos', 'neg'], ['neg', 'neg', 'pos']]) { await k(p, `polo-${q}`); await p.locator('[data-k=grau]').fill('100'); e = await estado(p); certo(e.ponto === q && e.lampadas[lado] < 0.05 && e.lampadas[outro] > 0.8, `${t} fuga ${q}`); await k(p, 'segunda'); certo((await txt()).includes('curto'), `${t} segunda fuga ${q}`); await layout(p, `${t} fuga ${q}`); }
  await p.locator('[data-k=grau]').fill('0'); e = await estado(p); certo(!e.ponto && e.lampadas.pos === e.lampadas.neg && (await txt()).includes('68,0 V'), `${t} sem fuga`);
  await k(p, 'cen-elemento'); certo((await txt()).includes('O total está certo') && (await estado(p)).elemento === 27, `${t} elemento ruim`); await p.locator('[data-k=fraco]').fill('2.26'); certo((await txt()).includes('Elemento dentro da faixa'), `${t} elemento bom`); await layout(p, `${t} elemento`);
  await k(p, 'cen-circuito'); await k(p, 'd-A5'); e = await estado(p); certo(e.disj.A5 === false && (await txt()).includes('Só a alimentação 2'), `${t} um aberto`); await k(p, 'd-A6'); certo((await txt()).includes('sem CC'), `${t} dois abertos`); await layout(p, `${t} circuito`);
  // baterias
  await nav(p, 'baterias'); certo(await visor() === '135,2' && (await txt()).includes('Dentro da faixa') && (await estado(p)).visor === '135,2', `${t} total`); await layout(p, `${t} medir`); await k(p, 'trocar'); certo(await visor() === '−135,2' && (await estado(p)).pontas.v === 'total-', `${t} pontas trocadas`); await k(p, 'trocar');
  await k(p, 'med-elemento'); certo(await visor() === '2,259' && (await estado(p)).pontas.v === 'e13+', `${t} elemento 013`); await k(p, 'el-mais'); certo((await estado(p)).elemento === 14, `${t} próximo elemento`); await p.locator('[data-k=el]').fill('60'); certo((await estado(p)).pontas.v === 'e60+' && (await txt()).includes('Dentro da faixa'), `${t} elemento 060`); await layout(p, `${t} elemento`);
  await k(p, 'med-pos'); certo(await visor() === '60,9' && (await estado(p)).pontas.p === 'terra', `${t} positivo e terra`); await k(p, 'med-neg'); certo(await visor() === '74,1' && (await txt()).includes('Não tem limite no documento'), `${t} terra e negativo`); await layout(p, `${t} terra`);
  await k(p, 'aba-treino'); const certas = ['dentro', 'abaixo', 'trocada', 'dentro', 'acima', 'dentro', 'abaixo', 'abaixo']; for (const [i, c] of certas.entries()) { await k(p, `resp-${i ? c : 'acima'}`); certo((await p.locator('.nota').first().innerText()).startsWith(i ? 'Certo' : 'Ainda não'), `${t} treino ${i + 1}`); await layout(p, `${t} treino ${i + 1}`); if (i < 7) await k(p, 'prox'); } certo((await txt()).includes('7 acertos'), `${t} acertos`);
  await k(p, 'aba-banco'); for (const [n, a] of [[1, 'na vertical'], [6, 'na horizontal, embaixo'], [12, 'na horizontal, em cima'], [60, 'É o último']]) { await p.locator('[data-k=pos]').fill(String(n)); certo((await txt()).includes(a) && (await estado(p)).elemento === n, `${t} posição ${n}`); } await layout(p, `${t} numeração`); await k(p, 'medir-este'); certo((await estado(p)).pontas.v === 'e60+', `${t} medir o 060`);
  for (const [area, lista] of [['baterias', D.ANOTAR], ['painel', D.SITUACOES]]) { await nav(p, area); await k(p, 'aba-casos'); for (const [i, c] of lista.entries()) { await k(p, `caso-${i}`); await k(p, `op-${i ? c.correta : (c.correta + 1) % 4}`); certo((await p.locator('.explica').innerText()).startsWith(i ? 'Certo' : 'Não foi essa'), `${t} ${area} exercício ${i + 1}`); await layout(p, `${t} ${area} exercício ${i + 1}`); await k(p, 'volta'); } }
  // painel
  for (const [a, l] of [['frente', D.FRENTE], ['dentro', D.INTERIOR]]) { await k(p, `aba-${a}`); await layout(p, `${t} ${a}`); for (const x of l) { await k(p, `it-${x.id}`); certo((await estado(p)).selecionado === x.peca, `${t} ${x.id} no 3D`); await layout(p, `${t} ${x.id}`); await k(p, 'volta'); } }
  await k(p, 'aba-disj'); certo(await p.locator('[data-k^="disj-"]').count() === 40, `${t} 40 disjuntores`); for (const d of D.DISJUNTORES.filter((x, i) => w === 768 || i % 7 === 0)) { await k(p, `disj-${d.tag}`); await k(p, 'manobra'); certo((await estado(p)).disj[d.tag] === !d.ligado, `${t} manobra ${d.tag}`); await layout(p, `${t} ${d.tag}`); await k(p, 'manobra'); await k(p, 'volta'); } await k(p, 'f-reserva'); certo(await p.locator('[data-k^="disj-"]').count() === D.DISJUNTORES.filter((d) => d.reserva).length, `${t} reservas`);
  // manutenção
  await nav(p, 'manutencao'); for (const q of D.PROCEDIMENTOS) {
    await k(p, `proc-${q.id}`); const n = await p.locator('[data-k^="tx-"]').count(), esp = q.blocos.reduce((s, y) => s + y.passos.length, 0); certo(n === esp, `${t} ${q.id} passos ${n} de ${esp}`);
    for (let i = 0; i < n; i += w === 768 ? 1 : 4) await k(p, `tx-${i}`); await layout(p, `${t} ${q.id}`); await k(p, 'aba-prep'); certo(/EPI/.test(await txt()), `${t} ${q.id} preparação`); await layout(p, `${t} ${q.id} preparação`); await k(p, 'volta'); }
  const aT = await p.locator('#abas button').evaluateAll((l) => l.map((q) => [q.dataset.k, q.innerText]).find(([, n]) => n === 'Torques')[0]); await k(p, aT); for (const x of D.TORQUE_POLOS) { await k(p, `polo-${x.id}`); certo((await estado(p)).torque === x.id, `${t} polo ${x.id} no 3D`); await k(p, `aperto-${x.id}`); certo((await p.locator('.nota').first().innerText()).startsWith('Certo'), `${t} torque ${x.id}`); await layout(p, `${t} torque ${x.id}`); }
  // placa, quiz e consulta
  await nav(p, 'placa'); for (let i = 0; i < D.PLACA.length; i++) { await k(p, `placa-${i}`); } await layout(p, `${t} placa`);
  await nav(p, 'quiz'); for (let i = 0; i < 20; i++) { const c = D.QUIZ[i].correta; await k(p, `op-${i < 2 ? (c + 1) % 4 : c}`); if (i === 0) await layout(p, `${t} quiz`); await k(p, 'prox'); } certo((await txt()).replace(/\s+/g, ' ').includes('18 de 20'), `${t} placar`); await k(p, 'zerar');
  await nav(p, 'consulta'); for (const a of await p.locator('#abas button').evaluateAll((l) => l.map((q) => q.dataset.k))) { await k(p, a); await layout(p, `${t} consulta ${a}`); }
  certo(!p.msgs.length, `${t} console: ${p.msgs.slice(0, 3)}`); certo(!p.rede.length, `${t} rede externa: ${p.rede}`); await p.close(); console.log(t, 'concluído');
}

let GABARITO, DADOS, TRACKER, VCC, PCS;
(async () => {
  const fs = require('fs'), path = require('path'); const { QUIZ } = await import(`data:text/javascript,${encodeURIComponent(fs.readFileSync(path.join(__dirname, '../js/dados/quiz.js'), 'utf8'))}`); GABARITO = QUIZ.map((q) => q.correta);
  const url = (arq) => `data:text/javascript,${encodeURIComponent(fs.readFileSync(arq, 'utf8').replace(/from '(\.[^']+)'/g, (_, r) => `from '${url(path.join(path.dirname(arq), r)).replace(/'/g, '%27')}'`))}`;
  const dados = async (pasta, l) => { const o = {}; for (const f of l) Object.assign(o, await import(url(path.join(__dirname, `../js/dados/${pasta}/${f}.js`)))); return o; };
  DADOS = await dados('trafo', ['quiz', 'protecoes', 'procedimentos']); TRACKER = await dados('tracker', ['quiz', 'conceitos', 'procedimentos', 'juntas', 'tcu']); VCC = await dados('vcc', ['pecas', 'quiz', 'conceitos', 'procedimentos', 'placa', 'painel', 'exercicios']); PCS = await dados('pcs', ['pecas', 'quiz', 'conceitos', 'procedimentos', 'placa', 'painel', 'exercicios']);
  const b = await chromium.launch({ args: ARGS });
  for (const [n, [w, h]] of TELAS.entries()) if (!PARTE || PARTE === String(n)) await percorrer(b, w, h);
  for (const [n, [w, h]] of TELAS.entries()) if (!PARTE || PARTE === `trafo${n}`) await percorrerTrafo(b, w, h);
  for (const [n, [w, h]] of TELAS.entries()) if (!PARTE || PARTE === `tracker${n}`) await percorrerTracker(b, w, h);
  for (const [n, [w, h]] of TELAS.entries()) if (!PARTE || PARTE === `vcc${n}`) await percorrerVcc(b, w, h);
  for (const [n, [w, h]] of TELAS.entries()) if (!PARTE || PARTE === `pcs${n}`) await percorrerPcs(b, w, h);
  if (!PARTE || PARTE === 'equip') for (const [w, h] of [...TELAS, [844, 390]]) { // tela de início: escolha do equipamento, ida e volta
    const t = `equipamentos ${w}x${h}`, p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), msgs = []; p.setDefaultTimeout(60000);
    p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver Message/.test(m.text())) msgs.push(m.text()); }); p.on('pageerror', (e) => msgs.push(String(e)));
    await p.goto(URL0); await p.locator('[data-eq=tp-138]').waitFor(); certo(!(await p.locator('canvas').count()) && !(await p.locator('#modelo').isVisible()), `${t}: abre sem o 3D`);
    certo(await p.locator('.eq-cartao img').evaluateAll(async (l) => { for (const i of l) await i.decode(); return l.length === 5 && l.every((i) => i.naturalWidth > 0); }), `${t}: imagem`);
    certo(await p.evaluate(() => { const e = document.getElementById('equipamentos'); return e.scrollWidth <= e.clientWidth && document.documentElement.scrollWidth <= innerWidth; }), `${t}: rolagem horizontal`);
    await p.locator('[data-eq=tp-138]').click(); await p.waitForFunction(() => document.body.matches('.pronto'), null, { timeout: 120000 }); certo(await p.locator('#titulo').innerText() === 'TP 138 kV em 3D' && !(await p.locator('#equipamentos').isVisible()), `${t}: abre o TP`);
    await k(p, 'volta'); await p.locator('[data-eq=tp-138]').waitFor(); certo(!(await p.locator('#nav').isVisible()), `${t}: volta pelo painel`);
    await p.goBack(); await p.locator('#painel').waitFor(); await p.locator('#nav-pecas').click(); await p.waitForFunction(() => document.body.dataset.area === 'pecas'); await p.locator('#todos').click(); await p.locator('[data-eq=tp-138]').waitFor(); certo(true, `${t}: volta pelo topo`);
    await p.goBack(); await p.waitForFunction(() => document.body.dataset.area === 'pecas'); await k(p, 'peca-isolador'); certo((await estado(p)).selecionado === 'isolador', `${t}: 3D segue funcionando depois da volta`); await layout(p, t);
    // troca de equipamento: cada um com seu modelo e sua memória
    await p.locator('#todos').click(); await p.locator('[data-eq=trafo-110]').click(); await p.waitForFunction(() => document.body.matches('.pronto') && document.getElementById('titulo')?.innerText.startsWith('Transformador'), null, { timeout: 120000 });
    certo(await p.locator('canvas').count() === 1 && await p.locator('#painel').count() === 1, `${t}: um modelo por vez`); await p.locator('#nav-pecas').click(); await k(p, 'peca-radiadores'); certo((await estado(p)).selecionado === 'radiadores' && p.url().includes('#trafo/pecas'), `${t}: peça do transformador`); await layout(p, `${t} transformador`);
    await p.locator('#todos').click(); await p.locator('[data-eq=tracker]').click(); await p.waitForFunction(() => document.body.matches('.pronto') && document.getElementById('titulo')?.innerText.startsWith('Tracker'), null, { timeout: 120000 }); await p.locator('#nav-pecas').click(); await k(p, 'peca-modulos'); certo((await estado(p)).selecionado === 'modulos' && await p.locator('canvas').count() === 1, `${t}: peça do tracker`); await layout(p, `${t} tracker`);
    await p.locator('#todos').click(); await p.locator('[data-eq=vcc]').click(); await p.waitForFunction(() => document.body.matches('.pronto') && document.getElementById('titulo')?.innerText.startsWith('Serviço'), null, { timeout: 120000 }); await p.locator('#nav-pecas').click(); await k(p, 'peca-estante'); certo((await estado(p)).selecionado === 'estante' && await p.locator('canvas').count() === 1, `${t}: peça do serviço auxiliar`); await layout(p, `${t} serviço auxiliar`);
    await p.locator('#todos').click(); await p.locator('[data-eq=pcs]').click(); await p.waitForFunction(() => document.body.matches('.pronto') && document.getElementById('titulo')?.innerText.startsWith('PCS'), null, { timeout: 120000 }); await p.locator('#nav-pecas').click(); await k(p, 'peca-trafo'); certo((await estado(p)).selecionado === 'trafo' && await p.locator('canvas').count() === 1, `${t}: peça da PCS`); await layout(p, `${t} PCS`);
    await p.locator('#todos').click(); await p.locator('[data-eq=tp-138]').click(); await p.waitForFunction(() => document.getElementById('titulo')?.innerText.startsWith('TP')); await p.locator('#nav-pecas').click(); certo((await estado(p)).selecionado !== 'radiadores', `${t}: volta ao TP`);
    certo(!msgs.length, `${t} console: ${msgs}`); await p.close(); console.log(t, 'concluído'); }
  if (!PARTE || PARTE === 'extra') {
  { // teclado, histórico, clique no próprio modelo
    const p = await abrir(b, 1440, 900); await p.keyboard.press('Tab'); certo(await p.evaluate(() => document.activeElement.id === 'pular'), 'pular é o primeiro foco');
    await p.locator('#nav-pecas').focus(); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.body.dataset.area === 'pecas'); await p.goBack(); await p.waitForFunction(() => document.body.dataset.area === 'inicio'); certo(true, 'voltar');
    await p.locator('#cena').focus(); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('+'); await p.waitForTimeout(800);
    await p.locator('#nav-pecas').click(); await p.waitForTimeout(2500); await p.locator('.cena-rotulo[aria-label^="5 "]').click(); certo((await estado(p)).selecionado === 'isolador', 'rótulo no 3D abre a peça'); await k(p, 'volta');
    await p.waitForTimeout(2500); await p.mouse.click(505, 360); certo((await estado(p)).selecionado === 'isolador', `clique no modelo abriu ${(await estado(p)).selecionado}`);
    if (!ARQ) { // cada fase com condutor próprio e cada TP só na sua fase
      const d = await p.evaluate(async () => { const T = await import('three'), { criarPatio } = await import(new URL('js/cena/ambiente.js', location.href)), { criarSubestacao } = await import(new URL('js/cena/subestacao.js', location.href));
        const s = criarSubestacao(criarPatio(new T.WebGLRenderer())), F = { A: [], B: [], C: [] }, S2 = { A: [], B: [], C: [] }; for (const it of s.fluxo.itens) if (it.extra.fase) (it.camada === 'SEC' ? S2 : F)[it.extra.fase].push(...it.curva.getSpacedPoints(80));
        const min = (a, c) => Math.min(...a.map((x) => Math.min(...c.map((y) => x.distanceTo(y))))); return { AB: min(F.A, F.B), BC: min(F.B, F.C), AC: min(F.A, F.C), n: F.A.length, own: ['A', 'B', 'C'].map((f, i) => Math.abs(S2[f][0].z - [-3, 0, 3][i])), ptp: ['A', 'B', 'C'].map((f, i) => Math.min(...F[f].map((q) => Math.hypot(q.z - [-3, 0, 3][i])))) }; });
      console.log('distância mínima entre condutores (m)', JSON.stringify(d)); certo(d.AB > 0.8 && d.BC > 0.8 && d.AC > 0.8, 'fases separadas'); certo(d.own.every((q) => q < 0.05) && d.ptp.every((q) => q < 0.05), 'cada TP na sua fase'); }
    certo(!p.msgs.length, `teclado, console: ${p.msgs}`); await p.close(); }
  for (const [base, areas, passo] of [['', ['pecas', 'funciona', 'subestacao', 'manutencao', 'placa', 'quiz', 'consulta'], 6], ['trafo/', ['pecas', 'funciona', 'protecoes', 'manutencao', 'placa', 'quiz', 'consulta'], 3], ['tracker/', ['pecas', 'funciona', 'juntas', 'tcu', 'manutencao', 'quiz', 'consulta'], 3], ['vcc/', ['pecas', 'funciona', 'baterias', 'painel', 'manutencao', 'placa', 'quiz', 'consulta'], 3], ['pcs/', ['pecas', 'funciona', 'qgbt', 'media', 'manutencao', 'placa', 'quiz', 'consulta'], 3]]) { // sem WebGL: aviso e texto utilizável
    const p = await abrir(b, 390, 844, `${base}inicio`, () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    certo(await p.locator('.aviso3d').isVisible(), 'aviso sem WebGL'); for (const a of areas) { await nav(p, a); certo((await p.locator('#corpo').innerText()).length > 80, `sem WebGL ${base}${a}`); } await nav(p, 'manutencao'); await k(p, 'proc-P3'); await k(p, `tx-${passo}`); certo(!p.msgs.length, `sem WebGL ${base} console: ${p.msgs}`); await p.close(); }
  }
  await b.close(); console.log(`${ok} verificações certas, ${falhas.length} falhas`); process.exit(falhas.length ? 1 : 0);
})();
