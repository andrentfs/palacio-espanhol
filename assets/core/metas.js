(function(root,criar){
  if(typeof module==='object'&&module.exports) module.exports=criar(require('./tempo.js'),require('./fluencia.js'));
  else root.Palacio.metas=criar(root.Palacio.tempo,root.Palacio.fluencia);
})(globalThis,function(T,F){
  const objetivos=[
    ['Estudo completo',0],
    ['Viajar para a Espanha',2,'guia','situacoes','vivir'],
    ['Morar na Espanha',2,'situacoes','vivir','personagens-isabel'],
    ['Trabalhar no exterior',3,'personagens-diego','personagens-javier','diario'],
    ['Preparar o DELE',1,'dele','ouvido','diario'],
    ['Conversar naturalmente',0,'ouvido','personagens','falar']
  ];
  const vazio=()=>({v:1,meta:0,min:30,associacoes:{},dias:{}});
  const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const dia=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
  function valido(m){
    return obj(m)&&m.v===1&&Number.isInteger(m.meta)&&!!objetivos[m.meta]&&[15,30,40].includes(m.min)&&
      obj(m.associacoes)&&Object.entries(m.associacoes).every(([k,x])=>/^[1-9]\d{0,3}$/.test(k)&&typeof x==='string'&&x.length<=180)&&
      obj(m.dias)&&Object.entries(m.dias).every(([k,x])=>dia(k)&&obj(x)&&typeof x.limpo==='boolean'&&typeof x.reviu==='boolean'&&
        Array.isArray(x.recuperadas)&&x.recuperadas.every(w=>typeof w==='string'&&/^[a-záéíóúüñ]{1,40}$/.test(w)));
  }
  function registro(e,d){
    const m=e.metas||=vazio();
    return m.dias[d]||={limpo:false,reviu:false,recuperadas:[]};
  }
  function semana(e,hoje){
    const s=F.periodo(e,hoje,7),dentro=d=>s.dias.includes(d);
    const registros=s.dias.map(d=>e.metas?.dias[d]||{});
    const recuperadas=new Set(registros.flatMap(x=>x.recuperadas||[]));
    const audios=new Set((e.pratica?.resultados||[]).filter(x=>x.tipo==='podcast'&&!x.apoio&&x.acertos[0]&&dentro(T.diaLocal(x.data))).map(x=>x.id));
    const conversas=Object.values(e.fala?.conversas||{}).filter(x=>dentro(T.diaLocal(x.t)));
    return [
      ['Estudar nos sete dias',s.ativos.size,7,'central'],
      ['Frase diária sem sinais de portunhol',registros.filter(x=>x.limpo).length,7,'semana'],
      ['Episódios acertados sem apoio',audios.size,3,'podcast'],
      ['Conversas diferentes concluídas',conversas.length,2,'falar'],
      ['Palavras com erro anterior recuperadas de primeira',recuperadas.size,5,'palavras'],
      ['Dias com reconstrução correta do palácio',registros.filter(x=>x.reviu).length,3,'mental']
    ];
  }
  function adaptar(p,m,peso){
    if(!m?.meta) return p;
    const nomes={guia:'Praticar frases de viagem',situacoes:'Simular situações reais',vivir:'Cumprir missão na Espanha',ouvido:'Treinar escuta',personagens:'Conversar com personagens',falar:'Praticar fala',dele:'Praticar para o DELE',diario:'Escrever no diário','personagens-isabel':'Negociar um aluguel','personagens-diego':'Ensaiar entrevista','personagens-javier':'Negociar um prazo'};
    const opcoes=objetivos[m.meta].slice(2).sort((a,b)=>peso(a)-peso(b));
    for(const t of p.etapas) if(/^(podcast-|biblioteca-|diario$)/.test(t.id)){
      t.id=opcoes.shift();t.nome=nomes[t.id];
    }
    return p;
  }
  function historico(e,hoje,sessoes){
    const fim=F.periodo(e,hoje,30);
    const antes=new Date(fim.dias[0]+'T12:00Z');antes.setUTCDate(antes.getUTCDate()-1);
    const resumo=p=>({dias:p.ativos.size,aulas:p.aulas,acertos:p.certas,tentativas:p.total,falas:p.falas,escutaMin:Math.round(p.escuta/60)});
    const erros=new Map();
    for(const s of sessoes) for(const x of s.dados.exercicios) if(x.resultado==='erro'){
      const k=x.habilidade||x.tipoErro||'Aula '+x.aula;
      erros.set(k,(erros.get(k)||0)+1);
    }
    return {objetivo:objetivos[e.metas?.meta||0][0],ultimos30:resumo(fim),anteriores:resumo(F.periodo(e,antes.toISOString().slice(0,10),30)),
      recorrentes:[...erros].filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1]).slice(0,6),
      avaliacoesExternas:sessoes.slice(-5).map(x=>[x.importadaEm.slice(0,10),x.dados.resumo?.slice(0,250),x.dados.recomendacoes.slice(0,2)]),
      pendentes:Object.entries(e.erros||{}).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).slice(0,8)};
  }
  return {objetivos,vazio,valido,registro,semana,adaptar,historico};
});
