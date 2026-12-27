/* Palácio do Espanhol — tela da fala conectada (ADR 0049): a lista da trilha e a lição (regra e treino).
   Voz, microfone e meta de falas são os da área Falar. Nas frases que um professor do curso diz, "Ouvir" toca aquele trecho do vídeo.
   O player só aparece enquanto toca, como na Sombra (ADR 0041). Se o vídeo não abrir, quem lê é a voz do navegador. */
(window.Palacio = window.Palacio || {}).telaConectada = function criar(ctx) {
  const { $, esc, ICON, anunciar, app } = ctx, C = window.Palacio.conectada, F = window.Palacio.fala;
  const ST = () => ctx.estado(), curso = () => ctx.curso(), agora = () => new Date().toISOString();
  const rota = l => `conectada-${l.id}`;
  let L = null;                                       // a lição aberta

  /* ---------- lista ---------- */
  function lista() {
    const ls = C.licoes(curso()), vez = C.daVez(ST(), curso(), ctx.hoje()), n = ls.filter(l => C.feita(ST(), l.id)).length;
    const item = l => { const f = C.feita(ST(), l.id); return `<li><a class="cn-item${f ? ' ok' : ''}${l === vez ? ' hoje' : ''}" href="#${rota(l)}"><span class="badge">${f ? '✓' : l.id}</span><span><b>${esc(l.titulo)}</b><span class="muted small">${esc(l.regras[0].join(' → '))}</span></span><span class="small muted cn-quando">${f ? 'feita' : l === vez ? '<b class="tag">hoje</b>' : `depois da aula ${l.depois}`}</span></a></li>`; };
    app.innerHTML = `<section class="band hero"><div class="wrap"><a class="fl-voltar" href="#falar">← Falar</a><h1>Fala conectada</h1>
        <p class="lead">Por que você lê e entende, mas o nativo parece engolir as palavras? Porque ele junta uma na outra. Aqui você aprende a ouvir isso e a fazer igual.</p>
        <p><b>${n} de ${ls.length}</b> lições feitas. Elas aparecem no meio do curso, no máximo uma por dia. Você também pode abrir qualquer uma agora.</p>
        <div class="row">${vez ? `<a class="btn" href="#${rota(vez)}">Lição de hoje: ${esc(vez.titulo)}</a>` : ''}<a class="btn ghost" href="#prompts">Treinar com a IA</a></div></div></section>
      <section class="band"><div class="wrap cn-lista"><ul>${ls.map(item).join('')}</ul></div></section>`;
  }

  /* ---------- lição ---------- */
  const T = () => L.fila[L.i];
  const temVideo = l => l.frases.some(f => f.vid);
  const doProfessor = x => !!x && !!x.vid && !L.semVideo;
  function licao() {
    const l = L.l;
    app.innerHTML = `<section class="band cn"><div class="wrap">
      <a class="fl-voltar" href="#conectada">← Fala conectada</a><h1 id="cn-t" tabindex="-1">${esc(l.titulo)}</h1>
      <div class="cn-duas"><div class="panel cn-regra"><p>${esc(l.como)}</p><table><thead><tr><th scope="col">Escreve</th><th scope="col">Soa</th></tr></thead><tbody>${l.regras.map(([a, b]) => `<tr><td lang="es">${esc(a)}</td><td><b>${esc(b)}</b></td></tr>`).join('')}</tbody></table>
            <p class="small muted">${esc(l.aviso || 'A escrita do som é aproximada e mostra a fala natural. Se o professor falar devagar, ele pode separar mais: quem manda é o ouvido.')}</p></div>
        <div class="cn-treinar">${temVideo(l) ? `<div class="sb-palco" id="cn-palco"><div class="sb-video"><div id="cn-yt"></div></div><div class="sb-capa cn-capa" id="cn-capa"></div></div>` : ''}<div class="panel" id="cn-treino"></div></div>
        <div class="panel cn-ia"><h2>Treinar esta lição com a IA</h2><p>O pedido já leva a regra e as frases daqui. A IA pergunta, você responde, e no fim vocês conversam usando essas ligações.</p>${ctx.botoesIA(l.id)}</div></div></div></section>`;
    treino(); if (temVideo(l)) player();
  }

  /* ---------- o trecho do professor ---------- */
  function pintarCapa() {
    const c = $('#cn-capa'); if (!c || !L) return; $('#cn-palco').classList.toggle('tocando', L.tocando);
    const x = T(), prof = doProfessor(x), a = x && curso().aulas.find(y => y.video.id === x.vid);
    c.innerHTML = L.tocando || !x ? '' : `<button class="btn honey" data-act="cn-ouvir" ${prof && !L.pronto ? 'disabled' : ''}>${ICON.play} ${prof && !L.pronto ? 'Carregando o vídeo…' : prof ? 'Ouvir o professor' : 'Ouvir a frase'}</button>
      <button class="btn ghost small" data-act="cn-lento" ${prof && !L.pronto ? 'disabled' : ''}>Devagar</button>
      <span class="small">${prof ? `Trecho da aula ${a ? a.num : ''}` : L.semVideo && x.vid ? 'O vídeo não abriu aqui: quem lê é a voz do navegador.' : 'Nesta frase, quem lê é a voz do navegador.'}</span>`;
  }
  async function player() {
    const eu = L, cair = () => { if (L !== eu) return; clearInterval(eu.vig); eu.semVideo = true; eu.tocando = false; pintarCapa(); };
    if (ctx.noArtefato()) return cair();
    try { await ctx.ytPronto(); } catch (e) { return cair(); }
    if (L !== eu || !$('#cn-yt')) return;
    eu.player = new window.YT.Player('cn-yt', { videoId: eu.l.frases.find(f => f.vid).vid, width: '100%', height: '100%', playerVars: { controls: 0, rel: 0, playsinline: 1, disablekb: 1, fs: 0, cc_load_policy: 0, iv_load_policy: 3, origin: location.origin },
      events: { onReady: () => { if (L === eu) { eu.pronto = true; pintarCapa(); } }, onError: cair } });
  }
  function parar(ouviu) {
    if (!L || !L.tocando) return; clearInterval(L.vig); L.tocando = false;
    try { L.player.pauseVideo(); } catch (e) { /* saiu */ }
    if (ouviu) ctx.ouviu(ouviu); pintarCapa();
  }
  function tocarTrecho(x, taxa) {
    const eu = L, p = eu.player, t0 = Date.now(); let viu = false, parado = 0;
    parar(); eu.tocando = true; pintarCapa();
    try { p.loadVideoById({ videoId: x.vid, startSeconds: x.ini }); p.setPlaybackRate(taxa); } catch (e) { return parar(); }
    eu.vig = setInterval(() => {
      let t = 0, st = -1; try { t = p.getCurrentTime(); st = p.getPlayerState(); } catch (e) { /* saiu */ }
      if (st === 1 && !viu && t >= x.ini - 1.5 && t < x.fim) { viu = true; try { p.setPlaybackRate(taxa); } catch (e) { /* sem suporte */ } }     // trocar de vídeo pode voltar a velocidade para 1
      parado = viu && st === 2 ? parado + 1 : 0;
      if (viu && (t >= x.fim || st === 0 || parado > 3)) return parar((x.fim - x.ini) / taxa);
      if (!viu && Date.now() - t0 > 20000) { eu.semVideo = true; parar(); }                 // não tocou: daqui em diante, a voz do navegador
    }, 60);
  }
  const calar = () => { try { speechSynthesis.cancel(); } catch (e) { /* sem voz */ } };
  function ouvir(lento) {
    const x = T(); if (!x) return; if (L.mic) { L.mic.cancelar(); L.mic = null; treino(); } calar();
    if (!doProfessor(x)) { parar(); return ctx.falar().dizer(x.ler || x.en, { taxa: lento ? .6 : .95 }); }
    if (L.pronto) tocarTrecho(x, lento ? .75 : 1);
  }

  /* ---------- treino: ouvir e escrever, depois dizer ---------- */
  function treino(foco) {
    const box = $('#cn-treino'); if (!box) return;
    pintarCapa(); if (L.i >= L.fila.length) return fim(box);
    const x = T(), r = L.res, mic = ctx.falar().temMic(), vid = temVideo(L.l);
    const botoes = vid ? '' : `<div class="row"><button class="btn ${r ? 'ghost' : 'honey'}" data-act="cn-ouvir">${ICON.play} Ouvir</button><button class="btn ghost" data-act="cn-lento">Devagar</button></div>`;
    box.innerHTML = `<div class="pbar"><span><b>Treino</b></span><span class="small muted">Frase ${L.i + 1} de ${L.fila.length}</span></div><div class="meter"><i style="width:${Math.round(L.i / L.fila.length * 100)}%"></i></div>
      ${!r ? `<h2>Ouça e escreva</h2><p class="muted">Escreva a frase completa, do jeito normal. Pode ser sem acento.</p>${botoes}
        <form id="cn-form"><label class="sr-only" for="cn-texto">O que você ouviu, em espanhol</label><input id="cn-texto" class="wide" lang="es" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escreva o que ouviu">
          <div class="row"><button class="btn ${vid ? 'honey' : 'ghost'}" type="submit">Conferir</button><button class="fl-link" type="button" data-act="cn-ver">Não sei, me mostra</button></div></form>`
      : `<div class="fb ${r.ok ? 'ok' : 'no'}" id="cn-res"><b>${r.ok ? 'Isso.' : r.viu ? 'É esta:' : 'Quase.'}</b> ${r.ok || r.viu ? '' : `Você escreveu: <span lang="es">“${esc(r.dito)}”</span>`}</div>
        <p class="cn-frase" lang="es">${esc(x.en)}</p><p class="cn-som"><span class="small muted">soa</span> <b>${esc(x.som)}</b></p><p class="muted">${esc(x.pt)}</p>${botoes}
        <h2>Agora diga, sem parar entre as palavras</h2>
        ${L.dita ? `<p role="status"><b>${L.dita.score >= 80 ? 'Boa.' : 'Mais uma vez?'}</b> Entendi ${L.dita.score}% das palavras.</p>` : ''}
        <div class="row">${mic ? `<button class="btn ${L.dita ? 'ghost' : 'honey'}" data-act="cn-mic" id="cn-mic">${ICON.mic} ${L.dita ? 'Dizer de novo' : 'Falar'}</button>` : ''}<button class="btn ${mic && !L.dita ? 'ghost' : 'honey'}" data-act="cn-segue">${mic ? (L.i + 1 < L.fila.length ? 'Próxima frase' : 'Terminar') : 'Já repeti em voz alta'}</button></div>
        <p class="small muted" id="cn-parcial" role="status">${mic ? 'O microfone confere as palavras, não o seu sotaque.' : 'Este navegador não reconhece fala. No Chrome, o site confere o que você disse.'}</p>`}`;
    if (!r) $('#cn-form').onsubmit = e => { e.preventDefault(); const t = $('#cn-texto').value.trim(); if (!t) return $('#cn-texto').focus(); responder(t); };
    if (foco) { const e = $(foco); if (e) e.focus({ preventScroll: true }); }
  }
  function responder(dito) {
    const x = T(), m = dito ? C.conferir(x, dito) : { score: 0 }, ok = m.score >= 90;
    L.res = { ok, dito, viu: !dito };
    if (!x.volta) { if (ok) L.certas++; else L.fila.push({ ...x, volta: true }); }              // a que faltou volta uma vez, no fim
    treino('[data-act=cn-mic],[data-act=cn-segue]'); ouvir(); anunciar(ok ? 'Certo.' : `A frase é: ${x.en}`);
  }
  function falar() {
    const eu = L, x = T(), b = $('#cn-mic'); if (eu.mic) return eu.mic.parar(); parar(); calar();
    const txt = t => { const p = $('#cn-parcial'); if (p) p.textContent = t; }, FL = ctx.falar(), solta = () => { eu.mic = null; };
    b.innerHTML = `${ICON.stop} Parar`; txt('Ouvindo…');
    eu.mic = FL.ouvir({ parcial: txt,
      fim: r => { solta(); if (L !== eu || T() !== x) return; if (!r.hipoteses.length) { treino(); return $('#cn-parcial') && ($('#cn-parcial').textContent = FL.MOTIVO('no-speech')); }
        eu.dita = F.melhor([x.en].concat(x.ler || []), r.hipoteses); F.contar(ST(), ctx.hoje(), { n: 1, s: Math.min(r.seg, 30) }); ctx.gravar(); treino('[data-act=cn-segue]'); },
      erro: m => { solta(); if (L !== eu) return; treino(); txt(FL.MOTIVO(m)); } });
  }
  function segue() {
    if (!ctx.falar().temMic()) F.contar(ST(), ctx.hoje(), { n: 1 });
    if (L.mic) { L.mic.cancelar(); L.mic = null; }
    parar(); calar(); L.i++; L.res = L.dita = null;
    if (L.i >= L.fila.length) { C.registrar(ST(), L.l.id, { certas: L.certas, total: L.l.frases.length }, ctx.hoje(), agora()); ctx.gravar(); return treino('#cn-fim'); }
    ctx.gravar(); treino('#cn-texto'); ouvir();
  }
  function fim(box) {
    const prox = C.pendentes(ST(), curso())[0];
    box.innerHTML = `<h2 id="cn-fim" tabindex="-1">Lição feita</h2><p class="fl-placar"><b>${L.certas}</b> de ${L.l.frases.length} de ouvido, na primeira</p>
      <p>Estas frases entram nas suas frases de memória e na conversa com a IA.</p>
      <div class="row"><button class="btn ghost" data-act="cn-denovo">Treinar de novo</button><a class="btn honey" href="#conectada">Ver a trilha</a></div>
      ${prox ? `<p class="small muted">Próxima: ${esc(prox.titulo)}${C.liberada(ST(), curso(), prox) ? ', amanhã' : `, depois da aula ${prox.depois}`}.</p>` : '<p>Você terminou a trilha.</p>'}`;
  }
  const zerar = l => ({ fila: l.frases.slice(), i: 0, certas: 0, res: null, dita: null });

  /* ---------- rota e cliques ---------- */
  function sair() {
    if (!L) return; clearInterval(L.vig); if (L.mic) L.mic.cancelar(); calar();
    if (L.player) try { L.player.destroy(); } catch (e) { /* já saiu */ } L = null;
  }
  function render(h) {
    sair(); const m = /^conectada-(\d+)$/.exec(h), l = m && C.licoes(curso()).find(x => x.id === +m[1]);
    if (!l) return lista();
    L = { l, ...zerar(l), pronto: false, tocando: false, semVideo: false, vig: 0, player: null, mic: null }; licao();
  }
  function acao(act) {
    if (!L) return; const a = act.slice(3);
    if (a === 'ouvir') return ouvir();
    if (a === 'lento') return ouvir(true);
    if (a === 'ver') return responder('');
    if (a === 'mic') return falar();
    if (a === 'segue') return segue();
    if (a === 'denovo') { Object.assign(L, zerar(L.l)); treino('#cn-texto'); return ouvir(); }
  }
  return { render, acao, sair, tocando: () => !!L && L.tocando };
};
