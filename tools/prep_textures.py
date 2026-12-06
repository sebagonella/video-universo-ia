"""Converte as texturas originais (assets/raw) para o formato usado pelo renderizador (assets/tex).
Rodar com: .venv/bin/python -I tools/prep_textures.py
"""
import os, sys, subprocess
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'assets', 'raw'); TEX = os.path.join(ROOT, 'assets', 'tex')
os.makedirs(TEX, exist_ok=True)
def info(name, im): print(f'{name}: {im.size} {im.mode}')

# Lua: cor (LROC WAC) 4096x2048
im = Image.open(os.path.join(RAW, 'moon_lroc_color_4k.tif')); info('moon color', im)
im.convert('RGB').save(os.path.join(TEX, 'moon_color.jpg'), quality=94)

# Lua: mapa de inclinacoes a partir do LOLA (ldem_16_uint: meio-metro por unidade)
src = 'moon_ldem_16_uint.tif' if os.path.exists(os.path.join(RAW, 'moon_ldem_16_uint.tif')) else 'moon_ldem_4_uint.tif'
im = Image.open(os.path.join(RAW, src)); info('moon dem '+src, im)
h = np.asarray(im).astype(np.float32) * 0.5            # metros
W, H = 4096, 2048
him = Image.fromarray(h, mode='F').resize((W, H), Image.LANCZOS)
h = np.asarray(him).astype(np.float64)
R = 1737400.0
lat = (0.5 - (np.arange(H) + 0.5) / H) * np.pi
dlon = 2 * np.pi / W; dlat = np.pi / H
coslat = np.maximum(np.cos(lat), 0.02)[:, None]
dhe = (np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)) / (2 * R * coslat * dlon)   # inclinacao para leste
hn = np.vstack([h[:1], h, h[-1:]])
dhn = (hn[:-2] - hn[2:]) / (2 * R * dlat)                                           # inclinacao para norte
print('slope p99', np.percentile(np.abs(dhe), 99), np.percentile(np.abs(dhn), 99))
enc = lambda s: np.clip(np.round(127.5 + 127.5 * np.clip(s, -1, 1)), 0, 255).astype(np.uint8)
hh = np.clip((h - h.min()) / (h.max() - h.min()) * 255, 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([enc(dhe), enc(dhn), hh])).save(os.path.join(TEX, 'moon_slopes.png'))

# Terra
im = Image.open(os.path.join(RAW, 'earth_bluemarble_200412_5400.jpg')); info('earth day', im)
im.convert('RGB').save(os.path.join(TEX, 'earth_day.jpg'), quality=95)
im = Image.open(os.path.join(RAW, 'earth_clouds_8192.tif')); info('earth clouds', im)
im.convert('L').resize((4096, 2048), Image.LANCZOS).save(os.path.join(TEX, 'earth_clouds.jpg'), quality=93)
im = Image.open(os.path.join(RAW, 'earth_night_3km.jpg')); info('earth night', im)
im.convert('RGB').resize((4096, 2048), Image.LANCZOS).save(os.path.join(TEX, 'earth_night.jpg'), quality=93)

# Jupiter
im = Image.open(os.path.join(RAW, 'jupiter_PIA07782.jpg')); info('jupiter', im)
im.convert('RGB').save(os.path.join(TEX, 'jupiter_color.jpg'), quality=95)
a = np.asarray(im.convert('RGB')).astype(np.float32)
print('jupiter rows mean (top/bottom 5):', a[:5].mean(axis=(1, 2)).round(1), a[-5:].mean(axis=(1, 2)).round(1))
print('jupiter col means edges:', a[:, :3].mean().round(1), a[:, -3:].mean().round(1))
