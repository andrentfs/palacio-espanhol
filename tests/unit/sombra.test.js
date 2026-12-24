// ADR 0042: comparar a fala com a frase, escolher os trechos do professor e registrar o que foi dito.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../../assets/core/sombra.js');
const H = require('../../assets/core/habito.js');
const E = require('../../assets/core/estado.js');

const ler = f => JSON.parse(fs.readFileSync(path.join(__dirname, '../../data', f), 'utf8'));
const CURSO = ler('curso.json').aulas, DITADOS = ler('ditados.json').aulas;
const legenda = a => { try { return ler(`legendas/${a.video.id}.json`); } catch (e) { return []; } };

test('comparar: número, hora, acento e som igual não contam como erro', () => {
  for (const [alvo, ouvido] of [['Son las 8:15.', 'son las ocho y cuarto'], ['Hay 42 libros.', 'hay cuarenta y dos libros'], ['¿Dónde está la vaca?', 'donde esta la baca'], ['Una hora y media.', 'un ora y media'], ['Cuesta 205 euros.', 'cuesta doscientos cinco euros']]) assert.strictEqual(S.comparar(alvo, ouvido).score, 100, alvo);
});
test('comparar: marca a palavra que faltou e a quase certa, na palavra original', () => {
  const r = S.comparar('Ella trabaja en un banco.', 'ella trabaje en banco');
  assert.deepStrictEqual(r.palavras.map(x => [x.w, x.r]), [['Ella', 2], ['trabaja', 1], ['en', 2], ['un', 0], ['banco.', 2]]);
  assert.ok(r.score > 50 && r.score < 100);
  assert.strictEqual(S.comparar('Buenos días.', '').score, 0);
});
test('melhor: vale a melhor hipótese do reconhecedor, e nada ouvido não quebra', () => {
  assert.strictEqual(S.melhor('I like tea.', ['I like tee', 'I like tea']).ouvido, 'I like tea');
  const v = S.melhor('I like tea.', []); assert.strictEqual(v.score, 0); assert.strictEqual(v.palavras.length, 3);
});
test('trechos: todas as aulas têm frases, dentro do vídeo certo, inteiras e na ordem', () => {
  let doVideo = 0;
  for (const a of CURSO) {
    const ts = S.trechos(a, DITADOS[a.id], legenda(a));
    assert.ok(ts.length >= 1 && ts.length <= S.POR_AULA, `aula ${a.num}`);
    if (!ts[0].vid) { assert.deepStrictEqual(ts.map(t => t.en), a.exemplos); continue; }
    doVideo++;
    ts.forEach((t, i) => { assert.strictEqual(t.vid, a.video.id); assert.ok(t.fim > t.ini && t.ini >= 0); if (i) assert.ok(t.ini >= ts[i - 1].ini); assert.ok(!/www\.|\.com\b/.test(t.en)); });
    assert.strictEqual(new Set(ts.map(t => S.norm(t.en))).size, ts.length, `aula ${a.num}: frase repetida`);
  }
  assert.ok(doVideo >= 120, `só ${doVideo} aulas com a voz do professor`);
});
test('trechos: legenda cortada no meio, música e resto de frase ficam de fora', () => {
  const a = { video: { id: 'v' }, exemplos: ['Estoy aquí.'], regra: [] };
  const l = (es, pt, i) => [i * 20, i * 20, i * 20 + 3, es, pt];
  const ts = S.trechos(a, [], [l('y entonces vamos a la', 'e então', 0), l('[Música] Me gusta esta canción.', 'Música', 1), l('"Quisiera un té, por favor.', '"Eu quero', 2), l('Trabaja en un banco.', 'trabalha num banco', 3), l('¿Ella trabaja en un banco?', 'Ela trabalha num banco?', 4)]);
  assert.deepStrictEqual(ts.map(t => t.en), ['¿Ella trabaja en un banco?']);
});
test('trechos: a fala nunca é cortada: todo trecho começa e termina em limite conhecido da legenda', () => {
  for (const a of CURSO) {
    const ls = legenda(a), de = ls.map(l => l[5] ? l[5][0] : l[1]), ate = ls.flatMap(l => l[5] ? [l[5][1], ...(l[5][1] <= l[2] + .06 ? [l[2]] : [])] : [l[2]]);
    for (const t of S.trechos(a, DITADOS[a.id], ls)) {
      if (!t.vid) continue;
      assert.ok(de.some(x => Math.abs(Math.max(0, x - .25) - t.ini) < .02), `${a.num}: começo de "${t.en}"`);
      assert.ok(ate.some(x => Math.abs(x + .4 - t.fim) < .02), `${a.num}: fim de "${t.en}"`);
    }
  }
});
test('registro: conta por dia e por aula, guarda o melhor resultado e passa na validação do progresso', () => {
  const st = E.vazio();
  for (let i = 0; i < 5; i++) S.registrar(st, { dia: '2026-12-06', aula: 3, score: [40, 90, 70, null, 10][i] }, '2026-12-06T13:00:00.000Z');
  assert.strictEqual(S.doDia(st, '2026-12-06'), 5); assert.strictEqual(S.total(st), 5);
  assert.deepStrictEqual(st.sombra.aulas[3], { n: 5, melhor: 90, t: '2026-12-06T13:00:00.000Z' });
  assert.ok(S.valido(st.sombra)); assert.ok(S.valido(JSON.parse(JSON.stringify(st.sombra))));
  for (const ruim of [{ v: 1, dias: { hoje: 1 }, aulas: {} }, { v: 1, dias: { '2026-12-06': -1 }, aulas: {} }, { v: 1, dias: {}, aulas: { 3: { n: 1, melhor: 101, t: '2026-12-06T13:00:00.000Z' } } }, { v: 2, dias: {}, aulas: {} }, []]) assert.ok(!S.valido(ruim));
});
test('sequência: 5 frases ditas valem o dia; 4, não', () => {
  const st = { sombra: { v: 1, dias: { '2026-12-05': 4, '2026-12-06': 5 }, aulas: {} } };
  assert.deepStrictEqual([...H.dias(st)], ['2026-12-06']);
});
