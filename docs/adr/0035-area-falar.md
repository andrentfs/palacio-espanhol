# 0035 — Área Falar

## Contexto
O curso ensinava a entender: vídeo, exercícios e uma frase escrita. A fala era só repetir quatro exemplos. Para falar, o aluno precisa produzir: responder sem roteiro, buscar a frase na memória e falar sem parar. O site não tem servidor nem chave de IA ([ADR 0001](0001-restricoes-arquiteturais.md)).

## Decisão
Uma área **Falar** (`#falar`), com uma missão por dia de uns 15 minutos:

- **Conversas** (`#falar-conversa-N`): 30 situações, uma por dia do curso, com 6 falas do aluno cada. A resposta é aceita quando cumpre o objetivo, por palavras-chave com alternativas, e não por ser igual ao modelo. Estrelas: 1 por concluir, 2 sem ver respostas, 3 sem ver respostas e só de ouvido.
- **Frases de memória** (`#falar-frases`): lê em português, diz em espanhol. Vêm dos exemplos das aulas praticadas e das conversas feitas. Intervalos de 1, 3, 7, 16, 35 e 80 dias. É um baralho separado do FSRS: medir fala e medir regra são coisas diferentes.
- **Sombra** (`#sombra-N`): tem tela própria ([ADR 0042](0042-sombra.md)).
- **Sons** (`#falar-som-id`): 14 sons difíceis para brasileiros, com escuta de pares e depois fala.
- **Um minuto falando** (`#falar-minuto-N`): 60 segundos sem parar, depois 45 e 30 com as mesmas ideias. Mede palavras, palavras por minuto e palavras diferentes.
- **Portunhol** (`assets/core/portunhol.js`): regras para os erros mais comuns de quem fala português. Só aponta o que está sempre errado; não achar erro **não** quer dizer que a frase está certa, e o texto da tela diz isso.

A escuta usa o reconhecimento de fala do navegador (Chrome). Como ele erra, o aluno sempre pode dizer "o microfone errou" ou escrever. O conteúdo fica em `conteudo/conversas-*.txt`, `sons.txt` e `temas.txt`, e `node scripts/build_fala.js` gera `data/fala.json` com a mesma regra que o site usa para aceitar respostas.

## Alternativas
Conversa livre com IA dentro do site: exigiria servidor e chave paga. Fica como opção, por prompt copiado. Nota de pronúncia: o navegador só devolve texto, então o site diz se foi entendido e não dá nota de sotaque.

## Consequências
`ST.fala` é opcional no estado: guarda contagens, datas e intervalos, entra no backup e é validado como o resto. O áudio não é guardado: a gravação do minuto existe só na memória da aba. No Chrome, o reconhecimento passa pelo serviço do Google, e a tela avisa.

## Revisão de 24/12/2026

Vieram do Palácio do Inglês: 10 conversas de **espanhol para TI** (`conteudo/conversas-ti.txt`, trilha "ti"), que alternam com as do dia a dia para quem marcar a opção; a tarefa da aula dita em voz alta (`#falar-minuto-aula-N`); e a regra de que repetir a pergunta não vale como resposta.
