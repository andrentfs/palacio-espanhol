#!/usr/bin/env python3
"""Monta data/curso.json a partir da planilha (CSV) e dos arquivos de conteúdo (conteudo/semana-XX.txt).

Uso: python3 scripts/build_curso.py planilha.csv   (gera também data/legendas/ a partir de legendas/)

Formato de cada aula em conteudo/semana-XX.txt:
  # <id permanente da aula>            (conteudo/ids-aulas.tsv: id <-> vídeo; a posição no curso vem da planilha)
  C: cena do Palácio da Memória
  A: âncora ; âncora ; âncora
  R: chave = valor ; chave = valor ; chave = valor
  P: palavra = pronúncia ; palavra = pronúncia ; palavra = pronúncia
  X: exemplo 1 | exemplo 2 (vira "montar a frase") | exemplo 3 | exemplo 4 (vira "ditado")
  Y: tradução dos 4 exemplos, na mesma ordem, separadas por |
  L: frase com ___ [dica] = resposta / alternativa | explicação | tradução da frase (opcional)   (lacuna)
  M: frase com ___ {opção/opção certa*/opção} | explicação               (múltipla escolha)
  E: frase errada => correção / alternativa | explicação                 (achar o erro)
  T: frase em português => tradução / alternativa | explicação           (traduzir)
  F: tarefa da frase própria
  Q: m:ss > m:ss | pergunta {opção/opção certa*/opção} | explicação        (parada no vídeo: pausa > fala que responde)
     Com ~ antes do tempo (Q: ~m:ss > m:ss), a pausa já cai entre duas linhas da legenda e não corta nenhuma: é o que scripts/perguntas_video.py grava.
L, M, E, T e Q podem se repetir: as repetições viram exercícios extras.
"""
import csv, json, re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import build_conectada
import build_legendas
import ids_questoes

ROOT = pathlib.Path(__file__).resolve().parent.parent

AMBIENTES = [
    {"n": 1, "nome": "Sua Casa", "foco": "Pronúncia, saudações, SER e ESTAR, artigos, gênero, plural, números e datas",
     "locais": ["Porta de entrada", "Sofá da sala", "Mesa de centro", "Estante com TV", "Janela com relógio"],
     "parede": "#fbd25f", "chao": "#d08e4a"},
    {"n": 2, "nome": "Comércio da Rua e Vizinhança", "foco": "Presente regular e irregular, GUSTAR, reflexivos, possessivos, negação e preposições",
     "locais": ["Porta da padaria", "Banco da praça", "Balcão do mercadinho", "Vitrine da loja", "Ponto de ônibus"],
     "parede": "#a5d5f3", "chao": "#86b4cf"},
    {"n": 3, "nome": "Escritório Tech em Madrid", "foco": "Conectores, rotina, casa, família, roupas, clima e profissões",
     "locais": ["Porta da recepção", "Cadeira giratória", "Mesa de reunião", "Quadro branco", "Janela com relógio de ponto"],
     "parede": "#b9d8ae", "chao": "#8fae8b"},
    {"n": 4, "nome": "Restaurante, Café e Tapas", "foco": "Compras, restaurante, viagem, saúde, lazer, passado e pronomes de objeto",
     "locais": ["Porta do café", "Banqueta do balcão", "Mesa do jantar", "Balcão de tapas", "Varanda com vista"],
     "parede": "#f8ab90", "chao": "#d08059"},
    {"n": 5, "nome": "Aeroporto, Hotel e Viagens", "foco": "POR e PARA, usos de SE, acentuação, falsos amigos e cultura da Espanha",
     "locais": ["Portão de embarque", "Poltrona do avião", "Balcão do check-in", "Painel de voos", "Janela do quarto de hotel"],
     "parede": "#c9bdf0", "chao": "#a08fd1"},
    {"n": 6, "nome": "Clínica, Academia e Bem-Estar", "foco": "Condicional, subjuntivo, estilo indireto e escuta natural",
     "locais": ["Porta da clínica", "Maca do consultório", "Mesa do médico", "Espelho da academia", "Janela do spa"],
     "parede": "#9fe0d2", "chao": "#6fb9ac"},
    {"n": 7, "nome": "Centro da Cidade, Banco e Serviços", "foco": "Estilo indireto, vocabulário da cidade, SER e ESTAR avançado e tempos do subjuntivo",
     "locais": ["Porta giratória do banco", "Cadeira de espera", "Guichê do caixa", "Mural da prefeitura", "Saída para a praça"],
     "parede": "#dce38d", "chao": "#a8b061"},
    {"n": 8, "nome": "Auditório, Imprensa e Entrevistas", "foco": "Subjuntivo avançado, conectores, perífrases e preparação para o nível B2",
     "locais": ["Porta do auditório", "Poltrona da plateia", "Púlpito do palestrante", "Telão de notícias", "Cabine de imprensa"],
     "parede": "#f3aecb", "chao": "#d187ab"},
]
CHECKINS = [
    {"hora": "08:00", "acao": "Início da trilha: primeiras aulas"},
    {"hora": "13:00", "acao": "Vídeos e cenas no cômodo"},
    {"hora": "19:00", "acao": "Exercícios + frase própria"},
    {"hora": "20:00", "acao": "Revisão e registro"},
    {"hora": "21:00", "acao": "Treino de voz"},
]

def fail(msg):
    raise SystemExit(f"ERRO: {msg}")

def ler_ids():
    """conteudo/ids-aulas.tsv: vídeo -> id permanente. O id nunca muda nem é reutilizado, mesmo que a aula troque de lugar."""
    ids = {}
    for ln in (ROOT / "conteudo" / "ids-aulas.tsv").read_text(encoding="utf-8").splitlines()[1:]:
        i, v = ln.split("\t")
        if v in ids or int(i) in ids.values(): fail(f"ids-aulas.tsv: linha repetida ({ln})")
        ids[v] = int(i)
    return ids

def split_alts(s):
    return [a.strip() for a in s.split(" / ") if a.strip()]

def parse_blocks():
    aulas = {}
    for f in sorted((ROOT / "conteudo").glob("semana-*.txt")):
        cur = None
        for ln, raw in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            line = raw.strip()
            if not line or line.startswith("//"):
                continue
            m = re.match(r"^#\s*(\d+)$", line)
            if m:
                cur = int(m.group(1))
                if cur in aulas: fail(f"{f.name}:{ln} aula {cur} repetida")
                aulas[cur] = {"_src": f"{f.name}:{ln}", "L": [], "M": [], "E": [], "T": [], "Q": []}
                continue
            m = re.match(r"^([CARPXYLMETFQ]):\s*(.+)$", line)
            if not m or cur is None: fail(f"{f.name}:{ln} linha inválida: {line[:60]}")
            k, v = m.groups()
            if k in "LMETQ": aulas[cur][k].append(v)
            else: aulas[cur][k] = v
    return aulas

def build_ex(k, v, where):
    if "|" not in v: fail(f"{where} {k} sem explicação: {v}")
    partes = [p.strip() for p in v.split("|")]
    trad = None
    if len(partes) == 3 and k in "LME": body, explica, trad = partes          # terceiro trecho opcional: tradução da frase
    elif len(partes) == 2: body, explica = partes
    else: fail(f"{where} {k} com barras demais: {v}")
    r = _build_ex(k, body, explica, where)
    if trad: r["trad"] = trad
    return r

def _build_ex(k, body, explica, where):
    if k == "L":
        m = re.match(r"^(.*___.*?)\s*\[(.+?)\]\s*=\s*(.+)$", body)
        if not m or m.group(1).count("___") != 1: fail(f"{where} lacuna inválida: {body}")
        return {"tipo": "lacuna", "frase": m.group(1).strip(), "dica": m.group(2).strip(), "resposta": split_alts(m.group(3)), "explica": explica}
    if k == "M":
        m = re.match(r"^(.*)\{(.+)\}(.*)$", body)
        if not m: fail(f"{where} escolha sem opções: {body}")
        opts = [o.strip() for o in m.group(2).split("/")]
        certas = [o for o in opts if o.endswith("*")]
        if len(certas) != 1 or len(opts) < 2: fail(f"{where} escolha precisa de exatamente 1 opção com *: {body}")
        frase = (m.group(1) + m.group(3)).strip()
        if not frase: fail(f"{where} escolha sem enunciado")
        return {"tipo": "escolha", "frase": frase, "opcoes": [o.rstrip("*").strip() for o in opts], "resposta": certas[0].rstrip("*").strip(), "explica": explica}
    if k in "ET":
        if " => " not in body: fail(f"{where} {k} sem '=>': {body}")
        a, b = [p.strip() for p in body.split(" => ", 1)]
        alts = split_alts(b)
        if not alts: fail(f"{where} {k} sem resposta")
        if k == "E": return {"tipo": "erro", "frase": a, "resposta": alts, "explica": explica}
        return {"tipo": "traduzir", "pt": a, "resposta": alts, "explica": explica}

def secs(v, where):
    m = re.match(r"^(\d+):(\d{2}(?:\.\d+)?)$", v.strip())
    if not m: fail(f"{where} tempo inválido: {v}")
    return round(int(m.group(1)) * 60 + float(m.group(2)), 2)

SEM_CORTE = set()            # tempos das pausas que não cortam a legenda (zerado a cada aula)

def build_parada(v, where):
    parts = [p.strip() for p in v.split("|")]
    if len(parts) != 3 or " > " not in parts[0]: fail(f"{where} Q precisa de 'pausa > resposta | pergunta {{...}} | explicação'")
    livre = parts[0].startswith("~")
    a, b = [secs(x, where) for x in parts[0].lstrip("~").split(" > ")]
    if b <= a: fail(f"{where} Q: a resposta precisa vir depois da pausa")
    e = build_ex("M", parts[1] + " | " + parts[2], where)
    if livre: SEM_CORTE.add(a)
    return {"t": a, "fim": b, "frase": e["frase"], "opcoes": e["opcoes"], "resposta": e["resposta"], "explica": e["explica"]}

def gravar_arquivos(arquivos):
    """Grava tudo o que o build gerou, só depois de todas as validações. Cada arquivo vai para um
    temporário e é trocado de uma vez (os.replace): um arquivo nunca fica pela metade."""
    import os
    tmps = []
    for caminho, conteudo in arquivos:
        caminho.parent.mkdir(parents=True, exist_ok=True)
        tmp = caminho.with_name(caminho.name + ".tmp")
        tmp.write_text(conteudo, encoding="utf-8")
        tmps.append((tmp, caminho))
    for tmp, caminho in tmps:
        os.replace(tmp, caminho)


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if len(argv) < 1: fail("informe o CSV da planilha")
    rows = list(csv.DictReader(open(argv[0], encoding="utf-8-sig")))
    arquivos = []                     # (caminho, conteúdo): nada é gravado antes de tudo validar
    if len(rows) != 148: print(f"aviso: {len(rows)} aulas na planilha")
    blocks = parse_blocks()
    ids = ler_ids()
    aulas, faltando, usados = [], [], []
    livres = {}
    for r in rows:
        num = int(r["Nº Aula"])
        vid = re.search(r"v=([\w-]{11})", r["Link YouTube"])
        if not vid: fail(f"aula {num}: link do YouTube inválido")
        n = ids.get(vid.group(1))                      # id permanente: é nele que o progresso do aluno fica preso
        if not n: fail(f"aula {num}: vídeo {vid.group(1)} sem id em conteudo/ids-aulas.tsv (use um id novo, nunca um que já existiu)")
        usados.append(n); b = blocks.get(n)
        if not b: faltando.append(num); continue
        where = f"aula {num}, id {n} ({b['_src']})"
        for k in "CARPXF":
            if k not in b: fail(f"{where} sem campo {k}")
        if not (b["L"] and b["M"] and b["E"] and b["T"]): fail(f"{where} precisa de pelo menos 1 L, M, E e T")
        ex = [e.strip() for e in b["X"].split("|")]
        if len(ex) != 4: fail(f"{where} X precisa de 4 exemplos (tem {len(ex)})")
        pal = ex[1].split()
        if not 3 <= len(pal) <= 11: fail(f"{where} exemplo 2 precisa de 3 a 11 palavras para montar a frase")
        regra = [[p.strip() for p in item.split(" = ", 1)] if " = " in item else ["Nota", item.strip()] for item in b["R"].split(" ; ")]   # item sem " = " vira uma nota
        if any(len(x) != 2 for x in regra): fail(f"{where} R mal formado")
        pron = [dict(zip(("en", "pt"), [p.strip() for p in item.split(" = ", 1)])) for item in b["P"].split(" ; ")]
        if any(len(p) != 2 for p in pron): fail(f"{where} P mal formado")
        L = [build_ex("L", v, where) for v in b["L"]]; M = [build_ex("M", v, where) for v in b["M"]]
        E = [build_ex("E", v, where) for v in b["E"]]; T = [build_ex("T", v, where) for v in b["T"]]
        yy = [e.strip() for e in b["Y"].split("|")] if "Y" in b else []
        if "Y" in b and len(yy) != 4: fail(f"{where} Y precisa de 4 traduções (tem {len(yy)})")
        nucleo = [L[0], M[0],
                  {"tipo": "ordem", "palavras": pal, "explica": "Frase-modelo da aula. Repita em voz alta na etapa Falar."},
                  E[0], T[0],
                  {"tipo": "ditado", "en": ex[3], "explica": "Exemplo-chave da aula: ouça de novo e repare em cada palavra."}]
        if yy: nucleo[2]["trad"] = yy[1]; nucleo[5]["trad"] = yy[3]
        extras = L[1:] + M[1:] + E[1:] + T[1:]
        SEM_CORTE.clear()
        paradas = [build_parada(v, where) for v in b["Q"]]
        livres[n] = set(SEM_CORTE)
        if any(paradas[i]["t"] >= paradas[i + 1]["t"] for i in range(len(paradas) - 1)): fail(f"{where} Q fora de ordem")
        ponto = int(r["Ponto do Cômodo & Âncora Visual"].split(".")[0])
        sem = int(re.match(r"\s*(\d+)", r["Ambiente do Palácio"]).group(1))   # no app, "semana" é o ambiente (1 a 8)
        amb = AMBIENTES[sem - 1]
        k = r.get("Transcrição (Resumo Estruturado / Foco Falado)", "").strip()
        transc = bool(k)
        canal = r["Canal"].strip()
        titulo = re.sub(r"^m\s+", "", r["Conteúdo / Tópico"].strip())
        aulas.append({
            "id": n, "num": num, "dia": int(r["Dia"]), "semana": sem, "ponto": ponto, "movel": amb["locais"][ponto - 1],
            "titulo": titulo, "video": {"id": vid.group(1), "canal": canal, "nome": titulo, "duracao": r["Duração"].strip(), "nivel": r["Nível"].strip()},
            "fonte": "transcricao" if transc else "tema", "foco": r["Guia de Estudo & Foco Prático"].strip(),
            "cena": b["C"], "ancoras": [a.strip() for a in b["A"].split(" ; ")],
            "regra": regra, "pronuncia": pron, "exemplos": ex,
            "exercicios": nucleo + extras, "tarefa": b["F"],
        })
        if yy: aulas[-1]["exemplos_pt"] = yy
        if paradas: aulas[-1]["paradas"] = paradas
    # Legendas: uma vez por vídeo, com as pausas de TODAS as aulas que usam esse vídeo
    # (vários dias repetem o mesmo vídeo; o último não pode apagar os cortes do primeiro).
    por_video = {}
    for a in aulas: por_video.setdefault(a["video"]["id"], []).append(a)
    (ROOT / "data" / "legendas").mkdir(parents=True, exist_ok=True)
    conectada = build_conectada.compilar((ROOT / "conteudo" / "fala-conectada.txt").read_text(encoding="utf-8"), len(rows), ROOT / "data" / "ditados.json")
    for vid_id, grupo in por_video.items():
        src = [f for f in (ROOT / "legendas").glob(f"{vid_id}.*") if f.suffix in (".srt", ".vtt")]
        if not src: continue
        cuts = sorted({q["t"] for a in grupo for q in a.get("paradas", []) if q["t"] not in livres[a["id"]]})
        leg = build_legendas.convert(src[0], cuts, sorted({t for a in grupo for t in livres[a["id"]]}))
        tsv = ROOT / "legendas" / "pt" / f"{vid_id}.tsv"
        trad = tsv.exists()
        if trad:                                               # tradução: casada pelo texto em inglês da frase
            pt = dict(ln.split("\t", 1) for ln in tsv.read_text(encoding="utf-8").splitlines() if "\t" in ln)
            falta = [x[3] for x in leg if x[3] not in pt]
            if falta: print(f"aviso: vídeo {vid_id} (aulas {[a['id'] for a in grupo]}): {len(falta)} frases sem tradução (ex.: {falta[0][:50]})")
            for x in leg: x.insert(4, pt.get(x[3], ""))        # antes do [de, até], quando ele existe
        else:
            for x in leg:
                if len(x) > 4: x.insert(4, "")
        # "\\h" é espaço rígido do formato de legenda; só limpa depois de casar a tradução pelo texto original
        for x in leg: x[3] = " ".join(x[3].replace("\\h", " ").replace("\ufeff", "").split())
        leg = [x for x in leg if x[3]]
        arquivos.append((ROOT / "data" / "legendas" / f"{vid_id}.json", json.dumps(leg, ensure_ascii=False, separators=(",", ":"))))
        for a in grupo:
            a["video"]["legenda"] = True
            if trad: a["video"]["traducao"] = True
    # tradução dos exemplos-chave (conteudo/traducoes-pt.tsv: inglês<TAB>português — exemplos e frases dos exercícios)
    tsv_ex = ROOT / "conteudo" / "traducoes-pt.tsv"
    if tsv_ex.exists():
        tr = dict(ln.split("\t", 1) for ln in tsv_ex.read_text(encoding="utf-8").splitlines() if "\t" in ln)
        sem = [e for a in aulas for e in a["exemplos"] if e not in tr]
        if sem: print(f"aviso: {len(sem)} exemplos sem tradução (ex.: {sem[0][:50]})")
        for a in aulas: a["exemplos_pt"] = [tr.get(e, "") for e in a["exemplos"]]
        def chave(e):                                          # a frase em inglês que o exercício mostra
            t = e["tipo"]
            if t in ("lacuna", "escolha"): return e["frase"]
            if t == "erro": return e["resposta"][0]
            if t == "ordem": return " ".join(e["palavras"])
            if t == "ditado": return e["en"]
            return None                                        # traduzir já está em português
        sem_ex = 0
        for a in aulas:
            for e in a["exercicios"]:
                k = chave(e)
                if k is None: continue
                if k in tr: e["trad"] = tr[k]
                else: sem_ex += 1
        if sem_ex: print(f"aviso: {sem_ex} exercícios sem tradução")
    if len(set(usados)) != len(usados): fail("vídeo repetido na planilha: duas aulas ficariam com o mesmo id")
    if [a["num"] for a in aulas] != sorted({a["num"] for a in aulas}): fail("a coluna Nº Aula precisa estar em ordem e sem repetição")
    sobra = sorted(set(blocks) - set(usados))
    if sobra: fail(f"conteúdo para aulas que não existem na planilha: {sobra}")
    # identidade permanente das questões (conteudo/ids-questoes.tsv): veja scripts/ids_questoes.py
    registro_tsv = ROOT / "conteudo" / "ids-questoes.tsv"
    legado, registro = ids_questoes.aplicar(aulas, registro_tsv, gravar_registro=False)
    # durações dos vídeos (segundos) a partir da coluna "Duração" da planilha: assets/core/duracoes.js
    segs = {}
    for a in aulas:
        m = re.match(r"^(?:(\d+):)?(\d+):(\d{2})$", a["video"].get("duracao", ""))
        if m: segs[a["video"]["id"]] = int(m.group(1) or 0) * 3600 + int(m.group(2)) * 60 + int(m.group(3))
    dur = ('// Segundos por ID de vídeo, da coluna "Duração" da planilha. Gerado por scripts/build_curso.py.\n(function (root) {\n  const catalogo = '
           + json.dumps({"estimativas": {}, "segundos": dict(sorted(segs.items()))}, ensure_ascii=False, indent=2)
           + ';\n  if (typeof module === "object" && module.exports) module.exports = catalogo;\n  else root.Palacio.duracoes = catalogo;\n})(globalThis);\n')
    arquivos.append((ROOT / "assets" / "core" / "duracoes.js", dur))
    out = {"ambientes": AMBIENTES, "checkins": CHECKINS, "total": len(rows), "aulas": aulas, "legado": legado, "conectada": conectada}
    arquivos.append((ROOT / "data" / "curso.json", json.dumps(out, ensure_ascii=False, separators=(",", ":"))))
    arquivos.append((registro_tsv, ids_questoes.texto(registro)))
    gravar_arquivos(arquivos)
    print(f"ok: {len(aulas)} aulas com conteúdo; faltando: {len(faltando)}" + (f" (ex.: {faltando[:8]})" if faltando else ""))

if __name__ == "__main__":
    main()
