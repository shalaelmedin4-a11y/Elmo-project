#!/bin/bash
# Bild + Ton -> out/sinn_des_lebens.mp4 (bis die Stimme kommt: nur Musik)
ffmpeg -v error -y -i build/bild.mp4 -i build/ton.wav -c:v libx264 -preset fast -vf hqdn3d=1.5:1.5:4:4 -crf 23 -maxrate 4M -bufsize 8M -pix_fmt yuv420p -af "loudnorm=I=-16:TP=-1.5:LRA=9" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/sinn_des_lebens.mp4
