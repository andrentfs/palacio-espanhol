(function(root,criar){
  if(typeof module==='object'&&module.exports)module.exports=criar();
  else root.Palacio.idioma=criar();
})(globalThis,function(){
  const irregulares={
    ser:['soy eres es somos sois son','fui fuiste fue fuimos fuisteis fueron','era eras era éramos erais eran','sea seas sea seamos seáis sean'],
    ir:['voy vas va vamos vais van','fui fuiste fue fuimos fuisteis fueron','iba ibas iba íbamos ibais iban','vaya vayas vaya vayamos vayáis vayan'],
    estar:['estoy estás está estamos estáis están','estuv',null,'esté estés esté estemos estéis estén'],
    tener:['tengo tienes tiene tenemos tenéis tienen','tuv',null,'tenga tengas tenga tengamos tengáis tengan','tendr'],
    hacer:['hago haces hace hacemos hacéis hacen','hice hiciste hizo hicimos hicisteis hicieron',null,'haga hagas haga hagamos hagáis hagan','har','hecho'],
    poder:['puedo puedes puede podemos podéis pueden','pud',null,'pueda puedas pueda podamos podáis puedan','podr'],
    querer:['quiero quieres quiere queremos queréis quieren','quis',null,'quiera quieras quiera queramos queráis quieran','querr'],
    venir:['vengo vienes viene venimos venís vienen','vin',null,'venga vengas venga vengamos vengáis vengan','vendr'],
    poner:['pongo pones pone ponemos ponéis ponen','pus',null,'ponga pongas ponga pongamos pongáis pongan','pondr','puesto'],
    decir:['digo dices dice decimos decís dicen','dije dijiste dijo dijimos dijisteis dijeron',null,'diga digas diga digamos digáis digan','dir','dicho'],
    saber:['sé sabes sabe sabemos sabéis saben','sup',null,'sepa sepas sepa sepamos sepáis sepan','sabr'],
    salir:['salgo sales sale salimos salís salen',null,null,'salga salgas salga salgamos salgáis salgan','saldr'],
    ver:['veo ves ve vemos veis ven','vi viste vio vimos visteis vieron','veía veías veía veíamos veíais veían','vea veas vea veamos veáis vean',null,'visto'],
    dar:['doy das da damos dais dan','di diste dio dimos disteis dieron',null,'dé des dé demos deis den'],
    haber:['he has ha hemos habéis han','hub',null,'haya hayas haya hayamos hayáis hayan','habr'],
    abrir:[null,null,null,null,null,'abierto'],escribir:[null,null,null,null,null,'escrito']
  };
  const verbos=[...Object.keys(irregulares),...'hablar trabajar estudiar caminar cantar bailar mirar escuchar comprar tomar visitar viajar cenar desayunar necesitar ayudar entrar esperar preparar enseñar usar llamar terminar presentar descansar aceptar lavar ganar preguntar amar cambiar disfrutar pasar llevar regresar quedar gustar olvidar nadar correr comer beber aprender vender comprender responder deber prometer temer vivir recibir compartir subir decidir permitir asistir partir cumplir sufrir existir dividir discutir'.split(' ')].sort();
  const tempos=['Presente','Pretérito indefinido','Imperfecto','Futuro simple','Condicional','Pretérito perfecto','Presente de subjuntivo','Imperfecto de subjuntivo','Perfecto de subjuntivo'];
  function conjugar(v){
    if(!verbos.includes(v))return null;
    const [pres,pre,imp,sub,fut=v,part]=irregulares[v]||[];
    const raiz=v.slice(0,-2),ar=v.endsWith('ar'),ir=v.endsWith('ir');
    const formas=(s,r=raiz)=>s.split(' ').map(t=>r+t);
    const passado=pre?(pre.includes(' ')?pre.split(' '):formas('e iste o imos isteis ieron',pre)):formas(ar?'é aste ó amos asteis aron':'í iste ió imos isteis ieron');
    const base=passado[5].slice(0,-3);
    const composto=s=>s.split(' ').map(t=>t+' '+(part||raiz+(ar?'ado':'ido')));
    return [
      pres?pres.split(' '):formas(ar?'o as a amos áis an':ir?'o es e imos ís en':'o es e emos éis en'),
      passado,imp?imp.split(' '):formas(ar?'aba abas aba ábamos abais aban':'ía ías ía íamos íais ían'),
      formas('é ás á emos éis án',fut||v),formas('ía ías ía íamos íais ían',fut||v),
      composto('he has ha hemos habéis han'),sub?sub.split(' '):formas(ar?'e es e emos éis en':'a as a amos áis an'),
      formas('ra ras ra ramos rais ran',base).map((t,i)=>i===3?t.replace(/([ae])ramos$/,(_,a)=>(a==='a'?'á':'é')+'ramos'):t),
      composto('haya hayas haya hayamos hayáis hayan')];
  }
  const regras=[
    ['Ser ou estar','Use ser para identidade e origem. Para localização de pessoas e estados, use estar.','Soy de Recife. Estoy en Madrid.','Sou de Recife. Estou em Madri.','Yo ___ de Brasil.|soy','Ahora nosotros ___ en casa.|estamos','¿Dónde ___ tú?|estás'],
    ['Por ou para','Para indica finalidade ou destinatário. Por pode indicar causa ou percurso.','Paso por el parque para llegar antes.','Passo pelo parque para chegar antes.','Este regalo es ___ ti.|para','Gracias ___ venir.|por','Paseamos ___ el centro.|por'],
    ['Muy ou mucho','Muy modifica adjetivos e advérbios. Mucho modifica verbos e concorda com substantivos.','Hace mucho frío y estoy muy cansada.','Faz muito frio e estou muito cansada.','Hablas ___ bien.|muy','Trabajo ___.|mucho','Hay ___ casas.|muchas'],
    ['Gustar','Em vez de traduzir “eu gosto de” literalmente, use me gusta. O verbo concorda com o que agrada.','Me gustan las flores.','Gosto das flores.','Me ___ tus ideas.|gustan','Me ___ nadar.|gusta','Te ___ el café.|gusta'],
    ['Passado','O imperfecto descreve hábitos. O indefinido relata acontecimentos concluídos.','Antes vivía aquí. Ayer volví.','Antes eu morava aqui. Ontem voltei.','Ayer yo ___ (comer) aquí.|comí','De niño yo ___ (jugar) cada día.|jugaba','Anoche tú ___ (salir).|saliste'],
    ['Subjuntivo','Com desejo ou dúvida e mudança de sujeito, pratique que seguido de subjuntivo.','Espero que tengas tiempo.','Espero que você tenha tempo.','Quiero que tú ___ (venir).|vengas','Dudo que él ___ (saber).|sepa','Espero que ella ___ (estar) bien.|esté']
  ];
  const niveis=['A1','A2','B1','B2','C1'];
  const vazio=()=>({v:1,nivel:0,regras:{},versoes:[],provas:[],treinos:[]});
  const lista=(x,n,f)=>Array.isArray(x)&&x.length<=n&&x.every(f);
  const dia=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d));
  const texto=t=>typeof t==='string'&&t.length>0&&t.length<=4000;
  const valido=x=>!!x&&x.v===1&&Number.isInteger(x.nivel)&&!!niveis[x.nivel]&&!!x.regras&&typeof x.regras==='object'&&!Array.isArray(x.regras)&&
    Object.entries(x.regras).every(([k,a])=>Object.hasOwn(regras,k)&&k!=='length'&&lista(a,30,b=>typeof b==='boolean'))&&
    lista(x.versoes,100,r=>r&&dia(r.dia)&&texto(r.texto)&&typeof r.ia==='boolean')&&
    lista(x.treinos,100,r=>r&&dia(r.dia)&&texto(r.antes)&&texto(r.depois)&&typeof r.ok==='boolean')&&
    lista(x.provas,100,r=>r&&dia(r.dia)&&niveis.includes(r.nivel)&&[r.ler,r.ouvir].every(n=>[0,1,2].includes(n))&&typeof r.escrita==='boolean'&&typeof r.oral==='boolean');
  function sugestao(e){
    const a=e.eventos.filter(t=>t.k==='tentativa'&&t.n===1&&!t.assist&&typeof t.ok==='boolean').slice(-30);
    const n=a.filter(x=>x.ok).length/a.length;
    return a.length<10?null:Math.min(4,Math.max(0,(e.idioma?.nivel||0)+(n>=.8?1:n<.5?-1:0)));
  }
  function diferenca(a,b){
    const x=a.split(/\s+/),y=b.split(/\s+/);
    let i=0;
    while(i<x.length&&x[i]===y[i])i++;
    while(x.length>i&&y.length>i&&x.at(-1)===y.at(-1)){x.pop();y.pop();}
    return [x.slice(i).join(' '),y.slice(i).join(' ')];
  }
  return {verbos,tempos,conjugar,regras,niveis,vazio,valido,sugestao,diferenca};
});
