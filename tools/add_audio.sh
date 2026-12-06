#!/usr/bin/env bash
# Junta a trilha de áudio ao vídeo sem recomprimir a imagem.
# A trilha é repetida com emenda suave (crossfade) até cobrir o vídeo, com fade no início e no fim.
# uso: tools/add_audio.sh video.mp4 trilha.wav saida.mp4 [segundos_de_crossfade]
set -euo pipefail
video="$1"; audio="$2"; out="$3"; xf="${4:-5}"
dv=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$video")
da=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$audio")
n=$(python3 -I -c "import math,sys; dv,da,xf=map(float,sys.argv[1:]); print(max(1, math.ceil((dv-xf)/(da-xf))))" "$dv" "$da" "$xf")
inputs=(); for ((i=0;i<n;i++)); do inputs+=(-i "$audio"); done
fc=""; prev="[1:a]"
for ((i=1;i<n;i++)); do fc+="${prev}[$((i+1)):a]acrossfade=d=${xf}:c1=qsin:c2=qsin[x$i];"; prev="[x$i]"; done
fo=$(python3 -I -c "import sys; print(max(float(sys.argv[1])-3.5,0))" "$dv")
fc+="${prev}atrim=0:${dv},afade=t=in:st=0:d=1.5,afade=t=out:st=${fo}:d=3.5[a]"
ffmpeg -hide_banner -loglevel error -y -i "$video" "${inputs[@]}" -filter_complex "$fc" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$out"
echo "ok: $out ($n repetições da trilha, crossfade de ${xf}s)"
