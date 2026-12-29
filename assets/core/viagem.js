/* Os IDs são permanentes. Cada escolha leva a uma cena e a uma pergunta próprias. */
(function (root, criar) {
  if (typeof module === 'object' && module.exports) module.exports = criar(require('./fala.js'), require('./missoes.js'), require('./acervo.js'));
  else root.Palacio.viagem = criar(root.Palacio.fala, root.Palacio.missoes, root.Palacio.acervo);
})(globalThis, function (fala, extras, acervo) {
  const caminho = (acao, cena, pergunta, opcoes, correta) => ({ acao, cena, pergunta, opcoes, correta });
  const capitulos = [
    {
      id: 'chave', nivel: 'A1', local: 'Madrid', titulo: 'La llave azul',
      inicio: 'Llegas a Madrid con dos maletas. En la puerta de tu casa hay una nota de Lucía. «Tengo tu llave. Estoy en el bar o en la plaza».',
      caminhos: [
        caminho('Entrar en el bar', 'El camarero te da una taza de café. Debajo hay una llave azul. «Es de Lucía. Tu piso es el segundo B».', '¿Dónde está la llave?', ['Debajo de la taza', 'En la puerta'], 0),
        caminho('Ir a la plaza', 'Lucía está en un banco con su perro. El perro lleva una llave azul en el collar. ¡Es la tuya!', '¿Quién lleva la llave?', ['Lucía', 'El perro'], 1)
      ],
      final: 'La llave abre la puerta. En la cocina hay una postal de Toledo.',
      palabra: 'la llave', pt: 'a chave', pista: 'Algo que usas para abrir la puerta.',
      voz: 'Hola, soy Lucía. ¿Tienes ya la llave?', meta: ['Cumprimente Lucía e diga que tem a chave.', 'Saluda a Lucía y dile que tienes la llave.'],
      chaves: [['hola','buenas','buenos días'],['tengo'],['llave']], modelos: ['Hola, ya tengo la llave.']
    },
    {
      id: 'trem', nivel: 'A2', local: 'Toledo', titulo: 'Un viaje de ida y vuelta',
      inicio: 'La postal es una invitación a una exposición en Toledo. El tren de las nueve está completo. En la estación ves una cola y una máquina libre.',
      caminhos: [
        caminho('Esperar en la cola', 'Una señora devuelve su billete. Queda una plaza para las nueve, pero el asiento está junto al pasillo.', '¿Por qué puedes salir a las nueve?', ['Hay otro tren', 'Una viajera devuelve su billete'], 1),
        caminho('Usar la máquina', 'La máquina ofrece un tren a las diez con descuento. Llegas a tiempo porque la exposición abre a mediodía.', '¿A qué hora abre la exposición?', ['A las doce', 'A las diez'], 0)
      ],
      final: 'En la exposición reconoces la postal. La fotógrafa busca ayuda para su próxima muestra.',
      palabra: 'ida y vuelta', pt: 'ida e volta', pista: 'Un viaje que incluye el regreso.',
      voz: '¿Solo ida o también quiere volver? ¿A qué ciudad va?', meta: ['Peça uma passagem de ida e volta para Toledo.', 'Pide un billete de ida y vuelta a Toledo.'],
      chaves: [['billete','pasaje'],['ida y vuelta'],['Toledo']], modelos: ['Un billete de ida y vuelta a Toledo, por favor.']
    },
    {
      id: 'caixa', nivel: 'B1', local: 'Valencia', titulo: 'La caja perdida',
      inicio: 'Has aceptado ayudar a la fotógrafa. Al montar la exposición en Valencia, descubres que falta una caja con treinta retratos. Empieza a llover.',
      caminhos: [
        caminho('Llamar al repartidor', 'El repartidor recuerda que dejó la caja en la librería de enfrente para que no se mojara. La librera te reconoce por una foto.', '¿Por qué cambió el lugar de entrega?', ['Para proteger las fotos de la lluvia', 'Para vender los retratos'], 0),
        caminho('Preguntar en recepción', 'La recepcionista ha guardado la caja en el sótano. Al subirla, encuentra una foto antigua de su abuela entre los retratos.', '¿A quién reconoce la recepcionista?', ['A la fotógrafa', 'A su abuela'], 1)
      ],
      final: 'Recuperas la caja justo a tiempo. Un periodista quiere entrevistar a la fotógrafa mañana.',
      palabra: 'el reparto', pt: 'a entrega', pista: 'El servicio que lleva paquetes a domicilio.',
      voz: 'Mañana no puedo hacer el reparto por la mañana. ¿Cuándo te viene bien?', meta: ['Proponha fazer a entrega à tarde e dê um motivo com «porque».', 'Propón el reparto por la tarde y justifícalo con «porque».'],
      chaves: [['reparto','entrega','entregar','traer'],['tarde'],['porque']], modelos: ['Haz el reparto por la tarde porque estaré en casa.']
    },
    {
      id: 'radio', nivel: 'B2', local: 'Sevilla', titulo: 'Fuera de antena',
      inicio: 'Una emisora de Sevilla os invita a hablar de los retratos. A cinco minutos del directo, la fotógrafa se queda sin voz. El presentador te ofrece dos alternativas.',
      caminhos: [
        caminho('Hablar en su lugar', 'Cuentas cómo se recuperaron las fotos. Una oyente llama para ofrecer su patio como sala de exposiciones, siempre que la entrada sea gratuita.', '¿Qué condición pone la oyente?', ['Que la entrevisten', 'Que el público no pague'], 1),
        caminho('Poner una grabación', 'Se oye el sonido del mercado donde se hicieron los retratos. En vez de cortar el ruido, el técnico lo deja para que el público se sienta allí.', '¿Qué pretende el técnico?', ['Recrear el ambiente', 'Ocultar una avería'], 0)
      ],
      final: 'La entrevista despierta tanto interés que el ayuntamiento propone llevar la muestra al norte.',
      palabra: 'en directo', pt: 'ao vivo', pista: 'Se emite al mismo tiempo que sucede.',
      voz: 'Si tuvieras que elegir, ¿preferirías grabar el programa o salir en directo?', meta: ['Use o condicional para expressar sua preferência e explique por quê.', 'Expresa tu preferencia en condicional y explica el motivo.'],
      chaves: [['preferiría','elegiría','me gustaría','optaría'],['en directo','grabar','grabación'],['porque','ya que','puesto que']], modelos: ['Preferiría salir en directo porque podría hablar con los oyentes.']
    },
    {
      id: 'acordo', nivel: 'C1', local: 'Bilbao', titulo: 'La última firma',
      inicio: 'En Bilbao, un patrocinador se ofrece a sufragar la gira a cambio de la exclusiva de las imágenes. Varios vecinos temen perder el acceso a sus propios retratos.',
      caminhos: [
        caminho('Negociar una excepción', 'La empresa admite que los vecinos conserven copias, si bien se reserva la difusión comercial durante un año. La asamblea acepta el plazo.', '¿Qué queda restringido?', ['El uso comercial temporal', 'La posesión de copias personales'], 0),
        caminho('Buscar financiación vecinal', 'La campaña no cubre el transporte. No obstante, una cooperativa cede una furgoneta y, con ello, hace viable la gira sin exigir derechos.', '¿Qué resuelve el déficit?', ['La venta de derechos', 'Una aportación en especie'], 1)
      ],
      final: 'La gira termina en tu barrio de Madrid. En la última foto, Lucía sostiene la llave azul.',
      palabra: 'a cambio de', pt: 'em troca de', pista: 'Introduce la contrapartida de un acuerdo.',
      voz: '¿En qué condiciones aceptarías nuestra oferta de patrocinio?', meta: ['Condicione o acordo à preservação do acesso dos moradores. Use «siempre que» e o subjuntivo.', 'Supedita el acuerdo al acceso vecinal con «siempre que» y subjuntivo.'],
      chaves: [['aceptaría','aceptaríamos','acepto','de acuerdo'],['siempre que'],['vecinos','residentes'],['puedan','tengan','conserven','mantengan']], modelos: ['Aceptaría siempre que los vecinos conserven el acceso a sus retratos.']
    }
  ];
  const missoes = capitulos.flatMap(c => [
    { ...c, cidade: c.id },
    ...extras[c.id].map(([id, voz, ptMeta, esMeta, modelo, palabra, pt, pista, grupos]) => ({
      id, cidade: c.id, nivel: c.nivel, local: c.local, titulo: c.titulo,
      voz, meta: [ptMeta, esMeta], modelos: [modelo], palabra, pt, pista,
      chaves: grupos.split(';').map(g => g.split('|'))
    }))
  ]);
  const historias = [...capitulos];
  for (const r of acervo.itens) {
    const base = capitulos[r.k], a=r.caminhos[0];
    const m = {...r,local:base.local,nivel:base.nivel,voz:r.inicio+' '+a.acao+'. '+a.cena,
      meta:['Reconstrua o trecho que contém «'+r.palabra+'».','Reconstruye el fragmento que contiene «'+r.palabra+'».'],
      modelos:[a.cena],chaves:[[r.palabra]],pista:'En «'+r.titulo+'» · '+r.pt,
      final:'Has resuelto «'+r.titulo+'». Prueba ahora el otro camino.'};
    missoes.push(m);
    if (r.i<5) historias.push(m);
  }
  const vazio = () => ({ v: 1, modo: 0, finais: {}, cartoes: {} });
  const objeto = x => x && typeof x === 'object' && !Array.isArray(x);
  const valido = x => !!(objeto(x) && x.v === 1 && [0,1,2].includes(x.modo) && objeto(x.finais)
    && Object.values(x.finais).every(n => [1,2,3].includes(n))
    && fala.valido({ ...fala.vazia(), cartoes: x.cartoes }));
  const pendentes = (v, agora) => missoes.filter(c => Date.parse(v.cartoes[c.id]?.vence) <= agora.getTime());
  function rever(v, id, ok, agora) {
    // Mesmo calendário das frases de Falar, sem misturar as duas filas.
    return fala.responder({ fala: { ...fala.vazia(), cartoes: v.cartoes } }, id, ok, agora);
  }
  return { capitulos, historias, missoes, vazio, valido, pendentes, rever };
});
