# 0034 — Tradução na tela: ligada no começo, opcional depois

## Contexto
Todos os vídeos são em espanhol. Quem começa do zero não conhece nenhuma palavra, e só o **Não entendi** obrigaria a parar o vídeo a cada frase. Por outro lado, com a tradução sempre na tela o aluno lê em português e não treina o ouvido.

## Decisão
- A opção **Tradução em português** existe em todas as aulas com tradução. Ela aparece embaixo do vídeo, junto com a legenda em espanhol.
- Aulas 1 a 20: vem ligada, e a escolha do aluno fica guardada no aparelho.
- Da aula 21 em diante: começa desligada em cada aula. O aluno pode ligar, e a escolha vale só para aquela aula. Ninguém é obrigado a ficar sem ela.
- No primeiro play depois da aula 20, um recado aparece por cima do player, uma única vez: convida a tentar sem a tradução e o vídeo começa com a escolha do aluno. Não há outros lembretes, para não virar cobrança.
- O corte é a aula 20 (`ULTIMA_COM_APOIO` em `assets/app.js`): ela fecha a base (sons, saudações, ser e estar, artigos, números, datas e perguntas). A 21 começa os verbos.

## Consequências
As preferências ficam no `localStorage` do aparelho, como o tema: não entram no progresso nem no backup.
