def test_diario_e_memoria_separados(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('diario')
    p.fill('#fu-entrada', 'Diario privado <b>hola</b>')
    p.click('#fu-corrigir')
    assert 'Diario privado' in p.input_value('#fu-texto')
    p.click('#fu-salvar')
    p.wait_for_selector('#fu-aviso:has-text("Entrada salva")')
    pg.abrir('memoria')
    p.fill('#fu-notas', 'Retomar el subjuntivo')
    p.click('#fu-salvar')
    p.wait_for_selector('#fu-aviso:has-text("Notas salvas")')
    p.click('#fu-gerar')
    t = p.input_value('#fu-texto')
    assert 'Retomar el subjuntivo' in t and 'Diario privado' not in t
    assert 'palacio/avaliacao-ia' in t
    pg.abrir('diario')
    assert p.input_value('#fu-entrada') == 'Diario privado <b>hola</b>'
    p.once('dialog', lambda d: d.accept())
    p.click('#fu-apagar')
    p.wait_for_function("document.querySelector('#fu-entrada').value === ''")
    assert not pg.estado()['fluencia']['diario']


def test_personagens_e_painel(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('personagens')
    p.click('a[href="#personagens-lucia"]')
    for frase in ['Soy Pedro', 'Me gusta leer', 'En el centro a las diez']:
        p.fill('#fu-resposta', frase)
        p.click('#fu-vez button')
    p.wait_for_selector('#fu-aviso:has-text("Salvo")')
    assert 'Soy Pedro' not in str(pg.estado())
    p.click('#fu-continuar')
    assert 'Soy Pedro' in p.input_value('#fu-texto')
    pg.abrir('fluencia')
    p.set_viewport_size({'width': 320, 'height': 700})
    p.click('[data-periodo="30"]')
    assert p.locator('.fu-cal span').count() == 30
    assert p.locator('.fu-ativo').count() == 1
    p.select_option('#fu-meta','3')
    p.wait_for_selector('h2:has-text("1/3")')
    assert pg.estado()['fluencia']['meta'] == 3
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')


def test_laboratorio_compara_sem_salvar_audio(pagina):
    pg = pagina(init="""window.paradas=0;
    Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{
      getUserMedia:async()=>({getTracks:()=>[{stop(){window.paradas++}}]})}});
    window.MediaRecorder=class{
      start(){this.state='recording'}
      stop(){this.state='inactive';this.ondataavailable({data:new Blob(['audio-teste'])});setTimeout(()=>this.onstop(),1)}
    };""")
    # WebKit também intercepta a leitura do blob local, que não tem hostname.
    # Restringir a exceção a URLs de áudio da própria origem deste teste.
    pg.ctx.route(lambda url: url.startswith('blob:' + pg.base + '/'), lambda route: route.continue_())
    p = pg.abrir('pronuncia')
    p.click('a[href="#pronuncia-rr"]')
    for i in range(3):
        p.click('#fu-gravar')
        p.click('#fu-gravar:has-text("Parar")')
        p.wait_for_selector('#fu-gravar:has-text("Gravar tentativa")')
    assert p.locator('#fu-takes audio').count() == 2
    for src in p.locator('#fu-takes audio').evaluate_all('els => els.map(el => el.src)'):
        assert src.startswith('blob:' + pg.base + '/')
    assert p.evaluate('paradas') == 3
    p.click('#fu-repetir')
    p.wait_for_selector('#fu-aviso:has-text("início")')
    assert 'audio-teste' not in str(pg.estado())
    pg.abrir('pronuncia')
    p.wait_for_selector('.vj-lista a')
    assert p.locator('.vj-lista a').first.get_attribute('href') == '#pronuncia-rr'
