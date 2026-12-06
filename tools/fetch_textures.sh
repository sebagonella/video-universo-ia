#!/usr/bin/env bash
# Baixa as texturas originais (dominio publico, NASA) para assets/raw/.
# Os servidores *.gsfc.nasa.gov estavam inacessiveis desta rede em 2026-11-23,
# entao os arquivos originais vem da copia do Wayback Machine (sufixo id_ = bytes originais).
set -u
cd "$(dirname "$0")/../assets/raw"
WB="https://web.archive.org/web"
get() { # nome url
  local out="$1" url="$2"
  if [ -s "$out" ]; then echo "ok (ja existe) $out"; return; fi
  echo ">> $out"
  curl -fL --retry 3 --retry-delay 5 --connect-timeout 20 --max-time 1500 -A "Mozilla/5.0 (X11; Linux x86_64)" -o "$out.part" "$url" \
    && mv "$out.part" "$out" && echo "ok $out $(stat -c%s "$out") bytes" || { echo "FALHOU $out"; rm -f "$out.part"; }
}
get jupiter_PIA07782.jpg "https://images-assets.nasa.gov/image/PIA07782/PIA07782~orig.jpg"
get earth_bluemarble_200412_5400.jpg "$WB/20261028192401id_/https://eoimages.gsfc.nasa.gov/images/imagerecords/73000/73909/world.topo.bathy.200412.3x5400x2700.jpg"
get earth_clouds_2048.jpg "$WB/20260721145653id_/https://eoimages.gsfc.nasa.gov/images/imagerecords/57000/57747/cloud_combined_2048.jpg"
get earth_night_01deg.jpg "$WB/20261015055558id_/https://eoimages.gsfc.nasa.gov/images/imagerecords/144000/144898/BlackMarble_2016_01deg.jpg"
get moon_lroc_color_4k.tif "$WB/20261003175920id_/https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_poles_4k.tif"
get moon_ldem_4_uint.tif "$WB/20261003175921id_/https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/ldem_4_uint.tif"
get starmap_2020_4k_print.jpg "$WB/20261106222729id_/https://svs.gsfc.nasa.gov/vis/a000000/a004800/a004851/starmap_2020_4k_print.jpg"
get earth_clouds_8192.tif "$WB/20261018141030id_/https://eoimages.gsfc.nasa.gov/images/imagerecords/57000/57747/cloud_combined_8192.tif"
get moon_ldem_16_uint.tif "$WB/20261003175923id_/https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/ldem_16_uint.tif"
get earth_night_3km.jpg "$WB/20260816103914id_/https://eoimages.gsfc.nasa.gov/images/imagerecords/144000/144898/BlackMarble_2016_3km.jpg"
get starmap_2020_8k.exr "$WB/20261029092646id_/https://svs.gsfc.nasa.gov/vis/a000000/a004800/a004851/starmap_2020_8k.exr"
echo DONE; ls -la
