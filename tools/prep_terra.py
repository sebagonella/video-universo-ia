"""Texturas da Terra em 8192 x 4096 (fase 7: a Terra que enche a tela no fim do mergulho; vale também para a Terra da fila).

Fontes (assets/raw):
  s3/world.200412.3x21600x10800.jpg        NASA Blue Marble Next Generation, dezembro de 2004, sem relevo sombreado
                                           e sem batimetria: o oceano tem a cor real (azul-marinho, águas rasas turquesa)
  s3/gebco_08_rev_elev_21600x10800.jpg     GEBCO 2008 (via NASA Visible Earth), altitude em cinza: ~25,5 m por nível
                                           (Altiplano 3.800 m = 149, platô do Tibete ~5.000 m = 195, satura em ~6.500 m)
  earth_clouds_8192.tif                    nuvens do Blue Marble (um dia)
  earth_night_3km.jpg                      NASA Black Marble 2016 (luzes noturnas), 13500 x 6750

Saídas (assets/tex):
  earth_day8k.jpg      cor da superfície; lagos que vêm quase pretos no Blue Marble recebem a cor da água profunda
  earth_aux8k.png      R, G: inclinação do relevo para leste e para norte (×6, centrado em 127,5); B: água (255) ou terra (0)
  earth_clouds8k.jpg   nuvens (cinza)
  earth_night8k.jpg    luzes noturnas

Rodar: .venv/bin/python -I tools/prep_terra.py
"""
import os
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'assets', 'raw'); TEX = os.path.join(ROOT, 'assets', 'tex')
W, H = 8192, 4096
M_POR_NIVEL = 25.5          # altitude do GEBCO em cinza → metros (calibrado em planaltos conhecidos)
K_SLOPE = 6.0               # codificação da inclinação: ±1/6 cabe em 0..255
AGUA = np.array([2, 6, 19], np.float32)   # cor mediana do oceano profundo no próprio Blue Marble

# --- cor e máscara de água (na resolução da fonte, depois reduzidas) ---
day = np.asarray(Image.open(os.path.join(RAW, 's3', 'world.200412.3x21600x10800.jpg')).convert('RGB'))
el = np.asarray(Image.open(os.path.join(RAW, 's3', 'gebco_08_rev_elev_21600x10800.jpg')).convert('L'))
r, g, b = (day[..., i].astype(np.int16) for i in range(3))
soma = r + g + b
oceano = (el == 0) & (b > r + 4) & (b * 4 >= g * 3)          # mar aberto e águas rasas (turquesa): azul acima do vermelho
lago = (soma < 24) & (b >= r)                                  # lagos: quase pretos no Blue Marble
agua = oceano | lago
print(f'água: {agua.mean():.3f} (oceano {oceano.mean():.3f}, lagos escuros {(lago & ~oceano).mean():.4f})')
fix = lago & ~oceano
day = day.copy(); day[fix] = AGUA.astype(np.uint8)
Image.fromarray(day).resize((W, H), Image.LANCZOS).save(os.path.join(TEX, 'earth_day8k.jpg'), quality=95, subsampling=0)
mask = np.asarray(Image.fromarray((agua * 255).astype(np.uint8)).resize((W, H), Image.BOX))
del day, r, g, b, soma, oceano, lago, agua, fix

# --- relevo: inclinações a partir da altitude (só em terra; o mar fica plano) ---
h = np.asarray(Image.fromarray(el.astype(np.float32) * M_POR_NIVEL, mode='F').resize((W, H), Image.BOX)).astype(np.float64)
del el
R = 6371000.0
lat = (0.5 - (np.arange(H) + 0.5) / H) * np.pi
dlon = 2 * np.pi / W; dlat = np.pi / H
coslat = np.maximum(np.cos(lat), 0.02)[:, None]
dhe = (np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)) / (2 * R * coslat * dlon)
hn = np.vstack([h[:1], h, h[-1:]])
dhn = (hn[:-2] - hn[2:]) / (2 * R * dlat)
print('inclinação p50/p99/max:', np.percentile(np.abs(dhe), 50).round(4), np.percentile(np.abs(dhe), 99).round(4), np.abs(dhe).max().round(3))
enc = lambda s: np.clip(np.round(127.5 + 127.5 * np.clip(s * K_SLOPE, -1, 1)), 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([enc(dhe), enc(dhn), mask])).save(os.path.join(TEX, 'earth_aux8k.png'), optimize=False)
del h, hn, dhe, dhn

# --- nuvens e luzes ---
Image.open(os.path.join(RAW, 'earth_clouds_8192.tif')).convert('L').resize((W, H), Image.LANCZOS) \
    .save(os.path.join(TEX, 'earth_clouds8k.jpg'), quality=94)
Image.open(os.path.join(RAW, 'earth_night_3km.jpg')).convert('RGB').resize((W, H), Image.LANCZOS) \
    .save(os.path.join(TEX, 'earth_night8k.jpg'), quality=93)
for f in ['earth_day8k.jpg', 'earth_aux8k.png', 'earth_clouds8k.jpg', 'earth_night8k.jpg']:
    print(f, os.path.getsize(os.path.join(TEX, f)) // 1024, 'KB')
