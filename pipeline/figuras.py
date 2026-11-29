"""Etapa de figuras (MANIFESTO §6 e §17): perguntas de reconhecimento a partir de catálogos curados.

Um lote de figuras de um catálogo passa por:
  0. curadoria: se o catálogo tem poucas entidades livres, o LLM propõe mais, em três camadas;
  1. seleção e preparo: escolhe entidades das três camadas, baixa a imagem principal (Wikidata/Commons ou PokéAPI),
     confere a licença, põe fundo branco e guarda um trecho da Wikipédia;
  2. avaliação: o LLM abre cada imagem, reprova as ruins e escreve a pergunta (família e nível sugeridos);
  3. crítica: outro LLM, sem a imagem, confere o fato nos trechos das fontes, o vazamento e os distratores;
  4. registro: liga à âncora (com o juiz para nomes parecidos), respeita a saturação, descarta o que repete uma
     pergunta do banco sobre a mesma âncora, copia a imagem e grava no banco.
Cada passo grava seu arquivo em trabalho/<lote>/ e é pulado se já existe, como nas encomendas de texto.
"""

import http.client
import io
import json
import math
import random
import re
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter

from PIL import Image, ImageDraw

import banco as bc
import claude_cli
import etapas
import fontes
from claude_cli import chamar
from comum import (BANCO_DIR, ESQUEMAS_DIR, PIPELINE, PROMPTS_DIR, TRABALHO_DIR, gravar_json, ler_json, ler_texto,
                   manifesto_para_llm, normalizar, preencher, registrar_log)

CATALOGOS_DIR = PIPELINE / "catalogos"
# Regras padrão da curadoria (prompts/curar_catalogo.md); um catálogo pode trocá-las por `regra_titulo` e
# `regra_imagem` no plano.json.
REGRA_TITULO = ("o artigo da Wikipédia que a descreve, no formato `língua:Título exato`, por exemplo `en:Okapi` ou "
                "`pt:Saci`. Prefira o artigo em inglês quando ele existir; use o em português para assuntos só "
                "brasileiros. Pokémon: só o nome em inglês, sem língua;")
REGRA_IMAGEM = ("Só entidades com **imagem boa e de licença livre** na Wikipédia (o pipeline usa a imagem principal do "
                "Wikidata, {imagem}). Nada de obras de arte com direitos autorais (artistas mortos há menos de 70 anos), "
                "logotipos, capas, pôsteres ou personagens de desenhos e filmes. Pessoas: só figuras públicas.")
FAMILIAS = {"o_que_e": "identidade", "quem_fez": "autoria", "onde": "lugar", "quando": "tempo",
            "que_parte": "composicao", "que_tipo": "atributo", "com_o_que_se_liga": "conexao"}
ALVO_NIVEIS = {1: .4, 2: .4, 3: .2}
MAX_FAMILIA = .6
LIVRE = re.compile(r"(CC0|CC[- ]BY|public domain|domínio público|\bPD\b|GFDL|FAL|Free Art)", re.I)
UA = {"User-Agent": "Mestre2/0.1 (quiz; https://github.com/pedrochaim/mestre2)"}
POKEAPI = "https://pokeapi.co/api/v2/"
ARTE_POKEMON = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/{}.png"
BULBAPEDIA = "https://bulbapedia.bulbagarden.net/wiki/{}_(Pok%C3%A9mon)"
# Só múltipla escolha no jogo original (MANIFESTO §6, v0.97): o que o redator e o crítico recebem, conforme o catálogo.
# Nos catálogos exclusivos de uma coleção (modo Pokémon), seguem abertas e múltiplas.
REGRA_TIPO = {
    True: "**tipo:** sempre `multipla`: o jogo original só tem múltipla escolha (MANIFESTO §6);",
    False: ("**tipo:** siga o `tipo_sugerido` quando o item o trouxer, em qualquer nível: o banco busca metade aberta e "
            "metade múltipla escolha. Troque só quando a outra forma for claramente melhor (resposta que é um ano ou uma "
            "data é sempre `multipla`). Sem `tipo_sugerido`, o nível 1 é em geral `aberta` e o nível 2, em geral "
            "`multipla`;"),
}
DISTRATORES_REDATOR = {
    True: ("exatamente **3 distratores**, do mesmo tipo da resposta e **visualmente parecidos** com o que a imagem mostra, "
           "de no máximo 4 palavras, compatíveis com as pistas do enunciado, nenhum deles também correto para a imagem;"),
    False: "em `multipla`, exatamente **3 distratores**, de no máximo 4 palavras, nenhum deles também correto para a imagem;",
}
DISTRATORES_CRITICO = {
    True: ("5. **Distratores** (todas as perguntas são `multipla`): do mesmo tipo da resposta, críveis, com no máximo 4 "
           "palavras, compatíveis com as pistas do enunciado, e nenhum deles também correto para a entidade em `mostra`. "
           "Um distrator fraco se corrige com `reescrever`, trocando-o."),
    False: ("5. **Distratores** (só em `multipla`): do mesmo tipo da resposta, críveis, com no máximo 4 palavras, e nenhum "
            "deles também correto. Pergunta `aberta` cuja resposta é um ano ou uma data deve ser descartada: ela precisa "
            "ser `multipla` (MANIFESTO §6)."),
}
CAMPOS_REESCRITA = {
    True: "`pergunta`, `resposta` e exatamente 3 `distratores`",
    False: "`pergunta`, `resposta` e, se o tipo for `multipla`, exatamente 3 `distratores`",
}


# ---------------------------------------------------------------- utilitários

def _get(url, json_=True):
    for tentativa in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                dados = r.read()
            return json.loads(dados) if json_ else dados
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            time.sleep(5 * (tentativa + 1))
        except (OSError, http.client.HTTPException):  # inclui conexão derrubada no meio da resposta
            time.sleep(5 * (tentativa + 1))
    return None


def _limpar_autor(texto):
    texto = re.sub(r"\s+", " ", re.sub("<[^>]+>", "", texto or "")).strip()
    if "No machine-readable" in texto:
        achado = re.search(r"provided\.\s*(\S+?)(?:~\w+)?\s+assumed", texto)
        texto = (achado.group(1) + " (Wikimedia Commons)") if achado else "Wikimedia Commons"
    if "Unknown author" in texto:
        texto = "Autor desconhecido"
    return texto[:200] or "Autor desconhecido"


def _salvar_jpeg(dados, destino, lado=1280):
    im = Image.open(io.BytesIO(dados))
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        fundo = Image.new("RGB", im.size, (255, 255, 255))
        fundo.paste(im, mask=im.split()[3])
        im = fundo
    im = im.convert("RGB")
    im.thumbnail((lado, lado))
    im.save(destino, "JPEG", quality=88)


def _silhueta(arte):
    """Tudo que não é transparente vira preto, preservando a borda suave do canal alfa."""
    preto = Image.new("RGBA", arte.size, (0, 0, 0, 255))
    preto.putalpha(arte.split()[3])
    return preto


def _sobre_raios(figura, lado=700):
    """A figura centralizada sobre raios azuis e uma explosão amarela, como na vinheta do desenho."""
    fundo = Image.new("RGB", (lado, lado), (40, 110, 200))
    d = ImageDraw.Draw(fundo)
    c = lado / 2
    for i in range(0, 24, 2):
        a1, a2 = 2 * math.pi * i / 24, 2 * math.pi * (i + 1) / 24
        d.polygon([(c, c), (c + lado * math.cos(a1), c + lado * math.sin(a1)),
                   (c + lado * math.cos(a2), c + lado * math.sin(a2))], fill=(70, 150, 230))
    d.polygon([(c + lado * (.42 if i % 2 == 0 else .33) * math.cos(2 * math.pi * i / 32),
                c + lado * (.42 if i % 2 == 0 else .33) * math.sin(2 * math.pi * i / 32)) for i in range(32)],
              fill=(255, 214, 0))
    figura = _ampliar(figura, int(lado * .82))
    base = fundo.convert("RGBA")
    base.alpha_composite(figura, ((lado - figura.width) // 2, (lado - figura.height) // 2))
    return base.convert("RGB")


def _wiki_url(lingua, titulo):
    return f"https://{lingua}.wikipedia.org/wiki/" + urllib.parse.quote(titulo.replace(" ", "_"))


# ---------------------------------------------------------------- catálogos

def catalogo_arquivo(cat_id):
    return CATALOGOS_DIR / f"{cat_id}.json"


def carregar_catalogo(cat_id):
    return ler_json(catalogo_arquivo(cat_id), {"entidades": []})


def livres(dados):
    return [e for e in dados["entidades"] if e.get("status", "nova") == "nova"]


def curar(cat, banco, config, quantidade=40):
    """Pede ao LLM mais entidades para o catálogo, excluindo as que já estão nele ou no banco."""
    dados = carregar_catalogo(cat["id"])
    destinos = {tuple(d) for d in cat["destinos"]}
    excluir = {e["nome"] for e in dados["entidades"]}
    for p in banco.perguntas:
        if (p["tema"], p["subtema"]) in destinos:
            a = banco.ancora_por_id.get(banco.resolver(p["ancora"]) or p["ancora"])
            if a:
                excluir.add(a["nome"])
    prompt = preencher(ler_texto(PROMPTS_DIR / "curar_catalogo.md"), id=cat["id"], descricao=cat["descricao"],
                       destinos=json.dumps({i: f"{t} › {s}" for i, (t, s) in enumerate(cat["destinos"])}, ensure_ascii=False),
                       quantidade=quantidade, excluir=", ".join(sorted(excluir)) or "(nenhuma)",
                       regra_titulo=cat.get("regra_titulo", REGRA_TITULO),
                       regra_imagem=cat.get("regra_imagem", REGRA_IMAGEM.format(imagem=cat["imagem"])))
    c = config["catalogo"]
    claude_cli.contexto.update(encomenda=f"catalogo_{cat['id']}", etapa="curadoria")
    saida = chamar(prompt, ler_json(ESQUEMAS_DIR / "saida_catalogo.json"), c["modelo"], c["esforco"], tempo_limite=c["tempo_limite"])
    vistos = {normalizar(n) for n in excluir}
    novas = 0
    for e in saida["entidades"]:
        if normalizar(e["nome"]) in vistos or not 0 <= e["destino"] < len(cat["destinos"]):
            continue
        vistos.add(normalizar(e["nome"]))
        dados["entidades"].append({**e, "status": "nova"})
        novas += 1
    gravar_json(catalogo_arquivo(cat["id"]), dados)
    registrar_log(f"catalogo_{cat['id']}", "curadoria", "concluida", f"{novas} entidades novas")
    return novas


# ---------------------------------------------------------------- preparo das imagens

# Personagens de anime, mangá e quadrinhos (MANIFESTO §6): arte oficial, aceita enquanto o jogo não tiver fins
# comerciais. O `titulo` da entidade lista uma ou mais fontes, separadas por " | ", tentadas em ordem:
#   fandom:<wiki>[/<língua>]:<Página>   wiki de fãs do Fandom (ex.: fandom:naruto:Naruto Uzumaki,
#                                       fandom:turmadamonica/pt-br:Cebolinha)
#   anilist:<nome>                      AniList, para anime e mangá
#   heroi:<nome>                        superhero-api (heróis e vilões da Marvel e da DC)
#   en:<Título> ou pt:<Título>          imagem do quadro de informações da Wikipédia
# O Fandom bloqueia o cliente HTTP do Python; o curl com cabeçalhos de navegador passa.
NAVEGADOR = ["-A", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 "
             "Safari/537.36", "-H", "Accept: image/avif,image/webp,image/png,*/*"]
HEROIS = "https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api/"
_herois = None


def _curl(url, *extra):
    r = subprocess.run(["curl", "-s", "-L", "--max-time", "60", *NAVEGADOR, *extra, url], capture_output=True)
    return r.stdout if r.returncode == 0 and r.stdout else None


def _curl_json(url, *extra):
    dados = _curl(url, *extra)
    try:
        return json.loads(dados) if dados else None
    except json.JSONDecodeError:
        return None


def _texto_html(html_):
    texto = re.sub(r"(?is)<(script|style|table|aside)\b.*?</\1>", " ", html_ or "")
    texto = re.sub(r"<[^>]+>", " ", texto)
    return re.sub(r"\s+", " ", __import__("html").unescape(texto)).strip()


def _fonte_fandom(spec):
    wiki_lang, _, pagina = spec.partition(":")
    wiki, _, lang = wiki_lang.partition("/")
    base = f"https://{wiki}.fandom.com/{lang + '/' if lang else ''}"
    d = _curl_json(base + "api.php?" + urllib.parse.urlencode(
        {"action": "query", "titles": pagina, "prop": "pageimages", "piprop": "original", "redirects": 1, "format": "json"}))
    p = next(iter((d or {}).get("query", {}).get("pages", {}).values()), {})
    if "original" not in p:
        return None
    dados = _curl(p["original"]["source"], "-H", f"Referer: {base}")
    pagina_url = base + "wiki/" + urllib.parse.quote(p["title"].replace(" ", "_"))
    t = _curl_json(base + "api.php?" + urllib.parse.urlencode(
        {"action": "parse", "page": p["title"], "prop": "text", "section": 0, "format": "json"}))
    trecho = _texto_html((t or {}).get("parse", {}).get("text", {}).get("*"))[:900]
    return dados, pagina_url, [pagina_url], trecho, f"Fandom ({wiki}.fandom.com)"


def _fonte_anilist(nome):
    q = "query($s:String){Character(search:$s){siteUrl description image{large}}}"
    d = _curl_json("https://graphql.anilist.co", "-X", "POST", "-H", "Content-Type: application/json",
                   "-d", json.dumps({"query": q, "variables": {"s": nome}}))
    c = ((d or {}).get("data") or {}).get("Character")
    if not c or not c["image"]["large"]:
        return None
    descricao = re.sub(r"~!.*?!~", " ", c.get("description") or "", flags=re.S)  # tira os spoilers
    return _curl(c["image"]["large"]), c["siteUrl"], [c["siteUrl"]], _texto_html(descricao)[:900], "AniList"


def _fonte_heroi(nome):
    global _herois
    if _herois is None:
        _herois = _curl_json(HEROIS + "all.json") or []
    alvo = normalizar(nome)
    achados = [h for h in _herois if normalizar(h["name"]) == alvo or normalizar(h["biography"]["fullName"]) == alvo]
    if not achados:
        return None
    h = next((h for h in achados if h["biography"]["publisher"] in ("Marvel Comics", "DC Comics")), achados[0])
    url = h["images"]["lg"]
    trecho = f"{h['name']} ({h['biography']['fullName']}), {h['biography']['publisher']}; primeira aparição: " \
             f"{h['biography']['firstAppearance']}."
    return _curl(url), url, [], trecho, "superhero-api"


def _fonte_wikipedia(lingua, titulo):
    w = _get(f"https://{lingua}.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "parse", "page": titulo, "prop": "wikitext", "section": 0, "redirects": 1, "format": "json"}))
    texto = ((w or {}).get("parse") or {}).get("wikitext", {}).get("*", "")
    achado = re.search(r"\|\s*(?:image|imagem)\s*=\s*(?:\[\[(?:File|Image|Ficheiro|Imagem|Arquivo):)?([^|\]\n<]+)", texto)
    if not achado:
        return None
    arquivo = achado.group(1).strip()
    d = _get(f"https://{lingua}.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "query", "titles": "File:" + arquivo, "prop": "imageinfo", "iiprop": "url", "format": "json"}))
    info = next(iter((d or {}).get("query", {}).get("pages", {}).values()), {}).get("imageinfo", [None])[0]
    if not info:
        return None
    pagina = _wiki_url(lingua, (w["parse"].get("title") or titulo))
    return _get(info["url"], json_=False), info["descriptionurl"], [pagina], "", f"Wikipédia ({lingua})"


# Cenas de filmes e séries (MANIFESTO §6): imagens de cena do TMDB, só as sem texto. O `titulo` da entidade lista:
#   tmdb:filme:<título> (<ano>)  ou  tmdb:serie:<título> (<ano>)   a obra no TMDB (título original ou em inglês)
#   commons:<File:...>                                              reserva: trailer ou foto de divulgação do Commons
#   en:<Título> ou pt:<Título>                                       artigo da Wikipédia, que vira a fonte da pergunta
# A chave da API (gratuita) fica na variável TMDB_CHAVE ou em pipeline/tmdb_chave.txt, fora do git.
TMDB = "https://api.themoviedb.org/3/"
TMDB_IMAGEM = "https://image.tmdb.org/t/p/w1280"
ARQ_CHAVE_TMDB = PIPELINE / "tmdb_chave.txt"


def chave_tmdb():
    import os
    chave = os.environ.get("TMDB_CHAVE") or (ARQ_CHAVE_TMDB.read_text(encoding="utf-8").strip()
                                             if ARQ_CHAVE_TMDB.exists() else "")
    return chave or None


def _tmdb(caminho, **params):
    """GET na API do TMDB. Aceita a chave da API (v3) ou o token de leitura (v4, bem mais longo)."""
    chave = chave_tmdb()
    if not chave:
        raise RuntimeError(f"Sem chave do TMDB: defina TMDB_CHAVE ou crie {ARQ_CHAVE_TMDB}")
    cab = {**UA, "Accept": "application/json"}
    if len(chave) > 40:
        cab["Authorization"] = "Bearer " + chave
    else:
        params["api_key"] = chave
    url = TMDB + caminho + "?" + urllib.parse.urlencode(params)
    with urllib.request.urlopen(urllib.request.Request(url, headers=cab), timeout=60) as r:
        return json.loads(r.read())


def _fonte_tmdb(spec):
    tipo, _, resto = spec.partition(":")
    achado = re.fullmatch(r"(.+?)\s*\((\d{4})\)\s*", resto)
    titulo, ano = (achado.group(1), achado.group(2)) if achado else (resto.strip(), None)
    filme = tipo == "filme"
    busca = {"query": titulo, "language": "pt-BR"}
    if ano:
        busca["year" if filme else "first_air_date_year"] = ano
    resultados = _tmdb("search/" + ("movie" if filme else "tv"), **busca).get("results", [])
    # A busca pode trazer antes um curta obscuro de mesmo nome: vale a obra do ano pedido com mais votos.
    data_de = lambda o: o.get("release_date") or o.get("first_air_date") or ""  # noqa: E731
    if ano:
        resultados = [o for o in resultados if data_de(o).startswith(ano)]
    if not resultados:
        return None
    obra = max(resultados, key=lambda o: (o.get("vote_count", 0), o.get("popularity", 0)))
    caminho = ("movie/" if filme else "tv/") + str(obra["id"])
    # include_image_language=null: só as imagens sem idioma, ou seja, sem texto (título, legenda)
    cenas = _tmdb(caminho + "/images", include_image_language="null").get("backdrops", [])
    cenas = [c for c in cenas if not c.get("iso_639_1")]
    if not cenas:
        return None
    cena = max(cenas, key=lambda c: (c.get("vote_count", 0) > 0, c.get("vote_average", 0)))
    pagina = "https://www.themoviedb.org/" + caminho
    data = obra.get("release_date") or obra.get("first_air_date") or ""
    nome = obra.get("title") or obra.get("name")
    original = obra.get("original_title") or obra.get("original_name")
    trecho = f"{nome} ({original}, {data[:4]}). {obra.get('overview') or ''}"[:900]
    return _get(TMDB_IMAGEM + cena["file_path"], json_=False), pagina, [pagina], trecho, "TMDB"


def _fonte_commons(arquivo):
    d = _get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "query", "titles": arquivo, "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 1280,
         "format": "json"}))
    info = next(iter((d or {}).get("query", {}).get("pages", {}).values()), {}).get("imageinfo", [None])[0]
    if not info:
        return None
    pagina = "https://commons.wikimedia.org/wiki/" + arquivo.replace(" ", "_")
    autor = _limpar_autor(info.get("extmetadata", {}).get("Artist", {}).get("value"))
    licenca = info.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "")
    return _get(info.get("thumburl") or info["url"], json_=False), pagina, [], "", ("Commons", autor, licenca)


def _preparar_cena(ent, pasta, indice):
    """Uma cena de filme ou série: a imagem colorida, sem silhueta (uma cena nunca é um contorno só)."""
    fontes_extra, falhas, escolhido = [], [], None
    for spec in [x.strip() for x in ent["titulo"].split("|") if x.strip()]:
        tipo, _, resto = spec.partition(":")
        if tipo in ("en", "pt"):
            fontes_extra.append(_wiki_url(tipo, resto))
            continue
        if escolhido:
            continue
        try:
            r = _fonte_tmdb(resto) if tipo == "tmdb" else _fonte_commons(resto) if tipo == "commons" else None
        except RuntimeError:
            raise  # sem chave do TMDB: o lote para, em vez de marcar as entidades como sem imagem
        except Exception as ex:  # uma fonte fora do ar não derruba o lote: tenta a próxima
            falhas.append(f"{spec}: {type(ex).__name__}")
            continue
        if r and r[0]:
            escolhido = r
        else:
            falhas.append(f"{spec}: sem cena sem texto")
    if not escolhido:
        return None, "nenhuma cena: " + "; ".join(falhas)
    dados, origem, fontes_, trecho, credito = escolhido
    fontes_ = list(dict.fromkeys(fontes_extra + fontes_))   # a Wikipédia primeiro: é a fonte que o crítico lê melhor
    if not fontes_:
        return None, "sem página de fonte para a pergunta (inclua a Wikipédia no titulo)"
    arquivo = pasta / f"{indice:02d}.jpg"
    try:
        _salvar_jpeg(dados, arquivo)
    except Exception as ex:
        return None, f"imagem ilegível: {type(ex).__name__}"
    if credito == "TMDB":
        autor, licenca = "Imagem de divulgação dos detentores dos direitos, via TMDB",             "Imagem de divulgação; uso não comercial, sem licença livre"
    else:
        _, autor, licenca = credito
    return {"imagem": str(arquivo), "origem": origem, "autor": autor, "licenca": licenca,
            "nome": ent["nome"], "fonte": fontes_, "trecho": trecho}, None


def _ampliar(im, lado):
    """Ajusta a figura ao lado pedido, ampliando também: a arte não livre da Wikipédia e do AniList vem pequena."""
    k = lado / max(im.size)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def _preparar_personagem(ent, pasta, indice):
    fontes_extra, falhas = [], []
    escolhido = None
    for spec in [s.strip() for s in ent["titulo"].split("|") if s.strip()]:
        tipo, _, resto = spec.partition(":")
        if tipo in ("en", "pt"):
            fontes_extra.append(_wiki_url(tipo, resto))
        if escolhido:
            continue
        try:
            r = (_fonte_fandom(resto) if tipo == "fandom" else _fonte_anilist(resto) if tipo == "anilist"
                 else _fonte_heroi(resto) if tipo == "heroi" else _fonte_wikipedia(tipo, resto) if tipo in ("en", "pt")
                 else None)
        except Exception as ex:  # uma fonte fora do ar não derruba o lote: tenta a próxima
            r = None
            falhas.append(f"{spec}: {type(ex).__name__}")
        if r and r[0]:
            try:
                arte = Image.open(io.BytesIO(r[0])).convert("RGBA")
            except Exception:
                falhas.append(f"{spec}: imagem ilegível")
                continue
            escolhido = (arte, *r[1:])
        elif not falhas or not falhas[-1].startswith(spec):
            falhas.append(f"{spec}: sem imagem")
    if not escolhido:
        return None, "nenhuma fonte de imagem: " + "; ".join(falhas)
    arte, origem, fontes_, trecho, credito = escolhido
    fontes_ = list(dict.fromkeys(fontes_ + fontes_extra))
    if not fontes_:
        return None, "sem página de fonte para a pergunta (inclua a Wikipédia no titulo)"
    # A imagem colorida, sobre fundo branco, sempre existe. Com fundo transparente, também a silhueta e a revelação
    # sobre os raios, como nos pokémon; o redator decide se a silhueta é reconhecível (`usar_silhueta`).
    arquivo = pasta / f"{indice:02d}.jpg"
    base = Image.new("RGBA", (700, 700), (255, 255, 255, 255))
    figura = _ampliar(arte, 660)
    base.alpha_composite(figura, ((700 - figura.width) // 2, (700 - figura.height) // 2))
    base.convert("RGB").save(arquivo, "JPEG", quality=88)
    item = {"imagem": str(arquivo), "origem": origem, "autor": f"Arte oficial dos detentores dos direitos, via {credito}",
            "licenca": "Arte oficial; uso não comercial, sem licença livre", "nome": ent["nome"], "fonte": fontes_,
            "trecho": trecho}
    if arte.split()[3].getextrema()[0] < 250:
        item["silhueta"] = str(pasta / f"{indice:02d}_silhueta.jpg")
        item["revelacao"] = str(pasta / f"{indice:02d}_revelacao.jpg")
        _sobre_raios(_silhueta(arte)).save(item["silhueta"], "JPEG", quality=88)
        _sobre_raios(arte).save(item["revelacao"], "JPEG", quality=88)
    return item, None


def _preparar_pokemon(ent, pasta, indice):
    nome = ent["titulo"].split(":", 1)[-1].strip().lower().replace(". ", "-").replace(" ", "-").replace("'", "").replace(".", "")
    d = _get(POKEAPI + "pokemon-species/" + urllib.parse.quote(nome))
    if not d:
        return None, "pokémon não encontrado no PokéAPI"
    num = d["id"]
    nome_en = next(n["name"] for n in d["names"] if n["language"]["name"] == "en")
    dados = _get(ARTE_POKEMON.format(num), json_=False)
    if not dados:
        return None, "sem arte oficial"
    # Estilo "Quem é esse pokémon?" do desenho: a pergunta mostra a silhueta preta sobre raios azuis e amarelos;
    # a arte colorida, sobre o mesmo fundo, só aparece em "Mostrar resposta".
    arte = Image.open(io.BytesIO(dados)).convert("RGBA")
    arquivo, revelacao = pasta / f"{indice:02d}.jpg", pasta / f"{indice:02d}_revelacao.jpg"
    _sobre_raios(_silhueta(arte)).save(arquivo, "JPEG", quality=88)
    _sobre_raios(arte).save(revelacao, "JPEG", quality=88)
    return {"imagem": str(arquivo), "revelacao": str(revelacao), "origem": ARTE_POKEMON.format(num),
            "autor": "© Nintendo / Creatures / GAME FREAK",
            "licenca": "Arte oficial; uso privado, sem licença livre", "nome": nome_en,
            "fonte": [BULBAPEDIA.format(urllib.parse.quote(nome_en.replace(" ", "_")))],
            "trecho": f"{nome_en}, número {num} da Pokédex Nacional."}, None


# Uniformes de times (catálogo camisas_times): o primeiro uniforme do quadro de informações da Wikipédia, que a
# predefinição Football kit monta com camadas absolutas (cor de fundo, desenho do padrão e contorno). As camadas são
# refeitas aqui, em escala maior. A Wikipédia não põe escudo nem patrocinador nos uniformes, e a figura não entrega o
# nome do time.
KIT_ESCALA = 5
KIT_CAMADA = re.compile(r'<div style="position:\s*absolute;\s*left:\s*(\d+)px;\s*top:\s*(\d+)px;\s*width:\s*(\d+)px;\s*'
                        r'height:\s*(\d+)px;(?:\s*background-color:\s*(#[0-9A-Fa-f]{3,6}))?[^"]*">(.*?)</div>', re.S)


def _kit_arquivo(src):
    """URL da camada no tamanho da escala, e o nome do arquivo no Commons (None se não for do Commons)."""
    src = "https:" + src.split("?")[0] if src.startswith("//") else src.split("?")[0]
    m = re.search(r"/wikipedia/commons/(?:thumb/)?[0-9a-f]/[0-9a-f]{2}/([^/]+)", src)
    if "/thumb/" in src:
        src = re.sub(r"/\d+px-", "/330px-", src)  # o Wikimedia só serve miniaturas em larguras padronizadas
    return src, urllib.parse.unquote(m.group(1)) if m else None


def _preparar_camisa(ent, pasta, indice):
    lingua, _, titulo = ent["titulo"].partition(":")
    if not titulo:
        lingua, titulo = "en", lingua
    d = _get(f"https://{lingua}.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "parse", "page": titulo, "prop": "text", "section": 0, "redirects": 1, "format": "json",
         "formatversion": 2}))
    html_ = (d or {}).get("parse", {}).get("text", "")
    inicio = html_.find('<div style="position: relative; left: 0px; top: 0px; width: 100px; height: 135px;')
    if inicio < 0:
        return None, "sem desenho de uniforme no quadro de informações"
    # Só o primeiro uniforme (o principal): as camadas até o fim do bloco de 100 × 135 px.
    fim = html_.find("</td>", inicio)
    camadas = KIT_CAMADA.findall(html_[inicio:fim])
    if len(camadas) < 8:
        return None, "uniforme incompleto no quadro de informações"
    k = KIT_ESCALA
    tela = Image.new("RGBA", (100 * k, 135 * k), (255, 255, 255, 0))
    padroes = []
    for x, y, w, h, cor, miolo in camadas:
        x, y, w, h = (int(v) * k for v in (x, y, w, h))
        if cor:
            c = cor.lstrip("#")
            c = "".join(ch * 2 for ch in c) if len(c) == 3 else c
            tela.alpha_composite(Image.new("RGBA", (w, h), tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) + (255,)), (x, y))
        src = re.search(r'<img [^>]*src="([^"]+)"', miolo)
        if not src:
            continue
        url, arquivo = _kit_arquivo(src.group(1))
        if not arquivo:
            return None, "camada do uniforme fora do Commons (pode não ser livre)"
        dados = _get(url, json_=False)
        if not dados:
            return None, f"falha ao baixar {arquivo}"
        camada = Image.open(io.BytesIO(dados)).convert("RGBA").resize((w, h), Image.LANCZOS)
        tela.alpha_composite(camada, (x, y))
        if not arquivo.lower().endswith(".svg"):
            padroes.append(arquivo)
    # Licença: a do desenho do corpo (ou do primeiro padrão); os contornos .svg são de domínio público.
    licenca, autor, origem = "Public domain", "Wikipedia Football kit template", None
    for arquivo in padroes:
        ii = _get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
            {"action": "query", "titles": "File:" + arquivo, "prop": "imageinfo", "iiprop": "extmetadata",
             "format": "json"}))
        info = next(iter((ii or {}).get("query", {}).get("pages", {}).values()), {}).get("imageinfo", [None])[0] or {}
        lic = info.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "")
        if not LIVRE.search(lic):
            return None, f"licença não livre em {arquivo}: {lic}"
        if origem is None or "body" in arquivo.lower():
            licenca, autor = lic, _limpar_autor(info.get("extmetadata", {}).get("Artist", {}).get("value")) or autor
            origem = "https://commons.wikimedia.org/wiki/File:" + arquivo.replace(" ", "_")
    titulo_real = d["parse"].get("title", titulo)
    origem = origem or _wiki_url(lingua, titulo_real)
    base = Image.new("RGBA", (700, 700), (255, 255, 255, 255))
    figura = _ampliar(tela, 640)
    base.alpha_composite(figura, ((700 - figura.width) // 2, (700 - figura.height) // 2))
    arquivo_jpg = pasta / f"{indice:02d}.jpg"
    base.convert("RGB").save(arquivo_jpg, "JPEG", quality=90)
    ex = _get(f"https://{lingua}.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "query", "prop": "extracts|langlinks", "exintro": 1, "explaintext": 1, "lllang": "pt" if lingua != "pt" else "en",
         "redirects": 1, "titles": titulo_real, "format": "json"}))
    pagina = next(iter((ex or {}).get("query", {}).get("pages", {}).values()), {})
    fontes_ = [_wiki_url(lingua, titulo_real)]
    for ll in pagina.get("langlinks", []):
        fontes_.append(_wiki_url(ll["lang"], ll["*"]))
    trecho = "Primeiro uniforme (o principal) do quadro de informações da Wikipédia. " + (pagina.get("extract") or "")[:900]
    return {"imagem": str(arquivo_jpg), "origem": origem, "autor": autor, "licenca": licenca, "nome": ent["nome"],
            "fonte": fontes_, "trecho": trecho}, None


def _preparar_wikidata(ent, cat, pasta, indice):
    lingua, _, titulo = ent["titulo"].partition(":")
    if not titulo:
        lingua, titulo = "en", lingua
    d = _get(f"https://{lingua}.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "query", "prop": "pageprops|extracts", "ppprop": "wikibase_item", "exintro": 1, "explaintext": 1,
         "redirects": 1, "titles": titulo, "format": "json"}))
    pagina = next(iter((d or {}).get("query", {}).get("pages", {}).values()), {})
    qid = pagina.get("pageprops", {}).get("wikibase_item")
    if not qid:
        return None, "artigo ou item do Wikidata não encontrado"
    titulo_real = pagina.get("title", titulo)
    e = (_get(f"https://www.wikidata.org/w/api.php?action=wbgetentities&ids={qid}&props=claims|sitelinks&format=json") or {})
    e = e.get("entities", {}).get(qid, {})
    valores = [c["mainsnak"].get("datavalue", {}).get("value") for c in e.get("claims", {}).get(cat["imagem"], [])]
    valores = [v for v in valores if isinstance(v, str)]
    if not valores:
        return None, f"sem imagem ({cat['imagem']}) no Wikidata"
    arq = valores[0]
    ii = _get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "query", "titles": "File:" + arq, "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 1280,
         "format": "json"}))
    info = next(iter((ii or {}).get("query", {}).get("pages", {}).values()), {}).get("imageinfo", [None])[0]
    if not info:
        return None, "imagem não encontrada no Commons"
    meta = info.get("extmetadata", {})
    licenca = meta.get("LicenseShortName", {}).get("value", "")
    if not LIVRE.search(licenca):
        return None, f"licença não livre: {licenca}"
    dados = _get(info.get("thumburl") or info["url"], json_=False)
    if not dados:
        return None, "falha ao baixar a imagem"
    arquivo = pasta / f"{indice:02d}.jpg"
    try:
        _salvar_jpeg(dados, arquivo)
    except Exception as ex:  # imagem corrompida ou formato que o Pillow não abre (ex.: SVG sem miniatura)
        return None, f"imagem ilegível: {type(ex).__name__}"
    links = e.get("sitelinks", {})
    fontes = [_wiki_url(lingua, titulo_real)]
    outra = "ptwiki" if lingua != "pt" else "enwiki"
    if outra in links:
        fontes.append(_wiki_url(outra[:2], links[outra]["title"]))
    return {"imagem": str(arquivo), "origem": "https://commons.wikimedia.org/wiki/File:" + arq.replace(" ", "_"),
            "autor": _limpar_autor(meta.get("Artist", {}).get("value")), "licenca": licenca, "qid": qid,
            "nome": ent["nome"], "fonte": fontes, "trecho": (pagina.get("extract") or "")[:900]}, None


def _sugerir(cat, contagem_familias, contagem_niveis, n):
    """Família e nível sugeridos para n itens, puxando para as metas de variedade (diretrizes do §6)."""
    sugestoes = []
    fam, niv = Counter(contagem_familias), Counter({int(k): v for k, v in contagem_niveis.items()})
    for _ in range(n):
        total = sum(fam.values()) + 1
        permitidas = [f for f in cat["familias"] if (fam[f] + 1) / total <= MAX_FAMILIA] or cat["familias"]
        f = min(permitidas, key=lambda x: (fam[x], cat["familias"].index(x)))
        tot_n = sum(niv.values()) + 1
        nivel = max(ALVO_NIVEIS, key=lambda k: ALVO_NIVEIS[k] - niv[k] / tot_n)
        fam[f] += 1
        niv[nivel] += 1
        sugestoes.append((f, nivel))
    return sugestoes


# ---------------------------------------------------------------- lote

def proximo_lote_id(banco, cat_id):
    feitos = [c for c in banco.estado["concluidas"] if c.startswith(f"fig_{cat_id}_")]
    return f"fig_{cat_id}_{len(feitos) + 1:03d}"


def executar_lote(cat, banco, canon, config, quantidade=12, lote_id=None, fracao_multipla=None, prioridade=None):
    """Roda um lote de figuras de um catálogo e devolve as perguntas registradas. Levanta ErroClaude se o LLM
    falhar; chamar de novo com o mesmo lote retoma do último passo concluído. Com fracao_multipla, essa fração dos
    itens recebe o tipo sugerido `multipla`, e o resto `aberta` (MANIFESTO §6)."""
    lote_id = lote_id or proximo_lote_id(banco, cat["id"])
    pasta = TRABALHO_DIR / lote_id
    pasta.mkdir(parents=True, exist_ok=True)
    print(f"\n[{lote_id}] catálogo {cat['id']} ({quantidade} figuras)", flush=True)
    est = banco.estado.setdefault("figuras", {}).setdefault(cat["id"], {"familias": {}, "niveis": {}, "registradas": 0})

    if cat["imagem"] == "cenas" and not chave_tmdb():
        raise RuntimeError(f"Sem chave do TMDB: defina TMDB_CHAVE ou crie {ARQ_CHAVE_TMDB}")

    # 1. seleção e preparo
    sel_arq = pasta / "01_selecao.json"
    selecao = ler_json(sel_arq)
    if selecao is None:
        dados = carregar_catalogo(cat["id"])
        if len(livres(dados)) < quantidade * 2:
            print("  0. curadoria…", flush=True)
            curar(cat, banco, config)
            dados = carregar_catalogo(cat["id"])
        por_ancora, limite = banco.perguntas_por_ancora(cat), bc.limite_por_ancora(cat)
        # Num catálogo de silhuetas de pokémon de uma coleção com figura livre (modo Pokémon), a silhueta não conta
        # na saturação, qualquer que seja a pergunta: a entidade só fica de fora se já tiver uma silhueta na coleção.
        nome_livre = _silhueta_livre(cat)
        da_colecao = banco.colecao_por_ancora(cat["colecao"]) if nome_livre else {}
        idx = banco.indice_nomes()
        fila = sorted(livres(dados), key=lambda e: (e["camada"], ))
        camadas = {k: [e for e in fila if e["camada"] == k] for k in (1, 2, 3)}
        # Embaralha cada camada (de forma reproduzível, pelo id do lote): a curadoria lista as entidades em blocos
        # (os brasileiros primeiro, por exemplo), e a ordem original faria um lote inteiro de um bloco só.
        for k in camadas:
            random.Random(f"{lote_id}:{k}").shuffle(camadas[k])
        ordem = []
        while any(camadas.values()):
            for k in (1, 2, 3):
                if camadas[k]:
                    ordem.append(camadas[k].pop(0))
        if prioridade:
            # Foco nos subtemas com poucas figuras (autopiloto --foco-subtemas): {destino: fração de figuras do
            # subtema}; os destinos com menos figuras vêm primeiro, mantendo o rodízio de camadas dentro de cada um.
            ordem.sort(key=lambda e: prioridade.get(e["destino"], 1))
        itens = []
        print("  1. preparo das imagens…", flush=True)
        for ent in ordem:
            if len(itens) >= quantidade:
                break
            id_ancora = idx.get(normalizar(ent["nome"]))
            ps = por_ancora.get(id_ancora, []) if id_ancora else []
            if nome_livre:
                if any(bc.silhueta(p) for p in da_colecao.get(id_ancora, [])):
                    ent["status"] = "saturada"
                    continue
            elif len(ps) >= limite or sum(1 for p in ps if "imagem" in p) >= bc.limite_figura_por_ancora(cat):
                ent["status"] = "saturada"
                continue
            prep, motivo = (_preparar_pokemon(ent, pasta, len(itens) + 1) if cat["imagem"] == "pokeapi"
                            else _preparar_personagem(ent, pasta, len(itens) + 1) if cat["imagem"] == "personagens"
                            else _preparar_cena(ent, pasta, len(itens) + 1) if cat["imagem"] == "cenas"
                            else _preparar_camisa(ent, pasta, len(itens) + 1) if cat["imagem"] == "camisas"
                            else _preparar_wikidata(ent, cat, pasta, len(itens) + 1))
            if prep is None:
                ent["status"] = "sem_imagem"
                registrar_log(lote_id, "preparo", "descartada", motivo, {"entidade": ent["nome"]})
                continue
            ent["status"] = "em_uso"
            itens.append({"indice": len(itens) + 1, "camada": ent["camada"], "destino_sugerido": ent["destino"], **prep})
        gravar_json(catalogo_arquivo(cat["id"]), dados)
        for it, (f, nivel) in zip(itens, _sugerir(cat, est["familias"], est["niveis"], len(itens))):
            it["familia_sugerida"], it["nivel_sugerido"] = f, nivel
        if fracao_multipla is not None:
            # A múltipla vai primeiro para o nível 2 (distinguir), que já pede alternativas parecidas, depois para o 3.
            ordem_tipo = sorted(itens, key=lambda it: {2: 0, 3: 1, 1: 2}[it["nivel_sugerido"]])
            n_mult = round(len(itens) * fracao_multipla)
            for i, it in enumerate(ordem_tipo):
                it["tipo_sugerido"] = "multipla" if i < n_mult else "aberta"
        selecao = {"itens": itens}
        gravar_json(sel_arq, selecao)
    itens = selecao["itens"]
    if not itens:
        banco.estado["concluidas"].append(lote_id)
        banco.salvar()
        return []

    # 2. avaliação pelo LLM, que olha cada imagem
    av_arq = pasta / "02_avaliacao.json"
    avaliacao = ler_json(av_arq)
    if avaliacao is None:
        print("  2. avaliação das imagens…", flush=True)
        enunciado = f"- **Enunciado padrão do nível 1:** \"{cat['enunciado']}\"" if cat.get("enunciado") else ""
        entrada = [{k: it[k] for k in ("indice", "nome", "camada", "destino_sugerido", "familia_sugerida", "nivel_sugerido",
                                        "tipo_sugerido", "imagem", "silhueta", "revelacao", "trecho", "fonte") if k in it} for it in itens]
        prompt = preencher(ler_texto(PROMPTS_DIR / "figuras.md"), id=cat["id"], descricao=cat["descricao"],
                           destinos=json.dumps({i: f"{t} › {s}" for i, (t, s) in enumerate(cat["destinos"])}, ensure_ascii=False),
                           familias=", ".join(cat["familias"]), enunciado=enunciado,
                           regra_tipo=REGRA_TIPO[bc.so_multipla(cat)],
                           regra_distratores=DISTRATORES_REDATOR[bc.so_multipla(cat)],
                           regra_anos="" if cat.get("exclusiva") else
                           (f" no máximo **{bc.MAX_ANO_LOTE_FIGURA}** pergunta do lote com resposta que é um ano "
                            "específico (MANIFESTO §9); o que passar é descartado. Para pedir a época, prefira o século "
                            "ou a década;"),
                           itens=json.dumps(entrada, ensure_ascii=False, indent=2), manifesto=_manifesto(cat))
        c = config["figuras"]
        claude_cli.contexto.update(encomenda=lote_id, etapa="figuras")
        esquema = ler_json(ESQUEMAS_DIR / "saida_figuras.json")
        if bc.so_multipla(cat):   # o jogo original só tem múltipla escolha (MANIFESTO §6)
            esquema["properties"]["itens"]["items"]["properties"]["tipo"]["enum"] = ["multipla"]
        avaliacao = chamar(prompt, esquema, c["modelo"], c["esforco"],
                           ferramentas=["Read"], tempo_limite=c["tempo_limite"], diretorios=[pasta])
        gravar_json(av_arq, avaliacao)

    # 3. crítica do texto (fato, vazamento, distratores), sem a imagem
    critica = _criticar(cat, itens, avaliacao, pasta, config, lote_id)

    # 4. registro: âncora (com o juiz para nomes parecidos), saturação, repetidos e gravação
    print("  4. registro…", flush=True)
    return _registrar(cat, itens, avaliacao, critica, banco, canon, lote_id, est, pasta, config)


def _silhueta_livre(cat):
    """Catálogo de silhuetas de pokémon de uma coleção em que a silhueta fica fora da saturação (bc.FIGURA_LIVRE)."""
    return bc.colecao_exclusiva(cat) in bc.FIGURA_LIVRE and cat["imagem"] == "pokeapi"


def _manifesto(cat):
    """A Parte I do MANIFESTO e, num catálogo exclusivo de uma coleção com documento próprio, as regras do modo."""
    return manifesto_para_llm(bc.DOC_COLECAO.get(bc.colecao_exclusiva(cat)))


def _completa(av, cat):
    """Campos que faltam numa avaliação aprovada (lista vazia se está completa)."""
    faltam = [k for k in ("familia", "nivel", "destino", "tipo", "pergunta", "resposta", "ancora") if k not in av]
    if not faltam and not 0 <= av["destino"] < len(cat["destinos"]):
        faltam = ["destino válido"]
    if not faltam and av["familia"] not in FAMILIAS:
        faltam = ["família válida"]
    return faltam


def _criticar(cat, itens, avaliacao, pasta, config, lote_id):
    """Segunda leitura das perguntas aprovadas pelo redator: o crítico (sem ver a imagem, mas sabendo o que ela
    mostra) confere o fato nos trechos das fontes, o vazamento e os distratores. Devolve {indice: avaliação}."""
    arq = pasta / "03_critica.json"
    feita = ler_json(arq)
    if feita is not None:
        return {a["indice"]: a for a in feita["avaliacoes"]}
    por_indice = {it["indice"]: it for it in itens}
    aprovadas = [av for av in avaliacao["itens"]
                 if av["aprovado"] and av["indice"] in por_indice and not _completa(av, cat)]
    if not aprovadas:
        gravar_json(arq, {"avaliacoes": []})
        return {}
    print("  3. crítica…", flush=True)
    claude_cli.contexto.update(encomenda=lote_id, etapa="criticar_figuras")
    # fontes.trechos_do_lote espera itens no formato das encomendas de texto.
    para_trechos = [{"_indice": av["indice"], "fonte": por_indice[av["indice"]]["fonte"], "pergunta": av["pergunta"],
                     "resposta": av["resposta"],
                     "_ancora": {"nome": av["ancora"]["nome"], "variantes": av["ancora"].get("variantes", [])}}
                    for av in aprovadas]
    trechos = fontes.trechos_do_lote(para_trechos, pasta / "03_fontes.json")
    todas = bc.so_multipla(cat)
    lote = []
    for av in aprovadas:
        e = {"indice": av["indice"], "mostra": {"nome": av["ancora"]["nome"], "descricao": av["ancora"]["descricao"]},
             "nivel": av["nivel"], "tipo": av["tipo"], "pergunta": av["pergunta"], "resposta": av["resposta"]}
        if av["tipo"] == "multipla":
            e["distratores"] = av.get("distratores", [])
        e["trechos"] = trechos.get(str(av["indice"]), [])
        lote.append(e)
    prompt = preencher(ler_texto(PROMPTS_DIR / "criticar_figuras.md"), catalogo=cat["id"],
                       campos_reescrita=CAMPOS_REESCRITA[todas], regra_distratores=DISTRATORES_CRITICO[todas],
                       lote=json.dumps(lote, ensure_ascii=False, indent=2), manifesto=_manifesto(cat))
    c = config["criticar"]
    saida = chamar(prompt, ler_json(ESQUEMAS_DIR / "saida_critica_figuras.json"), c["modelo"], c["esforco"],
                   tempo_limite=c["tempo_limite"])
    gravar_json(arq, saida)
    apoio = Counter(a.get("apoio", "?") for a in saida["avaliacoes"])
    registrar_log(lote_id, "criticar", "apoio", ", ".join(f"{k}: {v}" for k, v in sorted(apoio.items())))
    return {a["indice"]: a for a in saida["avaliacoes"]}


def _resolver_ancoras(propostas, banco, pasta, config, lote_id):
    """Liga cada proposta {indice: {nome, descricao, variantes}} a uma âncora. Nome igual ou parecido com uma âncora
    cadastrada vai ao juiz, como no texto: homônimos (a bandeira da Itália e a seleção italiana, o retrato de George
    Washington e a cidade) não podem cair na mesma âncora. Devolve {indice: id existente, ou None para âncora nova}."""
    arq = pasta / "04_julgamento.json"
    casos, indices_do_caso = [], {}
    for indice, a in propostas.items():
        cands = bc.candidatas([a["nome"], *a.get("variantes", [])], banco.ancoras_ativas())
        if cands:
            n = len(casos) + 1
            indices_do_caso[n] = indice
            casos.append({"caso": n, "proposta": {"nome": a["nome"], "descricao": a["descricao"],
                                                  "variantes": a.get("variantes", [])},
                          "candidatas": [etapas._ficha(c) for c in cands]})
    feito = ler_json(arq)
    if feito is not None and feito.get("casos") == casos:
        decisoes = {d["caso"]: d for d in feito["decisoes"]}
    else:
        claude_cli.contexto.update(encomenda=lote_id, etapa="ancoras")
        decisoes = etapas.julgar(casos, config)
        gravar_json(arq, {"casos": casos, "decisoes": list(decisoes.values())})
    resultado = {indice: None for indice in propostas}
    for n, indice in indices_do_caso.items():
        d = decisoes.get(n)
        validos = {c["id"] for c in casos[n - 1]["candidatas"]}
        if d and d["decisao"] == "mesma" and d.get("id_existente") in validos:
            resultado[indice] = banco.resolver(d["id_existente"]) or d["id_existente"]
            registrar_log(lote_id, "ancoras", "mesma", d["motivo"],
                          {"proposta": propostas[indice]["nome"], "id": d["id_existente"]})
        else:
            registrar_log(lote_id, "ancoras", "nova", d["motivo"] if d else "juiz não decidiu; na dúvida, nova",
                          {"proposta": propostas[indice]["nome"]})
    return resultado


def _registrar(cat, itens, avaliacao, critica, banco, canon, lote_id, est, pasta, config):
    por_indice = {it["indice"]: it for it in itens}
    dados = carregar_catalogo(cat["id"])
    status = {normalizar(e["nome"]): e for e in dados["entidades"]}

    # a) decisões do redator e do crítico
    candidatos = []
    for av in avaliacao["itens"]:
        it = por_indice.get(av["indice"])
        if it is None:
            continue
        ent = status.get(normalizar(it["nome"]))
        resumo = {"entidade": it["nome"], "pergunta": av.get("pergunta")}

        def recusar(decisao, motivo):
            registrar_log(lote_id, "figuras", decisao, motivo, resumo)
            if ent:
                ent["status"] = "reprovada"

        if not av["aprovado"]:
            recusar("reprovada", av["motivo"])
            continue
        faltam = _completa(av, cat)
        if faltam:
            recusar("descartada", f"avaliação incompleta: {faltam}")
            continue
        c = critica.get(av["indice"])
        if c is None:
            recusar("descartada", "o crítico não avaliou esta pergunta")
            continue
        if c["decisao"] == "descartar":
            recusar("descartada", f"crítico: {c['motivo']}")
            continue
        if c["decisao"] == "reescrever":
            r = c.get("reescrita")
            if not r:
                recusar("descartada", "crítico: reescrita pedida mas não fornecida")
                continue
            registrar_log(lote_id, "figuras", "reescrita", c["motivo"],
                          {"antes": dict(resumo), "depois": {"pergunta": r["pergunta"], "resposta": r["resposta"]}})
            av = {**av, "pergunta": r["pergunta"], "resposta": r["resposta"]}
            if r.get("distratores"):
                av["distratores"] = r["distratores"]
            resumo["pergunta"] = av["pergunta"]
        tema, subtema = cat["destinos"][av["destino"]]
        p = {"id": "q00000", "tema": tema, "subtema": subtema, "ancora": "a", "angulo": FAMILIAS[av["familia"]],
             "tipo": av["tipo"], "pergunta": av["pergunta"], "resposta": av["resposta"]}
        if av["tipo"] == "multipla":
            p["distratores"] = av.get("distratores", [])
        p["fonte"] = it["fonte"]
        p["imagem"] = {"arquivo": "q00000.jpg", "origem": it["origem"], "autor": it["autor"], "licenca": it["licenca"]}
        # Coleção temática (MANIFESTO §6): o catálogo marca as suas perguntas; "exclusiva" as tira do jogo original,
        # e "subtema_colecao" dá o subtema delas no modo da coleção (um só, ou um por família).
        p.update({k: cat[k] for k in ("colecao", "exclusiva") if cat.get(k)})
        sub_col = cat.get("subtema_colecao")
        sub_col = sub_col.get(av["familia"]) if isinstance(sub_col, dict) else sub_col
        if sub_col:
            p["subtema_colecao"] = sub_col
        erros = bc.erros_pergunta(p, canon)
        if av["tipo"] == "multipla":
            erros = list(dict.fromkeys(erros + bc.erros_distratores(p)))
        elif bc.so_multipla(cat):
            erros.append("pergunta aberta: o jogo original só tem múltipla escolha (MANIFESTO §6)")
        if erros:
            recusar("descartada", "; ".join(erros))
            continue
        a = av["ancora"]
        variantes = [v for v in dict.fromkeys([it["nome"], *a.get("variantes", [])])
                     if normalizar(v) != normalizar(a["nome"])]
        candidatos.append({"indice": av["indice"], "av": av, "it": it, "ent": ent, "resumo": resumo, "p": p,
                           "proposta": {"nome": a["nome"], "descricao": a["descricao"], "variantes": variantes}})

    # b) âncoras e saturação
    ligacao = _resolver_ancoras({c["indice"]: c["proposta"] for c in candidatos}, banco, pasta, config, lote_id)
    novas, reservados = {}, set()   # nome normalizado -> âncora nova deste lote
    por_ancora = {k: list(v) for k, v in banco.perguntas_por_ancora(cat).items()}
    limite = bc.limite_por_ancora(cat)
    da_colecao = {k: list(v) for k, v in banco.colecao_por_ancora(cat["colecao"]).items()} if cat.get("colecao") else {}
    prontos = []
    for c in candidatos:
        id_ancora, nova = ligacao.get(c["indice"]), None
        if id_ancora is None:
            chave = normalizar(c["proposta"]["nome"])
            nova = novas.get(chave)
            if nova is None:
                nova = {"id": banco.novo_id_ancora(c["proposta"]["nome"], reservados), "nome": c["proposta"]["nome"],
                        "descricao": c["proposta"]["descricao"]}
                if c["proposta"]["variantes"]:
                    nova["variantes"] = c["proposta"]["variantes"]
                nova["fontes"] = c["it"]["fonte"]
                erros = bc.erros_ancora(nova)
                if erros:
                    registrar_log(lote_id, "figuras", "descartada", "âncora inválida: " + "; ".join(erros), c["resumo"])
                    continue
                reservados.add(nova["id"])
                novas[chave] = nova
            id_ancora = nova["id"]
        ps = por_ancora.get(id_ancora, [])
        livre = _silhueta_livre(cat)
        if livre and any(bc.silhueta(p) for p in da_colecao.get(id_ancora, [])):
            registrar_log(lote_id, "figuras", "descartada", f"âncora {id_ancora} já tem silhueta", c["resumo"])
            continue
        if not livre and (len(ps) >= limite or sum(1 for p in ps if "imagem" in p) >= bc.limite_figura_por_ancora(cat)):
            registrar_log(lote_id, "figuras", "descartada", f"âncora {id_ancora} saturada", c["resumo"])
            continue
        marcada = {**c["p"], "imagem": {**c["p"]["imagem"], "revelacao": True}} if c["it"].get("revelacao") else c["p"]
        da_colecao.setdefault(id_ancora, []).append(marcada)   # para duas silhuetas do lote não irem à mesma âncora
        if not livre:
            por_ancora.setdefault(id_ancora, []).append(c["p"])
        c["p"]["ancora"], c["nova"] = id_ancora, nova
        prontos.append(c)

    # c) repetidos: a pergunta nova não pode perguntar o mesmo fato que outra do banco sobre a mesma âncora
    if prontos:
        claude_cli.contexto.update(encomenda=lote_id, etapa="repetidos")
        para_checar = [{"_indice": c["indice"], "ancora": c["p"]["ancora"], "pergunta": c["p"]["pergunta"],
                        "resposta": c["p"]["resposta"]} for c in prontos]
        ficam = {x["_indice"] for x in etapas.checar_repetidos({"id": lote_id, **{k: cat[k] for k in ("colecao", "exclusiva") if cat.get(k)}},
                                                          banco, para_checar, pasta, config)}
        prontos = [c for c in prontos if c["indice"] in ficam]

    # d) teto de respostas de ano (MANIFESTO §9), só no jogo original; a entidade cortada volta ao catálogo
    if not cat.get("exclusiva"):
        prontos, cortados = bc.cortar_anos(prontos, bc.MAX_ANO_LOTE_FIGURA, chave=lambda c: c["p"])
        for c in cortados:
            registrar_log(lote_id, "figuras", "descartada", "passa do teto de respostas de ano no lote", c["resumo"])
            if c["ent"]:
                c["ent"]["status"] = "nova"

    # e) gravação
    numero = banco.proximo_numero()
    registradas = []
    for c in prontos:
        qid = f"q{numero:05d}"
        p = {**c["p"], "id": qid, "imagem": {**c["p"]["imagem"], "arquivo": qid + ".jpg"}}
        if c["nova"] and c["nova"]["id"] not in banco.ancora_por_id:
            banco.adicionar_ancora(c["nova"])
        it = c["it"]
        if "silhueta" in it:   # personagens: silhueta com revelação só quando o redator a escolheu
            principal, revelacao = (it["silhueta"], it["revelacao"]) if c["av"].get("usar_silhueta") else (it["imagem"], None)
        else:                  # pokémon: sempre silhueta (imagem) e revelação; os outros catálogos, só a imagem
            principal, revelacao = it["imagem"], it.get("revelacao")
        (BANCO_DIR / "imagens" / (qid + ".jpg")).write_bytes(open(principal, "rb").read())
        if revelacao:
            p["imagem"]["revelacao"] = qid + "_revelacao.jpg"
            (BANCO_DIR / "imagens" / p["imagem"]["revelacao"]).write_bytes(open(revelacao, "rb").read())
        banco.perguntas.append(p)
        av = c["av"]
        est["familias"][av["familia"]] = est["familias"].get(av["familia"], 0) + 1
        est["niveis"][str(av["nivel"])] = est["niveis"].get(str(av["nivel"]), 0) + 1
        est["registradas"] += 1
        if c["ent"]:
            c["ent"]["status"] = "usada"
        registradas.append(p)
        numero += 1
        registrar_log(lote_id, "figuras", "registrada", f"{av['familia']}, nível {av['nivel']}", {"id": qid, **c["resumo"]})
    for e in dados["entidades"]:
        if e.get("status") == "em_uso":
            e["status"] = "reprovada"
    gravar_json(catalogo_arquivo(cat["id"]), dados)
    banco.estado["concluidas"].append(lote_id)
    banco.salvar()
    registrar_log(lote_id, "figuras", "concluida", f"{len(registradas)} de {len(itens)} figuras entraram no banco")
    print(f"  → {len(registradas)} de {len(itens)} figuras entraram no banco.", flush=True)
    return registradas
