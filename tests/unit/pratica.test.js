const test = require('node:test');
const assert = require('node:assert/strict');
const p = require('../../assets/core/pratica.js');
const estado = require('../../assets/core/estado.js');

test('cinco níveis com roteiro e gabaritos explicados', () => {
  assert.deepEqual(p.niveis.map(n=>n.id),['a1','a2','b1','b2','c1']);
  for (const n of p.niveis) {
    assert.ok(n.falas.length>=10 && n.texto && n.aviso && n.audio && n.escribir && n.oral);
    for (const q of [n.leitura,n.escucha,n.leer,n.oir]) {
      assert.equal(new Set(q.opcoes).size,3);
      assert.ok(q.opcoes[q.certa] && q.motivo);
    }
  }
});
test('diagnóstico separa apoio, ignora acerto assistido e limita a amostra',()=>{
  const e = estado.vazio();
  e.eventos = [{k:'tentativa',n:1,assist:true,ok:true},{k:'tentativa',n:2,ok:false}];
  p.registrar(e,'dele','a1',[true,false],true);
  for(let i=0;i<11;i++) p.registrar(e,'podcast','b1',[i>0],false);
  assert.deepEqual(p.diagnostico(e,()=> 'erro'),[
    {nome:'Escuta com apoio',total:1,certas:0},{nome:'Leitura',total:1,certas:1},{nome:'Escuta',total:10,certas:10}
  ]);
});
test('histórico limitado preserva conquistas e sobrevive à restauração',()=>{
  const e=estado.vazio();
  p.registrar(e,'biblioteca','a2',[true],false);
  for(let i=0;i<303;i++) p.registrar(e,'podcast','b1',[false],false);
  assert.equal(e.pratica.resultados.length,300);
  assert.equal(e.pratica.resultados[0].tipo,'biblioteca');
  assert.deepEqual(estado.validarCompleto(e),[]);
  assert.deepEqual(estado.sanear(e).estado.pratica,e.pratica);
  e.pratica.resultados[0].acertos=['sim'];
  assert.equal(p.valido(e.pratica),false);
});
