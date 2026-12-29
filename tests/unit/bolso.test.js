const test=require('node:test');
const assert=require('node:assert/strict');
const B=require('../../assets/core/bolso.js');
const E=require('../../assets/core/estado.js');

test('dados do bolso sobrevivem ao backup e rejeitam atalhos inválidos',()=>{
  const e=E.vazio(),b=e.bolso=B.vazio();
  b.notas.push({aula:1,tipo:'Frase',texto:'Hola, Ana.',tags:'saudação',fav:true});
  b.repetir.push({frase:'El café.',palavra:'café'});
  b.finais=[0,15]; b.favoritos=[0];
  assert.deepEqual(E.validarCompleto(e),[]);
  assert.deepEqual(E.sanear(e).estado.bolso,b);
  b.atalhos=['constructor'];
  assert.ok(E.validarCompleto(e).length);
});
test('treino preserva acentos e oculta todas as ocorrências',()=>{
  assert.deepEqual(B.lacuna('¿Dónde? ¿Dónde?'),{frase:'¿____? ¿____?',palavra:'Dónde'});
  assert.equal(B.lacuna('Hola, Ana.','Ana').frase,'Hola, ____.');
  assert.equal(B.cenas.length,8);
  for(const c of B.cenas) assert.notEqual(c[3],c[5]);
});
