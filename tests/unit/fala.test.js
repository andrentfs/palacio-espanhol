const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const F = require('../../assets/core/fala.js'), P = require('../../assets/core/portunhol.js'), E = require('../../assets/core/estado.js');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/fala.json'))), C = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/curso.json')));

test('números do reconhecedor viram palavras', () => {
  assert.equal(F.norm('Me levanto a las 6:30'), 'me levanto a las seis y media');
  assert.equal(F.norm('Son 205 €, ¿no?'), 'son doscientos cinco no');
  assert.equal(F.norm('1999'), 'mil novecientos noventa y nueve');
  assert.equal(F.norm('500'), 'quinientos');
});
test('comparar: certa, quase e faltou', () => {
  assert.equal(F.comparar('¿Dónde está el baño?', 'donde esta el baño').score, 100);
  const r = F.comparar('Vivo en una ciudad pequeña', 'bibo en una pequeñas');
  assert.deepEqual(r.palavras.map(x => x.r), [2, 2, 2, 0, 1]);
  assert.equal(F.comparar('Hoy es lunes', '').score, 0);
  assert.equal(F.comparar('Son las 8:15', 'son las ocho y cuarto').score, 100);
});
test('toda resposta-modelo das conversas é aceita, e a de outra fala não', () => {
  assert.equal(D.conversas.length, 40);
  for (const c of D.conversas) for (const t of c.turnos) {
    for (const m of t.modelos) assert.ok(F.avaliarTurno(t, [m]).ok, `${c.id}: ${m}`);
    assert.ok(!F.avaliarTurno(t, ['el perro verde salta']).ok, `${c.id}: aceita qualquer coisa em "${t.meta}"`);
    assert.ok(!F.avaliarTurno(t, []).ok);
    if (F.melhor(t.modelos, t.es).score < 90) assert.ok(!F.avaliarTurno(t, [t.es]).ok, `${c.id}: aceita a pergunta repetida em "${t.es}"`);
    for (const m of [...t.modelos, t.es]) assert.deepEqual(P.verificar(m), [], `portunhol falso em: ${m}`);
  }
});
test('conversa aceita jeitos diferentes de dizer', () => {
  const cafe = D.conversas[1].turnos[0];
  assert.ok(F.avaliarTurno(cafe, ['quisiera un café con leche']).ok);
  assert.ok(!F.avaliarTurno(cafe, ['un té']).ok);
  const tel = D.conversas[3].turnos[4];
  assert.ok(F.avaliarTurno(tel, ['es el 612 345 678']).ok);
  assert.ok(F.avaliarTurno(tel, ['612345678']).ok);
});
test('portunhol: acha os erros comuns', () => {
  const casos = { 'Yo gusto de café': 'me gusta', 'Eu vou viajar em avião': 'yo', 'Soy cansado': 'estoy cansado', 'Voy viajar mañana': 'voy a viajar', 'En el lunes trabajo': 'el lunes', 'La gente hablan mucho': 'singular',
    'Tengo muito trabajo': 'mucho', 'Me gusta los perros': 'gustan', 'Estoy con hambre': 'tengo hambre', 'Un viaje e una casa': 'y', 'Si tendría dinero viajaría': 'tuviera', 'Quiero que vienes': 'subjuntivo', 'La viaje fue buena': 'el viaje' };
  for (const [t, s] of Object.entries(casos)) assert.ok(P.verificar(t).some(a => a.sugestao.includes(s)), `${t} -> ${JSON.stringify(P.verificar(t))}`);
});
test('portunhol: nenhum alarme falso nos exemplos do curso', () => {
  const ruins = [];
  for (const a of C.aulas) for (const e of a.exemplos) { const v = P.verificar(e); if (v.length) ruins.push([a.num, e, v[0].trecho]); }
  assert.deepEqual(ruins, []);
});
test('frases de memória: sobe e volta de caixa', () => {
  const st = E.vazio(), t0 = '2026-12-22T15:00:00.000Z';
  assert.equal(F.responder(st, 'E:1:0', true, t0).caixa, 1);
  assert.ok(st.fala.cartoes['E:1:0'].vence > t0);
  const vence = st.fala.cartoes['E:1:0'].vence;
  for (let i = 0; i < 3; i++) F.responder(st, 'E:1:0', true, t0);
  assert.deepEqual(st.fala.cartoes['E:1:0'], { caixa: 1, n: 4, erros: 0, vence });
  assert.equal(F.responder(st, 'E:1:0', true, vence).caixa, 2);
  const c = F.responder(st, 'E:1:0', false, vence); assert.equal(c.caixa, 0); assert.equal(c.vence, vence); assert.equal(c.erros, 1);
  assert.ok(F.valido(st.fala)); assert.deepEqual(E.validar(st), []);
});
test('sessão: vencidas antes, até 6 novas, só de aulas praticadas', () => {
  const st = E.vazio(); for (const a of C.aulas.slice(0, 4)) st.aulas[a.id] = { status: 'concluido' };
  const todas = F.frases(st, C.aulas, D.conversas);
  assert.ok(todas.length >= 12 && todas.every(x => x.pt && x.es[0]));
  assert.equal(F.sessao(st, todas, '2026-12-22T15:00:00Z').length, 6);
  F.responder(st, todas[0].id, false, '2026-12-20T15:00:00Z');
  const s = F.sessao(st, todas, '2026-12-22T15:00:00Z'); assert.equal(s[0].id, todas[0].id); assert.equal(s.length, 7);
});
test('estrelas, sequência e minuto', () => {
  const st = E.vazio();
  F.registrarConversa(st, 1, { dicas: 0, soOuvido: true }, '2026-12-22T10:00:00Z'); F.registrarConversa(st, 1, { dicas: 3 }, '2026-12-22T11:00:00Z');
  assert.deepEqual(st.fala.conversas[1].estrelas, 3); assert.equal(st.fala.conversas[1].n, 2);
  F.contar(st, '2026-12-20'); F.contar(st, '2026-12-21', { n: 2, s: 9.6 });
  assert.equal(F.sequencia(st, '2026-12-22'), 2); assert.equal(st.fala.dias['2026-12-21'].s, 10);
  const m = F.registrarMinuto(st, 1, 'Me llamo Ana y me gusta el café', 30, '2026-12-22T10:00:00Z'); assert.equal(m.porMinuto, 16); assert.equal(m.diferentes, 7);
  assert.equal(F.proximaConversa(st, D.conversas).id, 2);
  assert.ok(F.valido(st.fala));
});
test('estado: fala inválida vai para a quarentena, e a importação recusa', () => {
  const st = E.vazio(); st.fala = { v: 1, dias: 'x' };
  assert.ok(E.validarCompleto(st).some(x => /fala/.test(x)));
  const r = E.sanear(st); assert.equal(r.estado.fala, undefined); assert.equal(r.estado.quarentena.fala.length, 1);
});
test('sons e temas completos', () => {
  assert.ok(D.sons.length >= 14 && D.temas.length === 30);
  for (const s of D.sons) assert.ok(s.pares.length >= 2 && s.palavras.length === 5 && s.frase.length === 2 && s.trava);
});

test('o treino de Ñ distingue a letra mesmo com texto Unicode decomposto', () => {
  for (const alvo of ['año', 'mañana', 'niño', 'español', 'baño']) {
    const dito = alvo.replace('ñ', 'n');
    assert.notEqual(F.norm(alvo), F.norm(dito));
    assert.ok(F.comparar(alvo, dito).score < 100);
    assert.equal(F.comparar(alvo, alvo.normalize('NFD')).score, 100);
  }
});
