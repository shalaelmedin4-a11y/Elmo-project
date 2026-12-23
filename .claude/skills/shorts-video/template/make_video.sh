#!/usr/bin/env bash
# Nutzung: ./make_video.sh projects/<name> <CompositionId> [--vertical]
#   z.B.   ./make_video.sh projects/jede_nacht JedeNacht
# voice.mp3 (und optional music.mp3) in den Projektordner legen, dann starten.
# Neues Projekt: Szenen in remotion/src/scenes_<name>.tsx anlegen und in remotion/src/projects.ts eintragen.
set -euo pipefail
PROJECT="${1:?Projektordner angeben, z.B. projects/jede_nacht}"
COMP="${2:?Composition-ID angeben, z.B. JedeNacht}"
cd "$(dirname "$0")"
python3 -I tools/align.py "$PROJECT"
cd remotion
NAME="$(basename "$PROJECT")"
if [[ "${3:-}" == "--vertical" ]]; then
  OUT="../$PROJECT/${NAME}_vertical.mp4"; npx remotion render "${COMP}Vertical" "$OUT"
else
  OUT="../$PROJECT/${NAME}.mp4"; npx remotion render "$COMP" "$OUT"
fi
# Stimme laut machen wie bei TikTok/Reels üblich (~ -10 LUFS), Spitzen begrenzen
AF="acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=4,loudnorm=I=-10:TP=-1.5:LRA=7,alimiter=limit=0.82:level=0"
ffmpeg -v error -y -i "$OUT" -c:v copy -af "$AF" -ar 48000 -c:a aac -b:a 192k -movflags +faststart "${OUT%.mp4}_tmp.mp4"
mv "${OUT%.mp4}_tmp.mp4" "$OUT"
echo "Fertig: $OUT"
