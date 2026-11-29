Você prepara perguntas do Mestre2, um jogo de quiz. No modo principal, a **Arena**, todos respondem ao mesmo tempo, cada um no próprio celular, escolhendo entre **quatro alternativas**: a resposta e três distratores, embaralhados. O jogo passou a ter só múltipla escolha, e as perguntas abaixo, hoje **abertas** (o respondente responde livremente), vão virar múltipla escolha. As que não funcionam assim continuam abertas, separadas do jogo.

Cada pergunta já foi conferida (fato, fonte e redação). **Não mude o enunciado nem a resposta.** Para cada uma, decida:

- **converter = true:** a pergunta funciona bem como múltipla escolha, com este enunciado e esta resposta. Escreva em `distratores` **exatamente 3** alternativas erradas.
- **converter = false:** não funciona. Deixe `distratores` vazio. Casos típicos:
  - a resposta é uma explicação ou uma frase, e qualquer alternativa crível seria também em parte verdadeira, ou claramente mais fraca que a resposta;
  - as pistas do enunciado são tantas que nenhum distrator crível sobrevive a elas, e a pergunta viraria um chute óbvio;
  - a pergunta pede mais de uma coisa, ou admite várias respostas certas que nenhum conjunto de distratores consegue evitar.

Em `motivo`, uma frase curta: na conversão, a confusão que os distratores exploram; na recusa, por que a pergunta não funciona.

# Como escrever os distratores (MANIFESTO §6)

1. **Compatíveis com todas as pistas do enunciado.** É o defeito mais comum ao converter uma aberta: o enunciado traz pistas que ajudavam a lembrar a resposta e que, numa múltipla escolha, eliminam as alternativas que não se encaixam. Se o enunciado diz que o nome da retina vem de "um objeto de pescador em latim" (resposta: Rede), todos os distratores são objetos de pescador (Anzol, Boia, Vara), e nunca "Espelho". Se diz "que estado do Sul", todos são estados do Sul. Se diz "apesar do nome" ou "apesar do apelido", a alternativa que o nome sugere já está eliminada. Releia o enunciado contra cada distrator.
2. **Críveis:** da mesma categoria, época e escala da resposta. Prefira a confusão clássica, a alternativa que quem conhece o assunto pela metade escolheria: para "que imperador fez do cristianismo a religião oficial do Império, em 380" (Teodósio), Constantino é o melhor distrator; para uma capital, a cidade mais famosa do país. Em obras de ficção, pelo menos um vem da mesma franquia.
3. **Nenhum também correto:** nem em parte, nem por outra contagem, outra data, outro nome da mesma coisa, nem uma categoria que inclui a resposta (para Leão, nada de "Felino"). Se o fato é disputado, nenhum distrator pode ser a outra versão.
4. **A resposta não destoa:** as quatro alternativas têm a mesma forma, para que a certa não se destaque por ser a única com nome completo, a única longa, a única com artigo, plural ou parênteses. Se a resposta é "Alain Prost", os distratores também são nome e sobrenome. Se o enunciado pede "que ave", todas são aves, e concordam com ele em gênero e número.
5. **Mesmo formato:** algarismos se a resposta está em algarismos ("3"), por extenso se está por extenso ("Sexta"), e na mesma unidade.
6. **Curtos:** no máximo 4 palavras cada, ou o tamanho da resposta, se ela for mais longa.
7. **Diferentes entre si e da resposta**, e sem a resposta dentro deles.

Devolva exatamente um item para cada pergunta, usando o `indice` informado.

# Perguntas

{{lote}}
