def test_busca_listas(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('acervo')
    p.fill('#ct-q', 'mochila')
    p.select_option('#ct-nivel', 'A1')
    p.select_option('#ct-tipo', 'Leitura')
    p.click('[data-fav="biblioteca-a1-rotaaa"]')
    p.click('.ct details summary')
    p.fill('#ct-nome', 'Viagem')
    p.click('#ct-criar')
    p.select_option('[data-list="biblioteca-a1-rotaaa"]', '0')
    p.select_option('#ct-modo', 'l0')
    p.click('[data-id="biblioteca-a1-rotaaa"]')
    p.wait_for_selector('#pr-form')
    c = pg.estado()['central']
    assert c['recentes'] == c['favoritos'] == c['listas'][0]['itens'] == ['biblioteca-a1-rotaaa']


def test_roteiro(pagina):
    pg = pagina()
    p = pg.abrir('central')
    p.click('#ct-iniciar')
    p.click('#ct-ok')
    p.wait_for_selector('#ct-ir[href="#precisao"]')
    p.reload()
    p.click('#ct-ir')
    p.wait_for_selector('#ct-treino')
    p.click('.ct-voltar a')
    p.wait_for_selector('#ct-ok')
    assert pg.estado()['central']['plano']['i'] == 1


def test_treino(pagina):
    pg = pagina(estado=dict(v=2, aulas={}, erros={'a001-x1': 2}))
    p = pg.abrir('precisao')
    p.fill('#ct-treino input', 'obrigado')
    p.click('#ct-treino button')
    p.wait_for_selector('#ct-treino:has-text("gracias")')
    p.click('#ct-proximo')
    p.fill('#ct-treino input', 'h')
    p.click('#ct-treino button')
    p.wait_for_selector('#ct-proximo')
    assert [t['ok'] for t in pg.estado()['central']['treinos']] == [False, True]


def test_modos(pagina):
    pg = pagina()
    p = pg.abrir('memoria')
    for i, trecho in enumerate(['cotidiano', 'deslize', 'imprevisto', 'vaga', 'recorrentes', 'exclusivamente']):
        p.select_option('#fu-modo', str(i))
        p.click('#fu-gerar')
        texto = p.input_value('#fu-texto')
        assert trecho in texto and 'palacio/avaliacao-ia' in texto


def test_desafio_relatorio(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('desafio')
    for el, valor in zip(p.locator('#ct-prova input').all(), ['estamos', 'gustan', 'fue', 'tenga']):
        el.fill(valor)
    p.click('#ct-prova button')
    p.wait_for_selector('#ct-msg:has-text("Subjuntivo")')
    assert pg.estado()['central']['provas'][0]['pontos'] >= 3
    p.reload()
    p.click('a:has-text("Abrir relatório")')
    assert 'desafios' in p.input_value('#ct-resumo')
