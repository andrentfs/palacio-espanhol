"""Ditado e sombra com trechos do vídeo (ADR 0030 e 0035): o gerador é determinístico e só deixa passar frase inteira."""
import json
import pathlib
import subprocess
import sys

RAIZ = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts"))
import build_ditados as bd  # noqa: E402

AULA = {"id": 1, "regra": [["trabajo", "verbo"]], "exemplos": ["Trabajo en un banco."]}


def cue(ini, fim, es, pt=""):
    return [ini - 0.05, ini, fim, es, pt]


def textos(cues):
    return [x["en"] for x in bd.candidatas(cues, set())]


def test_hash32_igual_ao_do_javascript():
    for txt in ["¿Dónde está?", "Mañana, ¡sí!", "It's “quoted” — and 🙂 here."]:
        js = subprocess.run(["node", "-e", f"console.log(require('./assets/core/frases.js').hash32({json.dumps(txt)}))"],
                            cwd=RAIZ, capture_output=True, text=True, check=True).stdout.strip()
        assert bd.hash32(txt) == int(js), txt


def test_so_passa_frase_inteira_do_tamanho_certo():
    assert textos([cue(10, 13, "Trabajo en un banco grande.")]) == ["Trabajo en un banco grande."]
    assert textos([cue(10, 13, "trabajo en un banco grande.")]) == []      # começa no meio da frase
    assert textos([cue(10, 13, "Trabajo en un banco de")]) == []           # termina no meio
    assert textos([cue(10, 13, "Hoy sí.")]) == []                          # curta
    assert textos([cue(10, 30, "Trabajo en un banco grande.")]) == []      # lenta demais
    assert textos([cue(10, 13, "[Música] Trabajo en un banco.")]) == []


def test_remonta_a_frase_partida_em_duas_legendas():
    assert textos([cue(10, 11.5, "Mi hermano trabaja"), cue(11.5, 13, "en un hospital.")]) == ["Mi hermano trabaja en un hospital."]


def test_escolhe_ate_o_limite_e_afasta_no_tempo():
    cues = [cue(10 + 6 * k, 13 + 6 * k, f"Trabajo en {n} todos los días.") for k, n in enumerate("casa Madrid Lima Cuba Perú Chile Roma París Londres Quito Bogotá Oslo Praga Viena".split())]
    r = bd.escolher(AULA, cues, set())
    assert 1 < len(r) <= bd.POR_AULA
    assert all(b["ini"] - a["ini"] >= bd.AFASTAMENTO for a, b in zip(r, r[1:]))


def test_arquivos_gerados_estao_em_dia():
    for script in ("build_ditados.py", "build_fala.py"):
        r = subprocess.run([sys.executable, f"scripts/{script}", "--verifica"], cwd=RAIZ, capture_output=True, text=True)
        assert r.returncode == 0, r.stdout + r.stderr
