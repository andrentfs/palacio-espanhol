'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../../assets/core/correcao');
const E = require('../../assets/core/estado');
const curso = require('../../data/curso.json');
const resposta = { aula:1, frase:"Ella no corre.", cumpriu_tarefa:true, gramatica_correta:true,
  natural:true, veredito:'correta', explicacao:'OK', versao_nativa:"Ella no corre.", dica_palacio:'Porta' };
const ler = (extras={})=>C.ler({...resposta,...extras},1,resposta.frase);

test('sem regras de inglês: a verificação local não julga o espanhol',()=>{
  assert.equal(C.falta(1,'Ella no corre.'),'');
  assert.equal(C.falta(1,'He runs.'),'');
  assert.equal(C.falta(100,'Hola!'),'');
  assert.match(C.falta(100,'   '),/Escreva/);
  for (const frase of ['Ella no corre.','He runs.','']) {
    assert.equal(C.verificar(1,frase).resultado,'inconclusiva',frase);
  }
});

test('só importa os campos da correção e aceita bloco JSON',()=>{
  const texto = '```json\n'+JSON.stringify({...resposta, extra:'ignorar'})+'\n```';
  assert.deepEqual(C.ler(texto,1,resposta.frase),ler());
  assert.equal(ler().extra,undefined);
  assert.equal(ler({natural:false,veredito:'pouco_natural'}).veredito,'pouco_natural');
  assert.equal(ler({cumpriu_tarefa:false,veredito:'incorreta'}).gramatica_correta,true);
});

test('recusa critérios contraditórios e texto de outra frase ou aula',()=>{
  for (const extra of [{aula:2},{frase:'Otra.'},{natural:0},{gramatica_correta:false},
    {cumpriu_tarefa:false},{explicacao:[]},{versao_nativa:' '},{dica_palacio:'a'.repeat(1201)}]) {
    assert.throws(()=>ler(extra));
  }
  assert.throws(()=>C.ler('x'.repeat(12001),1,'A'));
});

test('o prompt pede correção de espanhol, não de inglês',()=>{
  const prompt=C.prompt(curso.aulas[0],'regra','Ella no corre.');
  assert.match(prompt,/espanhol/);
  assert.doesNotMatch(prompt,/inglês|English/);
  assert.match(prompt,/versao_nativa":"Exemplo em espanhol/);
});

test('link codifica o prompt, não aceita destinos ou tamanhos arbitrários',()=>{
  const frase='Hi & #? "teste"';
  const prompt=C.prompt(curso.aulas[0],'regra',frase);
  assert.ok(prompt.includes(JSON.stringify(frase)));
  for (const k of ['claude','chatgpt']) assert.equal(new URL(C.endereco(k,prompt)).searchParams.get('q'),prompt);
  assert.equal(C.endereco('outro',prompt),null);
  assert.equal(C.endereco('claude','a'.repeat(8000)),null);
});

test('valida o histórico sem persistir a frase entre os indicadores',()=>{
  const estado=E.vazio();
  estado.aulas[1]={correcoes:[{t:'2026-12-14T19:10:00Z',origem:'ia',motivo:'gramatica'}]};
  assert.deepEqual(E.validarCompleto(estado),[]);
  estado.aulas[1].correcoes[0].motivo='inválido';
  assert.ok(E.validarCompleto(estado).length);
});

test('verificação local é inconclusiva para qualquer frase, sem regras de espanhol ainda',()=>{
  for (const frase of ['Ella no corre.','Yo como pan.','She doesn\'t run.']) {
    const r=C.verificar(1,frase);
    assert.equal(r.resultado,'inconclusiva',frase);
    assert.ok(r.avisos.length>0);
  }
});

test('modelos locais foram removidos; comparação exata continua funcionando',()=>{
  assert.equal(C.verificar(1,'Example.').modelo,undefined);
  assert.ok(C.mesmoModelo("Ella no corre!", "ella no corre"));
  assert.ok(!C.mesmoModelo("Ella come.", "Ella no corre."));
});

test('possessivos e perguntas indiretas não viram erro de portunhol', () => {
  for (const frase of ['Mi viaje fue muy bonito.', 'Mi color favorito es el azul.', 'Me preguntó si podría venir.'])
    assert.equal(C.verificar(1, frase).resultado, 'inconclusiva');
  for (const frase of ['La viaje fue larga.', 'Si tendría dinero, viajaría.'])
    assert.equal(C.verificar(1, frase).resultado, 'incorreta');
});
