#!/usr/bin/env bash
# Baixa as legendas em espanhol (manuais ou automáticas) de cada vídeo listado em data/curso.json.
# Uso: ./scripts/baixar-legendas.sh data/curso.json
# Requer: yt-dlp e jq. As legendas vão para legendas/<id>.es.srt e servem de base
# para gerar os exercícios "com base no vídeo" (exemplos reais do professor).
set -euo pipefail
arquivo="${1:-data/curso.json}"
mkdir -p legendas
jq -r '.aulas[].video.id' "$arquivo" | sort -u | while read -r id; do
  echo ">> $id"
  yt-dlp --skip-download --write-subs --write-auto-subs --sub-langs "es,es-ES,es-orig" \
    --convert-subs srt -o "legendas/%(id)s.%(ext)s" "https://www.youtube.com/watch?v=${id}" || echo "   sem legenda para $id"
done
echo "Pronto. Mande a pasta legendas/ para o Claude gerar as perguntas de cada aula."
