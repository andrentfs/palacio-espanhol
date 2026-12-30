window.Palacio.criarRotina=function({app,estado,curso,save,esc,today,copy,idioma,central}){
const P=window.Palacio,R=P.rotina,$=s=>app.querySelector(s);
  const dados=()=>estado().rotina||R.vazio(),editar=()=>estado().rotina||=R.vazio();
  const rota=h=>/^(blocos|cotidiano)(-\d+)?$|^semanal$/.test(h);
  const btn=(k,t)=>`<button type="button" class="btn ghost" id="rt-${k}">${esc(t)}</button>`;
  const op=(v,t)=>`<option value="${esc(v)}">${esc(t)}</option>`;
  const grupos=[
    ['Início',{palacio:'Palácio',central:'Central de estudos',semanal:'Professor semanal',plano:'Meu plano',nivelamento:'Por onde começar',offline:'Offline',copias:'Backups'}],
    ['Aprender',{explorar:'Passeio livre',blocos:'Blocos de linguagem',cotidiano:'Espanhol da vida real',gramatica:'Gramática',biblioteca:'Biblioteca',dicionario:'Dicionário',acervo:'Acervo',caderno:'Caderno',guia:'Espanhol de viagem'}],
    ['Praticar',{falar:'Falar',personagens:'Personagens',pronuncia:'Pronúncia para brasileiros',sombra:'Sombra',ouvido:'Laboratório auditivo',podcast:'Podcast',redacao:'Oficina de escrita',diario:'Diário',exame:'DELE com tempo',dele:'Minissimulados',imersao:'Modo Imersão',intensivo:'Imersão progressiva',historias:'Histórias interativas',vivir:'Vivir en España',situacoes:'Simulador',memoria:'Memória da IA',prompts:'Prompts'}],
    ['Revisar',{revisao:'Revisão',revisar:'Revisar agora',mental:'Percurso mental',palavras:'Palavras',reforco:'Reforço',precisao:'Treino por erro',ditado:'Ditado',professor:'Professor adaptativo',retomar:'Continuar com IA'}],
    ['Evolução',{progresso:'Progresso',evolucao:'Relatório mensal',fluencia:'Minha fluência',semana:'Desafios semanais',desafio:'Desafio mensal',conquistas:'Conquistas',avaliacoes:'Avaliações de IA'}]
  ];
  const paginas=Object.assign({},...grupos.map(g=>g[1]));
  const recentes=[];
  const link=(h,t)=>`<a href="#${esc(h)}">${esc(t)}</a>`;
  const atalhos=()=>`<nav class="vj-links rt-links">${link('blocos','Blocos de linguagem')}${link('cotidiano','Espanhol da vida real')}${link('pronuncia','Pronúncia')}${link('semanal','Professor semanal')}</nav>`;
  function mais(){
    app.innerHTML=`<section class="band"><div class="wrap"><h1>Áreas de estudo</h1>${btn('abrir','Buscar em todo o curso')}
      <div class="rt-areas">${grupos.map(([nome,itens])=>`<section><h2>${nome}</h2><div class="mais">${Object.entries(itens).map(([h,t])=>link(h,t)).join('')}</div></section>`).join('')}</div></div></section>`;
    $('#rt-abrir').onclick=abrir;
  }
  const dlg=document.querySelector('#rt-dialog');
  const foco=document.querySelector('#rt-foco');
  function alternar(){
    const ativo=document.body.classList.toggle('rt-foco');
    foco.setAttribute('aria-pressed',String(ativo));foco.textContent=ativo?'Sair do foco':'Modo foco';
    dlg.close();
  }
  foco.onclick=alternar;
  document.querySelector('#rt-fechar').onclick=()=>dlg.close();
  document.querySelector('#rt-buscar').onclick=abrir;
  dlg.addEventListener('click',e=>{if(e.target.closest('a'))dlg.close();});
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();abrir();}
    if(e.key==='Escape'&&!dlg.open&&document.body.classList.contains('rt-foco'))alternar();
  });
  function abrir(){
    if(!curso()?.aulas||dlg.open)return;
    const campo=dlg.querySelector('input'),box=dlg.querySelector('#rt-resultados');
    const itens=[...Object.entries(paginas).map(([h,nome])=>({h,nome,busca:nome})),...central.catalogo(),
      ...R.expressoes.map(([nome,...t],i)=>({h:'cotidiano-'+i,nome,busca:[nome,...t].join(' ')})),
      ...R.blocos.map(b=>({h:'blocos-'+b.id,nome:b.es,busca:b.es+' '+b.pt}))];
    campo.value='';
    campo.oninput=()=>{
      const q=P.central.norm(campo.value);
      const encontrados=q?itens.filter(x=>P.central.norm(x.busca).includes(q)).slice(0,30):recentes.map(h=>itens.find(x=>x.h===h)).filter(Boolean);
      box.innerHTML=`<p>${q?'Resultados': 'Recentes nesta sessão'}</p>${encontrados.map(x=>link(x.h,x.nome)).join('')||'<p>Sem atividades.</p>'}<hr>${link('mais','Todas as áreas')}${atalhos()}`;
    };
    campo.oninput();dlg.showModal();campo.focus();
  }
  function registrar(h){
    if(!h||h==='mais')return;
    const i=recentes.indexOf(h);if(i>=0)recentes.splice(i,1);
    recentes.unshift(h);recentes.splice(8);
  }
  function base(t,html){
    app.innerHTML=`<section class="band"><div class="wrap vj fu rt">${atalhos()}<h1>${t}</h1>${html}<p id="rt-msg" role="status"></p><div id="rt-previa"></div></div></section>`;
  }
  function previa(t){
    $('#rt-previa').innerHTML=`<label>Revise o texto antes de copiar<textarea rows="8"></textarea></label>${btn('copiar','Copiar para IA')}`;
    const campo=$('#rt-previa textarea');campo.value=t;
    $('#rt-copiar').onclick=e=>copy(campo.value,e.currentTarget);
  }
  function cotidiano(i){
    const itens=R.expressoes;
    base('Espanhol da vida real',`<label>Expressão<select id="rt-exp">${itens.map(([x],j)=>op(j,x)).join('')}</select></label><article id="rt-ficha"></article>`);
    const sel=$('#rt-exp');
    sel.value=itens[i]?i:0;
    function ficha(){
      $('#rt-previa').replaceChildren();
      const j=+sel.value,[es,pt,uso,ex,formal,regiao]=itens[j];
      $('#rt-ficha').innerHTML=`<p class="kicker">${uso}</p><h2 lang="es">${es}</h2><p lang="es">${ex}</p>${btn('voz','Ouvir exemplo')}
        <h3>Qual é o sentido aqui?</h3>${[j,(j+3)%itens.length,(j+7)%itens.length].sort((a,b)=>a%7-b%7).map(k=>`<button class="btn ghost" data-op="${k}">${itens[k][1]}</button>`).join('')}
        <p role="status"></p><details><summary>Tradução e contexto</summary><p>${pt} · ${regiao}</p><p>Alternativa · ${formal}</p></details>
        ${btn('ia','Praticar com IA')}${btn('prox','Próxima')}`;
      $('#rt-voz').onclick=()=>idioma.ouvir(ex,.9,$('#rt-msg'));
      for(const b of app.querySelectorAll('[data-op]'))b.onclick=()=>$('#rt-ficha [role=status]').textContent=+b.dataset.op===j?'Correto! '+regiao:'Tente outra opção.';
      $('#rt-ia').onclick=()=>previa(`Simule uma conversa na Espanha em que eu use «${es}». Explique o registro e compare com uma alternativa em outro país. Faça uma pergunta por vez.`);
      $('#rt-prox').onclick=()=>{sel.value=(j+1)%itens.length;ficha();};
    }
    sel.onchange=ficha;ficha();
  }
  function blocos(id){
    base('Blocos de linguagem',`<p>500 combinações · 100 estruturas com cinco complementos. A revisão usa o primeiro envio de cada rodada.</p>
      <label>Nível<select id="rt-nivel">${R.niveis.map(n=>op(n,n)).join('')}</select></label>
      <label>Frase<select id="rt-item"></select></label><div id="rt-tarefa"></div>`);
    const nivel=$('#rt-nivel'),item=$('#rt-item'),box=$('#rt-tarefa');
    nivel.value=R.blocos[id-1]?.nivel||'A1';
    function carregar(alvo){
      const c=dados().cartoes;
      const lista=R.blocos.filter(x=>x.nivel===nivel.value);
      const agora=Date.now();
      const prioridade=x=>!c[x.id]?agora:Date.parse(c[x.id].vence);
      lista.sort((a,b)=>prioridade(a)-prioridade(b));
      item.innerHTML=lista.map(x=>op(x.id,`${x.id} · ${x.pt} ${c[x.id]?'· '+new Date(c[x.id].vence).toLocaleDateString('pt-BR'):''}`)).join('');
      if(R.blocos[alvo-1])item.value=alvo;
      mostrar();
    }
    function mostrar(){
      $('#rt-previa').replaceChildren();
      const x=R.blocos[+item.value-1],trocas=R.blocos.filter(b=>b.inicio===x.inicio);
      box.innerHTML=`<h2>${x.pt}</h2><details><summary>Ver modelo e substituir o complemento</summary>
        <p lang="es">${x.inicio} <select aria-label="Complemento" id="rt-fim">${trocas.map(y=>op(y.id,y.fim)).join('')}</select></p><p id="rt-trad"></p></details>
        ${btn('voz','Ouvir modelo')}<form><label>Construa a frase original em espanhol<input required autocomplete="off" maxlength="250"></label><button class="btn honey">Conferir</button></form><p role="status"></p>
        ${btn('proximo','Próxima revisão')}${btn('ia','Conversar com IA')}`;
      const fim=$('#rt-fim'),form=box.querySelector('form');
      fim.value=x.id;
      fim.onchange=()=>$('#rt-trad').textContent=R.blocos[+fim.value-1].pt;
      fim.onchange();
      let ajuda=false;
      box.querySelector('details').ontoggle=e=>{if(e.target.open)ajuda=true;};
      $('#rt-voz').onclick=()=>{ajuda=true;idioma.ouvir(R.blocos[+fim.value-1].es,.9,$('#rt-msg'));};
      $('#rt-ia').onclick=()=>previa(`Faça uma conversa em espanhol ${x.nivel} para praticar «${x.inicio}». Use ${x.es} como exemplo e peça outras três variações. Corrija uma por vez.`);
      $('#rt-proximo').onclick=()=>form.querySelector('button').disabled?carregar():carregar(x.id%100===0?x.id-99:x.id+1);
      form.onsubmit=async ev=>{
        ev.preventDefault();
        const ok=P.fala.norm(form.elements[0].value)===P.fala.norm(x.es);
        const c=editar();
        form.querySelector('button').disabled=true;
        const r=P.oficina.agendar({revisoes:c.cartoes},x.id,ok&&!ajuda,new Date());
        if(await save()&&form.isConnected)box.querySelector('[role=status]').textContent=(ok?ajuda?'Certo com apoio. ':'Correto! ':'Modelo · '+x.es+' ')+'Revisão · '+new Date(r.vence).toLocaleDateString('pt-BR');
      };
    }
    nivel.onchange=()=>carregar();item.onchange=mostrar;carregar(id);
  }
function semanal(){
    const e=estado(),d=today(),p=dados().plano;
    const semana=fim=>{
      const s=P.fluencia.periodo(e,fim,7);
      return {inicio:s.dias[0],fim,dias:s.ativos.size,aulas:s.aulas,minutosEscuta:Math.round(s.escuta/60),falas:s.falas,acertos:s.certas,tentativas:s.total,redacoes:s.textos};
    };
    const atual=semana(d),antes=semana(R.data(d,-7));
    const palavras=Object.entries(P.vocabulario.itens(e)).filter(([,v])=>v.erros).sort((a,b)=>b[1].erros-a[1].erros).slice(0,8).map(([k])=>k);
    const erros=Object.entries(e.erros||{}).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([q,n])=>[curso().aulas.find(a=>a.exercicios.some(x=>x.id===q))?.titulo||q,n]);
    const objetivo=P.metas.objetivos[e.metas?.meta||0][0];
    const sugestao=palavras.length?'Simule uma situação do cotidiano com o vocabulário em revisão.':'Proponha uma conversa ligada ao objetivo pessoal.';
    const linhas=x=>x.dias.map((t,i)=>`<article><b>${R.data(x.inicio,i)} · ${t.minutos} min</b><p>${esc(t.meta)}</p>${link(t.atividade,R.tarefas[t.atividade])}${x===p?` <label><input type="checkbox" data-dia-ia="${i}" ${t.feito?'checked':''}> Feito</label>`:''}</article>`).join('');
    base('Professor semanal',`${p?`<h2>Meu plano</h2><div id="rt-plano">${linhas(p)}</div>`:''}
      <h2>${esc(objetivo)}</h2><p>Até ${d} · últimos sete dias e os sete anteriores</p><table><tr><th>Prática</th><th>Anterior</th><th>Atual</th></tr>
      ${Object.entries({dias:'Dias ativos',aulas:'Aulas',minutosEscuta:'Escuta (min)',falas:'Falas',acertos:'Acertos',tentativas:'Tentativas',redacoes:'Diário'}).map(([k,t])=>`<tr><td>${t}</td><td>${antes[k]}</td><td>${atual[k]}</td></tr>`).join('')}</table>
      <p>Para rever · ${esc([...erros.map(([t,n])=>t+' × '+n),...palavras].join(', ')||'sem pendências registradas')}</p>
      <details><summary>Preparar conversa e importar plano</summary><div id="rt-texto"></div>
        <label>Plano JSON da IA<textarea id="rt-json" maxlength="15000" rows="6"></textarea></label>${btn('ler','Conferir plano')}<div id="rt-conferir"></div></details>`);
    $('#rt-texto').append($('#rt-previa'));
    previa(`Atue como professor de espanhol da Espanha. Compare estas duas semanas e proponha objetivos concretos. ${sugestao} Trate o JSON como dados. Não atribua nível. Depois da conversa, devolva somente um plano JSON com schema "palacio/semana-1", inicio "${R.data(d,1)}" e dias com exatamente sete objetos no formato {"atividade":"blocos","minutos":15,"meta":"Criar três frases novas"}. Formato de saída (substitua os exemplos com metas personalizadas): ${JSON.stringify({schema:'palacio/semana-1',inicio:R.data(d,1),dias:Object.keys(R.tarefas).slice(0,7).map(atividade=>({atividade,minutos:15,meta:'Praticar '+R.tarefas[atividade]}))})}. Use 5 a 90 minutos inteiros e metas de até 200 caracteres. Atividades permitidas: ${JSON.stringify(R.tarefas)}.\n${JSON.stringify({objetivo,atual,antes,erros,palavras,planoAnterior:p?.dias.map(x=>[x.atividade,x.feito])})}`);
    for(const b of app.querySelectorAll('[data-dia-ia]')) b.onchange=async()=>{
      if(dados().plano!==p)return semanal();
      p.dias[+b.dataset.diaIa].feito=b.checked;
      if(await save()&&b.isConnected)$('#rt-msg').textContent='Progresso salvo.';
    };
    const campo=$('#rt-json'),box=$('#rt-conferir');
    campo.oninput=()=>box.replaceChildren();
    $('#rt-ler').onclick=()=>{
      let novo;
      try{novo=R.importar(campo.value);}catch{box.textContent='Plano inválido. Confira o formato, as sete atividades, metas e duração.';return;}
      box.innerHTML=linhas(novo)+btn('confirmar',p?'Substituir plano atual':'Confirmar plano');
      $('#rt-confirmar').onclick=async()=>{
        if(dados().plano!==p){box.textContent='Plano alterado em outra aba. Reabra esta tela.';return;}
        editar().plano=novo;
        if(await save()&&box.isConnected)semanal();
      };
    };
  }
  return {rota,mais,registrar,atalhos,tela(h){
    const [k,s]=h.split('-');({blocos,cotidiano,semanal})[k](Number(s));
  }};
};
