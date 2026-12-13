#!/bin/bash
# chunks.sh <video> <total_frames> [chunk] [jobs] — resumable chunked render at FPS (default 60)
V=$1; N=$2; C=${3:-150}; J=${4:-3}; export FPS=${FPS:-60}
mkdir -p out/$V/chunks logs
seq 0 $C $((N-1)) | xargs -P $J -I{} bash -c '
  a={}; b=$((a+'$C')); f=out/'$V'/chunks/c_$(printf %05d $a).mp4
  [ -s $f ] && exit 0
  node render.mjs '$V' --range $a:$b --out $f.tmp.mp4 > logs/'$V'_c$a.log 2>&1 && mv $f.tmp.mp4 $f'
ls out/$V/chunks/c_*.mp4 | grep -v tmp | sed "s|.*/|file '|;s|$|'|" > out/$V/chunks/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/$V/chunks/list.txt -c copy out/$V/video.mp4 && echo "CONCAT $V $(ffprobe -v error -count_frames -show_entries stream=nb_read_frames -of csv=p=0 out/$V/video.mp4)"
