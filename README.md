# Palácio do Espanhol

Site estático e interativo para aprender espanhol da Espanha com vídeos do YouTube e o **Método de Loci** (Palácio da Memória).
O percurso organiza 148 aulas em 30 dias, com até cinco aulas por dia, distribuídas em 8 ambientes. Com **Meu plano**, você define o ritmo. Cada aula fica ancorada em um ponto fixo do cômodo.

| Ponto | Móvel | O que ancora |
|---|---|---|
| 1 | Porta de entrada | regra base / tema principal |
| 2 | Sofá ou cadeira | personagens, pronomes, sujeitos |
| 3 | Mesa ou balcão | itens concretos, distinções, listas |
| 4 | Estante, parede ou TV | preposições espaciais, descrições |
| 5 | Janela, saída ou relógio | marcadores de tempo, fechamento do dia |

Cada aula tem 4 etapas: **Assistir** (vídeo + cena do palácio) → **Praticar** (até 10 exercícios) → **Sua frase** (veredito: correta, pouco natural ou incorreta) → **Falar** (ouvir, repetir no microfone e comparar).

Depois de concluída, a aula entra na **revisão espaçada** a partir do dia seguinte. Na tela Revisão, a seção **Revisar hoje** mostra as aulas que venceram: para cada uma, até 3 perguntas sem ver a regra antes, e a nota vai para o algoritmo [FSRS](https://github.com/open-spaced-repetition/ts-fsrs), que marca a próxima data. Tudo roda no navegador, sem IA e sem servidor.

Na seção **Prompts** (`#prompts`) o app gera, a partir do que você já estudou, um prompt em seis modalidades. A geração é local. Depois de conferir o texto, escolha **Enviar para ChatGPT**, **Enviar para Claude**, **Copiar prompt** ou **Baixar como .txt**. O envio abre uma nova aba e pode incluir dados do estudo na URL. Se o serviço não preencher o campo, copie e cole o prompt. Ver o [ADR 0011](docs/adr/0011-gerador-adaptativo-de-prompts.md).

## Imersão e prática na Espanha

A página inicial e o menu **Mais** dão acesso às três experiências. A escolha de idioma, os caminhos concluídos e as revisões entram na cópia do progresso.

- Em **Modo Imersão** (`#imersao`), escolha português, menus em espanhol ou menus, títulos principais e instruções da viagem em espanhol. As explicações das aulas continuam em português.
- Em **Histórias interativas** (`#historias`), ouça ou leia cinco capítulos, de Madrid a Bilbao. Cada decisão muda a cena e a pergunta. Refaça um capítulo para explorar a outra opção.
- Em **Vivir en España** (`#vivir`), pratique dez missões por cidade, de A1 a C1. Ouça ou leia a fala e responda por escrito ou pelo microfone, quando disponível. O app verifica expressões-chave e mostra um modelo. Complete as dez missões de uma cidade para carimbar o passaporte no mapa. Cada missão adiciona uma expressão à revisão espaçada. Quando chegar a data, abra **Revisão** ou **Vivir en España**.

## O palácio mostra a sua memória

O cômodo começa desenhado a lápis. Cada aula concluída **pinta o seu móvel** e deixa nele os símbolos da cena. A cor desbota quando a revisão vence e volta quando você revisa. Na tela Revisão, o **mapa da memória** mostra as 148 aulas na mesma escala ([ADR 0036](docs/adr/0036-palacio-vivo.md)).

- **Estudar agora:** escolha 10, 20 ou 40 minutos (ou um bloco do seu plano) e o site conduz a sessão: rever o que está desbotando, a próxima aula, falar e um passeio ([ADR 0044](docs/adr/0044-estudar-agora.md)).
- **Falar:** 30 conversas de situações reais e 10 de espanhol para TI, frases de memória, 14 sons difíceis para brasileiros e um minuto falando, com o microfone do navegador ([ADR 0035](docs/adr/0035-area-falar.md)).
- **Sombra:** ouça uma frase do professor, repita e veja quais palavras saíram, com o seu ritmo ao lado do dele ([ADR 0042](docs/adr/0042-sombra.md)).
- **Palavras** (`#palavras`): toque em uma palavra da legenda ou dos exemplos para traduzir. Guarde, e ela volta na data certa dentro da frase em que o professor a disse ([ADR 0038](docs/adr/0038-palavras-e-legenda-interativa.md)).
- **Minha cena:** na aula, troque a cena e os símbolos pelos seus.
- **Passeio** (`#passeio`): a câmera anda pelo cômodo e você lembra o que guardou em cada móvel.
- **Treino dos erros** (`#treino`): só o que você errou, até acertar ([ADR 0037](docs/adr/0037-treino-dos-erros-e-sequencia.md)).
- **Por onde começar** (`#nivelamento`): poucas perguntas para achar o cômodo certo ([ADR 0039](docs/adr/0039-nivelamento.md)).
- **Espanhol ouvido:** horas de escuta em Progresso ([ADR 0040](docs/adr/0040-horas-de-escuta.md)).

Tudo roda no navegador, sem conta, e entra no arquivo de progresso exportado.

## Corrigir uma frase

Em **Sua frase**, escolha **Verificar resposta**. O navegador aponta o portunhol mais comum (*yo gusto de*, *en el lunes*, *muy mucho*), mas não garante que a frase esteja certa. Para ter certeza, use a análise externa (IA), ou **Continuar sem avaliação**. O app registra quando você usou ajuda.

Para frases fora dos padrões conhecidos, escolha a análise externa ou **Continuar sem avaliação**. Você pode seguir para a fala sem registrar acerto. Veja a [ADR 0028](docs/adr/0028-motor-local-correcao.md).

Para pedir uma correção opcional, use **Copiar prompt de correção** ou escolha **Enviar para Claude** ou **Enviar para ChatGPT**. Ao confirmar a abertura, a frase e o enunciado seguem no endereço e podem ficar no histórico. Dependendo do serviço e da sessão, a mensagem pode ser enviada automaticamente. Se o preenchimento falhar ou se a frase for sensível, prefira copiar e colar manualmente.

Em **Colar correção da IA**, confira o JSON e escolha **Aplicar correção**. Use o retorno gerado para aquela frase, separado da importação de sessões. Editar a frase invalida o resultado. Em **Progresso**, as dificuldades de produção aparecem separadas das taxas de exercícios. Veja a [ADR 0022](docs/adr/0022-correcao-contextual.md).

## Montar uma rotina de estudo

Abra **Meu plano** (`#plano`). Para estudar três horas de segunda a sábado, reserve 180 minutos nesses dias e deixe o domingo em zero. Escolha horário, velocidade, objetivo e pausas. Confira a previsão antes de salvar. A adesão é opcional. Com o plano ativo, a agenda abre por padrão e o Palácio continua disponível pela navegação.

**Continuar meus estudos** leva à próxima atividade. Se hoje só houver meia hora, preencha **Só hoje** com 30 e escolha **Replanejar**. A semana continua igual. A agenda leva em conta as revisões disponíveis, o reforço sugerido, as aulas pendentes e as etapas já feitas. Confira os próximos seis dias e use **Simular outros ritmos** para comparar datas sem salvar mudanças.

As durações e o tempo ativo são estimativas. O plano usa a reprodução em aba visível e a interação recente. Aulas fora do navegador não são cronometradas. A rotina e as medições ficam no backup do progresso. **Editar rotina → Desativar plano** remove esses dados e preserva as aulas e revisões. As [ADRs 0015 a 0019](docs/adr/README.md) detalham as regras.

## Acompanhar a aprendizagem

Abra **Progresso** (`#progresso`) e escolha 7 dias, 30 dias ou todo o histórico. Alterne entre **No aplicativo** e **Avaliações de IA** para ver os resultados por dia, aula e habilidade. A porcentagem indica acertos sem ajuda entre respostas avaliadas. Os cartões e as aulas concluídas no topo mostram o estado atual.

Em **Avaliações de IA**, escolha duas sessões para comparar. O mapa destaca temas recorrentes e recuperações relatadas. Os temas sugeridos por palavras-chave podem estar errados. Confira a evidência em **Ver detalhes**. O painel funciona sem avaliações importadas e não muda a agenda de revisões.

Veja a [regra dos indicadores](docs/adr/0013-painel-de-aprendizagem.md) e os [limites das classificações](docs/adr/0014-mapa-de-habilidades.md).

### Testar uma avaliação de IA

Em **Prompts**, deixe marcada a opção de pedir um resumo e um JSON. Ao terminar a sessão com a IA, copie o JSON e cole em **Avaliações de IA** (`#avaliacoes`). Para testar sem usar uma IA, use o [exemplo fictício da aula 1](tests/fixtures/avaliacao-ia.json).

Os novos prompts pedem a avaliação v2. Em cada erro, a IA deve identificar a habilidade, a categoria e a explicação. Ela pode incluir uma resposta sugerida e destacar o que você acertou. O resultado continua contado como erro. As avaliações v1 continuam disponíveis. Veja a [ADR 0020](docs/adr/0020-avaliacao-estruturada-v2.md) e o [exemplo v2](tests/fixtures/avaliacao-ia-v2.json).

Para experimentar a classificação e comparar duas sessões, importe também o [exemplo com oito exercícios](tests/fixtures/avaliacao-habilidades.json). Faça isso em uma janela privativa se quiser manter os exemplos separados do seu histórico.

1. Clique em **Conferir** e revise a prévia. Até aqui nada foi gravado.
2. Clique em **Importar esta avaliação**. Recarregue a página e abra o histórico para conferir.
3. Exclua o exemplo depois do teste. As avaliações entram no arquivo de progresso exportado e podem influenciar os próximos prompts. A agenda de revisão e as notas FSRS permanecem iguais.

O app trata o relato externo como não verificado. Consulte a [ADR 0012](docs/adr/0012-avaliacoes-externas-de-ia.md) para ver o formato aceito, os limites e as regras de privacidade.

## Rodar localmente (Docker)

```bash
docker compose up --build
# abra http://localhost:8083
```

O `docker-compose.yml` monta os arquivos como volume, então é só editar e recarregar o navegador.
Não abra o `index.html` direto do disco: o navegador bloqueia a leitura do JSON fora de um servidor.

## Estrutura

```
index.html                    casca da página
assets/style.css              visual (claro e escuro)
assets/app.js                 app: telas e eventos (palácio, aulas, exercícios, voz, revisão)
assets/{falar,sombra,estudar}.js  telas de Falar, da Sombra e do Estudar agora
assets/fontes/                Fredoka e Nunito Sans (OFL), com licenças
assets/core/*.js              núcleo sem DOM: estado e migração, armazém, classificação, revisão, adaptador FSRS, gerador de prompts (F2) e avaliações externas (F3)
assets/vendor/ts-fsrs-6.0.1/  biblioteca FSRS copiada (MIT), com licenças e origem
conteudo/ids-questoes.tsv     IDs permanentes de exercícios e pausas (gerado e mantido pelo build)
docs/adr/                     decisões de arquitetura
tests/                        testes: unit (Node), conteudo (Python), navegador (Playwright)
data/curso.json               curso completo gerado (148 aulas) — não edite à mão
conteudo/semana-01..08.txt    conteúdo das aulas, uma semana por arquivo
conteudo/conversas-*.txt      conversas, sons e temas de fala → data/fala.json (node scripts/build_fala.js)
conteudo/simbolos.txt         símbolos das cenas → data/simbolos.json (scripts/build_simbolos.py)
conteudo/dicionario.tsv       dicionário das legendas → data/dicionario.json (scripts/build_dicionario.py)
scripts/versionar.js          põe a versão dos arquivos no index.html; rode por último, depois de mudar assets/ ou data/ (ADR 0043)
scripts/perguntas_video.py    mostra os trechos da legenda e grava as perguntas do vídeo
planilha/                     planilha das 148 aulas (ordem, links e ambientes)
scripts/build_curso.py        junta planilha + conteúdo e valida tudo → data/curso.json
scripts/baixar-legendas.sh    baixa as legendas dos vídeos com yt-dlp
```

## O curso

- **30 dias, 8 ambientes**, 5 aulas por dia (o dia 30 tem 3). Todos os vídeos são em espanhol: a legenda em espanhol fica sempre na tela. A tradução vem ligada nas aulas 1 a 20 e, da 21 em diante, começa desligada: o aluno pode ligar na aula ou tocar em **Não entendi** para traduzir só uma frase. Cada grupo de aulas é um ambiente do palácio, com seus 5 pontos: Sua Casa, Comércio da Rua, Escritório, Restaurante, Aeroporto, Clínica, Centro da Cidade e Auditório.
- **Até 10 exercícios por aula**. A prática combina questões da aula, perguntas das pausas e revisão de aulas já estudadas. O que você errar volta no fim da rodada.
- **Id e número da aula são coisas diferentes.** O id (`# 11` nos arquivos de conteúdo, registrado em `conteudo/ids-aulas.tsv`) nunca muda: o progresso do aluno fica preso a ele. O número que aparece na tela e no link é a posição na planilha. Veja `docs/adr/0033-lista-de-148-aulas-e-id-permanente.md`.

## Editar ou adicionar conteúdo

Cada aula em `conteudo/semana-XX.txt` segue este formato (o próprio script explica no topo):

```
# 11
C: cena do Palácio da Memória
A: âncora ; âncora ; âncora
R: chave = valor ; chave = valor ; chave = valor
P: palavra = pronúncia ; palavra = pronúncia ; palavra = pronúncia
X: exemplo 1 | exemplo 2 (vira "montar a frase") | exemplo 3 | exemplo 4 (vira "ditado")
L: frase com ___ [dica] = resposta / alternativa | explicação
M: frase com ___ {opção/opção certa*/opção} | explicação
E: frase errada => correção / alternativa | explicação
T: frase em português => tradução / alternativa | explicação
F: tarefa da frase própria
```

Depois de editar, gere o curso de novo (o script para com uma mensagem clara se algo estiver mal formado):

```bash
python3 scripts/build_curso.py planilha/plano_estudos_espanhol_148_aulas.csv
```

Use `scripts/baixar-legendas.sh data/curso.json` para baixar legendas em espanhol com yt-dlp e jq.

## Como a correção funciona

- **No GitHub Pages:** o vídeo toca embutido e o progresso (80% assistido) libera os exercícios. A frase é corrigida pelo prompt copiado para o Claude ou para o ChatGPT. Voz pelo próprio navegador (Chrome recomendado).
- **Como artefato do Claude:** o vídeo abre no YouTube, e a correção da frase, as dúvidas, o ditado e a leitura em voz alta usam o Claude direto na página.

O progresso fica no IndexedDB do navegador, gravado em transações (duas abas nunca gravam uma por cima da outra; ver [ADR 0010](docs/adr/0010-persistencia-indexeddb-transacional.md)), e pode ser copiado, baixado e importado na tela **Revisão** (aceita exportações antigas e novas e as cópias que o próprio app guarda). Antes de importar, restaurar ou apagar, o progresso atual vira uma cópia que dá para restaurar. O progresso das versões anteriores (no `localStorage`) é migrado na primeira abertura e o original fica intacto. O IndexedDB não protege contra limpar os dados do navegador ou perder o aparelho: baixe uma cópia de vez em quando. Não há login nem servidor: veja as restrições em [docs/adr/0001](docs/adr/0001-restricoes-arquiteturais.md).

## Testes

```bash
./scripts/testar.sh
```

Roda os testes unitários do núcleo (`node --test`), os do build e os de navegador (Playwright, Chromium, sem rede). Precisa de Node 18+ e de Python 3 com `pytest` e `playwright` instalados; nenhuma dessas ferramentas vai para o site.

## Publicar no GitHub Pages

Settings → Pages → Deploy from branch → `main` / raiz. Não há build nem backend.

## Licença

Código MIT. Conteúdo didático CC BY 4.0. Os vídeos pertencem aos seus canais e são apenas incorporados.
Feito por [André Luiz](https://www.linkedin.com/in/andrentfs).

## Professor adaptativo e aplicativo offline

Abra **Professor adaptativo** (`#professor`) para consultar sugestões locais. O treino seleciona até seis questões da aula com maior peso de erros pendentes. Cada questão soma um ponto mais o número de erros, limitado a cinco pontos extras. A tela também mostra revisões, a próxima missão e a sessão guiada com tempo ajustável.

Em **Offline** (`#offline`), use **Baixar ou atualizar** com internet e aguarde a confirmação. O aplicativo guarda textos, legendas, exercícios e missões no navegador. Vídeos externos, serviços de IA e alguns recursos de voz exigem conexão. Para atualizar a cópia, repita o download. Instalação e armazenamento dependem do navegador e de HTTPS ou localhost. Mantenha uma cópia exportada do progresso antes de apagar dados do navegador.

## Prática e conversa com IA

- **Professor adaptativo** mostra até dez respostas recentes por atividade, separa escuta com apoio e sugere aulas para rever. As contagens de fala medem prática, sem atribuir nota de pronúncia.
- **Biblioteca** e **Podcast** oferecem textos e diálogos curtos de A1 a C1. Toque em palavras disponíveis no dicionário para guardá-las. A voz sintetizada depende do aparelho. Abrir a transcrição ou responder sem concluir o áudio registra escuta com apoio.
- **Simulado DELE** traz minissimulados autorais de quatro habilidades. Só leitura e escuta recebem correção automática. O exercício não substitui o exame oficial.
- Em **Levar para a conversa com IA**, revise o diagnóstico ou a atividade, edite a mensagem e escolha copiar, ChatGPT ou Claude. A redação e as notas orais ficam apenas na tela. O envio pode deixar o texto no histórico do navegador.
- **Conquistas** gera um PNG com o marco escolhido e oferece compartilhamento quando o aparelho permite. O progresso inclui os últimos resultados objetivos, até 300 registros, preservando ao menos um por atividade e nível.

## Fluência e dados locais

As cinco telas usam o mesmo site estático do GitHub Pages. Nenhuma delas envia dados de estudo para um servidor. A cópia de progresso exportada inclui entradas do diário e notas pessoais. Guarde esse arquivo em local privado.

- **Memória da IA** (`#memoria`) combina notas salvas, progresso, dificuldades e a última avaliação importada. Revise a sessão antes de copiar. Se optar por colar o texto em outro serviço, ele receberá o que você colar. O JSON de retorno pode ser conferido em Avaliações de IA.
- **Personagens** (`#personagens`) permite ensaiar três turnos com cada um dos seis personagens e preparar uma conversa livre para uso externo opcional. As respostas não entram no histórico salvo.
- **Laboratório de pronúncia** (`#pronuncia`) usa gravações locais de até 20 segundos e voz espanhola instalada, se disponível. Permite comparar duas gravações até sair da tela. O aluno escolhe os sons que deseja repetir.
- **Diário** (`#diario`) tem 15 temas em rotação, dicas locais de portunhol e uma entrada editável por dia. Só a prévia solicitada no próprio diário inclui o texto da entrada.
- **Minha fluência** (`#fluencia`) compara 7 ou 30 dias com o período anterior. A meta semanal usa dias de atividade nos últimos sete dias. A sequência do curso mantém os critérios anteriores. Os indicadores descrevem prática e não certificam proficiência.

### Passeio, prática e cópias locais

No menu **Mais**, abra **Passeio livre** para explorar os oito ambientes e personalizar os móveis. Em **Reforço**, complete uma lacuna, reconstrua a frase e escreva um exemplo próprio. O treino verifica a presença da palavra e permite copiar a frase para discutir com a IA. A agenda desse treino é independente da revisão das aulas.

Em **Continuar com IA**, importe uma avaliação pelo fluxo de prévia e confirmação. Escolha as dificuldades que quer revisar e as palavras que deseja guardar. A conversa continua por cópia manual do texto editável.

O acervo inclui 50 leituras, 50 episódios com voz sintetizada, 25 minissimulados, 30 histórias, 100 missões e 20 personagens. Parte das atividades explora caminhos diferentes dos mesmos roteiros. O diário alterna 365 propostas, incluindo combinações de temas e tarefas de escrita.

Em **Backups**, configure o lembrete e baixe o JSON para guardar em outro aparelho. Compare até dois arquivos com o progresso atual antes de escolher qual restaurar. A restauração substitui o progresso inteiro. As versões locais ficam no navegador e podem desaparecer ao limpar os dados do site. O GitHub Pages serve os arquivos estáticos e não recebe seu progresso.

### Central de estudos

Em **Mais**, abra a Central para montar um roteiro de 15, 30 ou 40 minutos. A etapa permanece salva até você confirmar ou encerrar. O roteiro não atribui notas. O Acervo pesquisa aulas e práticas por nível, assunto e situação. Recentes registra as últimas 30 atividades abertas pelo Acervo. Favoritos e listas acompanham o arquivo de progresso.

O treino por erro usa questões pendentes. Nas lacunas, depois de acertar a palavra, reconstrua a frase inteira. Três dias de acerto indicam recuperação nesse treino separado, sem modificar os cartões do curso. O relatório compara o mês anterior com o atual, mostra sinais de portunhol repetidos e permite comparar entradas do diário localmente. O desafio mensal usa quatro modelos exclusivos com variações de contexto. Não equivale a um exame de proficiência.

Em **Memória da IA**, escolha entre seis estilos de conversa e decida se quer incluir palavras salvas. Revise o texto antes de copiar para o serviço escolhido. A avaliação volta por importação manual.

### Prática no aparelho

Na página inicial, **Continuar estudando** retoma uma sessão, roteiro ou revisão em andamento e, na ausência deles, abre a próxima aula. Personalize até cinco atalhos. O modo avançado expande as opções de prática do palácio. As preferências, anotações, caminhos concluídos, favoritos de viagem e a fila de escuta acompanham o backup.

- **Laboratório auditivo** usa a voz do aparelho para ler trechos de podcasts e legendas das aulas, com exemplos como alternativa. Ajuste a velocidade e o número de repetições. A ajuda automática passa da legenda para lacunas e depois para o ditado. Os últimos 100 trechos com erros podem ser praticados novamente.
- **Simulador** apresenta oito situações com duas escolhas cada. A resposta livre fica na tela e pode ser copiada com o diálogo para uma conversa externa. O navegador registra o caminho concluído.
- **Caderno** guarda até 500 anotações, frases e regras. O filtro seleciona o conteúdo para impressão, PDF pelo navegador ou cópia para IA. Confira a prévia antes de compartilhar.
- **Espanhol de viagem** inclui cartões e favoritos. Atualize o pacote em Offline para consultar o texto sem conexão. Para ouvir offline, o dispositivo precisa ter uma voz em espanhol instalada.

### Objetivos, memória e desafios

- Em **Central de estudos**, escolha um dos seis objetivos e a duração. Ao iniciar o roteiro, o app guarda a preferência e adapta a sequência aos dados das atividades. Um roteiro já iniciado mantém suas etapas.
- Em **Professor com memória**, escolha se quer incluir um resumo das últimas cinco avaliações importadas, erros recorrentes e as métricas de dois períodos de 30 dias. O vocabulário tem seleção separada. Revise o texto antes de copiá-lo. O retorno continua pelo fluxo de importação com confirmação.
- O **Dicionário** pesquisa traduções locais, palavras guardadas e exemplos do curso. Fichas selecionadas acrescentam gênero, sinônimos, antônimos, falsos cognatos, expressões e o presente de 20 verbos.
- Em **Percurso mental**, reconstrua a sequência de ambientes ou os móveis de um dia. A leitura guiada usa a voz do aparelho. O mapa identifica as memórias enfraquecidas pelo histórico de revisão.
- **Desafios semanais** acompanha os últimos sete dias. Um acerto sem ajuda em uma palavra anteriormente errada conta uma vez por palavra. A frase diária usa o detector local de portunhol, sem atribuir nível. O calendário mostra a atividade registrada. Há cartões de conquista e certificado pessoal para impressão, sem validade oficial.

### Gramática, imersão e avaliação

Em **Mais**, abra **Gramática** para consultar nove tempos dos verbos cadastrados e praticar seis temas com exemplos e histórico. Em **Imersão progressiva**, o nível controla os textos, a velocidade de leitura e o apoio lexical. A sugestão considera até 30 primeiras tentativas sem ajuda. O modo C1 mantém a prática de leitura em espanhol. As aulas originais conservam as explicações em português.

Os personagens aceitam texto ou ditado e têm reprodução normal e lenta. O roteiro local reconhece expressões e oferece caminhos alternativos. O reconhecimento de voz depende do navegador e pode usar um serviço externo. O site não armazena as gravações.

A **Oficina de escrita** abre entradas salvas do diário. Cole a versão corrigida, compare o trecho alterado e confirme para criar um exercício. As últimas 100 versões e 100 exercícios ficam no progresso local e no backup. Exclua as versões da oficina separadamente do diário.

**DELE com tempo** sorteia tarefas dos 25 minissimulados existentes. O resultado compara leitura e escuta no mesmo nível. Só o preenchimento da escrita e da fala transcrita entra no histórico. Copie a prévia para levar essas produções ao professor de sua escolha antes de sair. A prática não certifica proficiência.

### Áreas de estudo e professor semanal

A lupa no cabeçalho abre a busca global, os acessos recentes desta sessão e o modo foco. Use Ctrl ou Command + K para buscar e Escape para sair do foco. **Mais** agrupa as atividades em Início, Aprender, Praticar, Revisar e Evolução.

**Espanhol da vida real** reúne expressões, abreviações e registros de uso. **Blocos de linguagem** oferece 500 combinações de 100 estruturas com cinco complementos por estrutura. Cada combinação tem um cartão. Acertar sem revelar o modelo avança a revisão quando estiver vencida. **Pronúncia** permite comparar pares, ritmo e entonação. Só as autoavaliações ficam no histórico.

Em **Professor semanal**, confira a comparação entre dois períodos de sete dias. Edite e copie a prévia para a IA de sua escolha. Cole o plano JSON, confira as sete atividades e confirme para substituir o plano semanal anterior. Marcar uma etapa como feita não altera notas nem cartões. O plano e os novos registros fazem parte do backup local.
