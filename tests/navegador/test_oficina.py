import json
from test_avaliacoes import abrir_av, conferir, confirmar, retorno


def test_passeio(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('explorar-1')
    assert p.locator('#of-sala a.pin').first.get_attribute('href').startswith('#explorar-')
    p.click('.oficina details summary')
    p.fill('#of-cena', 'Minha porta azul')
    p.fill('#of-emoji', '🚪')
    p.click('#of-salvar')
    p.wait_for_selector('#of-msg:has-text("salva")')
    assert pg.estado()['aulas']['1']['minhaCena'] == 'Minha porta azul'
    assert pg.estado()['aulas']['1']['simbolos'] == ['🚪']


def test_reforco(pagina):
    pg = pagina()
    p = pg.abrir('reforco-1')
    for resposta in ['llamo', 'Hola, me llamo Ana.', 'Me llamo Paco.']:
        p.fill('#of-rodada input', resposta)
        p.click('#of-rodada form button')
        p.click('#of-seguir')
    assert 'Paco' in p.input_value('#of-prompt')
    assert pg.estado()['oficina']['revisoes']['1']['caixa'] == 1


def test_retomar(pagina):
    pg, p = abrir_av(pagina)
    doc = retorno(versao=2)
    doc['exercicios'][0].update(habilidade='Possessivo', tipoErro='Gramática', esperada='Mi casa.', explicacao='Use o possessivo.')
    conferir(p, json.dumps(doc))
    confirmar(p)
    pg.abrir('retomar')
    assert 'work' in p.input_value('#of-prompt')
    assert not pg.estado().get('oficina')
    p.select_option('#of-palavra', 'casa')
    p.click('#of-guardar')
    p.click('#of-confirmar')
    p.wait_for_selector('#of-trad:has-text("Guardada")')
    assert 'casa' in pg.estado()['vocab']['itens']
    p.check('[data-alvo="2"]')
    p.click('#of-incluir')
    p.wait_for_selector('#of-msg a')
    assert pg.estado()['oficina']['revisoes']['2']['caixa'] == 0


def test_copias(pagina):
    pg = pagina()
    p = pg.abrir('copias')
    p.select_option('#of-dias', '14')
    p.wait_for_selector('#of-msg:has-text("atualizado")')
    p.click('#of-versao')
    p.click('#of-ver0')
    p.wait_for_selector('#of-usar0')
    antes = pg.estado()
    assert antes['oficina']['intervalo'] == 14
    def arquivo(nome, dados):
        return dict(name=nome, mimeType='application/json', buffer=json.dumps(dados).encode())
    p.set_input_files('#of-arquivo', [arquivo('a.json', antes), arquivo('b.json', antes)])
    p.wait_for_selector('#of-usar1')
    p.set_input_files('#of-arquivo', arquivo('erro.json', {}))
    p.wait_for_selector('#of-comparar:has-text("formato")')
    assert pg.estado() == antes
    p.select_option('#of-dias', '30')
    p.wait_for_selector('#of-msg:has-text("atualizado")')
    p.click('#of-ver0')
    p.once('dialog', lambda d: d.accept())
    p.click('#of-usar0')
    p.wait_for_selector('#of-restaurar')
    assert pg.estado()['oficina']['intervalo'] == 14
    p.once('dialog', lambda d: d.accept())
    p.click('#of-restaurar')
    p.wait_for_function("document.querySelector('#of-dias')?.value === '30'")
    assert pg.estado()['oficina']['intervalo'] == 30


def test_novas_rotas(pagina):
    pg = pagina()
    for tipo in ['biblioteca', 'podcast', 'dele']:
        p = pg.abrir(tipo+'-a1-rotaaa')
        p.wait_for_selector('#pr-form')
    pg.abrir('historias-rotaaa')
    p.click('[data-vj="0"]')
    p.click('[data-vj="0"]')
    p.click('a[href="#vivir-rotaaa"]')
    p.wait_for_selector('#vj-texto')
    assert pg.estado()['viagem']['finais']['rotaaa'] == 1
