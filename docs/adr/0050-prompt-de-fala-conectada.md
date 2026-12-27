# 0050 — Prompt de fala conectada, uma lição por vez

**Status** — Aceito. Implementado em 27/12/2026, a partir do ADR 0048 do Palácio do Inglês. Continua o [ADR 0049](0049-fala-conectada.md).

## Contexto

A conversa com IA mistura as 2 lições mais recentes. O André pediu um prompt para treinar cada lição da Fala conectada no ChatGPT ou no Claude.

## Decisão

- **Dois lugares, o mesmo prompt:** dentro da lição e no topo de Prompts, com a lista de lições e a opção de misturar até 6 já feitas.
- O prompt leva a regra, a tabela "escreve → soa" e as frases, e conduz: reconhecer, dizer, conversar e resumir. Dá para treinar uma lição ainda não feita.
- **Dois modos: por voz (padrão) ou digitando.** A IA não recebe um aviso confiável de que a pessoa entrou no áudio. No modo voz, a primeira resposta é só
  "Pronto", e a palavra "vamos" marca o começo; as falas são curtas, sem símbolos, e a coluna "soa" não é lida em voz alta. No modo texto, "estou por voz" muda o jeito
  no meio. A escolha fica no navegador.
- **Sem JSON.** O contrato da avaliação só conhece as 148 aulas. O resumo fica na conversa e não é importado.
- A IA não avalia pronúncia por texto e, por voz, precisa dizer se só recebe a transcrição.
- Com a conversa com IA marcada no plano, "Terminei o treino" conta como a conversa do dia ([ADR 0048](0048-conversa-com-ia-no-plano.md)), uma vez por dia.
