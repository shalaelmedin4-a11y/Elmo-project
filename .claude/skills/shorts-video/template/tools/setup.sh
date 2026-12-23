#!/usr/bin/env bash
# Richtet die Video-Pipeline ein (idempotent). Aufruf aus dem Projektordner: ./tools/setup.sh
set -euo pipefail
cd "$(dirname "$0")/.."
command -v ffmpeg >/dev/null || { echo "ffmpeg fehlt (z.B. apt-get install -y ffmpeg / brew install ffmpeg)"; exit 1; }
if [[ ! -x remotion/node_modules/.bin/remotion ]]; then (cd remotion && npm ci --no-audit --no-fund); fi
python3 -c "import faster_whisper" 2>/dev/null || pip install -q faster-whisper
HF_HUB_DISABLE_XET=1 python3 -c "from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8')" >/dev/null 2>&1 || true
for v in projects/*/voice.mp3; do
  [[ -f "$v" ]] || continue
  name="$(basename "$(dirname "$v")")"; mkdir -p "remotion/public/$name"; cp -n "$v" "remotion/public/$name/voice.mp3" 2>/dev/null || true
done
mkdir -p remotion/src/timing
(cd remotion && npx tsc -p .) && echo "SETUP OK"
