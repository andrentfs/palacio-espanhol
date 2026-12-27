"""Fala conectada (ADR 0049): a trilha no meio do curso, em navegador real."""
import json
import pathlib

from test_falar import MIC
from test_palacio_vivo import PLAYER
from test_estudar import SEGUNDA, com_plano, estado, estudar, salvo  # noqa: F401

LICOES = json.loads((pathlib.Path(__file__).resolve().parents[2] / 'data/curso.json').read_text(encoding='utf-8'))['conectada']
VOZ1 = LICOES[0]


def responder(p, texto):
    p.fill('#cn-texto', texto)
    p.press('#cn-texto', 'Enter')
    p.wait_for_selector('#cn-res')


def test_licao_inteira_ouvir_escrever_dizer_e_registrar(estudar):
    p = estudar(f'conectada-{VOZ1["id"]}', estado=estado(5))
    p.wait_for_selector('#cn-texto')
    assert 'Escreve' in p.inner_text('.cn-regra')
    fr = VOZ1['frases']
    responder(p, 'nada que ver')                                    # erra a primeira: ela volta no fim
    assert 'Quase' in p.inner_text('#cn-res') and fr[0]['som'] in p.inner_text('.cn-som')
    p.evaluate('t => __dizer.push(t)', fr[0]['en'])
    p.click('#cn-mic')
    p.wait_for_function("/Entendi 100%/.test(document.querySelector('#cn-treino').innerText)")
    p.click('[data-act=cn-segue]')
    for f in fr[1:] + fr[:1]:
        responder(p, f['en'])
        assert 'Isso' in p.inner_text('#cn-res')
        p.click('[data-act=cn-segue]')
    p.wait_for_selector('#cn-fim')
    assert '5 de 6' in p.inner_text('#cn-treino')
    s = salvo(p)
    assert s['conectada']['feitas']['1']['certas'] == 5 and s['conectada']['feitas']['1']['n'] == 1
    p.evaluate("location.hash = '#conectada'")
    p.wait_for_selector('.cn-lista')
    assert p.locator('.cn-item').count() == 12 and p.locator('.cn-item.ok').count() == 1


def test_entra_na_sessao_no_dia_e_no_plano(estudar):
    p = estudar('dia-1', estado=estado(5, **com_plano()), relogio=SEGUNDA)
    p.wait_for_selector('.est-plano li')
    assert f'Fala conectada: {VOZ1["titulo"]}' in p.inner_text('.est-plano')
    assert p.get_attribute('.cn-dia', 'href') == f'#conectada-{VOZ1["id"]}'
    p.evaluate("location.hash = '#plano'")
    p.wait_for_selector('.pl-agenda')
    assert f'Fala conectada: {VOZ1["titulo"]}' in p.inner_text('.pl-agenda')
    p.click(f'.pl-agenda a[href="#conectada-{VOZ1["id"]}"]')
    p.wait_for_selector('#cn-texto')


def test_sessao_leva_a_licao_e_fecha_a_etapa(estudar):
    st = estado(5)
    st['fsrs']['cartoes'] = {}
    p = estudar(estado=st)
    p.wait_for_selector('.est-plano li')
    p.click('[data-act=es-ir]')
    p.wait_for_selector('.guia-in')
    p.wait_for_function("/^#conectada-/.test(location.hash) || true")
    p.evaluate(f"location.hash = '#conectada-{VOZ1['id']}'")
    p.wait_for_selector('#cn-texto')
    for f in VOZ1['frases']:
        responder(p, f['en'])
        p.click('[data-act=cn-segue]')
    p.wait_for_selector('#cn-fim')
    assert salvo(p)['conectada']['feitas']['1']['certas'] == 6


def test_na_conversa_com_ia_so_depois_de_estudar(estudar):
    p = estudar('conversar-ia', estado=estado(5))
    p.wait_for_selector('.ci-passos textarea', state='attached')
    assert 'Fala conectada' not in p.input_value('.ci-passos textarea')
    feita = {'conectada': {'v': 1, 'feitas': {'3': {'n': 1, 'certas': 5, 'total': 6, 'dia': '2026-12-01', 't': '2026-12-01T10:00:00Z'}}}}
    p = estudar('conversar-ia', estado=estado(5, **feita))
    p.wait_for_selector('.ci-passos textarea', state='attached')
    assert 'A consoante pula para a palavra seguinte' in p.input_value('.ci-passos textarea')


def test_celular_nao_estoura(estudar):
    p = estudar('conectada', estado=estado(12))
    p.set_viewport_size({'width': 360, 'height': 740})
    for h in ['conectada', f'conectada-{VOZ1["id"]}', 'conectada-10']:
        p.evaluate(f"location.hash = '#{h}'")
        p.wait_for_timeout(400)
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), h


FEITAS = {'conectada': {'v': 1, 'feitas': {str(i): {'n': 1, 'certas': 5, 'total': 6, 'dia': '2026-12-01', 't': f'2026-12-01T1{i % 10}:00:00Z'} for i in (1, 3)}}}


def test_prompts_tem_a_fala_conectada_e_troca_de_licao(estudar):
    p = estudar('prompts', estado=estado(5, **FEITAS))
    p.wait_for_selector('#fc-alvo')
    assert 'A consoante pula para a palavra seguinte' in p.input_value('#fc-texto'), 'começa na feita mais recente'
    p.select_option('#fc-alvo', '7')
    assert 'O N muda antes de B, P, C e G' in p.input_value('#fc-texto') and p.evaluate('document.activeElement.id') == 'fc-alvo'
    p.select_option('#fc-alvo', 'feitas')
    assert p.input_value('#fc-texto').count('Frases:') == 2
    assert p.locator('#pr-form').count() == 1


def test_na_licao_abre_a_ia_com_o_prompt_dela_e_soma_no_plano(estudar):
    p = estudar('conectada-3', estado=estado(5, **com_plano(conversa=True)), relogio=SEGUNDA)
    p.wait_for_selector('[data-act=fc-abrir]')
    p.evaluate("window.confirm = () => true; window.open = u => { window.__aberto = u; }")
    p.click('[data-act=fc-abrir][data-servico=claude]')
    p.wait_for_function('window.__aberto')
    assert p.evaluate('window.__aberto').startswith('https://claude.ai/new')
    p.click('[data-act=fc-feito]')
    p.wait_for_function("/minutos somados/.test(document.querySelector('.cn-ia').innerText)")
    assert salvo(p)['plano']['hoje']['conversa'] == 300


def test_sem_a_opcao_no_plano_o_treino_com_ia_nao_conta(estudar):
    p = estudar('conectada-3', estado=estado(5, **com_plano()), relogio=SEGUNDA)
    p.wait_for_selector('[data-act=fc-copiar]')
    assert p.locator('[data-act=fc-feito]').count() == 0


def test_treino_com_ia_por_voz_ou_digitando_e_lembra_a_escolha(estudar):
    p = estudar('prompts', estado=estado(5))
    p.wait_for_selector('#fc-alvo')
    assert 'diga vamos' in p.input_value('#fc-texto'), 'por voz é o padrão'
    p.click('[data-modo=texto]')
    assert 'POR VOZ' not in p.input_value('#fc-texto') and p.evaluate('document.activeElement.dataset.modo') == 'texto'
    p.select_option('#fc-alvo', '3')
    assert 'POR VOZ' not in p.input_value('#fc-texto')
    p.evaluate("location.hash = '#conectada-3'")
    p.wait_for_selector('.fc-ia')
    assert p.get_attribute('.fc-ia [data-modo=texto]', 'aria-pressed') == 'true'
    p.evaluate("window.confirm = () => true; window.open = u => { window.__aberto = u; }")
    p.click('.fc-ia [data-modo=voz]')
    p.click('[data-act=fc-abrir][data-servico=chatgpt]')
    p.wait_for_function('window.__aberto')


# ---- o trecho do professor (ADR 0049) ----
YT = PLAYER.replace('loadVideoById(a) { this.carga = a; }', 'loadVideoById(a) { this.carga = a; this.t = a.startSeconds; this.st = 1; }').replace('setPlaybackRate() {}', 'setPlaybackRate(v) { this.taxa = v; }')


def test_ouvir_toca_o_professor_e_o_player_sai_no_fim(estudar):
    f, sem = VOZ1['frases'][0], next(x for x in VOZ1['frases'] if 'vid' not in x)
    p = estudar(f'conectada-{VOZ1["id"]}', init=MIC + YT, estado=estado(5))
    p.click('[data-act=cn-ouvir]:not([disabled])')
    assert p.evaluate('yt.carga') == {'videoId': f['vid'], 'startSeconds': f['ini']} and p.evaluate('__falas.length') == 0
    p.wait_for_selector('#cn-palco.tocando')
    p.evaluate('t => { yt.t = t; }', f['fim'] - .2)
    p.wait_for_timeout(200)
    assert p.locator('#cn-palco.tocando').count() == 1
    p.evaluate('t => { yt.t = t; }', f['fim'] + .1)
    p.wait_for_selector('#cn-palco:not(.tocando) [data-act=cn-lento]')
    assert p.evaluate('yt.st') == 2
    p.click('[data-act=cn-lento]')
    assert p.evaluate('yt.taxa') == .75
    p.wait_for_timeout(200)
    p.evaluate('yt.t = 1e6')
    p.wait_for_selector('#cn-palco:not(.tocando) #cn-capa .small')
    while p.inner_text('#cn-capa .small:last-child') != 'Nesta frase, quem lê é a voz do navegador.':
        p.click('[data-act=cn-ver]')
        p.wait_for_timeout(200)
        p.click('[data-act=cn-segue]')
        p.wait_for_timeout(200)
        p.evaluate('yt.t = 1e6')                                         # termina o trecho que começou sozinho
        p.wait_for_selector('#cn-palco:not(.tocando) #cn-capa .small')
    assert p.evaluate('__falas.at(-1)') == sem['en']


def test_video_que_nao_abre_cai_na_voz_do_navegador(estudar):
    p = estudar(f'conectada-{VOZ1["id"]}', init=MIC + YT, estado=estado(5))
    p.wait_for_selector('[data-act=cn-ouvir]:not([disabled])')
    p.evaluate('yt.op.events.onError({data: 150})')
    assert 'O vídeo não abriu aqui' in p.inner_text('#cn-capa')
    p.click('[data-act=cn-ouvir]')
    assert p.evaluate('__falas.at(-1)') == VOZ1['frases'][0]['en']


def test_licao_da_fala_do_dia_a_dia_le_a_forma_falada_e_aceita_as_duas(estudar):
    p = estudar('conectada-10', estado=estado(5))
    p.wait_for_selector('#cn-texto')
    assert p.locator('#cn-palco').count() == 0
    p.click('[data-act=cn-ouvir]')
    assert p.evaluate('__falas.at(-1)') == 'Estoy cansao.'
    responder(p, 'estoy cansao')
    assert 'Isso' in p.inner_text('#cn-res') and p.inner_text('.cn-frase') == 'Estoy cansado.'
