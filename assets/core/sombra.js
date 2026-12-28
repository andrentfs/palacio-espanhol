/* Palácio do Espanhol — sombra: repetir a frase logo depois do professor (ADR 0042).
   - trechos: as frases curtas do vídeo de uma aula, com começo e fim;
   - comparar: o que o aluno disse × a frase esperada, palavra por palavra;
   - registro por dia e por aula, em `estado.sombra`. Só números: o áudio nunca é guardado.
   Não cria evidência nem muda a agenda do FSRS: o reconhecedor erra, e pronunciar não é saber a regra. Funções puras. */
(function (raiz, nome, fabrica) {
  const m = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'sombra', function (raiz) {
  const legenda = () => (typeof module === 'object' && module.exports) ? require('./legenda.js') : raiz.Palacio.legenda;
  /* ---------- texto ---------- */
  const UN = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'.split(' ');
  const DEZ = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  const CEM = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
  function extenso(n) {
    if (n < 30) return UN[n];
    if (n < 100) return DEZ[Math.floor(n / 10)] + (n % 10 ? ' y ' + UN[n % 10] : '');
    if (n === 100) return 'cien';
    if (n < 1000) return CEM[Math.floor(n / 100)] + (n % 100 ? ' ' + extenso(n % 100) : '');
    if (n < 1e6) { const k = Math.floor(n / 1000); return (k === 1 ? 'mil' : extenso(k) + ' mil') + (n % 1000 ? ' ' + extenso(n % 1000) : ''); }
    return String(n);
  }
  const semAcento = s => s.normalize('NFD').replace(/([aeiou])[\u0301\u0308]/g, '$1').normalize('NFC');
  /** Minúsculas, sem acento nem pontuação, números por extenso (o reconhecedor escreve "6:30" e "10"). */
  function norm(s) {
    return semAcento(String(s == null ? '' : s).toLowerCase())
      .replace(/\b(\d{1,2})[:.](\d{2})\b(?!\d)/g, (_, h, m) => ` ${extenso(+h)}${+m === 0 ? '' : +m === 30 ? ' y media' : +m === 15 ? ' y cuarto' : ' y ' + extenso(+m)} `)
      .replace(/\d+/g, d => d.length > 6 ? ` ${d.split('').map(x => UN[+x]).join(' ')} ` : ` ${extenso(+d)} `)
      .replace(/[^a-zñ0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  // o reconhecedor troca letras que soam iguais: vaca/baca, hola/ola, calle/caye; e escolhe entre un, una e uno
  const som = w => (w === 'una' || w === 'uno' ? 'un' : w.replace(/^h/, '').replace(/v/g, 'b').replace(/ll/g, 'y').replace(/z(?=[ei])/g, 'c'));
  function distancia(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 2;
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
    return p[b.length];
  }
  const nota = (a, b) => som(a) === som(b) ? 2 : a.length >= 5 && b.length >= 4 && distancia(a, b) === 1 ? 1 : 0;

  /** Alinha a frase esperada com a ouvida. palavras: [{ w, r: 2 certa | 1 quase | 0 faltou }], score de 0 a 100. */
  function comparar(alvo, ouvido) {
    const originais = String(alvo).split(/\s+/).filter(x => norm(x)), t = [], dono = [];
    originais.forEach((o, i) => norm(o).split(' ').forEach(w => { t.push(w); dono.push(i); }));     // "8:15" vira quatro palavras de um dono só
    const h = norm(ouvido).split(' ').filter(Boolean);
    // Não deixar o alinhamento ignorar os minutos em "a las seis y media".
    const minutos = (palavras, i) => palavras[i + 1] === 'y' && /^(media|cuarto)$/.test(palavras[i + 2]) ? palavras[i + 2] : '';
    const compararEm = (i, j) => {
      if (i > 0 && (t[i - 1] === 'las' || t[i - 1] === 'la') && UN.includes(t[i]) && minutos(t, i) !== minutos(h, j)) return 0;
      return nota(t[i], h[j]);
    };
    const M = Array.from({ length: t.length + 1 }, () => Array(h.length + 1).fill(0));
    for (let i = t.length - 1; i >= 0; i--) for (let j = h.length - 1; j >= 0; j--) { const x = compararEm(i, j); M[i][j] = Math.max(M[i + 1][j], M[i][j + 1], x ? M[i + 1][j + 1] + x : 0); }
    const n = Array(t.length).fill(0), r = originais.map(() => 2);
    for (let i = 0, j = 0; i < t.length && j < h.length;) {
      const x = compararEm(i, j);
      if (x && M[i][j] === M[i + 1][j + 1] + x) { n[i] = x; i++; j++; } else if (M[i + 1][j] >= M[i][j + 1]) i++; else j++;
    }
    n.forEach((x, i) => { r[dono[i]] = Math.min(r[dono[i]], x); });
    return { score: t.length ? Math.round(100 * n.reduce((a, b) => a + b, 0) / (2 * t.length)) : 0, palavras: originais.map((w, i) => ({ w, r: r[i] })) };
  }
  /** O reconhecedor devolve várias hipóteses: vale a melhor. */
  function melhor(alvo, hipoteses) {
    let b = null;
    for (const h of [].concat(hipoteses)) { if (!h) continue; const c = comparar(alvo, h); if (!b || c.score > b.score) b = { ...c, ouvido: h }; }
    return b || { ...comparar(alvo, ''), ouvido: '' };
  }

  /* ---------- trechos ---------- */
  const POR_AULA = 6, MARGEM = 0.25, MARGEM_FIM = 0.4, AFASTAMENTO = 8, POUCAS = 3, SOBRA = 3.5;
  const VAZIAS = new Set('yo tu el ella usted nosotros ellos ellas la los las lo un una unos unas a al de del en y e o u que se me te le nos os les es son soy esta estan mi mis su sus muy no con por para como si'.split(' '));
  const uteis = t => norm(t).split(' ').filter(w => w && !VAZIAS.has(w));
  const aspasFechadas = t => (t.match(/["“”]/g) || []).length % 2 === 0;      // aspas abertas: a legenda cortou a frase no meio
  // tradução que começa em minúscula é resto da frase anterior; endereço de site não se repete em voz alta
  const inteira = (en, pt) => aspasFechadas(en) && !/^[a-zà-ú]/.test(String(pt || '').trim()) && !/www\.|\.com\b|\bsuscr|únete|inscríbete|aprende español con/i.test(en);
  /** Frase inteira, curta o bastante para repetir de uma vez: de 4 a 12 palavras e de 1,5 a 7 s. */
  function serve(l) {
    const en = String(l[3] || '').trim(), n = en.split(/\s+/).length, d = l[2] - l[1];
    return n >= 4 && n <= 12 && d >= 1.5 && d <= 7 && /^["“'¿¡]*[A-ZÁÉÍÓÚÑ]/.test(en) && /[.?!]["”']?$/.test(en) && !/[[\]♪<>]|\.\.\.|…/.test(en) && inteira(en, l[4]);
  }
  /**
   * Até 6 trechos da aula, na ordem do vídeo: os do ditado (já escolhidos à mão) e, para completar, frases da legenda que
   * mostram a regra da aula. Sem nenhum, os exemplos da aula, para a voz do navegador ler (vid null).
   */
  function trechos(aula, doDitado, linhas) {
    const vocab = new Set(uteis([...(aula.regra || []).flat(), ...(aula.exemplos || [])].join(' '))), vid = aula.video && aula.video.id;
    const dd = (doDitado || []).filter((t, i, ts) => t.vid === vid && inteira(t.en, t.pt) && ts.findIndex(x => norm(x.en) === norm(t.en)) === i), certas = dd.filter(t => !t.folga);
    // as que tocam certinho; com menos de três, também as que têm um pouco de outra frase junto (a tela avisa)
    const out = (certas.length >= POUCAS ? certas : dd).slice(0, POR_AULA).map(t => ({ en: t.en, pt: t.pt || '', vid, ini: t.ini, fim: t.fim, ...(t.folga ? { folga: true } : {}) }));
    const vistos = new Set(out.map(t => norm(t.en)));
    const completar = (cs, ate) => {
      const cand = cs.filter(x => serve(x.l)).map(({ l, ini, fim, folga }, i) => {
        const ws = new Set(uteis(l[3])); let k = 0; for (const w of ws) if (vocab.has(w)) k++;
        return { i, n: k / Math.sqrt(3 + ws.size), t: { en: l[3].trim(), pt: l[4] || '', vid, ini: Math.max(0, +(ini - MARGEM).toFixed(2)), fim: +(fim + MARGEM_FIM).toFixed(2), ...(folga ? { folga: true } : {}) } };
      }).sort((a, b) => b.n - a.n || a.i - b.i);
      for (const { t } of cand) {
        if (out.length >= ate) break;
        if (vistos.has(norm(t.en)) || out.some(o => Math.abs(o.ini - t.ini) < AFASTAMENTO)) continue;
        vistos.add(norm(t.en)); out.push(t);
      }
    };
    completar(legenda().exatos(linhas || []).map(l => ({ l, ini: l[1], fim: l[2] })), POR_AULA);
    // poucas frases com tempo certo: vale tocar o bloco em que a frase está, com até 3,5 s de sobra de cada lado; cortar, nunca
    if (out.length < POUCAS) completar((linhas || []).filter(l => l[5] && l[1] - l[5][0] <= SOBRA && l[5][1] - l[2] <= SOBRA).map(l => ({ l, ini: l[5][0], fim: l[5][1], folga: true })), POR_AULA);
    if (out.length) return out.sort((a, b) => a.ini - b.ini);
    return (aula.exemplos || []).map((en, i) => ({ en, pt: (aula.exemplos_pt || [])[i] || '', vid: null, ini: 0, fim: 0 }));
  }
  /** Segundos em que o professor fala, sem a margem do corte. */
  const duracao = t => Math.max(0.6, t.fim - t.ini - MARGEM - MARGEM_FIM);

  /* ---------- registro ---------- */
  const MAX = 1e6;
  const OBJ = x => !!x && typeof x === 'object' && !Array.isArray(x), INT = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
  const DIA = k => /^\d{4}-\d{2}-\d{2}$/.test(k) && !isNaN(Date.parse(k));
  const valido = s => OBJ(s) && s.v === 1 && OBJ(s.dias) && OBJ(s.aulas)
    && Object.entries(s.dias).every(([k, n]) => DIA(k) && INT(n, MAX))
    && Object.entries(s.aulas).every(([k, a]) => /^[1-9]\d{0,3}$/.test(k) && OBJ(a) && INT(a.n, MAX) && INT(a.melhor, 100) && typeof a.t === 'string' && !isNaN(Date.parse(a.t)));
  /** Uma frase dita em voz alta. `score` só existe quando o navegador reconheceu a fala. */
  function registrar(estado, { dia, aula, score = null }, agora) {
    const s = estado.sombra ||= { v: 1, dias: {}, aulas: {} };
    s.dias[dia] = (s.dias[dia] || 0) + 1;
    const a = s.aulas[aula] || { n: 0, melhor: 0 };
    return (s.aulas[aula] = { n: a.n + 1, melhor: Math.max(a.melhor, score || 0), t: agora });
  }
  const doDia = (estado, dia) => (estado.sombra && estado.sombra.dias[dia]) || 0;
  const total = estado => Object.values((estado.sombra && estado.sombra.dias) || {}).reduce((a, b) => a + b, 0);

  return { POR_AULA, extenso, norm, som, comparar, melhor, trechos, duracao, valido, registrar, doDia, total };
});
