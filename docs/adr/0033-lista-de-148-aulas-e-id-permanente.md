# 0033 — Lista de 148 aulas e id permanente da aula

## Contexto
A lista de 123 aulas tinha vídeos que explicavam o espanhol em português. O curso passou para uma lista de 148 vídeos, todos em espanhol, para treinar o ouvido. 109 aulas continuam, quase todas em outra posição, 14 saíram e 39 são novas. O progresso do aluno (conclusão, revisão, erros, frases) é gravado pelo id da aula, que até aqui era também o número exibido.

## Decisão
- `id` é permanente e ligado ao vídeo em `conteudo/ids-aulas.tsv`. Aula nova recebe um id nunca usado; id de aula removida não é reutilizado.
- `num` é a posição na planilha. É o que aparece na tela, no link `#aula-<num>` e define a ordem (anterior, próxima, revisões).
- Nos prompts para IA, o texto usa o número e avisa qual `aula` (id) deve voltar no JSON quando os dois diferem.
- Os assuntos das aulas removidas viraram regra e exercícios extras da aula mais próxima.
- A legenda em espanhol não desliga. A tradução é ajuda pontual: **Não entendi** pausa o vídeo e traduz só aquela frase. (Revisto no ADR 0034: a tradução também pode ficar na tela.)

## Consequências
Progresso e backups antigos continuam válidos sem migração. Um link antigo `#aula-N` abre a aula que hoje está na posição N.
