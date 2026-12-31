// Gera dist/tp-138kv-offline.html: um arquivo só, que abre com dois cliques, sem servidor e sem internet.
// Uso: ESBUILD=/pasta/node_modules/esbuild node testes/gerar-offline.mjs   (o esbuild fica fora do projeto)
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), ler = (f) => fs.readFileSync(path.join(raiz, f), 'utf8');
const { build } = createRequire(import.meta.url)(process.env.ESBUILD || 'esbuild');

// o import map do index.html vale também aqui
const locais = { name: 'locais', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(raiz, 'vendor/three/three.module.min.js') }));
  b.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: path.join(raiz, 'vendor/addons', a.path.slice(13)) }));
} };
const r = await build({ entryPoints: [path.join(raiz, 'js/app.js')], bundle: true, format: 'iife', minify: true, target: 'es2020', charset: 'utf8', legalComments: 'inline', write: false, plugins: [locais] });
// as imagens vão embutidas no próprio arquivo
const js = r.outputFiles[0].text.replace(/img\/[\w-]+\.jpg/g, (f) => `data:image/jpeg;base64,${fs.readFileSync(path.join(raiz, f), 'base64')}`).replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const css = `${ler('css/tokens.css')}\n${ler('css/app.css')}`.replace(/<\/(style)/gi, '<\\/$1');

let html = ler('index.html');
const troca = (de, para) => { if (!de.test(html)) throw new Error(`não achei ${de}`); html = html.replace(de, () => para); };
troca(/<link rel="stylesheet" href="css\/tokens\.css">\s*/, '');
troca(/<link rel="stylesheet" href="css\/app\.css">/, `<style>\n${css}\n</style>`);
troca(/<script type="importmap">.*?<\/script>\s*/s, '');
troca(/<script type="module" src="js\/app\.js"><\/script>/, `<script>\n${js}\n</script>`); // clássico: módulo não abre por file://
if (/(?:src|href)="(?!data:|#)[^"]+"/.test(html.split('<script>')[0])) throw new Error('sobrou arquivo externo');

fs.mkdirSync(path.join(raiz, 'dist'), { recursive: true });
fs.writeFileSync(path.join(raiz, 'dist/tp-138kv-offline.html'), html);
console.log(`dist/tp-138kv-offline.html, ${(html.length / 1048576).toFixed(2)} MB`);
