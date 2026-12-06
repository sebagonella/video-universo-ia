"""Converte um modelo de forma (OBJ) em binário para o renderizador.
uso: .venv/bin/python -I tools/prep_mesh.py entrada.obj assets/mesh/nome --unit km|m [--scale f]
Saída: nome.pos.bin (float32 xyz, em km), nome.idx.bin (uint32), nome.json (metadados).
O arquivo de entrada é tratado só como dados (vértices 'v' e faces 'f')."""
import sys, json, argparse
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('dst'); ap.add_argument('--unit', default='km'); ap.add_argument('--scale', type=float, default=1.0)
a = ap.parse_args()
vs, fs = [], []
with open(a.src, 'r', errors='replace') as f:
    for line in f:
        line = line.lstrip()
        if line.startswith('v '):
            p = line.split(); vs.append((float(p[1]), float(p[2]), float(p[3])))
        elif line.startswith('f '):
            p = [int(t.split('/')[0]) for t in line.split()[1:]]
            for k in range(1, len(p) - 1): fs.append((p[0] - 1, p[k] - 1, p[k + 1] - 1))
v = np.array(vs, dtype=np.float64) * (0.001 if a.unit == 'm' else 1.0) * a.scale
f = np.array(fs, dtype=np.int64)
# solda vértices repetidos (os modelos em faces de cubo repetem as arestas): sem isso as normais
# ficam com costuras visíveis
u, inv = np.unique(np.round(v, 7), axis=0, return_inverse=True)
nrep = len(v) - len(u)
f = inv.reshape(-1)[f]
f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])].astype(np.uint32)
v = u
ext = v.max(0) - v.min(0)
rmax = float(np.sqrt((v ** 2).sum(1)).max())
# volume (para conferir com o diâmetro médio publicado)
t = v[f]; vol = float(abs(np.einsum('ij,ij->i', t[:, 0], np.cross(t[:, 1], t[:, 2])).sum()) / 6.0)
v.astype(np.float32).tofile(a.dst + '.pos.bin'); f.tofile(a.dst + '.idx.bin')
meta = dict(kmPerUnit=1.0, rmaxUnits=rmax, weldedVerts=int(nrep), nVerts=len(v), nFaces=len(f), extentKm=[float(x) for x in ext], volumeKm3=vol, diamVolEqKm=float((6 * vol / np.pi) ** (1 / 3)))
json.dump(meta, open(a.dst + '.json', 'w'), indent=1)
print(json.dumps(meta))
