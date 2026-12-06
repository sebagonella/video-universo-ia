"""Dados do mergulho final (do universo de volta à Terra): nuvens de pontos num referencial único,
centrado no Sol, para todas as camadas ficarem nas posições reais umas em relação às outras.

Referencial do mergulho (coordenadas galácticas, Sol na origem):
    x = -y_gal (para a direita na vista de cima),  y = z_gal (polo norte galáctico),  z = -x_gal
Visto do polo norte galáctico, o centro da galáxia fica para cima, como no desenho da Via Láctea
usado no vídeo (src/data.js, corpo 'vialactea', marca 'Sol' em [0, -0,522]).

Saídas (posições em unidades de R de cada camada):
    assets/data/dive_2mrs.json   galáxias do 2MRS até 300 Mpc (Huchra et al. 2012; distância = cz/70)
    assets/data/dive_lg.json     Grupo Local até 1,5 Mpc (McConnachie 2012), com tipo, tamanho e orientação
    assets/data/dive_stars.json  estrelas até 1.500 anos-luz (HYG 4.1: Hipparcos, Yale, Gliese)

uso: .venv/bin/python -I tools/prep_dive.py
"""
import csv, json
import numpy as np

RAW2, RAW3 = 'assets/raw/s2/', 'assets/raw/s3/'
H0 = 70.0
LY_PER_PC = 3.2615638


def gal_xyz(l, b, d):
    l, b = np.radians(l), np.radians(b)
    return np.stack([d * np.cos(b) * np.cos(l), d * np.cos(b) * np.sin(l), d * np.sin(b)], -1)


def to_dive(g):
    g = np.asarray(g, float)
    return np.stack([-g[..., 1], g[..., 2], -g[..., 0]], -1)


def eq_vec(ra, dec):
    ra, dec = np.radians(ra), np.radians(dec)
    return np.array([np.cos(dec) * np.cos(ra), np.cos(dec) * np.sin(ra), np.sin(dec)])


# equatorial (J2000) -> galáctico (matriz da ESA para o Hipparcos, vol. 1, sec. 1.5.3)
EQ2GAL = np.array([[-0.0548755604, -0.8734370902, -0.4838350155],
                   [0.4941094279, -0.4448296300, 0.7469822445],
                   [-0.8676661490, -0.1980763734, 0.4559837762]])


def disk_normal_gal(ra, dec, pa, inc):
    p = eq_vec(ra, dec); rr, dd = np.radians(ra), np.radians(dec)
    north = np.array([-np.sin(dd) * np.cos(rr), -np.sin(dd) * np.sin(rr), np.cos(dd)]); east = np.array([-np.sin(rr), np.cos(rr), 0.0])
    pa, inc = np.radians(pa), np.radians(inc)
    minor = -np.sin(pa) * north + np.cos(pa) * east
    n = np.cos(inc) * (-p) + np.sin(inc) * minor
    return EQ2GAL @ n


def diam_kpc(M, M0=-20.9):
    return 30.0 * 10 ** (-0.4 * 0.35 * (np.asarray(M, float) - M0))


def tipo_2mrs(t):
    t = t.strip()
    try: T = int(t[:2]) if t[:1] == '-' else int(t[:1])
    except ValueError: return 0
    if T <= 0: return 1
    if 1 <= T <= 8: return 2
    return 0 if T == 9 else 3


def r4(a): return [round(float(x), 5) for x in np.asarray(a).ravel()]


def save(name, pos, size, color, marks, extra=None):
    d = dict(n=len(pos), pos=r4(pos), size=[round(float(x), 2) for x in size], color=[round(float(x), 3) for x in np.asarray(color).ravel()], marks=marks)
    if extra: d.update(extra)
    json.dump(d, open(f'assets/data/{name}.json', 'w'))
    print(name, len(pos), 'pontos;', ', '.join(f"{m['t']} {np.round(m['p'], 3).tolist()}" for m in marks))


def mark(t, p, side='r', **kw):
    return dict(t=t, p=[round(float(x), 5) for x in p], side=side, **kw)


# ------------------------------------------------------------------ 2MRS (R = 300 Mpc)
R1 = 300.0
l, b, cz, k, ty = [], [], [], [], []
for r in csv.DictReader(open(RAW2 + 'lss_2mrs_huchra2012.csv')):
    try: v = (float(r['GLON']), float(r['GLAT']), float(r['cz']), float(r['Kcmag']))
    except ValueError: continue
    l.append(v[0]); b.append(v[1]); cz.append(v[2]); k.append(v[3]); ty.append(tipo_2mrs(r['type']))
l, b, cz, k, ty = map(np.array, (l, b, cz, k, ty))
ok = (cz > 250) & (cz / H0 < R1 * 1.05)
l, b, cz, k, ty = l[ok], b[ok], cz[ok], k[ok], ty[ok]
d = cz / H0
Mk = k - 5 * np.log10(d * 1e6 / 10)
q = to_dive(gal_xyz(l, b, d)) / R1
rr = np.linalg.norm(q, axis=1)
edge = np.clip((1.05 - rr) / 0.15, 0, 1)
lum = np.clip(0.9 - 0.25 * (Mk + 24.0), 0.3, 1.3)
size = np.clip(1.0 + 0.7 * (-23.6 - Mk), 1.0, 4.0)
early = (ty == 1) | ((ty == 0) & (Mk < -24.5))
col = np.where(early[:, None], np.array([1.0, 0.86, 0.66]), np.array([0.74, 0.84, 1.0])) * (lum * edge)[:, None]
# névoa fraca de tamanho físico (4 Mpc) em cada galáxia: somadas, revelam filamentos e vazios
hz = np.full(len(q), 100.0 + 4.0 / R1); hc = np.tile([0.62, 0.72, 1.0], (len(q), 1)) * (0.010 * edge)[:, None]
virgo = to_dive(gal_xyz(283.78, 74.49, 16.5)) / R1
# O 2MRS é limitado em brilho aparente: perto de nós ele vê galáxias fracas que não veria longe, e o
# catálogo inteiro faria uma concentração falsa em volta da Via Láctea. Duas camadas:
#   - amostra limitada em volume (só as luminosas, Mk < -23,5, vistas até 300 Mpc): densidade honesta
#     em grande escala, com a névoa que revela filamentos e vazios;
#   - as mais fracas até 120 Mpc, que entram só quando a câmera já está perto (o quadro inteiro cabe
#     dentro desse raio, então a densidade na tela continua uniforme).
MK_LIM = -23.5
br = Mk < MK_LIM
save('dive_2mrs', np.concatenate([q[br], q[br]]), np.concatenate([size[br], hz[br]]), np.concatenate([col[br], hc[br]]),
     [mark('Aglomerado de Virgem', virgo, 'r')], dict(RMpc=R1, MkLim=MK_LIM))
nr = (~br) & (d < 120.0)
edge_n = np.clip((120.0 - d[nr]) / 25.0, 0, 1)
save('dive_2mrs_near', q[nr], size[nr], col[nr] * edge_n[:, None], [], dict(RMpc=R1, dMax=120.0))

# ------------------------------------------------------------------ Grupo Local (R = 1.500 kpc)
R2 = 1500.0
rows = list(csv.DictReader(open(RAW2 + 'localgroup_mcconnachie2012.csv')))
P, S, TY, names = [], [], [], []
for r in rows:
    if r['Name'] == 'The Galaxy': p = gal_xyz(0.0, 0.0, 8.2); M = -20.9
    else:
        if not r['D'] or not r['GLON']: continue
        p = gal_xyz(float(r['GLON']), float(r['GLAT']), float(r['D'])); M = float(r['VMag']) if r['VMag'] else -9.0
        if r['Name'] == 'Andromeda': M = -21.0
    P.append(p); S.append(M); TY.append(r['MType'].strip()); names.append(r['Name'])
P, S = np.array(P), np.array(S)
# a Via Láctea entra no mergulho como o desenho (corpo 'vialactea'), não como ponto
keep = (np.linalg.norm(P, axis=1) < R2 * 1.1) & (np.array(names) != 'The Galaxy')
size = np.clip(1.4 + 0.62 * (-8.0 - S), 1.6, 12.0)
col = np.where((S < -20)[:, None], np.array([1.0, 0.93, 0.80]), np.where((S < -16)[:, None], np.array([0.80, 0.88, 1.0]), np.array([0.62, 0.72, 0.95])))
col = col * np.clip(0.55 + 0.045 * (-8.0 - S), 0.5, 1.25)[:, None]
rs = np.random.default_rng(5)
kind = np.zeros((len(P), 4)); norm = rs.normal(size=(len(P), 3)); norm /= np.linalg.norm(norm, axis=1, keepdims=True)
for j, (nm, t) in enumerate(zip(names, TY)):
    kk = 2 if t.startswith('S') else (3 if 'Irr' in t and 'dSph' not in t else 1)
    D = {'The Galaxy': 30.0, 'Andromeda': 46.0, 'Triangulum': 18.0, 'LMC': 10.0, 'SMC': 6.0}.get(nm, float(diam_kpc(S[j])))
    kind[j] = [kk, D / R2, rs.random(), 0.55 + 0.4 * rs.random()]
ori = {'The Galaxy': np.array([0.0, 0.0, 1.0]),
       'Andromeda': disk_normal_gal(10.6847, 41.2688, 38.0, 77.0),
       'Triangulum': disk_normal_gal(23.4621, 30.6599, 23.0, 56.0),
       'LMC': disk_normal_gal(80.894, -69.756, 170.0, 34.7)}
for nm, v in ori.items():
    norm[names.index(nm)] = v
Q = to_dive(P) / R2
marks = [mark('Andrômeda', Q[names.index('Andromeda')], 'r', g=True), mark('Triângulo', Q[names.index('Triangulum')], 'r', g=True),
         mark('Grande Nuvem de Magalhães', Q[names.index('LMC')], 'l', g=True)]
save('dive_lg', Q[keep], size[keep], col[keep], marks, dict(Rkpc=R2, kind=r4(kind[keep]), norm=r4(to_dive(norm[keep]))))

# ------------------------------------------------------------------ estrelas
# HYG 4.1 é completo só até certa distância para cada brilho (estrelas fracas só são vistas perto). Usar o
# catálogo inteiro faria uma bola de estrelas em volta do Sol. Três classes de magnitude absoluta, cada uma:
#   - estrelas reais do catálogo dentro do raio em que a classe é completa (Rc);
#   - além dele, até Rext, estrelas simuladas com a mesma densidade (perfil vertical exponencial em torno do
#     plano galáctico) e com cores e brilhos sorteados entre as reais da classe; brilho cai suavemente na borda.
# No vídeo cada classe só entra quando o quadro inteiro já cabe dentro do seu Rext, então nenhuma borda aparece.
LY_PER_PC_ = LY_PER_PC
X, M, CI, NM = [], [], [], []
for r in csv.DictReader(open(RAW3 + 'hygdata_v41.csv')):
    try: dist = float(r['dist']); m = float(r['absmag'])
    except ValueError: continue
    if not (0 < dist < 100000) or dist * LY_PER_PC_ > 1600: continue
    try: ci = float(r['ci'])
    except ValueError: ci = 0.65
    X.append([float(r['x']), float(r['y']), float(r['z'])]); M.append(m); CI.append(ci); NM.append(r['proper'])
G = (np.array(X) * LY_PER_PC_) @ EQ2GAL.T          # anos-luz, galáctico, Sol na origem
M = np.array(M); CI = np.clip(np.array(CI), -0.4, 2.0); NM = np.array(NM)
dist = np.linalg.norm(G, axis=1)

def bb(T):
    t = T / 100.0
    with np.errstate(invalid='ignore', divide='ignore'):
        r = np.where(t <= 66, 255.0, 329.7 * np.abs(t - 60) ** -0.1332)
        g = np.where(t <= 66, 99.47 * np.log(t) - 161.12, 288.12 * np.abs(t - 60) ** -0.0755)
        bl = np.where(t >= 66, 255.0, np.where(t <= 19, 0.0, 138.52 * np.log(np.maximum(t - 10, 1e-3)) - 305.04))
    c = np.clip(np.nan_to_num(np.stack([r, g, bl], -1)), 0, 255) / 255.0
    return 0.45 + 0.55 * c                                   # cor suave, como as estrelas do fundo
def star_look(m, ci):
    T = 4600 * (1 / (0.92 * ci + 1.7) + 1 / (0.92 * ci + 0.62))      # B-V -> temperatura (Ballesteros 2012)
    lum = np.clip(0.42 + 0.11 * (4.83 - m), 0.10, 1.5)
    return np.clip(1.0 + 0.32 * (2.0 - m), 1.0, 5.0), bb(T) * lum[:, None]

want = {'Sirius': 'Sirius', 'Rigil Kentaurus': 'Alfa Centauri', 'Vega': 'Vega', 'Aldebaran': 'Aldebaran',
        'Betelgeuse': 'Betelgeuse', 'Rigel': 'Rigel', 'Polaris': 'Polaris', 'Arcturus': 'Arcturo'}
rs = np.random.default_rng(11)
CLASSES = [  # nome, faixa de magnitude absoluta, Rc (al, completo), Rext (al), escala de altura (al)
    ('o', -99, -2.0, 1500.0, 20000.0, 300.0),     # as muito luminosas: fazem a passagem do desenho da galáxia para as estrelas
    ('a', -2.0, 0.5, 1000.0, 6000.0, 400.0),
    ('b', 0.5, 3.0, 300.0, 1200.0, 800.0),
    ('c', 3.0, 99, 50.0, 250.0, 1000.0),
]
for nome, m0, m1, Rc, Rext, hz in CLASSES:
    sel = (M >= m0) & (M < m1)
    real = sel & (dist < Rc)
    # densidade no plano: n(z) = n0 exp(-|z|/hz); n0 pelo número de estrelas reais dentro da esfera Rc
    zz = np.linspace(-Rc, Rc, 2001); dz = zz[1] - zz[0]
    vol_eff = np.sum(np.pi * (Rc ** 2 - zz ** 2) * np.exp(-np.abs(zz) / hz)) * dz
    n0 = real.sum() / vol_eff
    # sorteio na casca Rc < r < Rext: no plano uniforme, altura exponencial
    n_tot = int(n0 * np.pi * Rext ** 2 * 2 * hz * (1 - np.exp(-Rext / hz)))
    rho = Rext * np.sqrt(rs.random(n_tot)); ph = 2 * np.pi * rs.random(n_tot)
    z = -hz * np.log(1 - rs.random(n_tot) * (1 - np.exp(-Rext / hz))) * np.where(rs.random(n_tot) < 0.5, -1, 1)
    P = np.stack([rho * np.cos(ph), rho * np.sin(ph), z], -1)
    rr = np.linalg.norm(P, axis=1)
    P = P[(rr > Rc) & (rr < Rext)]
    pick = rs.choice(np.flatnonzero(sel & (dist < max(Rc, 300))), len(P))
    sz_r, col_r = star_look(M[real], CI[real])
    sz_s, col_s = star_look(M[pick], CI[pick])
    pos = np.concatenate([G[real], P])
    rr = np.linalg.norm(pos, axis=1) / Rext
    taper = np.clip((1.0 - rr) / 0.3, 0, 1) ** 1.5           # brilho cai de 0,7 Rext até a borda
    col = np.concatenate([col_r, col_s]) * taper[:, None]
    size = np.concatenate([sz_r, sz_s])
    Q = to_dive(pos) / Rext
    marks = [mark(want[n], to_dive(G[i]) / Rext, 'r') for i, n in enumerate(NM) if n in want and real[i]]
    save(f'dive_stars_{nome}', Q, size, col, marks, dict(Rly=Rext, Rc=Rc, reais=int(real.sum()), simuladas=int(len(P))))
