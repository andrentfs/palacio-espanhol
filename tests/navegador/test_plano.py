"""Planejamento opcional, com progresso isolado em cada teste."""
def configurar(pg):
    p = pg.abrir('plano')
    assert pg.estado() is None
    p.fill('[name=dia0]', '180')
    p.select_option('[name=velocidade]', '1.25')
    p.click('#pl-form button[type=submit]')
    p.wait_for_selector('#pl-editar')
    return p


def test_plano_simulacao_hoje_e_navegacao(pagina):
    pg = pagina()
    p = configurar(pg)
    antes = pg.estado()
    assert antes['plano']['config']['velocidade'] == 1.25
    assert 'El alfabeto español' in p.inner_text('.pl-hoje')
    assert p.locator('.pl-pausa').count() == 2
    p.click('[data-pl-dia="1"]')
    assert p.locator('#pl-hoje').count() == 0
    p.click('[data-pl-dia="0"]')
    p.click('.pl summary')
    assert pg.estado() == antes
    p.fill('#pl-hoje input', '20')
    p.click('#pl-hoje button')
    p.wait_for_selector('.pl-hoje:has-text("20 min disponíveis")')
    assert pg.estado()['plano']['hoje']['meta'] == 20
    assert not p.locator('.pl-pausa').count()
    p.click('.pl-hoje a')
    p.wait_for_selector('.vctl')
    p.click('[data-act=viu]')
    p.click('[data-nav=plano]')
    p.wait_for_selector('.pl-hoje:has-text("Praticar")')
    p.click('.pl-hoje a')
    p.wait_for_selector('[data-act=step][data-n="2"].on')
    assert pg.estado()['fsrs'] == antes['fsrs']


def test_plano_inicio_opcional_e_desativacao(pagina):
    pg = pagina()
    p = configurar(pg)
    pg.abrir()
    assert p.get_attribute('[data-nav=plano]', 'aria-current') == 'page'
    p.click('#pl-editar')
    for i in range(7):
        p.fill(f'[name=dia{i}]','0')
    p.click('#pl-form button[type=submit]')
    assert 'pelo menos' in p.inner_text('#pl-previa')
    p.once('dialog', lambda d: d.accept())
    p.click('#pl-desativar')
    p.wait_for_selector('#pl-form:not(:has(#pl-desativar))')
    assert 'plano' not in pg.estado()
    pg.abrir()
    assert p.get_attribute('[data-nav=palacio]', 'aria-current') == 'page'


def test_plano_celular(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('plano')
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    configurar(pg)
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.click('[data-pl-dia="6"]')
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')



def test_plano_metrica_de_tempo_e_inatividade(pagina):
    pg = pagina(relogio='2026-12-14T14:00:00Z')
    p = configurar(pg)
    p.click('.pl-hoje a')
    p.click('[data-act=viu]')
    p.click('[data-act=step][data-n="2"]')
    p.wait_for_selector('[data-act=step][data-n="2"].on')
    pg.ctx.clock.run_for(62000)
    salvo = pg.estado()['plano']
    assert 60 <= salvo['hoje']['ativo'] < 70
    assert salvo['tempos']['1'][1] >= 60
    pg.ctx.clock.fast_forward(3600000)
    p.click('[data-nav=plano]')
    assert '1 min de estudo' in p.inner_text('.pl-hoje')
    assert "2h 59 min disponíveis" in p.inner_text('.pl-hoje')


def test_avaliacao_externa_sugere_reforco_sem_mudar_fsrs(pagina):
    from test_avaliacoes import importar_ok, texto
    pg = pagina()
    p = configurar(pg)
    antes = pg.estado()
    p.click('[data-nav=avaliacoes]')
    importar_ok(p, texto(resumo='TEXTO_EXTERNO'))
    p.click('[data-nav=plano]')
    p.wait_for_selector('[data-pl-final=reforco]')
    assert 'Reforçar a aula' in p.inner_text('.pl-hoje')
    assert 'sugestão da IA externa' in p.inner_text('.pl')
    assert 'TEXTO_EXTERNO' not in p.inner_text('.pl')
    p.click('[data-pl-final=reforco]')
    p.wait_for_selector('.pl-hoje:has-text("10 min de estudo")')
    assert pg.estado()['fsrs'] == antes['fsrs']
    assert pg.estado()['eventos'] == antes['eventos']


# Player local com os eventos assíncronos da interface do YouTube.
PLAYER = """
window.YT = {Player: class {
    constructor(id, op) {
        window.videoTeste = this;
        this.taxa = 1;
        this.eventos = op.events;
        setTimeout(() => this.eventos.onReady({target:this}), 10);
    }
    getPlayerState() {return 2;}
    getAvailablePlaybackRates() {return [1,1.25,1.5,2];}
    getPlaybackRate() {return this.taxa;}
    setPlaybackRate(taxa) {
        if (this.recusar) return;
        this.taxa = taxa;
        setTimeout(() => this.eventos.onPlaybackRateChange({target:this,data:taxa}), 10);
    }
}};
"""


def test_velocidade_do_plano_aviso_cancelar_trocar_e_voltar(pagina):
    pg = pagina(init=PLAYER, mobile=True)
    p = configurar(pg)
    p.click('.pl-hoje a')
    p.wait_for_function('window.videoTeste?.taxa === 1.25')
    assert p.input_value('#vtaxa') == '1.25'
    assert '1,25×' in p.inner_text('#vtaxa-info')
    avisos = []

    def cancelar(d):
        avisos.append(d.message)
        d.dismiss()

    p.once('dialog', cancelar)
    p.select_option('#vtaxa','1.5')
    assert '1,25×' in avisos[0] and 'cronograma' in avisos[0]
    assert p.input_value('#vtaxa') == '1.25'
    assert p.evaluate('videoTeste.taxa') == 1.25
    p.once('dialog', lambda d: d.accept())
    p.select_option('#vtaxa','1.5')
    p.wait_for_selector('#vtaxa-voltar')
    assert p.evaluate('videoTeste.taxa') == 1.5
    assert pg.estado()['plano']['config']['velocidade'] == 1.25
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.click('#vtaxa-voltar')
    p.wait_for_selector('#vtaxa-voltar',state='hidden')
    assert p.input_value('#vtaxa') == '1.25'
    assert p.evaluate('videoTeste.taxa') == 1.25


def test_velocidade_sem_plano_e_recusa_do_player(pagina):
    pg = pagina(init=PLAYER)
    p = pg.abrir('aula-1')
    p.wait_for_selector('#vtaxa:enabled')
    assert p.input_value('#vtaxa') == '1'
    assert p.locator('#vtaxa option[value="1.75"]').is_disabled()
    p.select_option('#vtaxa','2')
    assert p.evaluate('videoTeste.taxa') == 2
    p.evaluate('videoTeste.recusar = true')
    p.select_option('#vtaxa','1.5')
    p.wait_for_selector('#vtaxa-info:has-text("indisponível")')
    assert p.input_value('#vtaxa') == '2'


def test_horarios_do_palacio_seguem_edicao_e_folga(pagina):
    pg = pagina(relogio='2026-12-14T12:00:00Z', fuso='America/Sao_Paulo')
    p = configurar(pg)
    p.click('#pl-editar')
    p.fill('[name=inicio]', '16:35')
    p.click('#pl-form button[type=submit]')
    p.wait_for_selector('.pl-agenda')
    agenda = p.locator('.pl-agenda time').all_text_contents()
    assert agenda[0] == '16:35'
    p.click('[data-nav=palacio]')
    p.wait_for_selector('.checkins')
    assert p.locator('.checkins b').all_text_contents() == agenda[:5]
    p.click('.checkins a')
    p.fill('#pl-hoje input','0')
    p.click('#pl-hoje button')
    p.wait_for_selector('.pl-hoje:has-text("Dia de descanso")')
    p.click('[data-nav=palacio]')
    assert 'Dia de descanso' in p.inner_text('.checkins')
    assert not p.locator('.checkins b').count()


PLAYER_TOCANDO = PLAYER.replace('getPlayerState() {return 2;}', """getPlayerState() {return this.st || 2;}
    getCurrentTime() {return this.t || 0;}
    getDuration() {return 300;}
    playVideo() {this.st = 1;}
    pauseVideo() {this.st = 2;}
    seekTo(t) {this.t = t;}
    mute() {} unMute() {} unloadModule() {}""")


def test_nao_entendi_traduz_so_a_frase(pagina):
    """A legenda em espanhol não desliga; a tradução pausa o vídeo, vale para uma frase e some depois."""
    pg = pagina(init=PLAYER_TOCANDO)
    p = pg.abrir('aula-31')
    p.wait_for_function('window.videoTeste')
    frase = p.evaluate("""async () => {
      const c = (await (await fetch('data/curso.json')).json()).aulas.find(a => a.id === 31);
      const l = await (await fetch(`data/legendas/${c.video.id}.json`)).json();
      const f = l[5]; videoTeste.t = f[1] + 0.2; videoTeste.st = 1; return f;
    }""")
    p.wait_for_function("t => document.querySelector('#vcap').textContent === t", arg=frase[3])
    assert not p.locator('[data-act=cc]').count()
    assert p.locator('#vpt').is_hidden()
    p.click('[data-act=pt]')
    assert p.inner_text('#vpt-t') == frase[4]
    assert p.evaluate('videoTeste.st') == 2
    for largura in (1280, 390):
        p.set_viewport_size({'width': largura, 'height': 900})
        p.wait_for_function("""() => {
          const centro = s => {const r=document.querySelector(s).getBoundingClientRect();return r.x+r.width/2};
          return Math.abs(centro('.video')-centro('#vpt-t'))<1 &&
            document.documentElement.scrollWidth <= innerWidth &&
            getComputedStyle(document.querySelector('#vpt-t')).textAlign==='center';
        }""")
        p.screenshot(path=f'/tmp/nao-entendi-{largura}.png')
    p.click('#lin-rep')                                # ouvir a frase de novo
    assert p.evaluate('videoTeste.st') == 1 and p.evaluate('videoTeste.t') <= frase[1]
    p.click('#lin-rep')
    p.evaluate('t => { videoTeste.t = t; }', frase[2] + 3)
    p.wait_for_selector('#vpt', state='hidden')


def test_perguntas_durante_o_video(pagina):
    """Toda aula com legenda pausa e pergunta; a legenda parada não mostra a fala que responde."""
    pg = pagina(init=PLAYER_TOCANDO)
    p = pg.abrir('aula-1')
    aulas = p.evaluate("async () => (await (await fetch('data/curso.json')).json()).aulas")
    assert [a['num'] for a in aulas if not a.get('paradas')] == [a['num'] for a in aulas if not a['video'].get('legenda')]
    for num in (11, 48, 92, 121, 148):
        a = next(x for x in aulas if x['num'] == num)
        p = pg.abrir(f'aula-{a["id"]}')
        p.wait_for_function('window.videoTeste')
        leg = p.evaluate("id => fetch(`data/legendas/${id}.json`).then(r => r.json())", a['video']['id'])
        for largura, q in zip((1280, 390, 390), a['paradas']):
            p.set_viewport_size({'width': largura, 'height': 900})
            p.evaluate('t => { videoTeste.t = t; videoTeste.st = 1; }', q['t'] + 0.05)
            p.wait_for_function('() => videoTeste.st === 2 && !document.querySelector("#parada").hidden')
            assert p.inner_text('#parada h3') == q['frase']
            assert p.locator('#parada [data-act=pz-opt]').count() == 3
            p.wait_for_timeout(300)
            resposta = next(x for x in leg if x[1] >= q['t'] - 0.02)
            assert p.inner_text('#vcap') != resposta[3]
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if num == 48: p.screenshot(path=f'/tmp/pausa-{num}-{largura}.png')
            p.click(f'#parada [data-act=pz-opt] >> text="{q["resposta"]}"')
            p.click('[data-act=pz-go]')
            p.evaluate('t => { videoTeste.t = t; videoTeste.st = 1; }', q['fim'] + 0.05)
            p.wait_for_selector('#parada .fb.ok')
            assert q['explica'] in p.inner_text('#parada')
            if num == 48: p.screenshot(path=f'/tmp/resposta-{num}-{largura}.png')


def test_traducao_na_tela_ligada_no_comeco_e_opcional_depois(pagina):
    """Até a aula 20 vem ligada e a escolha fica guardada; depois começa desligada em cada aula, com um recado no primeiro play."""
    pg = pagina(init=PLAYER_TOCANDO)
    p = pg.abrir('aula-1')
    aulas = p.evaluate("async () => (await (await fetch('data/curso.json')).json()).aulas")
    def tocar(num):
        a = next(x for x in aulas if x['num'] == num)
        pg.abrir(f'aula-{a["id"]}')
        p.reload(); p.wait_for_function('window.videoTeste')
        f = p.evaluate("id => fetch(`data/legendas/${id}.json`).then(r => r.json())", a['video']['id'])[5]
        p.evaluate('t => { videoTeste.t = t; videoTeste.st = 1; }', f[1] + 0.2)
        p.wait_for_function("t => document.querySelector('#vcap').textContent === t", arg=f[3])
        return f
    f = tocar(20)
    assert p.is_checked('#vtrad') and p.inner_text('#vpt-t') == f[4]
    assert p.evaluate('videoTeste.st') == 1            # não pausa
    p.click('[data-act=pt]')                           # o Não entendi continua: pausa e mostra a tradução
    assert p.evaluate('videoTeste.st') == 2 and p.inner_text('#vpt-t') == f[4]
    p.click('[data-act=pt]')
    assert p.inner_text('#vpt-t') == f[4]
    p.uncheck('#vtrad')
    assert p.locator('#vpt').is_hidden()
    tocar(19)
    assert not p.is_checked('#vtrad') and p.locator('#vpt').is_hidden()
    p.check('#vtrad')
    f = tocar(21)
    assert not p.is_checked('#vtrad') and p.locator('#vpt').is_hidden()
    assert not p.locator('#semtrad').count()
    p.evaluate('videoTeste.eventos.onStateChange({data: 1})')   # primeiro play: vem o recado, no lugar do vídeo
    assert 'sem a tradução' in p.inner_text('#semtrad') and p.evaluate('videoTeste.st') == 2
    p.wait_for_timeout(900)
    assert p.locator('#semtrad').count() and not p.locator('.video').is_visible()
    p.click('[data-act=semtrad-com]')                  # pode preferir com a tradução, só nesta aula
    assert not p.locator('#semtrad').count() and p.evaluate('videoTeste.st') == 1
    assert p.is_checked('#vtrad') and p.locator('#vpt').is_visible()
    p.evaluate("location.hash = 'aula-22'")
    p.wait_for_function("document.querySelector('.crumbs').textContent.includes('Aula 22 de')")
    assert not p.is_checked('#vtrad') and p.locator('#vpt').is_hidden()
    p.evaluate('videoTeste.st = 1; videoTeste.eventos.onStateChange({data: 1})')      # o recado é uma vez só
    assert not p.locator('#semtrad').count() and p.evaluate('videoTeste.st') == 1


def test_topo_em_uma_linha_e_titulo_sem_empurrar_os_botoes(pagina):
    pg = pagina()
    p = pg.abrir('aula-1')
    aulas = p.evaluate("async () => (await (await fetch('data/curso.json')).json()).aulas")
    maior = max(aulas, key=lambda a: len(a['titulo']))
    pg.abrir(f'aula-{maior["id"]}')
    for largura in (1440, 1280, 1100, 900):
        p.set_viewport_size({'width': largura, 'height': 800})
        m = p.evaluate("""() => {
          const r = s => document.querySelector(s).getBoundingClientRect(), h = document.querySelector('.lhead h1');
          return {topo: r('.top').height, livre: r('.top-end').left - r('.nav').right, linhas: h.offsetHeight / parseFloat(getComputedStyle(h).lineHeight),
            sobra: h.scrollWidth - h.clientWidth, botoes: r('.lnav .row').bottom - r('.lhead h1').top, larg: document.documentElement.scrollWidth - innerWidth};
        }""")
        assert m['topo'] < 70 and m['livre'] >= 0, (largura, m)
        assert m['linhas'] < 1.5 and m['sobra'] <= 0 and m['botoes'] <= 0 and m['larg'] <= 0, (largura, m)
        # a fonte do site não carrega nos testes; a reserva pode ser mais larga: até 2 linhas, nunca além da largura
        assert m['linhas'] < 2.5 and m['sobra'] <= 0 and m['botoes'] <= 0 and m['larg'] <= 0, (largura, m)


def test_esconder_o_painel_aumenta_o_video_sem_reiniciar(pagina):
    """Esconder a coluna da direita: vídeo e textos crescem, o player é o mesmo, a dúvida digitada fica e a escolha vale nas outras aulas."""
    pg = pagina(init=PLAYER)
    p = pg.abrir('aula-3')
    p.set_viewport_size({'width': 1440, 'height': 900})
    p.wait_for_function('window.videoTeste')
    p.evaluate('window.mesmoPlayer = videoTeste')
    if not p.locator('#vpt').is_visible():
        p.click('[data-act=pt]')
    medir = """() => { const r = s => document.querySelector(s).getBoundingClientRect(), f = s => parseFloat(getComputedStyle(document.querySelector(s)).fontSize);
      return {video: r('.video').width, traducao: f('#vpt-t'), exemplo: f('.extext'), cabe: r('#vpt').bottom - r('.video').top, sobra: document.documentElement.scrollWidth - innerWidth}; }"""
    antes = p.evaluate(medir)
    p.fill('#ask', 'minha dúvida')
    p.click('.scene [data-act=painel]')
    assert p.locator('#painel').is_hidden() and p.locator('#ask').is_hidden()
    depois = p.evaluate(medir)
    assert depois['video'] > antes['video'] * 1.5 and depois['traducao'] > antes['traducao'] * 1.4 and depois['exemplo'] > antes['exemplo']
    assert depois['cabe'] <= 900 - 76 and depois['sobra'] <= 0, depois
    assert p.evaluate('videoTeste === mesmoPlayer')
    assert p.evaluate("document.activeElement.closest('.vctl') && document.activeElement.dataset.act") == 'painel'
    # vale nas outras aulas e depois de recarregar
    pg.abrir('aula-4')
    p.reload()
    p.wait_for_selector('.vctl [data-act=painel]')
    assert p.locator('#painel').is_hidden()
    pg.abrir('aula-3')
    p.click('.vctl [data-act=painel]')
    assert p.locator('#painel').is_visible() and p.locator('.vctl [data-act=painel]').is_hidden()


def test_painel_escondido_nas_outras_etapas_e_no_celular(pagina):
    estado = {'aulas': {'3': {'viu': True, 'status': 'pendente', 'voz': {}}}, 'videos': {}, 'erros': {}}
    pg = pagina(estado=estado)
    p = pg.abrir('aula-3')
    p.set_viewport_size({'width': 1280, 'height': 800})
    p.wait_for_selector('#ans, .opts, .build')            # etapa Praticar
    p.click('.scene [data-act=painel]')
    assert p.locator('#painel').is_hidden() and p.locator('.mostrar-linha [data-act=painel]').is_visible()
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.set_viewport_size({'width': 390, 'height': 800})    # uma coluna só: nada para esconder
    assert p.locator('#painel').is_visible() and not p.locator('[data-act=painel]:visible').count()
    p.set_viewport_size({'width': 1280, 'height': 800})
    p.click('.mostrar-linha [data-act=painel]')
    assert p.locator('#painel').is_visible() and p.locator('.mostrar-linha').is_hidden()
