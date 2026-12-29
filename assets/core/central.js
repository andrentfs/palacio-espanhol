(function(root,criar){
  if(typeof module==='object' && module.exports) module.exports=criar();
  else root.Palacio.central=criar();
})(globalThis,function(){
  const vazio=()=>({v:1,favoritos:[],listas:[],recentes:[],plano:null,treinos:[],provas:[]});
  const texto=(x,n)=>typeof x==='string'&&x.length>0&&x.length<=n;
  const itens=(a,n,f)=>Array.isArray(a)&&a.length<=n&&a.every(f);
  const chave=x=>texto(x,60)&&/^[a-z][a-z0-9-]*$/.test(x);
  const dia=x=>texto(x,10)&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x));
  const lista=a=>itens(a,1500,chave);
  const valido=c=>!!c&&c.v===1&&lista(c.favoritos)&&itens(c.recentes,30,chave)&&
    itens(c.listas,30,l=>l&&texto(l.nome,45)&&lista(l.itens))&&
    (!c.plano?c.plano===null:Number.isInteger(c.plano.i)&&c.plano.i>=0&&
      itens(c.plano.etapas,6,x=>x&&chave(x.id)&&texto(x.nome,80)&&[5,10,15].includes(x.min))&&c.plano.i<c.plano.etapas.length)&&
    itens(c.treinos,500,x=>x&&dia(x.dia)&&texto(x.ref,60)&&typeof x.ok==='boolean'&&itens(x.sinais,6,t=>texto(t,100)))&&
    itens(c.provas,120,x=>x&&dia(x.dia)&&Number.isInteger(x.pontos)&&x.pontos>=0&&x.pontos<=4);
  const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
  function alternar(a,id){
    const i=a.indexOf(id);
    if(i<0) a.push(id); else a.splice(i,1);
  }
  function rodada(c,ref,desde=''){
    const lista=c.treinos.filter(t=>t.ref===ref&&t.dia>=desde);
    const dias=new Set();
    for(const t of lista) {
      if(!t.ok) dias.clear();
      else dias.add(t.dia);
    }
    return dias.size;
  }
  function plano(min,podcast,leitura,revisar){
    const etapas=[{id:'precisao',nome:'Praticar uma dificuldade',min:5}];
    if(min>=30) etapas.unshift({id:revisar?'revisar':'explorar',nome:revisar?'Revisar aulas':'Recordar o palácio',min:5});
    etapas.push({id:podcast,nome:'Ouvir um episódio',min:5});
    if(min>=30) etapas.push({id:leitura,nome:'Ler e interpretar',min:5});
    if(min===40) etapas.push({id:'diario',nome:'Escrever no diário',min:5});
    etapas.push({id:'memoria',nome:'Conversar com IA',min:min===40?15:min===30?10:5});
    return {i:0,etapas};
  }
  // Banco exclusivo do desafio, com variações mensais de sujeito, objeto e contexto.
  function desafio(data){
    const n=Number(data.slice(0,4))*12+Number(data.slice(5,7))-1;
    const lugar=['Madrid','Valencia','Sevilla','Toledo','Bilbao','Granada','León','Málaga','Vigo','Cádiz','Segovia','Oviedo'][n%12];
    const nome=['Rosa','Álex','Inés','Juan','Mar','Luis','Eva'][n%7];
    const plural=n%2===0;
    const fruta=['manzanas','peras','naranjas','uvas','ciruelas'][n%5];
    return [
      [`${nome} y yo ___ en ${lugar} de vacaciones. (estar)`,'estamos','Localização com estar'],
      [`A ${nome} le ___ ${plural?'las '+fruta:'el zumo de '+fruta}. (gustar)`,plural?'gustan':'gusta','Concordância com gustar'],
      [`Ayer ${nome} ___ a ${lugar} en tren. (ir)`,'fue','Pretérito indefinido'],
      [`Espero que ${nome} ___ tiempo para visitar ${lugar}. (tener)`,'tenga','Subjuntivo após uma expectativa']
    ];
  }
  return {vazio,valido,norm,alternar,rodada,plano,desafio};
});
