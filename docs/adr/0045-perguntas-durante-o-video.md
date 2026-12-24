# 0045 — Perguntas durante o vídeo

**Status** — As perguntas já existiam aqui (440, em 147 aulas). Em 24/12/2026 vieram do Palácio do Inglês o jeito de pausar e a ferramenta.

## Decisão

- A pausa cai antes do começo **certo** da fala que responde. A legenda da resposta só aparece depois da pausa.
- As pausas podem ser desligadas na própria aula, e dar play continua o vídeo sem precisar responder ([ADR 0041](0041-player-dentro-das-regras.md)).
- `scripts/perguntas_video.py` mostra os trechos de cada legenda e grava a linha `Q:` com os tempos. Pausa marcada com `~` não recorta a legenda.
- No arquivo, a resposta certa vem primeiro; o app muda a ordem das opções ao carregar.

## Consequências

A aula 132 não tem legenda e fica sem perguntas. O conteúdo foi escrito com IA a partir das legendas e não foi revisado por um professor de espanhol.
