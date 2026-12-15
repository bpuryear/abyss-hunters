#!/bin/sh
# CLIP=1 OUT=/tmp/clip138 node tools/drift138.mjs first. No generated in-between frames.
set -eu
d=${1:-/tmp/clip138}
out=${2:-docs/evidence/core138/motion.mp4}
test -f "$d/drift.json"
test -f "$d/0-60.png"
test -f "$d/9-60.png"
font=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf
ffmpeg -hide_banner -loglevel error -framerate 20 -i "$d/0-%02d.png" -framerate 20 -i "$d/9-%02d.png" \
-filter_complex "[0][1]hstack,pad=1260:504:0:54:color=0x09191e,drawbox=x=629:y=0:w=2:h=504:color=0x09191e:t=fill,drawtext=fontfile=$font:text='SABLE   /   38 m     ·     Stopped':fontsize=18:fontcolor=0xbad6d3:x=20:y=17,drawtext=fontfile=$font:text='SABLE   /   38 m     ·     9 kn':fontsize=18:fontcolor=0xbad6d3:x=650:y=17" \
-frames:v 60 -c:v libx264 -crf 12 -pix_fmt yuv420p -movflags +faststart "$out"
ffprobe -v error -select_streams v -show_entries stream=nb_frames,width,height,duration "$out"
