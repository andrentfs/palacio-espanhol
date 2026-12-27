"""Compila conteudo/fala-conectada.txt (ADR 0049). Usado por build_curso.py; o resultado vai em curso.json, na chave "conectada".
As frases P levam o trecho do vídeo em que um professor do curso as diz: sai de data/ditados.json, pelo texto."""
import json
import re


def trechos(ditados):
    """texto da frase -> trecho do vídeo (sem os trechos em que o professor fala mais do que está escrito)"""
    t = {}
    for v in (json.loads(ditados.read_text(encoding="utf-8"))["aulas"].values() if ditados.exists() else ()):
        for x in v:
            if not x.get("folga"): t.setdefault(x["en"], x)
    return t


def compilar(texto, aulas, ditados):
    licoes, l, prof = [], None, trechos(ditados)
    for k, linha in enumerate(texto.splitlines(), 1):
        if not linha.strip() or linha.startswith("#"): continue
        def fail(m): raise SystemExit(f"fala-conectada.txt, linha {k}: {m}")
        if linha.startswith("== "):
            p = [x.strip() for x in linha[3:].split(" | ")]
            if len(p) != 3 or not p[0].isdigit() or not p[1].isdigit(): fail("cabeçalho: número | depois da aula | título")
            l = {"id": int(p[0]), "depois": int(p[1]), "titulo": p[2], "como": "", "regras": [], "frases": []}
            if not 1 <= l["depois"] <= aulas: fail("aula que não existe")
            licoes.append(l)
        elif linha.startswith("? "): l["como"] = linha[2:].strip()
        elif linha.startswith("! "): l["aviso"] = linha[2:].strip()
        elif linha.startswith("R "):
            p = [x.strip() for x in linha[2:].split(" => ", 1)]
            if len(p) != 2: fail("R sem =>")
            l["regras"].append(p)
        elif re.match(r"[PF] ", linha):
            p = [x.strip() for x in linha[2:].split(" | ")]
            if len(p) not in (3, 4) or (linha[0] == "P" and len(p) != 3): fail("frase precisa de espanhol | som | português")
            f = dict(zip(("en", "som", "pt", "ler"), p))
            if linha[0] == "P":
                x = prof.get(f["en"])
                if not x: fail(f"nenhum professor diz esta frase nos trechos do ditado: {f['en']}")
                f.update(vid=x["vid"], ini=x["ini"], fim=x["fim"])
            l["frases"].append(f)
        else: fail("linha desconhecida")
    if [x["id"] for x in licoes] != list(range(1, len(licoes) + 1)): raise SystemExit("fala-conectada.txt: os números das lições têm de ir de 1 em diante, em ordem")
    if any(a["depois"] >= b["depois"] for a, b in zip(licoes, licoes[1:])): raise SystemExit("fala-conectada.txt: a ordem das aulas não cresce")
    ruins = [x["id"] for x in licoes if not x["como"] or not x["regras"] or len(x["frases"]) != 6]
    if ruins: raise SystemExit(f"fala-conectada.txt: lição incompleta: {ruins}")
    return licoes
