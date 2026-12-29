import functools
import threading

from conftest import _ServidorLocal, _Silencioso, RAIZ


def test_reabre_e_estuda_com_servidor_desligado(navegador):
    handler = functools.partial(_Silencioso, directory=str(RAIZ))
    with _ServidorLocal(('127.0.0.1', 0), handler) as srv, navegador.new_context() as ctx:
        srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        p = ctx.new_page()
        base = f'http://127.0.0.1:{srv.server_address[1]}/'
        try:
            p.goto(base + '#offline')
            p.click('#baixar-offline')
            p.wait_for_function("document.querySelector('#estado-offline').textContent.includes('Disponível offline')", timeout=60000)
            p.wait_for_function('!!navigator.serviceWorker.controller')
        finally:
            srv.shutdown()
            srv.server_close()
        p.goto(base + 'index.html#vivir-cafe')
        p.fill('#vj-texto', 'Un café con leche.')
        p.click('.vj form .honey')
        p.wait_for_selector('[data-vj=repetir]')
        p.reload()
        p.wait_for_selector('#vj-texto')
        assert p.evaluate("fetch(Palacio.versao.dado('data/ditados.json')).then(r=>r.ok)")
        assert p.evaluate("Palacio.depuracao.salvo()")['viagem']['cartoes']['cafe']['caixa'] == 1
        p.goto(base + 'index.html#guia')
        p.reload()
        p.select_option('#bl-cat', 'Emergência')
        assert 'ambulancia' in p.inner_text('#bl-cartoes')
        p.goto(base + 'index.html#ouvido-1')
        p.wait_for_selector('#bl-resposta')
        assert 'Saludos' in p.inner_text('#bl-linha')
