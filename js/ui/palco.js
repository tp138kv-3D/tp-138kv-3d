// Ponte entre a interface e a cena 3D, comum a todos os equipamentos. mostrar() descreve o quadro inteiro; ajustar() muda uma coisa só.
// M = modelo do equipamento: { criarCena, padrao, set, aplicar, caixa, selo }
export function criarPalco(el, { aoClicar, aoPronto, aoMudar }, M) {
  let c = null, erro = null;
  const E = { ...M.padrao };
  try {
    const t = document.createElement('canvas'), gl = t.getContext('webgl2'); if (!gl) throw new Error('sem WebGL 2');
    const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    c = M.criarCena(el, { aoClicar, aoPronto });
  } catch (e) { erro = e; c = null; }
  return {
    erro, get cena() { return c; }, get quadro() { return { ...E }; },
    mostrar(q = {}) { Object.assign(E, M.padrao, q); if (c) c.irPara(E.modo, { entao: () => M.aplicar(c, E) }); aoMudar(E); },
    ajustar(q) { Object.assign(E, q); if (c) for (const k of Object.keys(q)) c[M.set[k]](q[k]); aoMudar(E); },
    centralizar() { E.foco = null; if (c) c.reiniciarCamera(); },
    margens(m) { if (c) c.definirMargens(m); },
  };
}
