#!/usr/bin/env python3
"""Monta data/fala.json (ADR 0035): conversas, sons e temas da área Falar.

    python3 scripts/build_fala.py            # gera
    python3 scripts/build_fala.py --verifica # confere se está em dia

conteudo/conversas-*.txt
    # <dia> | <título em espanhol>
    P: nome | quem é (português) | f ou m
    S: situação
    O: o que a pessoa passa a saber fazer ("Já sei…")
    N: fala do personagem | tradução
    T: objetivo em português | chaves | resposta-modelo || outra resposta
  As chaves são grupos separados por ";" (todos precisam aparecer); dentro do grupo, "/" separa alternativas.
  "manzana*" aceita o começo da palavra; "num:6" pede ao menos 6 algarismos ou números falados.
  Toda resposta-modelo tem de passar pelas próprias chaves: o script para se alguma não passar.

conteudo/sons.txt    # id | título | erro comum ; C: como fazer ; D: pares ; P: palavras ; F: frase ; L: trava-língua
conteudo/temas.txt   dia | pergunta | tradução | começos de frase
"""
import json
import pathlib
import re
import sys
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
NUMS = set("cero uno una un dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince".split())


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return " ".join(re.sub(r"[^a-z0-9 ]", " ", s).split())


def tem(alt, frase):
    """Mesma regra de Palacio.fala.temChave."""
    if alt.startswith("num:"):
        n = sum(len(w) if w.isdigit() else 1 for w in frase.split() if w.isdigit() or w in NUMS)
        return n >= int(alt[4:])
    p = alt.endswith("*")
    return re.search(r"(^| )" + re.escape(alt.rstrip("*")) + ("" if p else r"( |$)"), frase) is not None


def par(s, onde):
    a, _, b = s.partition("|")
    if not a.strip() or not b.strip():
        raise SystemExit(f"{onde}: esperado 'espanhol | português'")
    return a.strip(), b.strip()


def conversas():
    out = []
    for arq in sorted((ROOT / "conteudo").glob("conversas-*.txt")):
        cur = None
        for i, ln in enumerate(arq.read_text(encoding="utf-8").splitlines(), 1):
            onde = f"{arq.name}:{i}"
            if not ln.strip():
                continue
            if ln.startswith("# "):
                n, t = [x.strip() for x in ln[2:].split("|")]
                cur = {"id": int(n), "titulo": t, "turnos": []}
                out.append(cur)
                continue
            k, v = ln[0], ln[2:].strip()
            if k == "P":
                nome, quem, voz = [x.strip() for x in v.split("|")]
                assert voz in "fm", onde
                cur.update(nome=nome, quem=quem, voz=voz)
            elif k == "S":
                cur["situacao"] = v
            elif k == "O":
                cur["sei"] = v
            elif k == "N":
                es, pt = par(v, onde)
                cur["turnos"].append({"es": es, "pt": pt})
            elif k == "T":
                partes = re.split(r" \| ", v, maxsplit=2)
                if len(partes) != 3:
                    raise SystemExit(f"{onde}: T precisa de objetivo | chaves | modelo")
                chaves = [[norm(a) + ("*" if a.strip().endswith("*") else "") if not a.strip().startswith("num:") else a.strip() for a in g.split("/")] for g in partes[1].split(";")]
                modelos = [m.strip() for m in partes[2].split("||")]
                for m in modelos:
                    falta = [g for g in chaves if not any(tem(a, norm(m)) for a in g)]
                    if falta:
                        raise SystemExit(f"{onde}: o modelo {m!r} não passa pela chave {falta}")
                t = cur["turnos"][-1]
                if "meta" in t:
                    raise SystemExit(f"{onde}: duas respostas seguidas")
                t.update(meta=partes[0].strip(), chaves=chaves, modelos=modelos)
            else:
                raise SystemExit(f"{onde}: linha desconhecida")
    if [c["id"] for c in out] != list(range(1, len(out) + 1)):
        raise SystemExit("conversas fora de ordem")
    for c in out:
        for k in ("nome", "situacao", "sei"):
            if not c.get(k):
                raise SystemExit(f"conversa {c['id']}: falta {k}")
        if len(c["turnos"]) < 5 or not all("meta" in t for t in c["turnos"]):
            raise SystemExit(f"conversa {c['id']}: turnos incompletos")
    return out


def sons():
    out = []
    for bloco in re.split(r"\n(?=# )", (ROOT / "conteudo" / "sons.txt").read_text(encoding="utf-8").strip()):
        ls = bloco.strip().splitlines()
        sid, tit, erro = [x.strip() for x in ls[0][2:].split("|")]
        c = {k: v.strip() for k, v in (ln.split(":", 1) for ln in ls[1:] if ln.strip())}
        pares = [[y.strip() for y in x.split("/")] for x in c["D"].split(";")]
        pals = [[y.strip() for y in x.split("=")] for x in c["P"].split(";")]
        assert all(len(p) == 2 for p in pares + pals), sid
        f = [y.strip() for y in c["F"].split("=")]
        out.append({"id": sid, "titulo": tit, "erro": erro, "como": c["C"], "pares": pares, "palavras": pals, "frase": f, "trava": c["L"]})
    return out


def temas():
    out = []
    for ln in (ROOT / "conteudo" / "temas.txt").read_text(encoding="utf-8").splitlines():
        if ln.strip():
            n, es, pt, d = [x.strip() for x in ln.split("|")]
            out.append({"id": int(n), "es": es, "pt": pt, "comecos": [x.strip() for x in d.split(";")]})
    return out


def main(argv):
    d = {"v": 1, "conversas": conversas(), "sons": sons(), "temas": temas()}
    txt = json.dumps(d, ensure_ascii=False, separators=(",", ":")) + "\n"
    alvo = ROOT / "data" / "fala.json"
    if "--verifica" in argv:
        if not alvo.exists() or alvo.read_text(encoding="utf-8") != txt:
            print("data/fala.json está desatualizado: rode scripts/build_fala.py")
            return 1
        return 0
    alvo.write_text(txt, encoding="utf-8")
    print(f"ok: {len(d['conversas'])} conversas ({sum(len(c['turnos']) for c in d['conversas'])} falas suas), {len(d['sons'])} sons, {len(d['temas'])} temas; {len(txt) // 1024} kB")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
