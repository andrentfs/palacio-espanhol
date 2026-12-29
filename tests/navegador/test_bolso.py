def test_inicio_personalizado(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('palacio')
    p.click('.bl-inicio summary')
    p.select_option('#bl-modo', '1')
    p.check('[data-atalho=acervo]')
    p.click('#bl-preferir')
    p.wait_for_selector('#bl-atalhos a[href="#acervo"]')
    p.reload()
    p.wait_for_selector('#bl-extra[open]')
    assert pg.estado()['bolso']['avancado']
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')


def test_guia(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('guia')
    p.click('[data-star="0"]')
    p.select_option('#bl-cat', 'Favoritos')
    assert p.locator('#bl-cartoes article').count() == 1
    assert pg.estado()['bolso']['favoritos'] == [0]


def test_caminhos(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('situacoes')
    p.click('[data-cena="1"]')
    for j in [0, 1]:
        p.click(f'[data-via="{j}"]')
        p.fill('#bl-resp', '¿A qué hora?')
        p.click('#bl-fim')
        assert '¿A qué hora?' in p.input_value('#bl-prompt')
    assert pg.estado()['bolso']['finais'] == [2, 3]


def test_caderno(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('caderno-1')
    p.select_option('#bl-modelo', '0')
    assert 'Hola' in p.input_value('#bl-texto')
    p.fill('#bl-tags', 'saudação')
    p.click('#bl-salvar')
    p.click('[data-acao="0"]')
    p.check('#bl-favs')
    p.fill('#bl-busca', 'saudacao')
    p.click('[data-acao="1"]')
    p.fill('.bl-ex input', 'llamo')
    p.click('.bl-ex button')
    assert 'Correto' in p.inner_text('.bl-ex')
    p.click('#bl-ia')
    assert 'Hola' in p.input_value('#bl-prompt')
    assert pg.estado()['bolso']['notas'][0]['fav']
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')


def test_laboratorio(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('ouvido-1')
    p.select_option('#bl-apoio', '2')
    assert not p.inner_text('#bl-linha')
    p.fill('#bl-resposta', 'Hola')
    p.click('#bl-lab form button')
    p.wait_for_selector('#bl-msg:has-text("salvo")')
    p.select_option('#bl-fonte', 'fila')
    p.select_option('#bl-apoio', '1')
    p.fill('#bl-resposta', 'Saludos')
    p.click('#bl-lab form button')
    p.wait_for_selector('#bl-msg:has-text("Correto")')
    assert pg.estado()['bolso']['repetir'] == []
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
