"""Variações de escrita geradas pelo reconhecimento de voz."""
def test_horas_inteiras_na_fala(pagina):
    pg = pagina(estado={'aulas': {'41': {'viu': True, 'pratica': True,
        'veredito': 'correta', 'voz': {}}}, 'videos': {}, 'erros': {}},
        init="""window.SpeechRecognition = class {
            start() {
                this.onresult({results: [[{transcript: window.fraseTeste}]]});
                this.onend();
            }
        }""")
    p = pg.abrir('aula-41')
    for hora, ok in [('6:30', False), ('7:00', False), ('6', True), ('06:00', True), ('6:00', True)]:
        frase = f'Salgo de la oficina a las {hora}.'
        p.evaluate('s => {window.fraseTeste=s}', frase)
        p.click('[data-row="41-1"]')
        assert frase in p.inner_text('#heard-41-1')
        assert (p.inner_text('#score-41-1') == '100%') == ok
        assert (p.locator('#heard-41-1 s').count() == 0) == ok
    assert pg.estado()['aulas']['41']['voz']['1'] == 100
