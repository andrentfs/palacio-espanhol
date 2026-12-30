def test_objetivo_e_memoria(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('central')
    p.select_option('#ct-meta', '3')
    p.click('#ct-iniciar')
    p.wait_for_selector('#ct-ok')
    assert 'entrevista' in p.inner_text('.ct')
    pg.abrir('memoria')
    p.check('#fu-longa')
    p.fill('#fu-exp', 'dar en el clavo')
    p.select_option('#fu-min', '20')
    p.click('#fu-gerar')
    texto = p.input_value('#fu-texto')
    for trecho in ['Trabalhar no exterior', 'dar en el clavo', 'ultimos30', 'palacio/avaliacao-ia']:
        assert trecho in texto


def test_dicionario(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('dicionario')
    p.wait_for_selector('[data-termo]')
    p.fill('#mt-busca', 'tener')
    p.click('[data-termo="tener"]')
    assert 'tengo' in p.inner_text('#mt-verbete')
    p.fill('#mt-busca', 'oficina')
    p.click('[data-termo="oficina"]')
    p.click('#mt-guardar')
    assert 'oficina' in pg.estado()['vocab']['itens']
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')


def test_mental(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('mental')
    p.select_option('#mt-dia', '1')
    p.click('#mt-objetos summary')
    p.fill('[data-obj="1"]', 'llave')
    p.click('#mt-salvar')
    p.wait_for_selector('#mt-aviso:has-text("salvas")')
    assert 'llave' in p.input_value('#mt-prompt')
    p.click('#mt-teste')
    for i, el in enumerate(p.locator('#mt-jogo select').all()):
        el.select_option(str(i))
    p.click('#mt-jogo button')
    p.wait_for_selector('#mt-aviso:has-text("correta")')
    assert list(pg.estado()['metas']['dias'].values())[0]['reviu']


def test_semana(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('semana')
    p.fill('#mt-diaria', 'Eu quero falar em espanhol')
    p.click('#mt-frase button')
    assert '→' in p.inner_text('#mt-frase')
    p.fill('#mt-diaria', 'Hoy quiero hablar en español.')
    p.click('#mt-frase button')
    p.wait_for_selector('#mt-frase:has-text("Dia registrado")')
    assert p.locator('#mt-cal .mt-ativo').count() == 1
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
