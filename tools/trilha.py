"""Trilha sonora da v2, composta por código e sincronizada com a linha do tempo do vídeo.

uso:
  node tools/linha_do_tempo.mjs --json > out/v2/linha.json
  .venv/bin/python -I tools/trilha.py out/v2/linha.json assets/audio/trilha_v2.wav

Ideia musical (centro tonal em ré, o mesmo de assets/audio/etapa1_ambient.wav):
- a música cresce junto com a escala da câmera: quanto maior o corpo na tela, mais grave o fundo,
  maior a reverberação, mais vozes e mais brilho;
- começa num acorde aberto (ré e lá, sem terça), atravessa harmonias menores dramáticas e, no
  universo observável, resolve no acorde da trilha original (ré maior com mi e fá sustenido);
- cada chegada a um corpo toca um sino; os grandes saltos de escala têm uma subida de tensão
  durante a viagem e um impacto grave na chegada, proporcional ao tamanho do salto;
- a partir das estrelas entra um ostinato grave que vai ganhando força; ele some na travessia até a
  Nuvem de Oort (silêncio antes do maior salto) e volta nas galáxias;
- mergulho de volta à Terra (fase 7, se a linha do tempo tiver 'mergulho'): o acorde do clímax desce
  por si menor, sol, mi menor e lá suspenso, quase some na Nuvem de Oort, o ostinato volta baixinho no
  Sistema Solar e tudo resolve num ré maior calmo e largo quando a Terra enche a tela; o fim escurece devagar.
  Até o início do mergulho a trilha é a mesma de antes (só não tem mais o fade de encerramento em 5:51).
Tudo é gerado aqui (síntese aditiva, ruído filtrado e reverberação por convolução): sem direitos de terceiros.
"""
import json, sys, math
import numpy as np
from scipy import signal

SR = 48000
CR = 100                      # taxa de controle (amostras por segundo), a mesma da escala exportada
rng = np.random.default_rng(20261204)

args = sys.argv[1:]
linha = json.load(open(args[0])); saida = args[1]
DUR = linha['duracao']
N = int(round(DUR * SR))
corpos = linha['corpos']
escala = np.array(linha['escala'])
MERG = linha.get('mergulho')                          # {inicio, terra, fim} ou None
T_FIM_UNI = MERG['inicio'] if MERG else DUR           # fim da parada no universo observável

def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def sstep(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
tc = np.arange(len(escala)) / CR                      # tempo das amostras de controle
ta = None                                             # tempo das amostras de áudio (criado sob demanda)
def to_audio(ctrl):
    """controle (100/s) -> taxa de áudio, por interpolação linear"""
    global ta
    if ta is None: ta = np.arange(N) / SR
    return np.interp(ta, tc, ctrl).astype(np.float32)
def ctrl_from_points(pts, smooth=0.0):
    """curva de controle a partir de pontos (t, valor), interpolada e opcionalmente suavizada"""
    t, v = zip(*pts); c = np.interp(tc, t, v)
    if smooth > 0:
        k = int(smooth * CR) | 1; w = np.hanning(k); w /= w.sum()
        c = np.convolve(np.pad(c, k // 2, mode='edge'), w, mode='valid')
    return c

# ---------------------------------------------------------------------------------------------
# Curvas globais
u = escala
prog = (u - u.min()) / (u.max() - u.min())           # 0 no menor corpo, 1 no universo observável
chega = {c['id']: c['chegada'] for c in corpos}
T_SOL, T_OORT_TR = chega['sol'] - 7.0, chega['oort']
oort_tr0 = next(c['inicio'] for c in corpos if c['id'] == 'oort')
T_OMEGA, T_UNI = chega['omegacen'], chega['universo']
uni_tr0 = next(c['inicio'] for c in corpos if c['id'] == 'universo')

# intensidade geral: cresce com a escala, com um vale antes do maior salto e o clímax no fim
I = 0.08 + 0.74 * prog ** 1.2
I *= 1 - 0.62 * sstep(oort_tr0 - 4.0, oort_tr0 + 1.0, tc) * (1 - sstep(T_OORT_TR - 1.5, T_OORT_TR, tc))
# as grandes estruturas ficam um degrau abaixo, para o universo observável ser o ponto mais alto
I = np.where(tc < uni_tr0, np.minimum(I, 0.45), I)
I = np.where(tc >= uni_tr0, 0.45 + 0.80 * sstep(uni_tr0, T_UNI, tc) - 0.25 * sstep(T_UNI, T_FIM_UNI, tc), I)   # clímax acima de 1
def t_lh(lh):
    """instante do mergulho em que a altura do quadro passa a 10^lh km"""
    k = np.nonzero((tc >= MERG['inicio']) & (escala <= lh * np.log(10)))[0]
    return float(tc[k[0]]) if len(k) else DUR
if MERG:
    T_D, T_E = MERG['inicio'], MERG['terra']
    T_VL, T_EST, T_OO, T_ORB, T_SOLP, T_LUA = t_lh(18.25), t_lh(16.0), t_lh(13.3), t_lh(10.6), t_lh(8.28), t_lh(5.9)
    T_RES = T_E - 0.6                                   # resolução: a Terra acabou de encher a tela
    # intensidade da volta: desce do clímax, cresce na Via Láctea, quase some em Oort, sobe na chegada à Terra
    Id = ctrl_from_points([(0, 1.0), (T_D, 1.0), (T_D + 5, 0.72), (T_VL - 8, 0.52), (T_VL, 0.74), (T_EST, 0.48),
                           (T_OO, 0.24), (T_ORB, 0.42), (T_SOLP, 0.52), (T_LUA, 0.36), (T_RES, 0.80), (T_RES + 9, 0.56),
                           (DUR, 0.45)], smooth=2.0)
    I = np.where(tc >= T_D, Id, I)
    print(f'mergulho: {T_D:.1f} s; Via Láctea {T_VL:.1f}, estrelas {T_EST:.1f}, Oort {T_OO:.1f}, órbitas {T_ORB:.1f}, '
          f'Sol {T_SOLP:.1f}, Lua {T_LUA:.1f}, Terra {T_RES:.1f}, fim {DUR:.1f}')
# corte quase total do som logo antes da chegada ao universo observável (o impacto vem do silêncio)
dip = sstep(T_UNI - 1.15, T_UNI - 0.75, tc) * (1 - sstep(T_UNI - 0.10, T_UNI + 0.06, tc))
G = 1 - 0.9 * dip
fade = sstep(0.0, 3.0, tc) * (1 - sstep(DUR - (9.0 if MERG else 6.5), DUR - 0.2, tc)) * G   # com o mergulho, escurecimento mais lento
bright = 1.2 + 6.5 * I                                # brilho do timbre (harmônicos)
wet_big = sstep(0.35, 0.85, prog)                     # mistura da reverberação grande

# ---------------------------------------------------------------------------------------------
# Harmonia: acordes por trecho do vídeo (notas MIDI, 6 vozes do pad + baixo)
CH = {
    'D5':   (26, [45, 50, 57, 62, 64, 69]),           # ré aberto (ré, lá, mi): como a trilha original, sem terça
    'Dm':   (26, [45, 50, 53, 57, 62, 64]),
    'Bb':   (34, [46, 50, 53, 58, 60, 65]),
    'F':    (29, [45, 48, 53, 57, 60, 65]),
    'C':    (24, [43, 48, 52, 55, 62, 64]),
    'Gm':   (31, [43, 50, 55, 58, 62, 65]),
    'Asus': (33, [45, 52, 57, 62, 64, 69]),
    'A':    (33, [45, 52, 57, 61, 64, 69]),
    'Eb':   (27, [46, 51, 55, 58, 63, 67]),
    'Dsus': (26, [45, 50, 55, 57, 62, 69]),
    'Dmaj': (26, [45, 50, 54, 57, 62, 66]),           # clímax: ré maior com fá sustenido (trilha original)
    # volta à Terra
    'Bm':   (35, [47, 50, 54, 59, 62, 66]),
    'G':    (31, [43, 50, 55, 59, 62, 67]),
    'Em':   (28, [47, 52, 55, 59, 64, 67]),
    'Dadd9': (26, [45, 50, 54, 57, 64, 69]),          # resolução calma: ré maior com mi (nona), aberto
}
ordem = [c['id'] for c in corpos]
def at(id_, d=-1.2): return chega[id_] + d
SEQ = [(0.0, 'D5'), (at('vesta'), 'Dm'), (at('plutao'), 'Bb'), (at('lua'), 'F'), (at('mercurio'), 'C'),
       (at('ganimedes'), 'Dm'), (at('marte'), 'Bb'), (at('trappist1e'), 'F'), (at('venus'), 'C'), (at('terra'), 'Dm'),
       (at('k218b'), 'Gm'), (at('netuno'), 'Bb'), (at('urano'), 'F'), (at('saturno'), 'C'), (at('jupiter'), 'Dm'),
       (at('proxima'), 'Bb'), (at('wasp17b'), 'C'), (at('sol'), 'Dm'), (at('sirius'), 'Bb'), (at('aldebaran'), 'C'),
       (at('rigel'), 'Gm'), (at('betelgeuse'), 'Eb'), (at('vycma'), 'C'), (at('st218'), 'Asus'), (at('orbita'), 'Dsus'),
       (at('oort'), 'Bb'), (at('omegacen'), 'F'), (at('jades'), 'Gm'), (at('lmc'), 'Eb'), (at('vialactea'), 'Bb'),
       (at('andromeda'), 'F'), (at('ic1101'), 'C'), (at('grupolocal'), 'Dm'), (at('virgem'), 'Bb'), (at('laniakea'), 'C'),
       (at('quipu'), 'Asus'), (uni_tr0 + 2.0, 'A'), (at('universo', -0.15), 'Dmaj')]
if MERG:
    SEQ += [(T_D + 6.0, 'Bm'), (T_VL - 9.0, 'G'), (T_VL + 1.5, 'Em'), (T_EST + 2.0, 'Asus'), (T_OO - 1.0, 'Dsus'),
            (T_ORB - 1.0, 'Bm'), (T_SOLP - 1.5, 'G'), (T_LUA - 1.0, 'Asus'), (T_RES - 3.5, 'A'), (T_RES - 0.2, 'Dadd9')]
GLIDE = 1.6

def chord_ctrl(index):
    """frequência (Hz, taxa de controle) da voz 'index' (0-5 pad, -1 baixo), com glissando entre acordes"""
    pts = []
    for k, (t, name) in enumerate(SEQ):
        bass, notes = CH[name]
        n = bass if index < 0 else notes[index]
        if k: pts.append((t, pts[-1][1]))
        pts.append((t + (GLIDE if k else 0.0), n))
    pts.append((DUR + 1, pts[-1][1]))
    tt, nn = zip(*pts)
    m = np.interp(tc, tt, nn)
    return 440.0 * 2 ** ((m - 69) / 12)

def chord_at(t):
    name = SEQ[0][1]
    for ts, nm in SEQ:
        if t >= ts: name = nm
    return CH[name]

# ---------------------------------------------------------------------------------------------
# Instrumentos
def additive(freq_c, amp_c, bright_c, nh=24, tilt=1.25, odd=0.0, detune=0.0, phase0=0.0):
    """oscilador aditivo com brilho variável; freq/amp/brilho em taxa de controle"""
    f = to_audio(freq_c + detune)
    phi = (2 * np.pi * np.cumsum(f.astype(np.float64)) / SR + phase0)
    a = to_audio(amp_c); b = to_audio(bright_c)
    out = np.zeros(N, np.float32)
    for n in range(1, nh + 1):
        w = n ** -tilt * np.exp(-(n - 1) / np.maximum(b, 0.2))
        if odd and n % 2 == 0: w = w * (1 - odd)
        w = w * np.clip((17000 - n * f) / 3000, 0, 1)         # sem harmônicos perto de Nyquist
        if float(w.max()) < 1e-4: continue
        out += (np.sin(n * phi) * w).astype(np.float32)
    return out * a

def pan(x, p):    # p em [-1, 1], lei de potência constante
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1)

def env_ar(n, att, dec, sus=0.0, rel=None):
    t = np.arange(n) / SR
    e = np.minimum(t / max(att, 1e-4), 1.0)
    return e * (sus + (1 - sus) * np.exp(-np.maximum(t - att, 0) / dec))

def add_at(buf, t0, x):
    i = int(round(t0 * SR))
    if i >= N: return
    j = min(N, i + len(x)); k = max(0, -i)
    buf[max(i, 0):j] += x[k:j - i]

def swell(freqs, pre, post, bright=1.0, nh=10, amp_vib=0.0025):
    """crescendo de cordas (no lugar dos sinos, retirados a pedido do usuário em 2026-12-04): o acorde
    cresce por 'pre' segundos até o pico e se desfaz em 'post'; fica mais brilhante no pico"""
    n = int((pre + post) * SR); t = np.arange(n) / SR
    env = np.where(t < pre, (t / pre) ** 2.2, np.exp(-(t - pre) / (post / 3.2)))
    env *= np.minimum((pre + post - t) / 0.3, 1.0)                    # sem corte no fim
    out = np.zeros(n)
    for f0 in freqs:
        for d in (-0.55, 0.55):                                       # duas cópias desafinadas: largura de naipe
            ph = rng.uniform(0, 6.28)
            vib = 1 + amp_vib * np.sin(2 * np.pi * rng.uniform(4.6, 5.6) * t + ph)
            phi = 2 * np.pi * np.cumsum((f0 + d) * vib) / SR + ph
            for h in range(1, nh + 1):
                if f0 * h > 6000: break
                w = h ** -1.0 * np.exp(-(h - 1) / (1.2 + 3.0 * bright * env))
                out += w * np.sin(h * phi)
    return out * env / (2 * len(freqs))

def impact(strength, dur=7.0):
    """impacto grave: queda de tom de 62 para 30 Hz + baque de ruído grave"""
    n = int(dur * SR); t = np.arange(n) / SR
    f = 30 + 32 * np.exp(-t / 0.35)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (1.6 + 1.2 * strength))
    nz = rng.standard_normal(n)
    sos = signal.butter(2, 180, 'low', fs=SR, output='sos')
    thump = signal.sosfilt(sos, nz) * np.exp(-t / 0.25) * 2.5
    return (sub * 0.9 + thump) * np.minimum(t / 0.006, 1) * strength

def riser(dur, strength):
    """subida de tensão: ruído cuja faixa sobe de ~150 Hz a ~5 kHz, mais um tom que sobe uma oitava"""
    n = int(dur * SR); t = np.arange(n) / SR; x = t / dur
    nz = rng.standard_normal(n)
    f, tt, Z = signal.stft(nz, SR, nperseg=2048)
    xc = tt / dur
    fc = 130 * (3500 / 130) ** (xc ** 1.6)
    mask = np.exp(-0.5 * (np.log(np.maximum(f[:, None], 1) / fc[None, :]) / 0.55) ** 2)
    _, y = signal.istft(Z * mask, SR, nperseg=2048)
    y = y[:n] / (np.abs(y[:n]).max() + 1e-9)
    tone = np.sin(2 * np.pi * np.cumsum(midi(62) * 2 ** (x ** 2)) / SR) * 0.25
    env = x ** 2.4
    return (y * 0.65 + tone) * env * strength

# ---------------------------------------------------------------------------------------------
print(f'trilha: {DUR:.1f} s, {N} amostras a {SR} Hz')
L = np.zeros((N, 2), np.float32)        # seco
Wv = np.zeros((N, 2), np.float32)       # vai para a reverberação
CAMADAS = {}                            # nome -> energia por janela, para o diagnóstico (--camadas)
DIAG = '--camadas' in sys.argv
def marca(nome, antes):
    """registra quanto a camada 'nome' acrescentou desde 'antes' (só no modo de diagnóstico)"""
    if DIAG: CAMADAS[nome] = (L + 0.6 * Wv) - antes
def foto(): return (L + 0.6 * Wv).copy() if DIAG else None

_f = foto()
# 1) pad: 6 vozes, cada uma com duas cópias levemente desafinadas (batimento, como na trilha original)
pad_amp = 0.060 * (0.16 + 0.84 * I ** 1.15) * fade
for v in range(6):
    fc = chord_ctrl(v)
    # vozes agudas entram aos poucos: no começo só as graves soam
    entra = sstep(0.0, 0.25, prog - 0.04 * v) if v >= 3 else np.ones_like(tc)
    lfo = 1 + 0.18 * np.sin(2 * np.pi * tc / (11 + 3 * v) + v)
    amp = pad_amp * entra * lfo
    for dsgn, p in ((-1, -0.85 + 0.34 * v), (1, -0.70 + 0.34 * v)):
        x = additive(fc, amp, bright * (0.75 + 0.05 * v), nh=20, tilt=1.35, detune=dsgn * 0.19, phase0=rng.uniform(0, 6.28))
        Wv += pan(x, float(np.clip(p, -0.9, 0.9)))
        L += pan(x * 0.25, float(np.clip(p, -0.9, 0.9)))
    print(f'  pad voz {v + 1}/6')
marca('pad', _f)

_f = foto()
# 2) baixo e sub: ré grave sempre presente, crescendo com a escala
fb = chord_ctrl(-1)
bass_amp = 0.10 * (0.12 + 0.88 * I) * fade
xb = additive(fb, bass_amp, 1.2 + 2.5 * I, nh=8, tilt=1.6, phase0=0.3)
xs = additive(np.full_like(tc, midi(26)), (0.11 * sstep(0.2, 0.95, prog) + 0.008) * fade, np.full_like(tc, 0.4), nh=2, tilt=2.0)  # ré1, 36,7 Hz
L += pan(xb, 0.0) + pan(xs, 0.0); Wv += pan(xb * 0.3, 0.0)
print('  baixo e sub')
marca('baixo', _f)

_f = foto()
# 3) órgão nas galáxias e estruturas: oitavas e quintas, entrando devagar (tom solene)
org_amp = 0.040 * sstep(T_OMEGA - 2, T_OMEGA + 14, tc) * fade * (0.25 + 0.75 * I) ** 1.5
if MERG: org_amp = org_amp * (1 - 0.85 * sstep(T_VL + 2, T_EST + 4, tc))         # na volta, o órgão sai depois da Via Láctea
for v, (off, p) in enumerate([(12, -0.4), (19, 0.4), (24, 0.0)]):
    fo = chord_ctrl(0) * 2 ** (off / 12) / 2
    x = additive(fo, org_amp * (1.0 if v < 2 else 0.6), np.full_like(tc, 3.0), nh=10, tilt=1.0, odd=0.35, detune=0.11 * (v - 1))
    Wv += pan(x, p); L += pan(x * 0.35, p)
print('  órgão')
marca('orgao', _f)

_f = foto()
# 3b) brilho: as três vozes agudas do acorde duas oitavas acima, entrando nas estrelas e crescendo até o fim
shim_amp = 0.030 * sstep(T_SOL, T_SOL + 40, tc) * (0.3 + 0.7 * I) ** 2 * fade
for v in (3, 4, 5):
    fc = chord_ctrl(v)
    x = additive(fc, shim_amp * (1 + 0.3 * np.sin(2 * np.pi * tc / (7 + v))), np.full_like(tc, 1.0), nh=3, tilt=1.6, detune=0.35 * (v - 4))
    Wv += pan(x, (v - 4) * 0.7)
print('  brilho agudo')
marca('brilho', _f)

_f = foto()
# 4) ostinato: notas curtas no grave, a partir do Sol; some na travessia até Oort; volta nas galáxias
bpm = 76.0; step = 60 / bpm / 2
ost_pts = [(0, 0), (T_SOL, 0), (T_SOL + 10, 0.35), (oort_tr0 - 3, 0.55), (oort_tr0 + 0.5, 0.0),
           (T_OMEGA - 0.5, 0.0), (T_OMEGA + 6, 0.45), (uni_tr0, 0.55), (T_UNI - 1.2, 1.0), (T_UNI - 0.9, 0.0)]
if MERG:   # na volta, o pulso do Sol reaparece baixinho no Sistema Solar e para antes da resolução
    ost_pts += [(T_ORB - 1.0, 0.0), (T_ORB + 3.0, 0.22), (T_LUA - 2.0, 0.32), (T_RES - 4.0, 0.0)]
ost_lvl = ctrl_from_points(ost_pts + [(DUR, 0)])
pattern = [0, 12, 7, 12, 0, 12, 7, 19]
k = 0; t = T_SOL
while t < DUR:
    lv = float(np.interp(t, tc, ost_lvl))
    if lv > 0.01:
        bass, _ = chord_at(t)
        n = bass + 12 + pattern[k % len(pattern)]
        f0 = midi(n); d = int(0.9 * SR); tt = np.arange(d) / SR
        x = sum((1 / h) * np.sin(2 * np.pi * f0 * h * tt) * np.exp(-tt * (3.0 + 1.6 * h)) for h in range(1, 5))
        x = x * np.minimum(tt / 0.008, 1) * 0.11 * lv * (1.0 if k % 2 == 0 else 0.75)
        pp = -0.25 if k % 2 else 0.25
        add_at(L, t, pan(x, pp).astype(np.float32)); add_at(Wv, t, pan(x * 0.6, pp).astype(np.float32))
    k += 1; t += step
print('  ostinato')
marca('ostinato', _f)

_f = foto()
# 5) chegadas: crescendo de cordas em cada corpo; subida + impacto nos grandes saltos
for c in corpos:
    tA = c['chegada']; du = abs(c['du']); i = c['n'] - 1
    if c['id'] == 'universo': continue
    bass, notes = chord_at(tA + 0.5)
    pr = float(np.interp(tA, tc, prog))
    # crescendo do acorde até a chegada: tônica e quinta na região média e uma nota do acorde acima
    fr = [midi(bass + 24), midi(bass + 31), midi(notes[3 + i % 3])]
    x = swell(fr, 1.5, 4.0, bright=0.5 + 0.5 * pr) * (0.12 + 0.13 * pr)
    pp = float(rng.uniform(-0.35, 0.35))
    add_at(Wv, tA - 1.5, pan(x, pp).astype(np.float32)); add_at(L, tA - 1.5, pan(x * 0.45, pp).astype(np.float32))
    if du >= 2.2:
        s = float(np.clip((du - 1.6) / 3.0, 0.35, 1.0))
        tr0 = c['inicio']; d = tA - tr0
        r = riser(d, 0.10 * s)
        add_at(Wv, tr0, pan(r, 0.0).astype(np.float32) * np.array([1.0, 0.96], np.float32)); add_at(L, tr0, pan(r * 0.5, 0.0).astype(np.float32))
        im = impact(s) * 0.50
        add_at(L, tA - 0.12, pan(im, 0.0).astype(np.float32)); add_at(Wv, tA - 0.12, pan(im * 0.5, 0.0).astype(np.float32))
print('  chegadas')
marca('chegadas', _f)

_f = foto()
# 6) clímax no universo observável: subida longa, impacto máximo e o acorde de ré maior amplo
d = T_UNI - uni_tr0
r = riser(d + 0.2, 0.22); add_at(Wv, uni_tr0, pan(r, 0.0).astype(np.float32)); add_at(L, uni_tr0, pan(r * 0.6, 0.0).astype(np.float32))
im = impact(1.0, dur=9.0) * 0.75; add_at(L, T_UNI - 0.1, pan(im, 0.0).astype(np.float32)); add_at(Wv, T_UNI - 0.1, pan(im * 0.6, 0.0).astype(np.float32))
# acorde de ré maior amplo, como metais e cordas juntos, do grave ao médio, abrindo no estéreo
for j, n in enumerate([38, 45, 50, 54, 57, 62, 66]):     # ré, lá, ré, fá#, lá, ré, fá#
    x = swell([midi(n)], 0.45, 10.0, bright=1.3, nh=14, amp_vib=0.0015) * 0.16
    add_at(Wv, T_UNI - 0.25, pan(x, -0.6 + 0.2 * j).astype(np.float32)); add_at(L, T_UNI - 0.25, pan(x * 0.5, -0.6 + 0.2 * j).astype(np.float32))
print('  clímax')
marca('climax', _f)

_f = foto()
# 7) textura: ruído espacial muito baixo, mais presente nas grandes escalas
nz = rng.standard_normal((N, 2)).astype(np.float32)
sos = signal.butter(2, [100, 2000], 'band', fs=SR, output='sos')
nz = signal.sosfilt(sos, nz, axis=0).astype(np.float32)
nz *= to_audio(0.010 * (0.3 + 0.7 * prog) * fade)[:, None]
Wv += nz
print('  textura')
marca('textura', _f)

_f = foto()
# 8) mergulho de volta (depois da textura, para não mudar o sorteio do que vem antes)
if MERG:
    # queda: uma subida tocada ao contrário (o ruído e o tom descem) no começo do mergulho
    r = riser(7.0, 0.13)[::-1].copy(); add_at(Wv, T_D - 0.3, pan(r, 0.0).astype(np.float32)); add_at(L, T_D - 0.3, pan(r * 0.4, 0.0).astype(np.float32))
    # passagens: Via Láctea (maior), estrelas, Sol e Lua (menores)
    for tA, fr, g_, pp in ((T_VL, [midi(31 + 24), midi(31 + 31), midi(59 + 12)], 0.20, -0.2), (T_EST, [midi(33 + 24), midi(64)], 0.10, 0.3),
                           (T_SOLP, [midi(31 + 24), midi(31 + 31), midi(62)], 0.13, 0.35), (T_LUA, [midi(33 + 24), midi(69)], 0.08, -0.35)):
        x = swell(fr, 2.2, 5.0, bright=0.8) * g_
        add_at(Wv, tA - 2.2, pan(x, pp).astype(np.float32)); add_at(L, tA - 2.2, pan(x * 0.45, pp).astype(np.float32))
    # resolução na Terra: ré maior com nona, largo e quente (sem impacto), do grave ao médio, abrindo no estéreo
    for j, n in enumerate([38, 45, 50, 54, 57, 64, 66, 69]):
        x = swell([midi(n)], 3.2, 16.0, bright=0.75, nh=10, amp_vib=0.0012) * 0.10
        add_at(Wv, T_RES - 3.2, pan(x, -0.7 + 0.2 * j).astype(np.float32)); add_at(L, T_RES - 3.2, pan(x * 0.4, -0.7 + 0.2 * j).astype(np.float32))
    print('  mergulho')
marca('mergulho', _f)

# ---------------------------------------------------------------------------------------------
if DIAG:
    def lk(x):
        b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
        b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
        y = signal.lfilter(b2, a2, signal.lfilter(b1, a1, x, axis=0), axis=0)
        return -0.691 + 10 * np.log10((y ** 2).mean(0).sum() + 1e-12)
    jan = [(20, 60, 'início'), (175, 220, 'estrelas'), (232, 242, 'vale Oort'), (300, 335, 'estruturas'), (342, 349, 'clímax')]
    for nome, x in CAMADAS.items():
        print(f'{nome:10s}', ' '.join(f'{r}:{lk(x[int(a * SR):int(b * SR)]):6.1f}' for a, b, r in jan))
    sys.exit(0)

# Reverberação por convolução: sala média e "espaço" enorme, misturadas conforme a escala
def ir(rt, seconds, seed):
    r = np.random.default_rng(seed); n = int(seconds * SR); t = np.arange(n) / SR
    x = r.standard_normal((n, 2)) * np.exp(-6.9 * t / rt)[:, None]
    x[:int(0.025 * SR)] = 0                                   # pré-atraso
    sos = signal.butter(1, 4500, 'low', fs=SR, output='sos')
    x = signal.sosfilt(sos, x, axis=0)
    # agudos morrem antes dos graves
    sos2 = signal.butter(1, 1500, 'low', fs=SR, output='sos')
    x = x * (1 - 0.6 * (t / seconds))[:, None] + signal.sosfilt(sos2, x, axis=0) * (0.6 * (t / seconds))[:, None]
    return (x / np.sqrt((x ** 2).sum(0))).astype(np.float32)
mix_big = to_audio(wet_big)[:, None]
wet = np.zeros_like(L)
for rt, sec, seed, gain_curve in ((3.2, 4.0, 1, 1 - mix_big), (9.5, 11.0, 2, mix_big)):
    h = ir(rt, sec, seed)
    for ch in range(2):
        wet[:, ch] += signal.oaconvolve(Wv[:, ch], h[:, ch])[:N].astype(np.float32) * gain_curve[:, 0] * (1.3 if rt > 5 else 1.0)
    print(f'  reverberação {rt} s')
mix = L + Wv * 0.35 + wet * 0.9

# ---------------------------------------------------------------------------------------------
# Masterização: filtro de graves inaudíveis, normalização de loudness (BS.1770) e limitador
mix = signal.sosfilt(signal.butter(2, 24, 'high', fs=SR, output='sos'), mix, axis=0)
agudo = signal.sosfilt(signal.butter(1, 2500, 'high', fs=SR, output='sos'), mix, axis=0)
mix = mix - (1 - 10 ** (-2.5 / 20)) * agudo                        # trilha mais suave: agudos 2,5 dB abaixo
mix = signal.sosfilt(signal.butter(2, 12000, 'low', fs=SR, output='sos'), mix, axis=0)

def lufs(x):
    # filtro K (ITU-R BS.1770-4) para 48 kHz
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
    y = signal.lfilter(b2, a2, signal.lfilter(b1, a1, x, axis=0), axis=0)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    ms = np.array([np.mean(y[i:i + blk] ** 2, axis=0).sum() for i in range(0, len(y) - blk, hop)])
    lk = -0.691 + 10 * np.log10(ms + 1e-12)
    g1 = ms[lk > -70]; rel = -0.691 + 10 * np.log10(g1.mean()) - 10
    g2 = ms[lk > max(-70, rel)]
    return -0.691 + 10 * np.log10(g2.mean())

alvo = -16.0
# o ganho sai só do trecho até o início do mergulho: a parte já aprovada fica no mesmo volume de antes
lu = lufs(mix[:int(T_FIM_UNI * SR)]); mix *= 10 ** ((alvo - lu) / 20)
# limitador: o ganho necessário em cada amostra vira o mínimo numa janela de 60 ms, suavizado em
# 20 ms; assim ele começa a baixar antes do pico e volta devagar (pico máximo -1,2 dBFS)
from scipy.ndimage import minimum_filter1d, uniform_filter1d
thr = 10 ** (-1.2 / 20)
need = np.minimum(1.0, thr / np.maximum(np.abs(mix).max(1), 1e-9))
g = uniform_filter1d(minimum_filter1d(need, int(0.060 * SR)), int(0.020 * SR))
mix *= g[:, None]
gr_db = 20 * np.log10(np.maximum(g, 1e-6))
print('redução do limitador (dB, média por trecho de 30 s):', ' '.join(f'{k * 30}s:{gr_db[k * 30 * SR:(k + 1) * 30 * SR].mean():.1f}' for k in range(int(DUR // 30) + 1)))
mix = np.clip(mix, -thr, thr)
print(f'loudness: {lu:.1f} -> {lufs(mix):.1f} LUFS; pico {20 * np.log10(np.abs(mix).max()):.1f} dBFS')

from scipy.io import wavfile
wavfile.write(saida, SR, mix.astype(np.float32))
print('salvo em', saida)
