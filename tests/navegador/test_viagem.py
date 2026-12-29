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
    assert '1 / 5' in p.inner_text('.vj')
