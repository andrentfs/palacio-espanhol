# 0048 — A conversa com IA dentro do plano

**Status** — Aceito. Implementado em 27/12/2026, a partir do ADR 0045 do Palácio do Inglês. Junta os prompts ([ADR 0011](0011-gerador-adaptativo-de-prompts.md)), as avaliações ([ADR 0012](0012-avaliacoes-externas-de-ia.md))
e o plano no Estudar agora ([ADR 0047](0047-plano-no-estudar-agora.md)).

## Contexto

O Meu plano já reservava tempo para conversar com uma IA externa, mas o Estudar agora não levava até lá e a conversa não somava no dia.

## Decisão

- **Um interruptor só:** a opção de conversa com IA do Meu plano. Desmarcada, ou sem plano, a conversa não aparece na sessão e não conta.
- **Tempo estimado, não medido.** O site não vê a conversa, e a IA não tem relógio confiável. A estimativa é de 5 minutos, 10 depois de 10
  conversas e 15 depois de 30, com 5 a mais para quem escolheu Conversação. Se as três últimas avaliações tiverem mais erros do que acertos,
  desce um degrau. O mesmo número define o tamanho do pedido à IA. São valores de partida, sem estudo por trás.
- A conversa é a última etapa da sessão, a partir de 20 minutos. Nas sessões curtas, toma o lugar das outras falas.
- A tela `#conversar-ia` tem o pedido pronto, para abrir ou copiar, e o botão Terminei. O pedido manda a IA
  começar perguntando e conduzir em tempo real até o fim, por texto ou voz. A tela leva a avaliação colada para o importador de sempre.
- Conta quando a pessoa toca em Terminei **ou** importa a avaliação da conversa, uma vez por dia.

## Consequências

Coleção nova e opcional `conversaIa` (`n` e `ultima`). O contrato da avaliação não mudou: a IA não informa a duração. Uma segunda conversa
no mesmo dia não soma, e "Terminei" vale pela palavra da pessoa.

## O que muda no espanhol

- O pedido manda a IA mostrar a palavra certa quando a pessoa misturar português (portunhol).
- O pedido tem limite de 7.000 caracteres ([ADR 0011](0011-gerador-adaptativo-de-prompts.md)), e as regras daqui são mais longas. Para a fala conectada caber, saem
  antes os exemplos do curso e a regra da aula é resumida. Nas conversas de 20 minutos, a fala conectada ainda pode ficar de fora, e o pedido avisa.
