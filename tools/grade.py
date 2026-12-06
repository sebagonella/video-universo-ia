"""Monta uma grade de quadros para conferência visual.
uso: .venv/bin/python -I tools/grade.py saida.jpg colunas largura arq1 arq2 ..."""
import sys
from PIL import Image
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ims = [Image.open(f).convert('RGB') for f in sys.argv[4:]]
ims = [im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) for im in ims]
h = ims[0].height; rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * h))
for i, im in enumerate(ims): sheet.paste(im, ((i % cols) * w, (i // cols) * h))
sheet.save(out, quality=88)
