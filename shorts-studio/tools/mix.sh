#!/usr/bin/env bash
# Bild + Geräusche (+ Stimme, falls vorhanden) zusammenfügen. Nutzung: mix.sh bild.mp4 atmo.wav ziel.mp4 [stimme.mp3]
set -euo pipefail
V="$1"; A="$2"; O="$3"; VO="${4:-}"
D="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$A")"
END=(-t "$D" -c:v copy -c:a aac -b:a 192k -ar 44100 -ac 2 -movflags +faststart)
if [[ -n "$VO" ]]; then
  ffmpeg -v error -y -i "$V" -i "$VO" -i "$A" -filter_complex "[1:a]aresample=48000,aformat=channel_layouts=mono,highpass=f=70,acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=4,loudnorm=I=-13:TP=-2:LRA=7,aresample=48000,apad,asplit[v][k];[2:a]volume=0.8[a];[a][k]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=350[b];[v][b]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.85:level=0[m]" -map 0:v -map "[m]" "${END[@]}" "$O"
else
  ffmpeg -v error -y -i "$V" -i "$A" -filter_complex "[1:a]loudnorm=I=-16:TP=-2:LRA=11[m]" -map 0:v -map "[m]" "${END[@]}" "$O"
fi
