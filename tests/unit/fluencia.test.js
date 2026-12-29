const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../../assets/core/fluencia.js');
const E = require('../../assets/core/estado.js');

test('diário, cenas e sons entram na cópia e são validados',()=>{
  const e=E.vazio(), f=e.fluencia=F.vazio();
  f.diario['2026-12-25']='Hoy es Navidad.';
  f.cenas.lucia='2026-12-25';
  f.sons.rr={dia:'2026-12-25',nota:'repetir'};
  assert.deepEqual(E.validarCompleto(e),[]);
  assert.deepEqual(E.sanear(e).estado.fluencia,f);
  assert.equal(F.valido({...f,meta:8}),false);
  assert.equal(F.valido({...f,diario:{'2026-02-30':'x'}}),false);
  assert.equal(F.valido({...f,notas:'x'.repeat(1501)}),false);
  assert.notEqual(F.tema('2026-12-25'),F.tema('2026-12-26'));
});
test('comparação inclui a virada do ano, sem duplicar dias ou contar ajuda como acerto',()=>{
  const e=E.vazio(), f=e.fluencia=F.vazio();
  f.dias=['2026-12-30','2027-01-01'];
  f.diario['2027-01-01']='Hola';
  e.escuta={v:1,dias:{'2026-12-31':[40,80],'2026-12-21':[600,0]}};
  e.eventos=[true,false].map(assist=>({k:'tentativa',t:'2026-12-31T12:00:00Z',n:1,ok:true,assist}));
  e.pratica={resultados:[{tipo:'dele',data:'2026-12-31T12:00:00Z',acertos:[true,false]}]};
  const a=F.periodo(e,'2027-01-01',7);
  assert.equal(a.ativos.size,3);
  assert.equal(a.escuta,120);
  assert.equal(a.total,1);
  assert.equal(a.pontos,1);
  assert.equal(a.dias[0],'2026-12-26');
});
