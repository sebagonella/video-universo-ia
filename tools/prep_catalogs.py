"""Converte catálogos reais em nuvens de pontos para os diagramas (assets/data/*.json).
Posições em unidades de R do corpo (R = metade do tamanho mostrado na legenda).
uso: .venv/bin/python -I tools/prep_catalogs.py
Fontes: McConnachie (2012) para o Grupo Local; 2MRS (Huchra et al. 2012) para a estrutura em
grande escala; Böhringer et al. (2025) para os aglomerados de Quipu."""
import csv, json, math
import numpy as np
RAW = 'assets/raw/s2/'
MLY_PER_MPC = 3.2615638
H0 = 70.0     # km/s/Mpc, só para converter velocidade de recessão em distância aproximada

def gal_xyz(l, b, d):
    l, b = np.radians(l), np.radians(b)
    return np.stack([d * np.cos(b) * np.cos(l), d * np.cos(b) * np.sin(l), d * np.sin(b)], -1)
def eq_to_gal(ra, dec):
    ra, dec = np.radians(ra), np.radians(dec)
    ragp, decgp, lcp = np.radians(192.85948), np.radians(27.12825), np.radians(122.93192)
    b = np.arcsin(np.sin(dec) * np.sin(decgp) + np.cos(dec) * np.cos(decgp) * np.cos(ra - ragp))
    l = lcp - np.arctan2(np.cos(dec) * np.sin(ra - ragp), np.sin(dec) * np.cos(decgp) - np.cos(dec) * np.sin(decgp) * np.cos(ra - ragp))
    return np.degrees(l) % 360, np.degrees(b)
def eq_vec(ra, dec):
    ra, dec = np.radians(ra), np.radians(dec)
    return np.array([np.cos(dec) * np.cos(ra), np.cos(dec) * np.sin(ra), np.sin(dec)])
def disk_normal_gal(ra, dec, pa, inc):
    """normal do disco (vetor unitário galáctico) a partir da orientação no céu: PA do eixo maior e inclinação"""
    p = eq_vec(ra, dec); rr, dd = np.radians(ra), np.radians(dec)
    north = np.array([-np.sin(dd) * np.cos(rr), -np.sin(dd) * np.sin(rr), np.cos(dd)]); east = np.array([-np.sin(rr), np.cos(rr), 0.0])
    pa, inc = np.radians(pa), np.radians(inc)
    minor = -np.sin(pa) * north + np.cos(pa) * east
    n = np.cos(inc) * (-p) + np.sin(inc) * minor
    ran = np.degrees(np.arctan2(n[1], n[0])) % 360; den = np.degrees(np.arcsin(np.clip(n[2], -1, 1)))
    l, b = eq_to_gal(np.array([ran]), np.array([den]))
    return gal_xyz(l, b, np.array([1.0]))[0]
def rand_normals(n, rs):
    v = rs.normal(size=(n, 3)); return v / np.linalg.norm(v, axis=1, keepdims=True)
def diam_kpc(M, M0=-20.9):
    """diâmetro visível aproximado pela luminosidade (D ∝ L^0,35, calibrado na Via Láctea: 30 kpc)"""
    return 30.0 * 10 ** (-0.4 * 0.35 * (np.asarray(M, float) - M0))
def tipo_2mrs(t):
    """código morfológico do 2MRS (T de de Vaucouleurs) → 1 elíptica/lenticular, 2 espiral, 3 irregular, 0 desconhecido"""
    t = t.strip()
    try: T = int(t[:2]) if t[:1] == '-' else int(t[:1])
    except ValueError: return 0
    if T <= 0: return 1
    if 1 <= T <= 8: return 2
    return 0 if T == 9 else 3

# base supergaláctica expressa em coordenadas galácticas (de Vaucouleurs): polo em l=47,37° b=6,32°; origem em l=137,37° b=0°
SGZ = gal_xyz(47.37, 6.32, 1.0); SGX = gal_xyz(137.37, 0.0, 1.0); SGY = np.cross(SGZ, SGX)
def to_sg(v): return np.stack([v @ SGX, v @ SGY, v @ SGZ], -1)
def save(name, pos, size, color, marks, extra=None):
    d = dict(n=len(pos), pos=[round(float(x), 4) for x in np.asarray(pos).ravel()], size=[round(float(x), 2) for x in size],
             color=[round(float(x), 3) for x in np.asarray(color).ravel()], marks=marks)
    if extra: d.update(extra)
    json.dump(d, open(f'assets/data/{name}.json', 'w'))
    print(name, len(pos), 'pontos', {k: v for k, v in (extra or {}).items() if not isinstance(v, list) or len(v) < 8})

# ---------------------------------------------------------------- Grupo Local
rows = list(csv.DictReader(open(RAW + 'localgroup_mcconnachie2012.csv')))
R_LG = 1060.0      # kpc: raio da superfície de velocidade zero do Grupo Local (McConnachie 2012)
P, S, C, names, TY = [], [], [], [], []
for r in rows:
    if r['Name'] == 'The Galaxy': p = gal_xyz(0.0, 0.0, 8.2); M = -20.9       # centro da Via Láctea a 8,2 kpc do Sol
    else:
        if not r['D'] or not r['GLON']: continue
        p = gal_xyz(float(r['GLON']), float(r['GLAT']), float(r['D'])); M = float(r['VMag']) if r['VMag'] else -9.0
        if r['Name'] == 'Andromeda': M = -21.0
    P.append(p); names.append(r['Name'])
    S.append(M); TY.append(r['MType'].strip())
P = np.array(P); S = np.array(S)
mw, m31 = P[names.index('The Galaxy')], P[names.index('Andromeda')]
cen = mw + (m31 - mw) * 0.5                      # centro: ponto médio entre as duas galáxias grandes
ex = (m31 - mw) / np.linalg.norm(m31 - mw); ey = np.array([0, 0, 1.0]); ey = ey - (ey @ ex) * ex; ey /= np.linalg.norm(ey); ez = np.cross(ex, ey)
Q = (P - cen) @ np.stack([ex, ey, ez], -1) / R_LG
keep = np.linalg.norm(Q, axis=1) < 1.12
size = np.clip(1.4 + 0.62 * (-8.0 - S), 1.6, 12.0)
col = np.where((S < -20)[:, None], np.array([1.0, 0.93, 0.80]), np.where((S < -16)[:, None], np.array([0.80, 0.88, 1.0]), np.array([0.62, 0.72, 0.95])))
col = col * np.clip(0.55 + 0.045 * (-8.0 - S), 0.5, 1.25)[:, None]
marks = [dict(t='Via Láctea', p=[round(float(x), 4) for x in Q[names.index('The Galaxy')]], side='l', g=True),
         dict(t='Andrômeda', p=[round(float(x), 4) for x in Q[names.index('Andromeda')]], side='r', g=True),
         dict(t='Triângulo', p=[round(float(x), 4) for x in Q[names.index('Triangulum')]], side='r', g=True)]
# forma de cada galáxia: tipo pela classificação, diâmetro real (kpc → unidades de R), orientação do disco
rs = np.random.default_rng(5)
kind = np.zeros((len(P), 4)); norm = rand_normals(len(P), rs)
for j, (nm, ty) in enumerate(zip(names, TY)):
    k = 2 if ty.startswith('S') else (3 if 'Irr' in ty and 'dSph' not in ty else 1)
    D = {'The Galaxy': 30.0, 'Andromeda': 46.0, 'Triangulum': 18.0, 'LMC': 10.0, 'SMC': 6.0}.get(nm, float(diam_kpc(S[j])))
    kind[j] = [k, D / R_LG, rs.random(), 0.55 + 0.4 * rs.random()]
ori = {'The Galaxy': gal_xyz(0.0, 90.0, 1.0),
       'Andromeda': disk_normal_gal(10.6847, 41.2688, 38.0, 77.0),
       'Triangulum': disk_normal_gal(23.4621, 30.6599, 23.0, 56.0),
       'LMC': disk_normal_gal(80.894, -69.756, 170.0, 34.7)}
for nm, v in ori.items():
    if nm in names: norm[names.index(nm)] = v
B3 = np.stack([ex, ey, ez], -1)
normb = norm @ B3
print('Grupo Local: tipos', {t: int((kind[keep, 0] == t).sum()) for t in (1, 2, 3)}, '; Via Láctea', round(30 / R_LG, 4), 'R de diâmetro')
save('localgroup', Q[keep], size[keep], col[keep], marks, dict(nGal=int(keep.sum()), sepKpc=float(np.linalg.norm(m31 - mw)),
     kind=[round(float(x), 5) for x in kind[keep].ravel()], norm=[round(float(x), 4) for x in normb[keep].ravel()]))

# ---------------------------------------------------------------- 2MRS
ra, dec, l, b, cz, k, ty = [], [], [], [], [], [], []
for r in csv.DictReader(open(RAW + 'lss_2mrs_huchra2012.csv')):
    try: v = (float(r['GLON']), float(r['GLAT']), float(r['cz']), float(r['Kcmag']))
    except ValueError: continue
    l.append(v[0]); b.append(v[1]); cz.append(v[2]); k.append(v[3]); ty.append(tipo_2mrs(r['type']))
l, b, cz, k, ty = map(np.array, (l, b, cz, k, ty))
ok = cz > 250
l, b, cz, k, ty = l[ok], b[ok], cz[ok], k[ok], ty[ok]
d = cz / H0                                      # Mpc (aproximado: ignora velocidades peculiares)
sg = to_sg(gal_xyz(l, b, d))                     # Mpc, supergaláctico
Mk = k - 5 * np.log10(d * 1e6 / 10)              # magnitude absoluta K
print('2MRS:', len(d), 'galáxias; cz máx', cz.max())

def cloud(name, centre, R, marks, extra_pts=None, fade=1.12, extra=None, mk_lim=0.0, haze=None):
    q = (sg - np.array(centre)) / R
    rr = np.linalg.norm(q, axis=1)
    # amostra limitada em volume: só galáxias luminosas o bastante para serem vistas em todo o volume
    m = (rr < fade) & (Mk < mk_lim)
    q, mk, rr, tt = q[m], Mk[m], rr[m], ty[m]
    lum = np.clip(0.35 + 0.22 * (-22.5 - mk) * -1 + 0.0, 0.25, 1.3)       # mais luminosa = mais brilhante
    lum = np.clip(0.9 - 0.25 * (mk + 24.0), 0.3, 1.3)
    edge = np.clip((fade - rr) / (fade - 1.0), 0, 1)
    size = np.clip(1.0 + 0.7 * (-23.6 - mk), 1.0, 4.0)
    # cor pelo tipo: elípticas e lenticulares douradas (estrelas velhas), espirais azuladas
    early = (tt == 1) | ((tt == 0) & (mk < -24.5))
    col = np.where(early[:, None], np.array([1.0, 0.86, 0.66]), np.array([0.74, 0.84, 1.0])) * (lum * edge)[:, None]
    body = np.stack([q[:, 0], q[:, 2], -q[:, 1]], -1)        # corpo: x = SGX, y = SGZ, z = -SGY
    pos, sz, cl = body, size, col
    if haze:     # névoa: uma bolha fraca de tamanho físico em cada galáxia; somadas, revelam filamentos e vazios
        hz = np.full(len(body), 100.0 + haze[0]); hc = np.tile([0.62, 0.72, 1.0], (len(body), 1)) * (haze[1] * edge)[:, None]
        pos, sz, cl = np.concatenate([pos, body]), np.concatenate([sz, hz]), np.concatenate([cl, hc])
    if extra_pts is not None:
        e = (np.array(extra_pts['sg']) - np.array(centre)) / R
        eb = np.stack([e[:, 0], e[:, 2], -e[:, 1]], -1)
        pos = np.concatenate([pos, eb]); sz = np.concatenate([sz, np.array(extra_pts['size'])]); cl = np.concatenate([cl, np.array(extra_pts['color'])])
    mm = []
    for t, p, side in marks:
        e = (np.array(p) - np.array(centre)) / R
        mm.append(dict(t=t, p=[round(float(e[0]), 4), round(float(e[2]), 4), round(float(-e[1]), 4)], side=side))
    save(name, pos, sz, cl, mm, extra)

virgo = to_sg(gal_xyz(np.array([283.78]), np.array([74.49]), np.array([16.5])))[0]
norma = to_sg(gal_xyz(np.array([325.3]), np.array([-7.2]), np.array([4871 / H0])))[0]
print('Virgem SG', virgo.round(1), 'Norma SG', norma.round(1))
# Laniakea: 12.000 km/s de diâmetro (Tully et al. 2014) = 160 Mpc com o H0 do artigo (75,2). Aqui as posições
# são cz/70, então o mesmo raio de 6.000 km/s vale 85,7 nestas unidades. Centro aproximado, perto do Grande Atrator.
LAN_R = 6000.0 / H0
LAN_C = [-3500.0 / H0, 500.0 / H0, 0.0]
cloud('laniakea', LAN_C, LAN_R, [('Via Láctea', [0, 0, 0], 'r'), ('Aglomerado de Virgem', virgo, 'r'), ('Grande Atrator', norma, 'l')], extra=dict(centreMpc=LAN_C, RMpc=LAN_R), mk_lim=-23.65, haze=(0.05, 0.014))

# ---------------------------------------------------------------- Quipu
q = list(csv.DictReader(open(RAW + 'quipu_boehringer2025_clusters.csv')))
ids = sorted(set(r['SSID'] for r in q)); print('superestruturas no catálogo:', {i: sum(1 for r in q if r['SSID'] == i) for i in ids})
def cl_sg(r):
    lg, bg = eq_to_gal(np.array([float(r['RAJ2000'])]), np.array([float(r['DEJ2000'])]))
    return to_sg(gal_xyz(lg, bg, np.array([float(r['z']) * 299792.458 / H0])))[0]
allc = {i: np.array([cl_sg(r) for r in q if r['SSID'] == i]) for i in ids}
for i in ids:
    c = allc[i]; ext = np.linalg.norm(c[:, None] - c[None], axis=-1).max()
    print(' SSID', i, 'n', len(c), 'centro', c.mean(0).round(0), 'extensão máx (Mpc)', round(float(ext)), '=', round(float(ext) * MLY_PER_MPC), 'Mly')
json.dump({i: allc[i].round(2).tolist() for i in ids}, open('assets/data/_superestruturas_sg.json', 'w'))

# Quipu = SSID 1 (68 aglomerados). Eixos do corpo pelos eixos principais da estrutura (o comprimento fica na horizontal).
qc = allc['1']; cen = (qc.max(0) + qc.min(0)) / 2
u, s_, vt = np.linalg.svd(qc - qc.mean(0), full_matrices=False)
B = vt                                              # linhas: eixos principais
proj = (qc - cen) @ B.T
cen = cen + ((proj.max(0) + proj.min(0)) / 2) @ B   # centra pela extensão ao longo dos eixos principais
QR = 214.0                                          # Mpc: metade do comprimento de 428 Mpc (H0 = 70)
def body(v): return ((np.asarray(v) - cen) @ B.T) / QR
m200 = np.array([float(r['M200']) for r in q if r['SSID'] == '1'])
P = [body(qc)]; S = [np.clip(5.0 + 3.0 * np.log10(np.maximum(m200, 0.2)), 4.0, 9.0)]; C = [np.tile([1.0, 0.66, 0.25], (len(qc), 1)) * np.clip(0.75 + 0.3 * np.log10(np.maximum(m200, 0.3)), 0.6, 1.3)[:, None]]
for i in ids:
    if i == '1': continue
    e = body(allc[i]); m = np.linalg.norm(e, axis=1) < 1.15
    P.append(e[m]); S.append(np.full(m.sum(), 3.0)); C.append(np.tile([0.45, 0.62, 1.0], (m.sum(), 1)) * 0.75)
g = body(sg); rr = np.linalg.norm(g, axis=1); m = (rr < 1.15) & (Mk < -24.95)     # limitada em volume até ~220 Mpc
edge = np.clip((1.15 - rr[m]) / 0.15, 0, 1)
early = (ty[m] == 1) | ((ty[m] == 0) & (Mk[m] < -25.3))
P.append(g[m]); S.append(np.full(m.sum(), 1.1)); C.append(np.where(early[:, None], np.array([1.0, 0.86, 0.66]), np.array([0.62, 0.72, 1.0])) * (0.36 * edge)[:, None])
# névoa dourada nos aglomerados de Quipu: realça a fila de nós
P.append(body(qc)); S.append(np.full(len(qc), 100.09)); C.append(np.tile([1.0, 0.70, 0.35], (len(qc), 1)) * 0.05)
mwq = body(np.zeros(3))
marks = [dict(t='Via Láctea', p=[round(float(x), 4) for x in mwq], side='r')] if np.linalg.norm(mwq) < 1.6 else []
save('quipu', np.concatenate(P), np.concatenate(S), np.concatenate(C), marks, dict(nClusters=len(qc), nGal=int(m.sum()), mwBody=[float(x) for x in mwq], lengthMpc=float((proj.max(0) - proj.min(0))[0])))


# ---------------------------------------------------------------- Aglomerado de Virgem
# Diagrama no plano do céu (as distâncias individuais dentro do aglomerado não são confiáveis pela velocidade):
# galáxias do 2MRS a até 6,7° de M87 com cz < 3.000 km/s. Raio do corpo = raio virial de 6° a 16,5 Mpc.
ra2, de2, cz2, k2, ty2 = [], [], [], [], []
for r in csv.DictReader(open(RAW + 'lss_2mrs_huchra2012.csv')):
    try: v = (float(r['RAJ2000']), float(r['DEJ2000']), float(r['cz']), float(r['Kcmag']))
    except ValueError: continue
    ra2.append(v[0]); de2.append(v[1]); cz2.append(v[2]); k2.append(v[3]); ty2.append(tipo_2mrs(r['type']))
ra2, de2, cz2, k2, ty2 = map(np.array, (ra2, de2, cz2, k2, ty2))
RA0, DE0, RV = 187.706, 12.391, 6.0
def gnom(ra, de):
    a, d, a0, d0 = np.radians(ra), np.radians(de), np.radians(RA0), np.radians(DE0)
    c = np.sin(d0) * np.sin(d) + np.cos(d0) * np.cos(d) * np.cos(a - a0)
    xi = np.cos(d) * np.sin(a - a0) / c; eta = (np.cos(d0) * np.sin(d) - np.sin(d0) * np.cos(d) * np.cos(a - a0)) / c
    return np.degrees(xi), np.degrees(eta), c
xi, eta, c = gnom(ra2, de2)
rr = np.hypot(xi, eta)
m = (c > 0) & (rr < RV * 1.12) & (cz2 < 3000) & (cz2 > -900)
tanR = np.tan(np.radians(RV))
pos = np.stack([-np.tan(np.radians(xi[m])) / tanR, np.tan(np.radians(eta[m])) / tanR, np.zeros(m.sum())], -1)      # leste à esquerda
size = np.clip(2.0 + 0.9 * (9.5 - k2[m]), 1.6, 9.0)
lum = np.clip(0.55 + 0.12 * (10.5 - k2[m]), 0.4, 1.3) * np.clip((RV * 1.12 - rr[m]) / (RV * 0.12), 0, 1)
col = np.stack([1.0 * lum, 0.92 * lum, 0.80 * lum], -1)
def mark(t, ra, de, side):
    x, e, _ = gnom(np.array([ra]), np.array([de])); return dict(t=t, p=[round(float(-np.tan(np.radians(x[0])) / tanR), 4), round(float(np.tan(np.radians(e[0])) / tanR), 4), 0.0], side=side)
x0, e0, _ = gnom(np.array([186.3685]), np.array([6.9302]))       # centro da foto do Observatório Rubin
photo_off = [float(-np.tan(np.radians(x0[0])) / tanR), float(np.tan(np.radians(e0[0])) / tanR)]
photo_half = [float(np.tan(np.radians(5.44 / 2)) / tanR), float(np.tan(np.radians(2.86 / 2)) / tanR)]
# forma: tipo do 2MRS (sem classificação: elíptica no miolo e espiral fora, como no aglomerado real),
# diâmetro pela luminosidade em K (M_K da Via Láctea ≈ -24,0 → 30 kpc), orientação aleatória do disco
rs = np.random.default_rng(9)
tv = ty2[m].copy(); rv = rr[m] / RV
unk = tv == 0; tv[unk] = np.where(rs.random(unk.sum()) < np.clip(0.75 - 0.6 * rv[unk], 0.2, 0.7), 1, 2)
MKv = k2[m] - 31.09                                  # módulo de distância de 16,5 Mpc
Dv = diam_kpc(MKv, -24.0)
RVkpc = 16.5e3 * np.tan(np.radians(RV))
kindv = np.stack([tv, Dv / RVkpc, rs.random(m.sum()), 0.6 + 0.35 * rs.random(m.sum())], -1)
normv = rand_normals(m.sum(), rs)
col = np.where((tv == 1)[:, None], np.array([1.0, 0.88, 0.72]), np.array([0.78, 0.86, 1.0])) * lum[:, None]
print('Virgem: tipos', {t: int((tv == t).sum()) for t in (1, 2, 3)}, '; maior diâmetro', round(float(Dv.max())), 'kpc')
save('virgo', pos, size, col, [mark('M87', 187.706, 12.391, 'r'), mark('M49', 187.4449, 8.0004, 'l')], dict(nGal=int(m.sum()), photoOff=photo_off, photoHalf=photo_half,
     kind=[round(float(x), 5) for x in kindv.ravel()], norm=[round(float(x), 4) for x in normv.ravel()]))
