#!/usr/bin/env bash
# Two synchronized lossily compressed previews. Numerical checks use the raw PNGs.
set -eu
dir=${1:-/tmp/dive90}
file=${2:-../Abyss-0.90.0-dive.mp4}
ffmpeg -v error -y -framerate 12 -i "$dir/old/dive%02d.png" -framerate 12 -i "$dir/new/dive%02d.png" \
  -filter_complex "[0:v][1:v]hstack=inputs=2,pad=1920:592:0:52:color=0x0b171b,drawtext=font=monospace:text='0.89    /    BALANCED':fontsize=20:fontcolor=white:x=22:y=15,drawtext=font=monospace:text='0.90    /    BALANCED':fontsize=20:fontcolor=white:x=982:y=15" \
  -c:v libx264 -crf 11 -threads 2 -pix_fmt yuv420p -movflags +faststart "$file"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,duration,nb_frames "$file"
