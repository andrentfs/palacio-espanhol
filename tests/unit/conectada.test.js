const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const nucleo = n => require(path.join(__dirname, '../../assets/core', n));
const C = nucleo('conectada.js'), E = nucleo('estudo.js'), EST = nucleo('estado.js'), PL = nucleo('plano.js'), PR = nucleo('prompts.js'), F = nucleo('fala.js');
const curso = require('../../data/curso.json'), dia = '2026-12-22', t = '2026-12-22T13:00:00.000Z', agora = new Date(t);
// as n primeiras aulas do curso, pela posição (num); o progresso é guardado pelo id
const com = n => { const s = EST.vazio(); for (const a of curso.aulas.slice(0, n)) s.aulas[a.id] = { viu: true, pratica: true, status: 'concluido', data: '2026-12-01', voz: {} }; return s; };

const num = n => curso.aulas.find(a => a.num === n);
test('a trilha tem 12 lições, espalhadas pelo curso e sem mexer nas 148 aulas', () => {
  const ls = C.licoes(curso); assert.equal(ls.length, 12); assert.equal(curso.aulas.length, 148); assert.equal(curso.total, 148);
  const ds = ls.map(l => l.depois); assert.deepEqual(ds, [...new Set(ds)].sort((a, b) => a - b)); assert.ok(ds.every(d => num(d).dia !== num(d + 1).dia), 'sempre no fim de um dia');
  for (const l of ls) for (const f of l.frases) { assert.ok(/[.?!]$/.test(f.en) && f.pt && f.som, `${l.id}: ${f.en}`); assert.ok(f.en.split(' ').length <= 10, f.en); }
});
test('as frases do professor apontam para o trecho certo do ditado', () => {
  const D = Object.values(require('../../data/ditados.json').aulas).flat(); let n = 0;
  for (const l of C.licoes(curso)) for (const f of l.frases) if (f.vid) { n++; const x = D.find(x => x.en === f.en && x.vid === f.vid); assert.ok(x, f.en); assert.deepEqual([f.ini, f.fim, !!x.folga], [x.ini, x.fim, false], 'rode build_curso.py de novo depois de build_ditados.py'); }
  assert.ok(n >= 35, n);
});
test('a coluna "soa" não perde nem inventa letras: só junta, troca o que a lição ensina e tira o H', () => {
  const esq = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]/g, '').replace(/ch/g, 'X').replace(/h/g, '').replace(/v/g, 'b').replace(/ng/g, 'n').replace(/m/g, 'n').replace(/ /g, '').replace(/(.)\1+/g, '$1');
  for (const l of C.licoes(curso).filter(l => ![8, 10, 11].includes(l.id))) for (const f of l.frases) assert.equal(esq(f.som).replace(/y/g, 'i').replace(/d$/, ''), esq(f.en).replace(/y/g, 'i').replace(/d$/, ''), f.en);
});
test('uma por dia, na ordem, só depois da aula que libera', () => {
  const s = com(4); assert.equal(C.daVez(s, curso, dia), null);
  const p = com(12), a = C.daVez(p, curso, dia); assert.equal(a.id, 1);
  C.registrar(p, a.id, { certas: 4, total: 6 }, dia, t); assert.equal(C.daVez(p, curso, dia), null); assert.equal(C.daVez(p, curso, '2026-12-23').id, 2);
  C.registrar(p, a.id, { certas: 2, total: 6 }, dia, t); assert.deepEqual(p.conectada.feitas[a.id], { n: 2, certas: 4, total: 6, dia, t }); assert.deepEqual(EST.validarCompleto(p), []);
});
test('escrever a forma falada ou a escrita dá no mesmo; errar a palavra não', () => {
  const todas = C.licoes(curso).flatMap(l => l.frases), ok = (en, d) => C.conferir(todas.find(f => f.en === en), d).score >= 90;
  assert.ok(ok('Estoy cansado.', 'estoy cansao')); assert.ok(ok('Estoy cansado.', 'estoy cansado')); assert.ok(ok('Esto es para ti.', 'esto es pa ti')); assert.ok(ok('No pasa nada.', 'no pasa na'));
  assert.ok(ok('¿Dónde está el balón?', 'donde esta el balon'), 'sem acento'); assert.ok(!ok('¿Dónde está el balón?', 'donde esta el')); assert.ok(!ok('Vamos a comer.', ''));
  for (const l of C.licoes(curso)) for (const f of l.frases) assert.equal(C.conferir(f, f.en).score, 100, f.en);
});
test('na sessão: não entra na de 10 minutos, cabe no tempo e nas longas ainda sobra aula', () => {
  const b = { revisar: 4, palavras: 8, erros: 6, aulas: [{ id: 7, min: 25 }, { id: 8, min: 25 }], frases: 12, conversa: 1, passeio: 5, vida: true };
  for (const minutos of [10, 20, 25, 40, 50, 90]) for (const ia of [0, 5, 15]) for (const min of [7, 12, 32]) {
    const e = E.montar({ ...b, minutos, ia, conectada: { id: 13, min } }), tp = e.map(x => x.tipo);
    assert.ok(e.reduce((n, x) => n + x.min, 0) <= minutos + 1, `${minutos}/${ia}/${min}`); assert.equal(tp.includes('conectada'), minutos >= 20); if (minutos >= 50 || (minutos === 40 && ia < 10)) assert.ok(tp.includes('aula'), `${minutos}/${ia}/${min}`);
  }
  assert.ok(!E.montar({ ...b, minutos: 40, conectada: null }).some(x => x.tipo === 'conectada'));
});
test('terminar a lição fecha a etapa', () => {
  const s = com(5), ss = E.comecar(s, 20, [{ tipo: 'conectada', min: 9, seg: 0, lic: 1 }], dia, t);
  assert.ok(E.valido(s.estudo)); assert.ok(!E.progresso(s, ss, ss.etapas[0]).ok); C.registrar(s, 1, { certas: 6, total: 6 }, dia, '2026-12-22T13:09:00.000Z'); assert.ok(E.progresso(s, ss, ss.etapas[0]).ok);
});
test('no plano, cada lição aparece uma vez, depois da aula dela, e as atrasadas vêm espaçadas', () => {
  const p = { v: 1, config: PL.padrao(), hoje: PL.novoDia(dia), tempos: {} }, dur = nucleo('duracoes.js').segundos;
  const lista = s => PL.tarefas(p, curso.aulas, s.aulas, dur, C.paraPlano(s, curso, dia)).lista;
  const l0 = lista(com(0)), pos = id => l0.findIndex(x => x.lic === id); assert.equal(l0.filter(x => x.lic).length, 12);
  for (const x of C.licoes(curso)) { assert.ok(pos(x.id) > l0.findLastIndex(y => y.id === num(x.depois).id)); const prox = l0.findIndex(y => y.id === num(x.depois + 1).id); if (prox >= 0) assert.ok(pos(x.id) < prox); }
  const l1 = lista(com(100)); assert.equal(l1.filter(x => x.lic).length, 12); assert.ok(l1[0].lic); assert.ok(!l1[1].lic);
  const s = com(100); C.registrar(s, 1, { certas: 6, total: 6 }, dia, t); assert.ok(!lista(s)[0].lic); assert.equal(lista(s).filter(x => x.lic).length, 11);
  const m = PL.montar(p, curso.aulas, s.aulas, dur, agora, { revisoes: 0, conectada: C.paraPlano(s, curso, dia) }); assert.ok(m.semana.some(d => d.itens.some(i => i.tipo === 'conectada')));
});
test('a conversa com IA recebe só o que já foi estudado', () => {
  const cfg = { modalidade: 'conversacao' }, gera = (s, c = cfg) => PR.gerar(s, curso, c, agora, { sessaoId: 'ia-abcdef123456' });
  assert.doesNotMatch(gera(com(20)).texto, /Fala conectada/);
  const s = com(20); C.registrar(s, 3, { certas: 5, total: 6 }, dia, t);
  const r = gera(s); assert.match(r.texto, /Fala conectada que já estudei/); assert.match(r.texto, /A consoante pula para a palavra seguinte/); assert.ok(r.caracteres <= PR.MAX_CARACTERES);
  assert.doesNotMatch(gera(s, { modalidade: 'avaliacao' }).texto, /Fala conectada que/);
  for (const l of C.licoes(curso)) C.registrar(s, l.id, { certas: 5, total: 6 }, dia, t);
  assert.ok(gera(s).caracteres <= PR.MAX_CARACTERES);
});
test('as frases feitas entram no baralho de memória', () => {
  const s = com(5); assert.equal(C.frases(s, curso).length, 0); C.registrar(s, 1, { certas: 6, total: 6 }, dia, t);
  const fs = C.frases(s, curso); assert.equal(fs.length, 6); assert.equal(new Set(fs.map(f => f.id)).size, 6); F.responder(s, fs[0].id, true, t); assert.deepEqual(EST.validarCompleto(s), []);
});
test('dado inválido é recusado na carga', () => {
  for (const c of [null, {}, { v: 1, feitas: { x: {} } }, { v: 1, feitas: [] }, { v: 1, feitas: { 3: { n: 1, certas: 1, total: 6, dia: 'x', t } } }]) { const s = EST.vazio(); s.conectada = c; assert.ok(EST.validarCompleto(s).some(x => /conectada/.test(x))); }
});
test('prompt de treino: uma lição por vez, ou as feitas misturadas, sempre com os limites de honestidade', () => {
  const s = com(20);
  for (const l of C.licoes(curso)) { const p = C.promptTreino(s, curso, l.id); assert.ok(p.includes(l.titulo) && p.includes(l.frases[0].en) && p.includes('não avalie a minha pronúncia')); assert.ok(p.length < 4500, `${l.id} ${p.length}`); assert.doesNotMatch(p, /undefined|null/); }
  assert.equal(C.promptTreino(s, curso, 'feitas'), ''); assert.equal(C.promptTreino(s, curso, 999), '');
  for (const l of C.licoes(curso)) C.registrar(s, l.id, { certas: 5, total: 6 }, dia, t);
  const m = C.promptTreino(s, curso, 'feitas'); assert.equal((m.match(/Frases:/g) || []).length, 6); assert.ok(m.length < 5000, m.length);
});
test('prompt por voz: espera o "vamos", sem mandar escrever, e continua honesto sobre a pronúncia', () => {
  const s = com(20);
  for (const l of C.licoes(curso)) { const v = C.promptTreino(s, curso, l.id, 'voz'); assert.ok(v.includes('diga vamos') && v.includes(l.frases[0].en) && v.includes('Só comente a minha pronúncia se você ouvir mesmo o áudio')); assert.doesNotMatch(v, /peça que eu escreva|Marque em/); assert.ok(v.length < 4500, v.length); }
  assert.match(C.promptTreino(s, curso, 1), /estou por voz/); assert.notEqual(C.promptTreino(s, curso, 1), C.promptTreino(s, curso, 1, 'voz'));
});
