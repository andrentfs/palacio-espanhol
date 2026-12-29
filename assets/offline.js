window.Palacio.offline = (() => {
  const base = new URL('./', location.href).href;
  const prefixo = 'palacio-es:' + base;
  let convite, baixando = false;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    convite = e;
    const b = document.querySelector('#instalar');
    if (b) b.hidden = false;
  });
  async function baixar(aviso) {
    const reg = await navigator.serviceWorker.register('./sw.js', {scope:'./'});
    await navigator.serviceWorker.ready;
    if (reg.scope !== base) throw Error('escopo');
    const meta = await caches.open(prefixo);
    const anterior = await (await meta.match(base))?.json();
    const nome = prefixo + ':' + crypto.randomUUID();
    const cache = await caches.open(nome);
    async function obter(url) {
      const r = await fetch(url, {cache:'reload'});
      if (!r.ok || r.redirected) throw Error(url);
      return r;
    }
    try {
      const pagina = await obter(base);
      const texto = await pagina.clone().text();
      const versao = texto.match(/name="versao-dados" content="([a-f0-9]+)"/)[1];
      const dado = caminho => `data/${caminho}.json?v=${versao}`;
      const curso = await obter(dado('curso'));
      const aulas = (await curso.clone().json()).aulas;
      const arquivos = new Set([
        ...Array.from(texto.matchAll(/(?:src|href)="(assets\/[^"]+)"/g), m => m[1]),
        'manifest.webmanifest','assets/palacio-512.png',
        'assets/vendor/lobe-icons/claude.svg','assets/vendor/lobe-icons/openai.svg',
        window.Palacio.fsrs.CAMINHO_LIB,
        ...['fala','simbolos','ditados','dicionario'].map(dado),
        ...aulas.filter(a => a.video.legenda).map(a => dado('legendas/'+a.video.id))
      ]);
      await cache.put(base,pagina);
      await cache.put(dado('curso'),curso);
      const fila = [...arquivos];
      for (let i=0; i<fila.length; i+=6) {
        aviso.textContent = `Baixando arquivos · ${i} / ${fila.length}`;
        await Promise.all(fila.slice(i,i+6).map(async url => cache.put(url,await obter(url))));
      }
      await meta.put(base,Response.json({nome, data:Date.now()}));
    } catch (erro) {
      await caches.delete(nome);
      throw erro;
    }
    if (anterior?.nome.startsWith(prefixo+':')) await caches.delete(anterior.nome);
  }
  async function tela(app) {
    app.innerHTML = `<section class="band"><div class="wrap vj">
      <div class="kicker">Palácio do Espanhol</div><h1>Estudar offline</h1>
      <div class="panel"><h2>Guardar neste aparelho</h2>
      <p>Baixe as aulas em texto, exercícios, legendas, histórias e missões. Use o mesmo botão para atualizar a cópia antes de viajar.</p>
      <p>Os vídeos do YouTube, a IA externa e alguns serviços de voz precisam de internet. Nas missões você também pode escrever.</p>
      <button id="baixar-offline" class="btn honey" disabled>Baixar ou atualizar</button>
      <p role="status" id="estado-offline"></p></div>
      <h2>Instalar o aplicativo</h2><p>Depois de instalar, abra o aplicativo e confirme o download neste aparelho. No iPhone, use Compartilhar e Adicionar à Tela de Início. No Android, procure Instalar aplicativo no menu do navegador.</p>
      <button class="btn ghost" id="instalar" hidden>Instalar aplicativo</button>
      <p><a href="#palacio">← Palácio</a></p></div></section>`;
    const aviso = app.querySelector('#estado-offline'), botao = app.querySelector('#baixar-offline');
    const instalar = app.querySelector('#instalar');
    instalar.hidden = !convite;
    instalar.onclick = async () => { instalar.hidden = true; await convite.prompt(); convite = null; };
    if (baixando) { aviso.textContent = 'Download em andamento.'; return; }
    try {
      if (!navigator.serviceWorker || !window.caches) throw Error();
      const meta = await caches.open(prefixo);
      const atual = await (await meta.match(base))?.json();
      if (atual && await caches.has(atual.nome)) aviso.textContent = 'Disponível offline · ' + new Date(atual.data).toLocaleString('pt-BR');
      botao.disabled = false;
    } catch {
      aviso.textContent = 'Armazenamento offline indisponível. Use HTTPS e permita dados do site.';
      return;
    }
    botao.onclick = async () => {
      baixando = botao.disabled = true;
      aviso.textContent = 'Preparando download…';
      try {
        await baixar(aviso);
        aviso.textContent = 'Disponível offline. Você já pode fechar esta página.';
      } catch {
        aviso.textContent = 'Download incompleto. Confira o espaço e a conexão e tente novamente.';
      } finally {
        baixando = botao.disabled = false;
        if (!botao.isConnected && location.hash === '#offline') tela(app);
      }
    };
  }
  return { tela };
})();
