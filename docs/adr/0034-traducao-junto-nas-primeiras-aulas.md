# 0034 — Tradução na tela nas 20 primeiras aulas

## Contexto
Todos os vídeos são em espanhol. Quem começa do zero não conhece nenhuma palavra, e só o **Não entendi** obrigaria a parar o vídeo a cada frase. Por outro lado, com a tradução sempre na tela o aluno lê em português e não treina o ouvido.

## Decisão
- Nas aulas 1 a 20 a opção **Tradução em português** mostra a tradução embaixo do vídeo, junto com a legenda em espanhol. Vem ligada; a escolha do aluno fica guardada no aparelho.
- O corte é a aula 20 (`ULTIMA_COM_TRADUCAO` em `assets/app.js`): ela fecha a base (sons, saudações, ser e estar, artigos, números, datas e perguntas). A 21 começa os verbos.
- Da aula 21 em diante a opção não aparece. Na primeira delas que o aluno abrir, um aviso explica que é de propósito, até ele confirmar.
- O **Não entendi** existe em todas as aulas com tradução.

## Consequências
As preferências ficam no `localStorage` do aparelho, como o tema: não entram no progresso nem no backup.
