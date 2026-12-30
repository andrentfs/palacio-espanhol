window.Palacio.criarCentral=function({app,estado,curso,save,esc,today,copy,getEx,pendentes,confere,expected,atividades}){
const P=window.Palacio,C=P.central,$=s=>app.querySelector(s);
  const dados=()=>estado().central||C.vazio(), editar=()=>estado().central||=C.vazio();
  const nomes={central:'Central de estudos',precisao:'Treino por erro',acervo:'Acervo',evolucao:'Evolução',desafio:'Desafio mensal'};
  const rota=h=>Object.hasOwn(nomes,h);
  const links=()=>`<nav class="vj-links" aria-label="Estudo personalizado">${Object.entries(nomes).map(([h,n])=>`<a href="#${h}">${n}</a>`).join('')}</nav>`;
  const btn=(id,t)=>`<button type="button" class="btn ghost" id="ct-${id}">${esc(t)}</button>`;
  const op=(v,t)=>`<option value="${esc(v)}">${esc(t)}</option>`;
  function base(h,html){
    app.innerHTML=`<section class="band"><div class="wrap vj fu ct">${links()}<h1>${nomes[h]}</h1>${html}<p role="status" id="ct-msg"></p></div></section>`;
  }
  function alvos(){
    const lista=pendentes(),vistos=new Set(lista.map(x=>x.ref));
    for(const t of dados().treinos.slice().reverse()) if(!vistos.has(t.ref)){
      lista.push({ref:t.ref,erros:0}); vistos.add(t.ref);
    }
    return lista.map(x=>{
      const g=getEx(x.ref);
      if(!g||!['escolha','lacuna','erro','traduzir','ordem'].includes(g.ex.tipo)) return null;
      const ultimo=estado().eventos.findLast(e=>e.q===x.ref&&e.ok===false);
      const dias=C.rodada(dados(),x.ref,ultimo?P.tempo.diaLocal(ultimo.t):'');
      const hoje=dados().treinos.findLast(t=>t.ref===x.ref)?.dia===today();
      return {...x,...g,dias,peso:(dias>=3?100:hoje?50:0)+dias-Math.min(10,x.erros)};
    }).filter(Boolean).sort((a,b)=>a.peso-b.peso);
  }
  function catalogo(){
    const e=estado(),lista=[],fracas=new Set(alvos().filter(x=>x.dias<3).map(x=>x.src.id));
    const add=(id,tipo,nivel,nome,tema,feito,sug=false,h=id)=>{
      lista.push({id,h,tipo,nivel,nome,feito:!!feito,sug,busca:C.norm([tipo,nome,tema].join(' '))});
    };
    for(const a of curso().aulas) add('aula-'+a.id,'Aula',a.video?.nivel||'',a.titulo,[a.foco,...a.exemplos].join(' '),e.aulas[a.id]?.status==='concluido',fracas.has(a.id),'aula-'+a.num);
    for(const tipo of P.pratica.tipos) for(const n of P.pratica.catalogo(tipo)){
      const r=e.pratica?.resultados.findLast(x=>x.tipo===tipo&&x.id===n.id);
      add(tipo+'-'+n.id,{biblioteca:'Leitura',podcast:'Podcast',dele:'DELE'}[tipo],n.id.slice(0,2).toUpperCase(),tipo==='podcast'?n.episodio:n.livro,
        tipo==='podcast'?n.falas.join(' '):tipo==='dele'?n.aviso:n.texto,r,r?.acertos.includes(false));
    }
    for(const c of P.viagem.historias) add('historias-'+c.id,'História',c.nivel,c.titulo,c.inicio,e.viagem?.finais[c.id]);
    for(const c of P.viagem.missoes) add('vivir-'+c.id,'Missão',c.nivel,c.palabra,c.local+' '+c.voz,e.viagem?.cartoes[c.id],e.viagem?.cartoes[c.id]?.erros>0);
    for(const c of P.fluencia.pessoas) add('personagens-'+c.id,'Personagem',c.nivel,c.nome+' · '+c.meta,c.papel,e.fluencia?.cenas[c.id]);
    return lista;
  }
  const filtros={q:'',nivel:'',tipo:'',modo:''};
  function acervo(){
    const itens=catalogo();
    base('acervo',`<label>Buscar em ${itens.length} atividades<input id="ct-q" type="search" placeholder="Ex. pretérito, mochila, Madrid"></label>
      <div class="row">${[['nivel','Nível',['A1','A2','B1','B2','C1']],['tipo','Atividade',[...new Set(itens.map(x=>x.tipo))]],['modo','Mostrar',['Favoritos','Recentes','Recomendados','Concluídos','Pendentes']]].map(([k,n,ops])=>`<label>${n}<select id="ct-${k}">${op('','Tudo')+ops.map(t=>op(t,t)).join('')}</select></label>`).join('')}</div>
      <details><summary>Minhas listas</summary><label>Nome da lista<input maxlength="45" id="ct-nome"></label>${btn('criar','Criar lista')} ${btn('excluir','Excluir lista selecionada')}</details>
      <p id="ct-total" aria-live="polite"></p><div id="ct-lista"></div>${btn('mais','Mostrar mais')}`);
    dados().listas.forEach((l,i)=>$('#ct-modo').add(new Option(l.nome,'l'+i)));
    let limite=20;
    function mostrar(){
      const c=dados(),m=filtros.modo,l=c.listas[Number(m.slice(1))];
      const filtro={'Favoritos':x=>c.favoritos.includes(x.id),'Recentes':x=>c.recentes.includes(x.id),'Recomendados':x=>x.sug,'Concluídos':x=>x.feito,'Pendentes':x=>!x.feito};
      const r=itens.filter(x=>x.busca.includes(C.norm(filtros.q))&&(!filtros.nivel||x.nivel===filtros.nivel)&&(!filtros.tipo||x.tipo===filtros.tipo)&&
        (m.startsWith('l')?l?.itens.includes(x.id):!m||filtro[m](x)));
      if(m==='Recentes') r.sort((a,b)=>c.recentes.indexOf(a.id)-c.recentes.indexOf(b.id));
      $('#ct-total').textContent=r.length+' resultados'+(m==='Recomendados'?' · Com erros registrados':m==='Recentes'?' · Abertos pelo acervo':'');
      $('#ct-excluir').disabled=!m.startsWith('l');
      $('#ct-mais').hidden=r.length<=limite;
      $('#ct-lista').innerHTML=r.slice(0,limite).map(x=>`<article class="ct-item"><a href="#${x.h}" data-id="${x.id}"><small>${esc(x.tipo)} · ${esc(x.nivel)} ${x.feito?'✓':''}</small><br><b>${esc(x.nome)}</b></a>
        <button type="button" class="btn ghost" data-fav="${x.id}" aria-pressed="${c.favoritos.includes(x.id)}" aria-label="Favorito · ${esc(x.nome)}">${c.favoritos.includes(x.id)?'★':'☆'}</button>
        ${c.listas.length?`<select aria-label="Editar listas de ${esc(x.nome)}" data-list="${x.id}">${op('','Listas…')+c.listas.map((l,i)=>op(i,(l.itens.includes(x.id)?'Remover de ':'Adicionar a ')+l.nome)).join('')}</select>`:''}</article>`).join('');
    }
    for(const k in filtros){
      const el=$('#ct-'+k); el.value=filtros[k]; filtros[k]=el.value;
      el.oninput=()=>{filtros[k]=el.value;limite=20;mostrar();};
    }
    $('#ct-mais').onclick=()=>{limite+=20;mostrar();};
    $('#ct-criar').onclick=async()=>{
      const nome=$('#ct-nome').value.trim();
      if(!nome||dados().listas.length>=30||dados().listas.some(l=>l.nome===nome)) return $('#ct-msg').textContent='Use um nome único. Limite de 30 listas.';
      editar().listas.push({nome,itens:[]});
      if(await save()&&$('#ct-lista')) acervo();
    };
    $('#ct-excluir').onclick=async()=>{
      if(!filtros.modo.startsWith('l')||!confirm('Excluir a lista? O progresso será mantido.')) return;
      editar().listas.splice(Number(filtros.modo.slice(1)),1); filtros.modo='';
      if(await save()&&$('#ct-lista')) acervo();
    };
    $('#ct-lista').onclick=e=>{
      const a=e.target.closest('[data-id]'),b=e.target.closest('[data-fav]');
      if(a){
        const c=editar(); c.recentes=[a.dataset.id,...c.recentes.filter(x=>x!==a.dataset.id)].slice(0,30); save();
      }
      if(b){C.alternar(editar().favoritos,b.dataset.fav); save(); mostrar();}
    };
    $('#ct-lista').onchange=e=>{
      const el=e.target;
      if(el.dataset.list&&el.value!==''){C.alternar(editar().listas[+el.value].itens,el.dataset.list); save(); mostrar();}
    };
    mostrar();
  }
function central(){
    const p=dados().plano;
    if(p){
      const atual=p.etapas[p.i];
      base('central',`<p>${P.metas.objetivos[estado().metas?.meta||0][0]}</p><p>Etapa ${p.i+1} de ${p.etapas.length} · ${atual.min} min</p><progress max="${p.etapas.length}" value="${p.i}"></progress>
        <ol>${p.etapas.map((t,i)=>`<li ${i===p.i?'aria-current="step"':''}>${i<p.i?'✓ ':''}${esc(t.nome)} · ${t.min} min</li>`).join('')}</ol>
        <p>Ao voltar, confirme o que fez para avançar. A confirmação só move o roteiro.</p>
        <a class="btn honey" id="ct-ir" href="#${atual.id}">${esc(atual.nome)}</a> ${btn('ok','Concluí esta etapa')} ${btn('fim','Encerrar roteiro')}`);
      $('#ct-ok').onclick=async e=>{
        e.currentTarget.disabled=true;
        const fim=++p.i===p.etapas.length;
        if(fim) editar().plano=null;
        if(await save()&&$('#ct-ok')){
          central();
          if(fim) $('#ct-msg').textContent='Roteiro concluído!';
        }
      };
      $('#ct-fim').onclick=async()=>{
        if(!confirm('Encerrar este roteiro? Suas atividades serão mantidas.')) return;
        editar().plano=null;
        if(await save()&&$('#ct-fim')) central();
      };
      return;
    }
    const lista=catalogo();
    function escolher(tipo){
      const itens=lista.filter(x=>x.tipo===tipo);
      return (itens.find(x=>x.sug)||itens.find(x=>!x.feito)||itens[0]).id;
    }
    base('central',`<p>Retome a etapa atual mesmo em outro dia. A prioridade é rever erros e depois explorar atividades pendentes.</p>
      <label>Meu objetivo<select id="ct-meta">${P.metas.objetivos.map(([t],i)=>op(i,t)).join('')}</select></label>
      <label>Tempo disponível<select id="ct-min">${[15,30,40].map(n=>op(n,n+' min')).join('')}</select></label><div class="panel" id="ct-plano"></div>${btn('iniciar','Iniciar roteiro')}`);
    const min=$('#ct-min');
    const meta=$('#ct-meta'),e=estado();
    min.value=String(e.metas?.min||30); meta.value=String(e.metas?.meta||0);
    function peso(id){
      if(id==='ouvido'&&e.bolso?.repetir.length) return -1;
      if(id==='dele'&&e.pratica?.resultados.findLast(x=>x.tipo==='dele')?.acertos.includes(false))return -1;
      if(id==='vivir'&&Object.values(e.viagem?.cartoes||{}).some(x=>x.erros))return -1;
      if(id==='diario')return Number(!!e.fluencia?.diario[today()]);
      if(id.startsWith('personagens-'))return Number(!!e.fluencia?.cenas[id.slice('personagens-'.length)]);
      if(id==='situacoes')return Number(e.bolso?.finais.length===16);
      if(id==='guia')return Number(!!e.bolso?.favoritos.length);
      return 0;
    }
    let novo;
    meta.onchange=min.onchange=()=>{
      novo=C.plano(+min.value,escolher('Podcast'),escolher('Leitura'),estado().revisaoAtual||atividades().revisar);
      P.metas.adaptar(novo,{meta:+meta.value},peso);
      $('#ct-plano').innerHTML=novo.etapas.map(t=>`<p>${t.min} min · ${t.nome} ${esc(lista.find(x=>x.id===t.id)?.nome||'')}</p>`).join('');
    };
    min.onchange();
    $('#ct-iniciar').onclick=async()=>{
      const prefs=estado().metas||=P.metas.vazio();
      prefs.meta=+meta.value; prefs.min=+min.value;
      editar().plano=novo;
      if(await save()&&min.isConnected) central();
    };
  }
  function barra(h){
    const p=dados().plano;
    if(!p||h==='central'||!app.querySelector('.wrap')) return;
    app.querySelector('.wrap').insertAdjacentHTML('afterbegin',`<p class="ct-voltar"><a href="#central">← Roteiro · ${p.i+1}/${p.etapas.length} · ${esc(p.etapas[p.i].nome)}</a></p>`);
  }
  function precisao(){
    const fila=alvos(),a=curso().aulas.find(l=>l.exercicios.some(x=>x.tipo==='lacuna'));
    if(!fila.length) fila.push({src:a,ex:a.exercicios.find(x=>x.tipo==='lacuna'),dias:0,erros:0});
    base('precisao',`<p>Depois do primeiro acerto, as pistas diminuem. Acerte em três dias diferentes sem errar para marcar recuperação neste treino.</p>
      <label>Questão<select id="ct-alvo">${fila.map((x,i)=>op(i,`${x.src.num} · ${x.src.titulo} · ${x.ref||'Aquecimento'} · ${Math.min(x.dias,3)}/3`)).join('')}</select></label><div id="ct-treino" class="panel"></div>`);
    const el=$('#ct-alvo'),box=$('#ct-treino');
    function pergunta(){
      const {ex:x,src,dias,ref=x.id,erros}=fila[+el.value];
      const inteira=x.tipo==='lacuna'&&dias>0;
      const texto=x.tipo==='ordem'?(dias&&x.trad?x.trad:x.palavras.slice().reverse().join(' · ')):x.tipo==='traduzir'?x.pt:x.frase;
      const guia={ordem:'Reconstrua a frase',erro:'Corrija a frase',traduzir:'Traduza para espanhol',escolha:'Escreva a opção correta',lacuna:inteira?'Escreva a frase completa':'Complete a lacuna'};
      box.innerHTML=`<small>${erros?erros+' erro(s) no curso':'Prática'} · ${esc(src.foco)}</small><h2>${guia[x.tipo]}</h2><p>${esc(texto)}</p>
        <p>${esc(x.opcoes?.join(' · ')||(!dias&&x.dica)||'')}</p><form><input aria-label="Resposta" required maxlength="450"><button class="btn honey">Conferir</button></form><div role="status"></div>`;
      const form=box.querySelector('form');
      form.onsubmit=async ev=>{
        ev.preventDefault();
        const valor=form.querySelector('input').value.trim();
        if(!valor) return;
        form.querySelector('button').disabled=true;
        const ok=inteira?x.resposta.some(r=>P.fala.norm(x.frase.replace('___',r))===P.fala.norm(valor)):confere(x,valor);
        const sinais=ok||x.tipo==='escolha'?[]:P.portunhol.verificar(valor).map(s=>(s.trecho.toLowerCase()+' → '+s.sugestao).slice(0,100));
        const c=editar();
        c.treinos.push({dia:today(),ref,ok,sinais});
        c.treinos=c.treinos.slice(-500);
        const salvo=await save();
        if(!form.isConnected) return;
        const n=alvos().find(t=>t.ref===ref)?.dias||0;
        box.querySelector('[role=status]').innerHTML=`<h3>${ok?'Correto':'Reveja a resposta'}</h3><p>${esc(expected(x))}</p><p>${esc(x.explica||src.foco)}</p>
          ${sinais.map(s=>`<p>Possível portunhol · ${esc(s)}</p>`).join('')}
          <p>${salvo?n>=3?'Recuperação registrada neste treino':n+'/3 dias com acerto':'Falha ao salvar'}</p>
          ${btn('proximo','Continuar treino')} <a href="#reforco-${src.num}">Praticar em contexto</a>`;
        $('#ct-proximo').onclick=precisao;
      };
    }
    el.onchange=pergunta; pergunta();
  }
  function desafio(){
    const dia=today(),prova=C.desafio(dia),feita=dados().provas.find(x=>x.dia.slice(0,7)===dia.slice(0,7));
    base('desafio',`<p>Quatro frases do mês · ${dia.slice(0,7)}. Uma tentativa por mês, sem consulta. Este exercício não certifica nível.</p>`+
      (feita?`<h2>${feita.pontos}/4 acertos</h2><a href="#evolucao">Abrir relatório</a>`:
      `<form class="panel" id="ct-prova">${prova.map(([q])=>`<label lang="es">${esc(q)}<input required maxlength="50" autocomplete="off"></label>`).join('')}<button class="btn honey">Finalizar desafio</button></form>`));
    if(feita) return;
    $('#ct-prova').onsubmit=async ev=>{
      ev.preventDefault();
      const form=ev.target;
      form.querySelector('button').disabled=true;
      const ok=prova.map(([,r],i)=>form.elements[i].value.trim().toLowerCase()===r);
      const c=editar();
      c.provas.push({dia,pontos:ok.filter(Boolean).length}); c.provas=c.provas.slice(-120);
      if(await save()&&form.isConnected){
        desafio();
        $('#ct-msg').innerHTML=prova.map(([q,r,t],i)=>`<p>${ok[i]?'✓':'✗'} ${t} · ${esc(q.replace('___',r))}</p>`).join('');
      }
    };
  }
function evolucao(){
    const e=estado(),c=dados(),mes=today().slice(0,7);
    const ant=new Date(Date.UTC(+mes.slice(0,4),+mes.slice(5)-2,1)).toISOString().slice(0,7);
    const porMes=new Map(),temas=new Map(),sinais=new Map();
    function contar(m,k,ok){
      const r=m.get(k)||[0,0]; r[1]++; if(ok) r[0]++; m.set(k,r);
    }
    function registrar(t,k,ok){
      const m=P.tempo.diaLocal(t).slice(0,7);
      if(m===ant||m===mes) contar(porMes,m+k,ok);
    }
    for(const x of e.eventos){
      if(x.k!=='tentativa'||x.n!==1||x.assist||typeof x.ok!=='boolean') continue;
      const g=getEx(x.q);
      if(!g) continue;
      registrar(x.t,'Exercícios',x.ok);
      const tema=P.aprendizagem.classificar(g.ex.explica||'')[0]?.nome||g.src.titulo;
      contar(temas,tema,x.ok);
    }
    for(const x of e.pratica?.resultados||[]) if(!x.apoio) x.acertos.forEach((ok,i)=>registrar(x.data,x.tipo==='podcast'||i===1?'Escuta':'Leitura',ok));
    for(const t of c.treinos) for(const s of t.sinais) sinais.set(s,(sinais.get(s)||0)+1);
    const linhas=['Exercícios','Leitura','Escuta'].map(k=>[k,...[ant,mes].map(m=>porMes.get(m+k)?.join('/')||'—')]);
    const mapa=[...temas].sort(([,a],[,b])=>b[1]-b[0]-(a[1]-a[0]));
    const vocab=Object.entries(P.vocabulario.itens(e)).filter(([,v])=>v.n);
    const dif=vocab.filter(([,v])=>v.erros).sort((a,b)=>b[1].erros-a[1].erros);
    const palavras=`${vocab.length} revisadas · ${vocab.filter(([,v])=>v.n>=3&&!v.erros).length} com pelo menos três revisões sem erro · ${dif.length} com erros`;
    const diario=e.fluencia?.diario||{},dias=Object.keys(diario).sort().reverse();
    const erros=alvos().filter(x=>x.erros).sort((a,b)=>b.erros-a.erros).slice(0,8);
    const recorrentes=[...sinais].filter(([,n])=>n>=2).map(([s,n])=>s+' × '+n);
    const relatorio={meses:[ant,mes],acertos:linhas,temas:mapa.slice(0,10),palavras,
      rever:dif.slice(0,8).map(([k])=>k),erros:erros.map(x=>[x.src.titulo,x.ex.explica,x.erros]),possivelPortunhol:recorrentes,desafios:c.provas.slice(-6)};
    base('evolucao',`<p>Acertos sobre tentativas sem apoio. Nas aulas vale a primeira resposta. Traço indica ausência de prática registrada. O mês atual está em andamento.</p>
      <table><thead><tr><th>Habilidade</th><th>${ant}</th><th>${mes}</th></tr></thead><tbody>${linhas.map(l=>`<tr>${l.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <h2>Mapa de temas</h2><p>Histórico por tema da explicação ou da aula, começando por mais erros.</p>
      ${mapa.map(([t,[n,total]])=>`<div class="pr-metrica">${esc(t)} <progress max="${total}" value="${n}"></progress> ${n}/${total}</div>`).join('')||'Responda às questões das aulas para começar.'}
      <h2>Erros pendentes</h2>${erros.map(x=>`<p>${x.erros} × ${esc(x.ex.explica||x.src.foco)} · ${Math.min(x.dias,3)}/3 dias de recuperação</p>`).join('')||'Nenhum erro pendente para o treino.'}
      ${recorrentes.length?`<p>Possível portunhol recorrente · ${esc(recorrentes.join(', '))}</p>`:''}
      <p><a href="#precisao">Treinar agora</a></p><h2>Palavras</h2>${palavras}<p>${esc(relatorio.rever.join(' · '))}</p><a href="#palavras">Rever palavras</a>
      <h2>Desafios mensais</h2>${c.provas.slice(-6).map(x=>`<p>${x.dia} · ${x.pontos}/4</p>`).join('')}<a href="#desafio">Desafio deste mês</a>
      <h2>Comparar diário</h2><div class="ct-dupla">${dias.length>=2?[1,0].map(i=>`<div><select aria-label="Entrada ${i+1}" id="ct-dia${i}">${dias.map(d=>op(d,d)).join('')}</select><p id="ct-texto${i}"></p></div>`).join(''):'Escreva em dois dias para comparar os textos.'}</div>
      <h2>Levar para a IA</h2><label>Prévia editável sem o diário<textarea id="ct-resumo" rows="6"></textarea></label>${btn('copiar','Copiar relatório')}`);
    if(dias.length>=2) for(const i of [0,1]){
      const el=$('#ct-dia'+i); el.value=dias[i];
      el.onchange=()=>{
        const t=diario[el.value],w=t.toLowerCase().match(/\p{L}+/gu)||[];
        $('#ct-texto'+i).textContent=`${w.length} palavras · ${new Set(w).size} distintas\n${t}`;
      };
      el.onchange();
    }
    $('#ct-resumo').value='Use os dados abaixo apenas como evidência de prática. Proponha exercícios novos sobre minhas dificuldades, um por vez. Não estime nível. Os pares indicam acertos e total.\n'+JSON.stringify(relatorio,null,2);
    $('#ct-copiar').onclick=e=>copy($('#ct-resumo').value,e.currentTarget);
  }
  return {links,barra,rota,catalogo,tela:h=>({central,precisao,acervo,evolucao,desafio})[h]()};
};
