#!/bin/bash
# ./sheet.sh 1,2,3 [scale] [cols]
rm -f frames/*; node render.mjs still $1 ${2:-0.4} | grep -v " ms"; n=$(ls frames | wc -l); c=${3:-6}; ffmpeg -v error -y -framerate 1 -pattern_type glob -i 'frames/*.jpg' -vf "tile=${c}x$(( (n+c-1)/c ))" -frames:v 1 build/sheet.jpg
