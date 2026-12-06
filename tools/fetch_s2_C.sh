#!/usr/bin/env bash
# Etapa 2, bloco C (galaxias e grandes estruturas): baixa imagens e tabelas para assets/raw/s2/.
# Licencas, creditos, campo de visao e escala de cada arquivo: assets/raw/s2/MANIFEST-C.md
# Todo download tem limite de tempo. Arquivos ja presentes nao sao baixados de novo.
# Executado em 2026-11-23. Uso: bash tools/fetch_s2_C.sh
# Os hosts *.gsfc.nasa.gov costumam dar timeout nesta rede: para eles ha um fallback pelo
# Wayback Machine (sufixo id_ = bytes originais).
set -u
cd "$(dirname "$0")/../assets/raw/s2"
UA="Mozilla/5.0 (X11; Linux x86_64)"
WB="https://web.archive.org/web"
get() { # nome url [url-alternativa]
  local out="$1"; shift
  if [ -s "$out" ]; then echo "ok (ja existe) $out"; return 0; fi
  local url
  for url in "$@"; do
    echo ">> $out <- $url"
    if curl -fL --retry 3 --retry-delay 5 --connect-timeout 20 --max-time 1500 -A "$UA" -o "$out.part" "$url"; then
      mv "$out.part" "$out"; echo "ok $out $(stat -c%s "$out") bytes"; return 0
    fi
    rm -f "$out.part"
  done
  echo "FALHOU $out"; return 1
}

# --- Omega Centauri: VST/OmegaCAM (ESO, CC BY 4.0), 14540 x 14540 px, 50,88' x 50,88'
get omegacen_eso1119b_large.jpg "https://cdn.eso.org/images/large/eso1119b.jpg"

# --- JADES-GS-z14-0: JWST/NIRCam, campo JADES (GOODS-South); jades4 = com destaque anotado, jades5 = campo limpo
#     (ESA/Webb, CC BY 4.0). Escala medida com estrelas do Gaia DR3: 0,0300"/px, norte 37,9 graus a direita da vertical.
get jades_z14_esawebb_jades4_large.jpg "https://cdn.esawebb.org/archives/images/large/jades4.jpg"
get jades_z14_esawebb_jades5_large.jpg "https://cdn.esawebb.org/archives/images/large/jades5.jpg"

# --- Grande Nuvem de Magalhaes: SMASH/DECam (NOIRLab, CC BY 4.0), 6737 x 6536 px, 561,00' x 544,26'
get lmc_noirlab2030a_large.jpg "https://storage.noirlab.edu/media/archives/images/large/noirlab2030a.jpg"

# --- Via Lactea: concepcao artistica de R. Hurt (NASA/JPL-Caltech), sem e com anotacoes
get milkyway_PIA10748_orig.jpg "https://images-assets.nasa.gov/image/PIA10748/PIA10748~orig.jpg"
#     TIFF sem compressao (o JPEG acima, de 2 MB, tem artefatos) e a versao anotada (fig1), que traz a regua de distancias
PJ="https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia10/pia10748"
get milkyway_PIA10748.tif "$PJ/PIA10748.tif"
get milkyway_PIA10748_fig1_annotated.jpg "$PJ/figures/PIA10748_fig1.jpg"

# --- Andromeda (M31): GALEX ultravioleta (NASA/JPL-Caltech), WISE infravermelho (NASA/JPL-Caltech/UCLA),
#     mosaico Hubble PHAT+PHAST 2025 (NASA, ESA, B. Williams)
get m31_galex_PIA15416_orig.jpg "https://images-assets.nasa.gov/image/PIA15416/PIA15416~orig.jpg"
get m31_wise_PIA12832_orig.jpg "https://images-assets.nasa.gov/image/PIA12832/PIA12832~orig.jpg"
get m31_hubble_heic2501a_pub10k.tif "https://esahubble.org/media/archives/images/publicationtiff10k/heic2501a.tif"

# --- Aglomerado de Virgem: Rubin Observatory "first look" (CC BY 4.0), 326,38' x 171,74'
get virgo_rubin_noirlab2521a_pubjpg.jpg "https://storage.noirlab.edu/media/archives/images/publicationjpg/noirlab2521a.jpg"
get virgo_rubin_noirlab2521a_pub10k.tif "https://storage.noirlab.edu/media/archives/images/publicationtiff10k/noirlab2521a.tif"

# --- Universo observavel: mapa de todo o ceu da radiacao cosmica de fundo, WMAP 9 anos (ILC), projecao Mollweide
#     map.gsfc.nasa.gov passou a redirecionar para science.nasa.gov em 2025; a imagem original vem do Wayback.
get cmb_wmap9_ilc_moll4096.png "$WB/20250821042338id_/https://map.gsfc.nasa.gov/media/121238/ilc_9yr_moll4096.png"
#     Mesmo mapa em dados (HEALPix Nside=512, ordenacao NESTED, coordenadas galacticas, mK), para reprojetar
get cmb_wmap9_ilc_healpix_v5.fits "https://lambda.gsfc.nasa.gov/data/map/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits" \
    "$WB/2id_/https://lambda.gsfc.nasa.gov/data/map/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits"

# --- Tabelas para os diagramas (VizieR, espelho do CfA; o servidor de Estrasburgo da timeout nesta rede)
VZ="https://vizier.cfa.harvard.edu/viz-bin/asu-tsv"
getvz() { # nome url : como get, mas confere se veio uma tabela (o espelho as vezes responde "no connection")
  local out="$1" url="$2" n
  for n in 1 2 3 4; do
    get "$out" "$url" || return 1
    if grep -q '^---' "$out" && ! grep -q 'no connection' "$out"; then return 0; fi
    echo "resposta sem tabela (tentativa $n), repetindo: $out"; rm -f "$out"; sleep 10
  done
  echo "FALHOU $out"; return 1
}
tsv2csv() { # entrada.tsv saida.csv : tira comentarios, linha de unidades e a regua do TSV do VizieR
  [ -s "$1" ] || { echo "FALHOU (sem TSV) $2"; return 1; }
  python3 -I -c '
import csv, sys
rows = [l.rstrip("\n").split("\t") for l in open(sys.argv[1], encoding="utf-8") if l.strip() and not l.startswith("#")]
head, data = rows[0], [r for r in rows[3:] if len(r) == len(rows[0])]
with open(sys.argv[2], "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f); w.writerow([h.strip() for h in head]); w.writerows([[c.strip() for c in r] for r in data])
print("csv", sys.argv[2], len(data), "linhas")
' "$1" "$2"
}
# (i) Grupo Local e vizinhanca ate 3 Mpc: McConnachie 2012 (AJ 144, 4), VizieR J/AJ/144/4
getvz localgroup_mcconnachie2012_vizier.tsv "$VZ?-source=J/AJ/144/4/catalog&-out.max=unlimited&-out=SubG,n_Name,Name,OName,MType,_RAJ2000,_DEJ2000,GLON,GLAT,(m-M),E_(m-M),e_(m-M),D,E_D,e_D,HRV,D(MW),D(M31),D(LG),Vmag,VMag,R1,R2"
tsv2csv localgroup_mcconnachie2012_vizier.tsv localgroup_mcconnachie2012.csv
#     compilacao atualizada pelo autor (janeiro de 2021), tabela FITS binaria
get localgroup_mcconnachie_NearbyGalaxies_Jan2021_PUBLIC.fits "https://www.cadc-ccda.hia-iha.nrc-cnrc.gc.ca/files/vault/PANDAS/NearbyGals/NearbyGalaxies_Jan2021_PUBLIC.fits"
# (ii) 2MRS, Huchra et al. 2012 (ApJS 199, 26), VizieR J/ApJS/199/26/table3 (catalogo principal)
getvz lss_2mrs_huchra2012_vizier.tsv "$VZ?-source=J/ApJS/199/26/table3&-out.max=unlimited&-out=ID,RAJ2000,DEJ2000,GLON,GLAT,Kcmag,cz,e_cz,type,CAT"
tsv2csv lss_2mrs_huchra2012_vizier.tsv lss_2mrs_huchra2012.csv
# (iii) Quipu e as outras 4 superestruturas: 185 aglomerados, Boehringer et al. 2025 (A&A 695, A59), VizieR J/A+A/695/A59
getvz quipu_boehringer2025_clusters_vizier.tsv "$VZ?-source=J/A%2BA/695/A59/clusters&-out.max=unlimited&-out=Name,SSID,RAJ2000,DEJ2000,z,LX500,M200"
tsv2csv quipu_boehringer2025_clusters_vizier.tsv quipu_boehringer2025_clusters.csv

# --- IC 1101 (galaxia central do aglomerado Abell 2029), RA 227,7338 Dec +5,7447 (J2000)
#     Hubble WFPC2 F702W+F450W, composicao de cor do Hubble Legacy Archive (programa 6228); 0,1"/px, norte para cima
get ic1101_hst_wfpc2_hla_color.jpg "https://hla.stsci.edu/cgi-bin/fitscut.cgi?red=hst_06228_03_wfpc2_f702w_wf&blue=hst_06228_03_wfpc2_f450w_wf&size=ALL&format=jpeg&config=ops&autoscale=99.5&asinh=1"
#     DESI Legacy Imaging Surveys DR9 (g, r, z; CC BY 4.0), norte para cima, leste a esquerda:
#     0,262"/px (campo de 13,1') e 0,524"/px (campo de 26,2'). O recorte do SDSS foi testado e descartado
#     (emenda de fundo de ceu em cima da galaxia); a camada ls-dr10 tambem (cobertura desigual de filtros).
LS="https://www.legacysurvey.org/viewer/jpeg-cutout?ra=227.7338&dec=5.7447&layer=ls-dr9"
get ic1101_legacysurvey_dr9_0262.jpg "$LS&pixscale=0.262&size=3000"
get ic1101_legacysurvey_dr9_0524.jpg "$LS&pixscale=0.524&size=3000"

# --- MoM-z14 (z = 14,44; recordista de distancia desde 2025), caso substitua JADES-GS-z14-0: JWST/NIRCam, campo COSMOS
#     a = com destaque anotado, b = com bussola (sem barra de escala) e legenda de filtros, c = campo limpo
#     (ESA/Webb, CC BY 4.0). Escala medida com estrelas do Gaia DR3: 0,0400"/px, norte para a esquerda.
get momz14_esawebb_weic2603a_large.jpg "https://cdn.esawebb.org/archives/images/large/weic2603a.jpg"
get momz14_esawebb_weic2603b_compass_large.jpg "https://cdn.esawebb.org/archives/images/large/weic2603b.jpg"
get momz14_esawebb_weic2603c_clean_large.jpg "https://cdn.esawebb.org/archives/images/large/weic2603c.jpg"

# --- Conversao da tabela FITS binaria de McConnachie (jan/2021) para CSV, sem dependencias (so leitura de bytes).
#     Acrescenta RA_deg, Dec_deg (graus decimais, J2000) e D_kpc = 10^(dmod/5 + 1) / 1000.
#     Valores ausentes ficam como no original (99.99, 999.9, 9.999 etc.).
python3 -I -c '
import csv, struct, sys
f = open(sys.argv[1], "rb").read()
def header(pos):
    h = {}
    while True:
        blk = f[pos:pos + 2880]; pos += 2880; end = False
        for i in range(0, 2880, 80):
            c = blk[i:i + 80].decode("ascii", "replace")
            if c.strip() == "END": end = True
            elif c[8:10] == "= ": h[c[:8].strip()] = c[10:].split("/")[0].strip().strip(chr(39)).strip()
        if end: return h, pos
h0, pos = header(0)
pos += (int(h0.get("NAXIS1", 0)) * (int(h0.get("NAXIS", 0)) > 0) + 2879) // 2880 * 2880
h, pos = header(pos)
assert h.get("XTENSION") == "BINTABLE", h
n, rowlen, nf = int(h["NAXIS2"]), int(h["NAXIS1"]), int(h["TFIELDS"])
names = [h["TTYPE%d" % i] for i in range(1, nf + 1)]; forms = [h["TFORM%d" % i] for i in range(1, nf + 1)]
names = ["FeH" if x.startswith("[Fe") else x for x in names]
fmt = ">" + "".join({"A": "%ss", "E": "%sf", "I": "%sh", "D": "%sd", "J": "%si"}[t[-1]] % (t[:-1] or "") for t in forms)
assert struct.calcsize(fmt) == rowlen, (fmt, rowlen)
def sex(s, hours):
    p = s.replace(":", " ").split(); sign = -1 if p[0].startswith("-") else 1
    v = abs(float(p[0])) + float(p[1]) / 60 + float(p[2]) / 3600
    return round(sign * v * (15 if hours else 1), 5)
with open(sys.argv[2], "w", newline="", encoding="utf-8") as out:
    w = csv.writer(out); w.writerow(names[:3] + ["RA_deg", "Dec_deg", "D_kpc"] + names[3:])
    for k in range(n):
        r = [x.decode("ascii", "replace").strip() if isinstance(x, bytes) else (x if isinstance(x, int) else float("%.6g" % x)) for x in struct.unpack(fmt, f[pos + k * rowlen: pos + (k + 1) * rowlen])]
        dmod = r[names.index("dmod")]
        w.writerow(r[:3] + [sex(r[1], True), sex(r[2], False), round(10 ** (dmod / 5 + 1) / 1000, 1) if dmod < 90 else ""] + r[3:])
print("csv", sys.argv[2], n, "linhas")
' localgroup_mcconnachie_NearbyGalaxies_Jan2021_PUBLIC.fits localgroup_mcconnachie_jan2021.csv

echo DONE
