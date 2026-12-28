#!/usr/bin/env bash
# Bild + Geräusche (+ Stimme, falls vorhanden) zusammenfügen. Nutzung: mix.sh bild.mp4 atmo.wav ziel.mp4 [stimme.mp3]
set -euo pipefail
V="$1"; A="$2"; O="$3"; VO="${4:-}"
# deutliche Effekte (Tür, Papier ...) liegen als eigene Spur daneben und werden unter der Stimme nicht abgesenkt
FX="${A%.wav}_fx.wav"; [[ -f "$FX" ]] || FX=""
D="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$A")"
END=(-t "$D" -c:v copy -c:a aac -b:a 192k -ar 44100 -ac 2 -movflags +faststart)
if [[ -n "$VO" ]]; then
  if [[ -n "$FX" ]]; then IN=(-i "$FX"); FC=";[3:a]volume=0.9[x];[v][b][x]amix=inputs=3"; else IN=(); FC=";[v][b]amix=inputs=2"; fi
  ffmpeg -v error -y -i "$V" -i "$VO" -i "$A" "${IN[@]}" -filter_complex "[1:a]aresample=48000,aformat=channel_layouts=mono,highpass=f=70,acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=4,loudnorm=I=-13:TP=-2:LRA=7,aresample=48000,apad,asplit[v][k];[2:a]volume=0.8[a];[a][k]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=350[b]${FC}:duration=longest:normalize=0,alimiter=limit=0.85:level=0[m]" -map 0:v -map "[m]" "${END[@]}" "$O"
else
  if [[ -n "$FX" ]]; then IN=(-i "$FX"); FC="[1:a][2:a]amix=inputs=2:normalize=0,"; else IN=(); FC="[1:a]"; fi
  ffmpeg -v error -y -i "$V" -i "$A" "${IN[@]}" -filter_complex "${FC}loudnorm=I=-16:TP=-2:LRA=11[m]" -map 0:v -map "[m]" "${END[@]}" "$O"
fi
