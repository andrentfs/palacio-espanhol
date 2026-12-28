// ADR 0043: cada arquivo do site leva a versão no endereço, e o index.html está em dia.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const RAIZ = path.join(__dirname, '../..'), V = require('../../assets/core/versao.js');

test('Open Graph e Twitter apontam para a mesma capa JPEG publicada com o site', () => {
  const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
  const meta = Object.fromEntries([...html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)"/g)]
    .map(([, chave, valor]) => [chave, valor]));
  const base = 'https://andrentfs.github.io/palacio-espanhol/';
  assert.strictEqual(meta['og:url'], base);
  assert.ok(meta['og:image'].startsWith(base + 'assets/'));
  assert.strictEqual(meta['twitter:image'], meta['og:image']);
  const capa = fs.readFileSync(path.join(RAIZ, meta['og:image'].slice(base.length)));
  assert.strictEqual(capa.subarray(0, 3).toString('hex'), 'ffd8ff');
});

test('index.html em dia: se falhar, rode node scripts/versionar.js', () => { execFileSync('node', [path.join(RAIZ, 'scripts/versionar.js'), '--verifica'], { stdio: 'pipe' }); });
test('todo script e estilo do site tem versão', () => {
  const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8'), refs = [...html.matchAll(/(?:<script src|rel="stylesheet" href)="([^"]+)"/g)].map(m => m[1]);
  assert.ok(refs.length > 35);
  for (const r of refs) assert.match(r, /^assets\/\S+\.(js|css)\?v=[0-9a-f]{10}$/);
});
test('nenhum arquivo de data/ é pedido sem versão', () => {
  for (const f of ['app.js', 'falar.js', 'sombra.js']) assert.doesNotMatch(fs.readFileSync(path.join(RAIZ, 'assets', f), 'utf8'), /fetch\(['"`]data\//, f);
  assert.strictEqual(V.comVersao('data/curso.json', 'abc'), 'data/curso.json?v=abc'); assert.strictEqual(V.dado('data/curso.json'), 'data/curso.json');
});
