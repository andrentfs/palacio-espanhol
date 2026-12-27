# 0049 — Fala conectada no meio do curso

**Status** — Aceito. Implementado em 27/12/2026, a partir do ADR 0046 do Palácio do Inglês.

## Contexto

O curso ensina a pronúncia das letras, mas nenhuma aula mostra como as palavras se juntam na fala. É isso que separa quem lê bem de quem entende um nativo.
As 37 lições do inglês não servem: o espanhol junta as palavras por outros motivos (sinalefa, encadeamento, consoantes suaves).

## Decisão

- **12 lições próprias**, em `conteudo/fala-conectada.txt`, compiladas para `curso.conectada`. A numeração e o progresso das 148 aulas não mudam.
- **Cada lição entra depois de uma aula**, sempre no fim de um dia, da aula 5 à 105. No máximo uma por dia. Quem já passou do ponto recebe as de trás uma a uma.
- **A lição:** a regra ("escreve" e "soa") e 6 frases para ouvir, escrever e dizer. A frase errada volta uma vez no fim. Acento não é exigido, e "cansao" vale como "cansado".
- **Sem vídeo novo.** Nas lições 1 a 9 e na 12, 3 ou 4 das 6 frases são ditas por professores do próprio curso: "Ouvir" toca o trecho, que sai de `data/ditados.json` pelo
  texto. As outras são lidas pela voz do navegador. O player só aparece enquanto toca ([ADR 0041](0041-player-dentro-das-regras.md)).
- **Lições 10 e 11** ("pa", "cansao" e o S soprado) são só para reconhecer. Não há trechos delas nas aulas. A voz do navegador lê "cansao", mas não faz o S soprado, e a tela avisa.
- **Aparece em:** página do dia, Falar, Mais, Estudar agora (a partir de 20 minutos), Meu plano, frases de memória e no pedido da conversa com IA.

## Consequências

- Coleção nova e opcional `conectada` (`feitas`).
- Os trechos copiam os tempos do ditado: depois de rodar `build_ditados.py`, rode `build_curso.py` de novo. Um teste confere.
- **Limites.** A coluna "soa" é uma aproximação pela regra, não uma transcrição do que o professor disse: ninguém conferiu os trechos de ouvido, e professor de vídeo-aula
  costuma falar mais devagar e separar mais. O conteúdo não foi revisto por um nativo.
