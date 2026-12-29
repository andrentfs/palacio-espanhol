const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('../../assets/core/oficina.js');
const E = require('../../assets/core/estado.js');
const P = require('../../assets/core/pratica.js');
const V = require('../../assets/core/viagem.js');
const F = require('../../assets/core/fluencia.js');

test('acervo completo, com escolhas e identificadores distintos',()=>{
  for(const tipo of P.tipos){
    const itens=P.catalogo(tipo);
    assert.equal(new Set(itens.map(x=>x.id)).size,tipo==='dele'?25:50);
    for(const n of itens){
      for(const q of tipo==='dele'?[n.leer,n.oir]:[n.leitura,n.escucha]){
        assert.ok(q.opcoes[q.certa],n.id);
        assert.equal(new Set(q.opcoes).size,q.opcoes.length);
      }
    }
  }
  assert.equal(new Set(V.historias.map(x=>x.id)).size,30);
  for(const h of V.historias) assert.equal(new Set(h.caminhos.map(x=>x.cena)).size,2);
  assert.equal(new Set(F.pessoas.map(x=>x.id)).size,20);
  const dias=Array.from({length:365},(_,i)=>new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
  assert.equal(new Set(dias.map(F.tema)).size,365);
});

test('reforço preserva a data em treino antecipado e volta para hoje no erro',()=>{
  const e=E.vazio(),o=e.oficina=O.vazio(),agora=new Date('2026-12-30T12:00Z');
  const a=O.agendar(o,1,true,agora);
  assert.equal(a.vence,'2026-12-31T12:00:00.000Z');
  assert.deepEqual(O.agendar(o,1,true,agora),a);
  assert.equal(O.agendar(o,1,true,new Date(a.vence)).caixa,2);
  assert.equal(O.agendar(o,1,false,agora).vence,agora.toISOString());
  assert.deepEqual(E.validarCompleto(e),[]);
  assert.equal(O.resumo(e)['Reforços'],1);
  o.intervalo=-1;
  assert.ok(E.validarCompleto(e).length);
});
