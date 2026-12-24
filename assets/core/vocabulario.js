/* Palácio do Espanhol — vocabulario: tocar numa palavra, ver a tradução e guardar com a frase em que ela apareceu (ADR 0038).
   Funções puras. O dicionário vem de data/dicionario.json (conteúdo próprio, forma base → tradução). As palavras guardadas
   ficam em `estado.vocab` com um cartão FSRS por palavra, separado dos cartões das aulas: errar uma palavra não mexe na
   agenda de nenhuma aula. A revisão pede a palavra dentro da frase do vídeo, nunca solta. */
(function (raiz, nome, fabrica) {
  const m = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'vocabulario', function (raiz) {
  const dep = n => (typeof module === 'object' && module.exports) ? require(`./${n}.js`) : raiz.Palacio[n];
  const MAX_ITENS = 3000, POR_SESSAO = 12;
  // forma flexionada -> base, quando a regra de sufixo não resolve
  const IRREGULARES = Object.freeze(Object.fromEntries(`ser:seré,seréis,soy,eres,es,somos,sois,son,era,eras,éramos,erais,eran,fuiste,fuimos,fuisteis,sea,seas,seamos,seáis,sean,sé,sido,siendo,sería,serías,seríamos,serían,será,serás,seremos,serán
estar:estoy,estás,está,estamos,estáis,están,esté,estés,estemos,estéis,estén
ir:vamos,vámonos,irás,iremos,iréis,irán,irías,irían,voy,vas,va,vais,van,vaya,vayas,vayamos,vayáis,vayan,iba,ibas,íbamos,ibais,iban,ve,vete,yendo,ido,id,fuera,fueras,fuéramos,fuerais,fueran,fuese,fueses,fuesen,irá,iré,iría
haber:he,has,ha,hemos,habéis,han,haya,hayas,hayamos,hayáis,hayan,había,hubo,hube,hubiera,hubieras,hubiéramos,hubierais,hubieran,hubiese,hubieses,hubiéramos,habrá,habré,habrás,habremos,habréis,habrán,habría,habrías,habríamos,habríais,habrían
hacer:hago,haz,hecho,hecha,hechos,hechas,hizo ver:veo,ves,ve,vemos,veis,ven,vea,veas,veamos,vean,visto,vista,vistos,vistas,vio,vi,vimos,visteis,vieron,viste,viendo,viera,vieran,veáis,verás,veremos,veía,veían,veíamos dar:doy,das,da,damos,dais,dan,di,dio,diste,dimos,dieron,dé,des,den,diera,dieras,dieran,dado,dada,dados,dadas,daba,daban,dabas,dando
saber:sé,sepa,sepas,sepamos,sepan caber:quepo,quepa oír:oímos,oís,oía,oigo,oyes,oye,oyen,oiga,oigas,oyó,oído,oyendo reír:río,ríe,ríen,ríes,riendo,rio,rió,rieron,reído caer:caigo,caiga traer:traigo,traiga valer:valgo,valga
decir:digo,dice,dices,dicen,diga,digas,digamos,digan,di,dicho,dicha,dichos,dije,dijo,diciendo poner:pon,puesto,puesta,puestas tener:ten venir:ven salir:sal
escribir:escrito,escrita,escritos,escritas abrir:abierto,abierta,abiertos,abiertas romper:roto,rota,rotos,rotas morir:muerto volver:vuelto,vuelta devolver:devuelto cubrir:cubierto descubrir:descubierto,descubierta resolver:resuelto describir:descrito freír:frito satisfacer:satisfecho,satisfecha,satisface,satisfaga
oler:huelo,hueles,huele,huelen,huela errar:yerra jugar:juego,juegas,juega,juegan,juegue,juegues,jueguen,juegas poder:puedo,puedes,puede,podemos,podéis,pueden,pueda,puedas,podamos,podáis,puedan soler:suele,sueles,suelen sentir:siento,siente,sientes,sienten`
    .split(/\s+/).flatMap(x => { const [b, fs] = x.split(':'); return fs.split(',').map(f => [f, b]); }).reverse()));      // na dúvida vale o primeiro verbo da lista
  // terminações do verbo (sem acento) -> grupos do infinitivo em que elas existem
  const FINS = [
    ['ar', 'o as a amos ais an e aste o asteis aron aba abas abamos abais aban are aras ara aremos areis aran aria arias ariamos ariais arian es emos eis en aramos arais ase ases asemos aseis asen ad ando ado ada ados adas'],
    ['er', 'o es e emos eis en i iste io imos isteis ieron ia ias iamos iais ian ere eras era eremos ereis eran eria erias eriamos eriais erian a as amos ais an iera ieras ieramos ierais ieran iese ieses iesemos ieseis iesen ed iendo ido ida idos idas yo yeron yendo yera yeran yese eron era eras eran eramos'],
    ['ir', 'o es e imos is en i iste io isteis ieron ia ias iamos iais ian ire iras ira iremos ireis iran iria irias iriamos iriais irian a as amos ais an iera ieras ieramos ierais ieran iese ieses iesemos ieseis iesen id iendo ido ida idos idas yo yeron yendo yera yeran eron era eras eran eramos yes ye yen ya yas yan yamos'],
  ].flatMap(([inf, fs]) => fs.split(' ').map(f => [f, inf])).sort((a, b) => b[0].length - a[0].length);
  // radicais irregulares: tuv(o) -> ten(er), dir(é) -> dec(ir)
  const RADICAIS = Object.freeze({ tuv: 'ten', teng: 'ten', tien: 'ten', tendr: 'ten', estuv: 'est', anduv: 'and', pud: 'pod', podr: 'pod', pus: 'pon', pong: 'pon', pondr: 'pon', sup: 'sab', sabr: 'sab', quis: 'quer', querr: 'quer', hic: 'hac', hag: 'hac', har: 'hac', haz: 'hac', vin: 'ven', veng: 'ven', vien: 'ven', vendr: 'ven', dij: 'dec', dig: 'dec', dir: 'dec', dic: 'dec',
    traj: 'tra', traig: 'tra', caig: 'ca', salg: 'sal', saldr: 'sal', valg: 'val', valdr: 'val', cabr: 'cab', cup: 'cab', oig: 'o', hub: 'hab', habr: 'hab', cay: 'ca', le: 'le', cre: 'cre' });
  const ADJETIVOS = new Set('limpio seco completo activo fijo solo bajo lleno sano corto junto extraño loco primero tercero'.split(' '));
  const PRONOME = /^(.{2,}?)(?:(?:me|te|se|nos|os)(?:lo|la|los|las|le|les)|me|te|se|nos|os|lo|la|los|las|le|les)$/;

  const limpar = p => String(p).normalize('NFC').toLowerCase();
  const semAcento = s => s.normalize('NFD').replace(/([aeiou])[\u0301\u0308]/g, '$1').normalize('NFC');      // tira ´ e ¨, mantém o ñ
  /** Quebra a frase em pedaços tocáveis (palavras) e o resto (espaço, pontuação), sem perder nada do texto. */
  function dividir(texto) {
    const r = [], re = /\d[\d\p{L}]*|\p{L}+/gu;      // 1º e 90s ficam inteiros e não são palavra
    let m, fim = 0;
    const t = String(texto);
    while ((m = re.exec(t))) { if (m.index > fim) r.push({ t: t.slice(fim, m.index), palavra: false }); r.push({ t: m[0], palavra: !/^\d/.test(m[0]) }); fim = m.index + m[0].length; }
    if (fim < t.length) r.push({ t: t.slice(fim), palavra: false });
    return r;
  }

  const tem = (dic, k) => Object.prototype.hasOwnProperty.call(dic, k);
  /** Infinitivos possíveis de um radical: desfaz a troca de vogal (pued- → pod-) e de grafia (busqu- → busc-). */
  function infinitivos(rad, inf) {
    const rs = [rad], g = (re, por) => { for (const r of [...rs]) if (re.test(r)) rs.push(r.replace(re, por)); };
    if (inf === 'ar') { g(/qu$/, 'c'); g(/gu$/, 'g'); g(/c$/, 'z'); } else { g(/zc$/, 'c'); g(/uj$/, 'uc'); g(/j$/, 'g'); g(/z$/, 'c'); g(/g$/, 'gu'); g(/y$/, ''); }
    g(/ie(?=(?:[^aeiou]+|gu|qu)$)/, 'e'); g(/ue(?=(?:[^aeiou]+|gu|qu)$)/, 'o'); if (inf === 'ir') { g(/i(?=(?:[^aeiou]+|gu|qu)$)/, 'e'); g(/u(?=[^aeiou]+$)/, 'o'); }
    return rs.flatMap(r => [r + inf, ...(inf === 'ir' ? [r + 'ír'] : [])]);
  }
  /** Candidatas à forma base, da mais provável para a menos. O dicionário decide qual existe. */
  function bases(p, fundo = 0) {
    const c = [], s = semAcento(p), irr = tem(IRREGULARES, p) ? [IRREGULARES[p]] : [];
    // fijaos, sentaos: imperativo de vosotros com o pronome
    if (/[ae]os$/.test(p)) c.push(p.slice(0, -2) + 'r', p.slice(0, -2) + 'rse');
    if (/ces$/.test(p)) c.push(p.slice(0, -3) + 'z');
    if (/[^aeiouáéíóú]es$|[íú]es$/.test(p)) { const w = p.slice(0, -2); c.push(w, w.replace(/([aeiou])(?=[ns]$)/, v => 'áéíóú'['aeiou'.indexOf(v)]), semAcento(w)); }
    if (/s$/.test(p)) c.push(p.slice(0, -1));
    // feminino: "nueva" é de nuevo, mas "usa" é de usar e não de uso; quando existem os dois, vale o verbo, menos nestes adjetivos
    const fem = /as?$/.test(p) ? p.replace(/as?$/, '') : '', FEM = fem && [fem + 'o', fem, fem.replace(/o(?=[nrs]$)/, 'ó').replace(/e(?=s$)/, 'é').replace(/a(?=n$)/, 'á')];
    if (fem && (ADJETIVOS.has(fem + 'o') || /[ai]d$/.test(fem))) c.push(fem + 'o');
    // verbo
    for (const [f, inf] of FINS) {
      if (!s.endsWith(f)) continue;
      const rad = s.slice(0, s.length - f.length);
      // supong- → supon-, obtuv- → obten-: o radical irregular pode ter prefixo
      for (let k = 0; k <= Math.max(0, rad.length - 3); k++) { const r = rad.slice(k); if (tem(RADICAIS, r)) { for (const i of ['er', 'ir', 'ar']) c.push(rad.slice(0, k) + RADICAIS[r] + i, rad.slice(0, k) + RADICAIS[r] + 'ír'); break; } }
      const comTil = p.slice(0, p.length - f.length);                 // ñ e ü continuam no radical
      if (rad.length >= 2) c.push(...infinitivos(comTil, inf), ...infinitivos(rad, inf));
    }
    if (fem) c.push(...FEM);
    // dímelo, levantarse, comprándolo: tira os pronomes colados
    const m = fundo < 1 && PRONOME.exec(p);
    if (m) {
      const v = m[1], w = semAcento(v), curto = /^(?:di|da|de|ve)$/.test(w);
      if (w === 'di') c.unshift('decir'); else if (curto || /^(?:haz|pon|ten|ven|sal)$/.test(w)) c.unshift(...bases(w, fundo + 1));
      if (v.length >= 3) for (const x of new Set([v, w])) { if (/[aeií]r$/.test(x)) { if (!/^l/.test(p.slice(v.length))) c.unshift(x + 'se'); c.push(x); } c.push(x, ...bases(x, fundo + 1)); }
    }
    if (/mente$/.test(p)) { const a = p.slice(0, -5); c.push(a, a.replace(/a$/, 'o')); }
    if (/[ií]sim[oa]s?$/.test(p)) { const a = p.replace(/[ií]sim[oa]s?$/, ''); c.push(a + 'o', a + 'e', a, a.replace(/qu$/, 'c') + 'o'); }
    if (/[ieu]t[oa]s?$/.test(p) && /(?:c|)it[oa]s?$/.test(p)) { const a = p.replace(/c?it[oa]s?$/, ''); c.push(a + 'o', a + 'a', a + 'e', a, a.replace(/qu$/, 'c') + 'o', a.replace(/qu$/, 'c') + 'a'); }
    if (fem) c.push(fem + 'e');                                       // jefa, presidenta
    return [...new Set([...irr, ...c.filter(x => x.length > 2)])].filter(x => x !== p);
  }
  /** @returns {{forma, base, traducao}|null} null = não está no dicionário (a tela mostra só a frase traduzida). */
  function procurar(dic, palavra) {
    const p = limpar(palavra);
    if (!p || !dic) return null;
    if (tem(dic, p)) return { forma: p, base: p, traducao: dic[p] };
    for (const b of bases(p)) if (tem(dic, b)) return { forma: p, base: b, traducao: dic[b] };
    return null;
  }

  /* ---------- palavras guardadas ---------- */
  const OBJ = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const TXT = (x, n) => typeof x === 'string' && x.length <= n;
  const INT = (n, min = 0) => Number.isInteger(n) && n >= min;
  const chaveValida = k => /^[a-záéíóúüñ]+$/.test(k) && k.length <= 40;
  function itemValido(i) {
    if (!OBJ(i)) return false;
    const c = i.cartao;
    return TXT(i.pt, 200) && TXT(i.en, 600) && TXT(i.enPt, 800) && TXT(i.forma, 40) && !!i.forma && dep('estado').ISO(i.criada) && INT(i.n) && INT(i.erros) && (i.ultima === null || dep('estado').ISO(i.ultima)) &&
      (i.aula === null || INT(i.aula, 1)) && (i.vid === null || (TXT(i.vid, 20) && Number.isFinite(i.ini) && Number.isFinite(i.fim) && i.fim > i.ini)) &&
      (c === null || (OBJ(c) && dep('estado').ISO(c.dueAt) && Number.isFinite(c.stability)));
  }
  const valido = v => OBJ(v) && v.v === 1 && OBJ(v.itens) && Object.keys(v.itens).length <= MAX_ITENS && Object.entries(v.itens).every(([k, i]) => chaveValida(k) && itemValido(i));

  const itens = estado => (estado.vocab && estado.vocab.itens) || {};
  const guardada = (estado, base) => tem(itens(estado), base);
  /** Guarda a palavra com a frase de origem. Já guardada: não muda nada. Devolve 'nova', 'ja' ou 'cheio'. */
  function guardar(estado, { base, forma, traducao, en = '', enPt = '', aula = null, vid = null, ini = null, fim = null }, agoraIso) {
    const v = estado.vocab ||= { v: 1, itens: {} };
    if (!chaveValida(base)) throw new Error(`palavra inválida: ${base}`);
    if (tem(v.itens, base)) return 'ja';
    if (Object.keys(v.itens).length >= MAX_ITENS) return 'cheio';
    v.itens[base] = { forma: limpar(forma || base), pt: String(traducao || '').slice(0, 200), en: String(en).slice(0, 600), enPt: String(enPt || '').slice(0, 800), aula, vid, ini, fim, criada: agoraIso, cartao: null, n: 0, erros: 0, ultima: null };
    return 'nova';
  }
  function remover(estado, base) { if (!guardada(estado, base)) return false; delete estado.vocab.itens[base]; return true; }

  const disponivel = (i, agora) => (i.cartao ? Date.parse(i.cartao.dueAt) <= agora.getTime() : dep('tempo').diaLocal(i.criada) < dep('tempo').diaLocal(agora));
  /** Palavras a revisar agora: vencidas (mais antigas primeiro) e depois as novas, a partir do dia seguinte. */
  function fila(estado, agora, limite = POR_SESSAO) {
    const venc = [], novas = [];
    for (const [k, i] of Object.entries(itens(estado))) if (disponivel(i, agora)) (i.cartao ? venc : novas).push([k, i]);
    venc.sort((a, b) => a[1].cartao.dueAt.localeCompare(b[1].cartao.dueAt) || a[0].localeCompare(b[0]));
    novas.sort((a, b) => a[1].criada.localeCompare(b[1].criada) || a[0].localeCompare(b[0]));
    return [...venc, ...novas].slice(0, limite).map(x => x[0]);
  }
  /** Treino livre: as mais erradas e as vistas há mais tempo. Não muda a agenda. */
  const livre = (estado, limite = POR_SESSAO) => Object.entries(itens(estado))
    .sort((a, b) => b[1].erros - a[1].erros || (a[1].ultima || '').localeCompare(b[1].ultima || '') || a[0].localeCompare(b[0])).slice(0, limite).map(x => x[0]);
  function resumo(estado, agora) {
    let agoraN = 0, proxima = null;
    const t = Object.values(itens(estado));
    for (const i of t) { if (disponivel(i, agora)) agoraN++; else if (i.cartao && (!proxima || i.cartao.dueAt < proxima)) proxima = i.cartao.dueAt; }
    return { total: t.length, disponiveis: agoraN, proxima, amanha: t.filter(i => !i.cartao && !disponivel(i, agora)).length };
  }

  const escapar = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /** A frase com a palavra escondida: { antes, depois } ou null se não der para esconder. */
  function lacuna(i) {
    const m = new RegExp(`(^|[^\\p{L}])(${escapar(i.forma)})(?!\\p{L})`, 'iu').exec(i.en);
    if (!m) return null;
    const ini = m.index + m[1].length;
    return { antes: i.en.slice(0, ini), depois: i.en.slice(ini + m[2].length) };
  }
  /** 'certa', 'quase' (a palavra certa em outra forma: ir por fui) ou 'errada'. */
  function conferir(base, i, resposta) {
    const r = limpar(resposta).trim(), a = semAcento(r);
    // o teclado do aluno pode não ter acento: "esta" por "está" vale, porque a frase já mostra o sentido
    if (a === semAcento(i.forma) || (!lacuna(i) && a === semAcento(base))) return 'certa';
    return a === semAcento(base) || bases(r).includes(base) ? 'quase' : 'errada';
  }
  /** Nota FSRS do cartão da palavra: certa de primeira = Bom; certa na segunda = Difícil; senão, Errei. */
  const nota = tentativas => (tentativas[0] === true ? 3 : tentativas[1] === true ? 2 : 1);
  function aplicar(estado, base, cartao, notaFsrs, agoraIso) {
    const i = itens(estado)[base]; if (!i) return;
    if (cartao) i.cartao = cartao;
    i.n++; i.ultima = agoraIso; if (notaFsrs === 1) i.erros++;
  }

  return { MAX_ITENS, POR_SESSAO, dividir, bases, procurar, valido, itemValido, chaveValida, itens, guardada, guardar, remover, fila, livre, resumo, lacuna, conferir, nota, aplicar };
});
