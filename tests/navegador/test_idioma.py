def test_conjugar(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('gramatica')
    p.select_option('#id-tempo', '6')
    assert 'tenga' in p.inner_text('#id-formas')
    p.fill('#id-pratica input', 'soy')
    p.click('#id-pratica form button')
    p.wait_for_selector('#id-mapa:has-text("1/1")')
    assert pg.estado()['idioma']['regras']['0'] == [True]
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')


def test_redacao(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('redacao')
    p.fill('#id-texto', 'Me gusta los gatos')
    p.fill('#id-corr', 'Me gustan los gatos')
    p.click('#id-comparar')
    assert p.inner_text('#id-diff ins') == 'gustan'
    p.click('#id-importar')
    p.click('#id-treinos summary')
    p.fill('#id-treinos textarea', 'Me gustan los gatos')
    p.click('#id-treinos button')
    p.wait_for_selector('#id-treinos:has-text("Revisado")')
    assert len(pg.estado()['idioma']['versoes']) == 2


def test_escala(pagina):
    pg = pagina()
    p = pg.abrir('intensivo')
    p.select_option('#id-nivel', '4')
    p.wait_for_selector('h1:has-text("Inmersión")')
    assert not p.locator('#id-glosa').count()
    assert pg.estado()['idioma']['nivel'] == 4


def test_simulado(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('exame')
    p.select_option('#id-faixa', '3')
    p.click('#id-inicio-prova')
    for i in range(4):
        p.locator(f'[name=q{i}]').first.check()
    p.locator('#id-prova textarea').first.fill('Mi texto privado')
    p.click('#id-prova button.honey')
    p.wait_for_selector('#id-novo')
    assert 'Mi texto privado' in p.input_value('#id-previa textarea')
    assert 'Mi texto privado' not in str(pg.estado())
    assert pg.estado()['idioma']['provas'][0]['nivel'] == 'B2'
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')


def test_personagem_ditado(pagina):
    pg = pagina(init="""window.SpeechRecognition=class {
      start(){this.onresult({results:[[{transcript:'No puedo'}]]});this.onend()}
      abort(){}
    }""")
    p = pg.abrir('personagens-lucia')
    p.click('#fu-ditar')
    assert p.input_value('#fu-resposta') == 'No puedo'
    p.click('#fu-vez button')
    assert 'alternativa' in p.inner_text('#fu-chat')
