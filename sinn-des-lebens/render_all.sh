#!/bin/bash
# rendert Bild in 4 parallelen Teilen -> build/bild.mp4
rm -f build/p0*.mp4; for w in 0 1 2 3; do node render.mjs video 30 1 $w 4 > build/r$w.log 2>&1 & done; wait
for w in 0 1 2 3; do echo "file 'p0$w.mp4'"; done > build/l.txt; ffmpeg -v error -y -f concat -safe 0 -i build/l.txt -c copy build/bild.mp4; ffprobe -v error -show_entries stream=nb_frames,duration -of csv build/bild.mp4
