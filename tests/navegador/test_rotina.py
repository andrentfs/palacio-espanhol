import json


def test_busca_foco(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('mais')
    assert p.locator('.rt-areas h2').count() == 5
    p.click('#rt-buscar')
    p.click('#rt-foco')
    assert p.locator('.abas').is_hidden()
    p.click('#rt-buscar')
    p.fill('#rt-dialog input', 'qué guay')
    p.click('#rt-dialog a[href="#cotidiano-0"]')
    p.wait_for_selector('#rt-exp')
    p.keyboard.press('Escape')
    assert p.locator('.abas').is_visible()
    p.click('[data-op="0"]')
    p.click('#rt-ia')
    assert 'guay' in p.input_value('#rt-previa textarea')
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')


def test_blocos(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('blocos-1')
    p.fill('#rt-tarefa form input', 'Quiero comprar pan')
    p.click('#rt-tarefa form button')
    p.wait_for_selector('#rt-tarefa:has-text("Correto")')
    assert pg.estado()['rotina']['cartoes']['1']['caixa'] == 1
    p.select_option('#rt-nivel', 'C1')
    assert p.locator('#rt-item option').count() == 100
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')


def test_semanal(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('semanal')
    p.click('.rt details summary')
    plano = dict(schema='palacio/semana-1', inicio='2027-01-01',
                 dias=[dict(atividade='blocos', minutos=15, meta='Treinar em casa')]*7)
    p.fill('#rt-json', json.dumps(plano))
    p.click('#rt-ler')
    assert p.locator('#rt-conferir article').count() == 7
    assert not (pg.estado() or {}).get('rotina')
    p.click('#rt-confirmar')
    p.check('[data-dia-ia="0"]')
    assert pg.estado()['rotina']['plano']['dias'][0]['feito']
    p.click('.rt details summary')
    p.fill('#rt-json', '{}')
    p.click('#rt-ler')
    assert 'inválido' in p.inner_text('#rt-conferir')
    assert pg.estado()['rotina']['plano']['dias'][0]['feito']


def test_sons(pagina):
    pg = pagina()
    p = pg.abrir('pronuncia-ritmo')
    p.click('#fu-bem')
    p.wait_for_selector('#fu-aviso:has-text("registrada")')
    assert pg.estado()['rotina']['sons'][0]['id'] == 'ritmo'
    pg.abrir('pronuncia-rr')
    assert p.inner_text('#fu-a') == 'pero'
    assert p.inner_text('#fu-b') == 'perro'
