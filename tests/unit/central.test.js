const test=require('node:test');
const assert=require('node:assert/strict');
const C=require('../../assets/core/central.js');
const E=require('../../assets/core/estado.js');

test('roteiros cabem no tempo e sobrevivem ao backup',()=>{
  const e=E.vazio(), c=e.central=C.vazio();
  for(const min of [15,30,40]){
    c.plano=C.plano(min,'podcast-a1','biblioteca-a1',true);
    assert.equal(c.plano.etapas.reduce((n,t)=>n+t.min,0),min);
    assert.deepEqual(E.validarCompleto(e),[]);
    assert.deepEqual(E.sanear(e).estado.central,c);
  }
  c.plano.i=99;
  assert.ok(E.validarCompleto(e).length);
});

test('recuperação exige dias distintos e um erro reinicia a sequência',()=>{
  const c=C.vazio();
  function responder(dia,ok){
    c.treinos.push({ref:'a001-x1',ok,dia,sinais:[]});
    return C.rodada(c,'a001-x1');
  }
  assert.equal(responder('2026-12-01',true),1);
  assert.equal(responder('2026-12-01',true),1);
  assert.equal(responder('2026-12-02',true),2);
  assert.equal(responder('2026-12-03',true),3);
  assert.equal(responder('2026-12-04',false),0);
  assert.ok(C.valido(c));
});

test('desafios mensais variam e a busca ignora acentos',()=>{
  const itens=Array.from({length:12},(_,i)=>C.desafio(new Date(Date.UTC(2027,i,1)).toISOString()).map(x=>x[0]));
  assert.equal(new Set(itens.flat()).size,48);
  assert.equal(C.norm(' ESTACIÓN '),'estacion');
});
