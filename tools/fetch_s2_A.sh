#!/usr/bin/env bash
# Etapa 2, parte A (Sistema Solar): baixa mapas globais, modelos de forma e fotos
# para assets/raw/s2/. Fontes, licencas, creditos e convencoes de longitude:
# assets/raw/s2/MANIFEST-A.md. Baixado e conferido em 2026-11-23.
#
# Uso: tools/fetch_s2_A.sh        (pula o que ja existe; pode ser rodado de novo)
#
# Observacoes desta rede em 2026-11-23:
# - Nenhum arquivo desta parte precisou do Wayback Machine (nada vem de *.gsfc.nasa.gov).
# - pdssbn.astro.umd.edu ficou alguns minutos sem responder dentro dos 20 s de
#   --connect-timeout; se um item de la falhar, basta rodar o script de novo.
# - sbnarchive.psi.edu exige desafio de navegador (Cloudflare) e NAO foi usado;
#   os mesmos produtos vem de sbn.psi.edu/pds/shape-models/files/ e do espelho da UMD.
# - Total: cerca de 2,9 GB (Marte e Mercurio tem ~800 MB cada).
set -u
cd "$(dirname "$0")/../assets/raw/s2"
get() { # nome url
  local out="$1" url="$2"
  if [ -s "$out" ]; then echo "ok (ja existe) $out"; return; fi
  echo ">> $out"
  curl -fL --retry 3 --retry-delay 5 --connect-timeout 20 --max-time 1500 -A "Mozilla/5.0 (X11; Linux x86_64)" -o "$out.part" "$url" \
    && mv "$out.part" "$out" && echo "ok $out $(stat -c%s "$out") bytes" || { echo "FALHOU $out"; rm -f "$out.part"; }
}

# ---------------------------------------------------------------------------
# 1. Mapas globais em projecao cilindrica simples (equirretangular), 360 x 180 graus
# ---------------------------------------------------------------------------
# USGS Astrogeology (GeoTIFF sem compressao)
USGS="https://planetarymaps.usgs.gov/mosaic"
get mercury_messenger_color_665m_v3_usgs.tif      "$USGS/Mercury_MESSENGER_ClrMosaic_global_665m_v3.tif"
get venus_magellan_c3mdir_colorized_4641m_usgs.tif "$USGS/Venus_Magellan_C3-MDIR_Colorized_Global_Mosaic_4641m.tif"
get mars_viking_color_925m_usgs.tif               "$USGS/Mars_Viking_ClrMosaic_global_925m.tif"
get ganymede_voyager_galileo_color_1435m_usgs.tif "$USGS/Ganymede_Voyager_GalileoSSI_Global_ClrMosaic_1435m.tif"
get titan_iss_global_4km_usgs.tif                 "$USGS/Titan_ISS_P19658_Mosaic_Global_4km.tif"
get ceres_dawn_fc_global_20ppd_usgs.tif           "$USGS/Ceres_Dawn_FC_DLR_global_20ppd_Oct2015.tif"
get vesta_dawn_fc_hamo_global_74ppd_usgs.tif      "$USGS/Vesta_Dawn_FC_HAMO_Mosaic_Global_74ppd.tif"
get pluto_newhorizons_global_300m_usgs.tif        "$USGS/Pluto_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif"
# NASA Photojournal (mapa em cor de Plutao, New Horizons MVIC)
get pluto_color_PIA11707.jpg "https://images-assets.nasa.gov/image/PIA11707/PIA11707~orig.jpg"

# Solar System Scope (CC BY 4.0): gigantes gasosos, aneis e nuvens de Venus.
# Atencao: o arquivo "8k_saturn.jpg" do site tem na verdade 4096 x 2048 px.
SSS="https://www.solarsystemscope.com/textures/download"
get saturn_4096_sss.jpg            "$SSS/8k_saturn.jpg"
get saturn_ring_alpha_8192_sss.png "$SSS/8k_saturn_ring_alpha.png"
get uranus_2k_sss.jpg              "$SSS/2k_uranus.jpg"
get neptune_2k_sss.jpg             "$SSS/2k_neptune.jpg"
get venus_atmosphere_4k_sss.jpg    "$SSS/4k_venus_atmosphere.jpg"

# Bjorn Jonsson (uso livre com credito; o autor pede que os mapas nao sejam republicados em sites)
BJJ="https://bjj.mmedia.is/data"
get saturn_bjj_2880.jpg       "$BJJ/saturn/saturn.jpg"
get neptune_bjj_1800.jpg      "$BJJ/neptune/neptune.jpg"
get venus_clouds_bjj_1800.jpg "$BJJ/venus/venus.jpg"
# Aneis de Saturno: perfis radiais (13177 valores, passo de 5 km, de 74510 a 140390 km do centro)
get saturn_rings_bjj_color.txt            "$BJJ/s_rings/sat_rings_color.txt"
get saturn_rings_bjj_transparency.txt     "$BJJ/s_rings/transparency.txt"
get saturn_rings_bjj_backscattered.txt    "$BJJ/s_rings/backscattered.txt"
get saturn_rings_bjj_forwardscattered.txt "$BJJ/s_rings/forwardscattered.txt"
get saturn_rings_bjj_unlitside.txt        "$BJJ/s_rings/unlitside.txt"
get saturn_rings_bjj_color.png            "$BJJ/s_rings/sat_ring_color.png"
get saturn_rings_bjj_transparency.png     "$BJJ/s_rings/transparency.png"

# ---------------------------------------------------------------------------
# 2. Modelos de forma dos corpos irregulares (coordenadas em km)
# ---------------------------------------------------------------------------
# Dimorphos: PDS Small Bodies Node, pacote DART shape model, modelo v004 (OBJ)
DART="https://pdssbn.astro.umd.edu/holdings/pds4-dart_shapemodel:data_derived_dimorphos_model_v004-v1.0"
get dimorphos_g_0972mm_spc_obj_v004.obj "$DART/dimorphos_g_0972mm_spc_obj_0000n00000_v004.obj"
get dimorphos_g_0972mm_spc_obj_v004.xml "$DART/dimorphos_g_0972mm_spc_obj_0000n00000_v004.xml"
get dimorphos_g_0487mm_spc_obj_v004.obj "$DART/dimorphos_g_0487mm_spc_obj_0000n00000_v004.obj"
# Bennu: PDS SBN (PSI), modelo OSIRIS-REx convertido para OBJ pelo proprio SBN
get bennu_orex_sbn.obj "https://sbn.psi.edu/pds/shape-models/files/bennu/orex/bennu.orex.obj"
# 67P: PDS SBN, RO-C-MULTI-5-67P-SHAPE-V2.0, modelo SHAP5 (Jorda et al. 2016), em VRML
CG="https://pdssbn.astro.umd.edu/holdings/ro-c-multi-5-67p-shape-v2.0/data/triplate/spc_lam_psi/shap5"
get 67p_cg_spc_shap5_199k_cart.wrl "$CG/cg_spc_shap5_199k_cart.wrl"
get 67p_cg_spc_shap5_199k_cart.lbl "$CG/cg_spc_shap5_199k_cart.lbl"
get 67p_cg_spc_shap5_384k_cart.wrl "$CG/cg_spc_shap5_384k_cart.wrl"
# 67P: modelo SHAP2 (MSPCD, LAM) ja em OBJ, 1,3 milhao de faces
get 67p_cg_mspcd_shap2_001m_cart.obj "https://sbn.psi.edu/pds/shape-models/files/67P/cg_mspcd_shap2_001m_cart.obj"
# Eros: PDS SBN (PSI), modelo de Gaskell (NEAR MSI), 49 mil e 3,1 milhoes de faces
get eros_gaskell_ver64q.obj  "https://sbn.psi.edu/pds/shape-models/files/eros/ver64q.tab.obj"
get eros_gaskell_ver512q.obj "https://sbn.psi.edu/pds/shape-models/files/eros/ver512q.tab.obj"

# ---------------------------------------------------------------------------
# 3. Fotografias de sonda (corpo inteiro contra o espaco)
# ---------------------------------------------------------------------------
get dimorphos_draco_11s_before_impact.png "https://www.nasa.gov/wp-content/uploads/2022/09/all_dimorphos_dart_0401930040_12262_01_iof_imagedisplay-final.png"
get bennu_polycam_mosaic_20181202.png     "https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/b/bennu_dec10.png"
get 67p_navcam_20150131_mosaic.jpg        "https://media.esa.int/legacy/web/images/esa_multimedia/images/2015/02/comet_on_31_january_2015_navcam/15241934-1-eng-GB/Comet_on_31_January_2015_NavCam.jpg"
get 67p_navcam_20150314.jpg               "https://media.esa.int/legacy/web/images/esa_multimedia/images/2015/03/comet_on_14_march_2015_navcam/15315085-1-eng-GB/Comet_on_14_March_2015_NavCam.jpg"
get eros_near_PIA02923.jpg                "https://images-assets.nasa.gov/image/PIA02923/PIA02923~orig.jpg"
get eros_near_PIA02467.jpg                "https://images-assets.nasa.gov/image/PIA02467/PIA02467~orig.jpg"

# ---------------------------------------------------------------------------
# 4. Derivado local: 67P de VRML (IndexedFaceSet) para OBJ, sem alterar a geometria.
#    So le texto do arquivo baixado; nada dele e executado.
# ---------------------------------------------------------------------------
PY="../../../.venv/bin/python"
for base in 67p_cg_spc_shap5_199k_cart 67p_cg_spc_shap5_384k_cart; do
  if [ -s "$base.wrl" ] && [ ! -s "$base.obj" ]; then
    "$PY" -I - "$base.wrl" "$base.obj" <<'PYEOF' && echo "ok (convertido) $base.obj" || echo "FALHOU conversao $base"
import re, sys
src, dst = sys.argv[1], sys.argv[2]
t = re.sub(r'#[^\n]*', '', open(src, 'r', errors='replace').read())
pts = re.search(r'point\s*\[(.*?)\]', t, re.S).group(1).replace(',', ' ').split()
idx = re.search(r'coordIndex\s*\[(.*?)\]', t, re.S).group(1).replace(',', ' ').split()
assert len(pts) % 3 == 0 and len(idx) % 4 == 0 and all(i == '-1' for i in idx[3::4])
with open(dst + '.part', 'w') as f:
    f.write('# 67P/Churyumov-Gerasimenko, modelo SHAP5 (RO-C-MULTI-5-67P-SHAPE-V2.0), convertido de %s\n' % src)
    f.write('# unidade: km; vertices=%d faces=%d\n' % (len(pts) // 3, len(idx) // 4))
    for i in range(0, len(pts), 3):
        f.write('v %s %s %s\n' % (pts[i], pts[i + 1], pts[i + 2]))
    for i in range(0, len(idx), 4):
        f.write('f %d %d %d\n' % (int(idx[i]) + 1, int(idx[i + 1]) + 1, int(idx[i + 2]) + 1))
import os
os.replace(dst + '.part', dst)
PYEOF
  fi
done
echo DONE
