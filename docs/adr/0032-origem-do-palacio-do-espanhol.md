# 0032 — Origem do Palácio do Espanhol a partir do Palácio do Inglês

**Status** — Aceito em 20/12/2026. Registra o estado do projeto na criação do repositório `andrentfs/palacio-espanhol`. As ADRs 0001 a 0028 foram herdadas do Palácio do Inglês; elas descrevem a arquitetura e continuam valendo, mas ainda citam o inglês em vários trechos.

## Contexto

O Palácio do Inglês (`andrentfs/palacio-ingles`) é uma SPA estática, sem build, com 264 aulas, FSRS, ditado, frases do aluno e IA apenas como prompt copiado (ADR 0001 e 0008). Para um aluno que parte do zero em espanhol, a mesma ideia foi reaproveitada: um app novo, separado, com o espanhol da Espanha (inclui vosotros, distinción, vocabulário peninsular).

A base do curso é a planilha `planilha/plano_estudos_espanhol_123_aulas.csv`: 123 aulas, 25 dias de 5 aulas, 8 ambientes. Só as 5 aulas do dia 1 têm resumo de transcrição.

## Decisão

Copiar o código do Palácio do Inglês (`main` no commit `aad032e`, PRs 1 a 7) e adaptar. O que foi feito até aqui:

**Código herdado** — `assets/` (app.js, style.css, core/*, vendor/), `index.html`, `scripts/`, `tests/`, `docs/adr/`, `.github/`, `Dockerfile`, `docker-compose.yml`, `LICENSE`, `README.md`, `pytest.ini`. Não foram copiados `data/legendas`, `legendas`, `conteudo` do inglês, `TRADUCAO.md`, `docs/f*` e a imagem `palacio-do-ingles.jpg`.

**Isolamento de armazenamento** — o GitHub Pages usa uma só origem (`andrentfs.github.io`) para todos os repositórios. As chaves de localStorage, IndexedDB e BroadcastChannel foram renomeadas para não colidir com o app de inglês: `palacio-ingles*` virou `palacio-espanhol*` e `palacio-(backup|corrompido|nao-gravado|tema|pt|cc)` virou `palacio-es-…` (inclui a regex em `app.js`: `/^palacio-es-(corrompido|nao-gravado)-/`).

**Língua** — textos "Palácio do Inglês" e "inglês" trocados por espanhol; voz e reconhecimento de fala em `es`/`es-ES`; `lang="es"`; `vozIngles` virou `vozEspanhol`; preferência de legenda `cc_lang_pref: 'es'`; "264 aulas" virou "123 aulas". As chaves internas `en` e `pt` foram mantidas (significam língua-alvo e português): `pronuncia[{en,pt}]`, ditado `e.en`, e o id de opção `'en'` em `sessao.js`.

**Normalização de texto** — `norm` mantém acentos, ü e ñ (`/[^a-z0-9à-ÿ' ]+/g`); `CONTR = []` (sem contrações); `textoFalado` apenas normaliza (a lógica inglesa de horas foi removida).

**Estrutura do curso** — em `app.js`, `lesson.semana` é o número do ambiente (1 a 8), e a coluna "Semana" do CSV é ignorada. Os 8 ambientes: 1 Sua Casa, 2 Comércio da Rua, 3 Escritório Tech em Madrid, 4 Restaurante, Café e Tapas, 5 Aeroporto, Hotel e Viagens, 6 Clínica, Academia e Bem-Estar, 7 Centro da Cidade e Banco, 8 Auditório, Imprensa e Entrevistas.

**Gerador** — `scripts/build_curso.py` foi adaptado: lê o CSV (123 linhas), atribui ambiente pela coluna "Ambiente do Palácio", `canal` pela coluna "Canal", `duracao` e `nivel` ao vídeo, `foco` pela coluna "Guia de Estudo & Foco Prático", `fonte` = "transcricao" ou "tema". Gera `data/curso.json`, `assets/core/duracoes.js` e `conteudo/ids-questoes.tsv`. Comando: `python3 scripts/build_curso.py planilha/plano_estudos_espanhol_123_aulas.csv`.

**Formato de `conteudo/semana-XX.txt`** (por aula `# n`): `C:` cena; `A:` âncoras (`;`); `R:` regra (`chave = valor ; …`; item sem " = " vira ["Nota", item]); `P:` pronúncia (`palavra = pron ; …`); `X:` 4 exemplos separados por `|` (2º é "montar a frase", 3 a 11 palavras; 4º é ditado); `Y:` 4 traduções em português dos exemplos; `L:` lacuna `frase com ___ [dica] = resposta / alt | explicação | tradução`; `M:` múltipla escolha `pergunta {op/op certa*/op} | explicação` (sem "/" dentro da opção, exatamente um `*`); `E:` `errada => correta / alt | explicação | tradução` (a frase errada deve ser diferente da correta); `T:` `pt => es / alt | explicação`; `F:` tarefa; `Q:` paradas no vídeo (omitidas). L, M, E e T podem repetir. O caractere "|" não pode aparecer dentro do texto.

**Conteúdo** — as 123 aulas foram escritas em espanhol da Espanha, com explicações em português, em `conteudo/semana-01.txt` a `semana-08.txt`. O build termina com `ok: 123 aulas com conteúdo; faltando: 0`. O app foi aberto no navegador na aula 1 (título "Alfabeto em Espanhol e Pronúncia Geral", "Dia 1 de 3 · Sua Casa", "Total: 0/123") sem erros de JavaScript.

## O que falta

1. **Testes.** `tests/unit`: 197 de 209 passam; os 12 que falham esperam dados do inglês (progresso v1, catálogo de durações, exemplos de documento, matriz de combinações). `tests/navegador` e `tests/fixtures` ainda apontam para IDs e aulas do inglês e não foram rodados no repositório novo. O diretório `tests/conteudo` não existe.
2. **Motor de correção.** `assets/core/correcao.js` (ADR 0028) é específico do inglês, nas aulas 1 a 6. Precisa de reescrita para espanhol (ser/estar/haber, concordância, ordem). Os textos de prompts em `prompts.js`, `avaliacoes.js`, `classificar.js`, `plano.js` e `sessao.js` também têm trechos que mencionam o inglês.
3. **Paradas no vídeo (`Q:`).** Feitas em 147 das 148 aulas, com os tempos tirados da legenda. Falta a aula 132, que ainda não tem legenda. Os tempos não foram conferidos com o vídeo tocando.
4. **Revisão do conteúdo.** As aulas foram escritas de uma vez e não passaram por revisão pedagógica ou linguística. Há frases que podem soar estranhas ou imprecisas, especialmente nas correções (`E:`) e traduções. Revisar por nativo ou por segunda leitura.
5. **Documentação e metadados.** O `README.md` ainda descreve o app em inglês; falta `assets/palacio-do-espanhol.jpg` (a `og:image` de `index.html` aponta para ele); os ADRs 0001 a 0028 citam o inglês em exemplos; o workflow `.github/workflows/testes.yml` herdou textos do inglês.
6. **GitHub Pages.** Ativar Pages no repositório novo e conferir que o app abre na URL pública.
7. **Branch de teste.** O branch `teste-acesso` (um commit vazio, do teste de acesso) foi criado no repositório e precisa ser apagado pelo dono: o ambiente de trabalho não consegue apagar branches.

## Consequências

O repositório nasce funcional, com curso completo e arquitetura conhecida, e mantém o isolamento de dados em relação ao app de inglês. Em troca, nasce com dívidas explícitas (itens acima) e com ADRs herdadas que citam o inglês. As melhorias futuras dos dois apps (inglês e espanhol) precisam ser portadas manualmente de um para o outro, porque os repositórios são independentes.
