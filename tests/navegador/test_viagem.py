def test_imersao_persiste_e_volta_ao_portugues(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('mais')
    p.click('a[href="#imersao"]')
    p.click('[data-vj="2"]')
    p.wait_for_selector('[data-vj="2"][aria-pressed=true]')
    pg.abrir('palacio')
    assert p.text_content('.nav [data-nav=falar]') == 'Hablar'
    assert 'Entra' in p.inner_text('h1')
    p.click('a[href="#imersao"]')
    p.click('[data-vj="0"]')
    p.wait_for_selector('[data-vj="0"][aria-pressed=true]')
    assert p.text_content('.nav [data-nav=falar]') == 'Falar'


def test_dois_caminhos_e_missao_sem_microfone(pagina):
    pg = pagina(mobile=True, init='window.SpeechRecognition = window.webkitSpeechRecognition = undefined')
    p = pg.abrir('historias-chave')
    p.set_viewport_size({'width': 320, 'height': 680})
    for i in [0, 1]:
        p.click(f'[data-vj="{i}"]')
        p.wait_for_selector('.vj h2:has-text("¿")')
        p.click(f'[data-vj="{1-i}"]')
        assert 'Vuelve' in p.inner_text('.vj [role=status]')
        p.click(f'[data-vj="{i}"]')
        p.wait_for_selector('[data-vj=repetir]')
        if not i:
            p.click('[data-vj=repetir]')
    assert pg.estado()['viagem']['finais']['chave'] == 3
    p.click('a[href="#vivir-chave"]')
    p.fill('#vj-texto','Hola')
    p.click('.vj form .honey')
    assert 'llave' in p.inner_text('.vj [role=status]')
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.fill('#vj-texto','Hola, ya tengo la llave.')
    p.click('.vj form .honey')
    p.wait_for_selector('[data-vj=repetir]')
    assert pg.estado()['viagem']['cartoes']['chave']['caixa'] == 1
    pg.abrir('vivir')
    assert '1 / 100' in p.inner_text('.vj')


def test_ditado_e_progresso_atualizado_durante_a_escrita(pagina):
    pg = pagina(init="""window.SpeechRecognition = class {
      start() {
        this.onresult({results:[[{transcript:'Hola, ya tengo la llave.'}]]});
        this.onend();
      }
      abort() {}
    }""")
    p = pg.abrir('vivir-chave')
    p.click('[data-vj=mic]')
    assert p.input_value('#vj-texto') == 'Hola, ya tengo la llave.'
    outra = pg.nova_aba()
    pg.abrir('imersao', aba=outra)
    p.focus('#vj-texto')
    outra.click('[data-vj="1"]')
    outra.wait_for_selector('[data-vj="1"][aria-pressed=true]')
    p.wait_for_function("document.querySelector('#toast').textContent.includes('outra aba')")
    p.click('.vj form .honey')
    p.wait_for_selector('[data-vj=repetir]')
    v = pg.estado()['viagem']
    assert v['modo'] == 1
    assert v['cartoes']['chave']['caixa'] == 1


def test_revisao_da_viagem(pagina):
    cartao = dict(caixa=1, n=1, erros=0, vence='2020-01-01T12:00:00.000Z')
    viagem = dict(v=1, modo=0, finais={}, cartoes={'chave': cartao})
    pg = pagina(estado=dict(v=2, aulas={}, viagem=viagem))
    p = pg.abrir('revisao')
    p.click('a[href="#vivir-revisao"]')
    p.click('[data-vj=mostrar]')
    p.click('[data-vj=ok]')
    p.wait_for_selector('h1:has-text("Revisão em dia")')
    assert pg.estado()['viagem']['cartoes']['chave']['caixa'] == 2


def test_carimbo_no_mapa_e_passaporte(pagina):
    cartao = dict(caixa=1, n=1, erros=0, vence='2035-01-01T12:00:00.000Z')
    ids = 'chave nome metro conta hora pao cartao origem agua'.split()
    viagem = dict(v=1, modo=0, finais={}, cartoes={k: cartao for k in ids})
    pg = pagina(estado=dict(v=2, aulas={}, viagem=viagem), mobile=True)
    p = pg.abrir('vivir')
    p.click('.vj-mapa svg a[href="#vivir-cidade-chave"] circle')
    p.click('a[href="#vivir-cafe"]')
    p.fill('#vj-texto', 'Un café con leche, por favor.')
    p.click('.vj form .honey')
    p.wait_for_selector('[data-vj=repetir]')
    pg.abrir('vivir')
    assert 'Madrid' in p.inner_text('.vj-selos .carimbo')
    assert '10 / 100' in p.inner_text('.vj-mapa')


def test_professor_redireciona_apos_acerto(pagina):
    pg = pagina(estado=dict(v=2, aulas={}, erros={'a003-x2': 1}))
    p = pg.abrir('professor')
    p.click('a[href="#treino-professor"]')
    p.click('[data-act=tr-opt][data-v="Raspado, igual ao j"]')
    p.wait_for_selector('#tr-fb.ok')
    p.click('#nextbtn')
    p.click('#treino a[href="#professor"]')
    p.wait_for_selector('#est')
    assert not p.locator('a[href="#treino-professor"]').count()
