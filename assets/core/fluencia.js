(function(root, criar) {
  const node = typeof module === 'object' && module.exports;
  const api = criar(node ? require('./tempo.js') : root.Palacio.tempo);
  if (node) module.exports = api;
  else root.Palacio.fluencia = api;
})(globalThis, function(tempo) {
  const pessoas = [
    ['lucia','Lucía','A1','Amiga de Madrid, curiosa e informal','Marque um passeio', ['¿Cómo te llamas y de dónde eres?','¿Qué te gusta hacer los sábados?','¿Dónde y a qué hora quedamos?']],
    ['miguel','Miguel','A1','Garçom atencioso em Barcelona','Peça um almoço', ['Buenas, ¿qué va a tomar?','¿Prefiere ensalada o patatas?','¿Cómo quiere pagar?']],
    ['isabel','Isabel','A2','Proprietária de apartamento, direta','Negocie uma visita', ['¿Para cuándo necesita el piso?','¿Qué le gustaría saber sobre los gastos?','El jueves no puedo. ¿Qué otro día le viene bien?']],
    ['javier','Javier','B1','Colega de equipe, pragmático','Renegocie um prazo', ['¿Qué nos falta para terminar el proyecto?','¿Por qué se ha retrasado la entrega?','¿Cómo se lo explicarías al cliente?']],
    ['diego','Diego','B2','Recrutador exigente de tecnologia','Defenda sua candidatura', ['¿Qué problema complejo has resuelto últimamente?','¿Qué habrías hecho con menos recursos?','¿Cómo medirías tu impacto en el equipo?']],
    ['carmen','Carmen','C1','Professora que questiona premissas','Debata o uso de IA na educação', ['¿En qué medida debería intervenir la IA en la enseñanza?','¿Cómo responderías a quienes discrepan de tu postura?','¿Qué garantías exigirías antes de poner tu propuesta en práctica?']],
    ['ines','Inés','A1','Bibliotecária','Peça um livro',['¿Cómo te llamas?','¿Qué libros te gustan?','¿Cuándo puedes devolverlo?']],
    ['paco','Paco','A1','Padeiro','Compre o café da manhã',['¿Qué pan quieres?','¿Cuántas barras necesitas?','¿Algo más para desayunar?']],
    ['ana','Ana','A1','Colega de curso','Organize um estudo',['¿De dónde eres?','¿Qué estudias?','¿A qué hora quedamos?']],
    ['rosa','Rosa','A2','Guia de museu','Escolha uma visita',['¿Qué te interesa ver?','¿Has visitado este museo antes?','¿Prefieres una visita guiada?']],
    ['luis','Luis','A2','Motorista','Explique o destino',['¿Adónde vamos?','¿Por dónde prefieres ir?','¿Dónde te dejo?']],
    ['eva','Eva','A2','Recepcionista','Resolva um problema no quarto',['¿Qué habitación tiene?','¿Qué ha pasado?','¿Le viene bien cambiar de planta?']],
    ['mar','Mar','B1','Vizinha','Combine uma reforma',['¿Qué quieres cambiar?','¿Cuánto durarán las obras?','¿Cómo evitamos el ruido?']],
    ['hugo','Hugo','B1','Organizador de eventos','Planeje um encontro',['¿A quién invitarías?','¿Qué presupuesto tenemos?','¿Y si llueve?']],
    ['leo','Leo','B1','Técnico de suporte','Descreva uma falha',['¿Qué dispositivo utilizas?','¿Desde cuándo falla?','¿Qué has probado ya?']],
    ['sara','Sara','B2','Jornalista','Dê uma entrevista',['¿Qué motivó tu proyecto?','¿Quién se beneficia de él?','¿Qué críticas has recibido?']],
    ['raul','Raúl','B2','Síndico','Negocie uma proposta',['¿Qué medida propones?','¿Cómo la financiaríamos?','¿Qué alternativa aceptarías?']],
    ['alba','Alba','B2','Editora','Apresente uma reportagem',['¿Qué historia quieres contar?','¿Cómo contrastarás las fuentes?','¿Por qué publicarla ahora?']],
    ['nuria','Nuria','C1','Mediadora','Defenda um acordo',['¿Qué intereses son incompatibles?','¿A qué renunciarías?','¿Cómo verificarías el cumplimiento?']],
    ['jaime','Jaime','C1','Pesquisador','Interprete uma estatística',['¿Qué hipótesis sostienes?','¿Qué sesgo podría invalidarla?','¿Cómo expresarías la incertidumbre?']]
  ].map(([id,nome,nivel,papel,meta,perguntas])=>({id,nome,nivel,papel,meta,perguntas}));
  const temas = [
    'Describe tu rutina con tres verbos reflexivos.', 'Cuenta qué hiciste ayer en cinco frases.', 'Compara dos lugares que conoces usando ser y estar.',
    '¿Qué harías si tuvieras un mes libre?', 'Escribe una invitación y explica para qué os vais a reunir.', 'Explica por qué elegiste estudiar español.',
    'Da tres consejos a alguien que acaba de mudarse.', 'Describe tu barrio antes y ahora.', 'Imagina una conversación en un mercado.',
    '¿Qué esperas que cambie este año?', 'Resume una noticia sin copiar el titular.', 'Explica un error del que hayas aprendido.',
    'Cuenta una anécdota usando mientras y cuando.', 'Escribe un correo para pedir un cambio de horario.', 'Defiende una opinión y añade una objeción.'
  ];
  const assuntos = 'una mudanza|un mercado de barrio|una excursión|un día sin internet|un encuentro inesperado|una receta familiar|el primer empleo|una tormenta|un viaje en tren|una fiesta local|una biblioteca|una mascota perdida|un museo vacío|una reunión difícil|un parque urbano|una clase de música|el alquiler de un piso|una amistad a distancia|una carrera popular|un regalo inesperado|un taller de bicicletas|una calle peatonal|un concierto|una visita familiar|un cambio de horario|un huerto comunitario|una carta antigua|una entrevista de trabajo|un café junto al mar|una película|una feria de libros|una fotografía antigua|un proyecto escolar|una noche de verano|un reto deportivo'.split('|');
  for (const tarea of ['Escribe tres preguntas sobre','Relata en pasado una anécdota sobre','Usa dos comparaciones para describir','Imagina un diálogo sobre','Escribe una noticia breve sobre','Expresa un deseo en subjuntivo relacionado con','Redacta un correo informal sobre','Usa por y para en una reflexión sobre','Explica qué cambiarías de','Describe cinco detalles sensoriales relacionados con']) {
    for (const asunto of assuntos) temas.push(tarea+' '+asunto+'.');
  }
  const tema = dia => {
    const n = Math.floor(Date.parse(dia+'T12:00Z')/86400000);
    if(dia<'2026-12-30') return temas[(n%15+15)%15];
    return temas[((n*37)%temas.length+temas.length)%temas.length];
  };
  const vazio = () => ({v:1, diario:{}, notas:'', meta:5, dias:[], cenas:{}, sons:{}});
  const obj = x=>!!x && typeof x==='object' && !Array.isArray(x);
  const texto = (s,n)=>typeof s==='string' && s.length<=n;
  const diaValido = d=>/^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
  function valido(f) {
    return !!(obj(f) && f.v===1 && texto(f.notas,1500) && Number.isInteger(f.meta) && f.meta>=1 && f.meta<=7 &&
      Array.isArray(f.dias) && f.dias.every(diaValido) && obj(f.diario) && Object.entries(f.diario).every(([d,t])=>diaValido(d) && texto(t,4000)) &&
      obj(f.cenas) && Object.entries(f.cenas).every(([id,d])=>pessoas.some(p=>p.id===id) && diaValido(d)) &&
      obj(f.sons) && Object.entries(f.sons).every(([id,x])=>/^[a-z]{1,16}$/.test(id) && obj(x) && diaValido(x.dia) && ['repetir','bem'].includes(x.nota)));
  }
  function periodo(e, fim, n) {
    const f = e.fluencia || vazio();
    const dias = Array.from({length:n},(_,i)=>new Date(Date.parse(fim+'T12:00Z')-(n-i-1)*86400000).toISOString().slice(0,10));
    const ativos = new Set(), dentro = d=>dias.includes(d);
    let aulas=0, escuta=0, falas=0, textos=0, certas=0, total=0, simulados=0, pontos=0;
    for (const a of Object.values(e.aulas)) if (a.status==='concluido' && dentro(a.data)) { aulas++; ativos.add(a.data); }
    for (const d of dias) {
      const [site,fora] = e.escuta?.dias[d] || [0,0];
      const feitas = (e.fala?.dias[d]?.n||0)+(e.sombra?.dias[d]||0);
      escuta+=site+fora; falas+=feitas;
      if (f.diario[d]) textos++;
      if (site+fora || feitas || f.diario[d]) ativos.add(d);
    }
    for (const d of Object.keys(e.metas?.dias||{})) if(dentro(d)) ativos.add(d);
    for (const t of [...(e.central?.treinos||[]),...(e.central?.provas||[])]) if(dentro(t.dia)) ativos.add(t.dia);
    for (const d of f.dias) if (dentro(d)) ativos.add(d);
    for (const x of e.eventos) {
      const d = tempo.diaLocal(x.t);
      if (!dentro(d)) continue;
      if (x.k==='tentativa' || x.k==='passeio') ativos.add(d);
      if (x.k==='tentativa' && x.n===1 && !x.assist && typeof x.ok==='boolean') { total++; if(x.ok) certas++; }
    }
    for (const x of e.pratica?.resultados||[]) {
      const d = tempo.diaLocal(x.data);
      if (!dentro(d)) continue;
      ativos.add(d);
      if (x.tipo==='dele') { simulados++; pontos+=x.acertos.filter(Boolean).length; }
    }
    for (const i of Object.values(e.vocab?.itens||{})) if (i.ultima) {
      const d = tempo.diaLocal(i.ultima);
      if (dentro(d)) ativos.add(d);
    }
    for (const x of e.fsrs?.revlog||[]) {
      const d = tempo.diaLocal(x.t);
      if (dentro(d)) ativos.add(d);
    }
    return {dias, ativos, aulas, escuta, falas, textos, certas, total, simulados, pontos};
  }
  return {pessoas, temas, tema, vazio, valido, periodo};
});
