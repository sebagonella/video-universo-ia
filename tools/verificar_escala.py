"""Confere a escala na imagem final.
Para o quadro do meio da apresentação de cada corpo, compara a borda direita esperada (calculada só a
partir dos raios reais e da posição na fila) com a borda medida na imagem (ponto de meio brilho
da queda no limbo), para o corpo em foco e para o corpo anterior.
Só mede corpos de borda nítida (esferas e elipsoides). Fotografias, diagramas, malhas e o
planeta com anéis ficam de fora.

uso:
  node render.mjs --geom out/verif/geom.json
  node render.mjs --stills $(.venv/bin/python -I tools/verificar_escala.py --frames out/verif/geom.json) --outdir out/verif
  .venv/bin/python -I tools/verificar_escala.py out/verif/geom.json out/verif
"""
import sys, json, math, os
import numpy as np
from PIL import Image

SHARP = {'rocky', 'gas', 'earth', 'star', 'exo', 'emissive'}

if sys.argv[1] == '--frames':
    print(','.join(str(g['frame']) for g in json.load(open(sys.argv[2]))))
    sys.exit(0)

geom = json.load(open(sys.argv[1])); d = sys.argv[2]

def half_width(b):
    """meia-largura do contorno na linha horizontal que passa pelo centro (elipsoide achatado inclinado)"""
    a, c = b['r'], math.sqrt((b['rp'] * math.cos(b['inc'])) ** 2 + (b['r'] * math.sin(b['inc'])) ** 2)
    th = -b['roll']
    return a * c / math.sqrt((c * math.cos(th)) ** 2 + (a * math.sin(th)) ** 2)

def measure(row, xr):
    a = int(round(xr)) - 10
    if a < 2 or a + 20 >= len(row): return None
    w = row[a:a + 20]; g = w[1:] - w[:-1]; k = int(np.argmin(g))
    if g[k] > -6: return None                      # sem contraste suficiente (lado escuro ou corpo fora do quadro)
    hi = w[max(k - 1, 0)]; lo = w[min(k + 2, len(w) - 1)]; mid = (hi + lo) / 2; j = max(k - 1, 0)
    while j < len(w) - 1 and w[j + 1] > mid: j += 1
    return a + j + (w[j] - mid) / max(w[j] - w[j + 1], 1e-6) + 0.5

devs = []
for g in geom:
    f = os.path.join(d, 'f%05d.png' % g['frame'])
    if not os.path.exists(f): continue
    img = np.asarray(Image.open(f).convert('RGB')).astype(np.float64).max(axis=2)
    S = img.shape[1] / 1920.0           # a geometria vem em pixels do palco (1920 × 1080); o quadro tem a resolução de saída
    for role in ('focus', 'prev'):
        b = g[role]
        if not b: continue
        b = dict(b, x=b['x'] * S, y=b['y'] * S, r=b['r'] * S, rp=b['rp'] * S)
        if b['kind'] not in SHARP or b['r'] < 4: continue
        y = int(round(b['y'])); row = img[y - 3:y + 4].mean(axis=0)
        xr = b['x'] + half_width(b)
        xe = measure(row, xr)
        if xe is None: print(f"quadro {g['frame']:5d}  {b['id']:12s} ({role:5s}) raio esperado {b['r']:8.2f} px | borda sem contraste para medir"); continue
        devs.append(xe - xr)
        print(f"quadro {g['frame']:5d}  {b['id']:12s} ({role:5s}) raio esperado {b['r']:8.2f} px | borda esperada {xr:8.2f}  medida {xe:8.2f}  desvio {xe - xr:+.2f} px")
if devs:
    devs = np.array(devs)
    print(f"\n{len(devs)} bordas medidas · desvio médio {devs.mean():+.2f} px · maior desvio {np.abs(devs).max():.2f} px")
