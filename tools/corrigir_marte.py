"""Corrige a cor do mosaico da Viking (assets/tex/mars.jpg -> assets/tex/mars_v2.jpg).
No mosaico, o canal azul é quase constante (~0,27) em qualquer brilho, e as regiões escuras
(Syrtis Major, Acidalia...) saem azuladas, o que não acontece em fotos de cor real de Marte (Hubble,
Rosetta OSIRIS, Emirates Mars Mission): lá as regiões escuras são cinza-amarronzadas.
A correção mantém o brilho de cada pixel (todo o detalhe do mosaico) e troca só a cromaticidade por
uma que depende do brilho, do marrom-escuro ao laranja-claro, preservando 35% da variação original
de vermelho/verde. As calotas polares (claras e pouco saturadas) ficam brancas.
uso: .venv/bin/python -I tools/corrigir_marte.py"""
import numpy as np
from PIL import Image
a = np.asarray(Image.open('assets/tex/mars.jpg').convert('RGB')).astype(np.float64) / 255.0
lin = a ** 2.2                                                       # aproximação de sRGB -> linear
Y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
# cromaticidade-alvo (r:g:b em linear), escura -> clara
escura = np.array([1.75, 1.0, 0.62]); clara = np.array([2.55, 1.0, 0.42])
L = a.mean(2)
k = np.clip((L - 0.20) / (0.48 - 0.20), 0, 1)[..., None]; k = k * k * (3 - 2 * k)
alvo = escura * (1 - k) + clara * k
# parte da variação original vermelho/verde (corrige só o excesso de azul)
rg = np.clip(lin[..., 0] / np.maximum(lin[..., 1], 1e-4), 0.8, 4.0)
alvo[..., 0] = alvo[..., 0] * 0.65 + rg * 0.35 * (alvo[..., 0] / alvo[..., 0].mean())
novo = alvo * (Y / (0.2126 * alvo[..., 0] + 0.7152 * alvo[..., 1] + 0.0722 * alvo[..., 2]))[..., None]
# calotas: claras e pouco saturadas -> branco levemente quente
sat = a.max(2) - a.min(2)
cal = np.clip((L - 0.55) / 0.15, 0, 1) * np.clip((0.25 - sat) / 0.12, 0, 1)
branco = Y[..., None] * np.array([1.02, 1.0, 0.97])
novo = novo * (1 - cal[..., None]) + branco * cal[..., None]
out = np.clip(novo, 0, 1) ** (1 / 2.2)
Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save('assets/tex/mars_v2.jpg', quality=94)
m = (np.abs(np.arange(a.shape[0]) - a.shape[0] / 2) < a.shape[0] * 0.3)[:, None]
for lo, hi in [(0, 0.25), (0.25, 0.35), (0.35, 0.45), (0.45, 0.6)]:
    s = (L >= lo) & (L < hi) & m
    print(f'brilho {lo}-{hi}: antes {np.round(a[s].mean(0), 3)} depois {np.round(out[s].mean(0), 3)}')
