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
    <a href="#professor">${t("Professor adaptativo","Profesor adaptativo")}</a>
    <a href="#podcast">Podcast</a>
    <a href="#biblioteca">Biblioteca</a>
    <a href="#dele">${t('Simulado DELE','Simulacro DELE')}</a>
    <a href="#conquistas">${t('Conquistas','Logros')}</a>
    <a href="#offline">Offline</a>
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
function mapa(v) {
    const pontos = [[197,147],[182,184],[306,183],[113,253],[231,43]];
    const total = V.missoes.filter(m => v.cartoes[m.id]).length;
    const feitas = c => V.missoes.filter(m => m.cidade === c.id && v.cartoes[m.id]).length;

    const proxima = V.missoes.find(m => !v.cartoes[m.id]);
    return `<div class="vj-mapa"><svg viewBox="0 0 400 320" role="group" aria-label="${t('Mapa das missões na Espanha','Mapa de misiones en España')}">
      <path fill="var(--bg)" stroke="var(--teal)" stroke-width="2" d="M32 28L56 12 85 24 158 18 226 28 251 42 303 54 342 69 380 65 374 101 330 126 309 164 326 198 301 216 276 256 237 259 220 279 159 282 129 308 91 278 60 270 68 235 53 211 76 187 68 158 92 110 68 84 28 87 12 51Z"/>
      <path d="M197 147L182 184 306 183 113 253 231 43" stroke="var(--teal)" stroke-dasharray="5 6" fill="none"/>
      ${lista.map((c,i) => `<a href="#vivir-cidade-${c.id}" transform="translate(${pontos[i].join(' ')})" aria-label="${c.local} ${feitas(c)}/20">
        <circle r="15" fill="${feitas(c) >= 10 ? 'var(--teal)' : 'var(--honey)'}"/>
        <text y="5" text-anchor="middle" fill="${feitas(c) >= 10 ? 'var(--bg)' : '#17202d'}">${c.nivel}</text>
        <text x="${i===1 || i===2 ? -19 : 19}" y="5" text-anchor="${i===1 || i===2 ? 'end' : 'start'}" fill="var(--ink)" stroke="var(--bg)" stroke-width="4" paint-order="stroke">${c.local}</text></a>`).join('')}</svg>
      <div><h2>${t('Meu passaporte','Mi pasaporte')}</h2><p><b>${total} / ${V.missoes.length}</b> ${t('missões','misiones')} · ${t('carimbos em 10 e 20','sellos en 10 y 20')}</p>
      <div class="vj-selos">${lista.map(c => `<a href="#vivir-cidade-${c.id}" class="${feitas(c)>=10?'carimbo':''}">${c.local}<br>${feitas(c)>=10?(feitas(c)===20?'✓✓ ':'✓ '):''}${feitas(c)}/20</a>`).join('')}</div>
      ${proxima ? link('vivir-'+proxima.id, t('Continuar em ','Continuar en ')+proxima.local) : t('Passaporte completo!','¡Pasaporte completo!')}</div></div>`;
  }
  function tela(h) {
    const [area, id, cidade] = h.split('-');
    const historia = area === 'historias';
    const titulo = historia ? t('Histórias interativas','Historias interactivas') : 'Vivir en España';
    let v = dados();
    const c = (historia ? V.historias : V.missoes).find(x => x.id === id);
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
        <p><a href="#intensivo">Imersão progressiva · A1 a C1</a></p><div class="vj-lista">${modos.map(([nome, desc], i) => `<button data-vj="${i}" aria-pressed="${v.modo === i}"><b>${v.modo === i ? '✓ ' : ''}${nome}</b><span>${desc}</span></button>`).join('')}</div><p role="status"></p>
        ${link('historias',t('Escolher uma história','Elegir una historia'))}`, 'PT → ES');
      modos.forEach((_, i) => acao(i, async () => {
        v.modo = i;
        if(estado().idioma) estado().idioma.nivel=i;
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
    if (!historia && !c) {
      const grupo = lista.find(x => x.id === cidade);
      const itens = V.missoes.filter(m => m.cidade === grupo?.id);
      quadro(grupo ? grupo.local : titulo, grupo ? `<p><a href="#vivir">← ${t('Mapa e passaporte','Mapa y pasaporte')}</a></p>
        <div class="vj-lista">${itens.map((m,i) => `<a href="#vivir-${m.id}"><b>${i+1} · ${m.palabra} ${v.cartoes[m.id] ? '✓' : ''}</b><span>${t(...m.meta)}</span></a>`).join('')}</div>`
        : revisao() + mapa(v), grupo ? grupo.nivel : 'A1 → C1');
      return;
    }
    if (!c) {
      const feito = x => historia ? v.finais[x.id] : v.cartoes[x.id];
      const lista = V.historias;
      const n = lista.filter(feito).length;
      quadro(titulo, `<p class="lead">${historia ? t('Explore cinco cidades e 30 histórias. Escolha um caminho e descubra o que aconteceu.','Explora cinco ciudades y 30 historias. Elige un camino y descubre qué pasó.') : t('Ouça, responda em espanhol e guarde uma expressão de cada cidade para revisar.','Escucha, responde en español y guarda una expresión de cada ciudad para repasar.')}</p>
        ${revisao()}<p><b>${n} / ${lista.length}</b> · ${t('capítulos concluídos','capítulos completados')}</p>
        <div class="vj-lista">${lista.map(x => `<a href="#${area}-${x.id}" lang="es"><b>${x.nivel} · ${x.local} ${feito(x) ? '✓' : ''}</b>
          <span>${historia ? x.titulo : x.meta[1]}</span>${historia && feito(x) ? `<small>${feito(x) === 3 ? 2 : 1}/2 caminos</small>` : ''}</a>`).join('')}</div>`);
      return;
    }
    const cab = `<a href="#${area}">${titulo}</a> · ${c.nivel} · ${c.local}`;
    const proxima = V.missoes[V.missoes.indexOf(c)+1];
    const cidadeLink = `<a href="#vivir-cidade-${c.cidade}">${c.local}</a>`;
    function fim() {
      quadro(c.local + ' ✓', `<div class="panel"><p lang="es" class="vj-cena">${historia ? c.final : t('Exemplo de resposta','Ejemplo de respuesta') + ' · ' + c.modelos[0]}</p>
        <b lang="es">${c.palabra}</b> · ${c.pt}
        ${historia ? '' : `<p>${t('Próxima revisão','Próximo repaso')} · ${new Date(v.cartoes[id].vence).toLocaleDateString(t('pt-BR','es-ES'))}</p>`}
        <div class="row">${historia ? link('vivir-'+id,t('Fazer a missão','Hacer la misión')) : link(proxima ? 'vivir-'+proxima.id : 'vivir',proxima ? t('Próxima missão','Siguiente misión') + ' · ' + proxima.local : titulo)}
        ${botao('repetir',t('Refazer','Repetir'))}${historia ? '' : cidadeLink}</div></div>`,cab);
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
    quadro(c.local, `<div class="panel"><a href="#historias-${V.historias.some(x=>x.id===id)?id:c.cidade}">${V.historias.some(x=>x.id===id)?c.titulo:t('História da cidade','Historia de la ciudad')}</a> · ${cidadeLink}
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
      if (c.id.startsWith('rota') && fala.norm(campo.value)!==fala.norm(c.modelos[0])) {
        aviso.textContent=t('Ouça de novo ou consulte o exemplo. Reproduza todo o trecho.','Escucha de nuevo o consulta el ejemplo. Reproduce todo el fragmento.');
        return;
      }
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

