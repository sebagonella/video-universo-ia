"""Confere o vídeo final quadro a quadro.
uso: .venv/bin/python -I tools/validar_video.py video.mp4 [pasta_de_revisao=out/revisao]

1. Brilho médio (YAVG) de todos os quadros: acusa quadro quase branco, quase preto ou salto brusco
   de brilho entre quadros vizinhos (sinal de contexto gráfico perdido ou emenda errada).
2. Compara o quadro de cada corpo com o quadro de revisão de mesmo número (fNNNNN.jpg).
Sai com código 1 se achar algum problema."""
import glob, os, re, subprocess, sys, tempfile
from PIL import Image, ImageChops, ImageStat

video = sys.argv[1]
rev_dir = sys.argv[2] if len(sys.argv) > 2 else 'out/revisao'
BRANCO, PRETO, SALTO, DIF_MAX = 150.0, 3.0, 10.0, 8.0
problemas = []

out = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-vf',
                      'signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-an', '-f', 'null', '-'],
                     capture_output=True, text=True, check=True).stdout
y = [float(m) for m in re.findall(r'YAVG=([0-9.]+)', out)]
print(f'{len(y)} quadros lidos; brilho médio mín {min(y):.1f}, máx {max(y):.1f}')
brancos = [i for i, v in enumerate(y) if v > BRANCO]
pretos = [i for i, v in enumerate(y) if v < PRETO]
saltos = [(i, y[i - 1], y[i]) for i in range(1, len(y)) if abs(y[i] - y[i - 1]) > SALTO]
if brancos: problemas.append(f'{len(brancos)} quadros quase brancos (primeiro: {brancos[0]})')
if pretos: problemas.append(f'{len(pretos)} quadros quase pretos (primeiro: {pretos[0]})')
if saltos: problemas.append('saltos de brilho em: ' + ', '.join(f'{i} ({a:.0f}→{b:.0f})' for i, a, b in saltos[:10]))
maior = max(range(1, len(y)), key=lambda i: abs(y[i] - y[i - 1]))
print(f'maior variação entre quadros vizinhos: {abs(y[maior] - y[maior - 1]):.2f} no quadro {maior}')

rev = sorted(glob.glob(os.path.join(rev_dir, 'f*.jpg')))
nums = [int(re.search(r'f(\d+)\.jpg', r).group(1)) for r in rev]
if rev:
    with tempfile.TemporaryDirectory() as tmp:
        sel = '+'.join(f'eq(n\\,{n})' for n in nums)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-vf', f"select='{sel}'", '-vsync', '0', '-q:v', '2',
                        os.path.join(tmp, 'v%03d.jpg')], check=True)
        vid = sorted(glob.glob(os.path.join(tmp, 'v*.jpg')))
        if len(vid) != len(rev): problemas.append(f'extraí {len(vid)} quadros, esperava {len(rev)}')
        pior = (0, None)
        for n, r, v in zip(nums, rev, vid):
            a = Image.open(r).convert('RGB'); b = Image.open(v).convert('RGB')
            if a.size != b.size: b = b.resize(a.size, Image.LANCZOS)
            d = sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3
            if d > pior[0]: pior = (d, n)
            if d > DIF_MAX: problemas.append(f'quadro {n} difere do quadro de revisão (diferença média {d:.1f})')
        print(f'{len(vid)} quadros comparados com a revisão; maior diferença média {pior[0]:.2f} (quadro {pior[1]})')

if problemas:
    print('PROBLEMAS:'); [print(' -', p) for p in problemas]; sys.exit(1)
print('sem problemas')
