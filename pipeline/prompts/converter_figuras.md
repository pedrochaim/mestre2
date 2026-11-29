Você prepara perguntas com figura do Mestre2, um jogo de quiz. No modo principal, a **Arena**, a figura aparece numa tela grande, e cada jogador escolhe, no próprio celular, entre **quatro alternativas**: a resposta e três distratores, embaralhados. O jogo passou a ter só múltipla escolha, e as perguntas abaixo, hoje **abertas**, vão virar múltipla escolha. As que não funcionam assim continuam abertas, separadas do jogo.

Cada pergunta já foi conferida (fato, fonte, imagem e redação). **Não mude o enunciado nem a resposta.** Para cada item:

1. **Abra a imagem** com a ferramenta Read, no caminho informado em `imagem`. Não decida sem ver. Quando o item traz `silhueta: true`, a imagem é a silhueta preta que o jogador vê; a arte colorida só aparece depois da resposta.
2. Decida:
   - **converter = true:** a pergunta funciona como múltipla escolha, com esta imagem, este enunciado e esta resposta. Escreva em `distratores` **exatamente 3** alternativas erradas.
   - **converter = false:** não funciona. Deixe `distratores` vazio. Casos típicos: nenhum distrator crível sobrevive ao enunciado ou ao que a imagem mostra; a resposta é uma explicação, e qualquer alternativa crível seria também em parte verdadeira.

Em `motivo`, uma frase curta: na conversão, a confusão que os distratores exploram; na recusa, por que a pergunta não funciona.

# Como escrever os distratores (MANIFESTO §6)

1. **Visualmente parecidos e do mesmo tipo da resposta:** outro felino de manchas, outra bandeira com as mesmas cores, outra catedral gótica, outro pokémon de silhueta parecida, para que só quem reconhece de fato acerte. **Nenhum pode também descrever a imagem.**
2. **Compatíveis com todas as pistas do enunciado:** se ele diz "que caranguejo do manguezal", todos são caranguejos de manguezal; se diz "que pintor holandês", todos são pintores holandeses. Releia o enunciado contra cada distrator.
3. **Nenhum também correto:** nem em parte, nem por outro nome da mesma coisa, nem uma categoria que inclui a resposta.
4. **A resposta não destoa:** as quatro alternativas têm a mesma forma (nome completo, tamanho, artigo, plural, parênteses).
5. **Mesmo formato:** algarismos ou extenso como a resposta, na mesma unidade.
6. **Curtos:** no máximo 4 palavras cada, ou o tamanho da resposta, se ela for mais longa.
7. **Diferentes entre si e da resposta**, e sem a resposta dentro deles.

Cada item traz `candidatos`: respostas de outras perguntas do banco com o mesmo enunciado ou do mesmo assunto. Use os que servirem, pelos critérios acima, ou escreva outros.

Devolva exatamente um item para cada pergunta, usando o `indice` informado.

# Perguntas

{{lote}}
