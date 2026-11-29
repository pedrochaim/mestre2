# Pipeline de geração de perguntas — Mestre2

Gera perguntas seguindo o [MANIFESTO](../manifesto/MANIFESTO.md), usando o **Claude Code em modo não interativo** (`claude -p`).

**Não há custo de API.** O pipeline usa a conta do claude.ai em que o Claude Code está logado, e cada chamada consome a cota do seu plano. Se a cota acabar no meio, o pipeline para e **retoma da mesma etapa** quando você rodar o comando de novo.

## Requisitos

- Claude Code instalado e logado (`claude auth status` deve mostrar `loggedIn: true`).
- Python 3 com o pacote `jsonschema` (`pip install jsonschema`).

## Como usar

Todos os comandos são rodados a partir da raiz do projeto.

**1. Encomende perguntas** editando `pipeline/encomendas.json`:

```json
{
  "id": "geografia_paises_01",
  "tema": "Geografia",
  "subtema": "Países e Capitais",
  "quantidade": 50,
  "multipla": 10,
  "angulos_alvo": ["nome", "conexao", "causa"],
  "observacoes": "Texto livre para o gerador (opcional)."
}
```

| Campo | Obrigatório | Descrição |
|---|---|---|
| `id` | ✔ | Único, minúsculo, sem acento, com `_`. Identifica a encomenda para sempre |
| `tema`, `subtema` | ✔ | Exatamente como em `manifesto/temas_subtemas.json` |
| `quantidade` | ✔ | Quantas perguntas gerar. Algumas serão descartadas pelo caminho. Padrão do projeto: **50**, para diluir o custo fixo de cada chamada (MANIFESTO §12) |
| `multipla` | — | Só nas encomendas exclusivas de uma coleção: quantas do tipo `multipla`. No jogo original, desde 2026-11-29, toda pergunta é `multipla` e o campo é ignorado |
| `angulos_alvo` | — | Ângulos a priorizar |
| `observacoes` | — | Instruções extras para o gerador |

**2. Rode:**

```
python pipeline/rodar.py executar
```

Isso processa todas as encomendas que ainda não foram concluídas. Outras opções:

```
python pipeline/rodar.py executar --encomenda geografia_paises_01   # só uma encomenda
python pipeline/rodar.py executar --ate gerar                       # para depois da geração, para inspecionar
python pipeline/rodar.py simular --encomenda geografia_paises_01    # só grava o prompt, sem chamar o Claude
python pipeline/rodar.py validar                                    # confere o banco inteiro
python pipeline/rodar.py relatorio                                  # distribuição por subtema, ângulo e tipo
python pipeline/rodar.py consolidar                                 # procura e funde âncoras duplicadas
python pipeline/rodar.py dificuldade [--forcar]                     # popularidade na Wikipédia → dificuldade (1 a 5)
python pipeline/recriticar_figuras.py --simular                     # crítica das figuras já no banco, sem gravar
python pipeline/recriticar_figuras.py [--manter q01734,q01663]      # aplica (mantendo as perguntas indicadas)
```

## O que acontece em cada encomenda

| Etapa | Quem faz | Arquivo em `trabalho/<id>/` |
|---|---|---|
| 1. **gerar** | Claude (Opus, esforço alto), com a Parte I do manifesto (regras de conteúdo), as âncoras e as perguntas já existentes no subtema | `01_prompt.md`, `01_geracao.json` |
| 2. **validar** | Python: esquema, lista canônica, distratores e duplicatas de perguntas já existentes | `02_validado.json` |
| 3. **criticar** | O Python baixa das URLs de `fonte` a abertura e as passagens ligadas à pergunta (`fontes.py`). Claude (Sonnet, esforço médio), **sem web e numa chamada só**, também com a Parte I do manifesto: confere o fato nos trechos (campo `apoio`: trecho, conhecimento ou contradito), confere a precisão literal do enunciado, aplica os critérios de qualidade e aprova, reescreve ou descarta cada pergunta | `03_fontes.json`, `03_prompt.md`, `03_critica_bruta.json`, `03_criticado.json` |
| 4. **ancoras** | Python procura no cadastro âncoras com nome igual ou parecido. Só a âncora que o gerador indicou pelo `id` passa direto; as outras com candidatas vão ao juiz (Claude, Sonnet), que compara as descrições, porque nome igual não basta (homônimos). Checa se as URLs respondem, aplica os limites por âncora e descarta o que repete um fato já perguntado sobre a mesma âncora | `04_julgamento.json`, `04_repetidos.json`, `04_ancoras.json` |
| 5. **registrar** | Python: atribui os ids `q00001`… e grava no banco | — |

**Retomada:** uma etapa cujo arquivo já existe é pulada. Para **refazer** uma etapa, apague o arquivo dela e os das etapas seguintes.

**O LLM nunca escreve no banco.** Ele só devolve JSON num formato fixo, e quem decide o que gravar é o Python.

## Arquivos

```
pipeline/
├── encomendas.json        ← você edita
├── rodar.py               ← comandos
├── etapas.py              ← as cinco etapas
├── banco.py               ← banco, validação, semelhança, checagem de URLs
├── claude_cli.py          ← chamada ao `claude -p`, com prompt de sistema mínimo
├── autopiloto.py          ← executa a programação do MANIFESTO §17 sozinho
├── figuras.py             ← etapa de figuras (catálogos, imagens, avaliação com visão)
├── plano.json             ← metas por tema e subtema, orientações e catálogos de figura
├── catalogos/             ← entidades curadas de cada catálogo de figura
├── fontes.py              ← baixa as fontes e escolhe os trechos para o crítico
├── comparar_critico.py    ← refaz a crítica de um lote com outro modelo, sem gravar no banco
├── comum.py               ← caminhos, arquivos, normalização, log
├── prompts/               ← gerar.md, criticar.md, reescrever.md, julgar_ancora.md, repetidos.md,
│                             curar_catalogo.md, figuras.md, criticar_figuras.md
├── esquemas/              ← formato obrigatório das respostas do Claude em cada etapa
├── banco/
│   ├── perguntas.json     ← o banco de perguntas
│   ├── ancoras.json       ← o cadastro de âncoras
│   └── estado.json        ← encomendas concluídas
├── trabalho/<id>/         ← resultados intermediários de cada encomenda
├── log/AAAA-MM-DD.jsonl   ← toda decisão automática, com motivo
└── log/consumo.jsonl      ← tokens, turnos, duração e custo equivalente de cada chamada
```

## Auditoria

Toda decisão automática fica no log: pergunta descartada, reescrita, aprovada, âncora fundida ou rejeitada, e avisos de variedade. Cada linha tem data, encomenda, etapa, decisão, motivo e a pergunta envolvida. A revisão humana é opcional (MANIFESTO, princípio 10).

Para ver o que aconteceu com as perguntas de uma encomenda, filtre o log pelo campo `encomenda`.

## Onde mexer

| Para mudar… | Edite… |
|---|---|
| O que é uma boa pergunta | `manifesto/MANIFESTO.md`, Parte I. O gerador e o crítico recebem só o texto acima da marca `FIM DAS REGRAS DE CONTEÚDO` |
| Instruções específicas de cada etapa | `prompts/gerar.md`, `prompts/criticar.md`, `prompts/julgar_ancora.md` |
| Formato das respostas do Claude | `esquemas/` (precisa acompanhar `manifesto/pergunta.schema.json`) |
| Temas e subtemas | `manifesto/temas_subtemas.json` (só por acréscimo) |

## Só múltipla escolha no jogo original (desde 2026-11-29)

A Arena, o modo principal, só joga múltipla escolha. Por isso **o jogo original só tem perguntas `multipla`**, e as abertas são tratadas à parte (MANIFESTO §6 e §17, v0.97):

- **Perguntas novas:** os esquemas do gerador e do redator de figuras só aceitam `multipla` nos lotes do jogo original (`bc.so_multipla`), e uma aberta que escape é descartada. As exclusivas de uma coleção seguem com as duas formas.
- **Metas do autopiloto:** contam só as múltiplas (`na_meta` em `autopiloto.py`). As abertas ficam fora delas, mas continuam contando na saturação por âncora e na checagem de repetidos. **Rode a conversão antes de religar o autopiloto**, senão ele repõe com perguntas novas o que a conversão daria.
- **Abertas antigas:** `converter_abertas.py` as converte em `multipla`, com o mesmo id, enunciado e resposta. As que não funcionam como múltipla escolha continuam abertas, para o tratamento à parte:

```
python pipeline/converter_abertas.py piloto                  # 100 abertas de texto sorteadas, Sonnet e Haiku lado a lado
python pipeline/converter_abertas.py rodar historia_01 --temas História --n 1400
python pipeline/converter_abertas.py relatorio piloto        # refaz trabalho/converter_abertas/piloto/relatorio.html
python pipeline/converter_abertas.py aplicar piloto --redator sonnet --simular
python pipeline/converter_abertas.py aplicar piloto --redator sonnet   # grava no banco (autopiloto parado)
powershell -ExecutionPolicy Bypass -File pipeline\iniciar_conversao.ps1   # `tudo`: todas as abertas de texto, tema a tema,
                                                                         # fora da conversa (saída em log/conversao_saida.txt)
python pipeline/converter_abertas.py piloto --figuras --n 24 --redatores sonnet   # as abertas com figura
powershell -ExecutionPolicy Bypass -File pipeline\iniciar_conversao.ps1 --figuras --esperar-pid <pid da de texto>
                                                                         # (saída em log/conversao_figuras_saida.txt)
```

| Etapa | Quem | Arquivo em `trabalho/converter_abertas/<rodada>/` |
|---|---|---|
| 1. distratores | Claude (Sonnet, esforço médio; Haiku para comparar): converte ou recusa, e escreve 3 distratores | `1_<redator>_NN.json` |
| 2. conferência | Python: `erros_distratores` descarta; `avisos_distratores` manda para a crítica | — |
| 3. prova às cegas | Dois testadores, Claude Haiku e Claude Sonnet, em esforço baixo, sem saber a certa: respondem e apontam alternativas também defensáveis ou eliminadas pelo enunciado; os sinais se somam. Nunca mede dificuldade | `2_<redator>_prova_<testador>_NN.json` |
| 4. crítica das suspeitas | Claude (Sonnet, esforço médio), com os trechos das fontes: aprova, troca ou mantém só aberta | `3_<redator>_critica_NN.json`, `3_<redator>_fontes.json` |
| 5. relatório e aplicação | Python: a convertida vira `multipla`. Com `--figuras`, as abertas com figura: prompts próprios (`converter_figuras.md`, `prova_cega_figuras.md`, `criticar_distratores_figuras.md`), o redator e o testador (só o Haiku) abrem cada imagem, lotes de 12, e o relatório mostra a miniatura. No `tudo`, cada tema é aplicado, exportado para o app e commitado (só o banco de perguntas, a pasta da conversão e o `perguntas.json` do app); o `tudo` segura a trava do autopiloto, espera a cota como ele, roda até 3 chamadas ao mesmo tempo (`--paralelo`) e para entre temas com `pipeline/PARAR` | `resultado_<redator>.json`, `relatorio.html`; recusadas em `trabalho/converter_abertas/recusadas.json` |

## Autopiloto (programação até 10 000 perguntas)

O `autopiloto.py` executa a programação do MANIFESTO §17 sozinho, fora de qualquer conversa:

```
python pipeline/autopiloto.py                 # roda até a meta, esperando a cota quando preciso
python pipeline/autopiloto.py --max 3         # para depois de 3 trabalhos
python pipeline/autopiloto.py --so-texto      # só lotes de texto (ou --so-figuras)
python pipeline/autopiloto.py --catalogos biomas_ambientes,rochas_minerais   # só figuras destes catálogos
python pipeline/autopiloto.py --publicar 5    # a cada 5 trabalhos, git push e deploy no Firebase
python pipeline/autopiloto.py --status        # mostra o progresso contra as metas e sai
python pipeline/autopiloto.py --limite-sessao 90   # usa no máximo 90% da sessão de 5 horas (padrão: 95)
```

- **Escolha do trabalho:** primeiro o **tema com menos perguntas no banco** (texto mais figura); dentro dele, texto ou figura pelo que falta mais em proporção à meta do tema. Texto: o subtema mais atrasado do tema ganha uma encomenda nova, montada a partir do `plano.json` (orientação do subtema, orientação geral e rodízio de ângulos). Figura: o catálogo do tema com o maior déficit **relativo** à sua meta, para que os catálogos de um tema cresçam juntos (nenhum passa de 40% do tema).
- **Limite da sessão:** o autopiloto usa no máximo **95% da sessão de 5 horas** do plano (`--limite-sessao 95`; `100` desliga). Cada chamada ao `claude -p` sai em fluxo (`stream-json`), e o uso informado pelo Claude Code (`rate_limit_event`, janela `five_hour`) fica em `log/cota.json`. Antes de cada chamada, se o uso já chegou ao limite e a sessão ainda não renovou, ele espera até a renovação, mais 2 minutos, e retoma da mesma etapa. O uso só é conhecido depois de uma chamada, então a última chamada antes do limite pode passar um pouco dele. `--status` mostra o uso atual.
- **Cota:** se o Claude responde que a cota acabou ("You've hit your session limit · resets 6:10pm", "usage limit", "rate limit", "overloaded", 429 ou 529), o autopiloto espera até o horário de liberação informado, mais 2 minutos (ou 15 minutos, se a mensagem não tiver horário), e retoma da mesma etapa. Outras falhas, inclusive tempo limite, são tentadas 3 vezes; depois, o subtema ou o catálogo é pausado e o lote é **abandonado**: vai para `abandonados` em `banco/estado.json` (id, fila, motivo e data), e não para `concluidas`. O que ele já fez continua na pasta de trabalho. Nem o autopiloto nem o `rodar.py executar` sem `--encomenda` pegam um lote abandonado. Depois de corrigir a causa, `python pipeline/autopiloto.py --retomar <lote>` o devolve à fila e tira a pausa da fila dele, e o lote retoma da etapa em que parou. `--status` lista os abandonados.
- **Assunto esgotado:** dois lotes seguidos de um subtema com menos de 20 perguntas aproveitadas pausam o subtema. Um catálogo sem entidades aproveitáveis também é pausado. Os pausados ficam em `banco/estado.json`.
- **Depois de cada trabalho:** exporta as perguntas para o app e faz um commit local. Push e deploy só com `--publicar`.
- **Parar:** crie o arquivo `pipeline/PARAR`. O autopiloto termina o trabalho atual e sai. A trava `pipeline/autopiloto.lock` impede dois autopilotos ao mesmo tempo.
- **Diário:** `log/autopiloto.jsonl` (cada evento) e `log/autopiloto_status.json` (o estado atual).
- **Enquanto ele roda, nada mais grava no banco:** cada lote grava o banco inteiro no fim.

## Etapa de figuras

O `figuras.py` faz as perguntas com figura de reconhecimento (MANIFESTO §6), a partir dos **catálogos** do `plano.json`:

| Passo | O que faz | Arquivo em `trabalho/fig_<catálogo>_<n>/` |
|---|---|---|
| 0. curadoria | Se o catálogo tem poucas entidades livres, o Claude (Opus) propõe mais 40, em três camadas, sem repetir as do catálogo nem as do banco | `catalogos/<catálogo>.json` |
| 1. preparo | Escolhe entidades das três camadas e baixa a imagem principal: Wikidata/Commons (`P18`, bandeira `P41`, mapa `P242`), PokéAPI (silhueta e revelação) ou, no catálogo `cenas`, TMDB (só imagens sem texto; chave em `pipeline/tmdb_chave.txt` ou na variável `TMDB_CHAVE`, fora do git) e Commons; no catálogo `personagens`, Fandom, AniList, superhero-api e Wikipédia, na ordem dada no `titulo` da entidade (com fundo transparente, prepara também a silhueta e a revelação, e o redator escolhe). Confere a licença, põe fundo branco, guarda um trecho da Wikipédia e sugere família e nível, puxando para as metas de variedade | `01_selecao.json`, `01.jpg`… |
| 2. avaliação | O Claude (Sonnet) **abre cada imagem**, reprova as ruins (texto que entrega a resposta, montagem, assunto ambíguo) e escreve a pergunta | `02_avaliacao.json` |
| 3. crítica | O Python baixa os trechos das fontes (`fontes.py`). O Claude (Sonnet, esforço médio), sem a imagem, mas sabendo o que ela mostra, confere o fato, o vazamento, a resposta única e os distratores, e aprova, reescreve ou descarta | `03_fontes.json`, `03_critica.json` |
| 4. registro | Liga à âncora (nomes iguais ou parecidos vão ao juiz, como no texto), respeita a saturação (no máximo 8 perguntas por âncora e 3 com figura no jogo original; 5 e 2 nas coleções), descarta o que repete um fato já perguntado sobre a mesma âncora, copia a imagem e grava | `04_julgamento.json`, `04_repetidos.json` |

## Coleções (modo Pokémon)

Perguntas com `colecao` saem no modo de jogo da coleção; com `exclusiva`, só nele; `subtema_colecao` é o subtema dentro do modo (MANIFESTO §6, "Coleções"). As diretrizes do modo Pokémon (subtemas do modo, público, figuras) estão em [`../manifesto/modo_pokemon.md`](../manifesto/modo_pokemon.md). O autopiloto não conta as exclusivas nas metas e não roda os catálogos delas. Os lotes são feitos à mão:

```
python pipeline/colecao.py status pokemon                        # quantas perguntas a coleção tem, por forma e por subtema
python pipeline/colecao.py figuras pokemon_modo --lotes 3        # lotes de figura do catálogo exclusivo
python pipeline/rodar.py executar --encomenda pokemon_texto_01   # lote de texto (encomenda com colecao, exclusiva e subtema_colecao)
python pipeline/pokemon_dados.py executar --atributos 70 --tipo 45 --regiao 30 --evolucao 40   # feitas de dados do PokéAPI, sem LLM
```

## Saturação por âncora

O assunto de uma pergunta é a sua âncora. Desde a programação de 10 000 perguntas:
- uma âncora com 5 perguntas no banco inteiro, somando texto e figura, não recebe outra;
- o gerador recebe a lista das âncoras do tema que já têm 2 ou mais perguntas em outros subtemas, para evitá-las;
- na etapa de âncoras, cada pergunta nova cuja âncora já tem perguntas é comparada com essas perguntas por uma chamada pequena ao Sonnet (`prompts/repetidos.md`). Se perguntar o mesmo fato, sai.

## Consumo

O pipeline foi desenhado para gastar pouca cota (MANIFESTO §11 e §12):

| Etapa | Modelo e esforço | Web | Custo equivalente por lote de 20 |
|---|---|---|---|
| gerar | Opus, alto | não | US$ 0,50 a 0,70 |
| criticar | Sonnet, médio, numa chamada só | não: os trechos vêm de `fontes.py` | cerca de US$ 0,22 |
| julgar âncoras | Sonnet, médio | não | cerca de US$ 0,03 |

O custo equivalente em API aparece em `log/consumo.jsonl`. Não há cobrança: ele serve só para comparar o peso das chamadas.

Para testar outro crítico num lote já concluído, sem mexer no banco:

```
python pipeline/comparar_critico.py historia_idade_media_01 sonnet medium
```

## Configuração

Os modelos, o esforço e o tempo limite de cada etapa ficam em `CONFIG`, no início de `rodar.py`. Os limiares de semelhança (duplicata de pergunta: 0,85; candidata a âncora igual: 0,60) ficam no início de `banco.py`.
