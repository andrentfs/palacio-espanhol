/* Palácio do Espanhol — portunhol: acha, sem IA, os erros mais comuns de quem fala português (ADR 0035).
   Função pura sobre o texto do aluno (escrito ou reconhecido pela voz). Prefere não avisar a avisar errado:
   só entram palavras que não existem em espanhol e estruturas que estão sempre erradas. Não julga se a frase está certa. */
(function (raiz, nome, fabrica) {
  const m = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'portunhol', function () {
  // português -> espanhol: só palavras que não são espanhol
  const PALAVRAS = {
    'não': 'no', 'você': 'tú (ou usted)', 'vocês': 'vosotros (ou ustedes)', 'obrigado': 'gracias', 'obrigada': 'gracias', 'também': 'también', 'tambem': 'también',
    'muito': 'muy (antes de adjetivo) ou mucho', 'muita': 'mucha', 'muitos': 'muchos', 'muitas': 'muchas', 'eu': 'yo', 'ele': 'él', 'ela': 'ella', 'eles': 'ellos', 'elas': 'ellas', 'nós': 'nosotros',
    'com': 'con', 'em': 'en', 'um': 'un', 'uma': 'una', 'ou': 'o', 'pra': 'para', 'são': 'son', 'estão': 'están', 'tenho': 'tengo', 'sou': 'soy', 'estou': 'estoy', 'vou': 'voy', 'quero': 'quiero',
    'fazer': 'hacer', 'faço': 'hago', 'trabalho': 'trabajo', 'trabalhar': 'trabajar', 'trabalha': 'trabaja', 'falar': 'hablar', 'falo': 'hablo', 'fala': 'habla', 'morar': 'vivir', 'amanhã': 'mañana', 'manhã': 'mañana',
    'hoje': 'hoy', 'ontem': 'ayer', 'bom': 'bueno (ou buen)', 'boa': 'buena', 'filho': 'hijo', 'filha': 'hija', 'filhos': 'hijos', 'irmão': 'hermano', 'irmã': 'hermana', 'mulher': 'mujer', 'homem': 'hombre',
    'cidade': 'ciudad', 'jantar': 'cenar', 'almoço': 'comida', 'janela': 'ventana', 'cadeira': 'silla', 'rua': 'calle', 'dinheiro': 'dinero', 'telefone': 'teléfono', 'escritório': 'oficina',
    'depois': 'después', 'agora': 'ahora', 'onde': 'dónde', 'quando': 'cuando', 'quem': 'quién', 'viagem': 'viaje', 'coisa': 'cosa', 'coisas': 'cosas', 'mãe': 'madre', 'pai': 'padre', 'gostaria': 'me gustaría',
    'meu': 'mi', 'minha': 'mi', 'seu': 'su', 'sua': 'su', 'mais': 'más', 'até': 'hasta', 'então': 'entonces', 'porém': 'pero', 'conheço': 'conozco', 'preciso': null, 'cedo': 'temprano', 'noite': 'noche', 'leite': 'leche',
    'cerveja': 'cerveza', 'praia': 'playa', 'livro': 'libro', 'escola': 'escuela', 'melhor': 'mejor', 'pior': 'peor', 'maior': 'mayor', 'nunca mais': null, 'aprender espanhol': null, 'espanhol': 'español', 'brasileiro': 'brasileño', 'brasileira': 'brasileña',
    'dois': 'dos', 'oito': 'ocho', 'vinte': 'veinte', 'ônibus': 'autobús', 'trem': 'tren', 'cachorro': null, 'legal': null, 'gosto de': null, 'fui embora': null, 'esquecer': 'olvidar', 'esqueci': 'olvidé', 'ficar': 'quedarse', 'fiquei': 'me quedé',
  };
  for (const k of Object.keys(PALAVRAS)) if (!PALAVRAS[k]) delete PALAVRAS[k];

  const DIAS = 'lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?';
  const L = 'a-záéíóúüñ';
  const INI = `(?<![${L}])`, FIM = `(?![${L}])`;
  // [expressão, sugestão, explicação]. $1 vira o trecho capturado.
  const REGRAS = [
    ['(?:yo )?gusto (?:de|mucho)', 'me gusta…', '«Gostar» em espanhol é me gusta: a coisa é que agrada a mim.'],
    ['a m[ií] gusta', 'a mí me gusta', 'O me é obrigatório: a mí me gusta.'],
    ['me gusta (?:mucho )?(?:los|las|mis|tus|sus|estos|estas) [' + L + ']+', 'me gustan…', 'Com nome no plural, o verbo vai para o plural: me gustan los libros.'],
    ['me gustan [' + L + ']+(?:ar|er|ir)', 'me gusta + verbo', 'Com verbo no infinitivo é sempre singular: me gusta leer.'],
    ['muy mucho', 'muchísimo', 'Muy e mucho não andam juntos.'],
    ['mucho (bueno|buena|bonit[oa]|grande|pequeñ[oa]|difícil|fácil|caro|cara|barat[oa]|cansad[oa]|feliz|importante|interesante|rico|rica)', 'muy $1', 'Antes de adjetivo usa-se muy.'],
    ['muy (gente|cosas|tiempo|trabajo|dinero|frío|calor|hambre|gracias)', 'mucho, mucha… $1', 'Antes de nome usa-se mucho, mucha, muchos, muchas.'],
    [`en (?:el |los )?(${DIAS})`, 'el $1', 'Com dias da semana não vai en: el lunes, los lunes.'],
    ['soy (cansad[oa]|enferm[oa]|ocupad[oa]|preocupad[oa]|enfadad[oa]|content[oa]|resfriad[oa])', 'estoy $1', 'Estado do momento vai com estar.'],
    ['estoy (brasileñ[oa]|español[a]?|ingenier[oa]|profesora?|médic[oa]|abogad[oa])', 'soy $1', 'Nacionalidade e profissão vão com ser.'],
    ['soy una? (profesora?|médic[oa]|ingenier[oa]|abogad[oa]|estudiante|enfermer[oa]|informátic[oa]|programadora?|arquitect[oa])(?= ?(?:$|[.,;!]|y ))', 'soy $1', 'Profissão vai sem artigo: soy médico.'],
    ['soy de acuerdo', 'estoy de acuerdo', 'De acuerdo vai com estar.'],
    ['(voy|vas|va|vamos|vais|van) (?!ayer|mujer|mejor)([' + L + ']{2,}(?:ar|er|ir))', '$1 a $2', 'Futuro com ir precisa de a: voy a viajar.'],
    ['tengo de', 'tengo que', 'Obrigação: tener que + verbo.'],
    ['estoy con (hambre|sed|frío|calor|sueño|miedo|prisa|fiebre)', 'tengo $1', 'Essas sensações vão com tener: tengo hambre.'],
    ['de el(?= [' + L + '])', 'del', 'De + el vira del.'],
    ['a el (?!le|no|me|te|lo|la)([' + L + ']+)', 'al $1', 'A + el vira al.'],
    ['(?:la|una|esta|mi) ?(viaje|mensaje|paisaje|garaje|equipaje|dolor|color|árbol|puente|origen)', 'el $1', 'Esta palavra é masculina em espanhol, ao contrário do português.'],
    ['(?:el|un|este) (leche|sal|miel|sangre|nariz|costumbre|señal)', 'la $1', 'Esta palavra é feminina em espanhol, ao contrário do português.'],
    ['la agua', 'el agua', 'Agua é feminina, mas usa el porque começa com A forte.'],
    ['más (?:bueno|buena)', 'mejor', 'O comparativo de bueno é mejor.'],
    ['más (?:malo|mala)', 'peor', 'O comparativo de malo é peor.'],
    ['la gente (?:son|están|hablan|tienen|van|hacen|piensan|quieren|viven|trabajan)', 'la gente + singular', 'Gente é singular: la gente habla, la gente es.'],
    ['qué horas son', '¿Qué hora es?', 'A pergunta vai no singular.'],
    ['es las (?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)', 'son las…', 'Só a una vai no singular: es la una, son las dos.'],
    ['son la una', 'es la una', 'Com la una o verbo é singular.'],
    ['café de la mañana', 'el desayuno / desayunar', 'Café da manhã é el desayuno.'],
    ['tomo baño', 'me ducho', 'Tomar banho é ducharse.'],
    ['(?<!¿)cuando [' + L + ']+(?:aré|eré|iré|arás|erás|irás|ará|erá|irá|dré|drás|drá)', 'cuando + subjuntivo', 'Depois de cuando, para o futuro, vai subjuntivo: cuando tenga tiempo.'],
    ['(?<!sé |saber |sabe |sabía )si (?:yo |tú )?(?:tendría|sería|haría|podría|habría|iría|estaría|querría)', 'si tuviera, si fuera…', 'Depois de si não vai condicional: si tuviera dinero, viajaría.'],
    ['ojalá (?:que )?(?:tengo|puedo|voy|es|está|soy|tiene|puede|va)', 'ojalá + subjuntivo', 'Ojalá pede subjuntivo: ojalá tenga, ojalá pueda.'],
    ['(?:espero|quiero) que (?:es|está|tiene|puede|va|viene|hace|eres|estás|tienes|puedes|vas|vienes)', 'que + subjuntivo', 'Depois de espero que e quiero que vai subjuntivo: espero que vengas.'],
    ['habían (?:much[oa]s|dos|tres|vari[oa]s|unos|unas)', 'había…', 'Haber no sentido de existir não vai para o plural.'],
    ['e(?= (?![ihIH])[' + L + '])', 'y', '«E» em espanhol é y. Só vira e antes de som de i: padre e hijo.'],
    ['yo preciso(?: de)?|preciso (?:de |[' + L + ']+(?:ar|er|ir)' + ')', 'necesito', '«Precisar» é necesitar, sem de: necesito ayuda.'],
    ['necesito de', 'necesito', 'Necesitar vai sem de: necesito ayuda.'],
  ].map(([re, sug, exp]) => [new RegExp(INI + '(?:' + re + ')' + FIM, 'giu'), sug, exp]);
  const PAL_RE = new RegExp(INI + '(' + Object.keys(PALAVRAS).sort((a, b) => b.length - a.length).join('|') + ')' + FIM, 'giu');

  /** Avisos na ordem do texto: [{ i, trecho, sugestao, explica }]. No máximo `limite`; cada tipo aparece uma vez. */
  function verificar(texto, limite = 6) {
    const t = String(texto || '').normalize('NFC').replace(/\s+/g, ' ');
    const out = [], vistos = new Set();
    for (const [re, sug, explica] of REGRAS) {
      re.lastIndex = 0;
      const m = re.exec(t);
      if (m) out.push({ i: m.index, trecho: m[0].trim(), sugestao: sug.replace('$1', (m[1] || '').toLowerCase()).replace('$2', m[2] || ''), explica });
    }
    PAL_RE.lastIndex = 0;
    for (let m; (m = PAL_RE.exec(t));) {
      const k = m[1].toLowerCase();
      if (vistos.has(k)) continue;
      vistos.add(k);
      if (out.some(o => m.index >= o.i && m.index < o.i + o.trecho.length)) continue;
      out.push({ i: m.index, trecho: m[1], sugestao: PALAVRAS[k], explica: 'Esta palavra é do português.' });
    }
    return out.sort((a, b) => a.i - b.i).slice(0, limite);
  }
  return { verificar, REGRAS, PALAVRAS };
});
