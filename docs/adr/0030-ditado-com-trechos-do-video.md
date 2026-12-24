# 0030 — Ditado com trechos curtos dos vídeos das aulas

**Status** — Implementado localmente em 14/12/2026 (rota `#ditado`, `assets/core/ditados.js`, `scripts/build_ditados.py`, `data/ditados.json`).

## Contexto

O ditado atual ("Ouça e escreva") usa a voz sintética do navegador e só aparece quando há voz
em espanhol instalada. Cada aula já tem legendas com horário de início e fim por frase
(`data/legendas/<vídeo>.json`, com espanhol e português), e o app já controla o player do YouTube
(`seekTo`, pausa nas paradas, velocidade).

## Decisão

Criar o ditado **com o áudio do professor**:

1. Um script de build escolhe, por aula, até 6 trechos curtos, com preferência para os que têm termos da regra ou dos exemplos. O resultado fica em `data/ditados.json`, carregado só quando o aluno abre o ditado. A escolha é determinística, com `id` estável,
   versão e hash ([ADR 0004](0004-ids-permanentes-das-questoes.md)).
2. As legendas em espanhol dos vídeos são, em boa parte, automáticas. O script remonta as frases
   palavra por palavra e só deixa passar frase inteira, com ritmo de fala normal e sem os textos
   repetidos do canal. Um erro da máquina ainda pode passar: o aluno pode contestar a correção.
3. O player toca de `começa` a `termina` e pausa. O aluno ouve até 3 vezes, em 1,0x ou 0,75x.
4. O aluno digita. A conferência palavra a palavra reaproveita a comparação do ditado atual.
   Depois, mostra a frase em espanhol e a tradução.
5. A tentativa é gravada como evidência `tentativa` com `ctx: 'ditado-video'` e `origem: 'video'`.
   O ditado é um **modo à parte**: não entra na nota FSRS, não gera revlog e não mexe no mapa de habilidades.

Sem conexão (ou se o vídeo não carregar), o ditado usa a voz sintética existente, com `origem: 'voz'`; sem as duas coisas, avisa que não está disponível. As aulas sem trecho aproveitável
(hoje 19 de 148) ficam de fora.

## Alternativas

Gravar ou extrair o áudio dos vídeos: foge do conteúdo incorporado e cria um problema de
direitos. Reconhecimento de fala para conferir: desnecessário, o aluno digita.

## Consequências e validação

Depende do YouTube estar acessível no momento do ditado, ao contrário da voz sintética. O
conteúdo já está no repositório (texto das legendas) e nada novo vai a terceiros. Testes: o
trecho respeita início e fim, o script é determinístico, só passa frase inteira, o fallback funciona sem rede.

## Revisão de 24/12/2026: a fala saía cortada

O tempo de cada frase era estimado pelo tamanho das palavras dentro da linha, e o áudio podia começar ou parar no meio da fala.
Agora o trecho toca da primeira à última linha da legenda em que a frase aparece, inteiras. São 475 trechos em 120 aulas;
83 deles têm um pouco de outra frase junto (até 3,5 s de cada lado), e a tela diz qual parte escrever.
