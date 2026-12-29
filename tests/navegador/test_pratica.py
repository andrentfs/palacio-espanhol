def test_leitura_vocabulario_diagnostico_e_png(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('biblioteca-a1')
    p.set_viewport_size({'width':320, 'height':700})
    p.locator('.pr-palavra').filter(has_text='ventana').first.click()
    p.click('#pr-guardar')
    p.wait_for_selector('#pr-dic:has-text("Guardada")')
    p.check('input[name=q0][value="0"]')
    p.click('#pr-form [type=submit]')
    p.wait_for_selector('#pr-fim h2')
    assert '1/1' in p.inner_text('#pr-fim')
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.click('#pr-fim a[href="#professor"]')
    p.wait_for_selector('.pr-metrica')
    assert 'Leitura' in p.inner_text('.pr-metrica')
    pg.abrir('conquistas')
    assert p.get_attribute('#pr-png','href').startswith('data:image/png;base64,')
    assert 'leitura' in p.get_attribute('canvas','aria-label')
    assert p.evaluate('document.querySelector("canvas").width') == 1200


def test_dele_ia_so_envia_texto_revisado_e_confirmado(pagina):
    pg = pagina(init="""window.abertas=[]; window.open=(url)=>abertas.push(url);
        window.autoriza=false; window.confirm=()=>window.autoriza;""")
    p = pg.abrir('dele-a1')
    p.check('input[name=q0][value="2"]')
    p.check('input[name=q1][value="0"]')
    p.fill('#pr-redacao','Mi texto privado')
    p.fill('#pr-oral','Mi familia')
    p.click('#pr-form [type=submit]')
    p.click('.pr-ia summary')
    assert '2/2' in p.inner_text('#pr-fim')
    assert 'Mi texto privado' in p.input_value('#pr-texto')
    assert 'Mi texto privado' not in str(pg.estado())
    p.fill('#pr-texto','Revisado')
    p.click('.pr-ia [data-servico=claude]')
    assert not p.evaluate('abertas')
    p.evaluate('window.autoriza=true')
    p.click('.pr-ia [data-servico=chatgpt]')
    urls = p.evaluate('abertas')
    assert len(urls)==1 and 'Revisado' in urls[0] and 'privado' not in urls[0]


def test_podcast_velocidade_trecho_e_apoio(pagina):
    pg = pagina(init="""window.falas=[];
    Object.defineProperty(window,'speechSynthesis',{value:{getVoices(){return []},cancel(){},speak(u){falas.push([u.text,u.rate])}}});
    window.SpeechSynthesisUtterance=class {constructor(t){this.text=t}};""")
    p = pg.abrir('podcast-a1')
    p.select_option('#pr-vel','0.75')
    p.click('#pr-play')
    assert p.evaluate('falas[0][1]') == 0.75
    p.click('#pr-trans summary')
    p.click('[data-trecho="1"]')
    assert 'domingo' in p.inner_text('.pr-atual')
    p.check('input[name=q0][value="1"]')
    p.click('#pr-form [type=submit]')
    p.wait_for_selector('#pr-fim h2')
    assert pg.estado()['pratica']['resultados'][0]['apoio']
