const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../../assets/core/metas.js');
const E=require('../../assets/core/estado.js');
const C=require('../../assets/core/central.js');

test('objetivos respeitam o tempo e a validação de progresso',()=>{
  const e=E.vazio(),m=e.metas=M.vazio();
  for(const min of [15,30,40]) for(let meta=0;meta<6;meta++){
    Object.assign(m,{meta,min});
    const p=M.adaptar(C.plano(min,'podcast-a1','biblioteca-a1',true),m,()=>0);
    assert.equal(p.etapas.reduce((s,x)=>s+x.min,0),min);
    assert.ok(C.valido({...C.vazio(),plano:p}));
    assert.deepEqual(E.validarCompleto(e),[]);
  }
  m.meta=6;
  assert.ok(E.validarCompleto(e).length);
});
test('janela de sete dias usa datas locais e deduplica palavras',()=>{
  const e=E.vazio();
  for(const d of ['2026-12-25','2026-12-30','2027-01-01']){
    const r=M.registro(e,d);r.reviu=true;r.recuperadas.push('casa');
  }
  const s=M.semana(e,'2027-01-01');
  assert.equal(s[4][1],1);assert.equal(s[5][1],2);
  assert.deepEqual(E.sanear(e).estado.metas,e.metas);
});
test('memória limita sessões, identifica recorrências e exclui diário',()=>{
  const e=E.vazio();
  e.fluencia={diario:{'2026-12-30':'PRIVADO'},dias:[]};
  const r=M.historico(e,'2027-01-01',Array(7).fill({importadaEm:'2026-12-31',dados:{exercicios:[{resultado:'erro',habilidade:'ser'}],recomendacoes:[]}}));
  assert.deepEqual(r.recorrentes,[['ser',7]]);
  assert.equal(r.avaliacoesExternas.length,5);
  assert.ok(!JSON.stringify(r).includes('PRIVADO'));
});
