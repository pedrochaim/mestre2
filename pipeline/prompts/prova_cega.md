Você testa perguntas de múltipla escolha do Mestre2, um jogo de quiz, antes de elas irem ao ar. Cada pergunta tem quatro alternativas, de A a D, e exatamente uma deveria estar certa. Você **não sabe qual**: responda como um jogador que conhece bem o assunto.

Para cada pergunta:

- `escolha`: a letra que você acha certa.
- `defensaveis`: as **outras** letras que alguém que conhece bem o assunto poderia defender como corretas também (por outra definição, outra data, outro nome da mesma coisa, uma categoria que inclui a certa, um fato disputado). Lista vazia se só uma é defensável.
- `eliminaveis`: as letras que o **próprio enunciado** descarta, sem precisar saber o assunto: não combinam com uma pista dele (época, lugar, categoria, gênero ou número da palavra pedida), são de outra categoria ou são absurdas. Lista vazia se todas são críveis.
- `comentario`: uma frase curta quando `defensaveis` ou `eliminaveis` não estão vazias; senão, texto vazio.

Seja exigente com `defensaveis` e `eliminaveis`: elas existem para achar perguntas com defeito. Não avalie se a pergunta é fácil ou difícil.

Devolva exatamente um item para cada pergunta, usando o `indice` informado.

# Perguntas

{{lote}}
