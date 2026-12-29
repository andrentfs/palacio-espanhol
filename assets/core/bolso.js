(function(root,criar){
  if(typeof module==='object'&&module.exports) module.exports=criar();
  else root.Palacio.bolso=criar();
})(globalThis,function(){
  // IDs numéricos estáveis nas duas coleções. Acrescente entradas ao final.
  const cenas=[
    ['Imigração','¿Cuál es el motivo de su visita?','Vengo de vacaciones diez días.','¿Dónde se va a alojar?','Tengo la reserva aquí.','Enséñeme también el billete de vuelta.','Apresente a reserva e confirme a data de saída.'],
    ['Hotel','Su habitación aún no está lista.','¿Puedo dejar las maletas aquí?','Claro, le doy un resguardo.','¿Hay otra habitación disponible?','Tenemos una con vistas por veinte euros más.','Combine a retirada da bagagem ou negocie o preço.'],
    ['Emergência médica','Urgencias, ¿qué ocurre?','Me cuesta respirar.','¿En qué dirección se encuentra?','Mi amiga se ha caído.','¿Está consciente? ¿Dónde están?','Descreva a localização e responda à pergunta do atendente.'],
    ['Aluguel','¿Cuándo quiere visitar el piso?','Hoy a las cinco, si puede ser.','Perfecto. Nos vemos en el portal.','Antes, ¿qué gastos están incluidos?','Solo el agua. La luz va aparte.','Confirme os detalhes e pergunte pela caução.'],
    ['Entrevista','¿Por qué quiere trabajar aquí?','Me interesa el equipo internacional.','Cuénteme cómo resuelve un malentendido.','Quiero asumir más responsabilidad.','¿Qué proyecto ha dirigido últimamente?','Dê um exemplo concreto da sua experiência.'],
    ['Banco','¿Para qué necesita la cuenta?','Para domiciliar mi nómina.','¿Tiene un contrato de trabajo?','Para pagar el alquiler.','¿Necesita hacer transferencias periódicas?','Explique suas necessidades e pergunte pelas tarifas.'],
    ['Restaurante','¿Hay algún problema con el pedido?','Pedí el plato sin queso.','Disculpe, se lo cambiamos. ¿Alguna alergia?','La cuenta incluye un postre que no pedí.','Voy a comprobarlo. ¿Qué tomó de postre?','Esclareça o que aconteceu e confirme a solução.'],
    ['Conversa na praça','¿Te apetece venir a la fiesta del barrio?','¡Claro! ¿Quedamos aquí?','Sí, a las ocho. ¿Puedes traer algo?','Hoy no puedo. ¿Y mañana?','Mañana hay un concierto. ¿Te gusta el jazz?','Combine o encontro e faça uma pergunta ao colega.']
  ];
  const guia=[
    ['Transporte','¿Dónde está la estación?','Onde fica a estação?'],
    ['Transporte','¿Tengo que cambiar de línea?','Preciso trocar de linha?'],
    ['Transporte','Un billete de ida y vuelta, por favor.','Uma passagem de ida e volta, por favor.'],
    ['Horários','¿A qué hora sale el próximo tren?','A que horas sai o próximo trem?'],
    ['Horários','Son las ocho y media.','São oito e meia.'],
    ['Horários','¿Abren los domingos?','Abrem aos domingos?'],
    ['Dinheiro','¿Puedo pagar con tarjeta?','Posso pagar com cartão?'],
    ['Dinheiro','¿Cuánto cuesta en total?','Quanto custa no total?'],
    ['Dinheiro','Necesito un cajero automático.','Preciso de um caixa eletrônico.'],
    ['Emergência','Necesito una ambulancia.','Preciso de uma ambulância.'],
    ['Emergência','Llame a la policía, por favor.','Chame a polícia, por favor.'],
    ['Emergência','He perdido el pasaporte.','Perdi o passaporte.'],
    ['Emergência','Soy alérgico a los frutos secos.','Tenho alergia a oleaginosas.'],
    ['Hotel','Tengo una reserva a mi nombre.','Tenho uma reserva em meu nome.'],
    ['Hotel','¿A qué hora hay que dejar la habitación?','Até que horas preciso liberar o quarto?'],
    ['Restaurante','La cuenta, por favor.','A conta, por favor.'],
    ['Restaurante','¿Qué lleva este plato?','Quais são os ingredientes deste prato?'],
    ['Conversa','¿Puede hablar más despacio?','Pode falar mais devagar?'],
    ['Conversa','¿Me lo puede escribir?','Pode escrever para mim?'],
    ['Números','Uno, dos, tres, cuatro, cinco.','Um, dois, três, quatro, cinco.'],
    ['Números','Seis, siete, ocho, nueve, diez.','Seis, sete, oito, nove, dez.'],
    ['Números','Diez, veinte, treinta, cuarenta, cincuenta.','Dez, vinte, trinta, quarenta, cinquenta.'],
    ['Números','Sesenta, setenta, ochenta, noventa, cien, mil.','Sessenta, setenta, oitenta, noventa, cem, mil.']
  ];
  const rotas={ouvido:'Laboratório auditivo',situacoes:'Simulador',caderno:'Caderno',guia:'Espanhol de viagem',acervo:'Acervo',memoria:'Conversa com IA',central:'Central de estudos',evolucao:'Evolução',copias:'Backups'};
  const vazio=()=>({v:1,avancado:false,atalhos:['ouvido','situacoes','caderno','guia'],notas:[],favoritos:[],repetir:[],finais:[]});
  const texto=(s,n)=>typeof s==='string'&&s.length<=n;
  const lista=(a,n,f)=>Array.isArray(a)&&a.length<=n&&a.every(f);
  const valido=b=>!!b&&b.v===1&&typeof b.avancado==='boolean'&&lista(b.atalhos,5,k=>typeof k==='string'&&Object.hasOwn(rotas,k))&&
    lista(b.notas,500,x=>x&&Number.isInteger(x.aula)&&x.aula>=0&&['Nota','Frase','Regra'].includes(x.tipo)&&texto(x.tags,100)&&texto(x.texto,2000)&&x.texto.trim().length>0&&typeof x.fav==='boolean')&&
    lista(b.favoritos,guia.length,i=>Number.isInteger(i)&&!!guia[i])&&lista(b.finais,16,i=>Number.isInteger(i)&&i>=0&&i<16)&&
    lista(b.repetir,100,x=>x&&texto(x.frase,1500)&&texto(x.palavra,100)&&x.frase.includes(x.palavra)&&/^\p{L}+$/u.test(x.palavra));
  const palavras=s=>s.match(/\p{L}+/gu)||[];
  function lacuna(s,alvo){
    const p=palavras(s), palavra=alvo||p.find(x=>x.length>=5)||p[0];
    return {palavra,frase:s.replace(/\p{L}+/gu,x=>x===palavra?'____':x)};
  }
  return {vazio,valido,rotas,cenas,guia,lacuna,palavras};
});
