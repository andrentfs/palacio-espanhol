(function(root,criar){if(typeof module==="object"&&module.exports)module.exports=criar();else root.Palacio.rotina=criar();})(globalThis,function(){
// Cada grupo combina cinco inícios com cinco complementos intercambiáveis.
  const grupos=[
    ['Quiero|Quero;Necesito|Preciso;Voy a|Vou;Puedo|Posso;Prefiero|Prefiro','comprar pan|comprar pão;pedir agua|pedir água;reservar una mesa|reservar uma mesa;tomar un café|tomar um café;pagar con tarjeta|pagar com cartão'],
    ['Vivo|Moro;Trabajo|Trabalho;Estudio|Estudo;Estoy|Estou;Paso el día|Passo o dia','en Madrid|em Madri;en el centro|no centro;cerca del parque|perto do parque;al lado del río|ao lado do rio;lejos de aquí|longe daqui'],
    ['Tengo|Tenho;Busco|Procuro;Veo|Vejo;Quiero comprar|Quero comprar;Necesito encontrar|Preciso encontrar','una mochila|uma mochila;un mapa|um mapa;una libreta|um caderno;un billete|uma passagem;una camiseta|uma camiseta'],
    ['Salgo|Saio;Llego|Chego;Desayuno|Tomo café da manhã;Empiezo a trabajar|Começo a trabalhar;Abro la tienda|Abro a loja','a las siete|às sete;por la mañana|de manhã;antes de las nueve|antes das nove;después de las ocho|depois das oito;al amanecer|ao amanhecer'],
    ['Acabo de|Acabei de;Tengo que|Tenho que;Me gustaría|Gostaria de;Intento|Tento;He decidido|Decidi','llegar temprano|chegar cedo;llamar a casa|ligar para casa;hacer la compra|fazer as compras;preparar la cena|preparar o jantar;enviar un mensaje|enviar uma mensagem'],
    ['Me gusta|Gosto de;Me encanta|Adoro;Suelo|Costumo;Quiero aprender a|Quero aprender a;Me apetece|Estou com vontade de','cocinar|cozinhar;bailar salsa|dançar salsa;cantar en español|cantar em espanhol;montar en bici|andar de bicicleta;nadar en el mar|nadar no mar'],
    ['¿Dónde puedo|Onde posso;¿Cómo puedo|Como posso;¿Cuándo puedo|Quando posso;¿Es posible|É possível;¿Me puedes ayudar a|Você pode me ajudar a','cambiar dinero?|trocar dinheiro?;alquilar un coche?|alugar um carro?;sacar una entrada?|comprar um ingresso?;consultar el horario?|consultar o horário?;devolver esto?|devolver isto?'],
    ['Ayer fui|Ontem fui;El lunes volví|Na segunda voltei;La semana pasada viajé|Na semana passada viajei;Mañana voy|Amanhã vou;Este sábado vuelvo|Neste sábado volto','a la playa|à praia;al pueblo|ao vilarejo;a Sevilla|a Sevilha;a la capital|à capital;a la costa|ao litoral'],
    ['Llevo dos años|Faz dois anos que estou;Sigo|Continuo;Paso las tardes|Passo as tardes;Disfruto|Eu me divirto;Aprendo mucho|Aprendo muito','estudiando español|estudando espanhol;leyendo novelas|lendo romances;escuchando la radio|ouvindo rádio;trabajando en equipo|trabalhando em equipe;hablando con vecinos|conversando com vizinhos'],
    ['Me gustaría saber si|Gostaria de saber se;No sé si|Não sei se;Quería preguntar si|Queria perguntar se;Necesito confirmar si|Preciso confirmar se;Depende de si|Depende de se','hay plazas|há vagas;queda tiempo|ainda há tempo;aceptan mascotas|aceitam animais;el precio incluye el desayuno|o preço inclui o café da manhã;la oficina abre mañana|o escritório abre amanhã'],
    ['Espero que|Espero que;Es importante que|É importante que;Ojalá|Tomara que;Te recomiendo que|Recomendo que;Es mejor que|É melhor que','llegues antes|você chegue antes;tengas paciencia|você tenha paciência;hables con ella|você converse com ela;vengas mañana|você venha amanhã;revises el contrato|você revise o contrato'],
    ['Me cuesta|Tenho dificuldade para;Me da miedo|Tenho medo de;Estoy pensando en|Estou pensando em;Tengo ganas de|Estou com vontade de;He aprendido a|Aprendi a','hablar en público|falar em público;cambiar de trabajo|mudar de emprego;viajar sin compañía|viajar sem companhia;negociar el precio|negociar o preço;defender mi opinión|defender minha opinião'],
    ['No me había dado cuenta de que|Não tinha percebido que;Resultó que|Acontece que;Me enteré de que|Fiquei sabendo que;Ya sabía que|Já sabia que;Me explicaron que|Me explicaram que','faltaba una firma|faltava uma assinatura;el plazo había vencido|o prazo tinha vencido;había otra opción|havia outra opção;el tren llevaba retraso|o trem estava atrasado;el plan había cambiado|o plano tinha mudado'],
    ['Si hubiera sabido que|Se eu soubesse que;Si me hubieran dicho que|Se tivessem me dito que;De haber sabido que|Se tivesse sabido que;Si hubiese previsto que|Se tivesse previsto que;Si hubiera notado que|Se tivesse notado que','llovía, habría vuelto|chovia, teria voltado;era urgente, habría llamado|era urgente, teria ligado;faltaba dinero, habría ayudado|faltava dinheiro, teria ajudado;había tráfico, habría salido antes|havia trânsito, teria saído antes;estabas cerca, habría esperado|você estava perto, teria esperado'],
    ['No creo que|Não acho que;Dudo que|Duvido que;Es poco probable que|É pouco provável que;No está claro que|Não está claro que;Puede que|Pode ser que','sea suficiente|seja suficiente;funcione a largo plazo|funcione a longo prazo;haya consenso|haja consenso;merezca la pena|valha a pena;se cumpla el plazo|o prazo seja cumprido'],
    ['A mi juicio,|Na minha avaliação,;Desde mi punto de vista,|Do meu ponto de vista,;Aun así,|Mesmo assim,;En cualquier caso,|De qualquer forma,;Por otra parte,|Por outro lado,','conviene esperar|convém esperar;urge actuar|é urgente agir;deberíamos negociar|deveríamos negociar;podríamos aplazar la reunión|poderíamos adiar a reunião;queda mucho por hacer|ainda há muito a fazer'],
    ['Cabe señalar que|Vale destacar que;No hay que perder de vista que|Não se pode perder de vista que;Conviene recordar que|Convém lembrar que;Es preciso reconocer que|É preciso reconhecer que;Todo apunta a que|Tudo indica que','los datos son parciales|os dados são parciais;el margen es escaso|a margem é pequena;la demanda ha crecido|a demanda cresceu;la medida tiene límites|a medida tem limites;el contexto ha cambiado|o contexto mudou'],
    ['A menos que|A menos que;Salvo que|A menos que;A no ser que|A não ser que;Excepto en el caso de que|Exceto no caso de que;A excepción de que|Exceto se','se acuerde lo contrario, seguiremos|se decida o contrário, continuaremos;surjan imprevistos, iremos|surjam imprevistos, iremos;se revise la norma, habrá dudas|a norma seja revista, haverá dúvidas;se amplíe el plazo, acabaremos hoy|o prazo seja ampliado, terminaremos hoje;haya objeciones, votaremos|haja objeções, votaremos'],
    ['De cara a|Com o objetivo de;Con miras a|Com vistas a;A fin de|A fim de;Con el propósito de|Com o propósito de;En un intento de|Na tentativa de','reducir costes, innovamos|reduzir custos, inovamos;evitar sesgos, contrastamos fuentes|evitar vieses, comparamos fontes;ganar tiempo, delegamos|ganhar tempo, delegamos;aclarar dudas, publicamos una guía|esclarecer dúvidas, publicamos um guia;frenar la caída, intervenimos|frear a queda, intervimos'],
    ['No es que|Não é que;No digo que|Não digo que;No sugiero que|Não sugiro que;No espero que|Não espero que;No exijo que|Não exijo que','sea perfecto, pero debe funcionar|seja perfeito, mas precisa funcionar;estemos de acuerdo en todo|estejamos de acordo em tudo;se resuelva de inmediato|se resolva de imediato;renuncies a tus principios|você renuncie aos seus princípios;todos piensen igual|todos pensem igual']
  ];
  const niveis=['A1','A2','B1','B2','C1'];
  const pares=s=>s.split(';').map(t=>t.split('|'));
  const blocos=grupos.flatMap(([a,b],g)=>pares(a).flatMap(([inicio,pt],i)=>pares(b).map(([fim,tr],j)=>({
    id:1+g*25+i*5+j,nivel:niveis[Math.floor(g/4)],inicio,fim,es:inicio+' '+fim,pt:pt+' '+tr
  }))));
const expressoes=[
    ['¡Qué guay!','Que legal!','Informal · entusiasmo','¿Te han dado el trabajo? ¡Qué guay!','¡Qué bien!','No México, também se ouve ¡qué padre!'],
    ['Me da igual','Tanto faz','Informal · pode soar indiferente','¿Pizza o pasta? Me da igual.','No tengo preferencia.','Me es indiferente é mais formal.'],
    ['Estoy hecho polvo','Estou acabado','Informal · cansaço','Tras el viaje estoy hecho polvo.','Estoy agotado.','Não se traduz literalmente como pó. Também se usa hecha polvo.'],
    ['Ni de coña','Nem pensar','Muito informal · evite no trabalho','¿Otra reunión hoy? Ni de coña.','De ninguna manera.','Na Argentina, ni en broma é uma alternativa.'],
    ['Vale','Combinado','Cotidiano · confirmação','¿A las seis? Vale.','De acuerdo.','No México é comum sale.'],
    ['Me apetece','Estou com vontade de','Cotidiano · desejo','Me apetece salir a pasear.','Me gustaría salir.','Em muitos países também se diz tengo ganas de.'],
    ['Currar','Trabalhar','Gíria · trabalho','Mañana me toca currar.','Trabajar','Na Argentina é comum laburar.'],
    ['Pasta','Dinheiro','Gíria · preço','El alquiler cuesta una pasta.','Cuesta mucho dinero.','Em vários países latino-americanos se diz plata.'],
    ['Estar de bajón','Estar pra baixo','Informal · humor','Hoy estoy de bajón.','Hoy estoy desanimado.','Bajón aqui descreve o ânimo.'],
    ['Dar una vuelta','Dar uma volta','Cotidiano · passeio','¿Damos una vuelta por el centro?','¿Le gustaría pasear?','Pode ser a pé ou de carro.'],
    ['¿Qué tal?','Como vai?','Cotidiano · cumprimento','Hola, Marta. ¿Qué tal?','¿Cómo está usted?','¿Cómo andás? é frequente no Rio da Prata.'],
    ['Tío / tía','Cara / amiga','Informal · chamamento','Tía, ¡cuánto tiempo!','Use o nome da pessoa.','Aqui não indica parentesco.'],
    ['Pillar','Pegar ou entender','Informal · contexto','No pillo el chiste.','No entiendo el chiste.','Pillar el autobús significa pegar o ônibus.'],
    ['Un momento, por favor','Um momento, por favor','Cortês · atendimento','Un momento, por favor. Voy a consultarlo.','¿Podría esperar un momento?','Entre amigos, un segundo.'],
    ['¿Me echas una mano?','Pode me dar uma ajuda?','Informal · pedido','¿Me echas una mano con la maleta?','¿Podría ayudarme?','É uma expressão de ajuda.'],
    ['finde','Fim de semana','Informal · abreviação','¿Qué haces este finde?','Fin de semana','Também se usa em mensagens.'],
    ['tqm','Gosto muito de você','Mensagem · carinho','¡Hasta mañana! Tqm.','Te quiero mucho.','Abreviação afetiva.'],
    ['xq','Porque ou por quê','Mensagem · abreviação','¿Xq no vienes?','¿Por qué no vienes?','O contexto distingue porque de por qué.'],
    ['tb','Também','Mensagem · abreviação','Yo tb voy.','Yo también voy.','Em textos formais, escreva también por extenso.'],
    ['q','Que','Mensagem · abreviação','Creo q sí.','Creo que sí.','Evite abreviações em provas e e-mails formais.']
  ];
  const sons=[
    ['ritmo','Ritmo e grupos de sentido','Separe em blocos, sem cortar cada palavra.','Voy al mercado, compro pan y vuelvo a casa.','Vou ao mercado, compro pão e volto para casa.','Evite dar a mesma força a todas as sílabas.'],
    ['melodia','Entonação de perguntas','Compare a afirmação com a pergunta. Experimente subir o tom no final da segunda.','Vienes mañana. ¿Vienes mañana?','Você vem amanhã. Você vem amanhã?','Evite pronunciar as duas frases da mesma forma.']
  ].map(([id,titulo,como,es,pt,erro])=>({id,titulo,como,frase:[es,pt],erro}));
  const contrastes={rr:['pero','perro'],j:['gato','gente'],z:['casa','caza'],s:['peso','beso'],td:['tía','día'],l:['mal','mar'],vogais:['piso','peso'],nasal:['pan','paz'],ll:['llama','lama'],bv:['boca','poca'],d:['cada','cara'],ch:['chico','quico'],enie:['año','ano'],tonica:['público','publicó'],ritmo:['voy al mercado','vuelvo a casa'],melodia:['Vienes mañana.','¿Vienes mañana?']};
  const tarefas={blocos:'Blocos de linguagem',cotidiano:'Espanhol da vida real',pronuncia:'Pronúncia',redacao:'Escrita',ouvido:'Escuta',precisao:'Treino por erro',personagens:'Conversação',gramatica:'Gramática',palavras:'Palavras',mental:'Percurso mental',exame:'Simulado DELE'};
  const vazio=()=>({v:1,cartoes:{},sons:[],plano:null});
  const dia=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
  const objeto=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  function plano(p){
    return objeto(p)&&dia(p.inicio)&&Array.isArray(p.dias)&&p.dias.length===7&&p.dias.every(d=>objeto(d)&&typeof d.atividade==='string'&&Object.hasOwn(tarefas,d.atividade)&&
      Number.isInteger(d.minutos)&&d.minutos>=5&&d.minutos<=90&&typeof d.meta==='string'&&d.meta.trim()&&d.meta.length<=200&&typeof d.feito==='boolean');
  }
  function importar(t){
    const p=JSON.parse(t.trim().replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,''));
    if(p.schema!=='palacio/semana-1'||!Array.isArray(p.dias))throw Error();
    const r={inicio:p.inicio,dias:p.dias.map(({atividade,minutos,meta})=>({atividade,minutos,meta,feito:false}))};
    if(!plano(r)||r.inicio.startsWith('9999'))throw Error();
    return r;
  }
  function valido(x){
    return objeto(x)&&x.v===1&&objeto(x.cartoes)&&Object.entries(x.cartoes).every(([k,c])=>/^[1-9]\d{0,2}$/.test(k)&&+k<=500&&objeto(c)&&Number.isInteger(c.caixa)&&c.caixa>=0&&c.caixa<=5&&typeof c.vence==='string'&&Number.isFinite(Date.parse(c.vence)))&&
      Array.isArray(x.sons)&&x.sons.length<=300&&x.sons.every(s=>objeto(s)&&dia(s.dia)&&typeof s.id==='string'&&/^[a-z]{1,16}$/.test(s.id)&&['bem','repetir'].includes(s.nota))&&(x.plano===null||plano(x.plano));
  }
  const data=(d,i)=>new Date(Date.parse(d+'T12:00Z')+i*86400000).toISOString().slice(0,10);
  return {vazio,valido,blocos,expressoes,niveis,sons,contrastes,tarefas,importar,data};
});
