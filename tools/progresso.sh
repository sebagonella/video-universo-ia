#!/usr/bin/env bash
# Progresso de um render feito por tools/render_all.sh, lido dos logs.
# uso: tools/progresso.sh log_principal [passo_em_% (0 = só uma linha e sai)] [intervalo_s=20] [voltas_max=1000]
# O log principal é a saída do render_all.sh (linhas "trecho i: quadros a a b (pid p)").
# Emite uma linha a cada vez que o total cruza um múltiplo do passo, uma linha por aviso novo
# (falha de captura, contexto WebGL perdido, ERRO) e uma linha final: "concluído" ou "parou sem concluir".
# Sempre termina: no fim do render, se os processos sumirem sem "pronto", ou ao esgotar as voltas.
set -uo pipefail
log="$1"; passo="${2:-10}"; intervalo="${3:-20}"; voltas="${4:-1000}"

estado() {   # imprime: feitos total restam_s
  awk '
    FNR==1 { arq = FILENAME }
    arq == LOG && /^trecho [0-9]+: quadros/ { i = $2; sub(":", "", i); a[i] = $4; b[i] = $6; n++ }
    arq != LOG && /^quadro [0-9]+\/[0-9]+/ {
      split($2, q, "/"); k = arq; sub(/.*\/p/, "", k); sub(/\.log$/, "", k)
      ult[k] = q[1]; for (j = 1; j <= NF; j++) if ($j ~ /^~[0-9]+$/) { r = $j; sub("~", "", r); rest[k] = r }
    }
    END {
      feitos = 0; total = 0; maxr = 0
      for (i in a) { total += b[i] - a[i]; if (i in ult) feitos += ult[i] - a[i]; if (rest[i] + 0 > maxr) maxr = rest[i] + 0 }
      printf "%d %d %d\n", feitos, total, maxr
    }' LOG="$log" "$log" "$partes"/p*.log 2>/dev/null
}

volta=0; prox=$passo; avisos_vistos=0
partes=""
while [ "$volta" -lt "$voltas" ]; do
  volta=$((volta + 1))
  [ -f "$log" ] || { echo "log $log não existe"; exit 1; }
  # pasta das partes: a mesma de render_all.sh (out/parts/<nome da saída>)
  if [ -z "$partes" ]; then
    pid=$(sed -n 's/^trecho 0: .*(pid \([0-9]*\)).*/\1/p' "$log")
    [ -n "$pid" ] && partes=$(tr '\0' ' ' < /proc/"$pid"/cmdline 2>/dev/null | sed -n 's/.*--video \(out\/parts\/[^ ]*\)\/p0\.mp4.*/\1/p')
    [ -z "$partes" ] && partes=$(ls -dt out/parts/*/ 2>/dev/null | head -n 1 | sed 's:/$::')
  fi
  read -r feitos total restam < <(estado)
  if [ "${total:-0}" -gt 0 ]; then
    pct=$((100 * feitos / total))
    fim=$(date -d "+${restam} seconds" +%H:%M 2>/dev/null || echo "?")
    if [ "$passo" -eq 0 ]; then echo "progresso: ${pct}% (${feitos}/${total} quadros), término previsto ~${fim}"; exit 0; fi
    if [ "$volta" -eq 1 ]; then   # primeira leitura: informa onde está e passa ao próximo degrau
      echo "progresso: ${pct}% (${feitos}/${total} quadros), término previsto ~${fim}"
      prox=$(( (pct / passo + 1) * passo ))
    fi
    while [ "$pct" -ge "$prox" ] && [ "$prox" -lt 100 ]; do
      echo "progresso: ${pct}% (${feitos}/${total} quadros), término previsto ~${fim}"
      prox=$((prox + passo))
    done
  fi
  # avisos novos nos logs das partes (queda de contexto, falha de captura, erro)
  avisos=$(grep -h -E "aviso|ERRO|Error|desisto|abortando" "$partes"/p*.log 2>/dev/null | wc -l)
  if [ "$avisos" -gt "$avisos_vistos" ]; then
    grep -h -E "aviso|ERRO|Error|desisto|abortando" "$partes"/p*.log 2>/dev/null | tail -n $((avisos - avisos_vistos)) | sed 's/^/ALERTA: /' | cut -c1-300
    avisos_vistos=$avisos
  fi
  if grep -q "^pronto:" "$log"; then echo "concluído: $(sed -n 's/^pronto: //p' "$log")"; exit 0; fi
  if grep -q -E "falhou|não consegui" "$log"; then echo "FALHOU: $(grep -E 'falhou|não consegui' "$log" | tail -n 1)"; exit 1; fi
  if ! pgrep -f "render.mjs --video $partes" >/dev/null && ! pgrep -f "ffmpeg.*$partes" >/dev/null && ! pgrep -f "add_audio.sh" >/dev/null; then
    sleep 5; grep -q "^pronto:" "$log" && { echo "concluído: $(sed -n 's/^pronto: //p' "$log")"; exit 0; }
    echo "parou sem concluir (nenhum processo de render ativo e sem 'pronto' no log)"; exit 1
  fi
  sleep "$intervalo"
done
echo "acompanhamento encerrado após $voltas voltas (o render pode continuar)"; exit 0
