"""Área Falar (ADR 0035) em navegador real, com microfone e voz simulados."""
import json
import pathlib

import pytest

RAIZ = pathlib.Path(__file__).resolve().parents[2]
D = json.loads((RAIZ / 'data/fala.json').read_text(encoding='utf-8'))
CURSO = json.loads((RAIZ / 'data/curso.json').read_text(encoding='utf-8'))
MIC = """
// O reconhecimento é simulado. A gravação opcional também não pode pedir o microfone real.
Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: {
  getUserMedia: async () => { throw new DOMException('Microfone simulado', 'NotAllowedError'); }
} });
window.__dizer = []; window.__falas = [];
class SR {
  start() { setTimeout(() => { if (!__dizer.length) return; const r = [].concat(__dizer.shift()).map(x => ({ transcript: x }));
    this.onspeechstart && this.onspeechstart(); this.onresult({ results: [r] }); setTimeout(() => { this.onspeechend && this.onspeechend(); this.onend && this.onend(); }, 20); }, 10); }
  stop() { this.onend && this.onend(); }
  abort() {}
}
window.SpeechRecognition = window.webkitSpeechRecognition = SR;
Object.defineProperty(window, 'speechSynthesis', { value: { cancel() {}, getVoices() { return [{ lang: 'es-ES', name: 'Google español' }]; }, speak(u) { __falas.push(u.text); setTimeout(() => u.onend && u.onend(), 5); } } });
window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
"""
SEM_MIC = 'window.SpeechRecognition = window.webkitSpeechRecognition = undefined;'


def fala(p):
    """O registro já gravado no IndexedDB, não o que está na memória da tela."""
    p.evaluate('Palacio.ocioso()')
    return p.evaluate('Palacio.depuracao.salvo()')['fala']


def dizer(p, texto, espera):
    p.evaluate('t => __dizer.push(t)', texto)
    p.click('#fl-mic')
    p.wait_for_selector(espera)


@pytest.fixture
def falar(pagina):
    def ir(hash_, init=MIC, **kw):
        pg = pagina(init=init, **kw)
        pg.abrir(hash_.lstrip('#'))
        return pg.page
    return ir


def test_conversa_inteira_por_voz_com_ajuda_e_estrelas(falar):
    p = falar('#falar-conversa-2')
    p.click('[data-act=fl-cv-comecar]')
    for i, t in enumerate(D['conversas'][1]['turnos']):
        p.wait_for_function('t => __falas.includes(t)', arg=t['es'])
        if i == 1:
            dizer(p, 'eu não sei', '.fl-res.no')
            assert 'Em vez de “eu”, yo.' in p.inner_text('.fl-avisos')
            p.click('[data-act=fl-cv-ajuda]')
            p.click('[data-act=fl-cv-ver]')
            assert t['modelos'][0] in p.inner_text('.fl-vez')
        dizer(p, [t['modelos'][0]], '.fl-res.ok')
        p.click('[data-act=fl-cv-segue]')
    p.wait_for_selector('.fl-fim')
    f = fala(p)
    assert f['conversas']['2']['estrelas'] == 1          # viu uma resposta
    assert f['cartoes']['C:2:1']['caixa'] == 0           # e ela volta nas frases de memória
    assert sum(d['n'] for d in f['dias'].values()) == 7
    assert p.evaluate('(async () => Palacio.estado.validarCompleto(await Palacio.depuracao.salvo()))()') == []


def test_so_de_ouvido_esconde_o_texto_e_da_tres_estrelas(falar):
    p = falar('#falar-conversa-1')
    p.check('[data-act=fl-cv-ouvido]')
    p.click('[data-act=fl-cv-comecar]')
    for t in D['conversas'][0]['turnos']:
        assert p.locator('#fl-npc').count() == 0
        dizer(p, t['modelos'][0], '.fl-res.ok')
        p.click('[data-act=fl-cv-segue]')
    p.wait_for_selector('.fl-fim')
    assert fala(p)['conversas']['1']['estrelas'] == 3


def test_sem_reconhecimento_responde_escrevendo(falar):
    p = falar('#falar-conversa-1', init=SEM_MIC)
    p.click('[data-act=fl-cv-comecar]')
    assert p.locator('#fl-mic').count() == 0
    p.fill('#fl-texto', D['conversas'][0]['turnos'][0]['modelos'][0])
    p.press('#fl-texto', 'Enter')
    p.wait_for_selector('.fl-res.ok')


def test_frases_de_memoria_erro_repete_e_contestacao(falar):
    estado = {'v': 2, 'aulas': {'1': {'status': 'concluido', 'data': '2026-12-01'}}, 'videos': {}, 'erros': {}}
    p = falar('#falar-frases', estado=estado)
    p.wait_for_selector('#fl-mic')
    assert '1 de 4' in p.inner_text('.fl-cab')
    dizer(p, 'cualquier cosa', '.fl-res.no')
    assert '1 de 5' in p.inner_text('.fl-cab')           # a errada volta no fim
    p.click('[data-act=fl-fr-certo]')
    assert '1 de 4' in p.inner_text('.fl-cab')
    ex = next(a for a in CURSO['aulas'] if a['id'] == 1)['exemplos']
    for e in ex[1:]:
        p.click('[data-act=fl-fr-segue]')
        dizer(p, e, '.fl-res.ok')
    p.click('[data-act=fl-fr-segue]')
    p.wait_for_selector('.fl-placar')
    assert all(c['caixa'] == 1 for c in fala(p)['cartoes'].values())


def test_som_pede_a_palavra_exata(falar):
    p = falar('#falar-som-rr')
    p.click('[data-act=fl-sn-ouvir]')
    dizer(p, 'pero', '#fl-res.no')                       # perro dito como pero não passa
    dizer(p, 'perro', '#fl-res.ok')
    assert fala(p)['sons']['rr']['dizer'] == 1


def test_minuto_mede_aponta_portunhol_e_registra(falar):
    p = falar('#falar-minuto-3')
    p.evaluate("__dizer.push('hoy estoy bien y mañana voy trabajar')")
    p.click('[data-act=fl-mn-ir]')
    p.wait_for_function("/trabajar/.test(document.querySelector('#fl-vivo').textContent)")
    p.click('[data-act=fl-mn-parar]')
    p.wait_for_selector('.fl-numeros')
    assert p.inner_text('.fl-numeros b') == '7'
    assert 'voy a trabajar' in p.inner_text('.fl-avisos')
    assert fala(p)['minutos'][0]['palavras'] == 7


def test_sombra_sem_youtube_usa_a_voz(falar):
    p = falar('#falar-sombra-3')                         # o endereço antigo leva para a tela nova
    p.wait_for_function("location.hash === '#sombra-3'")
    p.wait_for_selector('[data-act=sb-ouvir]:not([disabled])', timeout=15000)
    t = p.text_content('.sb-frase').strip()
    p.click('[data-act=sb-ouvir]')
    assert p.evaluate('__falas.at(-1)') == t
    p.evaluate('t => __dizer.push(t)', t)
    p.click('#sb-mic')
    p.wait_for_selector('#sb-res.ok')


def test_missao_e_menu(falar):
    p = falar('#palacio')
    p.click('.nav [data-nav=falar]')
    p.wait_for_selector('.fl-conv')
    assert p.locator('.fl-missao a').count() == 3
    assert p.get_attribute('[data-nav=falar]', 'aria-current') == 'page'
    assert p.locator('.fl-conv').count() == 40


def test_nenhuma_tela_estoura_no_celular(falar):
    p = falar('#falar')
    p.set_viewport_size({'width': 320, 'height': 700})
    for h in ['#falar', '#falar-conversa-9', '#falar-som-z', '#falar-minuto-12', '#sombra-3', '#palacio']:
        p.evaluate('h => { location.hash = h; }', h)
        p.wait_for_timeout(200)
        assert p.evaluate('document.documentElement.scrollWidth') <= 320, h


def test_etapa_falar_da_aula_de_memoria_e_concluir_sem_cobranca(falar):
    estado = {'v': 2, 'aulas': {'1': {'status': 'pendente', 'viu': True, 'pratica': True, 'fila': None, 'pos': 0, 'erradas': [], 'frase': 'Hola.', 'veredito': 'correta', 'ai': None, 'voz': {}}}, 'videos': {}, 'erros': {}}
    p = falar('#aula-1', estado=estado)
    p.click('[data-act=step][data-n="4"]')
    aula = CURSO['aulas'][0]
    assert p.inner_text('[data-act=done]') == 'Concluir sem falar agora'
    p.click('[data-act=fala-memoria]')
    assert p.inner_text('.say .phrase') == aula['exemplos_pt'][0]
    p.evaluate('t => __dizer.push(t)', aula['exemplos'][0])
    p.click('[data-act=rec]')
    p.wait_for_function("/100%/.test(document.querySelector('.say .heard').textContent)")
    assert p.inner_text('[data-act=done]') == 'Concluir aula'
    assert fala(p)['cartoes']['E:1:0']['caixa'] == 1


def test_portunhol_na_sua_frase_avisa_mas_nao_tranca(falar):
    estado = {'v': 2, 'aulas': {'1': {'status': 'pendente', 'viu': True, 'pratica': True, 'fila': None, 'pos': 0, 'erradas': [], 'frase': '', 'veredito': '', 'ai': None, 'voz': {}}}, 'videos': {}, 'erros': {}}
    p = falar('#aula-1', estado=estado)
    p.click('[data-act=step][data-n="3"]')
    p.evaluate("__dizer.push('yo gusto de la mañana')")
    p.click('[data-act=frase-falar]')
    p.wait_for_function("document.querySelector('#frase').value === 'Yo gusto de la mañana'")
    p.click('[data-act=eval-local]')
    assert 'me gusta' in p.inner_text('#evalout')
    p.click('[data-act=eval-skip]')
    p.wait_for_selector('[data-act=done]')
