const test=require('node:test'),assert=require('node:assert/strict');
const I=require('../../assets/core/idioma.js'),E=require('../../assets/core/estado.js');
test('conjugador completo por pessoa e tempo',()=>{
  for(const v of I.verbos){
    const f=I.conjugar(v);
    assert.equal(f.length,9);
    assert.ok(f.every(a=>a.length===6&&a.every(Boolean)),v);
  }
  for(const [v,t,i,r] of [['ir',7,3,'fuéramos'],['hacer',1,2,'hizo'],['tener',6,0,'tenga'],['decir',8,5,'hayan dicho'],['salir',4,4,'saldríais'],['estudiar',7,3,'estudiáramos'],['vivir',0,4,'vivís']]) assert.equal(I.conjugar(v)[t][i],r);
});
test('sugestão ignora ajuda e respeita limites',()=>{
  const e=E.vazio();
  e.eventos=Array(12).fill({k:'tentativa',ok:true,n:1,assist:true});
  assert.equal(I.sugestao(e),null);
  e.eventos=Array(12).fill({k:'tentativa',ok:true,n:1,assist:false});
  assert.equal(I.sugestao(e),1);
  e.idioma={...I.vazio(),nivel:4};
  assert.equal(I.sugestao(e),4);
});
test('backup preserva versões e rejeita níveis inexistentes',()=>{
  const e=E.vazio(),d=e.idioma=I.vazio();
  d.versoes.push({texto:'Hola.',dia:'2026-12-30',ia:false});
  assert.deepEqual(E.sanear(e).estado.idioma,d);
  d.nivel=7;
  assert.ok(E.validarCompleto(e).length);
  assert.deepEqual(I.diferenca('Me gusta los gatos','Me gustan los gatos'),['gusta','gustan']);
});
