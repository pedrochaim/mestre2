# Manifesto de Perguntas — Mestre2

> **Versão preliminar 1.02 — 2026-12-01**
>
> Este documento define **o que é uma boa pergunta** no Mestre2 e **como o banco de perguntas é organizado e produzido**. Vale para qualquer pessoa ou modelo que crie, revise ou processe perguntas.
>
> Ele tem duas partes:
> - **Parte I — Regras de conteúdo (§1 a §9):** o que uma pergunta deve ser. É a parte que o gerador e o crítico automáticos recebem.
> - **Parte II — Organização e processo (§10 a §18):** esquemas, fluxo de produção, decisões, pendências, o jogo, o app e a programação até 10 000 e até 20 000 perguntas. É a referência de quem mantém o projeto.
>
> Arquivos relacionados:
> - [`pergunta.schema.json`](pergunta.schema.json) e [`ancora.schema.json`](ancora.schema.json): esquemas
> - [`temas_subtemas.json`](temas_subtemas.json): lista canônica de temas e subtemas
> - [`exemplos_perguntas.json`](exemplos_perguntas.json) · [`exemplos_ancoras.json`](exemplos_ancoras.json)
> - [`proposta_temas_subtemas.md`](proposta_temas_subtemas.md): histórico da revisão da lista canônica
> - [`../pipeline/README.md`](../pipeline/README.md): o pipeline que produz as perguntas
> - [`../app/`](../app/): o app que usa as perguntas numa partida (§16)
> - [`modo_trilha_da_vida.md`](modo_trilha_da_vida.md): rascunho do segundo modo de jogo, em concepção (§15)
> - [`modo_pokemon.md`](modo_pokemon.md): o modo Pokémon e a coleção de perguntas de pokémon (§6, §15, §16, §17)

---

# Parte I — Regras de conteúdo

## 1. Princípios

1. **As perguntas vêm antes das regras.** O banco não depende de nenhuma regra de jogo. Um bom banco serve a qualquer regra, e o contrário não é verdade.
2. **A pergunta é ouvida, não lida.** Quem responde nunca vê o texto, e só vê uma figura quando a pergunta tiver uma (§6). Quem lê é um jogador comum, não um apresentador, e o papel muda a cada pergunta (§15). Se não funciona em voz alta, não funciona.
3. **Uma pergunta, uma resposta.** Se duas respostas podem ser defendidas, a pergunta está errada.
4. **Profundidade vem do fato, não da obscuridade.** Uma pergunta surpreendente sobre algo famoso vale mais que uma pergunta sobre algo que ninguém conhece.
5. **A variedade é medida, não esperada.** Cada pergunta tem uma âncora e um ângulo, e o equilíbrio do banco é conferido com números.
6. **Toda pergunta tem fonte e resiste ao tempo.** Nada de "atual", "recente" ou recordes que ainda podem ser batidos.
7. **Errar deve ser interessante.** Quem erra deve pensar "que legal", e não "que injusto".
8. **Menos e melhor.** Na dúvida, descarte.
9. **O esquema é estável.** Ele só muda por acréscimo de campos opcionais, nunca por remoção, renomeação ou mudança de tipo (§10).
10. **O fluxo é automático.** Nenhuma etapa depende de aprovação humana. A revisão humana é uma auditoria opcional, não um gargalo (§11).

---

## 2. Como uma pergunta é classificada

Cada pergunta tem quatro coordenadas:

| Coordenada | Responde a | Origem dos valores |
|---|---|---|
| `tema` | Qual área do conhecimento? | Lista fechada (§3) |
| `subtema` | Qual recorte dentro do tema? | Lista fechada (§3) |
| `ancora` | Sobre quem ou o quê, especificamente? | Cadastro de âncoras (§4) |
| `angulo` | Que tipo de coisa se pergunta? | Lista fechada (§5) |

- **`tema` e `subtema`** organizam o banco e permitem encomendar lotes.
- **`ancora`** controla a **profundidade** e a **repetição**: quantas perguntas existem sobre cada entidade.
- **`angulo`** controla a **variedade**: a mesma âncora, perguntada de ângulos diferentes, gera perguntas genuinamente diferentes.

---

## 3. Temas e subtemas

A lista canônica tem **8 temas e 73 subtemas** e fica em [`temas_subtemas.json`](temas_subtemas.json):

| Tema | Subtemas |
|---|---|
| Geografia | Países e Capitais · Cidades e Monumentos · Relevo e Maravilhas Naturais · Rios e Lagos · Oceanos, Mares e Ilhas · Clima e Biomas · Povos e Idiomas · Bandeiras e Símbolos · Geografia do Brasil |
| História | Pré-História e Idade do Bronze · Egito Antigo · Grécia Antiga · Roma Antiga · Antigas Civilizações do Oriente · Américas Pré-Colombianas · Idade Média · Idade Moderna · Idade Contemporânea · Primeira Guerra Mundial · Segunda Guerra Mundial · História do Brasil · História da África |
| Natureza | Mamíferos · Aves, Répteis e Anfíbios · Vida Marinha · Insetos e Invertebrados · Plantas e Fungos · Dinossauros e Fósseis · Evolução Humana · Ecossistemas e Ambientes Extremos · Geologia e História da Terra |
| Ciências | Astronomia e Espaço · Física · Química · Matemática · Corpo Humano e Medicina · Tecnologia e Computação · Invenções e História da Ciência · Biologia e Genética · Meio Ambiente e Energia |
| Artes e Pensamento | Literatura Brasileira · Literatura Mundial · Pintura · Escultura e Arquitetura · Música Clássica · Teatro e Ópera · Mitologia · Religiões · Filosofia |
| Entretenimento | Cinema · Séries e TV · Música Brasileira · Música Internacional · Jogos Eletrônicos · Anime e Mangá · Quadrinhos · Jogos de Tabuleiro e Cartas |
| Esportes | Futebol · Vôlei · Basquete · Tênis · Automobilismo · Olimpíadas · Lutas e Artes Marciais · Outras Modalidades |
| Cotidiano | Culinária e Bebidas · Língua Portuguesa e Expressões · Marcas e Produtos · Folclore e Tradições Brasileiras · Costumes pelo Mundo · Objetos do Dia a Dia · Moda e Vestuário · Transportes |

- Cada pergunta tem **um tema e um subtema**, escritos **exatamente** como na lista, com acentos e maiúsculas.
- Uma **pequena sobreposição** entre subtemas é tolerada.
- **A lista só cresce por acréscimo.** Nenhum subtema é renomeado, dividido ou fundido, para não reclassificar perguntas já existentes.
- **Escopo dos subtemas acrescentados em 2026-10-01:**
  - *Geografia do Brasil:* estados, capitais, regiões, relevo e rios do Brasil. Países e Capitais fica com os outros países.
  - *História da África:* reinos, impérios e personagens africanos, da Antiguidade à descolonização. O Egito faraônico continua em Egito Antigo.
  - *Biologia e Genética:* células, DNA, hereditariedade, evolução e classificação dos seres vivos. O corpo humano e as doenças continuam em Corpo Humano e Medicina.
  - *Meio Ambiente e Energia:* fontes de energia, poluição, reciclagem, aquecimento global e conservação. Climas e biomas continuam em Geografia › Clima e Biomas.
- **Regra de desempate:** quando dois subtemas servem, vale **o mais específico**. Uma pergunta sobre o Dia D é *Segunda Guerra Mundial*, e não *Idade Contemporânea*.

---

## 4. Âncoras

A âncora é **a entidade sobre a qual a pergunta é feita**: uma pessoa, lugar, obra, evento, espécie, objeto ou conceito específico.

- **A âncora é o assunto, não necessariamente a resposta.** Em "Quem fundou o Império Mongol?", a âncora é *Império Mongol*, e a resposta é Gengis Khan.
- **Uma única âncora por pergunta:** a entidade sobre a qual está o fato perguntado. Em perguntas de `comparacao` e `conexao`, escolha a entidade **menos óbvia**, porque é nela que está o conhecimento. Em "O que o planeta anão Plutão e o elemento plutônio têm em comum?", a âncora é *Plutônio*.
- **Regra de granularidade:** a âncora é **uma entidade específica**, com nome próprio ou como um conceito bem delimitado, e **nunca uma área inteira**.

| ✅ Âncora | ❌ Não é âncora (é tema ou subtema) |
|---|---|
| Copa do Mundo FIFA de 1970 | Futebol |
| Pelé | Futebolistas brasileiros |
| Penicilina | Medicina |
| Império Mongol | Idade Média |

Cada âncora é registrada com:
- **`nome`:** forma preferida em português;
- **`descricao`:** uma frase que identifica a entidade sem ambiguidade. É o que separa *Mercúrio, o planeta* de *Mercúrio, o elemento químico*;
- **`variantes`:** outras grafias e nomes da entidade, como "Genghis Khan" para Gengis Khan. São variantes do **nome da âncora**, e não respostas aceitas para uma pergunta;
- **`fontes`:** uma ou mais URLs confiáveis sobre a entidade, em qualquer idioma.

**Popularidade e dificuldade estimada.** O pipeline mede quanto cada âncora é procurada na Wikipédia e usa isso para estimar a dificuldade das perguntas sobre ela. O LLM não participa dessa estimativa (§12).
- **Medida:** média mensal de visitas de pessoas (sem robôs) aos artigos da âncora na Wikipédia em **português** e em **inglês**, nos últimos 12 meses completos. Os dois artigos são ligados pelo item do Wikidata.
- **Pontuação:** média geométrica que dá 2/3 do peso ao português, o público do jogo, e 1/3 ao inglês, a fama mundial. O inglês é antes convertido para a escala do português (÷15). Se faltar o artigo numa das línguas, vale só a outra.
- **Dificuldade**, de 1 (fácil) a 5 (difícil), por faixas fixas da pontuação: ≥ 20 000 visitas por mês → 1 · ≥ 5 000 → 2 · ≥ 1 500 → 3 · ≥ 500 → 4 · abaixo → 5. As faixas são fixas para que a dificuldade de uma pergunta não mude quando o banco cresce.
- **Dificuldade percebida** (2026-10-12): no app, quem lê pode avaliar a pergunta em cinco níveis, de muito fácil a muito difícil (§16, "Avaliação"). Essa avaliação poderá mudar o campo `dificuldade`, como **informação adicional à popularidade**, e não no lugar dela. **Por enquanto só é registrada:** não altera o campo, e a dificuldade, estimada ou percebida, **não orienta a criação de perguntas**. A ideia é coletar dados antes de decidir como usá-los.
- **Uso apenas ilustrativo:** a dificuldade só é **exibida**, na ficha da pergunta no app. Ela **não é usada** para nenhuma decisão do projeto: nem no sorteio, nem em proporções do banco, encomendas, regras de variedade, crítica, pontuação ou tabuleiro. Também não é enviada ao gerador nem ao crítico.
- **Limites:** é uma estimativa da **fama da âncora**, e não da pergunta. Não enxerga o ângulo, então um fato obscuro sobre algo famoso continua difícil. Também confunde interesse com conhecimento: um conceito conhecido de todos, mas pouco pesquisado, como os cartões amarelo e vermelho, sai difícil.

**Limites por âncora** (o pipeline descarta o que passar deles):
- no máximo **3 perguntas por âncora** em cada lote (2 até 2026-10-27), nunca com o mesmo ângulo;
- no máximo **2 perguntas com o mesmo ângulo** para uma mesma âncora, no banco inteiro;
- no máximo **8 perguntas por âncora** no banco inteiro (3 até 2026-10-23, 5 até 2026-10-27), somando texto e figura, e no máximo **3 com figura** (2 até 2026-10-27). As exclusivas de uma coleção têm conta à parte (§6, "Coleções");
- uma pergunta nova não pode perguntar **o mesmo fato** que outra já existente sobre a mesma âncora, mesmo com outras palavras.

**Homônimos são âncoras diferentes.** Nome igual não basta: Pelé e a pele, o clube Cruzeiro e a constelação do Cruzeiro do Sul, a cidade de Washington e George Washington, um país e a sua bandeira ou a sua seleção são entidades distintas. É a `descricao` que decide.

---

## 5. Ângulos

O ângulo é **o tipo de conhecimento pedido**. Ele é definido pela **relação entre a resposta e a âncora**: para classificar uma pergunta, complete a frase *"a resposta é ___ da âncora"*.

| `angulo` | A resposta é… | Exemplo |
|---|---|---|
| `autoria` | Quem criou, descobriu, fundou ou venceu a âncora | "Em 1928, quem descobriu a penicilina?" |
| `tempo` | Quando ela ocorreu, ou a ordem em relação a outra coisa | "Em que século caiu Constantinopla?" |
| `lugar` | Onde ela está, ocorreu ou surgiu | "Em que país fica Machu Picchu?" |
| `numero` | Uma quantidade ou medida dela | "Quantos ossos tem o corpo humano adulto?" |
| `nome` | A origem do nome, um apelido ou um significado | "O nome Venezuela significa pequena versão de qual cidade?" |
| `causa` | O porquê dela, ou uma consequência dela | "Que doença matou boa parte da população da Europa no século quatorze?" |
| `composicao` | Uma parte, um membro ou um ingrediente dela | "Que fruta é a base do guacamole?" |
| `atributo` | Uma característica, propriedade ou função dela | "Qual é a moeda do Japão?" |
| `comparacao` | A que se destaca num grupo por um critério | "Qual é o maior oceano do mundo?" |
| `conexao` | O traço comum entre ela e outra entidade | "O que o planeta anão Plutão e o elemento plutônio têm em comum?" |
| `identidade` | A própria âncora, a partir de uma descrição | "Em que livro uma raposa ensina que somos responsáveis por aquilo que cativamos?" |

- **Prioridade:** quando mais de um ângulo servir, vale o **mais específico**. `identidade` e `atributo` são os mais genéricos e só valem **quando nenhum outro serve**.
- **Variedade dentro do ângulo:** perguntas do mesmo ângulo não devem seguir o mesmo molde de frase. Cinco perguntas do tipo "X é a cidade famosa, mas qual é a capital?" cansam, mesmo que cada uma seja boa.
- Os ângulos `conexao` e `nome` costumam produzir as perguntas mais memoráveis e devem ser **encomendados ativamente**.

---

## 6. Tipos de pergunta

| `tipo` | Como é jogada | Campo extra |
|---|---|---|
| `aberta` | O questionador lê e o respondente responde livremente | — |
| `multipla` | O questionador lê a pergunta e depois as alternativas | `distratores`: exatamente 3 |

- Os valores fixos, como os de `tipo` e `angulo`, são sempre minúsculos e sem acento. O app traduz para exibição.
- **Verdadeiro ou falso não existe.** Funciona mal em voz alta e dá 50% de acerto no chute.
- **Resposta que é um ano ou uma data: sempre `multipla`.** Quando a resposta é um ano específico ("1969") ou uma data mais detalhada ("15 de novembro de 1889", "2 de fevereiro"), a pergunta é obrigatoriamente de múltipla escolha, com ou sem figura. Os distratores são anos (ou datas) próximos e críveis, no mesmo formato da resposta, nenhum deles também correto. A regra vale só quando **a resposta é o próprio ano ou a data**: século e década ("século dezenove", "década de 1970") e respostas em que o ano identifica outra coisa, como uma edição de Olimpíada ou de Copa ("Londres 2012", "1970, no México"), podem continuar abertas. Essas perguntas têm um teto no jogo original (§9).
- **Só múltipla escolha no jogo original** (desde 2026-11-29). A Arena, o modo principal, só joga múltipla escolha, e toda pergunta nova do jogo original é `multipla`. As perguntas abertas são tratadas **à parte**, fora do fluxo de produção (§11) e das metas (§17). As que já estavam no banco são convertidas em múltipla escolha, com o mesmo enunciado e a mesma resposta (§17); as que não funcionam assim continuam abertas, à espera desse tratamento. As exclusivas de uma coleção (modo Pokémon) seguem com as duas formas.
- **Metade aberta, metade múltipla escolha** (de 2026-10-27 a 2026-11-28). O jogo original buscou as duas formas na mesma proporção, em cada tema, para que um modo só de múltipla escolha tivesse perguntas de todos os temas. Foi substituída pela regra acima.

### Distratores

- São as **alternativas erradas**. Ficam **separadas** da resposta, e **o app embaralha** as quatro opções na hora de exibir.
- Devem ser **críveis**: da mesma categoria, época e escala da resposta. Em obras de ficção, pelo menos um vem da mesma franquia. A melhor alternativa errada é a confusão clássica, a que quem conhece o assunto pela metade escolheria (Constantino, quando a resposta é Teodósio).
- São **compatíveis com todas as pistas do enunciado**: nenhum pode ser eliminado pelo próprio enunciado. Se ele diz que o nome da retina vem de "um objeto de pescador em latim" (Rede), os distratores são objetos de pescador (Anzol, Boia, Vara). É o defeito mais comum ao converter uma aberta, cujo enunciado traz pistas para ajudar a lembrar.
- **Nenhum também correto**, nem em parte, nem por outra data, outro nome da mesma coisa ou uma categoria que inclui a resposta. E a resposta **não destoa**: as quatro alternativas têm a mesma forma (nome completo, tamanho, artigo, plural, parênteses, vírgula, "ou"), e algarismos ou extenso como a resposta. Nas partidas, a única alternativa com parênteses era quase sempre a certa (113 de 114 no banco, em 2026-11-30): **parênteses só nas quatro alternativas, no mesmo formato**, e o pipeline tira da resposta a observação entre parênteses que nenhum distrator tem.
- Cada alternativa tem **no máximo 4 palavras**, porque ninguém guarda quatro frases longas de memória.
- Só existem em perguntas do tipo `multipla`.

### Perguntas com figura

Uma pergunta de qualquer tipo pode ter uma **figura** (campo `imagem`). O questionador lê o enunciado em voz alta e **mostra a figura** ao respondente. O texto e a resposta continuam fora da vista dele.

> **Só escreve uma pergunta com figura quem examinou a imagem.** O gerador de texto nunca cria perguntas com figura: elas saem da etapa de figuras, em que o LLM abre cada imagem antes de escrever (§17). Uma pergunta sem o campo `imagem` nunca se refere a uma foto ou figura.

- **A figura é a pergunta.** A resposta sai de **reconhecer o que a imagem mostra**: "Que cidade é esta?", "Que animal é este?", "Qual é este pokémon?", "Quem pintou este quadro?", "Em que museu fica este quadro?". Teste: se trocar "este animal" pelo nome dele deixasse a pergunta igualmente boa, a figura é só enfeite, e a pergunta está errada.
- **O enunciado é curto** e diz o que se deve reconhecer (cidade, animal, monumento). Pode trazer uma pista que **ajude a distinguir**, mas que **não identifique sozinha**. Teste: cubra a imagem e leia só o enunciado; se dá para responder, a pista entrega a resposta, e a figura virou enfeite. Pistas que entregam: "Que estadista, chamado de Chanceler de Ferro, é este?" (Bismarck), "Que astro é este, o único satélite natural da Terra?" (Lua), "Que prato, feito com feijão preto e carnes, é este?" (feijoada), "Quem é esta jogadora, apelidada de Rainha?" (Hortência). Pistas que ajudam sem entregar: a época, o país, o grupo ("Que pintor holandês do século dezessete…", "Que felino africano é este?").
- **Âncora e ângulo:** a âncora é o que aparece na figura. Perguntar o que ela é dá o ângulo `identidade`; perguntar algo que só se sabe depois de reconhecê-la usa o ângulo correspondente (`autoria` para o pintor, `lugar` para o museu). As regras de variedade (§9), que limitam `identidade`, valem para os lotes do gerador e não para as perguntas com figura.
- **Tipos de figura:** lugares (cidades, monumentos, paisagens), animais, plantas, objetos e artesanato, festas populares, contornos de mapa, personagens de lendas, obras de arte em domínio público (pinturas, gravuras), pokémon e personagens de anime, mangá, quadrinhos e desenhos animados. Pinturas com direitos autorais, como as de Tarsila do Amaral, Portinari ou Dalí, ficam de fora por enquanto, porque não há fonte boa de imagem para elas.
- **Um único assunto por imagem:** nada de montagens nem pranchas com assuntos diferentes, como várias espécies ou várias obras. **Exceção:** uma montagem com cenas ou com o elenco de **uma única obra** vale, porque o assunto continua sendo um só (os retratos dos protagonistas de *Os Normais*, por exemplo), desde que não tenha texto. Montagens de pôster, com título ou créditos, continuam proibidas. Vale foto; ilustração ou escultura só para o que não pode ser fotografado, como os personagens de lendas (Saci, Mula sem cabeça).
- **Pessoas:** figuras públicas, ou brincantes e participantes de festas públicas (Parintins, bumba meu boi, cavalhadas). Fotos de pessoas comuns em outros contextos continuam proibidas.
- **Recorte permitido:** uma placa ou legenda que entregue a resposta pode ser cortada da imagem, já que as licenças livres permitem obras derivadas.
- **Política de imagens:** por padrão, imagens do Wikimedia Commons com licença livre (CC BY, CC BY-SA ou domínio público). **Enquanto o jogo não tiver fins comerciais, a arte oficial também é aceita** onde não existe imagem livre: pokémon e personagens de anime, mangá e quadrinhos. Autor, licença ou crédito e a página de origem são sempre registrados. Se o jogo passar a ter fins comerciais, essas imagens precisam ser revistas.
- **Exceção, Pokémon:** a arte oficial, com o crédito "© Nintendo / Creatures / GAME FREAK", e a Bulbapedia como fonte da âncora e da pergunta. A imagem vem do Bulbagarden Archives ou, como a Bulbapedia bloqueia acesso automatizado, da mesma arte oficial no repositório público do PokéAPI (`raw.githubusercontent.com/PokeAPI/sprites`), que fica registrado em `origem`. É arte oficial, aceita pela política de imagens acima, e não licença livre.
- **Pokémon em silhueta:** como na vinheta "Quem é esse pokémon?" do desenho, a figura da pergunta é a **silhueta preta** da arte oficial sobre raios azuis e amarelos, e a arte colorida, sobre o mesmo fundo, só aparece em "Mostrar resposta" (campo `revelacao` da imagem). A silhueta precisa ser reconhecível pela forma; se for uma mancha, ou se puder ser confundida com outro pokémon, a pergunta é reprovada.
- **Variedade dos pokémon:** "Quem é esse pokémon?" não deve ficar só nos muito conhecidos (Pikachu, os iniciais, os lendários famosos). Entram também pokémon de **todas as gerações**, **formas básicas e intermediárias**, e não só a evolução final (Charmeleon, Ivysaur, Pupitar, Grovyle), e pokémon **menos conhecidos**, que só quem jogou aquela geração reconhece. Os emblemáticos continuam, mas como uma parte pequena do catálogo. Para os menos conhecidos, a múltipla escolha com distratores de silhueta parecida deixa a pergunta justa.
- **Personagens de anime, mangá e quadrinhos:** a arte oficial do personagem, com o crédito "Arte oficial dos detentores dos direitos, via <fonte>". As fontes, em ordem: os wikis de fãs do **Fandom** (que costumam ter arte de corpo inteiro com fundo transparente), o **AniList** (anime e mangá), o **superhero-api** (heróis e vilões da Marvel e da DC) e a **Wikipédia** (a imagem do quadro de informações). A fonte da pergunta é a página do personagem no Fandom, no AniList ou na Wikipédia.
  - **Silhueta quando a imagem permite:** com fundo transparente, **um personagem sozinho**, de corpo inteiro e contorno característico, a figura vira silhueta com revelação, como nos pokémon. Senão, a pergunta mostra a imagem colorida e vai além do nome (a obra, o autor, o grupo) ou pede o nome em múltipla escolha, com distratores parecidos. Quem decide é o redator que abre a imagem.
  - **Variedade:** a mesma regra dos pokémon. No máximo 1 em cada 5 personagens é um protagonista emblemático (Goku, Naruto, Mônica, Homem-Aranha). Os outros são coadjuvantes, vilões e personagens de obras menos famosas, de várias épocas e países, com uma boa parte de quadrinhos brasileiros.
- **Cinema e TV:** três tipos de figura.
  - **Cenas de filmes e séries** (catálogo `cenas`): imagens de cena do **TMDB** (The Movie Database), só as **sem texto**, e, como reserva, trailers e fotos de divulgação em domínio público do Commons. Perguntas: de que filme ou série é a cena, quem dirigiu, em que década se passa ou foi lançado, que ator interpreta o personagem que aparece. A fonte da pergunta é o artigo da Wikipédia, com a página do TMDB.
  - **Personagens de filmes e séries** (catálogo `personagens`, o mesmo de anime e quadrinhos): Darth Vader, Chaves, Harry Potter. A imagem precisa mostrar **o personagem pedido**: um redirecionamento pode trocá-lo por outro (no Fandom, "Darth Vader" leva à página de Anakin Skywalker, com o Anakin sem máscara).
  - **Atores e atrizes** (catálogo `musicos_atores`): fotos livres do Commons, de preferência com uma pergunta que vai além do nome (o filme pelo qual ganhou um prêmio, o personagem que marcou a carreira).
  - **Variedade:** no máximo 1 em cada 5 é um emblemático (O Poderoso Chefão, Star Wars, Friends). Cerca de **um terço é brasileiro** (filmes, novelas, humorísticos, séries), e o resto varia de décadas e de países, e não fica só em Hollywood.
  - **Sem spoilers:** nada de perguntar sobre o final, a reviravolta ou a morte de um personagem.
  - **Crédito do TMDB:** o app informa que usa a API do TMDB e não é endossado nem certificado por ele, como pedem os termos de uso.
- **Proibido:** capas de álbuns, pôsteres, telas de título, logotipos, fotos de imprensa e cenas com legenda ou com o nome da obra escrito. O texto entrega a resposta.

### Diretrizes de criação das perguntas com figura

O objetivo é variedade e profundidade: o banco não deve virar uma sequência de "que animal é este?" sobre os bichos mais famosos.

**1. Catálogos de figura.** As perguntas com figura saem de **catálogos**, que são listas de entidades do mesmo tipo: bandeiras, mamíferos, pinturas, estádios, retratos, pokémon. Um catálogo não pertence a um subtema. Cada entidade vai para o subtema em que ela se encaixa melhor, e o mesmo catálogo pode alimentar vários temas:
- **Retratos:** História (governantes, líderes), Ciências (cientistas), Artes e Pensamento (escritores, compositores, filósofos), Esportes (atletas), Entretenimento (músicos, atores).
- **Pinturas:** Artes e Pensamento › Pintura, ou História, quando retratam um acontecimento.
- **Bandeiras:** Geografia › Bandeiras e Símbolos (as atuais) e História (as históricas).
- **Edifícios:** Geografia › Cidades e Monumentos, Escultura e Arquitetura, ou o subtema histórico da época.

Um subtema não precisa ter perguntas de texto para receber perguntas com figura, e a âncora de uma figura não precisa ter perguntas de texto.

**2. A âncora é o que aparece na imagem**, mesmo quando a pergunta vai além do reconhecimento. A saturação por âncora (§17) soma perguntas de texto e com figura.

**3. Famílias de pergunta.** Toda pergunta com figura começa por reconhecer a imagem. O que muda é o que se pergunta depois:

| Família | Ângulo | O que se pergunta | Exemplos |
|---|---|---|---|
| **O que é** | `identidade` | O nome do que aparece | "Que animal é este?", "Qual é este pokémon?", "Que estádio é este?" |
| **Quem fez** | `autoria` | O autor da obra, do projeto ou da invenção | "Quem pintou este quadro?", "Que arquiteto projetou este prédio?" |
| **Onde** | `lugar` | Onde o assunto fica ou de onde vem | "Que cidade é esta?", "De que país é esta bandeira?", "Em que museu fica este quadro?" |
| **Quando** | `tempo` | A época ou o acontecimento | "Que acontecimento este quadro retrata?", "Em que século esta igreja foi construída?" |
| **Que parte** | `composicao` | Uma parte ou detalhe destacado | "De que quadro é este detalhe?", "Como se chama esta peça do motor?" |
| **Que tipo** | `atributo` | O estilo, a técnica, a categoria | "Que estilo arquitetônico é este?", "Que técnica de pintura é esta?" |
| **Com o que se liga** | `conexao` | Um segundo fato, que só se alcança depois de reconhecer a imagem | "Em que pokémon este evolui?", "Que clube manda os jogos neste estádio?" |

**4. Três níveis de profundidade**, definidos pela pergunta e não pela fama da âncora:
- **Nível 1, reconhecer:** o assunto é emblemático e a pergunta é direta ("Que pintura é esta?" para a Mona Lisa). Em geral, aberta.
- **Nível 2, distinguir:** é preciso separar o assunto de outros parecidos, como a espécie exata, a cidade a partir de um bairro, o pintor entre contemporâneos, ou um detalhe em vez da obra inteira. Em geral, múltipla escolha com distratores do mesmo tipo.
- **Nível 3, ir além:** reconhecer e dar um passo de conhecimento (a família "com o que se liga", "quando" ou "que tipo"). O enunciado nunca nomeia o assunto da imagem.

Em cada catálogo, a mistura alvo é de **40% no nível 1, 40% no nível 2 e 20% no nível 3**. O nível é escolhido na hora de escrever a pergunta, e não estimado depois (§4).

**5. Escolha das entidades em camadas.** Cada catálogo é uma lista **curada**, montada a partir de listas da Wikipédia e do Wikidata e revisada pelo LLM ou por uma pessoa, em três camadas: **emblemáticos** (o que quase todo mundo reconhece), **conhecidos** (o que o público informado reconhece) e **de aficionado** (o que só quem gosta do assunto reconhece). Cada lote de figuras tira entidades das três camadas, para não esgotar primeiro os emblemáticos. A popularidade na Wikipédia não decide a escolha (§4).

**6. Regras de variedade das perguntas com figura**, além das de §9:
- num lote de figuras, **pelo menos duas famílias**, quando o catálogo permite mais de uma;
- nas perguntas com figura de um tema, **pelo menos três catálogos**, e nenhum catálogo passa de **40%** delas (as metas dos catálogos respeitam esse teto, e o autopiloto faz os catálogos de um tema crescerem juntos);
- uma família não passa de **60%** de um catálogo (por exemplo, nem toda pintura é "quem pintou?");
- no máximo **três perguntas com figura por âncora**, de famílias diferentes e com imagens diferentes (a obra inteira e um detalhe, a fachada e uma vista aérea).

**7. Imagens que pedem observação.** Além da imagem principal do Wikidata, valem um detalhe recortado de uma obra, um ângulo menos visto de um lugar ou uma foto histórica. O recorte é permitido (§6). A imagem nunca pode ser ambígua: se o detalhe também existe em outra obra, a pergunta está errada.

**8. Distratores de figura** (múltipla escolha): do mesmo catálogo e **visualmente parecidos** com a resposta (outro felino de manchas, outra catedral gótica, outro pintor impressionista), e nenhum deles pode também descrever a imagem.

**Critérios da figura**, além dos de §8:
- [ ] **Nada na imagem entrega a resposta:** placas, legendas, letreiros, marcas d'água, bandeiras.
- [ ] **Resposta única diante da imagem:** atenção a réplicas, paisagens parecidas e monumentos que ficam entre duas cidades. A Ponte Luís I liga o Porto a Vila Nova de Gaia, por isso a pergunta é pela cidade "do outro lado da ponte".
- [ ] **Legível num celular** a um braço de distância.
- [ ] **O enunciado é verdadeiro para esta foto específica**, e não só para o assunto: o ponto de vista, o lado e o que aparece nela.
- [ ] **Nem óbvia nem impossível:** a Torre Eiffel de frente é fácil demais; um bairro qualquer de uma cidade grande, difícil demais. A imagem precisa ter o que permite reconhecer o assunto (a silhueta, o monumento, a pelagem). Para assuntos menos conhecidos, use `multipla`.

### Coleções

Uma **coleção** é um conjunto de perguntas sobre um mesmo universo, com um modo de jogo próprio (decidido em 2026-10-13). Cada coleção tem um documento próprio com as diretrizes dela; a única até agora é a de **pokémon**, do modo Pokémon, em [`modo_pokemon.md`](modo_pokemon.md).

- A pergunta da coleção tem o campo `colecao`. O modo da coleção sorteia só as perguntas dela, de qualquer tema.
- **Exclusiva** (campo `exclusiva`): a pergunta sai **só no modo da coleção**, nunca no jogo original (Master e Linear).
- **Subtema da coleção** (campo `subtema_colecao`): uma coleção pode ter subtemas próprios, definidos no documento dela, que dividem as perguntas dentro do modo. Eles não substituem tema e subtema, e a lista canônica (§3) não muda. A folga para sobreposição entre eles também é definida no documento da coleção.
- As perguntas da coleção seguem esta Parte I: tema e subtema, âncora, fontes, redação e critérios. Podem ser com ou sem figura.
- **Regras de conteúdo próprias:** o documento de uma coleção pode ter regras de conteúdo para as exclusivas dela, que partem desta Parte I e prevalecem sobre ela onde divergirem. Nos lotes exclusivos, o gerador e o crítico recebem esta Parte I e, depois dela, essas regras.
- **Saturação das exclusivas:** é contada só dentro da coleção, com o limite definido no documento dela, e as exclusivas não contam na saturação do jogo original, porque uma partida nunca sorteia os dois conjuntos.
- As exclusivas não contam nas metas do jogo original (§17), e o autopiloto não as produz: os lotes delas são rodados à mão.

### Perguntas com áudio

Uma pergunta de qualquer tipo pode ter um **trecho de áudio** (campo `audio`), decidido em 2026-10-12. O questionador lê o enunciado e manda o trecho tocar **na tela grande** (modo mesa), para todos ouvirem; o celular de quem lê não toca o som. **Até segunda ordem, as perguntas com áudio ficam fora do jogo:** o app não as sorteia em nenhum modo (§16), enquanto os trechos são revistos.

- **De reconhecimento**, como as figuras: a pergunta pede para reconhecer o que se ouve ("De que país é este hino nacional?", "Que música é esta?", "Que animal faz este som?", "Que instrumento é este?", "De que compositor é esta peça?"). O enunciado nunca diz o que toca; pode trazer uma pista que ajude sem entregar ("Que ave do Cerrado…").
- **Categorias:** hinos nacionais (Geografia › Bandeiras e Símbolos); música clássica e ópera (Artes e Pensamento › Música Clássica, Teatro e Ópera); música brasileira antiga (Entretenimento › Música Brasileira); sons de animais (Natureza, no subtema do bicho); instrumentos (Música Clássica, Música Brasileira ou Música Internacional, conforme o instrumento).
- **Só áudio livre**, porque o repositório e o site são públicos: domínio público, CC0, CC BY ou CC BY-SA, sem NC nem ND. Gravações comerciais de música popular **não entram**: a composição fica protegida até 70 anos depois da morte do autor, e a gravação, até 70 anos depois de publicada. Na música brasileira antiga, a composição e a gravação precisam estar em domínio público no Brasil: autores mortos há mais de 70 anos (Chiquinha Gonzaga, Ernesto Nazareth, Zequinha de Abreu, Catulo da Paixão Cearense, Carlos Gomes) e gravação publicada há mais de 70 anos. *Pelo Telefone*, de Donga (morto em 1974), por exemplo, fica de fora. Boas fontes: os hinos da Banda da Marinha dos EUA e os sons do Serviço de Pesca e Vida Selvagem dos EUA (obras do governo americano, em domínio público), o Musopen e as gravações antigas da Casa Edison, todos no Wikimedia Commons.
- **O LLM não ouve áudio.** A pergunta sai dos metadados do arquivo (título, descrição, categorias, origem) e das fontes, e **uma pessoa ouve o trecho** antes de ele entrar no banco, na página que o pipeline gera (§17).
- **O trecho:** de 6 a 30 segundos, escolhido para ser reconhecível (o tema famoso de uma peça, o começo de um hino, o canto típico de uma ave), com entrada e saída suaves e volume igualado. Nas gravações antigas, o trecho pula o anúncio do locutor, que muitas vezes diz o nome da música.
- **Saturação:** o áudio conta no limite de 8 perguntas por âncora, e cada âncora tem no máximo 1 pergunta com áudio.
- **Resposta específica e justa:** o nome da música, do país, do animal ou do instrumento. Quando o som não permite distinguir a espécie ou o instrumento exato de outros parecidos (uma coruja de outra, o acordeão do bandoneón), a pergunta é `multipla`, sem distratores que soem igual.

---

## 7. Redação para voz

**Enunciado (`pergunta`):**
1. **No máximo 30 palavras**, idealmente até 20.
2. **O contexto vem primeiro e a pergunta por último:** "Em 1928, num laboratório de Londres, quem descobriu a penicilina?".
3. **Nada que dependa de ver o texto:** sem parênteses, aspas, travessões, siglas impronunciáveis, símbolos (%, °, &) ou fórmulas.
4. **Números e séculos por extenso quando a leitura é ambígua:** "no século quatorze", e não "no séc. XIV".
5. **Sem perguntas de grafia**, como "como se escreve…".
6. **Sem negação**, como "qual destes NÃO…". Em voz alta, o "não" se perde.
7. **Sem vazamento:** o enunciado não contém a resposta, parte dela nem palavra derivada dela.
   - ❌ "O que significam os nomes das **capitais** Seul e Astana?" → "Capital"
   - ❌ "Palmeiras e Cruzeiro, fundados por imigrantes **italianos**, tinham que nome?" → "Palestra Itália"
8. **Público informado, mas leigo:** evite termos técnicos desnecessários.

**Resposta (`resposta`):**
- É **direta**: uma palavra, um termo ou uma frase curta, com no máximo cerca de 5 palavras.
- É **específica**: o nome da coisa, e não a categoria. "Corruíra", e não "um pássaro".
- **Não há lista de variantes.** A resposta é a forma mais completa e mais conhecida, e o questionador julga com bom senso.
- **Parênteses só quando for muito apropriado**, com uma observação curta que evite uma injustiça evidente, como um nome de nascimento muito conhecido: `"Gengis Khan (nascido Temujin)"`. Na maioria das perguntas, não há parênteses. Na **múltipla escolha**, a observação não é necessária, porque o jogador escolhe em vez de dizer a resposta, e só destacaria a certa: lá, parênteses só se as quatro alternativas os tiverem (§6).
- Não traz explicações nem justificativas.

**Fontes (`fonte`):**
- São URLs puras, e não links em markdown.
- São específicas: a página que sustenta **aquele fato**, e não a página inicial de um site.

---

## 8. Critérios de qualidade

Toda pergunta precisa passar em **todos** os critérios abaixo:

- [ ] **Resposta única:** não existe outra resposta defensável. Atenção a apelidos, cargos e títulos: Yashin tinha mais de um apelido, e Weah teve mais de um cargo político.
- [ ] **Sem vazamento:** nem pelo enunciado, nem pelos distratores.
- [ ] **Atemporal:** continua correta daqui a 10 anos.
- [ ] **Verificável:** a fonte citada sustenta a resposta.
- [ ] **Precisa:** cada afirmação do enunciado é **literalmente** verdadeira, e não só a resposta. Desconfie de verbos como *batizou*, *inventou*, *fundou* e de palavras como *único*, *primeiro*, *maior*. "O navegador que batizou a Colômbia" é falso: o país recebeu o nome em homenagem a Colombo.
- [ ] **Justa:** um especialista diria "boa pergunta", e não "que detalhe arbitrário".
- [ ] **Interessante:** acertar dá prazer, ou errar ensina algo.
- [ ] **Audível:** cabe na memória de quem ouve e segue §7.
- [ ] **Bem classificada:** tema, subtema, âncora e ângulo são coerentes com o conteúdo.

---

## 9. Regras de variedade

**Em cada lote (tipicamente 20 a 50 perguntas de um subtema):**
- No máximo **25% num mesmo ângulo**.
- Pelo menos **6 ângulos diferentes**.
- `identidade` + `atributo` somam no máximo **30%**.
- **Respostas que são um ano específico** ("1969", "800 a.C."), somando abertas e múltiplas: no máximo **9%** das perguntas do lote, e no máximo **uma** num lote de figuras, que tem 12 itens (desde 2026-10-30, só no jogo original). Para pedir a época, prefira o século, a década ou a ordem entre dois fatos. O registro descarta o que passar do teto; as perguntas que já estavam no banco ficam.
- No máximo **3 perguntas por âncora**, nunca com o mesmo ângulo (§4).
- **Prefira âncoras centrais e conhecidas**, mesmo que já tenham perguntas, a âncoras novas e obscuras (desde 2026-10-27; antes, "prefira âncoras novas"). O gerador recebe a lista das âncoras e perguntas já existentes no subtema, para aprofundá-las com fatos e ângulos novos, sem repetir fatos.
- **Tentar incluir uma âncora nova a cada 50 perguntas**, tão conhecida quanto as centrais, para manter alguma variedade. Se for difícil achar uma assim, o lote fica sem: uma âncora nova obscura não vale a troca.

**No banco, por subtema:**
- `conexao` + `nome` somam pelo menos **20%**.
- A distribuição por ângulo e por âncora é acompanhada pelo relatório do pipeline, e os lotes seguintes são **encomendados para preencher as lacunas**.

<!-- FIM DAS REGRAS DE CONTEÚDO: o pipeline envia ao gerador e ao crítico apenas o texto acima desta linha. -->

---

# Parte II — Organização e processo

## 10. Esquemas

### Pergunta ([`pergunta.schema.json`](pergunta.schema.json))

```json
{
  "id": "q00004",
  "tema": "História",
  "subtema": "Idade Média",
  "ancora": "imperio_mongol",
  "angulo": "autoria",
  "tipo": "multipla",
  "pergunta": "No século treze, qual líder fundou o Império Mongol?",
  "resposta": "Gengis Khan (nascido Temujin)",
  "distratores": ["Kublai Khan", "Átila", "Tamerlão"],
  "fonte": ["https://pt.wikipedia.org/wiki/Gengis_Khan"]
}
```

| Campo | Obrigatório | Descrição |
|---|---|---|
| `id` | ✔ | `q` + 5 dígitos. Opaco, permanente e nunca reutilizado. Atribuído pelo pipeline |
| `tema` | ✔ | Da lista canônica (§3) |
| `subtema` | ✔ | Da lista canônica. No desempate, o mais específico (§3) |
| `ancora` | ✔ | `id` de uma entrada do cadastro de âncoras (§4) |
| `angulo` | ✔ | Um dos 11 valores (§5) |
| `tipo` | ✔ | `aberta` ou `multipla` (§6) |
| `pergunta` | ✔ | Enunciado para voz (§7) |
| `resposta` | ✔ | Direta e específica, sem lista de variantes (§7) |
| `fonte` | ✔ | Lista com 1 ou mais URLs puras |
| `distratores` | só em `multipla` | Exatamente 3. Proibido em `aberta` (§6) |
| `autor` | — | Autor humano. Só é preenchido quando indicado |
| `dificuldade` | — | 1 (fácil) a 5 (difícil), **calculada** pela popularidade da âncora (§4). Gravada pelo pipeline, nunca escrita pelo LLM. **Apenas ilustrativa**: não entra em nenhuma decisão |
| `colecao` | — | Coleção da pergunta (§6, "Coleções"): `pokemon` ([`modo_pokemon.md`](modo_pokemon.md)). O modo da coleção sorteia só as perguntas dela |
| `exclusiva` | — | `true`: a pergunta da coleção sai só no modo dela, nunca no jogo original |
| `subtema_colecao` | — | Subtema da pergunta dentro do modo da coleção, da lista própria dela (§6, "Coleções") |
| `audio` | — | Trecho de áudio que toca na tela grande (§6, "Perguntas com áudio"): `arquivo` (id da pergunta + `.mp3`, em `pipeline/banco/audios/`), `origem` (página no Commons), `autor` e `licenca`; `inicio` e `duracao` registram o trecho da gravação original |
| `imagem` | — | Figura mostrada ao respondente (§6): `arquivo` (id da pergunta + extensão, em `pipeline/banco/imagens/`), `origem` (página no Commons ou, para Pokémon, no Bulbagarden Archives), `autor` e `licenca`. Opcional: `revelacao`, a imagem mostrada só depois da resposta (id + `_revelacao` + extensão), usada nas silhuetas de Pokémon |

### Âncora ([`ancora.schema.json`](ancora.schema.json))

O cadastro de âncoras (`pipeline/banco/ancoras.json`) é um *arquivo de autoridade*: cada entidade é definida uma única vez, e as perguntas apontam para o seu `id`.

```json
{
  "id": "gengis_khan",
  "nome": "Gengis Khan",
  "descricao": "Líder mongol que fundou o Império Mongol no século XIII.",
  "variantes": ["Genghis Khan", "Temujin", "Chinggis Khan"],
  "fontes": [
    "https://pt.wikipedia.org/wiki/Gengis_Khan",
    "https://www.britannica.com/biography/Genghis-Khan"
  ]
}
```

| Campo | Obrigatório | Descrição |
|---|---|---|
| `id` | ✔ | Minúsculas, sem acentos, com `_`. Permanente e nunca reutilizado |
| `nome` | ✔ | Forma preferida em português |
| `descricao` | ✔ | Uma frase que identifica a entidade sem ambiguidade |
| `fontes` | ✔ | Lista com 1 ou mais URLs de fontes confiáveis, em qualquer idioma |
| `variantes` | — | Outras grafias e nomes |
| `fundida_em` | — | `id` da entrada que absorveu esta. Só aparece após uma fusão (§11) |
| `popularidade` | — | **Calculada:** `periodo` (AAAA-MM/AAAA-MM), `wikidata` (id do item) e visitas mensais aos artigos em `pt` e `en` (§4) |

### Regra de evolução

Os esquemas e as listas fechadas só podem mudar **por acréscimo**: campos opcionais novos ou valores novos. Nunca por remoção, renomeação ou mudança de tipo. Assim, toda pergunta e toda âncora já criadas continuam válidas para sempre.

---

## 11. Fluxo de produção

O fluxo é executado pelo pipeline em [`../pipeline/`](../pipeline/README.md), que usa o Claude Code em modo não interativo, sem custo de API. Cada **encomenda** (tema, subtema, quantidade, número de perguntas de múltipla escolha, ângulos a priorizar) passa por cinco etapas:

```
1. GERAÇÃO     o LLM (Opus) recebe a Parte I deste manifesto e as âncoras e
               perguntas já existentes no subtema, e produz o lote;
               para cada âncora, informa nome, descrição, variantes e fontes
        ↓
2. VALIDAÇÃO   script: esquema, lista canônica, distratores e duplicatas
               de perguntas já existentes
        ↓
3. CRÍTICA     o pipeline baixa trechos das fontes; o LLM (Sonnet, esforço
               médio), sem web e numa chamada só, confere o fato nos
               trechos e aplica os critérios (§8), a redação para voz (§7)
               e a granularidade da âncora (§4); cada pergunta é
               aprovada, reescrita ou descartada
        ↓
4. ÂNCORAS     resolução contra o cadastro (abaixo); checagem das URLs;
               aplicação dos limites por âncora (§4) e da saturação
               (§17); comparação com as perguntas que o banco já tem
               sobre a mesma âncora, para não repetir o fato
        ↓
5. REGISTRO    atribuição dos ids; gravação no banco; avisos de variedade (§9)
        ↓
6. DIFICULDADE popularidade das âncoras novas na Wikipédia; dificuldade
               estimada de todas as perguntas (§4); sem LLM
```

A etapa 6 também pode rodar sozinha, com `python pipeline/rodar.py dificuldade`. Âncoras já medidas no período atual não são medidas de novo, a não ser com `--forcar`.

**O que bloqueia e o que só avisa:**
- **Descartam a pergunta:** erro de esquema ou da lista canônica, pergunta aberta num lote do jogo original (§6), distratores com defeito (não são 3, um é igual à resposta, repetidos, algarismos contra extenso), duplicata de pergunta existente, reprovação pelo crítico, âncora rejeitada, nenhuma fonte respondendo, limites por âncora.
- **Só geram aviso no log:** regras de variedade do lote (§9), enunciado com mais de 30 palavras, resposta longa, distrator com mais de 4 palavras.

**Trechos das fontes:** antes da crítica, o script baixa as páginas citadas em `fonte` (até 3 por pergunta; artigos da Wikipédia pela API, outras páginas sem o HTML) e separa de cada uma a abertura e as passagens com mais palavras em comum com a pergunta e a resposta. Se as fontes forem só da Wikipédia em inglês, lê também o artigo equivalente em português, porque as palavras da pergunta, em português, não casam com um texto em inglês. Páginas inexistentes ou de desambiguação chegam marcadas. O crítico não tem acesso à web: confere o fato nesses trechos e diz, em cada avaliação, de onde veio a confirmação (`apoio`): de um **trecho**, do seu **conhecimento** (quando o trecho não mostra o fato, e só para fatos amplamente documentados) ou se o trecho **contradiz** a pergunta. A contagem de `apoio` vai para o log e mostra quando a escolha de passagens falha.

**Economia de tokens:** o pipeline roda na cota do plano do claude.ai, e cada etapa usa o modelo mais barato que dá conta dela (§12). As encomendas têm **50 perguntas**, para diluir o custo fixo de cada chamada. Toda chamada leva um prompt de sistema mínimo, sem as configurações, os servidores MCP e as skills do Claude Code. O consumo de cada chamada fica em `pipeline/log/consumo.jsonl`, com o custo equivalente em API, que serve só para comparar.

**Reescrita faltando:** o esquema da crítica exige o campo `reescrita` em toda avaliação (vazio quando não se aplica). Se ainda assim o crítico decide reescrever uma pergunta e não manda a versão corrigida, o pipeline pede de novo só essas reescritas, numa chamada pequena. A pergunta só é descartada se a segunda tentativa também falhar. Nos três primeiros lotes de História, antes desta regra, 8 das 60 perguntas se perderam assim.

**O LLM nunca escreve no banco.** Ele devolve JSON num formato fixo, e o script decide o que gravar.

### Resolução de âncoras

1. **Âncora indicada pelo gerador:** se o gerador apontou o `id` de uma âncora da lista do subtema, que ele recebe com as descrições, usa esse `id` e acrescenta as variantes novas. Propostas do mesmo lote com o mesmo nome principal viram uma única âncora.
2. **Candidatas:** nos outros casos, um script seleciona as âncoras cadastradas com nomes iguais ou parecidos. **Nome igual não basta** para ligar a proposta a uma âncora (§4): até a v0.34 bastava, e isso juntou homônimos (§13). Nomes sem nenhuma letra latina nem algarismo, como "@" ou "花見", não entram na comparação.
3. **Juiz (LLM, Sonnet):** compara a proposta com as candidatas, **incluindo as descrições**, e decide se é a **mesma entidade** ou uma **entidade nova**.
4. **Fontes:** se nenhuma URL de uma âncora nova responder, ela é rejeitada, e as perguntas que dependem dela são descartadas.

**Na dúvida, criar em vez de fundir.** Uma duplicata é inofensiva e corrigível depois. Uma fusão errada corrompe as contagens, mostra a âncora errada na ficha do app e ainda acrescenta à âncora variantes que atraem novas fusões erradas.

As perguntas com figura seguem o mesmo caminho: a âncora proposta pelo redator vai ao juiz sempre que há candidatas com nomes parecidos.

### Consolidação periódica

O comando `consolidar` procura pares suspeitos de duplicata no cadastro inteiro, e o juiz decide sobre eles. A entrada absorvida **não é apagada**: recebe `fundida_em` com o `id` da entrada que a absorveu. Assim nenhum `id` deixa de existir, e perguntas antigas continuam válidas.

### Log

Toda decisão automática (descarte, reescrita, aprovação, decisão sobre âncora, fusão, aviso) é registrada com data, encomenda, etapa, decisão, motivo e a pergunta envolvida. É o que permite auditar e reverter qualquer decisão, sem que a aprovação humana seja obrigatória.

---

## 12. Registro de decisões

O esquema foi construído a partir do esquema do projeto anterior (`info/pergunta.schema.json`), com um critério de parcimônia: **um campo só entra se tiver uso concreto e não puder ser derivado de outro**.

| Decisão | Motivo |
|---|---|
| `id` opaco (`q` + 5 dígitos) | Um id que carrega tema ou subtema quebra se a pergunta for reclassificada |
| `tema` e `subtema` mantidos | Organizam o banco e as encomendas. Pequena sobreposição é tolerada, e no desempate vale o mais específico |
| `tema_clean`, `subtema_clean` e `microsubtema_clean` removidos | O código gera a versão sem acentos |
| `microsubtema` removido | Fronteiras arbitrárias e excesso de arquivos. Âncora e ângulo cumprem o papel |
| `tag` removido, e tags livres não adotadas | O que ofereceriam já está coberto por subtema e âncora. Tags livres se multiplicam sem controle |
| `ancora` adicionada, como string única | Controla profundidade e repetição. Se for preciso, `ancoras_extras` entra depois como campo opcional |
| Cadastro de âncoras separado | Evita depender só da Wikipédia em português. Descrição e variantes permitem desambiguar e deduplicar |
| `angulo` adicionado (11 valores) | É o único mecanismo que garante variedade no tipo de pergunta. `obra` saiu, e `atributo` entrou |
| `excecao` removido | No primeiro lote piloto, virou um molde repetitivo ("X é a cidade famosa, mas qual é a capital?") e tendia a perguntas de sim ou não. Removido antes de existir qualquer pergunta no banco, por isso sem violar a regra de evolução |
| `dificuldade` não estimada pelo LLM | Em iterações anteriores, o LLM não conseguiu estimá-la de forma confiável |
| `dificuldade` calculada pela popularidade da âncora na Wikipédia (§4) | Sinal objetivo, gratuito e reprodutível, disponível desde a primeira pergunta. Entra como campo opcional, o que a regra de evolução permite. Os dados de partidas não são usados por enquanto |
| Dificuldade apenas ilustrativa (§4) | É uma estimativa grosseira: mede a fama da âncora, e não a pergunta. Serve de informação na ficha, mas não é confiável o bastante para orientar sorteio, proporções ou geração |
| Época e região não adotadas | Podem ser derivadas das fontes da âncora, por exemplo pelo Wikidata |
| Verdadeiro ou falso removido | Funciona mal em voz alta e dá 50% de acerto no chute |
| `tipo` com valores `aberta` e `multipla` | Minúsculas e sem acento, como todos os valores fixos. O app traduz para exibição |
| `distratores` separados, só em `multipla` | Permite ao app embaralhar e aplicar o 50/50. Elimina a regra de equilibrar A, B, C e D |
| Só múltipla escolha no jogo original; abertas à parte (2026-11-29) | A Arena, o modo principal, só joga múltipla escolha. Converter as abertas já conferidas aproveita o trabalho feito, sem criar pergunta nova nem pesar na saturação da âncora; as que não funcionam como múltipla escolha ficam para um tratamento próprio |
| Sem campo ou fórmula de variantes da resposta | A resposta é direta, com parênteses só quando for muito apropriado. O questionador julga com bom senso |
| `autor` mantido como opcional | Registra a proveniência e custa nada |
| Nova lista de temas e subtemas (8 e 69) | Variedades extinto e redistribuído. Seis subtemas removidos por envelhecerem rápido ou serem difíceis de verificar. Duplicatas fundidas. Lacunas preenchidas. Detalhes em [`proposta_temas_subtemas.md`](proposta_temas_subtemas.md) |
| Fluxo sem validação manual obrigatória | Crítica e resolução de âncoras são automáticas, com log auditável |
| Pipeline pelo Claude Code, sem API | Sem custo adicional: usa a cota do plano do claude.ai. O formato JSON das respostas é garantido pela opção `--json-schema` |
| Granularidade da âncora conferida pelo crítico | Precisa valer para toda âncora nova, e não só para as que se parecem com alguma cadastrada |
| Critério "Precisa" (§8) | No primeiro piloto, o crítico aprovou "o navegador que batizou a Colômbia": conferia a resposta, mas não cada palavra do enunciado |
| Questionador e respondente mudam a cada pergunta (§15) | Não existe um mestre fixo. Todos leem e todos respondem ao longo da partida |
| Tabuleiro e sorteio separados (§15) | São funções independentes. O tabuleiro mudou várias vezes sem mexer no sorteio, e o sorteio serve a qualquer regra |
| Resposta só ao tocar (§15) | O questionador segura o aparelho perto de outros jogadores |
| Repetição permitida e marcada, com as novas primeiro (§15) | O banco ainda é pequeno, e bloquear a repetição travava o sorteio quando um tema se esgotava. A contagem vale entre todos os aparelhos da partida. Substituiu a proibição de repetir, das v0.7 a v0.16 |
| Um registro por sorteio, em `sorteios` (§16) | Com repetição, uma entrada por pergunta faria o resultado da segunda vez apagar o da primeira |
| Avanço pelo sorteio e à mão (§15) | O sorteio registra o resultado de cada pergunta. O ajuste manual cobre correções e regras que o app ainda não implementa |
| Tabuleiro em dois estágios, inspirado no *Master* (§15) | Primeiro o jogador domina o próprio tema, depois dá uma volta por todos os temas |
| Anel central com uma casa por tema, terminando no tema do jogador (§15) | Todos passam por todos os temas, e a última pergunta de cada um é do seu tema. Substituiu a sequência de cores sorteada por partida, usada nas v0.10 e v0.11 |
| Tema inicial sorteado, com troca à mão (§15) | Evita repetir temas entre jogadores sem impedir ajustes do grupo |
| Os 8 temas no tabuleiro, mesmo sem perguntas (§15) | O tabuleiro fica completo desde já. O app avisa quando o tema não tem perguntas |
| Casas do estágio 1 do mesmo tamanho (§15) | Todas as casas valem o mesmo, e o desenho mostra isso. O preço é a borda em cata-vento, em vez de um círculo |
| Cores dos temas herdadas do app antigo (§16) | Continuidade com o jogo anterior. A ordem das cores é a ordem dos braços e do anel |
| Posição do peão guardada no campo `pontos` (§16) | Evitou migrar os dados das partidas existentes. O nome ficou por compatibilidade |
| App sempre escuro (§16) | Poupa bateria em celulares com tela OLED |
| Firebase, sem login, com código de partida (§16) | Tempo real entre aparelhos sem servidor próprio. Entrar com um código curto tem menos atrito que uma conta |
| Perguntas com figura (§6) | Ampliam o repertório com reconhecimento visual. Exceção ao princípio 2: o respondente vê a figura, mas nunca o texto |
| `imagem` como campo opcional, sem novo `tipo` nem novo ângulo | Uma pergunta com figura pode ser aberta ou múltipla, e o ângulo segue a relação entre resposta e âncora. Campo opcional respeita a regra de evolução |
| Arte oficial aceita enquanto o jogo não tiver fins comerciais (§6) | Pokémon e personagens de anime, mangá e quadrinhos não têm imagens livres. A licença livre continua sendo o padrão para o resto |
| Catálogo de personagens com Fandom, AniList, superhero-api e Wikipédia (§6) | Nenhuma fonte cobre tudo: a imagem da Wikipédia às vezes mostra vários personagens ou texto, o AniList só tem o busto, e o Fandom tem arte de corpo inteiro, mas bloqueia robôs (o pipeline baixa pelo curl) |
| Cenas de filmes e séries pelo TMDB, só as sem texto (§6) | O Commons só tem cenas de produções antigas (trailers e fotos de divulgação em domínio público). O TMDB tem cenas de quase toda produção, em alta resolução, e marca as imagens sem texto. Exige uma chave gratuita, que fica fora do git, porque o repositório é público |
| Um terço de cinema e TV brasileiros, e nada de spoilers (§6) | O público é brasileiro, e o cinema americano domina qualquer fonte. Uma pergunta sobre o final estraga a obra para quem ainda vai ver |
| Imagens copiadas para o banco, com o id da pergunta no nome | Licença livre com autor registrado. O nome do arquivo vira o id da pergunta, porque o nome original costuma entregar a resposta, e a cópia não depende de link externo |
| Perguntas em arquivo estático, fora do Firestore (§16) | O banco é pequeno e só muda quando o pipeline roda. Cada leitura no Firestore seria custo e latência à toa |
| Crítica com trechos das fontes baixados pelo script, sem web (§11) | Abrindo as fontes por conta própria, o crítico gastava de 12 a 22 turnos por lote, e cada turno relia o contexto inteiro. Com os trechos no prompt, a crítica é uma chamada só: no lote *Idade Média*, custou US$ 0,22, contra US$ 0,72 a 0,89 do Opus com web, e as decisões bateram em 19 de 20 |
| Crítico Sonnet com esforço médio (§11) | Testado no mesmo lote: o Sonnet com esforço alto e web custou o mesmo que o Opus (US$ 0,72), porque raciocinou mais; com esforço médio e web, não abriu nenhuma fonte. Com os trechos no prompt, o esforço médio basta para conferir o fato |
| Lotes de 50 perguntas (§11) | Cada chamada tem um custo fixo (manifesto, âncoras e perguntas já existentes, prompt de sistema) que se dilui num lote maior. Primeiro lote de 50 (*História do Brasil*): US$ 1,49 por 47 perguntas no banco, ou 3,2 centavos cada, contra 4,0 no lote de 20 da *Segunda Guerra*. A variedade e a taxa de aproveitamento se mantiveram |
| Prompt de sistema mínimo em toda chamada (§11) | O prompt padrão do Claude Code custava cerca de 6 mil tokens por chamada; o mínimo, cerca de 900 |
| Quatro subtemas acrescentados: Geografia do Brasil, História da África, Biologia e Genética, Meio Ambiente e Energia (§3) | Preenchem lacunas apontadas na revisão dos subtemas: o público é brasileiro, a África não tinha lugar, e Ciências tinha poucos subtemas. Renomear, dividir e fundir foi descartado, porque a lista só cresce por acréscimo |
| Nome igual não liga uma proposta a uma âncora; vai ao juiz (§11) | A correspondência exata, sem acento, juntou homônimos: Pelé e pele, Cruzeiro e Cruzeiro do Sul, o navegador e o clube Vasco da Gama. Nomes só com caracteres não latinos ficavam vazios e casavam entre si (Hanami e Tetris foram parar em Arroba) |
| Perguntas com figura passam por crítica e checagem de repetidos (§17) | O redator que escreve também aprovava, sem segunda leitura. Uma figura repetiu o fato de uma pergunta de texto (o inventor da pilha de Volta), com outra data |
| Metas de catálogo de até 40% do tema, escolhidas pelo déficit relativo (§6, §17) | As metas antigas passavam do teto de 40% (pokémon 58%), e o déficit absoluto fazia os catálogos grandes monopolizarem as sessões |
| Manifesto dividido em duas partes | O gerador e o crítico recebem só as regras de conteúdo (Parte I), sem o ruído de esquemas, processo e histórico |
| Âncoras centrais em vez de âncoras novas; limites de 8 por âncora, 3 com figura e 3 por lote (§4, §9) | Em 2026-10-27, nenhuma âncora tinha chegado ao limite de 5, e 80% das 10 188 âncoras tinham uma pergunta só, inclusive 568 das 893 mais famosas (dificuldade 1 ou 2), enquanto 35% das perguntas eram de dificuldade 5. O que empurrava para o obscuro era a orientação "prefira âncoras novas", e não o limite. A orientação foi invertida, e os limites subiram para dar folga quando as âncoras centrais começarem a ser aprofundadas. As coleções mantêm os limites próprios |
| Parênteses só nas quatro alternativas, nunca só na resposta (2026-11-30; §6, §7) | Nas partidas, a única alternativa com parênteses entregava a certa: no banco, era ela em 113 de 114 casos. As 113 foram corrigidas uma a uma, e o pipeline passou a tirar mecanicamente a observação que só a resposta tem. Vírgula, "ou" e "também" só na resposta (65% e 76% de acerto no chute, contra 25% do acaso) e resposta muito mais longa viraram aviso, e as já no banco passaram por uma revisão própria |
| Metade aberta e metade múltipla escolha, por tema (§6, §17) | Prepara um modo de jogo só de múltipla escolha. Com 20% de múltipla nos lotes de texto, o banco tinha 4 185 múltiplas em 12 784 (33%). A fração de cada lote sai do déficit do tema, como a escolha entre texto e figura, e o banco converge sem conversão das abertas existentes |

---

## 13. Lições dos lotes piloto

Dois lotes piloto de 30 perguntas foram rodados em 2026-09-29: *Geografia › Países e Capitais* e *Esportes › Futebol*.

| | Países e Capitais | Futebol |
|---|---|---|
| Entraram no banco | 29 | 30 |
| Reescritas pelo crítico | 6 | 7 |
| Descartadas | 1 | 0 |

- **A geração é boa e variada.** Os 11 ângulos apareceram, dentro dos limites, e poucas perguntas eram óbvias.
- **O crítico pega erros reais**, abrindo as fontes: um "único" contestável (Kiribati), datas erradas (Juventus), respostas duplas (apelidos de Yashin, cargos de Weah) e vazamentos (Seul e Astana, Palestra Itália).
- **Pontos fracos observados:**
  - no primeiro piloto, antes do critério "Precisa", o crítico deixou passar uma imprecisão de redação (`q00008`, Colombo);
  - uma resposta genérica passou ("Um pássaro", `q00031`), o que motivou a regra "resposta específica" (§7);
  - o juiz de âncoras foi chamado três vezes à toa, para pares como "River Plate" e "Ancara". O filtro de candidatas é frouxo demais para nomes curtos.

**Primeiras figuras, depois apagadas (2026-09-30).** As 37 primeiras perguntas com figura (`q00060`, `q00061`, `q00285` a `q00299` e `q00346` a `q00365`) usavam a imagem só como contexto: "este animal é parente de qual outro?", "esta pirâmide cria a ilusão de qual animal?". Trocar "este animal" pelo nome dava no mesmo. Foram todas apagadas e refeitas como perguntas de reconhecimento (§6). Os ids apagados não voltam a ser usados, porque partidas antigas guardam os ids sorteados (`maior_id`, em `pipeline/banco/estado.json`). As lições abaixo, sobre imagens e fontes, continuam valendo.

**Piloto de figuras (2026-09-30).** Duas perguntas feitas à mão, fora do pipeline, em *Geografia › Cidades e Monumentos*: `q00060` (Ponte Luís I → Porto, aberta) e `q00061` (Hallgrímskirkja → Reykjavík, múltipla). As imagens vieram da propriedade P18 do Wikidata, que aponta a imagem principal de cada entidade.
- A imagem principal do Wikidata foi boa nos dois casos: sem texto, sem marca d'água e com licença livre.
- **É preciso olhar a foto e ler a fonte antes de escrever o enunciado.** "Que cidade é esta?" teria duas respostas, porque a ponte liga duas cidades. A foto foi tirada de Gaia, e o enunciado passou a perguntar pela cidade "do outro lado da ponte".

**Figuras de animais (2026-09-30).** Cinco perguntas feitas à mão em *Natureza › Mamíferos* (`q00285` a `q00289`: ocapi, társio, pangolim, damão e panda-vermelho), com a imagem principal do Wikidata.
- A imagem do Wikidata para "pangolim" era uma montagem de uma foto com duas ilustrações; foi trocada pela de uma espécie. Daí a regra de só usar fotos de um único assunto.
- Duas afirmações foram ajustadas ao que a fonte diz: o damão não é "o parente mais próximo do elefante" (a fonte diz que isso é contestado), e sim "muito mais aparentado" a ele que a um roedor, numa múltipla escolha sem sirênios entre as opções; o nome Firefox "teria vindo" de um apelido do panda-vermelho, como a fonte registra.

**Folclore com figura (2026-09-30).** Vinte perguntas feitas à mão em *Cotidiano › Folclore e Tradições Brasileiras* (`q00346` a `q00365`), logo depois do lote automático de 50 do mesmo subtema.
- O lote automático já tinha usado os fatos mais conhecidos (a peneira do Saci, o padre da Mula, os pés do Curupira, os três pedidos da fitinha). As perguntas com figura buscaram outros fatos sobre os mesmos assuntos.
- A imagem principal do Wikidata não existia para vários temas de folclore. Elas vieram de buscas no Commons, e as placas com o nome do assunto foram recortadas (Curupira e carranca).
- Uma pergunta com figura não pode ser gravada enquanto um lote roda: o pipeline carrega o banco no início e o grava inteiro no fim, o que apagaria o que fosse acrescentado no meio.

**Comparação de críticos (2026-09-30).** O lote *História › Idade Média* foi criticado de novo em três configurações, sem mexer no banco (`pipeline/comparar_critico.py`):

| Crítico | Custo | Turnos | Decisões iguais às do Opus |
|---|---|---|---|
| Opus, esforço alto, com web (original) | US$ 0,72–0,89 | 17 | — |
| Sonnet, esforço alto, com web | US$ 0,72 | 12 | 15 de 20 |
| Sonnet, esforço médio, com web | US$ 0,12 | 2 (não abriu as fontes) | 16 de 20 |
| **Sonnet, esforço médio, com trechos** | **US$ 0,22** | **1 chamada** | **19 de 20** |

- Com os trechos, o Sonnet confirmou 14 fatos num trecho e 6 pelo próprio conhecimento, e pegou a página de desambiguação de Orban.
- **Nuances que escaparam** ao Sonnet médio: a destruição da frota mongol de 1274 por tufão é contestada (só o Opus notou); "batalhas navais" entrega a resposta do fogo grego (só o Sonnet alto notou).

**Primeiros lotes com o pipeline econômico (2026-09-30).**

| | *Segunda Guerra Mundial* (20) | *História do Brasil* (50) |
|---|---|---|
| Entraram no banco | 19 | 47 |
| Geração (Opus, alto) | US$ 0,52 | US$ 1,07 (36 mil tokens de raciocínio) |
| Crítica (Sonnet, médio, com trechos) | US$ 0,22 | US$ 0,39 |
| Juiz de âncoras | US$ 0,02 | US$ 0,04 |
| **Custo por pergunta no banco** | **4,0 centavos** | **3,2 centavos** |
| Fato confirmado num trecho | 19 de 20 | 44 de 50 |
| Reescritas / descartadas pelo crítico | 2 / 1 | 5 / 2 |

- Nenhuma reescrita se perdeu: o esquema com `reescrita` obrigatória dispensou a chamada de recuperação.
- O crítico com trechos pegou fonte inexistente (Pampulha), fonte sobre a entidade errada (o objeto lampião, e não Lampião) e uma "explicação mais aceita" que a fonte trata só como uma das versões (pau-brasil).
- O ângulo `nome` passou um pouco do limite nos dois lotes (5 de 19 e 12 de 47).

**Fontes em inglês (2026-09-30).** No lote *Natureza › Mamíferos*, 57 das 59 fontes eram da Wikipédia em inglês, e o crítico confirmou 27 de 50 fatos pelo próprio conhecimento, sem trecho. A causa: a escolha de passagens compara palavras da pergunta em português ("algas", "dentes") com um texto em inglês ("algae", "teeth"). Com o artigo equivalente em português, a resposta passou a aparecer nos trechos de 41 das 50 perguntas (antes, 19); em *Culinária e Bebidas*, de 49 (antes, 37). Os trechos do lote de Mamíferos cresceram de 108 mil para 192 mil caracteres, cerca de US$ 0,08 a mais na crítica.

**Revisão do pipeline (2026-10-01, com 1 699 perguntas).** Uma leitura completa do código e do banco achou três falhas, já corrigidas:
- **Homônimos fundidos:** 15 perguntas estavam ligadas à âncora errada, entre elas a pele (em Pelé), a constelação do Cruzeiro do Sul (no clube), o retrato de George Washington (na cidade), a bandeira da Itália (na seleção) e o Negrinho do Pastoreio (no brigadeiro, que no Sul também se chama negrinho). Cada fusão errada acrescentava variantes à âncora, que atraíam a fusão seguinte. Foram criadas 13 âncoras novas, as variantes erradas foram tiradas e a resolução mudou (§11).
- **Figuras sem segunda leitura:** a figura `q01674` repetia o fato de `q00901` com outra data e foi apagada. As figuras agora passam por crítica e checagem de repetidos (§17).
- **Falso alarme de cota:** o detector reconhecia "limit", "rate" e "exceed" em qualquer mensagem, inclusive "Tempo limite excedido" e "failed to gene*rate*". Um erro assim faria o autopiloto esperar e tentar de novo para sempre.

**Pokémon com figura removidas (2026-10-01).** As 57 perguntas "Qual é este pokémon?" foram apagadas, com as imagens, para que o estilo delas seja refeito. O catálogo `pokemon` fica pausado no autopiloto (`pausados` em `pipeline/banco/estado.json`) até o novo estilo ser definido. As âncoras continuam no cadastro. O exportador do app passou a apagar de `app/public/img/` as imagens que nenhuma pergunta usa.

**Pokémon em silhueta (2026-10-01).** O novo estilo, aprovado a partir de uma amostra, é a silhueta preta sobre raios azuis e amarelos, com a arte colorida na resposta (§6). O primeiro lote (`fig_pokemon_001`) curou o catálogo do zero e aproveitou 12 de 12. Oito perguntas são de nome ("Quem é esse pokémon?"), e as outras quatro vão um passo além: de quem o Mimikyu se disfarça, quem evolui para Charizard, Gyarados e Scizor. O catálogo saiu da pausa.

**Primeiro lote de cenas (2026-10-01).** O lote `fig_cenas_001` aproveitou 8 de 12: as imagens do TMDB vieram sem texto, e o redator reprovou uma montagem tipo pôster (*Bacurau*) e duas imagens genéricas, sem nada que identificasse a obra (*Vidas Secas*, *Hoje É Dia de Maria*). O lote saiu quase todo brasileiro, embora o catálogo fosse variado: a curadoria lista as entidades em blocos, e a seleção pegava a ordem original. Agora cada camada é embaralhada a cada lote.

**Recrítica das figuras (2026-10-01).** As 237 perguntas com figura feitas pelo pipeline antes da crítica passaram por ela (`pipeline/recriticar_figuras.py`): 192 aprovadas, 36 reescritas, 7 apagadas e 2 mantidas por revisão humana, contra o crítico. Nenhuma repetia uma pergunta da mesma âncora. O defeito mais comum era a **pista que entrega a resposta sem olhar a figura**: "Chanceler de Ferro" (Bismarck), "único satélite natural da Terra" (Lua), "feijão preto e carnes" (feijoada), "apelidada de Rainha" (Hortência). Vieram depois distratores que também estavam certos (a arara-de-garganta-azul também tem dorso azul e peito amarelo) e imprecisões (o maior papagaio *voador*). As duas reescritas recusadas trocavam uma pista por outra que entregava ainda mais. As 185 perguntas com figura feitas à mão não passaram pela recrítica. O custo foi de cerca de US$ 5, ou 2 centavos por pergunta.

Também: o custo das chamadas de figura era registrado em `consumo.jsonl` com o nome do lote de texto anterior, na etapa "registrar" (cerca de US$ 6). Agora cada chamada leva o id do lote de figuras e a sua etapa.

---

## 14. Pendências

- [ ] **Filtro de candidatas do juiz de âncoras:** só enviar ao juiz candidatas que tenham uma palavra significativa em comum com a proposta (§13).
- [ ] **Comando `recriticar`:** passar de novo pela crítica perguntas que já estão no banco, sempre que os critérios mudarem. Primeiro uso: `q00008` e `q00031`.
- [ ] **Acompanhar o crítico Sonnet** (§13): conferir nos próximos lotes se ele deixa passar nuances (fatos contestados, vazamentos) e quantas confirmações vêm de `conhecimento` em vez de `trecho`. Se precisar, ajustar o tamanho dos trechos (hoje cerca de 20 mil tokens por lote) ou a escolha de passagens.
- [ ] **Esforço da geração:** a geração (Opus, esforço alto, US$ 0,50 a 0,70 por lote) virou a etapa mais cara. Testar esforço médio.
- [ ] **Calibrar a dificuldade estimada** (§4): conferir se as faixas e o peso de cada língua batem com a experiência de jogo. Como a informação é só ilustrativa, isso não tem prioridade.
- [ ] **Calibrar os limites por âncora** (§4) e as regras de variedade (§9), à medida que o banco crescer.
- [x] **Figuras no pipeline** (§6, §17): feito em 2026-10-01 (`pipeline/figuras.py`).
- [x] **Saturação por âncora no banco inteiro** (§17): feito em 2026-10-01.
- [x] **Proporção de perguntas com figura:** definida em 25% do banco em 2026-10-01; desde 2026-10-23, **até cerca de 50%**, como orientação e não como critério rígido (§17).
- [ ] **Tamanho do tabuleiro** (§15): 5 casas no estágio 1 (a casa grande do início e mais 4; eram 8 até 2026-10-10) e 8 no estágio 2 (uma por tema), e mais a pergunta final no centro, ou seja, 14 acertos até vencer. Ajustar depois de jogar, se preciso.
- [x] **Como a vez passa** (§15): decidido em 2026-10-09. A vez gira na ordem do placar, lê o seguinte da fila, e a pergunta aberta passa adiante a cada erro.
- [ ] **Acesso ao app** (§16): hoje não há login, e quem conhece o código de uma partida pode alterá-la. Rever se o app sair do círculo de amigos.
- [x] **Arte oficial num site público** (§6): decidido em 2026-10-01 que a arte oficial é aceita enquanto o jogo não tiver fins comerciais. Rever se isso mudar.
- [ ] **Repositório dentro do Dropbox:** o autopiloto faz um commit a cada lote, e o Dropbox sincroniza a pasta `.git` ao mesmo tempo. Se outra máquina abrir o projeto, há risco de conflito no repositório. Considerar mover o repositório para fora do Dropbox.
- [x] **Pista que entrega a resposta nas perguntas com figura** (§13): reforçado em 2026-10-02 no §6 ("cubra a imagem"), no `prompts/figuras.md` e no `prompts/criticar_figuras.md`.
- [ ] **Recrítica das 185 figuras feitas à mão**, que nunca passaram pela crítica.
- [ ] **Reescrita sem nova crítica:** a reescrita do crítico não volta para a crítica e não atualiza a âncora, mesmo que mude o assunto. Medir quantas reescritas mudam a resposta antes de decidir.
- [ ] **Regra "`conexao` + `nome` ≥ 20% por subtema"** (§9): ainda não é medida pelo relatório.
- [ ] **Limpeza de partidas antigas** (§16): as regras não permitem apagar partidas, que se acumulam no Firestore. Partidas de teste das v0.10 e v0.11 ainda têm o campo `tabuleiro`, sem uso.

---

## 15. O jogo

As regras do jogo ainda não estão todas definidas (princípio 1). Esta seção registra o que já foi decidido sobre **como as perguntas são usadas** numa partida e sobre o **tabuleiro**, inspirado no jogo *Master*, da Grow.

### Modos de jogo

O Mestre2 terá mais de um modo de jogo, todos sobre o mesmo banco de perguntas. Os modos são independentes: cada um tem regras, tabuleiro e estado de partida próprios, e o desenvolvimento de um não muda o outro.

| Modo | Situação | Onde está descrito |
|---|---|---|
| **Arena** | **Modo principal do app desde 2026-11-26**, em destaque na tela inicial; versão inicial em 2026-11-23. Só perguntas de múltipla escolha do jogo original. A pergunta aparece numa tela grande (TV ou tablet), todos respondem ao mesmo tempo, cada um no próprio celular, e quem acerta anda uma casa na trilha do Linear, ou duas se acertou sozinho ou na casa do tema da pergunta; se todos acertam, só o primeiro colocado não anda; um acerto na casa ★ faz quem está à frente voltar uma | §16 (Modo Arena) |
| **Master** | Em uso. Foi o modo principal do app até 2026-11-26; desde então fica em **Outros modos**, com o Linear. No modo Completo, sorteia também as abertas que ainda estão no banco, até o tratamento à parte delas (§6) | Esta seção (Papéis, Regras do tabuleiro, Desenho do tabuleiro, Definições) e §16 |
| **Linear** | Protótipo no app (2026-10-02; tabuleiro refeito em 2026-10-27 e em 2026-11-02). Uma trilha única de 26 casas em faixa ondulada, 3 de cada tema, em ordem sorteada por partida, e 2 casas especiais fixas, que fazem os da frente voltar, com um dado de 1 a 3 | Esta seção (Modo Linear) e §16 |
| **Pokémon** | No app (2026-10-13). O primeiro dos **modos temáticos**: só perguntas de pokémon, com as regras do Linear numa trilha própria de 60 casas, com casas temáticas que ditam o teor da pergunta | [`modo_pokemon.md`](modo_pokemon.md) |
| **Trilha da Vida** | Protótipo fora do app: esteve nele de 2026-10-02 a 2026-10-27 e ficou guardado em `prototipos/trilha_da_vida/`. Corrida num mapa vertical no estilo *Slay the Spire*: profissão com dois temas, personalidade, casas "Vá trabalhar", de Ação, de tema, em Branco e de Destino, e uma mão de cartas | [`modo_trilha_da_vida.md`](modo_trilha_da_vida.md) e §16 (Modo Trilha da Vida) |

O que esta seção diz sobre papéis, repetição e sorteio vale para todos os modos, salvo quando o modo disser outra coisa. O que diz sobre o tabuleiro vale para o Modo Master.

### Papéis

- A cada pergunta há um **questionador**, que lê a pergunta em voz alta, e um **respondente**, que responde.
- **Os papéis mudam de pergunta a pergunta.** Não existe um mestre fixo: qualquer jogador pode ler e qualquer jogador pode responder.
- Por isso o texto precisa funcionar na voz de qualquer pessoa, sem ensaio (§7).

### Duas funções

A partida usa **várias pessoas com seus próprios aparelhos**, e o app tem duas funções independentes. Hoje são duas abas do mesmo app, mas podem virar dois apps.

| Função | O que faz |
|---|---|
| **Tabuleiro** | Mostra a casa de cada jogador e o tema da próxima pergunta dele |
| **Sorteio** | Sorteia uma pergunta do banco sobre um **tema escolhido** e a mostra ao questionador |

### Regras do tabuleiro

- **Peão e casas:** cada jogador tem um peão. **A cor da casa onde o peão está define o tema** da próxima pergunta dele. Cada acerto avança uma casa, e errar não move o peão.
- **Tema designado:** ao adicionar um jogador, o app **sorteia um tema** para ele, evitando repetir temas entre jogadores enquanto houver temas livres. O tema pode ser **trocado à mão** durante o estágio 1.
- **Estágio 1:** o peão começa na **casa grande** do início do braço do seu tema e percorre as **5 casas** desse braço: a casa grande e mais 4. São 5 perguntas seguidas no tema designado. Eram 8 casas até 2026-10-10; numa partida antiga, o peão que estava além da casa 5 do braço passa a contar como estágio 2.
- **Estágio 2:** o **anel central**, o mesmo para todos, tem **uma casa por tema**, numa ordem fixa, a mesma dos braços. Cada jogador dá **uma volta completa** no sentido horário, passando pelos 8 temas. Ele entra na casa seguinte à do seu tema, de modo que **a última pergunta é do seu tema designado**. Por exemplo, quem é de Geografia faz N › AP › CO › CI › EN › E › H › G.
- **Pergunta final:** depois da volta no anel, o peão entra no **centro** e responde uma **pergunta final, de qualquer tema**, sorteada como as outras. Quem acerta **vence**; quem erra **fica no centro** e tenta de novo na próxima vez, com outra pergunta. No modo mesa, a pergunta aparece marcada como "Pergunta final", e o peão de quem venceu ganha um anel dourado.
- **Fim:** são **14 acertos** até vencer: 5 no estágio 1, 8 no anel e a pergunta final. Vence quem acertar a pergunta final primeiro. Quem venceu sai da fila de respostas, mas **continua lendo** para os outros.
- **Temas ainda sem perguntas:** os 8 temas entram no tabuleiro e no sorteio do tema designado, mesmo que o banco ainda não tenha perguntas de alguns deles. No Sorteio, esses temas aparecem como "em breve". Quando o tema do jogador não tem perguntas, o app avisa, e o grupo escolhe outro tema ou "Qualquer tema".

### Desenho do tabuleiro

- **Forma:** como no *Master*, há um **braço em espiral por tema**, que leva da borda até o anel central. O fim de cada braço desemboca na casa do anel por onde aquele jogador entra. O disco do centro é a chegada.
- **Casas do mesmo tamanho:** os braços são faixas de largura constante, e todas as casas do estágio 1 têm o mesmo tamanho, da borda até o anel. Por isso a borda do tabuleiro não é um círculo: é dentada, como um cata-vento.
- **Casa grande:** a primeira casa de cada braço é mais comprida que as outras e traz o **nome do tema** em letras grandes, ao longo da espiral, no maior tamanho que cabe inteiro. O trecho junto à casa seguinte fica livre para os peões. As casas do anel trazem a sigla do tema (G, N, AP, CO, CI, EN, E, H).
- **Peões:** cada peão tem a **cor do tema designado**, as iniciais do jogador e anéis branco e preto que o destacam de qualquer casa, inclusive das casas do seu próprio braço. A mesma cor aparece como borda no cartão do jogador, na aba Sorteio e na lista do Tabuleiro.
- **Leitura de qualquer lado:** os textos giram para a borda mais próxima, e "MESTRE2" aparece duas vezes no centro, uma de cabeça para baixo.
- **Modo mesa:** o tabuleiro pode ocupar a tela inteira de um aparelho deixado no meio da mesa ou ligado a um projetor, visível para todos. A tela não apaga enquanto o modo estiver ligado. Com uma pergunta em jogo, a tela mostra, ao lado do tabuleiro, o tema, **quem pergunta** e, ao lado, **quem responde** (que muda quando a pergunta passa adiante), quem já tentou, a figura, o enunciado e as alternativas. **A resposta aparece**, abaixo da pergunta, quando quem pergunta toca em **Mostrar resposta para todos** no Sorteio ou, automaticamente, **quando a rodada acaba** (alguém acertou ou todos erraram); com ela vêm a alternativa certa destacada e a figura de revelação. Depois que a resposta é mostrada, um erro não passa mais a pergunta adiante. Na **pergunta com áudio**, o cartão mostra o aviso "Ouça o áudio"; o som toca quando quem lê toca em **▶ Tocar na tela grande** no celular (sempre do começo) e para em **⏹ Parar**; o botão do próprio aviso, na tela grande, também toca e para. O áudio das perguntas toca mesmo com o Modo experimental desligado, e para quando sai outra pergunta. Na pergunta com figura, **tocar na figura a amplia** ocupando a tela toda, sem sair da tela cheia; outro toque volta. Embaixo da figura ampliada fica uma faixa com quem pergunta e quem responde naquele momento, o texto da pergunta, as alternativas (na múltipla escolha) e, quando quem lê a mostra para todos (ou a rodada acaba), a resposta; na múltipla escolha, a alternativa certa fica verde e as outras se apagam. Um botão **↩ Rodada anterior**, só na tela grande, mostra de novo a rodada encerrada antes da atual (pergunta, resposta e quem respondeu), sem mudar nada no jogo; **Voltar ao jogo** retorna, e qualquer mudança na pergunta em jogo também. Com a rodada encerrada, a pergunta com a resposta fica na tela grande até o próximo sorteio, e um cartão **A seguir**, em letra maior, diz quem pergunta e quem responde em seguida. Abaixo da pergunta fica a **fila de jogadores na ordem da rodada**: quem pergunta e, depois, quem responde (1º, 2º…), na ordem em que a pergunta aberta passa adiante; na múltipla escolha, só quem responde. **Sem pergunta em jogo**, a tela grande mostra a próxima vez: quem vai perguntar, quem vai responder e, no Master e no Linear, o tema dele. É uma **exceção ao princípio 2**, só no modo mesa: ali todos leem a pergunta, inclusive quem responde. Nos outros aparelhos nada muda. **Duração da partida** (2026-10-28): no canto de cima, ao lado dos botões, um relógio conta o tempo desde o primeiro sorteio e para, dourado e com 🏁, quando o primeiro peão chega ao fim; o tempo fica gravado na partida (§16, "Dados").

### Modo Linear

Protótipo, decidido em 2026-10-02 a partir de um esboço do usuário. O que não está aqui ainda não foi decidido.

- **Tabuleiro** (refeito em 2026-11-02; de 2026-10-27 a 2026-11-01, 32 casas em 4 fileiras, com 8 especiais; antes, 60 casas): uma **trilha única**, a mesma para todos, com **26 casas** numa faixa ondulada de **3 fileiras**. A faixa vai e volta, com uma curva à direita e outra à esquerda. Todas as casas têm o mesmo comprimento, inclusive nas curvas. O **Início**, branco, à esquerda da primeira fileira, e a **Chegada**, xadrez, à direita da última, são áreas fora da trilha e não contam como casas. Na tela grande, o dado fica embaixo da Chegada.
- **Casas de tema:** 24 casas coloridas, com a sigla do tema, **3 de cada tema**. Cada partida sorteia uma ordem dos 8 temas, que se repete 3 vezes ao longo da trilha, uma vez em cada fileira: o padrão se mantém, e duas casas vizinhas nunca têm o mesmo tema. A ordem sai da `semente` gravada na partida, a mesma em todos os aparelhos; partidas sem semente, as anteriores a 2026-10-27, usam a ordem das cores (G › N › AP › CO › CI › EN › E › H). **A cor da casa do peão é o tema da próxima pergunta.**
- **Casas especiais (★):** 2, em **posição fixa**, nas duas curvas (casas 9 e 18), entre uma volta dos temas e a seguinte. A pergunta nelas, como no Início, é de **qualquer tema**. **Efeito** (2026-10-28): se o jogador que está na casa ★ **acerta a pergunta da sua vez**, ele anda o dado normalmente e **todos os jogadores que estavam à frente dele voltam uma casa** (quem já chegou não volta). Se a pergunta aberta passa adiante e outro acerta, não há efeito. O cartão de quem lê e a tela grande avisam o efeito enquanto ele pode valer, e o Sorteio diz depois quem voltou; na tela grande, com o Modo experimental, toca um peido (§16, "Sons").
- **Movimento: o dado de 1 a 3** (2026-10-27), como no modo Pokémon. Com cada pergunta, o sorteio rola um dado que **vale só para quem recebeu a pergunta**: se acertar, anda esse número de casas; errar não move o peão. Se a pergunta aberta passa adiante e outro jogador acerta, ele anda **uma casa**. (Por algumas horas de 2026-10-28, o Linear ficou sem dado, com cada acerto valendo uma casa e um bônus de 2 depois de dois erros; voltou ao dado no mesmo dia, porque a partida ficava longa demais.)
- **Dado da sorte** (2026-10-27, só no Linear): para quem ficou para trás alcançar os outros, quem **errou as duas últimas perguntas que recebeu na sua vez** tira **3** no dado, em vez de sorteá-lo. Contam os sorteios com resultado, na ordem em que saíram; as perguntas puladas sem pontuar e as que o jogador só tentou depois de passarem adiante não contam. A sequência continua enquanto ele errar e recomeça no primeiro acerto. O dado aparece dourado e brilhando, com "✨ Dado da sorte", no cartão de quem lê e na tela grande. O modo Pokémon não tem o dado da sorte nem o efeito da casa ★.
- **Fim:** vence quem chegar primeiro à Chegada, a 27 passos do Início. Numa simulação com 60% de acerto (2026-11-02, com o efeito da casa ★), o vencedor responde certo cerca de **13 a 14 perguntas (de 11 a 16) com 2 jogadores**, em 35 a 40 rodadas, e **de 14 a 16 com 4** (de 12 a 18), em 65 a 80 rodadas, conforme o tipo de partida. Com o tabuleiro de 32 casas e 8 ★, eram cerca de 16 acertos com 2 jogadores, em cerca de 50 rodadas, e 20 a 22 com 4, em 100 a 120 rodadas; sem o efeito da ★, 15 a 17 acertos. Sem o dado, a partida chegava a 35 acertos com 2 jogadores e a mais de mil rodadas com 4.
- **Peões:** cada jogador recebe um tema só para a **cor do peão**, sorteado como no Master e trocável à mão; no Linear esse tema não muda as perguntas.
- **Em aberto:** o nome definitivo do modo.

### Modo Pokémon

O primeiro dos **modos temáticos** (2026-10-27): modos de um universo só, com perguntas, tabuleiro e regras próprios, separados do Master e do Linear. Só perguntas de pokémon (2026-10-13), com as regras do Linear numa trilha própria de 60 casas, a que o Linear tinha até 2026-10-27, e casas temáticas que ditam o teor da pergunta (2026-10-16). Com cada pergunta sai um **dado de 1 a 3**, que diz quantas casas anda quem recebeu a pergunta, se acertar; se ela passa adiante e outro acerta, ele anda uma casa (2026-10-16). As regras, o tabuleiro e a coleção estão em [`modo_pokemon.md`](modo_pokemon.md).

### Definições

- **Tela do questionador:** mostra a pergunta e, se for múltipla escolha, as alternativas embaralhadas. A resposta **só aparece ao tocar**, para não vazar para quem está ao lado.
- **Sorteio em níveis** (2026-10-27, só no jogo original): primeiro o **subtema**, depois a **pergunta** dentro dele, com chance igual. Com "Qualquer tema", sorteia antes o **tema**, com chance igual. Assim um subtema com muitas perguntas não sai mais que os outros. **Rodízio de subtemas** (2026-10-28): em cada tema, o subtema sai entre os que **menos saíram na partida**, então nenhum subtema se repete antes de todos os do tema saírem; aí começa outra volta. O rodízio é por tema, e com "Qualquer tema" vale o do tema sorteado. Um subtema sem perguntas novas (ou nenhuma que passe no filtro de figura) fica de fora, e o sorteio cai noutro. Antes, a pergunta era sorteada com chance igual entre todas as do tema, e é assim que continua no modo Pokémon, que tem as suas regras.
- **Repetição:** no jogo original (Master e Linear), **uma pergunta nunca se repete na partida** (2026-10-28), em **qualquer aparelho**. Quando as do tema, com o filtro de figura, acabam, o sorteio avisa e não sorteia; com cerca de 1 700 perguntas por tema, isso só acontece com filtros. **Memória entre partidas** (2026-10-28, só no jogo original): ao entrar numa partida, o app lê os sorteios das outras partidas do Master e do Linear criadas nos **últimos 30 dias**, de qualquer grupo (não há login). Dentro do subtema sorteado, ganha uma pergunta que não saiu nelas; se todas já saíram, a que saiu há mais tempo. O tema e o subtema seguem os níveis e o rodízio. Antes da memória, as partidas de Múltipla escolha, com cerca de 600 perguntas por tema, repetiam de 3 a 5 perguntas entre duas partidas longas, como o acaso prevê. Custo: cada aparelho que entra lê todos esses sorteios (1 332 em 2026-10-28), o que cabe com folga na cota gratuita do Firestore (50 mil leituras por dia) por enquanto. No modo Pokémon, o sorteio prefere as que ainda não saíram e, quando as da casa acabam, **repete**: sorteia entre as que saíram menos vezes, e a pergunta repetida aparece **marcada**, com quantas vezes já saiu. No botão do tema, o número é o de perguntas que ainda não saíram; no Pokémon, "(só repetidas)" indica que todas já saíram.
- **Avanço:** o tabuleiro tem duas formas de mover o peão, e as duas convivem.
  - **Pelo sorteio:** depois de revelar a resposta, o questionador escolhe quem respondeu e marca se acertou.
  - **À mão:** botões + e − no tabuleiro, para corrigir erros ou aplicar regras que o app ainda não conhece.
- **Vez** (Master e Linear, decidido em 2026-10-09): os jogadores jogam na **ordem do placar**, pulando quem já chegou. **Quem lê é o seguinte da fila** de quem está na vez. A vez passa a cada pergunta, com acerto ou erro, como na Trilha da Vida. O jogador da vez já vem escolhido no Sorteio, mas dá para escolher outro à mão; a fila segue a partir de quem foi escolhido.
- **A pergunta aberta passa adiante:** se quem está na vez erra uma pergunta **aberta**, a mesma pergunta vai para o seguinte da fila, pulando quem lê e quem já tentou, até alguém acertar ou não sobrar ninguém. Quem acerta avança o próprio peão. A pergunta de **múltipla escolha não passa**: o erro encerra a rodada. Depois, a vez vai para o seguinte de quem estava na vez, e não de quem acertou.
- **Cronômetro:** com a pergunta na tela, quem lê pode tocar em **30 s** ou em **1 min**, a cada pergunta, e a contagem regressiva aparece **só no modo mesa**, ao lado de quem responde, em vermelho nos últimos 5 segundos. Quando o tempo acaba, a tela grande mostra "Tempo esgotado" e **nada muda no jogo**: quem lê decide. Quando a pergunta passa adiante, a contagem para, e quem lê toca de novo para o seguinte. Cada tela de mesa conta pelo próprio relógio, a partir de quando recebe o toque.
- **Pular** descarta a pergunta, e a vez fica com o mesmo jogador. Se a pergunta já tinha passado adiante, os erros contam e a vez passa.

---

## 16. O app

### Visão geral

- São páginas web em `app/public/`, publicadas no Firebase Hosting: `index.html`, com a tela inicial e os modos Master, Linear e Pokémon, e as duas da Arena, `arena.html` (a tela grande) e `jogar.html` (o celular). Não há build nem dependências locais: o SDK do Firebase é carregado da CDN do Google.
- Endereço: **https://mestre2-626dd.web.app**. Projeto Firebase: `mestre2-626dd`. O banco Firestore `(default)` fica em São Paulo (`southamerica-east1`).
- O app **só lê** o banco de perguntas produzido pelo pipeline (§11). Ele não gera nem altera perguntas.
- O app é **sempre escuro**, com fundo preto puro, para poupar bateria em celulares com tela OLED. Não segue o tema claro do aparelho.

### Tela inicial

Desde 2026-11-26, a **Arena** é o modo principal e fica em destaque; os outros modos ficam guardados no botão **Outros modos**. De cima para baixo:

- A marca: o **tabuleiro da Arena** (a trilha do Linear, com os temas na ordem das cores) e sete avatares da Arena em várias casas, um deles no Início, como numa partida em andamento, na largura da página. Até 2026-11-26, era a espiral do tabuleiro do Master, sem peões.
- O lema: *Quiz de conhecimentos gerais para jogar em grupo* (até 2026-11-26, terminava em "com as perguntas lidas em voz alta", o que não vale para a Arena).
- Um cartão com **Nova partida · Arena**, o botão principal, que abre `arena.html`. Acima dele, uma frase explica o modo e diz que a partida se cria no aparelho da tela grande, e que os jogadores entram pelo QR code dela ou pelo código; abaixo, os links **Minhas estatísticas** (`estatisticas.html`, desde 2026-11-27; veja Modo Arena), **Ranking** (`ranking.html`, desde 2026-12-01) e **Ver as animações da Arena** (`contagens.html`; até 2026-12-01, só as contagens). A página mostra cada animação da Arena em separado, na ordem da partida: as contagens da próxima pergunta, a revelação da resposta, as quatro de quem acertou (na tela grande ou no celular) e as duas comemorações dos vencedores; cada uma abre em tela cheia, com som, e as setas passam por todas.
- O campo do **código da partida**, com **Entrar**: o código de uma partida da Arena leva ao `jogar.html`; o dos outros modos abre a partida no próprio `index.html`.
- Quatro atalhos: **Outros modos**, **Informações**, **QR code** e **Sons**.
- **Outros modos** abre um cartão com dois grupos. **Master e Linear**: a escolha das perguntas da partida, **Completo** ou **Múltipla escolha**, que vale para os dois, e os botões **Nova partida · Master** e **Nova partida · Linear (protótipo)**, cada um com uma frase sobre o modo. **Modos temáticos**: **Nova partida · Pokémon**, com quantas perguntas de pokémon há.

Até 2026-11-26, o botão principal era o **Nova partida · Master**, com a escolha das perguntas acima dele, e a Arena ficava em **Outros modos**, depois do Linear. Partidas sem modo, como as antigas, continuam sendo Master.

### Como se joga

Esta parte descreve o **Master**; o Linear e o Pokémon seguem o mesmo roteiro, com as diferenças descritas abaixo. A Arena tem páginas e regras próprias (Modo Arena, abaixo).

1. Em **Outros modos**, um aparelho escolhe as perguntas da partida, **Completo** (abertas e de múltipla escolha, o padrão) ou **Múltipla escolha** (só de múltipla escolha, §6), toca em **Nova partida · Master** e recebe um **código de 4 letras**, sem I e O para não confundir com 1 e 0. Os outros entram digitando o código ou abrindo o link `https://mestre2-626dd.web.app/#CODIGO`, que o botão **Convidar** compartilha (pelo menu do celular ou copiando o link).
2. Na aba **Tabuleiro**, alguém adiciona os jogadores, e o app sorteia o tema designado de cada um. Todos os aparelhos veem o tabuleiro ao vivo.
   - O tabuleiro em espiral (§15) mostra os peões. O botão **Modo mesa** o põe em tela cheia.
   - Abaixo fica a lista de jogadores: tema atual, posição, acertos (✓) e erros (✗), os botões − e + e, no estágio 1, a troca de tema.
3. Na aba **Sorteio**, o questionador escolhe quem responde e sorteia a pergunta.
   - No Master e no Linear, uma linha mostra quem vai perguntar (à esquerda) e o jogador da vez, que responde (à direita), cada um com a ficha da cor do seu peão, como na tela grande; jogando sozinho, só quem responde. O jogador da vez já vem escolhido, com o tema dele (§15).
   - O alto da tela mostra os jogadores, com o tema atual e a posição de cada um. Tocar num jogador o escolhe como respondente e seleciona o tema dele. Ainda dá para escolher outro tema à mão, numa grade com os temas que têm perguntas; os outros aparecem numa linha de "Em breve".
   - Numa partida de **Múltipla escolha**, o app só sorteia perguntas de múltipla escolha, no Master e no Linear (o Pokémon, modo temático, não tem a opção), e o alto da tela mostra "· Múltipla escolha" ao lado do código. A escolha vale para a partida inteira e é a mesma em todos os aparelhos (campo `perguntas` da partida).
   - Os botões de tema têm a cor do tema, herdada do app antigo, e mostram quantas perguntas ainda não saíram na partida. "Qualquer tema" tem faixas com todas as cores.
   - Um segundo filtro escolhe **com ou sem figura**, **só com figura** ou **só sem figura**. As **perguntas com áudio estão fora do jogo até segunda ordem**: o app as descarta ao carregar o banco, em todos os modos, e esconde o filtro de áudio (**com ou sem áudio**, **só com áudio** ou **sem áudio**). Para liberá-las, basta trocar a constante `AUDIO_NO_JOGO` para `true` no `index.html`.
   - Depois ele toca em **Sortear**, na barra fixa do rodapé. A barra sempre mostra a ação do momento: **Sortear**, **Mostrar resposta** ou **Acertou** e **Errou**.
4. A pergunta ocupa a tela, e a escolha de jogador e de tema some até a rodada acabar. Ele lê a pergunta em voz alta. Se houver figura, toca nela para abri-la em **tela cheia**, só a imagem, e mostra o aparelho ao respondente. Outro toque fecha a tela cheia.
5. Ele toca em **Mostrar resposta**. Se a figura tiver revelação, como as silhuetas de Pokémon, ela troca para a arte colorida, e volta à silhueta ao esconder. O mesmo botão vira **Esconder resposta**, para cobrir a tela se alguém espiar. Desde o sorteio, o cartão da pergunta mostra, abaixo do tema, a mesma linha da tela grande: **quem pergunta** à esquerda e **quem responde** à direita, cada um com a ficha da cor do seu peão; depois da resposta, um botão **trocar** ao lado de quem responde abre a lista de jogadores. Ele marca **Acertou (+1)**, **Errou** ou **Pular sem pontuar**. Um acerto avança o peão uma casa. No erro de uma pergunta aberta, a resposta **continua à vista** para quem lê (ele não precisa tocar de novo em Mostrar resposta), a tela diz quem errou e quem responde agora, e a pergunta passa ao seguinte da fila (§15).
6. Depois da resposta, o botão **Sobre a pergunta** abre a ficha dela: tema e subtema, âncora com descrição, ângulo, dificuldade estimada, tipo, fontes com link, fonte da figura (autor, licença e link), autor e id. Antes da resposta o botão não aparece, para não vazar nada. O crédito da figura só aparece nessa ficha, e nunca junto da foto: numa pergunta de pintura, o autor da imagem é a própria resposta.
   - **Avaliação** (2026-10-12): ao lado, **Avaliar a pergunta** abre um painel para quem lê, o único que vê pergunta e resposta durante a rodada. Tem a **dificuldade** em cinco níveis (Muito fácil, Fácil, Média, Difícil, Muito difícil), **⭐ Ótima pergunta**, **problemas** (fora do tema ou subtema, resposta errada ou discutível, mais de uma resposta, enunciado confuso, entrega a resposta, figura ruim, repetida, desatualizada) e um **comentário** opcional. Cada toque grava na hora, e tocar de novo desfaz. Depois da rodada, a aba Sorteio mostra **Avaliar a pergunta anterior**, com a pergunta, a resposta e o mesmo painel, até aquele aparelho sortear outra pergunta. As avaliações ficam na coleção `avaliacoes` e são baixadas pelo `python pipeline/avaliacoes.py`, que grava `pipeline/banco/avaliacoes.json` e mostra um relatório: as perguntas com problema grave (resposta errada, mais de uma resposta ou entrega a resposta) para revisar e, nas outras, a dificuldade percebida ao lado da estimada. Por enquanto, só registro (§4).

7. A aba **Informações** mostra o que há no banco: o total de perguntas, quantas são de múltipla escolha, quantas são abertas e quantas têm figura, e a **data e a hora da versão publicada** (2026-10-28). Esse instante é gravado em `public/versao.json` pelo gancho `predeploy` do `firebase.json` (`app/versao.js`) a cada deploy, de onde quer que venha; o arquivo fica fora do git. Abaixo vem **Regras do jogo**, recolhido, com um resumo das regras de cada modo: primeiro a **Arena** (desde 2026-11-26) e depois **Master, Linear e Pokémon**, com as regras comuns aos três e as de cada um. Depois vem um bloco por tema, na cor dele, com o total. Tocar no bloco abre a descrição do tema e a lista de subtemas, cada um com descrição e contagens. Subtemas ainda sem perguntas aparecem como "em breve". A mesma página abre na tela inicial, pelo botão **Informações**, para consulta fora de uma partida.

Acertos e erros contam só o que foi marcado pelo sorteio. A posição do peão inclui também os ajustes à mão, feitos na aba Tabuleiro depois de tocar em **Editar jogadores** (casa, tema do estágio 1 e remoção), ou **arrastando o peão** no tabuleiro, inclusive no modo mesa: solto, ele vai para a casa mais próxima do caminho do jogador. As regras ficam recolhidas em **Como se joga**.

### Modo Linear

**Nova partida · Linear (protótipo)**, em **Outros modos**, logo abaixo do Master, grava `modo: "linear"` e a `semente` que sorteia a ordem dos temas. Abaixo dele, sob o título **Modos temáticos**, fica o Pokémon. O desenho e as casas ficam em `app/public/linear.js`; o resto é o do Master: a aba Sorteio, a posição em `pontos`, os botões − e +, o arrasto do peão (que vai para a casa mais próxima da trilha) e o modo mesa, que mostra o tabuleiro deitado na largura da tela. No Sorteio, tocar num jogador seleciona o tema da casa dele, ou "Qualquer tema" no Início e nas casas ★.

### Modo Pokémon

**Nova partida · Pokémon**, em **Outros modos**, grava `modo: "pokemon"`; o app trata a partida como Linear, com as perguntas e o tabuleiro do modo (`svgPokemon`, em `linear.js`), e as casas temáticas do modo no lugar dos temas. Os detalhes estão em [`modo_pokemon.md`](modo_pokemon.md). Nos outros modos, as perguntas exclusivas de uma coleção nem entram na lista do sorteio.

### Modo Arena

Versão inicial (2026-11-23); **modo principal do app desde 2026-11-26**. **Nova partida · Arena**, o botão principal da tela inicial, abre `arena.html`, a página da **tela grande**; os jogadores entram por `jogar.html`, a página do **celular**. O código comum fica em `arena-comum.js`, e o tabuleiro é o do Linear (`linear.js`), sem dado; as casas ★ têm efeito desde 2026-11-24 (abaixo).

- **Login anônimo** (Firebase Authentication): cada aparelho ganha um id (`uid`) que sobrevive a recarregar a página. É o único modo com login; os outros continuam sem ele. O jogador é o documento `jogadores/{uid}`, e a tela grande que criou a partida fica em `anfitriao`: só ela sorteia, revela e anda com os peões. Outra tela que abra `arena.html#CODIGO` só assiste. Desde 2026-11-27, o jogador pode também **entrar com a conta Google**, como opção (abaixo).
- **Entrar:** a tela grande mostra um QR code com `jogar.html#CODIGO`. O jogador digita o nome e escolhe a cor do peão (as cores dos temas). Quem recarrega volta direto para a partida. Um código da Arena digitado no `index.html` leva ao `jogar.html`.
- **Avatares** (2026-11-23): ao entrar, o jogador escolhe também um avatar, em duas abas: **Personagens** (20 originais, desenhados em SVG no `arena-avatares.js`: Astronauta, Pirata, Chef, Detetive, Bruxa, Rei, Roqueira, Cientista, Caubói, Ninja, Bombeira, Palhaço, Vovó, Surfista, Robô, Vampiro, Mergulhadora, Professor, Fada e Viking) e **Times** (bandeiras de 24 times de futebol: as listras e cores de cada um, com a sigla; sem os escudos, que são marcas). A cor do jogador vira um anel em volta do avatar, e as iniciais dele aparecem numa etiqueta embaixo. O avatar aparece no tabuleiro, na lista de jogadores, nos votos do suspense, no menu da tela grande e no celular. O jogador guarda o identificador em `avatar` (`astronauta`, `t-fla`…); quem entrou antes dos avatares continua com o disco de iniciais.
- **Rodada:** quem comanda toca em **Começar** (ou **Próxima pergunta**). A pergunta aparece na tela grande, com a figura, e no celular aparecem o tema, o enunciado e as alternativas A a D (sem a figura: "Olhe a figura na tela grande"). Cada um responde uma vez, sem troca. O **prazo** (10, 15, 20 ou 30 s, escolhido na tela grande; 20 s por padrão) é só uma contagem: quando acaba, **nada acontece sozinho** e ainda dá para responder (2026-11-23). A resposta aparece quando todos responderam ou quando quem comanda toca em **Mostrar resposta**. A tela grande mostra a certa, quem escolheu cada alternativa e quem acertou; cada celular mostra **Acertou!**, **Errou** ou **Sem resposta**. Quem acertou anda uma casa (veja abaixo quando anda duas e quando ninguém anda).
- **Casa do tema** (2026-11-24): como todos respondem a mesma pergunta, a cor das casas não decidia nada. Agora, quem acerta uma pergunta do **mesmo tema da casa em que está** anda **duas casas**, a menos que esteja **sozinho na frente** de todos (quem empata na frente também anda duas). Vale a casa de antes da revelação; o Início e as casas ★ não têm tema e não contam. Com a pergunta aberta, a lista de jogadores da tela grande marca com **×2** quem está numa casa do tema dela, e o celular desse jogador avisa. A tela grande decide no lote que revela e grava em `rodada.dobro` quem andou duas; na lista aparece **+2**, e no celular, "Na casa do tema, seu peão anda duas casas".
- **Casa ★** (2026-11-24), como no Linear: se **um ou mais** jogadores acertam estando numa casa ★, **todos os que estão à frente** do mais atrasado deles **voltam uma casa**, uma só, mesmo que vários acertem nas ★. Quem acertou numa ★ não volta. Vale a casa de antes da revelação, e o movimento é o saldo: quem está à frente e também acertou anda e volta (+1 −1, ou +2 −1 na casa do tema), e só chega à Chegada se o saldo levar até lá. Com a pergunta aberta, a lista da tela grande marca com **★** quem está numa casa ★, e o celular dele avisa. A tela grande grava em `rodada.recuo` quem voltou; na lista aparece **−1★**, e no celular, "Alguém acertou numa casa especial atrás de você: você volta uma casa".
- **Acerto sozinho e acerto de todos** (2026-11-26), com dois jogadores ou mais: quem é o **único a acertar** anda **duas casas**, mesmo sozinho na frente (não soma com a casa do tema: o máximo continua duas); se **todos acertam**, **só o primeiro colocado não anda** (ou os primeiros, se empatam na frente; com todos empatados, ninguém anda), e os outros andam como sempre, uma casa ou duas na casa do tema (2026-11-26; na primeira versão, do mesmo dia, ninguém andava e a casa ★ não tinha efeito). A casa ★ vale normalmente, também para o primeiro: se alguém acertou numa ★ atrás dele, ele não anda e ainda volta uma casa. Quem não respondeu conta como quem errou. A conta fica em `andadasDaArena` (`linear.js`). Quando todos acertaram, a tela grande grava em `rodada.todos` os ids de quem não andou; na lista aparece **+0** para eles, na animação do resultado, "Todos acertaram · O líder não anda" ("Os líderes não andam", "Ninguém anda"), e no celular do primeiro, "Todos acertaram e você está em primeiro: seu peão não anda".
- **Quem acertou e quem errou** (2026-11-26): logo depois da revelação (no fim do suspense, se ele estiver ligado), uma animação de 3,6 s mostra o resultado da rodada, antes da contagem da próxima pergunta: na tela grande, todos os jogadores, com o avatar e quanto cada um andou; no celular, só o próprio. São quatro (dois lados, carimbo, catraca e holofotes, em `arena-resultado.js`), sorteadas pela rodada, a mesma em todos os aparelhos; o som toca só na tela grande, com o suspense ligado. No modo automático, a contagem começa quando a animação começa a sair, por baixo dela (2026-11-30). Com o suspense, o celular revela a certa quando ela acende na tela grande e começa esta animação junto com a tela grande, 1,3 s depois.
- **O zero da contagem** (2026-11-30): o fim de cada cena (o gol, "Feijão pronto!", a borboleta saindo…) acontece depois do zero. A próxima pergunta é pedida 1,5 s depois do zero (`ZERO` em `arena-contagem.js`), e a cena fica no zero até a pergunta nova chegar, na tela grande e nos celulares; antes, ela sumia no zero e a pergunta anterior voltava à tela por um instante. O sorteio e a rodada nova são gravados num lote só. As animações de transição seguem o relógio, não os quadros: com a tela grande oculta (aba em segundo plano, janela minimizada), o suspense e a animação de quem acertou acabam na hora de sempre, e o modo automático não para.
- **Modo automático** (2026-11-23): os botões **▶ Iniciar modo automático** e **⏸ Pausar modo automático**, na tela grande, ligam e pausam a próxima pergunta automática, que sai 10 s depois da resposta, **só se todos tiverem respondido**; se não, quem comanda toca em **Próxima pergunta**. Começa pausado; iniciado sem pergunta na tela, sai a primeira já, e com a resposta à mostra, a próxima sai em 10 s. A escolha fica guardada no aparelho da tela, por partida.
- **Capataz** (2026-11-23): na tela grande, tocar num jogador abre um menu com **👷 Tornar capataz** (ou **Deixar de ser capataz**) e **Tirar da partida**. Só um capataz por vez, marcado com 👷 na lista de jogadores. O celular dele, e só o dele, ganha os botões **Próxima pergunta** (ou **Começar**) e **▶ Iniciar / ⏸ Pausar modo automático**. O celular não sorteia: grava um pedido no campo `comando` da partida, e a tela grande, que tem o banco, executa (só pedidos novos e recentes). O estado do modo automático passa a ficar também na partida (`automatico`), para o capataz vê-lo. Se o capataz sai da partida, a tela grande deixa de ter capataz.
- **Sequência dos temas** (2026-11-24): como todos respondem a mesma pergunta, o tema não vem da casa de ninguém. No começo da partida, a `semente` sorteia uma sequência de 10 posições, os 8 temas e duas de **tema qualquer** (`ordemDaArena`, em `linear.js`; um sorteio à parte do das casas do tabuleiro), que se repete em voltas: a pergunta n é da posição n. Na tela grande que comanda, uma **tira acima do tabuleiro** mostra a sequência, com a posição da pergunta em jogo marcada e as que já passaram na volta apagadas.
- **Sorteio:** o tema é o da posição da pergunta na sequência; na de tema qualquer, um dos 8 sorteado na hora. Sem perguntas novas no tema, vale o das posições seguintes. Dentro do tema, o subtema que menos saiu e, nele, a pergunta mais fresca, com a memória de 30 dias entre partidas, como no jogo original. Nenhuma pergunta se repete na partida. Perguntas com áudio continuam fora.
- **Fim** (2026-12-01, pedido do usuário; antes, a partida acabava quando o primeiro chegava): a partida acaba quando chega à Chegada (casa 27) o **3º colocado**; com **3 jogadores**, o **2º**; com **2**, o **1º** (`chegadasParaAcabar`, em `linear.js`). Vence o 1º; quem chega na mesma rodada empata e divide a colocação. Quem chega **sai da corrida**: o peão fica na Chegada, o celular mostra "Você chegou em 2º lugar!" e espera o fim, sem responder, e a rodada fecha sozinha quando todos os que **ainda correm** responderam. Quem chegou não conta mais para as outras regras: não volta pela casa ★ e não entra no acerto sozinho, no acerto de todos (o primeiro colocado que não anda é o primeiro dos que correm) nem no "sozinho na frente" da casa do tema. Na tela grande, a lista de jogadores mostra **🏁 1º**, **🏁 2º**… no lugar da casa de quem chegou, e o fim mostra a **classificação**: os que chegaram, com a colocação (🏆 no 1º), e embaixo, menores, os outros, pela casa. Se alguém sai e, com menos jogadores, os que já chegaram bastam, a partida acaba. Levado à Chegada pela tela, arrastando o peão, o jogador chega na rodada revelada ou, com a pergunta aberta, entre a anterior e ela; tirado da Chegada, volta à corrida.
- **Comemoração dos vencedores** (2026-12-01, `arena-vencedores.js`; o usuário escolheu duas entre cinco propostas, pódio, painel de chegadas, holofotes, medalhas e fogos, e pediu que a que sai seja aleatória): quando a partida acaba, a tela grande cobre o palco com uma animação, depois da de quem acertou na última rodada. Ela é sorteada pela `semente` da partida, a mesma em qualquer tela: **Pódio** (os degraus sobem, cada colocado cai no seu, do 3º para o 1º, e o confete nas cores dos temas estoura quando o vencedor pousa) ou **Fogos** (a primeira explosão, dourada, revela o vencedor em tamanho grande; os fogos seguem nas cores dos temas, cada vez mais espaçados, e param depois de um minuto). As duas terminam paradas na classificação, com os outros pela casa e a duração da partida embaixo; no empate, os vencedores aparecem juntos. Tocar (ou Esc) fecha e mostra o fim de antes, com o tabuleiro, onde **🏆 Ver a comemoração de novo** a repete; ao recarregar ou reabrir a partida, ela aparece outra vez. Só na tela grande, sem som por enquanto.
- **Jogadores:** a tela grande tira um jogador tocando nele; o próprio jogador sai pelo botão **Sair**. Quem entra no meio começa no Início.
- **Relógio e fechamento:** a contagem parte do `inicio` gravado pelo servidor. A regra do Firestore aceita respostas enquanto a rodada estiver em `respondendo`, mesmo depois do prazo. Para nenhuma resposta escapar, a tela grande fecha em dois passos: `encerrada` (a regra para de aceitar respostas), depois lê todas do servidor e, num lote, revela e anda com quem acertou. As regras exigem a ordem `respondendo` → `encerrada` → `revelada` → a seguinte e só deixam a tela andar com os peões (+1, +2 para quem acertou sozinho ou na casa do tema, −1 para quem está à frente de um acerto na ★) no lote que revela, então a revelação vale uma vez só. Se a atualização do Firestore atrasar, a tela e os celulares conferem a partida direto no servidor (2026-11-23: a tela chegou a ficar parada em "Conferindo").
- **Conta Google e estatísticas** (2026-11-27): para o mesmo jogador acompanhar as **estatísticas** ao longo do tempo. O login continua anônimo por padrão; a conta Google é **opcional**. Na entrada do celular, uma caixa diz que, sem conta, as estatísticas ficam só no aparelho, com o botão **Entrar com Google** (com a conta, o nome, o e-mail e **Sair da conta**) e o link **Minhas estatísticas**. O botão só aparece fora da partida. O código fica em `arena-conta.js`.
  - **Mesmo id:** quem entra com o Google pela primeira vez não troca de id: a conta anônima do aparelho vira a conta Google, com o que já jogou. Se a conta Google já foi usada em outro aparelho, o aparelho passa para ela, e o que ele jogou sem conta fica para trás. **Sair da conta** volta ao login anônimo, com um id novo.
  - **Perfil:** ao entrar numa partida, o nome, o avatar e a cor vão para `perfis/{uid}`. Ao entrar com o Google, ou num aparelho sem nome guardado, a entrada se preenche com eles; sem perfil, com o primeiro nome da conta Google.
  - **Registro:** logo depois do lote que revela a resposta, a tela grande grava o **histórico da rodada** (`partidas/{codigo}/rodadas/{n}`: a pergunta, o tema, a certa e quantos jogaram, responderam e acertaram). O celular de cada jogador junta esse histórico com a resposta dele e grava um registro em `perfis/{uid}/respostas/{codigo}_{n}`. A regra do Firestore só aceita o registro se ele bater com os dois, então ninguém inventa acertos. Rodadas que o celular perdeu (com a página fechada, por exemplo) são registradas quando ele volta à partida. Só contam as perguntas **respondidas**. O histórico das rodadas também guarda acertos por pergunta, que podem servir à dificuldade no futuro (§12).
  - **Página Minhas estatísticas** (`estatisticas.html`), aberta pela entrada do celular, pelo fim da partida no celular e pela tela inicial: a caixa da conta, as perguntas respondidas, a porcentagem de acertos, as partidas e o **quadro de medalhas** (🏆 vitórias, 🥈 2º e 🥉 3º lugares, desde 2026-12-01: o lugar sai da `chegada` da partida terminada; as partidas de antes só têm as vitórias), o tempo típico de resposta (a mediana, da pergunta aberta à resposta), os acertos **por tema** e a lista das **partidas** (data, código, situação, que pode ser 🏆 venceu, 🥈 2º lugar ou 🥉 3º lugar, e acertos). Cada um vê só as próprias.
  - **Ranking geral** (2026-12-01): pedido do usuário, só com quem entra com a **conta Google**, identificado pelo **último nick** (e o avatar e a cor) usado numa partida. Cada conta tem um documento público, `ranking/{uid}`, com o nick e os totais: perguntas respondidas, acertos, a soma dos tempos, os números por tema, partidas e vitórias. Quem soma é o celular do próprio jogador (`arena-ranking.js`), a cada registro gravado; a regra do Firestore só deixa um total subir no mesmo lote que cria uma **marca** nova em `perfis/{uid}/ranking` e confere os números com o registro da resposta, então nada conta duas vezes. O que o aparelho jogou antes de ligar a conta Google (com o mesmo id) entra na primeira sincronização, que também roda ao abrir o celular, as estatísticas e o ranking. A **vitória** só conta em partida da Arena terminada, com o jogador entre os vencedores e pelo menos 2 jogadores na última rodada revelada.
  - **Página Ranking** (`ranking.html`), aberta pela tela inicial, pelas estatísticas, pela caixa da conta e pelo fim da partida no celular: a caixa da conta, um **pódio** com os três primeiros (o 1º no meio, com avatar, nick, acertos e porcentagem, em blocos ouro, prata e bronze) e, logo abaixo, a **tabela com todos**: posição (medalha nos três primeiros), avatar e nick, acertos, porcentagem, partidas, vitórias e tempo médio por resposta; no celular estreito, partidas e tempo vão para baixo do nick. O próprio jogador aparece destacado, com a etiqueta "você". A ordem é por **acertos**; no empate, a maior porcentagem e depois o menor tempo médio, e quem empata em tudo divide a posição. Das propostas de visualização mostradas ao usuário, ele escolheu o pódio, com a tabela completa embaixo (2026-12-01). As estatísticas mostram a posição do jogador no ranking.
  - **Limites:** contam só as partidas jogadas desde 2026-11-27. O Google recusa o login dentro dos navegadores embutidos de apps (WhatsApp, Instagram…): ali, a caixa pede para abrir a página no Chrome ou no Safari. O login com Google precisa estar ligado no console do Firebase (Authentication → Sign-in method).
- **Regras na aba Informações** (2026-11-26): um resumo, o primeiro do bloco **Regras do jogo**.
- **Ainda não tem:** sons, avaliação das perguntas e revanche com os mesmos jogadores.
- **Testar sem o projeto:** com `?emulador` no endereço, as páginas usam os emuladores locais do Firebase (Firestore e Auth).

### Modo Trilha da Vida

**Fora do app desde 2026-10-27**, guardado como protótipo; a tela inicial de hoje está em "Tela inicial", acima. Uma partida antiga da Trilha não abre mais: o app avisa que o modo saiu, e as regras do Firestore não aceitam mais partidas nem jogadores dela (`semente`, `trilha`).

As regras estão em [`modo_trilha_da_vida.md`](modo_trilha_da_vida.md). O código da versão que esteve no app fica em `prototipos/trilha_da_vida/app/`: `trilha.js` (dados, mapa e desenho) e `app_trilha.js` (a seção do `index.html` que ligava o modo às telas e ao Firestore, com o CSS e as regras exibidas). A versão integrada e jogável é a do commit `ec2c7c6a`. Ela tinha:

- **Mapa:** gerado da `semente` gravada na partida, o mesmo em todos os aparelhos, na aba Tabuleiro e no modo mesa, com peões arrastáveis.
- **Começo:** cada jogador escolhia entre 3 profissões e 2 personalidades sorteadas e começava com 1 carta.
- **Turno** (a aba Sorteio virava **Turno**): um recorte do mapa em volta do peão, com as casas possíveis; o jogador escolhia a casa e, se quisesse, uma carta, e a pergunta saía do tipo da casa e da carta.
- **Automático:** casas em Branco, Destino, Férias, o Desafio cooperativo e quatro das oito personalidades.

### Sons

- **Experimental** (2026-10-10): os sons ainda estão em teste e ficam desligados. Só tocam num aparelho em que o botão **Modo experimental**, na aba Tabuleiro, esteja ligado. A escolha fica guardada no próprio aparelho, e o crédito dos sons só aparece na aba Informações com o modo ligado.
- Os sons tocam **só na tela grande** (modo mesa). Os outros aparelhos ficam em silêncio. O botão 🔊, no alto da tela grande, liga e desliga o som naquele aparelho.
- **Eventos:** pergunta sorteada, pergunta final, acerto, erro (inclusive quando a pergunta passa adiante), resposta mostrada para todos, cada um dos últimos 5 segundos do cronômetro, tempo esgotado e vitória. **Volta de casa** (`volta_casa`, 2026-10-28): na casa ★ do Linear, quando o acerto faz os jogadores à frente voltarem uma casa, toca uma **fanfarra** (`fanfarra`, dois jingles CC0 do Kenney) e, logo depois, um peido, no lugar do som de acerto (a vitória prevalece). A sequência sai de um evento só: a tela grande toca o som de `fanfarra` antes do de `volta_casa`. Os peidos são trechos de uma gravação da Yle no Wikimedia Commons, em CC BY 3.0.
- **Biblioteca** (2026-10-12): `app/sons/`, fora do site, com **uma pasta por ação** (`app/sons/acerto/`, `app/sons/erro/`…). As ações e quando cada uma toca ficam em `app/sons/acoes.json`. Os arquivos podem ter qualquer nome e formato (de preferência o nome original, para saber de onde vieram). Cada pasta tem um `creditos.json` com origem, autor e licença de cada arquivo; a entrada `"*"` vale para a pasta inteira, e `ganho` (em dB) corrige o volume de um som. `_candidatos/` guarda sons para ouvir e talvez usar, e `_desativados/` guarda sons tirados de uso; pastas com `_` não vão para o site. Quando uma ação tem mais de um som, um deles é sorteado a cada vez.
- **Montagem:** `python app/sons.py`, que o `exportar_perguntas.py` também roda, converte cada som para `.mp3`, corta o silêncio do começo e do fim, iguala o volume (média de -14 dB, pico de no máximo -1 dB) e grava em `app/public/sons/<ação>/`, que é o que vai para o site e nunca é editado à mão. Gera também `sons.json` (a lista que o app lê, com os créditos, que aparecem na aba Informações), `acoes.json` no site e `app/sons/ouvir.html`, uma página local para ouvir todos os sons por ação e os candidatos. Avisa quando falta crédito, quando uma pasta não está em `acoes.json`, quando uma ação não tem som e quando uma ação não tem gatilho no app. Usa o ffmpeg (`pip install imageio-ffmpeg`).
- **Página Sons no app:** o botão **Sons**, na tela inicial, e **Ouvir os sons**, na aba Tabuleiro, abrem uma página com cada ação, quando ela toca e um botão ▶ para cada som, com o crédito. Funciona em qualquer aparelho, mesmo sem o Modo experimental, e toca um som por vez.
- **Incluir sons:**
  - **Numa ação que já existe:** pôr o arquivo na pasta da ação, registrar o crédito no `creditos.json` dela, rodar `app/sons.py`, ouvir em `ouvir.html` e publicar. Não é preciso renomear, converter nem ajustar o volume.
  - **Tirar ou trocar:** mover o arquivo para `_desativados/` (ou apagá-lo) e rodar o script; o som sai do site.
  - **Ação nova:** criar a pasta e acrescentar a ação ao `acoes.json`, com quando ela toca. O app precisa de um **gatilho** no código para tocar no momento certo, feito pelo Claude; até lá, o script avisa.
  - **Quem faz o quê:** qualquer um põe sons nas pastas e roda o script. Quando o Claude busca sons, deixa as opções em `_candidatos/`, com o crédito, até alguém escolher.
  - **Formato:** curtos (menos de 2 segundos; a vitória e a pergunta final podem ser um pouco mais longas, e o `tempo_acabando`, que toca a cada segundo, bem curto).
  - Instruções passo a passo em `app/sons/LEIAME.md`.
- **Licença:** só sons livres: CC0 ou CC-BY com crédito. Sem licença clara, não entra. Os iniciais são do Kenney (kenney.nl), CC0.
- **Como chega à tela grande:** quem lê grava o evento no campo `som` da partida, e a tela grande toca quando ele muda. O navegador só libera o som depois de um toque na página, que é o toque em **Modo mesa**.

### Dados

As perguntas **não ficam no Firestore**. O script `app/exportar_perguntas.py` copia `pipeline/banco/perguntas.json` para `app/public/perguntas.json`, só com os campos que o app usa: `id`, `tema`, `subtema`, `tipo`, `pergunta`, `resposta`, `distratores`, `imagem`, `angulo`, `fonte`, `autor` e `dificuldade`. A `ancora` sai já resolvida no cadastro, como nome e descrição. Se a âncora tiver sido fundida em outra, vale a entrada que a absorveu. Ele também copia as figuras de `pipeline/banco/imagens/` para `app/public/img/` e grava `app/public/temas.json`, que junta a lista canônica de temas e subtemas (§3) às descrições para os jogadores, escritas à mão em `app/descricoes.json`. Um subtema novo precisa de descrição nesse arquivo; sem ela, o script avisa. O Firestore guarda apenas o estado das partidas e as avaliações das perguntas:

| Caminho | Campos | Função |
|---|---|---|
| `partidas/{codigo}` | `criada_em`, `vez`, `atual`, `inicio`, `fim`, `duracao`; no Linear e no Pokémon, também `modo`; no Linear (e nas antigas da Trilha da Vida), `semente`; numa partida de múltipla escolha, `perguntas` | A partida. O código é o id do documento. **Duração** (2026-10-28): `inicio` é o instante do primeiro sorteio, gravado uma vez; `fim`, o instante em que o primeiro peão chegou ao fim (pelo sorteio ou à mão), e `duracao`, os segundos entre os dois, gravados juntos. Nas partidas anteriores, sem `inicio`, a contagem parte do primeiro registro de sorteio. `modo` é `master`, `linear` ou `pokemon` (sem ele, Master; `trilha` nas partidas antigas da Trilha da Vida); `semente` sorteia a ordem dos temas nas casas do Linear (na Trilha da Vida, gerava o mapa); `perguntas` é `multipla` numa partida só de múltipla escolha (sem ele, completa); `vez` é o id do jogador da vez. `atual` é a pergunta em jogo, para o modo mesa: `sorteio`, `pergunta` (o id), `opcoes` (as alternativas na ordem da tela de quem lê), `respondente`, `leitor`, `tentaram`, `revelada` (a resposta foi mostrada a todos; o texto dela não vai para o Firestore), `tempo` (o cronômetro: `s`, os segundos, e `n`, que distingue um toque do outro), `audio` (o último comando de quem lê para o áudio da pergunta: `acao`, `tocar` ou `parar`, e `n`), `dado` e `sorte` (no Linear e no Pokémon, o dado da pergunta; `sorte`, se é o dado da sorte do Linear) e `fim` (a rodada acabou, e a pergunta continua na tela grande com a resposta, até o próximo sorteio). `som` é o último evento de som (`e`, o evento; `n`, que distingue um do outro). `atual` volta a `null` só quando a pergunta é pulada sem ninguém ter tentado. `anterior`, no mesmo formato, é a rodada encerrada antes da atual: quando sai uma pergunta nova, a rodada encerrada que estava em `atual` passa para `anterior`, para a tela grande poder mostrá-la de novo. Partidas criadas na v0.10 e na v0.11 têm também `tabuleiro`, que não é mais usado |
| `partidas/{codigo}/jogadores/{id}` | `nome`, `pontos`, `tema`, `criado_em`; nas partidas antigas da Trilha, `trilha` | Um documento por jogador. `pontos` é a casa do peão; `tema` é o tema do estágio 1 do Master. Nas partidas antigas da Trilha, o mapa `trilha` guardava o estado do jogador |
| `partidas/{codigo}/sorteios/{id}` | `pergunta`, `em`, `dado`, `respondente`, `acertou`, `tentativas` | Um registro por sorteio. A mesma pergunta pode ter vários. Quando a pergunta passa adiante, `tentativas` lista cada `{respondente, acertou}`, e `respondente` e `acertou` são os da última. `dado` (Linear e Pokémon) é o dado de 1 a 3 rolado no sorteio: quantas casas anda quem recebeu a pergunta, se acertar (outro que acerte anda uma), também no Linear (3 no dado da sorte) |
| `avaliacoes/{id do sorteio}` | `pergunta`, `partida`, `dificuldade`, `otima`, `problemas`, `comentario`, `em` | A avaliação de quem leu a pergunta, fora das partidas. `dificuldade` vai de 1 (muito fácil) a 5 (muito difícil), ou `null`; `problemas` é uma lista de códigos fixos (`fora_do_tema`, `resposta_errada`, `mais_de_uma_resposta`, `enunciado_confuso`, `entrega_resposta`, `figura_ruim`, `repetida`, `desatualizada`). Quem leu pode refazê-la, sempre sobre a mesma pergunta; ninguém apaga. O resultado da rodada fica no sorteio de mesmo id |
| `partidas/{codigo}/usadas/{id da pergunta}` | `em`, `respondente`, `acertou` | Formato antigo, até a v0.16: uma entrada por pergunta. O app ainda lê essas entradas, e elas contam junto com `sorteios` |

- Cada sorteio cria um registro novo em `sorteios`. O resultado (`respondente` e `acertou`) é acrescentado quando o questionador marca acerto ou erro.
- **Arena:** a partida tem também `anfitriao` (o uid da tela grande), `prazo` (segundos), `rodada` (a pergunta em jogo: `n`, `pergunta`, `tema`, `subtema`, `enunciado`, `opcoes`, `figura`, `prazo`, `inicio`, `fase`, que é `respondendo`, `encerrada` ou `revelada`, e, revelada, `certa`, o índice da alternativa certa, `dobro`, os ids de quem andou duas casas, `recuo`, os de quem voltou uma casa pela casa ★, e `todos`, presente quando todos acertaram: os ids do primeiro colocado, ou dos primeiros, que não andaram; `true` nas rodadas da primeira versão da regra, quando ninguém andava) `vencedores`, `capataz` (o uid do capataz, ou `null`), `automatico`, `comando` (o último pedido do capataz: `acao`, `n`, `em`) e, desde 2026-12-01, `chegada` (`{uid: n}`, a rodada em que cada um chegou à Chegada; n − 0,5 para quem a tela levou até lá com a pergunta aberta); `vencedores` são os 1ºs colocados, gravados com `fim`. As respostas ficam em `partidas/{codigo}/respostas/{n}_{uid}`, com `n`, `jogador`, `opcao` (0 a 3) e `em`. Cada pergunta sorteada também vai para `sorteios`, para a memória entre partidas. Desde 2026-11-27, cada rodada revelada fica em `partidas/{codigo}/rodadas/{n}`, com `n`, `pergunta`, `tema`, `subtema`, `certa`, `inicio`, `prazo`, `jogadores`, `respostas`, `acertos` (as contagens da rodada; desde 2026-12-01, só de quem ainda corria) e `em`.
- **Arena, conta e estatísticas** (2026-11-27): `perfis/{uid}` tem `nome`, `avatar`, `tema` (a cor) e `atualizado_em`; `perfis/{uid}/respostas/{codigo}_{n}`, um registro por pergunta respondida, tem `partida`, `n`, `pergunta`, `tema`, `subtema`, `opcao`, `acertou`, `ms` (da pergunta aberta à resposta) e `em`.
- **Ranking** (2026-12-01): `ranking/{uid}`, só de contas Google, tem `nome`, `avatar`, `tema`, `respondidas`, `acertos`, `ms` (a soma dos tempos), `temas` (`{tema: {n, a}}`), `partidas`, `vitorias`, `ultima` (o último registro somado), `ultima_vitoria` (o código da última partida vencida somada) e `atualizado_em`. As marcas do que já foi somado ficam em `perfis/{uid}/ranking/{id}`, só com `em`: o id é `codigo_n` (uma resposta), `codigo` (uma partida) ou `codigo_vitoria`.
- Os registros de sorteio já formam um histórico de acertos por pergunta. É daí que uma medida de dificuldade pode vir no futuro, e não do LLM (§12).

### Regras de segurança (`app/firestore.rules`)

- **Não há login.** Quem conhece o código de uma partida pode lê-la e jogar.
- **Exceto na Arena**, que usa login anônimo: ali, o jogador só cria e muda o próprio documento (`jogadores/{uid}`, nome e cor), só responde por si (`respostas/{n}_{uid}`, uma vez, enquanto a rodada aceita respostas, mesmo depois do prazo), e só a tela grande (`anfitriao`) muda a partida e as casas. O capataz só pode gravar `comando` na partida (`acao` `proxima` ou `automatico`, `n` e `em` com a hora do servidor). O histórico da rodada (`rodadas/{n}`) é gravado uma vez, só pela tela grande, e precisa bater com a rodada revelada da partida.
- **Perfis** (2026-11-27): cada um lê e grava só o próprio `perfis/{uid}` e os próprios registros, que não mudam depois de gravados (o dono pode apagá-los). Um registro só é aceito se a pergunta, o tema, a alternativa, o acerto e o tempo baterem com o histórico da rodada e com a resposta gravada na partida.
- **Ranking** (2026-12-01): qualquer um lê `ranking`; só o dono, com a conta Google ligada (`firebase.identities` do token tem `google.com`), cria o próprio documento, zerado, e o muda de três jeitos: o nick (nome, avatar e cor); uma resposta (os totais sobem pelo que diz o registro `ultima`, com a marca dele criada no mesmo lote, e a partida sobe se a marca dela também é nova); ou uma vitória (com a marca, em partida da Arena terminada, com o dono entre os vencedores e 2 jogadores ou mais na última rodada revelada, já que a partida pode acabar com uma pergunta aberta). As marcas só se criam, nunca mudam nem saem, e só o dono as lê. O documento não pode ser apagado. As regras impedem acertos inventados, mas não um anfitrião mal-intencionado, que grava as rodadas e os vencedores.
- As regras só limitam o **formato** dos dados:
  - o código tem 4 letras maiúsculas;
  - uma partida não pode ser recriada nem apagada;
  - o nome do jogador tem até 30 caracteres, e o jogador começa com 0 ponto;
  - o tema do jogador tem até 40 caracteres;
  - num jogador, só a casa (`pontos`) e o tema podem mudar;
  - a partida pode ter `modo` (`master`, `linear` ou `pokemon`), `semente` (inteiro) e `perguntas` (só `multipla`) na criação, e depois só mudam `vez` (texto de até 40 caracteres), `atual` (`null` ou um mapa de até 12 campos), `som` (um mapa de até 2 campos), `anterior`, `inicio` (uma vez só, com a hora do servidor), `fim` (com a hora do servidor) e `duracao` (inteiro, de 0 a 7 dias em segundos);
  - um sorteio é criado só com `pergunta` e `em`, e depois só o resultado (`respondente`, `acertou` e `tentativas`, uma lista de até 30) pode ser acrescentado. `usadas` segue a mesma regra, para não quebrar um aparelho que ainda esteja com a versão antiga aberta.
- Qualquer outra coleção é negada.

### Instruções

Todos os comandos rodam na pasta `app/`. O CLI do Firebase é usado via `npx`, sem instalação global.

| Tarefa | Comando |
|---|---|
| Atualizar as perguntas do app | `python exportar_perguntas.py` e depois publicar |
| Publicar página e regras | `npx -y firebase-tools@latest deploy` |
| Publicar só a página | `npx -y firebase-tools@latest deploy --only hosting` |
| Publicar só as regras | `npx -y firebase-tools@latest deploy --only firestore` |
| Refazer o login | `npx -y firebase-tools@latest login --reauth` |

- No **PowerShell**, a política de scripts bloqueia o `npx`. Use `npx.cmd`, ou libere com `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- O login precisa de um terminal interativo, que abre o navegador. No Claude Code, rode-o numa janela comum do PowerShell.
- Depois de publicar, as **regras novas levam cerca de 1 minuto** para valer. Nesse intervalo, o app pode dar erro de permissão.
- A página e o `perguntas.json` são servidos **sem cache** (`firebase.json`), para que uma publicação apareça na hora. As imagens usam o cache padrão de 1 hora.

### Revisão (2026-10-28)

Todo dia, o autor revisa à mão uma fila curta de perguntas do banco, em `revisao.html` (fora das abas do app, sem link a partir delas). A fila é montada pelo `python pipeline/revisao.py`:

1. **Triagem:** sorteia 100 perguntas publicadas do jogo original (as exclusivas das coleções e as com áudio ficam de fora) que ainda não passaram por ela, baixa os trechos das fontes (`fontes.py`, como na crítica, §11) e pede ao Sonnet, sem web e em lotes de 50, uma **nota de suspeita** de 0 a 3 para cada uma, com o código do problema provável (os mesmos do painel de avaliação) e um motivo curto (`prompts/triar_revisao.md`). Ele não vê as figuras: julga pelo nome do arquivo de origem.
2. **Fila:** entram as 10 perguntas de nota mais alta (2 ou mais; se faltarem, completa com as de nota 1: na primeira triagem, só 4 de 100 tiveram nota 2) e 5 **de controle**, sorteadas entre as 100 sem olhar a nota. O controle estima a taxa de problemas do banco e mostra quanto a triagem deixa passar. As duas vão misturadas e sem rótulo; o motivo da escolha fica escondido atrás de **Por que esta pergunta?**, para não influenciar o veredito.
3. **Pendentes:** pergunta ainda não avaliada continua na fila dos dias seguintes. Com 45 ou mais pendentes, não há triagem nova, para não gastar cota com uma fila que ninguém lê.

Cada cartão mostra a pergunta com a resposta (na múltipla, as opções com a certa marcada), a âncora, as fontes e o painel de avaliação do app, mais **✓ Sem problema**, que grava a avaliação sem nada marcado. A avaliação vai para `avaliacoes/rev-<id da pergunta>`, com `partida` `"REVISAO"`: as regras do Firestore não mudam. O `avaliacoes.py` deixa essas avaliações fora do relatório dele, e o `python pipeline/revisao.py --relatorio` mostra o resultado da revisão: a taxa de problemas no controle, com intervalo de 95%, o acerto da triagem por código e as perguntas com problema, para corrigir.

O histórico fica em `pipeline/banco/revisao.json` (`triadas`: a nota de cada pergunta triada; `fila`: as que entraram na fila, com a origem), e a fila publicada, em `app/public/revisao.json`. O `pipeline/revisao_agendada.ps1 -Agendar` cria a tarefa agendada do Windows "Mestre2 - revisao", que roda todo dia às 7h, monta a fila e publica o hosting (`--publicar`); a saída vai para `pipeline/log/revisao_saida.txt`. **A tarefa fica desativada e só é ligada com permissão explícita do autor** (`Enable-ScheduledTask -TaskName "Mestre2 - revisao"`). Como o deploy publica a pasta `app/public` inteira, ele leva junto as perguntas que o autopiloto já exportou e ainda não publicou.

---

## 17. Programação até 10 000 perguntas

Plano aprovado em 2026-10-01 para levar o banco de 612 a **cerca de 10 000 perguntas**, com **25% de perguntas com figura**, ao longo das próximas sessões de trabalho.

> **Desde 2026-10-23, a produção aceita até cerca de 50% de perguntas com figura.** Não é um critério rígido: é uma orientação para o banco como um todo, e **a fração não precisa ser a mesma entre os subtemas**. Subtemas mais afeitos a figura (bandeiras, animais, pinturas, atletas, pratos) podem ter bem mais que a metade; subtemas em que a figura rende pouco (Língua Portuguesa e Expressões, Filosofia, Matemática) podem ter relativamente menos, ou quase nenhuma. As metas por tema e por catálogo abaixo são as do plano original (25%).

### Ponto de partida e metas

| | Hoje (2026-10-01) | Meta | Falta |
|---|---|---|---|
| Perguntas de texto | 425 | 7 500 | ~7 075 |
| Perguntas com figura | 187 | 2 500 | ~2 313 |
| **Total** | **612** | **10 000** | **~9 400** |

As perguntas se distribuem **por igual entre os oito temas**: cerca de 1 250 por tema, com 940 de texto e 310 com figura. Dentro de cada tema, o texto se divide entre os subtemas (§3):

| Tema | Subtemas | Texto hoje | Meta de texto por subtema | Figura hoje | Meta de figura |
|---|---|---|---|---|---|
| Geografia | 9 | 29 | ~104 | 7 | 320 |
| História | 13 | 125 | ~72 | 8 | 300 |
| Natureza | 9 | 50 | ~104 | 8 | 320 |
| Ciências | 9 | 97 | ~104 | 0 | 310 |
| Artes e Pensamento | 9 | 0 | ~104 | 60 | 320 |
| Entretenimento | 8 | 0 | ~117 | 57 | 310 |
| Esportes | 8 | 30 | ~117 | 40 | 310 |
| Cotidiano | 8 | 94 | ~117 | 7 | 310 |

### Perguntas de texto: lotes de 50

O texto sai do pipeline (§11), em lotes de 50, com cerca de 47 perguntas aproveitadas por lote, custo equivalente de US$ 1,45 e uns 8 minutos de execução. Faltam **cerca de 150 lotes**, que somam uns US$ 220 em equivalente de API, na cota do plano, e umas 20 horas de execução em segundo plano.

O próximo lote é sempre do **subtema com o maior déficit em relação à meta**. Os lotes vêm em três ondas:
1. **Cobertura:** um lote em cada um dos 61 subtemas que ainda não têm perguntas de texto.
2. **Segunda passada:** mais um lote em todos os 73 subtemas.
3. **Acabamento:** lotes extras até cada subtema chegar à meta. Subtemas populares (Futebol, História do Brasil, Países e Capitais, Música Brasileira, Cinema) podem passar um pouco da meta; subtemas estreitos podem ficar abaixo, se começarem a se repetir.

### Coleções (§6)

As perguntas exclusivas de uma coleção são feitas à mão, fora do autopiloto. Figuras: um catálogo do `plano.json` com `colecao` e `exclusiva`, rodado com `python pipeline/colecao.py figuras <catalogo> --lotes N`. Texto: uma encomenda com `colecao` e `exclusiva`, rodada com `python pipeline/rodar.py executar --encomenda <id>`. Nos dois casos, o pipeline grava os dois campos em todas as perguntas do lote. `python pipeline/colecao.py status <colecao>` mostra quantas perguntas a coleção tem. A produção e a situação da coleção de pokémon estão em [`modo_pokemon.md`](modo_pokemon.md).

### Perguntas com áudio (§6)

O `pipeline/audios.py` leva um catálogo (`pipeline/catalogos/audios_*.json`) ao banco. Cada item aponta um arquivo do Commons, o trecho (`inicio`, `duracao`) e a pergunta, com a âncora existente (`ancora_id`) ou nova (`ancora`). `preparar` lê a licença e o autor no Commons e recusa o que não for livre, baixa e recorta o trecho com o ffmpeg (entrada e saída suaves, volume igualado), confere esquema, fontes, âncora (homônimos com o mesmo nome bloqueiam) e saturação, e gera `pipeline/trabalho/<catálogo>/ouvir.html`, onde uma pessoa ouve cada trecho. Depois disso, `registrar` grava no banco os itens sem problema, com o áudio em `pipeline/banco/audios/`. O piloto (2026-10-12) tem 39 perguntas, escritas à mão: 9 hinos, 9 de música clássica e ópera, 5 de música brasileira antiga, 9 de animais e 8 de instrumentos. O piloto ainda não foi registrado: os trechos serão revistos antes. A etapa automática, com o LLM escrevendo a partir dos metadados, vem depois.

### Perguntas com figura: de reconhecimento (§6)

Até hoje, as perguntas com figura foram feitas à mão, numa sessão de conversa. Esse ritmo não chega a 2 300, por isso a primeira sessão monta a **etapa de figuras do pipeline** (pendência do §14). Cada fonte de figura é uma lista de entidades, tirada do Wikidata, do Commons ou do PokéAPI, que o script percorre:
1. Escolhe as entidades nos catálogos curados, em camadas (diretrizes do §6), e pula as âncoras saturadas.
2. Baixa a imagem principal, registra autor e licença e põe fundo branco nas transparentes.
3. Pede ao LLM (Sonnet), que **olha a imagem**, para confirmar três coisas: o assunto é único e reconhecível, não há texto que entregue a resposta e a resposta é única. Se aprovar, ele escreve a pergunta segundo as famílias e os níveis do §6 (nem todas são "que animal é este?"), com o tipo e, se for múltipla, os distratores.
4. **Crítica:** outro LLM (Sonnet, esforço médio, sem a imagem, mas sabendo o que ela mostra) confere o texto como na crítica das perguntas de texto: o fato nos trechos das fontes baixados pelo script, o vazamento, a resposta única e os distratores. Aprova, reescreve ou descarta.
5. **Registro:** liga a pergunta à âncora (com o juiz, como no texto), respeita a saturação, descarta a que repete um fato já perguntado sobre a mesma âncora e a grava com a fonte (Wikipédia ou Bulbapedia).

| Tema | Fontes de figura (quantidade aproximada) |
|---|---|
| Geografia | bandeiras de países (120), contornos de países e estados (70), cidades (70), paisagens e maravilhas naturais (60) |
| Natureza | mamíferos (80), aves (70), vida marinha (50), répteis e anfíbios (40), insetos (30), plantas e frutas (30), dinossauros e fósseis (20) |
| História | retratos de personagens históricos, em pinturas de domínio público (120), monumentos e sítios (110), mapas e bandeiras históricas (70) |
| Artes e Pensamento | pinturas (125), retratos de escritores, compositores e filósofos (115), esculturas e arquitetura (80) |
| Entretenimento | pokémon (70), personagens de anime, mangá, quadrinhos, filmes e séries (80), cenas de filmes e séries (80), músicos e atores em fotos livres (45), instrumentos musicais e jogos de tabuleiro (35) |
| Esportes | atletas (120), estádios e circuitos (85), modalidades, objetos e equipamentos (105) |
| Ciências | retratos de cientistas (100), astronomia em imagens da NASA, de domínio público (80), invenções e objetos históricos (50), minerais e elementos (40), ilustrações anatômicas antigas (40) |
| Cotidiano | pratos e bebidas (80), transportes (60), frutas e ingredientes (50), objetos do dia a dia (40), folclore (40), trajes e moda (40) |

A checagem visual pelo LLM custa uns 2 centavos por pergunta, uns US$ 50 no total, e a crítica do texto, mais uns 2 centavos.

As quantidades seguem `pipeline/plano.json` e foram reduzidas na v0.35 para que nenhum catálogo passe de 40% das figuras do seu tema (§6). Antes, pokémon tinha 180 das 310 figuras de Entretenimento.

### Saturação por âncora

Um assunto está saturado quando já há perguntas demais apontando para a mesma âncora. A primeira sessão também liga essa medida (pendência do §14):
- a contagem de perguntas por âncora passa a valer **no banco inteiro**, e não só dentro do subtema;
- o gerador recebe as âncoras mais usadas do tema todo, para evitá-las;
- uma âncora com 5 perguntas (3 até 2026-10-23), somando texto e figura, fica bloqueada para novas perguntas, salvo decisão em contrário;
- as exclusivas de uma coleção têm conta à parte, só dentro da coleção e com o limite do documento dela (§6, "Coleções").

### Autopiloto

A infraestrutura da sessão 1 ficou pronta em 2026-10-01 (detalhes em `pipeline/README.md`):
- **`pipeline/plano.json`:** as metas desta seção, a orientação de cada subtema para as encomendas e os catálogos de figura.
- **`pipeline/autopiloto.py`:** roda sozinho, fora de qualquer conversa. Escolhe o próximo trabalho pelo **tema com menos perguntas no banco**, somando texto e figura (desde 2026-10-02, para os temas atrasados, como Artes e Pensamento, alcançarem os outros); dentro do tema, texto ou figura pelo que falta mais em relação à meta, o subtema pelo déficit absoluto e o catálogo pelo déficit relativo à sua meta, cria a encomenda, executa, exporta e faz um commit local. **Quando a cota do plano acaba, espera até o horário de liberação informado na mensagem ("resets 6:10pm") e retoma da mesma etapa.** **Ele usa no máximo 95% da sessão de 5 horas** (desde 2026-10-02): ao chegar a esse uso, informado pelo próprio Claude Code a cada chamada, espera a sessão renovar, para deixar uma folga para o uso interativo. Só mensagens de cota ou sobrecarga contam como cota; um tempo limite ou outro erro conta como falha, e três falhas seguidas pausam o subtema ou catálogo. Pausa subtemas que rendem pouco e catálogos esgotados. Para parar, cria-se o arquivo `pipeline/PARAR`. Push e deploy, só com a opção `--publicar`.
- **`pipeline/figuras.py`:** a etapa de figuras, com curadoria dos catálogos pelo LLM, imagem do Wikidata ou do PokéAPI, avaliação pelo Sonnet, que abre cada imagem, e crítica do texto. No primeiro teste (4 bandeiras), as 4 entraram, a cerca de 4 centavos por pergunta.
- **Saturação:** no máximo 8 perguntas por âncora no banco inteiro (3 até 2026-10-23, 5 até 2026-10-27) e 3 com figura; o gerador recebe as âncoras já muito usadas do tema; uma pergunta nova sobre âncora que já tem perguntas é comparada com elas pelo LLM.

### Sessões

| Sessão | O que se faz | Texto ao fim | Figura ao fim |
|---|---|---|---|
| 1 | **Infraestrutura:** saturação por âncora no banco inteiro; plano com as metas por subtema (`pipeline/plano.json`); comando que roda uma fila de lotes e escolhe o subtema de maior déficit; etapa de figuras; relatório de progresso contra as metas. Teste com 2 lotes e 100 figuras | ~520 | ~290 |
| 2 a 5 | **Onda 1:** cerca de 14 lotes por sessão, cobrindo os 61 subtemas sem texto. Cerca de 300 figuras por sessão (bandeiras, animais, pinturas, pokémon, retratos) | ~3 200 | ~1 500 |
| 6 a 9 | **Onda 2:** cerca de 17 lotes por sessão, a segunda passada nos 73 subtemas. Cerca de 200 figuras por sessão | ~6 400 | ~2 300 |
| 10 a 11 | **Onda 3:** lotes extras até as metas, mais as últimas figuras | ~7 500 | ~2 500 |
| 12 | **Revisão:** relatório final, nova crítica por amostragem (`recriticar`), âncoras saturadas, distribuição por ângulo e tipo, auditoria humana opcional | ~7 500 | ~2 500 |

**Rotina de cada sessão:**
1. Rodar `relatorio` e ver o progresso contra as metas.
2. Disparar a fila de lotes em segundo plano.
3. Enquanto a fila roda, **não gravar nada no banco**: o pipeline grava o banco inteiro no fim de cada lote (§13). As figuras entram antes ou depois da fila, ou pelo próprio pipeline.
4. Conferir uma amostra das perguntas novas.
5. Exportar, commitar e publicar no Firebase.
6. Registrar no §13 as lições e o custo da sessão.

**Ajustes de rota:** o plano é uma meta, não uma obrigação. Se um subtema começar a se repetir (âncoras saturadas, crítico descartando muito), ele para abaixo da meta, e a diferença vai para subtemas com mais assunto. A proporção de figuras (até cerca de 50% desde 2026-10-23; era 25%) vale para o banco todo, não para cada tema ou subtema, e é uma orientação, não um critério rígido: cada subtema tem a fração de figuras que o seu assunto permite.

### Subtemas com poucas perguntas (2026-10-19)

A meta de 10 000 foi cumprida com cerca de 1 260 perguntas por tema, mas alguns subtemas ficaram quase vazios: oito lotes de texto travaram na crítica entre 03/10 e 15/10 (o `{{citation}}` da Wikipédia derrubava o prompt; corrigido em 16/10) e nunca foram retomados, e as figuras se concentraram nos catálogos mais fáceis. Antes das novas diretrizes de produção, um mutirão leva todos os subtemas a um **piso**:

- **Texto: pelo menos ~90 perguntas por subtema.** Primeiro os 8 lotes travados (Povos e Idiomas, Mitologia, Idade Média, Pré-História e Idade do Bronze, Roma Antiga, Segunda Guerra Mundial, Oceanos, Mares e Ilhas, Bandeiras e Símbolos); depois mais 2 lotes para Povos e Idiomas e para Mitologia, 1 para Idade Média e 1 para cada subtema de História abaixo do piso (Egito Antigo, Idade Moderna, História do Brasil, Idade Contemporânea, Antigas Civilizações do Oriente, História da África, Grécia Antiga e Primeira Guerra Mundial). Nos 13 lotes novos, a orientação de "aprofundar" é trocada por "priorize os assuntos centrais e conhecidos que ainda não têm pergunta; não troque fama por raridade".
- **Figura: pelo menos 20 perguntas por subtema (25 nos que têm zero),** com 12 catálogos novos, cada um dirigido só aos subtemas abaixo do piso:

| Catálogo | Meta | Subtemas de destino |
|---|---|---|
| `idiomas_escritas` | 25 | Povos e Idiomas (escritas e alfabetos; habitações tradicionais) |
| `biomas_ambientes` | 50 | Clima e Biomas · Ecossistemas e Ambientes Extremos |
| `ilhas_aguas` | 20 | Oceanos, Mares e Ilhas · Rios e Lagos |
| `pre_historia_evolucao` | 45 | Evolução Humana · Pré-História e Idade do Bronze |
| `rochas_minerais` | 25 | Geologia e História da Terra |
| `artefatos_antigos` | 45 | Egito Antigo · Grécia Antiga · Américas Pré-Colombianas · Antigas Civilizações do Oriente · História da África |
| `guerras_mundiais` | 25 | Primeira Guerra Mundial · Segunda Guerra Mundial |
| `mitos_religioes` | 40 | Mitologia · Religiões |
| `filosofos_palcos` | 15 | Filosofia · Teatro e Ópera |
| `energia_matematica` | 25 | Meio Ambiente e Energia · Matemática |
| `volei_basquete` | 26 | Vôlei · Basquete |
| `jogos_tabuleiro` | 12 | Jogos de Tabuleiro e Cartas |

Ficam fora do piso de figura Língua Portuguesa e Expressões (sem assunto visual) e Marcas e Produtos (logotipos e embalagens entregam a resposta e têm direitos). Os lotes de figura rodam depois dos de texto, com `python pipeline/autopiloto.py --catalogos <ids>`, que só escolhe trabalho nesses catálogos.

### Programação até 20 000 perguntas (aprovada em 2026-10-23)

A meta de 10 000 foi cumprida. A próxima leva o **jogo original** (sem as exclusivas das coleções, que têm programação própria) de 11 883 para **20 000 perguntas**, com cerca de **40% de figuras** no fim. Fica dentro da orientação de até ~50% (nota no início desta seção).

| | Hoje (2026-10-23) | Meta | Falta |
|---|---|---|---|
| Perguntas de texto | 8 539 | 12 000 | ~3 460 |
| Perguntas com figura | 3 344 | 8 000 | ~4 660 |
| **Total** | **11 883** | **20 000** | **~8 120** |

**Por tema: 2 500 perguntas cada, com a fração de figura que o assunto permite.** Os temas mais visuais ficam perto de 50% de figuras e os outros, perto de 35%. Dentro do tema, o texto continua dividido pelos pesos dos subtemas (`plano.json`). As figuras não têm meta por subtema: elas seguem os catálogos, que apontam para os subtemas visuais. Por isso, Língua Portuguesa, Marcas, Filosofia e Matemática ganham sobretudo texto.

**Aberta e múltipla escolha: 10 000 de cada** (decidido em 2026-10-27, §6). Em cada tema, a meta é metade de cada tipo: 1 250 abertas e 1 250 múltiplas. Em 2026-10-27, o jogo original tinha 8 599 abertas e 4 185 múltiplas, e faltam cerca de 5 800 múltiplas e 1 400 abertas. O autopiloto calcula, a cada lote, a fração de múltipla que falta ao tema (`fracao_multipla` em `autopiloto.py`; meta em `plano.json`, `meta.fracao_multipla`):
- **Texto:** a encomenda pede essa fração dos 50 (`multipla` da encomenda). Em 2026-10-27, de 35 (Esportes) a 50 (História, que já passou da meta de abertas).
- **Figura:** essa fração dos itens recebe `tipo_sugerido: multipla`, primeiro os de nível 2, depois os de nível 3 e por último os de nível 1. Os demais recebem `aberta`.

Com a fração ao redor de 80% nos lotes novos, cada tema chega perto de 50% ao alcançar as 2 500 perguntas. Com `--foco-multipla` (2026-10-27), o autopiloto faz os lotes de um tema só de múltipla escolha enquanto ele tiver menos múltiplas que abertas, para chegar a 50/50 já no banco atual, e depois volta à fração pelo déficit. História fica com algumas abertas a mais, porque já tem 1 346. Se for preciso fechar a conta antes, a alternativa é converter abertas em múltiplas, acrescentando distratores, como foi feito com as respostas de ano e data (`converter_datas.py`). Desde 2026-11-29, o jogo original só tem múltipla escolha, e as abertas são convertidas (abaixo, "Só múltipla escolha e conversão das abertas").

| Tema | Texto hoje → meta | Figura hoje → meta | Figura no fim |
|---|---|---|---|
| Geografia | 1 129 → 1 300 (+171) | 502 → 1 200 (+698) | 48% |
| Natureza | 947 → 1 300 (+353) | 450 → 1 200 (+750) | 48% |
| Artes e Pensamento | 1 069 → 1 450 (+381) | 456 → 1 050 (+594) | 42% |
| Esportes | 954 → 1 450 (+496) | 431 → 1 050 (+619) | 42% |
| Entretenimento | 976 → 1 600 (+624) | 344 → 900 (+556) | 36% |
| Cotidiano | 974 → 1 600 (+626) | 387 → 900 (+513) | 36% |
| Ciências | 987 → 1 650 (+663) | 339 → 850 (+511) | 34% |
| História | 1 503 → 1 650 (+147) | 435 → 850 (+415) | 34% |

**Texto:** cerca de 85 lotes de 50, com ~40 aproveitadas por lote, a uns US$ 2 por lote (média desde 15/10): **~US$ 180** e umas 12 horas de execução. Com o limite de 8 perguntas por âncora (§4; era 5 quando o plano foi aprovado), a profundidade vem de **fatos novos sobre âncoras conhecidas**, e não de âncoras obscuras. A orientação dos subtemas é revista na sessão 1 nesse sentido, como no mutirão de 2026-10-19 ("não troque fama por raridade"). Subtemas estreitos (Américas Pré-Colombianas, Vôlei, Tênis, Basquete) podem parar antes da meta quando o rendimento cair: o autopiloto já os pausa, e a diferença vai para os subtemas com mais assunto.

**Figura:** cerca de 610 lotes de 12, com ~7,6 aproveitadas por lote, a uns 5,5 centavos por pergunta: **~US$ 260** e umas 12 horas de execução. As metas dos catálogos atuais sobem, e entram 21 catálogos novos, dirigidos aos subtemas visuais que ainda têm poucas figuras. Nenhum catálogo passa de 40% das figuras do seu tema (§6).

| Tema | Catálogos atuais (registradas → nova meta) | Catálogos novos (meta) |
|---|---|---|
| Geografia | bandeiras 158 → 190 · mapas_localizacao 76 → 150 · cidades 80 → 200 · paisagens 61 → 120 · bandeiras_estados 38 → 40 · idiomas_escritas 28 → 50 · biomas_ambientes 53 → 90 · ilhas_aguas 23 → 80 | `relevo_maravilhas` (montanhas, vulcões, cânions, cachoeiras; 120) · `brasil_lugares` (cidades, paisagens e monumentos do Brasil; 120) · `simbolos_nacionais` (brasões e símbolos nacionais; 60) |
| Natureza | mamiferos 110 → 220 · aves 90 → 200 · vida_marinha 54 → 140 · repteis_anfibios 45 → 100 · insetos 31 → 120 · plantas 30 → 110 · dinossauros 20 → 70 · pre_historia_evolucao 50 → 70 · rochas_minerais 29 → 60 | `ecossistemas` (recifes, mangues, cavernas, fenômenos naturais; 60) · `hominideos` (crânios e reconstruções; 40) |
| História | retratos_historicos 123 → 230 · monumentos_historicos 116 → 200 · documentos_historicos 72 → 100 · artefatos_antigos 48 → 110 · guerras_mundiais 32 → 70 | `brasil_historico` (retratos e pinturas históricas do Brasil; 80) · `bandeiras_historicas` (bandeiras de Estados que não existem mais; 50) |
| Artes e Pensamento | pinturas 132 → 300 · retratos_artes 117 → 220 · esculturas_arquitetura 86 → 180 · mitos_religioes 43 → 100 · filosofos_palcos 18 → 50 | `arte_brasileira` (80) · `musica_classica` (instrumentos de orquestra, casas de ópera; 50) · `templos_lugares_sagrados` (70) |
| Esportes | atletas 126 → 300 · estadios 85 → 150 · modalidades_objetos 110 → 200 · volei_basquete 26 → 70 · camisas_times 46 → 80 | `automobilismo` (pilotos, carros, circuitos; 80) · `tenis` (60) · `lutas` (50) · `olimpiadas` (tochas, cartazes antigos, cerimônias; 50) |
| Entretenimento | pokemon 73 → 100 · personagens 83 → 180 · cenas 85 → 160 · musicos_atores 52 → 140 · instrumentos_jogos 36 → 70 · jogos_tabuleiro 15 → 40 | `anime_manga` (80) · `videogames` (consoles e personagens de jogos; 80) · `musica_brasileira` (cantores e instrumentos; 50) |
| Ciências | cientistas 100 → 200 · astronomia 81 → 180 · invencoes 75 → 140 · ciencia_natural 61 → 110 · energia_matematica 25 → 60 | `anatomia` (ilustrações anatômicas antigas, células e órgãos; 80) · `tecnologia` (computadores e aparelhos históricos; 80) |
| Cotidiano | pratos_bebidas 115 → 250 · frutas_ingredientes 77 → 160 · transportes 66 → 130 · objetos_trajes 80 → 150 · folclore 42 → 60 | `festas_costumes` (festas e trajes típicos pelo mundo; 90) · `moda` (60) |

As metas dos catálogos são estimativas. Os catálogos que reprovam muito (estádios, documentos, transportes, ciencia_natural, com 40% a 50% de reprovação) ou que se esgotam (bandeiras, bandeiras_estados, folclore) param abaixo da meta, e a diferença vai para os outros catálogos do tema.

**Custo e prazo:** cerca de **US$ 440 em equivalente de API**, na cota do plano, e umas 25 horas de execução. No ritmo dos melhores dias do autopiloto (~1 000 perguntas por dia), são **8 a 10 dias de execução**.

**Sessões:**

| Sessão | O que se faz |
|---|---|
| 1 | **Preparação:** `plano.json` com meta total de 20 000 e as metas por tema e por catálogo acima; os 21 catálogos novos (descrição, fonte da imagem, destinos, famílias e enunciado); orientação dos subtemas de texto revista; um lote de teste em cada catálogo novo, com conferência das imagens |
| 2 a 4 | **Autopiloto**, uns 2 700 por sessão. Ele escolhe o tema com menos perguntas e, dentro dele, texto ou figura pelo déficit. A cada sessão: amostra das perguntas novas, rendimento por subtema e catálogo, pausa dos que se esgotaram, exportação, commit e publicação |
| 5 | **Revisão:** relatório final, nova crítica por amostragem (`recriticar`), âncoras perto do limite, distribuição de figuras por subtema, de ângulos e de tipos |

**Pontos de atenção:**
- **Tamanho do app:** as imagens ocupam hoje 943 MB em `app/public` (6 697 arquivos). Com mais ~4 700 figuras, passam de 1,5 GB. O `perguntas.json` vai de 8,5 MB para uns 14 MB e é baixado sem cache a cada abertura (§16). Conferir o plano do Firebase Hosting e, se for preciso, mandar o arquivo comprimido ou dividido.
- **Limite de figuras por âncora:** continua em 2 (§4). Os catálogos usam cada entidade uma vez, então esse limite quase não pesa. Só vale subir se entrar uma "segunda figura" das entidades mais conhecidas (um detalhe da pintura, outra vista do monumento).
- **Profundidade x obscuridade:** com mais entidades por catálogo, as camadas 2 e 3 pesam mais (§6). Conferir na amostra se as figuras continuam reconhecíveis por quem conhece o assunto.

**Foco nos subtemas pequenos (2026-11-23).** Com o banco em 19 009 perguntas, os temas estavam equilibrados (~2 370 cada), mas os subtemas não: até 3,6 vezes de diferença dentro de um tema (Culinária 591 × Marcas 166), porque as figuras se concentram nos subtemas visuais e os subtemas sem figura já tinham passado a sua meta de texto. Com `--foco-subtemas`, o autopiloto mantém a ordem dos temas e o déficit texto/figura do tema, mas:
- **Texto:** a meta do subtema deixa de ser teto (vale a meta de texto do tema), e o lote vai para o subtema com o menor total (texto + figura) dividido pelo peso.
- **Figura:** a meta do catálogo deixa de ser teto (vale só o limite de 40% das figuras do tema), e ganha o catálogo que serve o subtema com a menor fração de figuras. Dentro do lote, as entidades desses destinos vêm primeiro.

### Só múltipla escolha e conversão das abertas (2026-11-29)

Com a Arena como modo principal (§16), o jogo original passou a ter só múltipla escolha, e as abertas, a ser tratadas à parte (§6). São duas frentes:

- **Perguntas novas e metas:** o autopiloto só faz múltipla escolha (a fração de `multipla` é sempre 1, e o `--foco-multipla` não tem mais efeito). Os esquemas do gerador e do redator de figuras só aceitam `multipla`, e uma aberta que escape é descartada. As metas (20 000) passam a contar **só as múltiplas**: em 2026-11-29, 9 461 contavam, e as 9 645 abertas ficaram de fora. Por isso a conversão roda **antes** de religar o autopiloto; senão, ele repõe com perguntas novas o que a conversão daria. As abertas que ficam no banco continuam contando na saturação por âncora e na checagem de fatos repetidos (§4), para o mesmo fato não aparecer nas duas formas, e o modo Completo do Master e do Linear ainda as sorteia.
- **Abertas antigas:** `pipeline/converter_abertas.py` converte as abertas de texto do banco em `multipla`, com o mesmo id, enunciado e resposta. Em 2026-11-29, o jogo original tinha 9 645 abertas (7 216 de texto e 2 429 com figura) e 9 461 múltiplas. A conversão pode quase dobrar o banco da Arena sem pesar na saturação, porque não cria pergunta nova (§4). As recusadas continuam abertas, para o tratamento à parte.

**Etapas da conversão**, com o modelo mais barato que dá conta de cada uma:

| Etapa | Quem | O que faz |
|---|---|---|
| 1. Distratores | Sonnet, esforço médio, sem ferramentas | Decide se a aberta funciona como múltipla escolha e escreve 3 distratores (§6) |
| 2. Conferência | Python | Descarta distratores com defeito; os avisos (distrator contido na resposta, tamanho que destoa, mais de 4 palavras) mandam a pergunta para a crítica |
| 3. Prova às cegas | Haiku e Sonnet, os dois em esforço baixo | Cada testador recebe o enunciado e as 4 alternativas embaralhadas, sem saber a certa; responde e aponta alternativas também defensáveis ou eliminadas pelo enunciado. Os dois pegam defeitos diferentes, e os sinais se somam. Só procura defeito: nunca mede dificuldade (§4) |
| 4. Crítica das suspeitas | Sonnet, esforço médio, com os trechos das fontes | Só as sinalizadas: aprova, troca distratores ou deixa a pergunta aberta |
| 5. Aplicação | Python | A pergunta vira `multipla`, com os distratores; as recusadas vão para `trabalho/converter_abertas/recusadas.json` e não voltam às rodadas seguintes |

**Rodada completa:** `converter_abertas.py tudo` (ou `pipeline/iniciar_conversao.ps1`, fora da conversa) converte as abertas de texto tema a tema, os de menos múltiplas primeiro, e aplica, exporta e commita cada tema. Segura a trava do autopiloto, espera a cota como ele e para entre temas com `pipeline/PARAR`.

**Faixas:** A, com resposta de até 4 palavras, sem "ou", barra ou parênteses, e ângulo diferente de `causa`; B, as demais, de conversão mais arriscada.

**Figuras** (`--figuras`): as 2 429 abertas com figura, com prompts próprios. O redator (Sonnet) abre cada imagem e recebe como candidatos as respostas de outras perguntas com figura de mesmo enunciado ou do mesmo subtema e ângulo; os distratores são visualmente parecidos com o que a imagem mostra (§6). A prova às cegas, que também abre a imagem, fica só com o Haiku: no piloto, o Sonnet testador custava quase um terço da rodada e não pegou nada a mais, e os dois marcavam como eliminável todo distrator que não se parecia com a imagem, que é justamente o que uma pergunta de reconhecimento testa (o prompt passou a pedir só o que qualquer pessoa descarta sem conhecer o assunto). O crítico não vê a imagem, mas sabe o que ela mostra. Lotes de 12. **Piloto** (2026-11-29): 24 de 24 convertidas (Gorki entre Tchekhov, Búnin e Andreiev; a cratera de impacto no Arizona, entre Nevada, Novo México e Utah); cerca de 2 centavos por pergunta sem o Sonnet testador, uns US$ 50 para todas. A rodada das figuras (`tudo --figuras --esperar-pid`) começa sozinha quando a de texto termina todos os temas, e não começa se ela tiver sido parada antes.

**Piloto** (2026-11-29): 100 abertas de texto sorteadas, 12 ou 13 por tema, um quarto da faixa B, com Sonnet e Haiku como redatores das mesmas perguntas, para decidir se o Haiku dá conta da etapa 1. O relatório, lado a lado, fica em `trabalho/converter_abertas/piloto/relatorio.html`.

- **Sonnet como redator:** 82 convertidas e 18 recusadas, com razão: pista que entrega a resposta ("caganer", "Senhor Cabeça de Batata"), escolha entre três ou entre dois ("qual dos três atabaques", "o que aconteceu primeiro"), nenhum distrator crível que sobreviva ao enunciado. A faixa B rendeu tanto quanto a A (19 de 24, contra 63 de 76). Onze foram à crítica: nove trocas (a Oktoberfest, cujo enunciado diz "apesar do nome", tinha Outubro entre os distratores), duas aprovações.
- **Haiku como redator:** 70 convertidas, mas com distratores que o próprio enunciado elimina ("Peru, Uruguai, Bolívia" para o estreito de Magalhães, "no extremo sul"; Olimpíadas de 1920, 1924 e 1936 quando o enunciado diz "dois anos antes" de 1930), e recusou boas candidatas. Fica fora da etapa 1.
- **Testadores:** o Haiku, sozinho, deixou passar quase todas as alternativas eliminadas por uma pista do enunciado; o Sonnet em esforço baixo pegou-as, e o Haiku pegou outras (alternativas absurdas, um termo também defensável). Por isso a prova às cegas usa os dois.
- **Custo**, na configuração final: cerca de **0,55 centavo por pergunta** processada (redator 0,30; testadores 0,12; crítica 0,13, em US$ por 100), uns **US$ 40** para as 7 216 abertas de texto. A conversão rende ~80%.

---

## 18. Histórico

| Versão | Data | Mudanças principais |
|---|---|---|
| 0.1–0.2 | 2026-09-29 | Esquema construído campo a campo a partir do antigo; cadastro de âncoras |
| 0.3 | 2026-09-29 | Registro de decisões; ângulos revisados; nova lista de temas e subtemas |
| 0.4 | 2026-09-29 | Pipeline; ângulo `excecao` removido |
| 0.5 | 2026-09-30 | Manifesto em duas partes; critério "Precisa"; resposta específica; variedade dentro do ângulo; fluxo descrito como o pipeline realmente funciona; lições dos pilotos |
| 0.6 | 2026-09-30 | Seção do jogo e do app: questionador e respondente rotativos; placar e sorteio como funções separadas; projeto Firebase |
| 0.7 | 2026-09-30 | Definições do jogo (tela do questionador, repetição por partida, pontos pelo sorteio e à mão); nova seção do app: uso, dados, regras de segurança e instruções |
| 0.8 | 2026-09-30 | Perguntas com figura: campo opcional `imagem`, regras e critérios (§6), exceção ao princípio 2, piloto de duas perguntas, filtro e tela cheia no app |
| 0.9 | 2026-09-30 | App: cores por tema; placar com acertos e erros visível na aba Sorteio |
| 0.10 | 2026-09-30 | Tabuleiro em dois estágios (tema próprio sorteado; depois a cor da casa); o placar vira tabuleiro; tema de cada jogador visível no sorteio |
| 0.11 | 2026-09-30 | Tabuleiro em espiral no estilo do Master; modo mesa em tela cheia |
| 0.12 | 2026-09-30 | Estágio 2 como anel central com uma casa por tema; cada jogador termina no seu tema original; fim do sorteio de cores por partida |
| 0.13 | 2026-09-30 | App sempre em modo escuro, com fundo preto |
| 0.14 | 2026-09-30 | Tabuleiro: nomes dos temas na casa grande do início de cada braço, onde o peão começa (e mais 7 casas no braço); casas do estágio 1 do mesmo tamanho, com borda em cata-vento; peões na cor do tema designado |
| 0.15 | 2026-09-30 | Revisão geral: §15 separada em regras e desenho do tabuleiro; decisões do jogo e do app registradas (§12); "Como se joga" reorganizado; "narrador" trocado por "questionador" |
| 0.16 | 2026-09-30 | App: botão "Sobre a pergunta" depois da resposta; exportação passa a incluir âncora (nome e descrição), ângulo, fontes e autor |
| 0.17 | 2026-09-30 | Perguntas podem se repetir na partida, com as novas primeiro e a repetida marcada; um registro por sorteio, em `sorteios` |
| 0.18 | 2026-09-30 | Dificuldade estimada (1 a 5) pela popularidade da âncora na Wikipédia: campos opcionais `dificuldade` na pergunta e `popularidade` na âncora, etapa 6 do pipeline e ficha no app. A dificuldade é apenas ilustrativa: não entra em nenhuma decisão do projeto |
| 0.19 | 2026-09-30 | Pipeline econômico: o script baixa trechos das fontes e o crítico (Sonnet, esforço médio) os confere numa chamada só, sem web, informando o `apoio` de cada fato; `reescrita` obrigatória no esquema da crítica; prompt de sistema mínimo; comparação de críticos (§13). Custo por lote de 20 cai de cerca de US$ 2 para US$ 0,85 |
| 0.20 | 2026-09-30 | Lotes de 50 perguntas; limite de saída do CLI elevado para 64 mil tokens; resultados dos primeiros lotes com o pipeline econômico (§13) |
| 0.21 | 2026-09-30 | Trechos das fontes: artigo equivalente em português quando as fontes são só da Wikipédia em inglês (§11, §13) |
| 0.22 | 2026-09-30 | Figuras de animais permitidas; só fotos de um único assunto; cinco perguntas de Mamíferos com figura (§6, §13) |
| 0.23 | 2026-09-30 | App: a pergunta ocupa a tela ao sortear; barra fixa no rodapé com a ação do momento; Mostrar/Esconder resposta no mesmo botão; respondente escolhido uma vez só; figura com altura máxima (§16) |
| 0.24 | 2026-09-30 | App: temas em grade, com os vazios numa linha de "Em breve"; botão Convidar; regras recolhíveis e modo Editar jogadores no tabuleiro; espiral do tabuleiro como marca na entrada (§16) |
| 0.25 | 2026-09-30 | App: arrastar o peão no tabuleiro muda a casa do jogador (§16) |
| 0.26 | 2026-09-30 | Tabuleiro: a última casa do estágio 1 se estende até o anel numa peça só, sem a faixa mais escura da passagem (só visual) |
| 0.27 | 2026-09-30 | Figuras: plantas, objetos, festas com brincantes e personagens de lendas (ilustração ou escultura) permitidos; recorte de placas permitido; vinte perguntas de folclore com figura (§6, §13) |
| 0.28 | 2026-09-30 | Perguntas com figura são de reconhecimento: a resposta sai da imagem ("Que animal é este?"); âncora é o que aparece e o ângulo é `identidade`; exceção para arte de Pokémon do Bulbagarden; as 37 primeiras perguntas com figura foram apagadas, e ids apagados não são reaproveitados (§6, §13) |
| 0.29 | 2026-09-30 | Figuras: obras de arte em domínio público; o ângulo segue o que se pergunta depois de reconhecer a figura (pintor → `autoria`, museu → `lugar`); dez perguntas de Pintura com figura (§6) |
| 0.30 | 2026-09-30 | App: o crédito da figura sai de baixo da foto e fica só na ficha Sobre a pergunta, depois da resposta (nas pinturas, ele entregava o pintor) (§16) |
| 0.31 | 2026-10-01 | Programação até 10 000 perguntas, 25% com figura: metas por tema e subtema, etapa de figuras do pipeline, saturação por âncora no banco inteiro e plano de sessões (§17) |
| 0.32 | 2026-10-01 | Diretrizes das perguntas com figura (§6): catálogos que atravessam subtemas, famílias de pergunta, três níveis de profundidade, entidades em camadas curadas, regras de variedade, imagens que pedem observação e distratores visualmente parecidos; a escolha de entidades deixa de usar a popularidade (§17) |
| 0.33 | 2026-10-01 | Quatro subtemas acrescentados (Geografia do Brasil, História da África, Biologia e Genética, Meio Ambiente e Energia), com escopo definido; regra de que a lista só cresce por acréscimo; metas da §17 recalculadas (§3, §17) |
| 1.02 | 2026-12-01 | App: a página das contagens vira **Animações da Arena**, com todas as animações da Arena em separado: contagens, revelação, quem acertou e comemoração dos vencedores (§16) |
| 1.01 | 2026-12-01 | Arena: comemoração dos vencedores no fim da partida, na tela grande, sorteada pela partida entre o pódio e os fogos; tocar volta ao fim de antes, que ganha o botão de repetir (§16) |
| 1.00 | 2026-12-01 | Arena: a partida acaba quando chega o 3º colocado (com 3 jogadores, o 2º; com 2, o 1º); quem chega sai da corrida e espera, e o fim mostra a classificação; `chegada` na partida e nas regras do Firestore; 2º e 3º lugares nas estatísticas (§16) |
| 0.99 | 2026-12-01 | Arena: ranking geral só das contas Google, com o último nick; totais públicos em `ranking/{uid}`, somados pelo celular e conferidos pelas regras com marcas em `perfis/{uid}/ranking`; página **Ranking** (`ranking.html`), com pódio e tabela completa, e a posição nas estatísticas (§16) |
| 0.98 | 2026-11-30 | Parênteses só nas quatro alternativas, nunca só na resposta: o pipeline os tira da resposta, `erros_distratores` e `rodar.py validar` acusam o que sobrar, e as 113 do banco foram corrigidas; vírgula, "ou" e "também" só na resposta viram aviso (§6, §7, §12) |
| 0.97 | 2026-11-29 | O jogo original passa a ter só múltipla escolha, e as abertas, a ser tratadas à parte, fora do fluxo de produção e das metas: o autopiloto só faz `multipla`, e as metas contam só as múltiplas; distratores compatíveis com as pistas do enunciado, nenhum também correto e resposta que não destoa; conversão das abertas antigas em múltipla escolha (`converter_abertas.py`) e piloto (§6, §11, §12, §15, §17) |
| 0.96 | 2026-11-27 | Arena: conta Google opcional e estatísticas do jogador; histórico das rodadas reveladas (`rodadas/{n}`), perfil (`perfis/{uid}`) e um registro por pergunta respondida, conferido pelas regras; página **Minhas estatísticas** (`estatisticas.html`) (§16) |
| 0.95 | 2026-11-26 | A Arena passa a ser o modo principal do app: **Nova partida · Arena** é o botão em destaque da tela inicial, e o Master vai para **Outros modos**, com o Linear e a escolha entre Completo e Múltipla escolha, que vale para os dois; a marca da tela inicial passa a ser o tabuleiro da Arena, com avatares, no lugar da espiral do Master; o lema perde "com as perguntas lidas em voz alta"; resumo das regras da Arena, o primeiro, no bloco Regras do jogo da aba Informações; nova subseção "Tela inicial" (§15, §16) |
| 0.94 | 2026-11-02 | Linear: tabuleiro de 26 casas em 3 fileiras, 3 de cada tema (uma volta por fileira) e 2 casas ★ nas curvas (9 e 18), no lugar de 32 casas com 8 ★; a Chegada passa para a direita. Simulação: 13 a 14 acertos do vencedor com 2 jogadores e 14 a 16 com 4 (§15) |
| 0.93 | 2026-10-30 | Teto de respostas que são um ano específico no jogo original: no máximo 9% de cada lote de texto e uma por lote de figuras, com corte no registro; o banco presente não muda (§6, §9) |
| 0.92 | 2026-10-28 | Memória entre partidas no jogo original: o sorteio evita as perguntas que saíram em outras partidas dos últimos 30 dias e, se todas saíram, usa a mais antiga (§15) |
| 0.91 | 2026-10-28 | Casa ★ do Linear: fanfarra antes do peido quando o acerto faz os da frente voltarem (§16, "Sons") |
| 0.90 | 2026-10-28 | Duração da partida: relógio na tela grande desde o primeiro sorteio, que para quando o primeiro peão chega ao fim; `inicio`, `fim` e `duracao` gravados na partida, com as regras do Firestore atualizadas (§15, §16) |
| 0.89 | 2026-10-28 | Jogo original (Master e Linear): uma pergunta nunca se repete na partida, e os subtemas de cada tema giram em rodízio (nenhum se repete antes de todos saírem). O Pokémon não muda (§15) |
| 0.88 | 2026-10-28 | Linear volta ao dado de 1 a 3 e ao dado da sorte (3 depois de dois erros seguidos) e mantém o efeito da casa ★ e o som de peido; simulação: 16 acertos do vencedor com 2 jogadores e 20 a 22 com 4 (§15) |
| 0.87 | 2026-10-28 | Som de peido (`volta_casa`) quando a casa ★ do Linear faz jogadores voltarem uma casa: trechos de uma gravação CC BY 3.0 da Yle, do Wikimedia Commons (§16, "Sons") |
| 0.86 | 2026-10-28 | Linear sem dado: cada acerto vale uma casa; quem errou as duas últimas da sua vez anda 2 no próximo acerto (no lugar do dado da sorte); casa ★: se quem está nela acerta, os jogadores à frente voltam uma casa. O Pokémon continua com o dado de 1 a 3. Simulação: a partida com 4 jogadores fica muito longa (§15) |
| 0.85 | 2026-10-28 | App: a aba Informações mostra a data e a hora da versão publicada, gravadas a cada deploy pelo gancho `predeploy` (§16) |
| 0.84 | 2026-10-28 | Revisão diária pelo autor: triagem de 100 perguntas por dia pelo Sonnet com os trechos das fontes, fila de até 10 suspeitas e 5 de controle em `revisao.html`, avaliações em `avaliacoes/rev-<id>` (partida `REVISAO`), relatório com a taxa de problemas do banco e o acerto da triagem; tarefa agendada do Windows (§16) |
| 0.83 | 2026-10-27 | Diretrizes novas valem só para o jogo original, e os modos temáticos têm as suas: a partida de Múltipla escolha fica só no Master e no Linear. Sorteio em níveis no jogo original (o Pokémon não muda): subtema e depois pergunta, com chance igual em cada nível, e o tema antes, em "Qualquer tema"; subtemas sem perguntas novas ficam de fora (§15) |
| 0.82 | 2026-10-27 | App: resumo das regras do jogo na aba Informações, num bloco recolhível (§16) |
| 0.81 | 2026-10-27 | Linear: dado da sorte, uma mecânica de recuperação. Quem errou as duas últimas perguntas da sua vez tira 3 no dado, que aparece dourado e brilhando; campo `sorte` na pergunta em jogo (§15, §16) |
| 0.80 | 2026-10-27 | Linear refeito: 32 casas (3 de cada tema, em ordem sorteada por partida pela `semente`, e 8 especiais fixas, uma a cada 4), Início e Chegada fora da trilha e o dado de 1 a 3 do Pokémon. O Pokémon, separado dele, mantém a trilha de 60 casas e passa a ser o primeiro dos **modos temáticos**, com um grupo próprio na tela inicial (§15, §16) |
| 0.79 | 2026-10-27 | Trilha da Vida sai do app e fica como protótipo em `prototipos/trilha_da_vida/` (código da versão integrada em `app/`; jogável no commit `ec2c7c6a`); partidas antigas dela não abrem mais, e as regras do Firestore deixam de aceitar `trilha` e `semente` (§15, §16) |
| 0.78 | 2026-10-27 | App: ao criar a partida, escolha entre **Completo** e **Múltipla escolha**; esta só sorteia perguntas de múltipla escolha, em qualquer modo (campo `perguntas` da partida, aceito pelas regras do Firestore) (§16) |
| 0.77 | 2026-10-27 | Âncoras: "prefira âncoras novas" vira "prefira âncoras centrais e conhecidas", com fatos novos, e a tentativa de incluir uma âncora nova a cada 50 perguntas, dispensável se não houver uma conhecida; limites no jogo original de 8 perguntas por âncora (era 5), 3 com figura (era 2) e 3 por lote (era 2); as coleções mantêm os seus (§4, §6, §9, §12, §17) |
| 0.76 | 2026-10-27 | Metade aberta e metade múltipla escolha no jogo original, em cada tema (10 000 de cada na meta de 20 000), para preparar um modo só de múltipla escolha: a fração de `multipla` de cada lote de texto e de figura sai do déficit do tema; `plano.json` com `meta.fracao_multipla` 0,5; tipo sugerido nos lotes de figura (§6, §12, §17) |
| 0.75 | 2026-10-23 | Proposta de programação até 20 000 perguntas no jogo original, com ~40% de figuras: metas por tema (2 500 cada, com fração de figura de 34% a 48%), metas dos catálogos atuais, 21 catálogos novos, custo, sessões e pontos de atenção; `plano.json` com as metas novas, `fracao_figura` 0,4 e orientação de texto para fatos novos sobre âncoras conhecidas (§17) |
| 0.74 | 2026-10-23 | Proporção de perguntas com figura: até cerca de 50% do banco, como orientação e não como critério rígido (era 25%), com fração livre por subtema, maior nos subtemas mais afeitos a figura; `fracao_figura` do `plano.json` em 0,5. Limite por âncora no banco inteiro sobe de 3 para 5 perguntas, somando texto, figura e áudio; continuam 2 com figura, 1 com áudio e 2 por lote (§4, §6, §14, §17) |
| 0.73 | 2026-10-19 | Mutirão dos subtemas com poucas perguntas: piso de ~90 perguntas de texto e 20 com figura por subtema, os 8 lotes travados de volta à fila, 13 lotes novos com orientação de priorizar o conhecido e 12 catálogos de figura dirigidos aos subtemas vazios; opção `--catalogos` do autopiloto (§17) |
| 0.72 | 2026-10-17 | Modo Pokémon: sem o piso de equilíbrio entre os subtemas (o equilíbrio é o das casas temáticas, na programação dos lotes); nova família de dados "Qual é esse ataque?", um cartão com os dados do golpe, na casa Cartão de atributos (`pipeline/pokemon_golpes.py`); o esquema aceita como origem as tabelas de dados do PokéAPI; mais 1164 perguntas no modo (`modo_pokemon.md`) |
| 0.71 | 2026-10-16 | Modo Pokémon: o dado vale só para quem recebeu a pergunta, e quem acerta depois que ela passa adiante anda uma casa; o marcador do dado mostra o nome de quem a recebeu (§15; `modo_pokemon.md`) |
| 0.70 | 2026-10-16 | Modo Pokémon: um dado de 1 a 3, rolado com cada pergunta, diz quantas casas anda quem acertar; aparece no aparelho que sorteou e no modo mesa, e fica no registro do sorteio (§15, §16; `modo_pokemon.md`) |
| 0.69 | 2026-10-16 | Modo Pokémon: tabuleiro com casas temáticas, que ditam o teor da pergunta, no lugar das casas sem tema, metade de figura e metade de texto, como a regra editorial do modo (pelo menos metade das perguntas com figura); tipo, região e evolução passam a ser silhuetas; o export grava a casa de cada pergunta da coleção (campo `casa` do app); detalhes em `modo_pokemon.md` (§15, §16) |
| 0.68 | 2026-10-16 | Coleções com regras de conteúdo próprias, que partem da Parte I e prevalecem sobre ela, enviadas ao LLM depois dela nos lotes exclusivos; saturação das exclusivas contada só na coleção, e as exclusivas fora da conta do jogo original (§4, §6, §17). Modo Pokémon: regras de conteúdo próprias (público, sem cota de ângulos, até 5 perguntas por âncora, um fato por coleção, nomes oficiais brasileiros e em inglês, voz, atemporalidade, fontes, distratores); detalhes em `modo_pokemon.md` |
| 0.67 | 2026-10-13 | Modo Pokémon: três subtemas em vez de cinco (Pokédex, que reúne Quem é esse pokémon? e Tipos e Evoluções; Jogos da Série Principal, que absorve Regiões e Treinadores; Anime, Filmes e Franquia), classificados por onde se passa o fato; o piso de 30% vale só para montar lotes; o gerador classifica cada pergunta de uma coleção pelo assunto, em vez de herdar o subtema do lote; detalhes em `modo_pokemon.md` |
| 0.66 | 2026-10-13 | Subtemas próprios de uma coleção (campo `subtema_colecao`, §6, §10). Modo Pokémon: cinco subtemas, entre eles um só dos jogos da série principal, com sobreposição um pouco mais tolerada e equilíbrio (o menor subtema tem pelo menos 30% do maior, conferido pelo pipeline); as 1515 perguntas classificadas; detalhes em `modo_pokemon.md` |
| 0.65 | 2026-10-13 | Modo Pokémon: perguntas feitas de dados também de tipo, região e evolução (`pipeline/pokemon_dados.py`, que substitui o `pokemon_status.py`) e 1000 perguntas novas em 4 lotes; detalhes em `modo_pokemon.md` |
| 0.64 | 2026-10-13 | Modo Pokémon: família "Tipo e atributos base" (cartão com tipo e atributos, múltipla escolha, feita por `pipeline/pokemon_status.py` sem LLM) e variedade menos rígida; detalhes em `modo_pokemon.md` |
| 0.63 | 2026-10-13 | As instruções do modo Pokémon (regras, tabuleiro, coleção, diretrizes de conteúdo, produção e pendências) saem do MANIFESTO para `modo_pokemon.md`; o MANIFESTO guarda só o que vale para qualquer coleção e aponta para o documento (§6, §10, §15, §16, §17) |
| 0.62 | 2026-10-13 | Tabuleiro próprio do modo Pokémon: a trilha do Linear como um caminho de terra na grama, casas numeradas, pokébola nas especiais (§15, §16) |
| 0.61 | 2026-10-13 | Coleções de perguntas (campos `colecao` e `exclusiva`) e o modo Pokémon: o Linear só com perguntas de pokémon; as novas perguntas de pokémon são exclusivas dele, e as antigas continuam também no jogo original; `pipeline/colecao.py` (§6, §15, §16, §17) |
| 0.60 | 2026-10-12 | Perguntas com áudio: regras (reconhecimento, só áudio livre, o LLM não ouve e uma pessoa confere o trecho, saturação), campo `audio`, `pipeline/audios.py` com catálogo, página para ouvir e registro; no app, o som toca só na tela grande, comandado por quem lê; filtro de áudio no sorteio; piloto de 39 perguntas, ainda não registrado; até segunda ordem, as perguntas com áudio ficam fora do jogo; no Sorteio e no Turno, quem pergunta e quem responde aparecem como na tela grande, no cartão da pergunta e na linha da vez (§6, §15, §16, §17) |
| 0.59 | 2026-10-12 | Alternativas da múltipla escolha na faixa da figura ampliada (§15) |
| 0.58 | 2026-10-12 | Figura ampliada no modo mesa com faixa: quem pergunta e quem responde, a pergunta e, mostrada para todos, a resposta (§15) |
| 0.57 | 2026-10-12 | Modo mesa: tocar na figura a amplia na tela toda, sem sair da tela cheia (§15) |
| 0.56 | 2026-10-12 | Avaliação das perguntas por quem lê (dificuldade em 5 níveis, ótima, problemas, comentário), também da pergunta anterior; coleção `avaliacoes` e `pipeline/avaliacoes.py`; a dificuldade percebida só é registrada por enquanto e não orienta a criação. No erro, a resposta continua à vista para quem lê. Tela grande com **↩ Rodada anterior**; campo `anterior` na partida (§4, §15, §16) |
| 0.55 | 2026-10-12 | Tela inicial mais limpa: só o Master à vista; Trilha da Vida e Linear no botão **Outros modos**, junto com Informações, QR code e Sons (§15) |
| 0.54 | 2026-10-12 | Página **Sons** no app, para ouvir os sons de cada ação (§16) |
| 0.53 | 2026-10-12 | Biblioteca de sons reorganizada: uma pasta por ação em `app/sons/`, com qualquer nome de arquivo, créditos por pasta, `acoes.json`, `_candidatos/` e `_desativados/`; `app/sons.py` converte, corta o silêncio, iguala o volume, gera `sons.json` e a página `ouvir.html`; instruções para incluir sons (§16) |
| 0.52 | 2026-10-12 | Pergunta cuja resposta é um ano ou uma data é sempre de múltipla escolha, com distratores de anos ou datas próximos; século, década e edições de Olimpíada ou Copa podem continuar abertas; as abertas do banco com ano ou data foram convertidas (§6) |
| 0.51 | 2026-10-12 | Modo mesa: a resposta aparece para todos automaticamente quando a rodada acaba; novo layout, com a fila de jogadores na ordem da rodada (quem pergunta, depois quem responde, 1º, 2º…) e o cartão **A seguir** em letra maior (§15, §16) |
| 0.50 | 2026-10-10 | Sons no modo mesa, **experimentais** (só com o botão Modo experimental ligado no aparelho): oito eventos, arquivos por evento com sorteio entre variações, créditos em `creditos.json`, lista gerada pelo `listar_sons.py`; sons iniciais do Kenney (CC0); campo `som` na partida (§16) |
| 0.49 | 2026-10-10 | Pergunta final de qualquer tema no centro do tabuleiro do Master: quem acerta vence, quem erra fica no centro (14 acertos ao todo); quem venceu continua lendo para os outros (§14, §15) |
| 0.48 | 2026-10-10 | Estágio 1 do Master com 5 casas (13 acertos até a chegada) e casas um pouco mais largas; peões maiores; cronômetro de 30 s ou 1 min, tocado por quem lê e mostrado só no modo mesa, sem efeito no jogo quando acaba (§14, §15, §16) |
| 0.47 | 2026-10-10 | Modo mesa sem pergunta em jogo mostra a próxima vez (quem pergunta, quem responde e o tema); depois da resposta para todos, uma linha "A seguir"; campo `fim` em `atual` (§15, §16) |
| 0.46 | 2026-10-10 | Modo mesa: quem pergunta ao lado de quem responde; botão **Mostrar resposta para todos**, que põe a resposta abaixo da pergunta na tela grande e impede que a pergunta passe adiante; campo `revelada` em `atual` (§15, §16) |
| 0.45 | 2026-10-09 | Vez no Master e no Linear: ordem do placar, lê o seguinte da fila, a pergunta aberta passa adiante a cada erro, a de múltipla escolha não. Modo mesa mostra a pergunta em jogo, sem a resposta, como numa projeção: exceção ao princípio 2. QR code com o link do site e da partida. Firestore: `atual` na partida, `tentativas` no sorteio (§14, §15, §16) |
| 0.44 | 2026-10-02 | Autopiloto usa no máximo 95% da sessão de 5 horas e espera a renovação (§17) |
| 0.43 | 2026-10-02 | Terceiro modo de jogo, **Linear** (protótipo): trilha única de 60 casas em faixa ondulada de 4 fileiras, 50 casas de tema em ciclo e 8 casas especiais com ações a definir; no app, como terceira opção de nova partida |
| 0.42 | 2026-10-02 | Perguntas com figura: a pista do enunciado ajuda a distinguir, mas não identifica sozinha; teste "cubra a imagem", com exemplos da recrítica (§6) |
| 0.41 | 2026-10-02 | Modo Trilha da Vida no app: escolha do modo na criação, mapa no estilo Slay the Spire, profissões, personalidades, cartas e turno guiado; regras do Firestore ampliadas (§15, §16) |
| 0.40 | 2026-10-01 | Modos de jogo: o tabuleiro atual passa a ser o Modo Master, que continua em desenvolvimento; o Modo Trilha da Vida, inspirado no *Jogo da Vida*, entra em concepção num documento próprio (§15) |
| 0.39 | 2026-10-01 | Montagem de uma única obra (cenas ou elenco, sem texto) é aceita; primeiro lote de cenas de filmes e séries (§6) |
| 0.38 | 2026-10-01 | Cinema e TV com figura: cenas de filmes e séries pelo TMDB (sem texto), personagens de filmes e séries no catálogo de personagens, atores com perguntas além do nome; um terço brasileiro; sem spoilers; crédito do TMDB no app (§6, §12, §17) |
| 0.37 | 2026-10-01 | Política de imagens: arte oficial aceita enquanto o jogo não tiver fins comerciais; catálogo de personagens de anime, mangá e quadrinhos, com imagens do Fandom, do AniList, do superhero-api e da Wikipédia, silhueta quando a imagem permite e a regra de variedade dos pokémon (§6, §12, §14, §17) |
| 0.36 | 2026-10-01 | Variedade dos pokémon nas silhuetas: todas as gerações, formas básicas e intermediárias e pokémon menos conhecidos, e não só os famosos (§6). Perguntas de Pokémon com figura em silhueta, no estilo "Quem é esse pokémon?" do desenho, com a arte colorida revelada na resposta: campo opcional `revelacao` da imagem; as 57 perguntas antigas foram removidas e o primeiro lote novo entrou (§6, §10, §13, §16) |
| 0.35 | 2026-10-01 | Revisão do pipeline: nome igual não liga mais uma proposta a uma âncora (vai ao juiz), 15 perguntas de homônimos religadas; perguntas com figura passam por crítica e checagem de repetidos; detector de cota estreito, com espera até o horário de liberação; metas de catálogo de até 40% do tema, pelo déficit relativo; limites por âncora completos na Parte I; aviso desatualizado sobre figuras corrigido (§4, §6, §11, §13, §14, §17). App: aba Informações (§16) |
| 0.34 | 2026-10-01 | Sessão 1 da programação: autopiloto, plano com metas e orientações por subtema, etapa de figuras com avaliação visual, saturação por âncora no banco inteiro e checagem de repetidos pela âncora (§11, §14, §17) |
