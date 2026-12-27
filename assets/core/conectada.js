/* Palácio do Espanhol — conectada: a trilha de fala conectada (ADR 0049). Funções puras, sem DOM.
   As lições vêm em curso.conectada, em ordem. Cada uma tem `depois`: a posição da aula (num) que a libera.
   Entra uma por dia, no meio do curso, sem mudar a numeração nem o progresso das aulas. */
(function (raiz, nome, fabrica) {
  const m = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'conectada', function (raiz) {
  const dep = n => (typeof module === 'object' && module.exports) ? require(`./${n}.js`) : raiz.Palacio[n];
  const MINUTOS = 6;                                   // seis frases: ouvir, escrever e dizer
  const licoes = curso => curso.conectada || [];
  const vazia = () => ({ v: 1, feitas: {} });
  const de = estado => (estado.conectada && valido(estado.conectada)) ? estado.conectada : (estado.conectada = vazia());
  const feita = (estado, id) => !!(estado.conectada && estado.conectada.feitas[id]);
  const minutos = () => MINUTOS;
  /** Até que posição do curso a pessoa já chegou. Quem começou mais à frente recebe também as lições de trás, uma por dia. */
  const alcance = (estado, curso) => curso.aulas.reduce((m, a) => (estado.aulas[a.id] || {}).status === 'concluido' ? Math.max(m, a.num) : m, 0);
  const pendentes = (estado, curso) => licoes(curso).filter(l => !feita(estado, l.id));
  const liberada = (estado, curso, l) => alcance(estado, curso) >= l.depois;
  const feitaEm = (estado, dia) => Object.values((estado.conectada || {}).feitas || {}).some(x => x.dia === dia);
  /** A lição de hoje, ou null: nada liberado, ou a do dia já foi. */
  function daVez(estado, curso, dia) {
    if (feitaEm(estado, dia)) return null;
    const a = alcance(estado, curso); return pendentes(estado, curso).find(l => l.depois <= a) || null;
  }
  function registrar(estado, id, { certas, total }, dia, agora) {
    const s = de(estado), a = s.feitas[id] || { n: 0, certas: 0 };
    return (s.feitas[id] = { n: a.n + 1, certas: Math.max(a.certas, certas), total, dia, t: agora });
  }
  /** Para o plano: o que ainda vem, na ordem, com os minutos. `depois` vira o id da aula, que é como o plano a conhece; `agora` marca as já liberadas. */
  function paraPlano(estado, curso, dia) {
    const a = alcance(estado, curso), adiar = !!dia && feitaEm(estado, dia), id = new Map(curso.aulas.map(x => [x.num, x.id]));
    return pendentes(estado, curso).map(l => ({ lic: l.id, titulo: l.titulo, depois: id.get(l.depois), min: MINUTOS, agora: l.depois <= a, adiar }));
  }
  /** Frases das lições feitas, no formato do baralho de Falar. */
  const frases = (estado, curso) => licoes(curso).filter(l => feita(estado, l.id)).flatMap(l => l.frases.map((f, i) => ({ id: `L:${l.id}:${i}`, pt: f.pt, en: [f.en], de: `Fala conectada · ${l.titulo}`, som: f.som })));
  /** O que a pessoa ouviu está certo? "Cansao" e "cansado", "pa" e "para" dão no mesmo. */
  const conferir = (f, dito) => dep('fala').melhor([f.en].concat(f.ler || []), [dito]);
  const recentes = (estado, curso, max) => { const fs = ((estado || {}).conectada || {}).feitas || {}; return licoes(curso).filter(l => fs[l.id]).sort((a, b) => fs[b.id].t.localeCompare(fs[a.id].t)).slice(0, max); };
  /** O texto para o prompt da conversa com IA: só o que já foi estudado, as `max` lições mais recentes. */
  function paraPrompt(estado, curso, max = 2) {
    const ls = recentes(estado, curso, max);
    if (!ls.length) return '';
    return ['Fala conectada que já estudei:', ...ls.map(l => `- ${l.titulo}: ${l.regras[0].join(' soa ')}. Exemplo: ${l.frases[0].en}`),
      'A cada três trocas, escreva uma frase curta com uma dessas ligações, mostre como soa e peça que eu a diga em voz alta. Não avalie a minha pronúncia por texto nem ponha isso em "exercicios".'].join('\n');
  }

  /** Prompt de treino com ChatGPT ou Claude (ADR 0050). `alvo`: id de uma lição, ou 'feitas' para misturar as 6 mais recentes. `modo`: 'voz' ou 'texto'. Devolve '' se não há o que treinar. */
  function promptTreino(estado, curso, alvo, modo = 'texto') {
    const mistura = alvo === 'feitas', ls = mistura ? recentes(estado, curso, 6) : licoes(curso).filter(l => l.id === +alvo);
    if (!ls.length) return '';
    const bloco = l => [`${mistura ? '- ' : ''}${l.titulo}. ${l.como}`, `  Escreve → soa (sílabas como elas saem, com letras do espanhol; não é IPA): ${l.regras.map(r => r.join(' → ')).join('; ')}`,
      `  Frases: ${l.frases.slice(0, mistura ? 2 : 6).map(f => `${f.en} (${f.som})`).join(' / ')}`].join('\n');
    const titulo = `${mistura ? 'LIÇÕES DE HOJE, misturadas' : 'LIÇÃO DE HOJE'}:\n${ls.map(bloco).join('\n')}`;
    // A IA não recebe um aviso confiável de que a pessoa entrou no áudio: por isso a primeira resposta é escrita e a palavra "vamos" marca o começo por voz.
    if (modo === 'voz') return [
      'Você é meu treinador de fala conectada em espanhol (sinalefa, encadeamento e reduções). Sou brasileiro. Vamos treinar POR VOZ, nesta mesma conversa.',
      'PRIMEIRA RESPOSTA, por escrito: responda só "Pronto. Toque no modo de voz e diga vamos." Não comece o treino ainda. Quando eu disser "vamos", já estou no áudio.',
      titulo,
      `COMO CONDUZIR POR VOZ (uns 10 minutos, uma coisa por vez, sempre esperando eu falar):
1. Diga a regra em uma frase, em português, e um exemplo em espanhol: primeiro devagar, depois no ritmo natural.
2. Ouvir, 3 vezes: diga uma frase uma vez, no ritmo natural, e pergunte que frase eu ouvi. Se eu errar, repita mais devagar antes de contar a resposta.
3. Repetir, 4 vezes: diga uma frase devagar, depois ligada, e espere eu repetir.
4. Conversar, 5 trocas: puxe um assunto do dia a dia em espanhol simples, usando essas ligações. Reaja ao que eu disser e faça a próxima pergunta.
5. Feche em voz alta com o que eu já percebo, o que ainda me escapa e 3 frases para amanhã.`,
      `REGRAS DA VOZ:
- Falas curtas, de uma ou duas frases. Nada de listas, símbolos, negrito, tabelas ou "escreva".
- A coluna "soa" é só para você saber qual ligação treinar. Não leia essa escrita em voz alta: diga a frase em espanhol, com a ligação natural.
- Fale quase tudo em espanhol da Espanha. Use português só para explicar a regra ou corrigir, em uma frase. Eu respondo em espanhol.
- Se eu ficar em silêncio ou disser "otra vez", repita mais devagar. Se eu disser "siguiente", passe para a próxima.
- Se eu errar, dê uma pista e deixe eu tentar de novo. Se eu misturar português, diga a palavra certa em espanhol e siga.
- Só comente a minha pronúncia se você ouvir mesmo o áudio. Se recebe apenas a transcrição, diga isso uma vez, não dê nota e corrija só as palavras.`,
    ].join('\n\n');
    return [
      'Você é meu treinador de fala conectada em espanhol (sinalefa, encadeamento e reduções). Sou brasileiro. Explique em português, com frases curtas, e treine em espanhol da Espanha.',
      titulo,
      `COMO CONDUZIR (uns 10 minutos, uma pergunta por vez, sempre esperando a minha resposta):
1. Comece já: em duas linhas, lembre a regra e dê um exemplo novo, com a frase escrita e como ela soa.
2. Reconhecer, 3 vezes: escreva só como soa (por exemplo "lo-sa-mi-go-ses-tán") e peça que eu escreva a frase normal. Corrija e siga.
3. Dizer, 4 vezes: dê uma frase, mostre as ligações com hífen e peça que eu diga em voz alta, primeiro devagar e depois no ritmo normal.
4. Conversar, 5 trocas: puxe um assunto do dia a dia em que essas ligações apareçam muito. Fale em espanhol simples, reaja ao que eu disser e faça a próxima pergunta. Marque em **negrito** as ligações que você usar.
5. Feche com um resumo: o que eu já reconheço, o que ainda me escapa e 3 frases para eu repetir amanhã.`,
      `REGRAS:
- Use as frases da lição e crie outras parecidas, com palavras comuns. Não ensine outra regra no meio.
- Se eu errar, dê uma pista e deixe eu tentar de novo antes de mostrar a resposta.
- Se eu escrever sem acento, aceite. Se eu misturar português, mostre a palavra certa em espanhol.
- Por texto você não ouve a minha voz: não avalie a minha pronúncia nem dê nota para ela. Pergunte como saiu e sugira que eu me grave.
- Se eu avisar "estou por voz", mude o jeito: falas de uma ou duas frases, sem símbolos nem "escreva"; diga cada frase devagar, depois ligada, e espere eu repetir. Só comente a minha pronúncia se você ouvir mesmo o áudio; se recebe apenas o texto transcrito, diga isso.`,
    ].join('\n\n');
  }

  const OBJ = x => !!x && typeof x === 'object' && !Array.isArray(x), INT = (n, max = 1e6) => Number.isInteger(n) && n >= 0 && n <= max;
  const ID = k => /^[1-9]\d{0,3}$/.test(k), DIA = k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && !isNaN(Date.parse(k));
  const valido = s => OBJ(s) && s.v === 1 && OBJ(s.feitas)
    && Object.entries(s.feitas).every(([k, x]) => ID(k) && OBJ(x) && INT(x.n) && x.n > 0 && INT(x.certas, 99) && INT(x.total, 99) && DIA(x.dia) && typeof x.t === 'string' && !isNaN(Date.parse(x.t)));
  return { MINUTOS, licoes, feita, minutos, alcance, pendentes, liberada, feitaEm, daVez, registrar, paraPlano, frases, conferir, paraPrompt, promptTreino, valido };
});
