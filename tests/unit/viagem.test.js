const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../../assets/core/viagem.js');
const fala = require('../../assets/core/fala.js');
const estado = require('../../assets/core/estado.js');

test('cinco níveis, escolhas distintas e respostas de referência aceitas', () => {
  assert.deepEqual(V.capitulos.map(c => c.nivel), ['A1','A2','B1','B2','C1']);
  assert.equal(new Set(V.capitulos.map(c => c.id)).size, 5);
  for (const c of V.capitulos) {
    assert.equal(new Set(c.caminhos.map(x => x.cena)).size, 2);
    for (const x of c.caminhos) assert.ok(x.opcoes[x.correta]);
    for (const g of c.chaves) assert.ok(g.some(k => fala.temChave(k,c.modelos[0])), c.id);
  }
});

test('revisão espaçada e recuperação de uma cópia com viagem', () => {
  const v = V.vazio(), hoje = new Date(2026,5,1,12), amanha = new Date(2026,5,2,12);
  V.rever(v,'chave',true,hoje);
  assert.equal(V.pendentes(v,hoje).length,0);
  assert.equal(V.pendentes(v,amanha)[0].id,'chave');
  V.rever(v,'chave',false,amanha);
  assert.equal(V.pendentes(v,amanha).length,1);
  const e = { ...estado.vazio(), viagem:v };
  assert.deepEqual(estado.validarCompleto(e),[]);
  assert.deepEqual(estado.sanear(e).estado.viagem,v);
  assert.equal(V.valido({ ...v, modo:9 }),false);
  assert.equal(V.valido({ ...v, finais:{ chave:4 } }),false);
  assert.equal(V.valido({ ...v, cartoes:{ chave:{} } }),false);
});

test('50 missões com IDs permanentes, modelos aceitos e dez carimbos parciais por cidade', () => {
  assert.equal(new Set(V.missoes.map(m => m.id)).size,50);
  for (const c of V.capitulos) assert.equal(V.missoes.filter(m => m.cidade === c.id).length,10);
  const v = V.vazio();
  for (const m of V.missoes) {
    assert.match(m.id,/^[a-z]+$/);
    for (const g of m.chaves) assert.ok(g.some(k => fala.temChave(k,m.modelos[0])),m.id + ' ' + g);
    V.rever(v,m.id,true,new Date(2026,1,1,12));
  }
  assert.equal(V.pendentes(v,new Date(2026,1,3)).length,50);
  assert.ok(V.valido(v));
});
