window.Palacio.criarPratica = function ({app, estado, save, esc, copy, abrirPrompt, carregarDicionario, getEx, doneCount, streak, vozDe}) {

  const P = window.Palacio, curso = P.pratica;
  const nomes = {biblioteca:'Biblioteca', podcast:'Podcast', dele:'Simulado DELE', conquistas:'Conquistas'};
  const rota = h => /^(biblioteca|podcast|dele|conquistas)(-[abc][12](-rota[a-z]{2})?)?$/.test(h);
  const $ = s => app.querySelector(s);
  const botao = (id,t) => `<button type="button" class="btn ghost" id="${id}">${t}</button>`;
  const resultados = () => estado().pratica?.resultados || [];
  let interromper;
  function parar() { interromper?.(); interromper = null; }

  function conversa(pai, texto) {
    pai.insertAdjacentHTML('beforeend', `<details class="pr-ia"><summary>Levar para a conversa com IA</summary>
      <label>Revise e edite o texto antes de enviar<textarea rows="7" id="pr-texto"></textarea></label>
      <p class="small">O envio abre o serviço e pode deixar o texto no histórico do navegador.</p>
      <div class="row">${botao('pr-copiar','Copiar texto')}
      <button type="button" class="btn ghost" data-servico="chatgpt">Enviar para ChatGPT</button>
      <button type="button" class="btn ghost" data-servico="claude">Enviar para Claude</button></div></details>`);
    const caixa = $('#pr-texto');
    caixa.value = texto;
    $('#pr-copiar').onclick = e => copy(caixa.value,e.currentTarget);
    for (const b of pai.querySelectorAll('.pr-ia [data-servico]')) b.onclick = () => abrirPrompt(b,caixa.value,true);
  }
  function diagnostico(foco) {
    const linhas = curso.diagnostico(estado(), ref => getEx(ref)?.ex.tipo);
    const tema = foco ? `${foco.aula.titulo} — ${foco.aula.foco}` : '';
    const destino = nome => ({Leitura:'biblioteca',Escuta:'podcast','Escuta com apoio':'podcast',Ditado:'ditado', 'Memória visual':'passeio'})[nome] || (foco ? 'treino-professor' : 'revisao');
    const alvos = new Map();
    for (const ev of estado().eventos) {
      if (ev.k !== 'tentativa' || ev.n !== 1 || ev.assist) continue;
      const aula = getEx(ev.q)?.src;
      if (!aula) continue;
      for (const {nome} of P.aprendizagem.classificar(aula.titulo+' '+aula.foco)) {
        if (!alvos.has(nome)) alvos.set(nome,{nome,num:aula.num,lista:[]});
        const item = alvos.get(nome);
        item.lista.push(ev.ok);
        if (!ev.ok) item.num = aula.num;
      }
    }
    const temas = [...alvos.values()].map(a => ({...a, erros:a.lista.slice(-10).filter(x=>!x).length}))
      .filter(a=>a.erros).sort((a,b)=>b.erros-a.erros).slice(0,3);
    const box = $('#pr-diagnostico');
    box.innerHTML = `<h2>Diagnóstico por atividade</h2>
      <p class="small">Acertos nas últimas dez respostas por atividade. Nas aulas, só vale a primeira tentativa sem ajuda. O resultado indica prática recente, sem estimar fluência.</p>
      ${linhas.map(l=>`<a class="pr-metrica" href="#${destino(l.nome)}"><b>${esc(l.nome)}</b><progress max="${l.total}" value="${l.certas}"></progress><span>${l.certas}/${l.total} →</span></a>`).join('') || '<p>Faça uma <a href="#biblioteca">leitura</a> ou um <a href="#podcast">episódio</a> para começar.</p>'}
      ${temas.length ? '<h3>Temas das aulas com erros recentes</h3>'+temas.map(a=>`<p><a href="#aula-${a.num}">${esc(a.nome)} · ${a.erros} de ${Math.min(10,a.lista.length)} para rever</a></p>`).join('') : ''}
      <p><a href="#sombra">Sombra · ${P.sombra.total(estado())} frases praticadas</a> · <a href="#falar">Conversas · ${Object.keys(estado().fala?.conversas||{}).length} concluídas</a></p>`;
    conversa(box,`Seja meu professor de espanhol da Espanha. Faça uma pergunta de cada vez e adapte a próxima à minha resposta. Explique em português os erros e peça uma nova tentativa. ${tema ? 'Priorize '+tema : 'Comece identificando meu nível.'}\nTemas para revisar: ${temas.map(a=>a.nome).join(', ') || 'a identificar'}.\nAcertos recentes: ${linhas.map(l=>`${l.nome} ${l.certas}/${l.total}`).join(', ') || 'sem histórico'}.`);
  }
  function palavras(texto) {
    return P.vocabulario.dividir(texto).map(p=>p.palavra ? `<button type="button" class="pr-palavra">${esc(p.t)}</button>` : esc(p.t)).join('');
  }
  function dicionario() {
    let sequencia = 0;
    const caixa = $('#pr-dic');
    for (const b of app.querySelectorAll('.pr-palavra')) b.onclick = async () => {
      const seq = ++sequencia;
      caixa.textContent = 'Consultando…';
      b.closest('.pr-linha').after(caixa);
      try {
        const dic = await carregarDicionario();
        if (seq !== sequencia || !caixa.isConnected) return;
        const item = P.vocabulario.procurar(dic,b.textContent);
        if (!item) { caixa.textContent = `${b.textContent} · sem tradução local`; return; }
        caixa.innerHTML = `<b>${esc(item.forma)}</b> · ${esc(item.traducao)} ${botao('pr-guardar','Guardar em Palavras')}`;
        $('#pr-guardar').onclick = async () => {
          const r = P.vocabulario.guardar(estado(),{...item,en:b.closest('.pr-linha').textContent},new Date().toISOString());
          const msg = r === 'ja' ? 'Já está em Palavras.' : r === 'cheio' ? 'Lista cheia.' : await save() ? 'Guardada em Palavras.' : 'Não foi possível salvar.';
          if (seq === sequencia) caixa.textContent = msg;
        };
      } catch { caixa.textContent = 'Dicionário indisponível.'; }
    };
  }
  function player(falas) {
    let pos = 0, atual = null, apoio = false;
    const ouvidas = new Set();
    const trans = $('#pr-trans'), status = $('#pr-status'), play = $('#pr-play');
    const linhas = [...trans.querySelectorAll('.pr-linha')];
    function pararVoz() {
      if (atual) { atual = null; window.speechSynthesis?.cancel(); }
      play.textContent = '▶ Ouvir';
    }
    function tocar(i) {
      pararVoz();
      pos = i;
      linhas.forEach((l,j)=>l.classList.toggle('pr-atual',i===j));
      status.textContent = `Trecho ${i+1} de ${falas.length}`;
      const erro = () => { pararVoz(); status.textContent = 'Áudio indisponível. Abra a transcrição para continuar.'; };
      try {
        const u = atual = new SpeechSynthesisUtterance(falas[i]);
        u.lang = 'es-ES';
        u.rate = Number($('#pr-vel').value);
        const voz = vozDe(i%2 ? 'm' : 'f');
        if (voz) u.voice = voz;
        u.onend = () => {
          if (u !== atual) return;
          atual = null;
          ouvidas.add(i);
          if ($('#pr-loop').checked) tocar(i);
          else if (i+1 < falas.length) tocar(i+1);
          else { pos = 0; play.textContent = '▶ Ouvir'; status.textContent = 'Fim do áudio'; }
        };
        u.onerror = () => { if (u === atual) erro(); };
        play.textContent = 'Parar';
        speechSynthesis.speak(u);
      } catch { erro(); }
    }
    interromper = pararVoz;
    trans.ontoggle = () => { if (trans.open) apoio = true; };
    play.onclick = () => atual ? pararVoz() : tocar(pos);
    $('#pr-vel').onchange = () => { if (atual) tocar(pos); };
    $('#pr-inicio').onclick = () => tocar(0);
    app.querySelectorAll('[data-trecho]').forEach(b=>b.onclick = () => tocar(+b.dataset.trecho));
    return () => apoio || trans.open || ouvidas.size !== falas.length;
  }
  function audio(falas) {
    return `<div class="row">${botao('pr-play','▶ Ouvir')}${botao('pr-inicio','Do início')}
      <label>Velocidade <select id="pr-vel">${[0.5,0.75,1,1.25,1.5].map(v=>`<option value="${v}" ${v===1?'selected':''}>${v}×</option>`).join('')}</select></label>
      <label><input type="checkbox" id="pr-loop"> Repetir trecho</label></div>
      <p class="small" id="pr-status" role="status">Voz sintetizada do aparelho · espanhol da Espanha</p>
      <details id="pr-trans"><summary>Ver transcrição e consultar palavras</summary>
      ${falas.map((f,i)=>`<div class="pr-turno"><button type="button" data-trecho="${i}" aria-label="Ouvir trecho ${i+1}">▶ ${i+1}</button><p class="pr-linha" lang="es">${palavras(f)}</p></div>`).join('')}</details>`;
  }


  function atividade(tipo,n) {
    const prova = tipo === 'dele', leitura = tipo === 'biblioteca';
    const qs = prova ? [n.leer,n.oir] : [leitura ? n.leitura : n.escucha];
    const falas = prova ? [n.audio] : n.falas;
    const titulo = prova ? 'Minissimulado DELE' : leitura ? n.livro : n.episodio;
    const nivel = n.id.slice(0,2).toUpperCase();
    const trecho = leitura ? n.texto : prova ? n.aviso : '';
    const pergunta = (q,i) => `<fieldset lang="es"><legend>${esc(q.texto)}</legend>${q.opcoes.map((o,j)=>`<label><input type="radio" required name="q${i}" value="${j}"> ${esc(o)}</label>`).join('')}</fieldset>`;
    $('#pr-corpo').innerHTML = `<h1>${esc(titulo)} · ${nivel}</h1>
      <p>${prova ? 'Prática independente. Só as duas questões de compreensão recebem correção automática. O resultado não certifica nível.' : 'Toque nas palavras para consultar o dicionário e guardar vocabulário.'}</p>
      <form class="panel" id="pr-form"><div id="pr-dic" role="status"></div>
      ${trecho ? `<p class="pr-linha" lang="es">${palavras(trecho)}</p>` : ''}
      ${prova ? pergunta(qs[0],0) : ''}
      ${leitura ? '' : audio(falas)}
      ${pergunta(qs.at(-1),qs.length-1)}
      ${prova ? `<h2>Produção escrita</h2><label lang="es">${esc(n.escribir)}<textarea id="pr-redacao" rows="5" maxlength="2500"></textarea></label>
      <h2>Produção oral</h2><p lang="es">${esc(n.oral)}</p><p>Responda em voz alta. Se quiser, registre sua resposta para discutir com a IA.</p>
      <label>Notas da fala<textarea id="pr-oral" rows="3" maxlength="1200"></textarea></label>
      <p class="small">Os textos ficam apenas nesta tela. Copie antes de sair.</p>` : ''}
      <button class="btn honey" type="submit">Conferir respostas</button></form><div id="pr-fim"></div>`;
    const comApoio = leitura ? () => false : player(falas);
    dicionario();
    const form = $('#pr-form');
    form.onsubmit = async ev => {
      ev.preventDefault();
      const enviar = form.querySelector('[type=submit]');
      if (enviar.disabled) return;
      enviar.disabled = true;
      interromper?.();
      const respostas = qs.map((q,i)=>Number(form.elements['q'+i].value));
      const acertos = qs.map((q,i)=>respostas[i]===q.certa);
      const apoio = comApoio();
      const escrita = $('#pr-redacao')?.value.trim(), oral = $('#pr-oral')?.value.trim();
      form.querySelectorAll('input[type=radio],textarea').forEach(x=>x.disabled=true);
      curso.registrar(estado(),tipo,n.id,acertos,apoio);
      const salvo = await save();
      if (!form.isConnected) return;
      const fim = $('#pr-fim');
      fim.innerHTML = `<h2 tabindex="-1">${acertos.filter(Boolean).length}/${qs.length} acertos</h2>
        ${salvo ? '' : '<p role="alert">Não foi possível salvar o resultado.</p>'}
        ${apoio ? '<p>Registrado com apoio de texto ou sem áudio concluído.</p>' : ''}
        ${qs.map((q,i)=>`<p lang="es"><b>${acertos[i]?'✓':'✗'} ${esc(q.opcoes[q.certa])}</b> · ${esc(q.motivo)}</p>`).join('')}
        <div class="row">${botao('pr-repetir','Refazer')}<a href="#professor">Ver diagnóstico</a><a href="#conquistas">Conquistas</a></div>`;
      conversa(fim,[
        `Vamos praticar espanhol da Espanha no nível ${nivel}. Use esta atividade (${titulo}) como contexto. Comente meus erros em português e continue em espanhol com uma pergunta por vez.`,
        trecho, leitura ? '' : falas.join('\n'),
        ...qs.map((q,i)=>`${q.texto} Respondi: ${q.opcoes[respostas[i]]}. Gabarito: ${q.opcoes[q.certa]}.`),
        prova ? `Proposta: ${n.escribir}\n${escrita ? 'Minha redação: '+escrita : 'Ajude-me a planejar a resposta.'}\nPrática oral: ${n.oral}\n${oral ? 'Minhas notas: '+oral : ''}\nComente a clareza, a gramática e a adequação à tarefa. Não avalie pronúncia com base no texto nem atribua nota oficial.` : 'Faça uma simulação com os personagens e revise o vocabulário em contexto.'
      ].filter(Boolean).join('\n'));
      $('#pr-repetir').onclick = () => { parar(); atividade(tipo,n); window.scrollTo(0,0); };
      fim.querySelector('h2').focus();
    };
  }

  function conquistas() {
    const feitos = t => new Set(resultados().filter(r=>r.tipo===t).map(r=>r.id)).size;
    const cards = [
      [doneCount(),'aula concluída','aulas concluídas','palacio'],
      [streak(),'dia de sequência','dias de sequência','palacio'],
      [Object.keys(estado().viagem?.cartoes||{}).length,'missão cumprida','missões cumpridas','vivir'],
      [feitos('biblioteca'),'leitura praticada','leituras praticadas','biblioteca'],
      [feitos('podcast'),'episódio praticado','episódios praticados','podcast'],
      [feitos('dele'),'simulado praticado','simulados praticados','dele']
    ];
    const titulo = ([n,um,muitos])=> n===1 ? um : muitos;
    const metas=P.metas.semana(estado(),P.tempo.diaLocal(new Date())).filter(([,n,m])=>n>=m);
    cards.push([metas.length,'meta semanal atingida','metas semanais atingidas','semana']);
    const disponiveis = cards.filter(c=>c[0]);
    $('#pr-corpo').innerHTML = `<h1>Conquistas</h1><p>Escolha o que compartilhar. A imagem mostra apenas a conquista selecionada.</p>
      ${disponiveis.length ? `<label>Meu cartão <select id="pr-card">${disponiveis.map((c,i)=>`<option value="${i}">${c[0]} ${titulo(c)}</option>`).join('')}</select></label>
      <canvas width="1200" height="630" role="img"></canvas>
      <div class="row"><a class="btn honey" download="palacio-espanhol.png" id="pr-png">Baixar PNG</a>${botao('pr-share','Compartilhar')}</div><p role="status" id="pr-aviso"></p>` : '<p>Conclua uma atividade para criar seu primeiro cartão.</p>'}
      <div class="vj-lista">${cards.map(c=>`<a href="#${c[3]}"><b>${c[0]} ${titulo(c)}</b></a>`).join('')}</div>`;
    if (!disponiveis.length) return;
    const canvas = $('#pr-corpo canvas'), ctx = canvas.getContext('2d'), seletor = $('#pr-card');
    const compartilhar = $('#pr-share'), baixar = $('#pr-png'), aviso = $('#pr-aviso');
    let arquivo;
    function desenhar() {
      const i = seletor.value, c = disponiveis[i];
      canvas.setAttribute('aria-label',`${c[0]} ${titulo(c)}`);
      ctx.fillStyle='#103e3a'; ctx.fillRect(0,0,1200,630);
      ctx.fillStyle='#15554d'; ctx.beginPath(); ctx.arc(1100,320,387,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#fbd25f'; ctx.fill(new Path2D('M770 300L945 140L1120 300V484H770Z'));
      ctx.fillStyle='#103e3a'; ctx.fillRect(895,364,100,120);
      ctx.beginPath(); ctx.arc(945,274,33,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#fffdf8'; ctx.font='700 46px Fredoka, sans-serif'; ctx.fillText('Palácio do Espanhol',72,98);
      ctx.fillStyle='#fbd25f'; ctx.font='700 200px Fredoka, sans-serif'; ctx.fillText(c[0],65,321,640);
      ctx.fillStyle='#fffdf8'; ctx.font='600 62px Fredoka, sans-serif'; ctx.fillText(titulo(c),72,416,650);
      ctx.font='36px sans-serif'; ctx.fillText('¡Paso a paso!',74,553);
      baixar.href = canvas.toDataURL('image/png');
      compartilhar.hidden = true;
      aviso.textContent = 'Baixe a imagem para compartilhar em qualquer aplicativo.';
      canvas.toBlob(blob=>{
        if (!blob || seletor.value!==i) return;
        arquivo = new File([blob],'palacio-espanhol.png',{type:'image/png'});
        if (navigator.share && navigator.canShare?.({files:[arquivo]})) {
          compartilhar.hidden = false;
          aviso.textContent = '';
        }
      });
    }
    compartilhar.onclick = async () => {
      try { await navigator.share({files:[arquivo]}); }
      catch(e) { if (e.name!=='AbortError') aviso.textContent='Baixe o PNG para compartilhar manualmente.'; }
    };
    seletor.onchange = desenhar;
    desenhar();
  }
  function tela(h) {
    const [tipo,...partes] = h.split('-'), id = partes.join('-');
    app.innerHTML = `<section class="band"><div class="wrap vj pr"><div class="vj-links"><a href="#professor">Professor</a>${Object.entries(nomes).map(([k,n])=>`<a href="#${k}">${n}</a>`).join('')}</div>
      <p><a href="#exame">Simulado DELE com tempo</a> · <a href="#acervo">Buscar e organizar no acervo</a></p><div id="pr-corpo"></div><p><a href="#palacio">← Palácio</a></p></div></section>`;
    if (tipo==='conquistas') return conquistas();
    const alvo = curso.catalogo(tipo).find(n=>n.id===id);
    if (alvo) return atividade(tipo,alvo);
    const intro = {podcast:'Ouça diálogos curtos com a voz do aparelho, repita trechos e teste sua compreensão.',biblioteca:'Leia em espanhol, toque nas palavras para traduzir e responda à pergunta.',dele:'25 minissimulados independentes de leitura, escuta, escrita e fala. Prática sem certificação oficial.'};
    $('#pr-corpo').innerHTML = `<h1>${nomes[tipo]}</h1><p>${intro[tipo]}</p><div class="vj-lista">${curso.catalogo(tipo).map(n=>{
      const r = resultados().filter(x=>x.tipo===tipo && x.id===n.id).at(-1);
      return `<a href="#${tipo}-${n.id}"><b>${n.id.slice(0,2).toUpperCase()} · ${esc(tipo==='podcast'?n.episodio:tipo==='biblioteca'?n.livro:'Simulado · '+n.livro)}</b>
        <span>${r ? `Última tentativa · ${r.acertos.filter(Boolean).length}/${r.acertos.length} acertos` : 'Começar →'}</span></a>`;
    }).join('')}</div>`;
  }
  return {rota,tela,diagnostico,parar};

};
