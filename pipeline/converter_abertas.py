"""Converte em múltipla escolha as perguntas abertas do jogo original (MANIFESTO §6 e §17, v0.97): desde 2026-11-29, o
jogo original só tem múltipla escolha, e as abertas são tratadas à parte. A pergunta ganha 3 distratores e vira
`multipla`, com o mesmo id, o mesmo enunciado e a mesma resposta, já conferidos pelo pipeline. As que não funcionam
como múltipla escolha continuam abertas, fora das metas, para o tratamento à parte.

Etapas de uma rodada, para cada redator (cada uma grava seu arquivo em trabalho/converter_abertas/<rodada>/ e é
pulada se ele já existe, como nas encomendas):
  1. distratores: o redator (Sonnet, esforço médio; ou Haiku, para comparar) decide se a pergunta funciona como
     múltipla escolha e escreve 3 distratores;
  2. conferência mecânica (Python): bc.erros_distratores descarta, bc.avisos_distratores manda para a crítica;
  3. prova às cegas, com dois testadores (Haiku e Sonnet, ambos em esforço baixo), que no piloto pegaram defeitos
     diferentes: cada um recebe o enunciado e as 4 alternativas embaralhadas, sem saber a certa, responde e aponta
     alternativas também defensáveis ou eliminadas pelo próprio enunciado. Os sinais dos dois se somam. Serve só
     para achar defeito, nunca para medir dificuldade;
  4. crítica das suspeitas (Sonnet, esforço médio, com os trechos das fontes): só as que a prova às cegas ou a
     conferência mecânica sinalizaram. Aprova, troca distratores ou mantém a pergunta aberta;
  5. relatório: trabalho/converter_abertas/<rodada>/relatorio.html, com os redatores lado a lado e o custo.
Nada vai ao banco até o comando `aplicar`.

Uso (na raiz do projeto):
    python pipeline/converter_abertas.py piloto                  # 100 abertas de texto sorteadas, Sonnet e Haiku
    python pipeline/converter_abertas.py piloto --n 40 --temas História
    python pipeline/converter_abertas.py rodar historia_01 --temas História --n 1400   # depois do piloto
    python pipeline/converter_abertas.py relatorio piloto        # refaz o relatório
    python pipeline/converter_abertas.py aplicar piloto --redator sonnet --simular   # mostra o que gravaria
    python pipeline/converter_abertas.py aplicar piloto --redator sonnet             # grava (autopiloto parado)
    python pipeline/converter_abertas.py tudo                    # todas as abertas de texto, tema a tema: converte,
                                                                 # aplica, exporta para o app e faz um commit por tema

O `tudo` segura a trava do autopiloto (os dois gravam o banco inteiro), espera a cota renovar quando ela acaba, como o
autopiloto, e para entre um tema e outro se existir o arquivo pipeline/PARAR. Para rodar fora da conversa:
    powershell -ExecutionPolicy Bypass -File pipeline/iniciar_conversao.ps1

Faixas: A = resposta de até 4 palavras, sem "ou", barra ou parênteses, e ângulo diferente de `causa`; B = as demais,
em que a conversão é mais arriscada. As com áudio, as exclusivas e as já convertidas ficam de fora.

Figuras (--figuras, em piloto, rodar e tudo): as abertas com figura, com prompts próprios (converter_figuras.md,
prova_cega_figuras.md, criticar_distratores_figuras.md). O redator e os testadores abrem cada imagem; o redator recebe
como candidatos as respostas de outras perguntas com figura de mesmo enunciado ou do mesmo subtema e ângulo, e escreve
distratores visualmente parecidos; o crítico não vê a imagem, mas sabe o que ela mostra (a âncora). Lotes de 12.
    python pipeline/converter_abertas.py piloto --figuras --n 24 --redatores sonnet
    python pipeline/converter_abertas.py tudo --figuras
"""

import argparse
import atexit
import concurrent.futures as cf
import html
import json
import os
import random
import re
import subprocess
import sys
import time
from collections import Counter, defaultdict

sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)

import banco as bc  # noqa: E402
import claude_cli  # noqa: E402
import fontes  # noqa: E402
from autopiloto import PARAR, SINAIS_COTA, TRAVA, espera_da_cota, trava  # noqa: E402
from claude_cli import ErroClaude, chamar  # noqa: E402
from comum import (BANCO_DIR, ESQUEMAS_DIR, LOG_DIR, PIPELINE, PROMPTS_DIR, RAIZ, TRABALHO_DIR, carregar_canon,  # noqa: E402
                   gravar_json, gravar_texto, ler_json, ler_texto, normalizar, preencher, registrar_log, slug)

PASTA = TRABALHO_DIR / "converter_abertas"
# {id: motivo} das abertas que não funcionam como múltipla escolha (recusadas pelo redator ou pelo crítico numa rodada
# aplicada): continuam abertas, para o tratamento à parte, e as rodadas seguintes não as pegam de novo.
RECUSADAS = PASTA / "recusadas.json"
ROTULO = "converter_abertas"
REDATOR = {"sonnet": ("sonnet", "medium"), "haiku": ("haiku", "medium")}
# Testadores da prova às cegas. No piloto (2026-11-29), o Sonnet pegou quase todas as alternativas eliminadas por uma
# pista do enunciado, que o Haiku deixava passar, e o Haiku pegou alternativas absurdas ou também defensáveis.
PROVADORES = {"haiku": ("haiku", "low"), "sonnet": ("sonnet", "low")}
# Nas figuras, só o Haiku: no piloto de figuras (2026-11-29), o Sonnet, que custava quase um terço da rodada por abrir
# as imagens, não pegou nada que o Haiku não pegasse.
PROVADORES_FIGURAS = {"haiku": ("haiku", "low")}
CRITICO = ("sonnet", "medium")
TAM_LOTE = {"distratores": 50, "prova": 50, "critica": 25}
TAM_LOTE_FIGURAS = {"distratores": 12, "prova": 12, "critica": 25}   # o redator e os testadores abrem cada imagem
FIGURAS = False    # --figuras: converte as abertas com figura, e não as de texto
IMAGENS = BANCO_DIR / "imagens"
PROMPTS = {False: {"distratores": "converter_abertas.md", "prova": "prova_cega.md", "critica": "criticar_distratores.md"},
           True: {"distratores": "converter_figuras.md", "prova": "prova_cega_figuras.md",
                  "critica": "criticar_distratores_figuras.md"}}
TEMPO_LIMITE = 1800
PARALELO = 3       # chamadas ao Claude ao mesmo tempo, dentro de cada etapa (--paralelo)
MAX_FALHAS = 3     # falhas que não são de cota antes de desistir de uma chamada
LETRAS = "ABCD"
_info = {}   # id -> tema, subtema e ângulo, para o relatório (preenchido por main, a partir do banco)


# ---------------------------------------------------------------- seleção

def faixa(p):
    r = p["resposta"]
    if p["angulo"] == "causa" or len(r.split()) > 4 or re.search(r"\(|\bou\b|/|;", r, re.I):
        return "B"
    return "A"


def candidatas(banco):
    """Abertas do jogo original (de texto, ou com figura com --figuras), sem áudio, ainda sem distratores e fora das
    recusadas."""
    recusadas = ler_json(RECUSADAS, {})
    return [p for p in banco.perguntas
            if p["tipo"] == "aberta" and not p.get("exclusiva") and "audio" not in p and ("imagem" in p) == FIGURAS
            and not p.get("distratores") and p["id"] not in recusadas]


_candidatos = {}


def preparar_candidatos(banco):
    """Índices das respostas das perguntas com figura do jogo original, por enunciado e por subtema e ângulo."""
    por_enunciado, por_assunto = defaultdict(list), defaultdict(list)
    for q in banco.perguntas:
        if "imagem" in q and not q.get("exclusiva"):
            por_enunciado[normalizar(q["pergunta"])].append(q["resposta"])
            por_assunto[(q["subtema"], q["angulo"])].append(q["resposta"])
    _candidatos.update(enunciado=por_enunciado, assunto=por_assunto)


def candidatos_de(p, limite=15):
    """Até `limite` respostas de outras perguntas com figura: primeiro as de mesmo enunciado ("De que país é esta
    bandeira?"), depois as do mesmo subtema e ângulo, cada grupo embaralhado pelo id da pergunta."""
    rnd = random.Random(p["id"])
    vistos, saida = {normalizar(p["resposta"])}, []
    for grupo in (_candidatos["enunciado"][normalizar(p["pergunta"])], _candidatos["assunto"][(p["subtema"], p["angulo"])]):
        grupo = list(dict.fromkeys(grupo))
        rnd.shuffle(grupo)
        for r in grupo:
            if normalizar(r) not in vistos and len(saida) < limite:
                vistos.add(normalizar(r))
                saida.append(r)
    return saida


def figura(p):
    """O que o redator e os testadores precisam saber da figura: o caminho da imagem e se ela é uma silhueta."""
    return {"imagem": str(IMAGENS / p["imagem"]["arquivo"]), "silhueta": "revelacao" in p["imagem"]}


def chamar_etapa(prompt, esquema, modelo, esforco):
    """chamar_com_espera, com a ferramenta Read e a pasta das imagens quando a rodada é de figuras."""
    extra = {"ferramentas": ["Read"], "diretorios": [IMAGENS]} if FIGURAS else {}
    return chamar_com_espera(prompt, esquema, modelo, esforco, tempo_limite=TEMPO_LIMITE, **extra)


def selecionar(banco, n, temas, faixas, amostra, semente):
    """Até n candidatas, divididas igualmente entre os temas, com um quarto da faixa B quando as duas faixas são
    pedidas. Com `amostra`, sorteadas (de forma repetível pela semente); sem, na ordem do banco."""
    por_tema = defaultdict(lambda: defaultdict(list))
    for p in candidatas(banco):
        if (not temas or p["tema"] in temas) and faixa(p) in faixas:
            por_tema[p["tema"]][faixa(p)].append(p)
    rnd = random.Random(semente)
    ts = sorted(por_tema)
    escolhidas = []
    for i, t in enumerate(ts):
        k = n // len(ts) + (1 if i < n % len(ts) else 0)
        cotas = {"A": k, "B": 0}
        if set(faixas) == {"A", "B"}:
            cotas = {"A": k - round(k / 4), "B": round(k / 4)}
        elif faixas == ["B"]:
            cotas = {"A": 0, "B": k}
        for f, q in cotas.items():
            pool = por_tema[t][f]
            escolhidas += rnd.sample(pool, min(q, len(pool))) if amostra else pool[:q]
    return sorted(escolhidas, key=lambda p: (p["tema"], p["subtema"], p["id"]))


def lotes(itens, tamanho):
    return [itens[k:k + tamanho] for k in range(0, len(itens), tamanho)]


def em_paralelo(funcao, tarefas):
    """funcao(*t) para cada tarefa, até PARALELO de cada vez; os resultados vêm na ordem das tarefas."""
    if PARALELO <= 1 or len(tarefas) <= 1:
        return [funcao(*t) for t in tarefas]
    with cf.ThreadPoolExecutor(PARALELO) as ex:
        return list(ex.map(lambda t: funcao(*t), tarefas))


def chamar_com_espera(*args, **kwargs):
    """chamar, esperando a cota renovar quando ela acaba (como o autopiloto) e tentando de novo, até MAX_FALHAS vezes,
    nas outras falhas."""
    falhas = 0
    while True:
        try:
            return chamar(*args, **kwargs)
        except ErroClaude as e:
            msg = str(e)
            if SINAIS_COTA.search(msg):
                espera = espera_da_cota(msg)
                print(f"  cota esgotada; esperando {espera // 60} min…", flush=True)
                time.sleep(espera)
                continue
            falhas += 1
            if falhas >= MAX_FALHAS:
                raise
            print(f"  falha ({msg[:150]}); nova tentativa em 1 min…", flush=True)
            time.sleep(60)


# ---------------------------------------------------------------- chamadas

def _contexto(rodada, etapa):
    claude_cli.contexto.update(encomenda=f"{ROTULO}_{rodada}", etapa=etapa)


def pedir_distratores(arq, lote, banco, redator, rodada):
    """{id: {converter, motivo, distratores}} do redator para um lote."""
    feito = ler_json(arq)
    if feito is None or feito.get("ids") != [p["id"] for p in lote]:
        itens = []
        for i, p in enumerate(lote, 1):
            a = banco.ancora_por_id.get(banco.resolver(p["ancora"]) or p["ancora"], {})
            e = {"indice": i, "tema": p["tema"], "subtema": p["subtema"],
                 "ancora": {"nome": a.get("nome", ""), "descricao": a.get("descricao", "")},
                 "angulo": p["angulo"], "pergunta": p["pergunta"], "resposta": p["resposta"]}
            if FIGURAS:
                e.update(figura(p), candidatos=candidatos_de(p))
            itens.append(e)
        prompt = preencher(ler_texto(PROMPTS_DIR / PROMPTS[FIGURAS]["distratores"]),
                           lote=json.dumps(itens, ensure_ascii=False, indent=2))
        _contexto(rodada, f"distratores_{redator}")
        saida = chamar_etapa(prompt, ler_json(ESQUEMAS_DIR / "saida_converter_abertas.json"), *REDATOR[redator])
        feito = {"ids": [p["id"] for p in lote], "itens": saida["itens"]}
        gravar_json(arq, feito)
    por_indice = {a["indice"]: a for a in feito["itens"]}
    return {pid: por_indice[i] for i, pid in enumerate(feito["ids"], 1) if i in por_indice}


def alternativas(q):
    """As quatro alternativas em ordem embaralhada pelo id (a mesma em toda execução) e a letra da certa."""
    opcoes = [q["resposta"], *q["distratores"]]
    random.Random(q["id"]).shuffle(opcoes)
    return dict(zip(LETRAS, opcoes)), LETRAS[opcoes.index(q["resposta"])]


def prova_cega(arq, lote, rodada, rotulo, provador):
    """{id: {escolha, defensaveis, eliminaveis, comentario, alternativas, certa}} de um testador para um lote."""
    feito = ler_json(arq)
    if feito is None or feito.get("ids") != [q["id"] for q in lote] or \
            feito.get("distratores") != [q["distratores"] for q in lote]:
        itens = []
        for i, q in enumerate(lote, 1):
            alts, _ = alternativas(q)
            e = {"indice": i, "tema": q["tema"], "pergunta": q["pergunta"], "alternativas": alts}
            if FIGURAS:
                e.update(figura(q))
            itens.append(e)
        prompt = preencher(ler_texto(PROMPTS_DIR / PROMPTS[FIGURAS]["prova"]),
                           lote=json.dumps(itens, ensure_ascii=False, indent=2))
        _contexto(rodada, f"prova_{provador}_{rotulo}")
        saida = chamar_etapa(prompt, ler_json(ESQUEMAS_DIR / "saida_prova_cega.json"), *{**PROVADORES, **PROVADORES_FIGURAS}[provador])
        feito = {"ids": [q["id"] for q in lote], "distratores": [q["distratores"] for q in lote], "itens": saida["itens"]}
        gravar_json(arq, feito)
    por_indice = {a["indice"]: a for a in feito["itens"]}
    resultado = {}
    for i, q in enumerate(lote, 1):
        if i in por_indice:
            alts, certa = alternativas(q)
            resultado[q["id"]] = {**por_indice[i], "alternativas": alts, "certa": certa}
    return resultado


def sinais_da_prova(pr, provador):
    """O que, na prova às cegas de um testador, manda a pergunta para a crítica."""
    if pr is None:
        return [f"{provador}: sem prova às cegas"]
    alts, certa = pr["alternativas"], pr["certa"]
    sinais = []
    if pr["escolha"] != certa:
        sinais.append(f"{provador} escolheu «{alts[pr['escolha']]}»")
    outras = [x for x in pr["defensaveis"] if x != pr["escolha"]]
    if outras:
        sinais.append(f"também defensável para o {provador}: " + ", ".join(f"«{alts[x]}»" for x in outras))
    if pr["eliminaveis"]:
        sinais.append(f"eliminada pelo enunciado, para o {provador}: " + ", ".join(f"«{alts[x]}»" for x in pr["eliminaveis"]))
    return sinais


def criticar(arq, arq_fontes, lote, estado, banco, rodada, rotulo):
    """{id: {decisao, motivo, distratores}} do crítico para as suspeitas de um lote."""
    feito = ler_json(arq)
    if feito is None or feito.get("ids") != [q["id"] for q in lote] or \
            feito.get("distratores") != [q["distratores"] for q in lote]:
        para_trechos = []
        for q in lote:
            a = banco.ancora_por_id.get(banco.resolver(q["ancora"]) or q["ancora"], {})
            # Os distratores entram junto da resposta na escolha dos trechos, para o crítico ver se a fonte fala deles.
            para_trechos.append({"_indice": q["id"], "fonte": q["fonte"], "pergunta": q["pergunta"],
                                 "resposta": " ".join([q["resposta"], *q["distratores"]]),
                                 "_ancora": {"nome": a.get("nome", ""), "variantes": a.get("variantes", [])}})
        trechos = fontes.trechos_do_lote(para_trechos, arq_fontes)
        itens = []
        for i, q in enumerate(lote, 1):
            a = banco.ancora_por_id.get(banco.resolver(q["ancora"]) or q["ancora"], {})
            provas = [pr for pr in (estado[q["id"]].get("prova") or {}).values() if pr]
            # Na figura, a âncora é o que a imagem mostra (MANIFESTO §6), e o crítico, que não a vê, sabe disso.
            itens.append({"indice": i, "tema": q["tema"], "subtema": q["subtema"],
                          ("mostra" if FIGURAS else "ancora"): {"nome": a.get("nome", ""), "descricao": a.get("descricao", "")},
                          "pergunta": q["pergunta"], "resposta": q["resposta"], "distratores": q["distratores"],
                          "prova_cega": [{"escolheu": pr["alternativas"][pr["escolha"]],
                                          "tambem_defensaveis": [pr["alternativas"][x] for x in pr["defensaveis"]],
                                          "eliminadas_pelo_enunciado": [pr["alternativas"][x] for x in pr["eliminaveis"]],
                                          "comentario": pr["comentario"]} for pr in provas],
                          "avisos": estado[q["id"]].get("avisos", []),
                          "trechos": trechos.get(q["id"], [])})
        prompt = preencher(ler_texto(PROMPTS_DIR / PROMPTS[FIGURAS]["critica"]),
                           lote=json.dumps(itens, ensure_ascii=False, indent=2))
        _contexto(rodada, f"critica_{rotulo}")
        saida = chamar_com_espera(prompt, ler_json(ESQUEMAS_DIR / "saida_criticar_distratores.json"), *CRITICO,
                       tempo_limite=TEMPO_LIMITE)
        feito = {"ids": [q["id"] for q in lote], "distratores": [q["distratores"] for q in lote],
                 "avaliacoes": saida["avaliacoes"]}
        gravar_json(arq, feito)
    por_indice = {a["indice"]: a for a in feito["avaliacoes"]}
    return {pid: por_indice[i] for i, pid in enumerate(feito["ids"], 1) if i in por_indice}


# ---------------------------------------------------------------- rodada

def rodar_redator(rodada, redator, ps, banco):
    """Roda as etapas 1 a 4 de um redator e grava resultado_<redator>.json: {id: estado da pergunta}, em que
    `final` é [situação, motivo] e a situação é convertida, recusada (pelo redator), mantida (pelo crítico),
    invalida (conferência mecânica) ou sem_resposta."""
    pasta = PASTA / rodada
    if FIGURAS:
        preparar_candidatos(banco)
    print(f"\n[{redator}] 1. distratores ({len(ps)} perguntas)…", flush=True)
    red = {}
    for r in em_paralelo(pedir_distratores, [(pasta / f"1_{redator}_{k:02d}.json", lote, banco, redator, rodada)
                                             for k, lote in enumerate(lotes(ps, (TAM_LOTE_FIGURAS if FIGURAS else TAM_LOTE)["distratores"]), 1)]):
        red.update(r)

    estado, convertiveis = {}, []
    for p in ps:
        a = red.get(p["id"])
        e = estado[p["id"]] = {"redator": a}
        if a is None:
            e["final"] = ["sem_resposta", "o redator não devolveu esta pergunta"]
        elif not a["converter"]:
            e["final"] = ["recusada", a["motivo"]]
        else:
            q = {**p, "distratores": [d.strip() for d in a["distratores"]]}
            erros = bc.erros_distratores(q)
            if erros:
                e["final"] = ["invalida", "; ".join(erros)]
            else:
                e["avisos"] = bc.avisos_distratores(q)
                convertiveis.append(q)

    provadores = PROVADORES_FIGURAS if FIGURAS else PROVADORES
    print(f"[{redator}] 3. prova às cegas ({len(convertiveis)} perguntas, {len(provadores)} testador(es))…", flush=True)
    prova = {t: {} for t in provadores}
    for t in provadores:
        for r in em_paralelo(prova_cega, [(pasta / f"2_{redator}_prova_{t}_{k:02d}.json", lote, rodada, redator, t)
                                          for k, lote in enumerate(lotes(convertiveis, (TAM_LOTE_FIGURAS if FIGURAS else TAM_LOTE)["prova"]), 1)]):
            prova[t].update(r)
    suspeitas = []
    for q in convertiveis:
        e = estado[q["id"]]
        e["prova"] = {t: prova[t].get(q["id"]) for t in provadores}
        e["sinais"] = [z for t in provadores for z in sinais_da_prova(e["prova"][t], t)] + e["avisos"]
        if e["sinais"]:
            suspeitas.append(q)
        else:
            e["final"], e["distratores"] = ["convertida", "passou na prova às cegas"], q["distratores"]

    print(f"[{redator}] 4. crítica das suspeitas ({len(suspeitas)} perguntas)…", flush=True)
    critica = {}
    # Um arquivo de trechos por lote: os lotes rodam em paralelo.
    for r in em_paralelo(criticar, [(pasta / f"3_{redator}_critica_{k:02d}.json", pasta / f"3_{redator}_fontes_{k:02d}.json",
                                     lote, estado, banco, rodada, redator)
                                    for k, lote in enumerate(lotes(suspeitas, (TAM_LOTE_FIGURAS if FIGURAS else TAM_LOTE)["critica"]), 1)]):
        critica.update(r)
    for q in suspeitas:
        e, c = estado[q["id"]], critica.get(q["id"])
        e["critica"] = c
        if c is None:
            e["final"] = ["sem_resposta", "o crítico não devolveu esta pergunta"]
        elif c["decisao"] == "manter_aberta":
            e["final"] = ["mantida", c["motivo"]]
        elif c["decisao"] == "aprovar":
            e["final"], e["distratores"] = ["convertida", "crítico aprovou: " + c["motivo"]], q["distratores"]
        else:
            novos = [d.strip() for d in c.get("distratores") or []]
            erros = bc.erros_distratores({**q, "distratores": novos})
            if erros:
                e["final"] = ["invalida", "troca do crítico com defeito: " + "; ".join(erros)]
            else:
                e["final"], e["distratores"] = ["convertida", "crítico trocou: " + c["motivo"]], novos
    gravar_json(pasta / f"resultado_{redator}.json", estado)
    contagem = Counter(e["final"][0] for e in estado.values())
    print(f"[{redator}] " + ", ".join(f"{k}: {v}" for k, v in contagem.most_common()), flush=True)
    return estado


def rodar(rodada, n, temas, faixas, redatores, amostra):
    pasta = PASTA / rodada
    pasta.mkdir(parents=True, exist_ok=True)
    banco = bc.Banco()
    sel = ler_json(pasta / "selecao.json")
    if sel is None:
        ps = selecionar(banco, n, temas, faixas, amostra, semente=rodada)
        sel = {"parametros": {"n": n, "temas": temas, "faixas": faixas, "amostra": amostra},
               "perguntas": [{"id": p["id"], "faixa": faixa(p), "pergunta": p["pergunta"], "resposta": p["resposta"]}
                             for p in ps]}
        gravar_json(pasta / "selecao.json", sel)
    por_id = {p["id"]: p for p in banco.perguntas}
    ps = [por_id[x["id"]] for x in sel["perguntas"] if x["id"] in por_id]
    print(f"Rodada {rodada}: {len(ps)} perguntas "
          f"({', '.join(f'{k}: {v}' for k, v in sorted(Counter(x['faixa'] for x in sel['perguntas']).items()))}).")
    for r in redatores:
        rodar_redator(rodada, r, ps, banco)
    gerar_relatorio(rodada)


# ---------------------------------------------------------------- relatório

def custos(rodada):
    """{etapa: (chamadas, US$ equivalente)} das chamadas desta rodada em log/consumo.jsonl."""
    soma = defaultdict(lambda: [0, 0.0])
    arq = LOG_DIR / "consumo.jsonl"
    if arq.exists():
        for linha in open(arq, encoding="utf-8"):
            try:
                r = json.loads(linha)
            except json.JSONDecodeError:
                continue
            if r.get("encomenda") == f"{ROTULO}_{rodada}":
                soma[r.get("etapa", "?")][0] += 1
                soma[r.get("etapa", "?")][1] += r.get("custo_api_usd") or 0
    return dict(soma)


ROTULOS = {"convertida": "convertida", "recusada": "recusada pelo redator", "mantida": "mantida aberta pelo crítico",
           "invalida": "distratores inválidos", "sem_resposta": "sem resposta"}


def gerar_relatorio(rodada):
    pasta = PASTA / rodada
    sel = ler_json(pasta / "selecao.json")
    redatores = [r for r in REDATOR if (pasta / f"resultado_{r}.json").exists()]
    res = {r: ler_json(pasta / f"resultado_{r}.json") for r in redatores}
    gasto = custos(rodada)
    e = html.escape
    total = len(sel["perguntas"])

    linhas_resumo = []
    for r in redatores:
        c = Counter(x["final"][0] for x in res[r].values())
        via = Counter(("prova" if not x.get("critica") else x["critica"]["decisao"]) for x in res[r].values()
                      if x["final"][0] == "convertida")
        suspeitas = sum(1 for x in res[r].values() if x.get("sinais"))
        custo = sum(v[1] for k, v in gasto.items() if k.endswith(f"_{r}"))
        conv = c["convertida"]
        linhas_resumo.append(
            f"<tr><th>{e(r)}</th><td>{conv} de {total} ({conv / total:.0%})</td>"
            f"<td>{via['prova']} / {via['aprovar']} / {via['trocar']}</td><td>{c['recusada']}</td><td>{c['mantida']}</td>"
            f"<td>{c['invalida'] + c['sem_resposta']}</td><td>{suspeitas}</td>"
            f"<td>US$ {custo:.2f}<br><small>{(100 * custo / conv if conv else 0):.2f}¢ por convertida</small></td></tr>")
    linhas_custo = "".join(f"<tr><th>{e(k)}</th><td>{v[0]}</td><td>US$ {v[1]:.3f}</td></tr>" for k, v in sorted(gasto.items()))

    cartoes = []
    for x in sel["perguntas"]:
        colunas = []
        situacoes = set()
        for r in redatores:
            s = res[r].get(x["id"])
            if s is None:
                continue
            sit = s["final"][0]
            situacoes.add(sit)
            ds = s.get("distratores") or (s.get("redator") or {}).get("distratores") or []
            trocou = s.get("critica") and s["critica"]["decisao"] == "trocar" and s.get("distratores")
            antes = ""
            if trocou:
                antes = f"<p class='antes'>antes: {e(' · '.join(s['redator']['distratores']))}</p>"
            prova = ""
            if s.get("sinais"):
                prova = "<ul class='sinais'>" + "".join(f"<li>{e(z)}</li>" for z in s["sinais"]) + "</ul>"
            critica = ""
            if s.get("critica"):
                critica = f"<p class='critica'><b>crítico ({e(s['critica']['decisao'])}):</b> {e(s['critica']['motivo'])}</p>"
            red = s.get("redator") or {}
            colunas.append(
                f"<div class='col'><h4>{e(r)} <span class='sit {sit}'>{e(ROTULOS.get(sit, sit))}</span></h4>"
                f"<p class='alts'><span class='certa'>{e(x['resposta'])}</span>"
                + "".join(f"<span>{e(d)}</span>" for d in ds) + "</p>" + antes
                + f"<p class='motivo'>redator: {e(red.get('motivo', ''))}</p>" + prova + critica
                + (f"<p class='motivo'>{e(s['final'][1])}</p>" if sit in ("invalida", "sem_resposta") else "")
                + "</div>")
        info = _info.get(x["id"], {})
        cartoes.append(
            f"<article data-sit='{' '.join(sorted(situacoes))}' data-diverge='{int(len(situacoes) > 1)}'>"
            f"<header><span class='id'>{e(x['id'])}</span> {e(info.get('tema', ''))} › {e(info.get('subtema', ''))}"
            f" · {e(info.get('angulo', ''))} · faixa {e(x['faixa'])}</header>"
            + (f"<img class='fig' loading='lazy' alt='' src='../../../banco/imagens/{e(info['imagem'])}'>" if info.get("imagem") else "")
            + f"<p class='pergunta'>{e(x['pergunta'])}</p>"
            f"<div class='cols'>{''.join(colunas)}</div></article>")

    pagina = PAGINA.format(rodada=e(rodada), total=total, resumo="".join(linhas_resumo), custos=linhas_custo,
                           cartoes="\n".join(cartoes))
    gravar_texto(pasta / "relatorio.html", pagina)
    print(f"\nRelatório: {pasta / 'relatorio.html'}")


PAGINA = """<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Conversão das abertas · {rodada}</title>
<style>
  :root {{ color-scheme: light dark; --fundo:#f6f5f2; --cartao:#fff; --texto:#1d1d1b; --suave:#6b6a66; --linha:#e2e0da;
          --certa:#1f7a3a; --certa-fundo:#e3f3e7; --alerta:#9a5b00; --ruim:#a8322b; }}
  @media (prefers-color-scheme: dark) {{ :root {{ --fundo:#161614; --cartao:#21211f; --texto:#ecebe7; --suave:#a3a29d;
          --linha:#34332f; --certa:#7fd497; --certa-fundo:#1d3324; --alerta:#e0a54a; --ruim:#ef8a82; }} }}
  body {{ margin:0; font:15px/1.5 system-ui, sans-serif; background:var(--fundo); color:var(--texto); }}
  main {{ max-width:1100px; margin:0 auto; padding:24px 16px 64px; }}
  h1 {{ font-size:22px; margin:0 0 4px; }} h2 {{ font-size:17px; margin:28px 0 8px; }}
  .sub {{ color:var(--suave); margin:0 0 16px; }}
  table {{ border-collapse:collapse; background:var(--cartao); border:1px solid var(--linha); font-variant-numeric:tabular-nums; }}
  th, td {{ padding:6px 10px; border-bottom:1px solid var(--linha); text-align:left; vertical-align:top; }}
  thead th {{ font-weight:600; color:var(--suave); font-size:13px; }}
  .filtros {{ display:flex; gap:8px; flex-wrap:wrap; margin:12px 0; }}
  .filtros button {{ font:inherit; padding:4px 10px; border:1px solid var(--linha); background:var(--cartao); color:var(--texto);
                     border-radius:6px; cursor:pointer; }}
  .filtros button[aria-pressed=true] {{ border-color:var(--texto); font-weight:600; }}
  article {{ background:var(--cartao); border:1px solid var(--linha); border-radius:8px; padding:12px 14px; margin:10px 0; }}
  article header {{ font-size:13px; color:var(--suave); }} .id {{ font-family:ui-monospace, monospace; }}
  .pergunta {{ font-size:16px; margin:6px 0 10px; }}
  .fig {{ display:block; max-width:260px; max-height:200px; margin:8px 0 0; border-radius:4px; background:#fff; }}
  .cols {{ display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:12px; }}
  .col {{ border-top:1px solid var(--linha); padding-top:8px; }}
  .col h4 {{ margin:0 0 6px; font-size:14px; }}
  .sit {{ font-weight:500; font-size:12px; padding:1px 6px; border-radius:4px; border:1px solid var(--linha); margin-left:4px; }}
  .sit.convertida {{ color:var(--certa); }} .sit.recusada, .sit.mantida {{ color:var(--alerta); }}
  .sit.invalida, .sit.sem_resposta {{ color:var(--ruim); }}
  .alts {{ display:flex; flex-wrap:wrap; gap:6px; margin:0 0 6px; }}
  .alts span {{ padding:2px 8px; border:1px solid var(--linha); border-radius:4px; }}
  .alts .certa {{ background:var(--certa-fundo); color:var(--certa); border-color:transparent; font-weight:600; }}
  .antes {{ font-size:13px; color:var(--suave); text-decoration:line-through; margin:0 0 6px; }}
  .motivo, .critica {{ font-size:13px; margin:4px 0; }} .motivo {{ color:var(--suave); }}
  .sinais {{ font-size:13px; color:var(--alerta); margin:4px 0; padding-left:18px; }}
</style></head>
<body><main>
<h1>Conversão das abertas em múltipla escolha · {rodada}</h1>
<p class="sub">{total} perguntas abertas. A resposta certa aparece em verde. O banco só muda com o comando <code>aplicar</code>.</p>
<h2>Resumo por redator</h2>
<table><thead><tr><th>Redator</th><th>Convertidas</th><th>via prova / crítico aprovou / crítico trocou</th>
<th>Recusadas pelo redator</th><th>Mantidas pelo crítico</th><th>Inválidas</th><th>Suspeitas</th><th>Custo equivalente</th></tr></thead>
<tbody>{resumo}</tbody></table>
<h2>Custo por etapa</h2>
<p class="sub">Todas as chamadas da rodada em log/consumo.jsonl, inclusive as refeitas.</p>
<table><thead><tr><th>Etapa</th><th>Chamadas</th><th>US$ equivalente</th></tr></thead><tbody>{custos}</tbody></table>
<h2>Perguntas</h2>
<div class="filtros" role="group" aria-label="Filtro">
  <button data-f="todas" aria-pressed="true">Todas</button>
  <button data-f="diverge" aria-pressed="false">Redatores divergem</button>
  <button data-f="convertida" aria-pressed="false">Convertidas</button>
  <button data-f="recusada" aria-pressed="false">Recusadas</button>
  <button data-f="mantida" aria-pressed="false">Mantidas pelo crítico</button>
</div>
{cartoes}
</main>
<script>
  const botoes = document.querySelectorAll(".filtros button");
  botoes.forEach(b => b.addEventListener("click", () => {{
    botoes.forEach(x => x.setAttribute("aria-pressed", x === b));
    const f = b.dataset.f;
    document.querySelectorAll("article").forEach(a => {{
      a.hidden = !(f === "todas" || (f === "diverge" ? a.dataset.diverge === "1" : a.dataset.sit.split(" ").includes(f)));
    }});
  }}));
</script>
</body></html>
"""


# ---------------------------------------------------------------- aplicação

def aplicar(rodada, redator, simular):
    if TRAVA.exists() and TRAVA.read_text().strip() != str(os.getpid()) and not simular:
        sys.exit(f"O autopiloto (ou outra conversão) está rodando ({TRAVA}): pare-o antes de gravar no banco.")
    pasta = PASTA / rodada
    estado = ler_json(pasta / f"resultado_{redator}.json")
    if estado is None:
        sys.exit(f"Sem resultado do redator {redator} na rodada {rodada}.")
    sel = {x["id"]: x for x in ler_json(pasta / "selecao.json")["perguntas"]}
    banco = bc.Banco()
    por_id = {p["id"]: p for p in banco.perguntas}
    recusadas = ler_json(RECUSADAS, {})
    contagem = Counter()
    log = (lambda *a, **k: None) if simular else registrar_log
    for pid, s in estado.items():
        p, antes = por_id.get(pid), sel.get(pid, {})
        if p is None or p["tipo"] != "aberta" or p.get("distratores"):
            contagem["fora (apagada, já com distratores ou não é mais aberta)"] += 1
            continue
        if p["pergunta"] != antes.get("pergunta") or p["resposta"] != antes.get("resposta"):
            contagem["fora (enunciado ou resposta mudou depois da rodada)"] += 1
            continue
        situacao, motivo = s["final"]
        if situacao == "convertida":
            # A pergunta vira `multipla`, com os distratores logo depois da resposta, como nas outras múltiplas.
            itens = [(c, "multipla" if c == "tipo" else v) for c, v in p.items()]
            k = [c for c, _ in itens].index("resposta") + 1
            itens.insert(k, ("distratores", s["distratores"]))
            p.clear()
            p.update(itens)
            contagem["convertida"] += 1
            log(ROTULO, "aplicar", "convertida", motivo, {"id": pid, "rodada": rodada, "redator": redator,
                                                          "distratores": s["distratores"]})
        elif situacao in ("recusada", "mantida"):
            recusadas[pid] = motivo
            contagem[f"{situacao} (vai para recusadas.json)"] += 1
            log(ROTULO, "aplicar", "recusada", motivo, {"id": pid, "rodada": rodada, "redator": redator})
        else:
            contagem[f"{situacao} (pode entrar numa rodada futura)"] += 1
    print(", ".join(f"{k}: {v}" for k, v in contagem.most_common()))
    if simular:
        print("Simulação: nada foi gravado.")
        return
    banco.salvar()
    gravar_json(RECUSADAS, recusadas)
    print(f"Banco gravado. Exporte para o app com: python app/exportar_perguntas.py")


# ---------------------------------------------------------------- tudo

def exportar_e_commitar(mensagem):
    """Exporta o banco para o app e faz um commit só com o banco de perguntas, a pasta da conversão e o
    perguntas.json do app (o resto da árvore de trabalho fica como está)."""
    subprocess.run([sys.executable, str(RAIZ / "app" / "exportar_perguntas.py")], cwd=RAIZ, capture_output=True)
    caminhos = ["pipeline/banco/perguntas.json", "pipeline/trabalho/converter_abertas", "app/public/perguntas.json"]
    subprocess.run(["git", "add", "--", *caminhos], cwd=RAIZ, capture_output=True)
    r = subprocess.run(["git", "commit", "-q", "-m", mensagem + "\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
                        "--", *caminhos], cwd=RAIZ, capture_output=True, text=True)
    return r.returncode == 0


def soltar_trava():
    if TRAVA.exists() and TRAVA.read_text().strip() == str(os.getpid()):
        TRAVA.unlink()


def esperar_processo(pid):
    """Espera o processo `pid` terminar (por exemplo, a conversão de texto, que segura a trava)."""
    while True:
        r = subprocess.run(["tasklist", "/FI", f"PID eq {pid}"], capture_output=True, text=True)
        if str(pid) not in r.stdout:
            return
        time.sleep(60)


def tudo(redator, temas):
    """Todas as abertas de texto (ou com figura, com --figuras), tema a tema (os de menos múltiplas primeiro): rodada
    texto_<tema> (ou figura_<tema>), aplicação, exportação e commit. Rodar de novo retoma de onde parou: cada lote já
    feito fica em trabalho/converter_abertas/."""
    trava()
    atexit.register(soltar_trava)
    banco = bc.Banco()
    canon = carregar_canon()
    multiplas = Counter(p["tema"] for p in banco.perguntas if p["tipo"] == "multipla" and not p.get("exclusiva"))
    ordem = sorted(temas or canon, key=lambda t: multiplas[t])
    for tema in ordem:
        if PARAR.exists():
            PARAR.unlink()
            print("Arquivo PARAR encontrado; saindo.", flush=True)
            return
        rodada = f"{'figura' if FIGURAS else 'texto'}_{slug(tema)}"
        print(f"\n======== {tema} ({rodada}) — {time.strftime('%Y-%m-%d %H:%M')}", flush=True)
        rodar(rodada, 100000, [tema], ["A", "B"], [redator], False)
        aplicar(rodada, redator, simular=False)
        ok = exportar_e_commitar(f"Conversão das abertas {'com figura ' if FIGURAS else ''}em múltipla escolha: {tema}")
        print(f"Commit: {'feito' if ok else 'nada a commitar'}", flush=True)
    print(f"\nConversão {'das figuras' if FIGURAS else 'de texto'} concluída — {time.strftime('%Y-%m-%d %H:%M')}", flush=True)


# ---------------------------------------------------------------- comandos

def main():
    global PARALELO, FIGURAS
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="comando", required=True)
    for nome in ("piloto", "rodar"):
        s = sub.add_parser(nome)
        if nome == "rodar":
            s.add_argument("rodada")
        s.add_argument("--n", type=int, default=100)
        s.add_argument("--temas", default="", help="temas separados por vírgula (padrão: todos)")
        s.add_argument("--faixas", default="A,B")
        s.add_argument("--redatores", default="sonnet,haiku" if nome == "piloto" else "sonnet")
        s.add_argument("--amostra", action="store_true", default=nome == "piloto",
                       help="sorteia as perguntas em vez de pegá-las na ordem do banco")
        s.add_argument("--figuras", action="store_true", help="as abertas com figura, e não as de texto")
    s = sub.add_parser("relatorio")
    s.add_argument("rodada")
    s = sub.add_parser("aplicar")
    s.add_argument("rodada")
    s.add_argument("--redator", default="sonnet", choices=list(REDATOR))
    s.add_argument("--simular", action="store_true")
    s = sub.add_parser("tudo")
    s.add_argument("--temas", default="", help="temas separados por vírgula (padrão: todos)")
    s.add_argument("--redator", default="sonnet", choices=list(REDATOR))
    s.add_argument("--figuras", action="store_true", help="as abertas com figura, e não as de texto")
    s.add_argument("--esperar-pid", type=int, help="começa só depois que este processo terminar")
    for s in sub.choices.values():
        s.add_argument("--paralelo", type=int, default=PARALELO, help="chamadas ao Claude ao mesmo tempo")
        s.add_argument("--limite-sessao", type=float, default=95,
                       help="uso máximo da sessão de 5 horas, em %%, antes de esperar a renovação (100 = sem limite)")
    args = ap.parse_args()
    PARALELO = args.paralelo
    FIGURAS = getattr(args, "figuras", False)
    claude_cli.LIMITE_SESSAO = None if args.limite_sessao >= 100 else args.limite_sessao / 100

    if args.comando in ("piloto", "rodar", "relatorio", "tudo"):
        _info.update({p["id"]: {"tema": p["tema"], "subtema": p["subtema"], "angulo": p["angulo"],
                                "imagem": (p.get("imagem") or {}).get("arquivo")} for p in bc.Banco().perguntas})
    if args.comando in ("piloto", "rodar"):
        redatores = [r for r in args.redatores.split(",") if r]
        if any(r not in REDATOR for r in redatores):
            sys.exit(f"Redatores possíveis: {', '.join(REDATOR)}")
        temas = [t.strip() for t in args.temas.split(",") if t.strip()]
        faixas = [f.strip().upper() for f in args.faixas.split(",") if f.strip()]
        nome = ("piloto_figuras" if FIGURAS else "piloto") if args.comando == "piloto" else args.rodada
        rodar(nome, args.n, temas, faixas, redatores, args.amostra)
    elif args.comando == "relatorio":
        gerar_relatorio(args.rodada)
    elif args.comando == "tudo":
        if args.esperar_pid:
            print(f"Esperando o processo {args.esperar_pid} terminar…", flush=True)
            esperar_processo(args.esperar_pid)
            # As figuras só começam se a conversão de texto terminou todos os temas (e não foi parada com PARAR).
            faltam = [t for t in carregar_canon() if not (PASTA / f"texto_{slug(t)}" / "resultado_sonnet.json").exists()]
            if FIGURAS and faltam:
                sys.exit(f"A conversão de texto não terminou ({', '.join(faltam)}); as figuras não começam.")
        tudo(args.redator, [t.strip() for t in args.temas.split(",") if t.strip()])
    else:
        aplicar(args.rodada, args.redator, args.simular)


if __name__ == "__main__":
    main()
