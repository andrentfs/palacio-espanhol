/* Palácio do Espanhol — fala: núcleo da área Falar (ADR 0035), sem DOM.
   - comparar: o que o aluno disse × a frase esperada, palavra por palavra;
   - avaliarTurno: a resposta em uma conversa cumpre o objetivo? (chaves, não frase decorada);
   - baralho de frases para dizer de memória, com intervalos crescentes;
   - registro do que foi falado (por dia, por conversa, por som, por minuto falado). Só texto e números:
     o áudio nunca é guardado. */
(function (raiz, nome, fabrica) {
  const m = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'fala', function (raiz) {
  const dep = n => (typeof module === 'object' && module.exports) ? require(`./${n}.js`) : raiz.Palacio[n];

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
  const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  /** Minúsculas, sem acento nem pontuação, números por extenso (o reconhecedor escreve "6:30" e "10"). */
  function norm(s) {
    return semAcento(String(s == null ? '' : s).toLowerCase())
      .replace(/\b(\d{1,2})[:.](\d{2})\b(?!\d)/g, (_, h, m) => ` ${extenso(+h)}${+m === 0 ? '' : +m === 30 ? ' y media' : +m === 15 ? ' y cuarto' : ' y ' + extenso(+m)} `)
      .replace(/\d+/g, d => d.length > 6 ? ` ${d.split('').map(x => UN[+x]).join(' ')} ` : ` ${extenso(+d)} `)
      .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function distancia(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
    return p[b.length];
  }
  const UNOS = new Set(['un', 'una', 'uno']);
  // o reconhecedor troca letras que soam iguais: vaca/baca, hola/ola, calle/caye
  const som = w => w.replace(/^h/, '').replace(/v/g, 'b').replace(/ll/g, 'y').replace(/z(?=[ei])/g, 'c');
  const igual = (a, b) => a === b || som(a) === som(b) || (UNOS.has(a) && UNOS.has(b));
  const quase = (a, b) => a.length >= 5 && b.length >= 4 && distancia(a, b) === 1;

  /** Alinha a frase esperada com a ouvida. palavras: [{ w, r: 2 certa | 1 quase | 0 faltou }], score 0–100. */
  function comparar(alvo, ouvido) {
    const originais = String(alvo).split(/\s+/).filter(x => norm(x));
    // cada palavra original pode virar mais de uma ("6:30"): guarda de quem veio
    const t = [], dono = []; originais.forEach((o, i) => norm(o).split(' ').forEach(w => { t.push(w); dono.push(i); }));
    const h = norm(ouvido).split(' ').filter(Boolean);
    const v = (a, b) => igual(a, b) ? 2 : quase(a, b) ? 1 : 0;
    const M = Array.from({ length: t.length + 1 }, () => Array(h.length + 1).fill(0));
    for (let i = t.length - 1; i >= 0; i--) for (let j = h.length - 1; j >= 0; j--) { const x = v(t[i], h[j]); M[i][j] = Math.max(M[i + 1][j], M[i][j + 1], x ? M[i + 1][j + 1] + x : 0); }
    const r = originais.map(() => 2), nota = Array(t.length).fill(0);
    for (let i = 0, j = 0; i < t.length && j < h.length;) {
      const x = v(t[i], h[j]);
      if (x && M[i][j] === M[i + 1][j + 1] + x) { nota[i] = x; i++; j++; } else if (M[i + 1][j] >= M[i][j + 1]) i++; else j++;
    }
    nota.forEach((x, i) => { r[dono[i]] = Math.min(r[dono[i]], x); });
    const soma = nota.reduce((a, b) => a + b, 0);
    return { score: t.length ? Math.round(100 * soma / (2 * t.length)) : 0, palavras: originais.map((w, i) => ({ w, r: r[i] })) };
  }
  /** O reconhecedor devolve várias hipóteses: vale a melhor. */
  function melhor(alvos, hipoteses) {
    let b = null;
    for (const a of [].concat(alvos)) for (const h of [].concat(hipoteses)) { if (!h) continue; const c = comparar(a, h); if (!b || c.score > b.score) b = { ...c, alvo: a, ouvido: h }; }
    return b || { score: 0, palavras: [], alvo: [].concat(alvos)[0], ouvido: '' };
  }

  /* ---------- conversas ---------- */
  const NUMS = new Set(['un', 'una', ...UN.slice(0, 16)]);
  function temChave(alt, frase) {
    if (alt.startsWith('num:')) return frase.split(' ').filter(w => NUMS.has(w)).length >= +alt.slice(4) || digitos(frase) >= +alt.slice(4);
    const pref = alt.endsWith('*'), a = pref ? alt.slice(0, -1) : alt;
    return pref ? (' ' + frase).includes(' ' + a) : (` ${frase} `).includes(` ${a} `);
  }
  // "seiscientos doce trescientos cuarenta y cinco": conta o equivalente em algarismos
  function digitos(frase) {
    let n = 0;
    for (const w of frase.split(' ')) { if (/^(cien|ciento|[a-z]+cientos|quinientos)$/.test(w)) n += 1; else if (DEZ.includes(w) && w) n += 1; else if (UN.includes(w)) n += UN.indexOf(w) > 9 ? 2 : 1; }
    return n;
  }
  /** Cumpriu o objetivo? ok = todas as chaves (em alguma hipótese) ou frase muito parecida com um modelo. */
  function avaliarTurno(turno, hipoteses) {
    const hs = [].concat(hipoteses).filter(x => x && x.trim());
    let b = { ok: false, tem: 0, ouvido: hs[0] || '' };
    for (const h of hs) {
      const f = norm(h), tem = turno.chaves.filter(g => g.some(a => temChave(a, f))).length;
      if (tem > b.tem) b = { ok: tem === turno.chaves.length, tem, ouvido: h };
      if (b.ok) break;
    }
    const m = melhor(turno.modelos, b.ouvido);
    return { ok: b.ok || m.score >= 85, tem: b.tem, total: turno.chaves.length, ouvido: b.ouvido, parecido: m.score, modelo: m.alvo };
  }

  /* ---------- estado ---------- */
  const vazia = () => ({ v: 1, dias: {}, cartoes: {}, conversas: {}, sons: {}, minutos: [] });
  const OBJ = x => !!x && typeof x === 'object' && !Array.isArray(x), INT = x => Number.isInteger(x) && x >= 0;
  const DIA = x => /^\d{4}-\d{2}-\d{2}$/.test(x), ISO = x => typeof x === 'string' && !isNaN(Date.parse(x));
  function valido(f) {
    return OBJ(f) && f.v === 1 && OBJ(f.dias) && OBJ(f.cartoes) && OBJ(f.conversas) && OBJ(f.sons) && Array.isArray(f.minutos)
      && Object.entries(f.dias).every(([k, d]) => DIA(k) && OBJ(d) && INT(d.n) && INT(d.s))
      && Object.values(f.cartoes).every(c => OBJ(c) && INT(c.caixa) && c.caixa < CAIXAS.length && ISO(c.vence) && INT(c.n) && INT(c.erros))
      && Object.values(f.conversas).every(c => OBJ(c) && INT(c.n) && INT(c.estrelas) && c.estrelas <= 3 && ISO(c.t))
      && Object.values(f.sons).every(c => OBJ(c) && INT(c.ouvir) && INT(c.dizer) && ISO(c.t))
      && f.minutos.every(m => OBJ(m) && ISO(m.t) && INT(m.tema) && INT(m.seg) && INT(m.palavras) && INT(m.diferentes));
  }
  const de = estado => (estado.fala && valido(estado.fala)) ? estado.fala : (estado.fala = vazia());

  /** Uma fala em voz alta (n) e o tempo falado em segundos (s), por dia. */
  function contar(estado, dia, { n = 1, s = 0 } = {}) { const d = (de(estado).dias[dia] ||= { n: 0, s: 0 }); d.n += n; d.s += Math.round(s); return d; }
  const META_DIA = 20;
  const doDia = (estado, dia) => (estado.fala && estado.fala.dias && estado.fala.dias[dia]) || { n: 0, s: 0 };
  /** Dias seguidos falando (hoje ainda sem fala não quebra a sequência). `anterior(dia)` devolve o dia de calendário anterior. */
  function sequencia(estado, hoje) {
    const tem = d => doDia(estado, d).n > 0;
    const ant = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };
    let d = tem(hoje) ? hoje : ant(hoje), n = 0;
    while (tem(d)) { n++; d = ant(d); }
    return n;
  }

  /* ---------- frases de memória ----------
     Intervalos em dias: acertou, sobe uma caixa; errou, volta para o começo e reaparece na mesma sessão. */
  const CAIXAS = [0, 1, 3, 7, 16, 35, 80];
  const NOVAS_POR_SESSAO = 6, SESSAO = 12;
  function responder(estado, id, ok, agora) {
    const f = de(estado), c = f.cartoes[id] || { caixa: 0, n: 0, erros: 0 };
    const caixa = ok ? Math.min(c.caixa + 1, CAIXAS.length - 1) : 0;
    const v = new Date(agora); v.setDate(v.getDate() + (ok ? CAIXAS[caixa] : 0)); if (ok) v.setHours(3, 0, 0, 0);
    return (f.cartoes[id] = { caixa, n: c.n + 1, erros: c.erros + (ok ? 0 : 1), vence: v.toISOString() });
  }
  /** Todas as frases disponíveis: exemplos das aulas concluídas (id "E:aula:i") e respostas das conversas feitas ("C:conversa:turno"). */
  function frases(estado, aulas, conversas) {
    const out = [], f = estado.fala || {};
    for (const a of aulas) {
      const s = estado.aulas[a.id];
      if (!s || !(s.status === 'concluido' || s.pratica)) continue;
      (a.exemplos_pt || []).forEach((pt, i) => { if (pt && a.exemplos[i] && a.exemplos[i].split(' ').length <= 12) out.push({ id: `E:${a.id}:${i}`, pt, es: [a.exemplos[i]], de: `Aula ${a.num}` }); });
    }
    for (const c of conversas || []) if (f.conversas && f.conversas[c.id]) c.turnos.forEach((t, i) => out.push({ id: `C:${c.id}:${i}`, pt: t.meta, es: t.modelos, de: c.titulo, turno: t }));
    return out;
  }
  /** Sessão: primeiro as vencidas (mais atrasadas antes), depois as novas (as mais recentes do curso antes). */
  function sessao(estado, todas, agora) {
    const c = (estado.fala && estado.fala.cartoes) || {}, t = new Date(agora).toISOString();
    const venc = todas.filter(x => c[x.id] && c[x.id].vence <= t).sort((a, b) => c[a.id].vence.localeCompare(c[b.id].vence));
    // novas: alterna entre as aulas mais recentes, para não vir a mesma aula inteira
    const grupos = new Map(); for (const x of todas) if (!c[x.id]) { const g = x.id.split(':').slice(0, 2).join(':'); (grupos.get(g) || grupos.set(g, []).get(g)).push(x); }
    const gs = [...grupos.values()].reverse(), novas = [];
    for (let k = 0; k < 8 && novas.length < NOVAS_POR_SESSAO; k++) for (const g of gs) if (g[k] && novas.length < NOVAS_POR_SESSAO) novas.push(g[k]);
    return [...venc.slice(0, SESSAO), ...novas].slice(0, SESSAO);
  }
  const vencidas = (estado, todas, agora) => { const c = (estado.fala && estado.fala.cartoes) || {}, t = new Date(agora).toISOString(); return todas.filter(x => c[x.id] && c[x.id].vence <= t).length; };
  const firmes = estado => Object.values((estado.fala && estado.fala.cartoes) || {}).filter(c => c.caixa >= 3).length;

  /* ---------- registros ---------- */
  /** estrelas: 1 concluída · 2 sem ver nenhuma resposta · 3 sem ver respostas e só de ouvido. Fica a melhor. */
  function estrelas({ dicas, soOuvido }) { return dicas ? 1 : soOuvido ? 3 : 2; }
  function registrarConversa(estado, id, r, agora) {
    const f = de(estado), a = f.conversas[id] || { n: 0, estrelas: 0 };
    return (f.conversas[id] = { n: a.n + 1, estrelas: Math.max(a.estrelas, estrelas(r)), t: agora });
  }
  function registrarSom(estado, id, { ouvir, dizer }, agora) {
    const f = de(estado), a = f.sons[id] || { ouvir: 0, dizer: 0 };
    return (f.sons[id] = { ouvir: Math.max(a.ouvir, ouvir | 0), dizer: Math.max(a.dizer, dizer | 0), t: agora });
  }
  /** Fluência simples: palavras, palavras por minuto e palavras diferentes. */
  function medir(texto, seg) {
    const ws = norm(texto).split(' ').filter(Boolean);
    return { palavras: ws.length, diferentes: new Set(ws).size, porMinuto: seg > 0 ? Math.round(ws.length * 60 / seg) : 0 };
  }
  function registrarMinuto(estado, tema, texto, seg, agora) {
    const m = medir(texto, seg), f = de(estado);
    const r = { t: agora, tema, seg: Math.round(seg), palavras: m.palavras, diferentes: m.diferentes };
    f.minutos.push(r); if (f.minutos.length > 200) f.minutos.splice(0, f.minutos.length - 200);
    return { ...r, porMinuto: m.porMinuto };
  }
  /** Por onde continuar: a conversa do dia do curso; se já foi feita, a primeira ainda não feita. */
  function proximaConversa(estado, conversas, dia) {
    const f = (estado.fala && estado.fala.conversas) || {};
    return conversas.find(c => c.id === dia && !f[c.id]) || conversas.find(c => !f[c.id]) || conversas.find(c => f[c.id].estrelas < 3) || conversas[0];
  }

  return { extenso, norm, comparar, melhor, temChave, avaliarTurno, vazia, valido, de, contar, doDia, META_DIA, sequencia, CAIXAS, SESSAO, responder, frases, sessao, vencidas, firmes, estrelas, registrarConversa, registrarSom, medir, registrarMinuto, proximaConversa };
});
