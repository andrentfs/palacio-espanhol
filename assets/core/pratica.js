(function (root, criar) {
  if (typeof module === 'object' && module.exports) module.exports = criar(require('./acervo.js'));
  else root.Palacio.pratica = criar(root.Palacio.acervo);
})(globalThis, function (acervo) {
  const q = (texto, opcoes, certa, motivo) => ({texto, opcoes, certa, motivo});
  const niveis = [
    {
      id:'a1', livro:'El gato de la estación',
      texto:'Cada mañana Leo abre su tienda de flores junto a la estación. A las ocho llega un gato blanco. No quiere comida. Se sienta entre dos macetas y mira los trenes. Hoy el gato lleva una cinta verde. En la cinta hay un mensaje. «Me llamo Nube. Vivo en el piso de arriba. Por favor, no me des más desayuno». Leo guarda el jamón y abre la ventana.',
      leitura:q('¿Por qué guarda Leo el jamón?', ['Nube ya desayuna en casa','La tienda está cerrada','No hay trenes'],0,'El mensaje pide que no le den más desayuno.'),
      episodio:'Un domingo sin reloj',
      falas:['Buenos días, Inés. ¿Hoy también trabajas en el mercado?', 'No, hoy es domingo. Tengo todo el día libre. ¿Qué hacemos?', 'Podemos desayunar en la plaza. Hay una mesa libre al lado de la fuente.', 'Ya he desayunado. Prefiero dar un paseo por el parque con mi perro.', '¡Perfecto! ¿Dónde está la entrada? No conozco bien el barrio.', 'En la calle del Sol, frente a la biblioteca. Lleva agua para el perro.', 'Tengo una botella pequeña. ¿Quedamos a las diez?', 'Mejor a las once. A las diez viene mi hermano a casa.', 'De acuerdo. Voy a pie. Si no me ves, busca mi gorra amarilla.', '¡Hasta las once! Y recuerda que hoy no tenemos prisa.'],
      escucha:q('¿Dónde y cuándo quedan?', ['En el mercado a las diez','En el parque a las once','En la plaza a las ocho'],1,'Inés cambia la hora porque su hermano llega a las diez.'),
      aviso:'Biblioteca Norte. Los sábados abrimos de nueve a dos. La sala infantil abre una hora más tarde.',
      leer:q('¿Cuándo abre la sala infantil el sábado?', ['A las ocho','A las nueve','A las diez'],2,'Una hora después de las nueve son las diez.'),
      audio:'Marta, soy Luis. Estoy en la puerta del cine. Tengo las entradas. Trae las gafas de papá, por favor.',
      oir:q('¿Qué debe llevar Marta?', ['Las gafas','El dinero','Las entradas'],0,'Luis ya tiene las entradas.'),
      escribir:'Escribe un mensaje a un amigo. Invítalo a comer e indica el día, la hora y el lugar.',
      oral:'Preséntate y describe un día normal en tu casa.'
    },
    {
      id:'a2', libro:'La bicicleta prestada',
      texto:'El sábado pasado, Nora pidió prestada una bicicleta para ir a la playa. Al volver, encontró una bolsa de naranjas en la cesta. En el mercado, una señora la saludó desde lejos. «¿Te gustan? Son del huerto de mi padre». Nora no conocía a la señora. Entonces vio otra bicicleta azul, igual que la suya, delante de la panadería. Las dos se echaron a reír. Al final, Nora volvió a casa con tres naranjas y una amiga nueva.',
      leitura:q('¿Qué explica la confusión?', ['La bolsa estaba rota','Había dos bicicletas iguales','Nora trabajaba en el mercado'],1,'Las dos bicicletas eran azules e iguales.'),
      episodio:'La receta de la abuela',
      falas:['Raúl, ¿te acuerdas de la tortilla que hacía la abuela en verano?', 'Claro. Primero cortaba las patatas en rodajas muy finas. Yo siempre le ayudaba.', 'He comprado patatas y huevos, pero no sé si nos queda aceite.', 'Queda bastante. Lo que falta es una cebolla. Voy a bajar a la tienda.', 'Espera, ayer compré dos. Están en el cajón de abajo, detrás de las zanahorias.', '¡Aquí están! ¿Para cuántas personas cocinamos hoy?', 'Para seis. Mis vecinos vienen a cenar y traen una ensalada de tomate.', 'Entonces voy a preparar dos tortillas. En la sartén pequeña no cabe tanta patata.', 'Haz una sin cebolla, por favor. A la hija de los vecinos no le gusta.', 'Buena idea. Y tú escribe la receta, que otro día quiero prepararla con los niños.'],
      escucha:q('¿Por qué preparan una tortilla sin cebolla?', ['No hay cebolla','La tienda está cerrada','A una invitada no le gusta'],2,'La hija de los vecinos prefiere la tortilla sin cebolla.'),
      aviso:'Se alquila habitación con escritorio. El precio incluye agua y luz. Internet se paga aparte. Visitas por las tardes excepto los jueves.',
      leer:q('¿Qué gasto es adicional?', ['Internet','La luz','El agua'],0,'«Aparte» indica un pago separado.'),
      audio:'El autobús del centro sale hoy de la parada del hospital porque hay obras junto a la estación. El horario sigue igual.',
      oir:q('¿Qué cambia hoy?', ['El precio','El lugar de salida','La hora'],1,'Las obras obligan a cambiar la parada.'),
      escribir:'Cuenta a tu casero qué se ha roto en la habitación y propón una hora para la reparación.',
      oral:'Describe tu último viaje y explica qué transporte prefieres.'
    },
    {
      id:'b1', libro:'Un buzón para el futuro',
      texto:'Cuando se anunció el cierre de la escuela, la antigua directora propuso abrir una caja enterrada en el patio veinte años atrás. Dentro encontraron cartas que los alumnos habían escrito a sus futuros compañeros. Casi todos imaginaban coches voladores. Solo una niña preguntaba si el olmo seguía dando sombra en agosto. El árbol había desaparecido durante las obras del polideportivo. Al día siguiente llegaron tres familias con palas y un árbol joven. Esta vez decidieron enterrar las cartas junto a las raíces y dejar la llave de la verja en la biblioteca del pueblo.',
      leitura:q('¿Qué impulsa a las familias a plantar un árbol?', ['Un encargo municipal','La inauguración del gimnasio','La pregunta de una alumna'],2,'La pregunta recuerda a las familias el olmo que perdieron.'),
      episodio:'Cambiar de oficio',
      falas:['Hoy hablamos con Alba, que dejó una oficina para trabajar en un taller de bicicletas. ¿Fue una decisión repentina?', 'En absoluto. Durante dos años, al salir del trabajo, iba a un taller del barrio donde enseñaban a reparar bicicletas gratis.', '¿Y cuándo pensaste que podías vivir de eso?', 'Una tarde se rompió la bici de una repartidora. La arreglé en media hora y me recomendó a sus compañeros.', '¿Te costó encontrar un local que pudieras pagar?', 'Muchísimo. Al final compartí un antiguo almacén con una carpintera. Cada una tiene su rincón y compartimos los gastos.', '¿Qué echas de menos de tu trabajo anterior?', 'El horario. Ahora si alguien llega justo cuando voy a cerrar, me cuesta decirle que vuelva mañana.', '¿Qué consejo le darías a alguien que quiere cambiar de oficio?', 'Que lo pruebe primero en su tiempo libre. Una cosa es disfrutar de una afición y otra depender de ella para pagar el alquiler.'],
      escucha:q('¿Cómo redujo Alba los costes?', ['Compartió el local','Pidió dinero a su familia','Cerró antes'],0,'Alba comparte un almacén y sus gastos con una carpintera.'),
      aviso:'La asociación mantendrá el curso de fotografía siempre que se inscriban doce personas antes del viernes. Si no se alcanza el mínimo, se devolverá el importe íntegro.',
      leer:q('¿De qué depende el curso?', ['Del clima','Del número de inscripciones a tiempo','De que cambie el profesor'],1,'«Siempre que» introduce la condición.'),
      audio:'Pensaba ir en tren, pero al sumar el coste del taxi desde la estación me salía más barato compartir coche, aunque tardara un poco más.',
      oir:q('¿Por qué cambió de transporte?', ['Para llegar antes','Por una huelga','Para gastar menos'],2,'El viaje compartido era más económico.'),
      escribir:'Redacta una reclamación por la cancelación de un curso. Explica las consecuencias y solicita una solución.',
      oral:'Compara dos formas de aprender un oficio y justifica tu preferencia.'
    },
    {
      id:'b2', libro:'La plaza que nadie cruzaba',
      texto:'Tras la reforma de la plaza, el ayuntamiento publicó un informe que celebraba el aumento del tránsito peatonal. A Elena, dueña del quiosco, le extrañó el dato. Apenas vendía la mitad de los periódicos de antes. Se sentó junto al escaparate y empezó a contar. En efecto, cruzaba más gente, pero nadie se detenía. Los bancos, instalados en el centro para no entorpecer el paso, quedaban al sol desde mediodía. Elena prestó dos sillas a unos jubilados y las colocó bajo el toldo. Una semana después, el quiosco se había convertido en la sala de estar del barrio.',
      leitura:q('¿Qué aspecto pasa por alto el informe?', ['La permanencia en la plaza','El número de peatones','El coste de los periódicos'],0,'Contar a quienes pasan no indica cuánto tiempo se quedan.'),
      episodio:'La ciudad de los quince minutos',
      falas:['Se suele decir que deberíamos tener todos los servicios a un cuarto de hora de casa. ¿Basta con dibujar un círculo en el mapa?', 'Ojalá fuera tan sencillo. A dos calles de mi casa hay un centro de salud, pero entre ambos hay una vía de tren.', '¿No hay un paso subterráneo que conecta los barrios?', 'Sí, aunque lleva meses con el ascensor averiado. Para quien usa una silla de ruedas, el trayecto real resulta mucho más largo.', 'Entonces, ¿cómo medirías la distancia de una manera más justa?', 'Pediría a los vecinos que registraran recorridos concretos en distintas franjas horarias. También contaría el tiempo de espera en los semáforos.', 'El ayuntamiento acaba de anunciar una aplicación que calcula rutas accesibles. ¿Qué te parece?', 'Me parece útil siempre que los datos se actualicen. De poco sirve una ruta accesible sobre el papel si la acera está cortada por obras.', 'Con un presupuesto limitado, ¿dónde invertirías primero?', 'Antes de diseñar otra herramienta, garantizaría el mantenimiento de las infraestructuras que ya tenemos. Empezaría por ese ascensor.'],
      escucha:q('¿Qué prioriza la entrevistada?', ['Ampliar el mapa','Mantener lo existente','Eliminar los semáforos'],1,'Su primera inversión sería reparar el ascensor.'),
      aviso:'Aunque el teletrabajo redujo los desplazamientos, la plantilla rechazó el cierre de la oficina. La dirección optó por conservar un espacio más pequeño y someter la medida a revisión dentro de seis meses.',
      leer:q('¿Qué caracteriza la decisión?', ['Es irreversible','Elimina el teletrabajo','Es una solución intermedia revisable'],2,'Se conserva parte del espacio y se prevé una revisión.'),
      audio:'No diría que la campaña haya fracasado. Si bien las ventas apenas variaron, ahora nos conocen en mercados en los que antes ni siquiera figurábamos.',
      oir:q('¿Qué logro destaca?', ['Mayor visibilidad','Un aumento de ingresos','Menos competencia'],0,'Distingue entre notoriedad y ventas.'),
      escribir:'Escribe al comité de empresa. Valora dos ventajas y un inconveniente del trabajo híbrido y propón una medida concreta.',
      oral:'Defiende una prioridad de inversión urbana y responde a una objeción.'
    },
    {
      id:'c1', libro:'El margen de la traductora',
      texto:'Al cotejar las sucesivas ediciones de la novela, el investigador advirtió que una frase atribuida durante décadas al autor solo figuraba en la traducción. La editorial se apresuró a anunciar que la suprimiría para restituir la fidelidad al original. Sin embargo, entre los papeles de la traductora apareció una postal en la que el propio novelista le agradecía haber expresado, por fin, lo que él apenas había logrado insinuar. El investigador sugirió reproducir ambos textos en páginas enfrentadas. La propuesta, desestimada en su día por motivos de espacio, acabó ocupando un capítulo entero del prólogo.',
      leitura:q('¿Dónde reside la ironía del desenlace?', ['El autor rechaza la frase','Explicar la omisión ocupa más espacio','Se pierde la postal'],1,'Se descarta la comparación por falta de espacio y se dedica un capítulo a debatirla.'),
      episodio:'El valor de un silencio',
      falas:['Al restaurar las entrevistas del archivo municipal, decidisteis conservar incluso los silencios. ¿No temíais poner a prueba la paciencia del oyente?', 'Nos preocupaba más que, al suprimirlos, atribuyéramos al testigo una seguridad que quizá nunca tuvo. Una vacilación también forma parte del relato.', 'Pero la mera duración de una pausa no revela qué estaba pensando quien hablaba.', 'Desde luego. De ahí que evitemos etiquetar las pausas como dudas o signos de emoción. Conservamos el indicio sin imponer una interpretación.', '¿Hasta qué punto se puede hablar entonces de una edición neutral?', 'La neutralidad absoluta es inalcanzable. Basta con decidir dónde empieza un fragmento para orientar la escucha. Lo exigible es que esas decisiones puedan rastrearse.', '¿Cómo se traduce esa exigencia en la práctica?', 'Publicamos una ficha que detalla cada corte y facilitamos el acceso a la grabación íntegra cuando los permisos lo permiten.', '¿Y si una familia solicita que se retire un pasaje que considera perjudicial?', 'Estudiamos cada petición. Que un testimonio tenga interés público no nos exime de ponderar el daño que podría ocasionar su difusión.'],
      escucha:q('¿Qué principio guía la edición?', ['Suprimir toda ambigüedad','Interpretar cada silencio','Hacer transparentes las intervenciones'],2,'La ficha permite reconstruir las decisiones editoriales.'),
      aviso:'Que las cifras sean exactas no impide que la selección del periodo de referencia induzca a equívoco. Bastaría con adelantar el inicio de la serie un trimestre para que la supuesta recuperación se revelase como un mero retorno al punto de partida.',
      leer:q('¿Qué cuestiona el autor?', ['El encuadre de los datos','La autenticidad de las cifras','La periodicidad de la publicación'],0,'La objeción afecta al periodo elegido como referencia.'),
      audio:'Lejos de zanjar la polémica, el dictamen ha trasladado la discrepancia al terreno de la interpretación, lo cual, a mi juicio, era previsible dada la ambigüedad del encargo.',
      oir:q('¿Qué se desprende de la valoración?', ['El debate ha concluido','El encargo anticipaba el desacuerdo','El dictamen fue unánime'],1,'El hablante vincula la ambigüedad inicial con la controversia posterior.'),
      escribir:'Redacta un editorial sobre el uso de estadísticas en el debate público. Matiza una afirmación, presenta un contraargumento y concluye con una propuesta.',
      oral:'Expón cómo equilibrar el interés público y la privacidad en un archivo de testimonios.'
    }
  ];
  function questao(c) {
    return q(c.pergunta,c.opcoes,c.correta,c.cena);
  }
  const extras = acervo.itens.filter(r=>r.i<9).map(r=>{
    const [a,b]=r.caminhos;
    const outro = acervo.itens[r.k*10+r.i+5]?.caminhos[1];
    const temas = [
      'Escribe una invitación para participar en esta actividad. Indica hora y lugar.',
      'Cuenta a una amistad qué ha pasado y pídele consejo.',
      'Escribe una carta proponiendo otra solución y explica sus ventajas.',
      'Redacta una propuesta razonada. Anticipa una objeción y responde a ella.',
      'Analiza las implicaciones de la decisión y defiende una alternativa con matices.'
    ];
    return {id:r.nivel+'-'+r.id, livro:r.titulo, episodio:r.titulo+' · Otra versión',
      texto:r.inicio+' '+a.cena, leitura:questao(a),
      falas:[r.titulo,r.inicio,b.acao+'.',...b.cena.split(/(?<=\.)\s+/)], escucha:questao(b),
      ...(r.i<4 ? {aviso:r.inicio+' '+a.cena,leer:questao(a),
        audio:acervo.itens[r.k*10+r.i+5].inicio+' '+outro.cena,oir:questao(outro),
        escribir:r.titulo+'. '+temas[r.k],
        oral:'Imagina esta situación: '+r.inicio+' ¿Qué harías y por qué?'} : {})};
  });
  const todos = [...niveis,...extras].sort((a,b)=>a.id.localeCompare(b.id));
  const provas = todos.filter(n=>n.leer);
  const catalogo = tipo=>tipo==='dele'?provas:todos;
  const tipos = ['biblioteca','podcast','dele'];
  function valido(p) {
    return !!p && p.v === 1 && Array.isArray(p.resultados) && p.resultados.length <= 300 &&
      p.resultados.every(x => x && tipos.includes(x.tipo) && catalogo(x.tipo).some(n => n.id === x.id) &&
        typeof x.data === 'string' && Number.isFinite(Date.parse(x.data)) && typeof x.apoio === 'boolean' &&
        Array.isArray(x.acertos) && x.acertos.length === (x.tipo === 'dele' ? 2 : 1) && x.acertos.every(b => typeof b === 'boolean'));
  }
  function registrar(estado, tipo, id, acertos, apoio) {
    const p = estado.pratica ||= {v:1,resultados:[]};
    p.resultados.push({tipo,id,acertos,apoio,data:new Date().toISOString()});
    // Mantenha a última tentativa de cada atividade para conservar as conquistas.
    if (p.resultados.length > 300) {
      const i = p.resultados.findIndex((r,j,lista) => lista.some((x,k) => k>j && x.tipo===r.tipo && x.id===r.id));
      p.resultados.splice(i,1);
    }
  }
  function diagnostico(estado, tipoQuestao) {
    const linhas = new Map();
    function contar(nome, ok, data) {
      if (!linhas.has(nome)) linhas.set(nome,[]);
      linhas.get(nome).push({ok, t:Date.parse(data) || 0});
    }
    for (const e of estado.eventos || []) {
      if (e.k !== 'tentativa' || e.n !== 1 || e.assist || typeof e.ok !== 'boolean') continue;
      const tipo = tipoQuestao(e.q);
      if (tipo) contar(({ditado:'Ditado',traduzir:'Tradução',ordem:'Ordem das palavras',lacuna:'Lacunas',erro:'Correção de frases',escolha:'Escolha de alternativas',parada:'Perguntas do vídeo',cena:'Memória visual'})[tipo] || tipo,e.ok,e.t);
    }
    for (const r of estado.pratica?.resultados || []) {
      if (r.tipo !== 'podcast') contar('Leitura',r.acertos[0],r.data);
      if (r.tipo !== 'biblioteca') contar(r.apoio ? 'Escuta com apoio' : 'Escuta',r.acertos.at(-1),r.data);
    }
    return [...linhas].map(([nome, lista]) => {
      const ultimas = lista.sort((a,b)=>a.t-b.t).slice(-10);
      return {nome, total:ultimas.length, certas:ultimas.filter(x=>x.ok).length};
    }).sort((a,b) => a.certas/a.total - b.certas/b.total);
  }
  return {niveis, catalogo, tipos, valido, registrar, diagnostico};
});
