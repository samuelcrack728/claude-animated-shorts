#!/bin/bash
# mux.sh <name> <output.mp4>: picture + stereo mix, loudness -14 LUFS
set -e
ffmpeg -y -loglevel error -i out/$1/part_0000.mp4 -i audio/out/$1_mix.wav -map 0:v:0 -map 1:a:0 -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -ac 2 -c:a aac -b:a 192k -shortest -movflags +faststart "$2"
