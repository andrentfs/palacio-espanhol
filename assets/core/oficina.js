(function(root,criar){
  const api=criar();
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.Palacio.oficina=api;
})(globalThis,function(){
  const vazio=()=>({v:1,intervalo:7,revisoes:{}});
  const objeto=x=>!!x && typeof x==='object' && !Array.isArray(x);
  const valido=o=>objeto(o) && o.v===1 && [0,1,7,14,30].includes(o.intervalo) && objeto(o.revisoes) &&
    Object.entries(o.revisoes).every(([id,r])=>/^[1-9]\d{0,3}$/.test(id) && objeto(r) &&
      Number.isInteger(r.caixa) && r.caixa>=0 && r.caixa<=5 && typeof r.vence==='string' && Number.isFinite(Date.parse(r.vence)));
  function agendar(o,id,ok,agora){
    const anterior=o.revisoes[id];
    if(ok && anterior && Date.parse(anterior.vence)>agora.getTime()) return anterior;
    const caixa=ok?Math.min(5,(anterior?.caixa||0)+1):0;
    const d=new Date(agora);
    d.setDate(d.getDate()+[0,1,3,7,14,30][caixa]);
    return o.revisoes[id]={caixa,vence:d.toISOString()};
  }
  function resumo(e){
    return {'Aulas concluídas':Object.values(e.aulas).filter(a=>a?.status==='concluido').length,
      'Eventos':e.eventos.length,'Palavras':Object.keys(e.vocab?.itens||{}).length,
      'Diário':Object.keys(e.fluencia?.diario||{}).length,'Avaliações':Object.keys(e.avaliacoes?.sessoes||{}).length,
      'Missões':Object.keys(e.viagem?.cartoes||{}).length,'Práticas':e.pratica?.resultados.length||0,
      'Anotações':e.bolso?.notas.length||0,'Caminhos':e.bolso?.finais.length||0,'Para ouvir':e.bolso?.repetir.length||0,'Frases de viagem':e.bolso?.favoritos.length||0,
      'Versões de redação':e.idioma?.versoes.length||0,'Simulados cronometrados':e.idioma?.provas.length||0,
      'Blocos':Object.keys(e.rotina?.cartoes||{}).length,'Práticas de sons':e.rotina?.sons.length||0,'Etapas semanais':e.rotina?.plano?.dias.filter(x=>x.feito).length||0,
      'Associações':Object.keys(e.metas?.associacoes||{}).length,'Dias de desafios':Object.keys(e.metas?.dias||{}).length,
      'Favoritos':e.central?.favoritos.length||0,'Listas':e.central?.listas.length||0,'Treinos':e.central?.treinos.length||0,'Desafios':e.central?.provas.length||0,
      'Reforços':Object.keys(e.oficina?.revisoes||{}).length};
  }
  return {vazio,valido,agendar,resumo};
});
