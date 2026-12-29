window.Palacio.criarViagem = function ({ app, estado, save, render, speak }) {
  const { viagem: V, fala } = window.Palacio;
  const lista = V.capitulos;
  const dados = () => estado().viagem || V.vazio();
  const t = (pt, es) => dados().modo === 2 ? es : pt;
  const nav = { palacio: 'Palacio', falar: 'Hablar', plano: 'Mi plan', revisao: 'Repaso', progresso: 'Progreso', avaliacoes: 'Evaluaciones de IA', mais: 'Más' };
  function menu() {
    for (const a of document.querySelectorAll('[data-nav]')) {
      const nome = nav[a.dataset.nav];
      if (!nome) continue;
      const el = a.querySelector('span') || a;
      const texto = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
      if (!texto) continue;
      a.dataset.original ||= texto.textContent;
      texto.textContent = dados().modo ? nome : a.dataset.original;
      a.lang = dados().modo ? 'es' : 'pt-BR';
    }
  }
  const atalhos = () => `<div class="vj-links">
    <a href="#imersao">${t('Modo Imersão','Modo inmersión')}</a>
    <a href="#historias">${t('Histórias interativas','Historias interactivas')}</a>
    <a href="#vivir" lang="es">Vivir en España</a></div>`;
  const botao = (acao, texto, classe = 'ghost') => `<button type="button" class="btn ${classe}" data-vj="${acao}">${texto}</button>`;
  const link = (h, texto) => `<a class="btn honey" href="#${h}">${texto} →</a>`;
  const ouvir = () => botao('ouvir', t('▶ Ouvir','▶ Escuchar'));
  const pendentes = () => V.pendentes(dados(), new Date());
  const revisao = () => {
    const n = pendentes().length;
    return n ? link('vivir-revisao', t('Revisar expressões','Repasar expresiones') + ' · ' + n) : '';
  };
  let microfone, ouvindo = false;
  function parar() {
    const mic = microfone;
    microfone = null;
    mic?.abort();
    if (ouvindo) window.speechSynthesis?.cancel();
    ouvindo = false;
  }
  function ditar(campo, aviso) {
    parar();
    try {
      const mic = microfone = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
      mic.lang = 'es-ES';
      mic.onresult = e => {
        if (microfone !== mic) return;
        campo.value = e.results[0][0].transcript;
        aviso.textContent = t('Confira o texto e envie.','Comprueba el texto y envíalo.');
      };
      mic.onerror = () => {
        if (microfone === mic) aviso.textContent = t('Não consegui ouvir. Escreva a resposta.','No te he oído. Escribe la respuesta.');
      };
      mic.onend = () => {
        if (microfone !== mic) return;
        microfone = null;
        if (!campo.value.trim() && aviso.textContent === t('Ouvindo…','Escuchando…')) aviso.textContent = t('Tente de novo ou escreva.','Inténtalo de nuevo o escribe.');
      };
      aviso.textContent = t('Ouvindo…','Escuchando…');
      mic.start();
    } catch {
      microfone = null;
      aviso.textContent = t('Microfone indisponível. Escreva a resposta.','Micrófono no disponible. Escribe la respuesta.');
    }
  }
  function tela(h) {
    const [area, id] = h.split('-');
    const historia = area === 'historias';
    const titulo = historia ? t('Histórias interativas','Historias interactivas') : 'Vivir en España';
    let v = dados();
    const c = lista.find(x => x.id === id);
    const quadro = (nome, corpo, topo = 'A1 → C1') => {
      parar();
      app.innerHTML = `<section class="band"><div class="wrap vj" lang="${t('pt-BR','es')}">
        ${atalhos()}<div class="kicker">${topo}</div><h1 tabindex="-1">${nome}</h1>
        ${corpo}<p><a href="#palacio">← ${t('Voltar ao palácio','Volver al palacio')}</a></p></div></section>`;
      app.querySelector('h1').focus({ preventScroll: true });
    };
    const acao = (nome, fn) => { app.querySelector(`[data-vj="${nome}"]`).onclick = fn; };
    const audio = texto => acao('ouvir', () => { parar(); ouvindo = true; speak(texto); });
    const salvar = async () => {
      estado().viagem = v;
      if (!await save()) {
        const aviso = app.querySelector('.vj [role=status]');
        if (aviso) aviso.textContent = t('Progresso não salvo.','Progreso sin guardar.');
        return false;
      }
      return estado().viagem === v && location.hash === '#' + h;
    };
    if (area === 'imersao') {
      const modos = [
        ['Português','Menus e instruções em português.'],
        ['Aos poucos','Menus em espanhol, com instruções em português.'],
        ['En español','Menús, títulos principales e instrucciones del viaje en español.']
      ];
      quadro(t('Modo Imersão','Modo inmersión'), `<p>${t('Escolha quanto espanhol quer ver. As explicações das aulas continuam em português.','Elige cuánto español quieres ver. Las explicaciones de las clases siguen en portugués.')}</p>
        <div class="vj-lista">${modos.map(([nome, desc], i) => `<button data-vj="${i}" aria-pressed="${v.modo === i}"><b>${v.modo === i ? '✓ ' : ''}${nome}</b><span>${desc}</span></button>`).join('')}</div><p role="status"></p>
        ${link('historias',t('Escolher uma história','Elegir una historia'))}`, 'PT → ES');
      modos.forEach((_, i) => acao(i, async () => {
        v.modo = i;
        if (await salvar()) { render(); app.querySelector('[aria-pressed=true]').focus(); }
      }));
      return;
    }
    if (id === 'revisao') {
      const item = pendentes()[0];
      if (!item) return quadro(t('Revisão em dia','Repaso al día'), link('vivir',titulo));
      quadro(t('Qual é a expressão?','¿Cuál es la expresión?'), `<div class="panel"><p lang="es">${item.pista}</p>
        ${botao('mostrar',t('Revelar','Mostrar'))}
        <div hidden><h2 lang="es">${item.palabra}</h2><p>${item.pt}</p>${ouvir()}
        <div class="row">${botao('erro',t('Repetir','Repetir'))}${botao('ok',t('Lembrei','Lo recordé'),'honey')}</div></div><p role="status"></p></div>`);
      acao('mostrar', e => { e.currentTarget.hidden = true; e.currentTarget.nextElementSibling.hidden = false; });
      audio(item.palabra);
      for (const nome of ['erro','ok']) acao(nome, async () => {
        for (const b of app.querySelectorAll('.vj .panel button')) b.disabled = true;
        V.rever(v,item.id,nome === 'ok',new Date());
        if (await salvar()) tela(h);
      });
      return;
    }
    if (!c) {
      const feito = x => historia ? v.finais[x.id] : v.cartoes[x.id];
      const n = lista.filter(feito).length;
      quadro(titulo, `<p class="lead">${historia ? t('Acompanhe Lucía da primeira chave à última foto. Escolha um caminho e descubra o que aconteceu.','Sigue a Lucía desde la primera llave hasta la última foto. Elige un camino y descubre qué pasó.') : t('Ouça, responda em espanhol e guarde uma expressão de cada cidade para revisar.','Escucha, responde en español y guarda una expresión de cada ciudad para repasar.')}</p>
        ${revisao()}<p><b>${n} / ${lista.length}</b> · ${t('capítulos concluídos','capítulos completados')}</p>
        <div class="vj-lista">${lista.map(x => `<a href="#${area}-${x.id}" lang="es"><b>${x.nivel} · ${x.local} ${feito(x) ? '✓' : ''}</b>
          <span>${historia ? x.titulo : x.meta[1]}</span>${historia && feito(x) ? `<small>${feito(x) === 3 ? 2 : 1}/2 caminos</small>` : ''}</a>`).join('')}</div>`);
      return;
    }
    const cab = `<a href="#${area}">${titulo}</a> · ${c.nivel} · ${c.local}`;
    const proxima = lista[lista.indexOf(c)+1];
    function fim() {
      quadro(c.local + ' ✓', `<div class="panel"><p lang="es" class="vj-cena">${historia ? c.final : t('Exemplo de resposta','Ejemplo de respuesta') + ' · ' + c.modelos[0]}</p>
        <b lang="es">${c.palabra}</b> · ${c.pt}
        ${historia ? '' : `<p>${t('Próxima revisão','Próximo repaso')} · ${new Date(v.cartoes[id].vence).toLocaleDateString(t('pt-BR','es-ES'))}</p>`}
        <div class="row">${historia ? link('vivir-'+id,t('Fazer a missão','Hacer la misión')) : link(proxima ? 'historias-'+proxima.id : 'vivir',proxima ? proxima.local : titulo)}
        ${botao('repetir',t('Refazer','Repetir'))}</div></div>`,cab);
      acao('repetir', () => tela(h));
    }
    if (historia) {
      quadro(c.titulo, `<div class="panel"><p class="vj-cena" lang="es">${c.inicio}</p>${ouvir()}
        <h2 lang="es">¿Qué haces?</h2><div class="row" lang="es">${c.caminhos.map((x,i) => botao(i,x.acao + ((v.finais[id] & (1<<i)) ? ' ✓' : ''))).join('')}</div></div>`,cab);
      audio(c.inicio);
      c.caminhos.forEach((x,i) => acao(i, () => {
        quadro(c.titulo, `<div class="panel" lang="es"><p class="vj-cena">${x.cena}</p>${ouvir()}
          <h2>${x.pergunta}</h2><div class="row">${x.opcoes.map((o,j) => botao(j,o)).join('')}</div><p role="status"></p></div>`,cab);
        audio(x.cena);
        x.opcoes.forEach((_,j) => acao(j, async e => {
          if (j !== x.correta) {
            app.querySelector('.vj [role=status]').textContent = 'Vuelve a escuchar la escena e inténtalo de nuevo.';
            return;
          }
          e.currentTarget.disabled = true;
          v.finais[id] = (v.finais[id] || 0) | (1<<i);
          if (await salvar()) fim();
        }));
      }));
      return;
    }
    const mic = window.SpeechRecognition || window.webkitSpeechRecognition;
    quadro(c.local, `<div class="panel"><a href="#historias-${id}">${c.titulo}</a>
      <div class="row">${ouvir()}</div><details><summary>${t('Ler a fala','Leer la pregunta')}</summary><p lang="es">${c.voz}</p></details>
      <p><b lang="es">${c.palabra}</b> · ${t(c.pt,c.pista)}</p>
      <form><label for="vj-texto">${t(...c.meta)}</label><textarea id="vj-texto" lang="es" maxlength="500" required rows="3"></textarea>
      <div class="row">${mic ? botao('mic',t('Falar','Hablar')) : ''}<button class="btn honey">${t('Verificar','Comprobar')}</button></div>
      <p role="status"></p></form>
      <details><summary>${t('Ver um exemplo','Ver un ejemplo')}</summary><p lang="es">${c.modelos[0]}</p></details>
      <p class="muted small">${t('A verificação procura expressões-chave. Não avalia toda a gramática.','Se comprueban expresiones clave, no toda la gramática.')}</p></div>`,cab);
    audio(c.voz);
    const campo = app.querySelector('#vj-texto'), aviso = app.querySelector('.vj [role=status]');
    if (mic) acao('mic', () => ditar(campo,aviso));
    campo.form.onsubmit = async e => {
      e.preventDefault();
      parar();
      const faltam = c.chaves.filter(g => !g.some(k => fala.temChave(k,campo.value)));
      if (faltam.length) {
        aviso.textContent = t('Tente incluir','Prueba a incluir') + ' · ' + faltam.map(g => g[0]).join(', ');
        return;
      }
      const enviar = campo.form.querySelector('button.honey');
      if (enviar.disabled) return;
      enviar.disabled = true;
      // Outra aba pode ter atualizado o banco enquanto o aluno digitava.
      v = dados();
      V.rever(v,id,true,new Date());
      if (await salvar()) fim();
      else enviar.disabled = false;
    };
  }
  return { menu, atalhos, t, tela, parar, revisao };
};

