#!/usr/bin/env bash
# Renderiza o vídeo (ou um trecho) em N processos paralelos, junta os trechos sem recomprimir e
# acrescenta a trilha de áudio.
# uso: tools/render_all.sh saida.mp4 [N=2] [trilha.wav]
# variáveis opcionais: FROM e TO (quadros do trecho), RARGS (argumentos extras do render.mjs,
# por exemplo "--fmt jpeg" ou "--out 1").
set -euo pipefail
cd "$(dirname "$0")/.."
out="$1"; n="${2:-2}"; audio="${3:-}"
total=$(node render.mjs --count ${RARGS:-} | sed -n 's/^TOTAL_FRAMES=//p')
[ -n "$total" ] || { echo "não consegui ler o total de quadros"; exit 1; }
from="${FROM:-0}"; to="${TO:-$total}"
parts="out/parts/$(basename "${out%.mp4}")"; rm -rf "$parts"; mkdir -p "$parts"
pids=()
for ((i=0;i<n;i++)); do
  a=$(( from + (to - from) * i / n )); b=$(( from + (to - from) * (i+1) / n ))
  node render.mjs --video "$parts/p$i.mp4" --from "$a" --to "$b" ${RARGS:-} > "$parts/p$i.log" 2>&1 &
  pids+=($!)
  echo "trecho $i: quadros $a a $b (pid $!)"
done
fail=0; for p in "${pids[@]}"; do wait "$p" || fail=1; done
[ "$fail" = 0 ] || { echo "um dos trechos falhou; veja $parts/*.log"; exit 1; }
: > "$parts/list.txt"; for ((i=0;i<n;i++)); do echo "file 'p$i.mp4'" >> "$parts/list.txt"; done
silent="${out%.mp4}_sem-audio.mp4"
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i "$parts/list.txt" -c copy -movflags +faststart "$silent"
if [ -n "$audio" ]; then tools/add_audio.sh "$silent" "$audio" "$out"; else mv "$silent" "$out"; fi
echo "pronto: $out"
