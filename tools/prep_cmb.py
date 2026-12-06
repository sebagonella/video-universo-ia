"""Reprojeta o mapa da radiação cósmica de fundo (WMAP 9 anos, ILC, projeção de Mollweide)
para equirretangular, que é o formato usado nas esferas do renderizador.
uso: .venv/bin/python -I tools/prep_cmb.py"""
import numpy as np
from PIL import Image
src = Image.open('assets/raw/s2/cmb_wmap9_ilc_moll4096.png').convert('RGB')
a = np.asarray(src).astype(np.float32)
nonwhite = (a.sum(2) < 740)
ys, xs = np.where(nonwhite)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
print('elipse:', x0, x1, y0, y1, 'imagem', src.size)
W, H = 4096, 2048
lon = (np.arange(W) + 0.5) / W * 2 * np.pi - np.pi
lat = np.pi / 2 - (np.arange(H) + 0.5) / H * np.pi
LON, LAT = np.meshgrid(lon, lat)
th = LAT.copy()
for _ in range(60):
    f = 2 * th + np.sin(2 * th) - np.pi * np.sin(LAT)
    d = 2 + 2 * np.cos(2 * th)
    th -= f / np.maximum(d, 1e-6)
th = np.clip(th, -np.pi / 2, np.pi / 2)
# Mollweide astronômico: longitude cresce para a esquerda
X = -(LON / np.pi) * np.cos(th)          # -1..1
Y = np.sin(th)                           # -1..1
cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 - 1.5, (y1 - y0) / 2 - 1.5
px = np.clip(cx + X * rx, 0, src.width - 1); py = np.clip(cy - Y * ry, 0, src.height - 1)
ix, iy = np.floor(px).astype(int), np.floor(py).astype(int)
ix1, iy1 = np.minimum(ix + 1, src.width - 1), np.minimum(iy + 1, src.height - 1)
fx, fy = (px - ix)[..., None], (py - iy)[..., None]
out = (a[iy, ix] * (1 - fx) + a[iy, ix1] * fx) * (1 - fy) + (a[iy1, ix] * (1 - fx) + a[iy1, ix1] * fx) * fy
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save('assets/tex/cmb.jpg', quality=93)
print('ok assets/tex/cmb.jpg')
