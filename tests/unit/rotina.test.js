const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../../assets/core/rotina.js'),E=require('../../assets/core/estado.js');
test('500 combinações únicas e 100 por nível',()=>{
  assert.equal(new Set(R.blocos.map(x=>x.es)).size,500);
  for(const n of R.niveis)assert.equal(R.blocos.filter(x=>x.nivel===n).length,100);
  for(const [i,b] of R.blocos.entries()){
    assert.equal(b.id,i+1);
    assert.ok(!b.pt.includes('undefined'));
    assert.equal(R.blocos.filter(x=>x.inicio===b.inicio).length,5);
  }
});
test('plano semanal permite somente destinos e datas válidos',()=>{
  const dados={schema:'palacio/semana-1',inicio:'2026-12-31',dias:Array(7).fill({atividade:'blocos',meta:'Praticar',minutos:15,feito:true})};
  const e=E.vazio(),r=e.rotina=R.vazio();
  r.plano=R.importar(JSON.stringify(dados));
  assert.equal(r.plano.dias[0].feito,false);
  assert.equal(R.data(r.plano.inicio,6),'2027-01-06');
  assert.deepEqual(E.validarCompleto(e),[]);
  for(const x of [{inicio:'2026-02-30'},{dias:[]},{dias:Array(7).fill({...dados.dias[0],atividade:'javascript:erro'})}])
    assert.throws(()=>R.importar(JSON.stringify({...dados,...x})));
});
test('cartões e histórico de som sobrevivem ao backup',()=>{
  const e=E.vazio(),r=e.rotina=R.vazio();
  r.sons.push({dia:'2026-12-30',id:'rr',nota:'bem'});
  r.cartoes[500]={caixa:2,vence:'2027-01-01T12:00:00Z'};
  assert.deepEqual(E.sanear(e).estado.rotina,r);
  r.cartoes[501]=r.cartoes[500];
  assert.ok(E.validarCompleto(e).length);
});
