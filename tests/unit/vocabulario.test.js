// Palavras (ADR 0038): divisão da legenda, busca da forma base, cartões próprios e lacuna na frase.
const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../../assets/core/vocabulario.js');
const L = require('../../assets/core/legenda.js');
const estado = require('../../assets/core/estado.js');
const DIC = require('../../data/dicionario.json');
const fs = require('node:fs'), path = require('node:path');

test('dividir não perde nenhum caractere, mantém acentos e não corta ordinais', () => {
  for (const t of ['¿Dónde está el 1º de la fila, eh?', 'Hola — «tú»', '', 'años 90s']) assert.equal(V.dividir(t).map(x => x.t).join(''), t);
  assert.deepEqual(V.dividir('¡Mañana, sí!').filter(x => x.palavra).map(x => x.t), ['Mañana', 'sí']);
});

test('procurar acha a forma base das flexões comuns', () => {
  const casos = { fuerais: 'fuerais', vamos: 'ir', tengo: 'tener', puedes: 'poder', durmió: 'dormir', pidió: 'pedir', busqué: 'buscar', empiece: 'empezar', supongo: 'suponer', conduje: 'conducir', leyó: 'leer', dímelo: 'decir', acostarme: 'acostarse', comprándolo: 'comprar', fijaos: 'fijar',
    lápices: 'lápiz', jóvenes: 'joven', ciudades: 'ciudad', profesora: 'profesor', inglesa: 'inglés', nueva: 'nuevo', usa: 'usar', funciona: 'funcionar', buenísimo: 'bueno', Casas: 'casa' };
  for (const [p, b] of Object.entries(casos)) assert.equal(V.procurar(DIC, p)?.base, b, p);
  assert.equal(V.procurar(DIC, 'xyzzy'), null);
  for (const p of ['constructor', 'toString', '__proto__']) assert.equal(V.procurar(DIC, p), null, p);
});

test('o dicionário cobre pelo menos 95% das palavras ditas nas aulas', () => {
  const dir = path.join(__dirname, '../../data/legendas'); let t = 0, ok = 0;
  for (const f of fs.readdirSync(dir)) for (const l of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) for (const x of V.dividir(l[3])) if (x.palavra) { t++; if (V.procurar(DIC, x.t)) ok++; }
  assert.ok(ok / t >= .95, `${(ok / t * 100).toFixed(1)}%`);
});

const novo = (e, base, forma, en, dia = '21') => V.guardar(e, { base, forma, traducao: 'x', en, enPt: 'y', aula: 3, vid: 'abc', ini: 1, fim: 3 }, `2026-12-${dia}T15:00:00.000Z`);
test('guardar é idempotente, entra na fila só no dia seguinte e fica separada dos cartões das aulas', () => {
  const e = estado.vazio(), agora = new Date('2026-12-22T15:00:00Z');
  assert.equal(novo(e, 'ir', 'fuimos', 'Fuimos a casa.'), 'nova'); assert.equal(novo(e, 'ir', 'voy', 'Voy a casa.'), 'ja');
  assert.equal(e.vocab.itens.ir.forma, 'fuimos');
  novo(e, 'pingüino', 'pingüino', 'Es un pingüino.', '22');
  assert.deepEqual(V.fila(e, agora), ['ir']); assert.deepEqual(V.resumo(e, agora), { total: 2, disponiveis: 1, proxima: null, amanha: 1 });
  assert.deepEqual(e.fsrs, { cartoes: {}, revlog: [] }); assert.deepEqual(estado.validarCompleto(e), []);
  assert.throws(() => novo(e, 'Não Vale', 'x', 'x'));
});

test('lacuna esconde a palavra inteira, e só ela', () => {
  assert.deepEqual(V.lacuna({ forma: 'él', en: 'Papel para él mismo.' }), { antes: 'Papel para ', depois: ' mismo.' });
  assert.deepEqual(V.lacuna({ forma: 'año', en: '¿Qué año? El año nuevo.' }), { antes: '¿Qué ', depois: '? El año nuevo.' });
  assert.equal(V.lacuna({ forma: 'mar', en: 'Vamos a tomar algo.' }), null);
});

test('conferir separa certa, quase (outra forma) e errada; acento não reprova; a nota segue a ADR 0007', () => {
  const i = { forma: 'está', en: 'Ella está en casa.' };
  assert.equal(V.conferir('estar', i, ' Está '), 'certa'); assert.equal(V.conferir('estar', i, 'esta'), 'certa'); assert.equal(V.conferir('estar', i, 'estoy'), 'quase'); assert.equal(V.conferir('estar', i, 'casa'), 'errada');
  assert.equal(V.nota([true]), 3); assert.equal(V.nota([false, true]), 2); assert.equal(V.nota([false, false]), 1);
});

test('uma palavra estragada vai para a quarentena sem levar as outras', () => {
  const e = estado.vazio(); novo(e, 'ir', 'fui', 'Fui a casa.'); novo(e, 'correr', 'corrí', 'Corrí mucho.'); e.vocab.itens.correr.n = -3;
  const s = estado.sanear(e);
  assert.deepEqual(Object.keys(s.estado.vocab.itens), ['ir']); assert.ok(s.estado.quarentena.vocab.correr);
});

const linhas = [[0, 1, 3, 'Hi there.', 'Oi.'], [3, 4, 6, 'If it rains, we will stay home.', 'Se chover, ficaremos em casa.'], [6, 9, 12, 'So, let us look.', 'Vamos ver.']];
test('legenda: linha visível, silêncio, limite da pausa e vizinhas', () => {
  assert.equal(L.visivel(linhas, 2).i, 0); assert.equal(L.visivel(linhas, 7).i, 2); assert.equal(L.visivel(linhas, 20), null);
  assert.equal(L.visivel(linhas, 8, 8.9).i, 1, 'parado na pergunta, a resposta que vem depois não aparece');
  assert.equal(L.vizinha(linhas, 5, 1), 2); assert.equal(L.vizinha(linhas, 5, -5), 0); assert.equal(L.vizinha([], 5, 1), -1);
  const t = L.trecho(linhas, 1); assert.ok(t.ini < 4 && t.fim > 6); assert.equal(L.trecho(linhas, 9), null);
});
test('voz do professor: só quando ele diz mesmo a frase', () => {
  const l = (i, es) => [i * 5, i * 5, i * 5 + 4, es, ''];
  const f = L.fala([l(0, 'Hola a todos.'), l(1, 'Si llueve, nos quedamos en casa.')], 'Si llueve, nos quedamos en casa.'); assert.equal(f.cobre, 1); assert.match(f.en, /^Si llueve/);
  assert.equal(L.fala(linhas, 'elefante'), null);
  assert.equal(L.doExercicio([l(0, 'Mi tía vive en la'), l(1, 'casa azul con su hijo.')], { tipo: 'escolha', frase: 'Vive en ___ casa azul.', resposta: 'la' }).ini, 0, 'a frase pode atravessar duas linhas');
  assert.equal(L.doExercicio([l(0, 'Vive en una ciudad grande ahora.')], { tipo: 'lacuna', frase: 'Vive en una ciudad grande ___.', resposta: ['hoy'] }), null, 'sem a resposta, não vale');
  assert.deepEqual(L.frases({ tipo: 'cena', frase: 'Quem está na porta?', resposta: 'O sol' }), []);
});
test('voz do professor: em todo o curso, cada trecho oferecido contém a resposta e é curto', () => {
  const fs = require('node:fs'), path = require('node:path'), S = require('../../assets/core/sombra.js'), ler = f => JSON.parse(fs.readFileSync(path.join(__dirname, '../../data', f), 'utf8'));
  let n = 0;
  for (const a of ler('curso.json').aulas) {
    let ls; try { ls = ler(`legendas/${a.video.id}.json`); } catch (e) { continue; }
    for (const e of a.exercicios) {
      const d = L.doExercicio(ls, e); if (!d) continue; n++;
      assert.ok(d.cobre >= .75 && d.fim > d.ini && d.fim - d.ini < 20, `${a.id} ${e.id}`);
      if (e.tipo === 'lacuna' || e.tipo === 'escolha') assert.ok([].concat(e.resposta).some(r => ` ${S.norm(d.en)} `.includes(` ${S.norm(r)} `)), e.id);
    }
  }
  assert.ok(n >= 25, `só ${n}`);
});
