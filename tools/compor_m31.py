#!/usr/bin/env python3
"""Andrômeda em luz visível: mosaico do Hubble (PHAT + PHAST, 2025) completado nas bordas.

O mosaico cobre só a faixa central do disco (2,34° × 0,55° de um disco de ≈ 3,2°). Para o vídeo:
  1. gira a imagem em torno do núcleo para o eixo maior ficar na horizontal (orientação medida no
     manifesto: norte 125° à direita da vertical; eixo maior em PA 38°);
  2. reduz para 2,334″/px e centra o núcleo numa tela maior, que cabe o disco inteiro com folga;
  3. preenche o que falta, nesta ordem: reflexo do lado oposto pelo núcleo (a galáxia é quase
     simétrica), espelho pelo eixo maior, espelho pelo eixo menor e, por fim, um disco exponencial
     ajustado ao perfil medido na própria foto. Cada fonte entra com transição suave. M32 é
     excluída dos reflexos para não aparecer duplicada.
Saída: assets/tex/m31_hst.jpg e a escala em anos-luz por pixel (para halfKm em src/data.js).

Uso: .venv/bin/python -I tools/compor_m31.py
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

Image.MAX_IMAGE_PIXELS = None
SRC = 'assets/raw/s2/m31_hubble_heic2501a_pub10k.tif'
OUT = 'assets/tex/m31_hst.jpg'
ARCSEC_PX = 0.8436             # manifesto C (140,60′ em 10000 px)
NORTE = 125.0                  # graus à direita da vertical (manifesto C)
PA = 38.0                      # eixo maior, graus a leste do norte
D_LY = 761e3 * 3.26156         # 761 kpc (Li et al. 2021), o mesmo de docs/DADOS.md
COSI = 0.26                    # razão de eixos aparente do disco (i ≈ 77°, mais a espessura)
W, H = 6144, 1920              # tela final
F = 0.3614                     # redução: 17.000 px da tela cheia → 6144


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def main():
    im = Image.open(SRC).convert('RGB')
    a = np.asarray(im, np.float32) / 255.0
    lum = a.mean(2)
    valid = lum > 1.5 / 255
    valid = ndi.binary_closing(valid, iterations=3)
    valid = ndi.binary_fill_holes(valid)
    valid = ndi.binary_erosion(valid, iterations=6)          # tira a borda serrilhada e escura

    # núcleo: centro do bojo (pico da luz muito suavizada) refinado no pico fino perto dele;
    # M32 é compacta e brilha mais no pico fino, por isso o bojo vem primeiro
    yy, xx = np.ogrid[:lum.shape[0], :lum.shape[1]]
    big = ndi.gaussian_filter(lum * valid, 120)
    by, bx = np.unravel_index(np.argmax(big), big.shape)
    sm = ndi.gaussian_filter(lum * valid, 12)
    near = sm * ((xx - bx) ** 2 + (yy - by) ** 2 < 400 ** 2)
    ny, nx = np.unravel_index(np.argmax(near), near.shape)
    print(f'núcleo no pixel ({nx}, {ny})')

    # M32: o pico fino mais forte fora do bojo, para excluir dos reflexos
    sm2 = sm * ((xx - nx) ** 2 + (yy - ny) ** 2 > 900 ** 2)
    my, mx = np.unravel_index(np.argmax(sm2), sm2.shape)
    print(f'M32 no pixel ({mx}, {my})')

    # ângulo do eixo maior na imagem, medido no sentido horário a partir da vertical
    ang = NORTE - PA
    rot = 90.0 - ang          # quanto girar (anti-horário, em graus) para o eixo maior ficar na horizontal
    print(f'eixo maior a {ang:.1f}° da vertical; giro de {rot:.2f}°')

    def to_canvas(arr, order=1):
        """gira em torno do núcleo, reduz por F e centra o núcleo na tela W × H"""
        # transformação inversa: (y, x) da tela → (y, x) da imagem original
        c, s = np.cos(np.radians(rot)), np.sin(np.radians(rot))
        cy, cx = H / 2, W / 2
        Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
        u, v = (X - cx) / F, (Y - cy) / F               # px da imagem original, já girada
        # desfaz o giro (a imagem foi girada de rot no sentido anti-horário na tela)
        xo = c * u + s * v + nx
        yo = -s * u + c * v + ny
        if arr.ndim == 2:
            return ndi.map_coordinates(arr, [yo, xo], order=order, mode='constant', cval=0)
        return np.stack([ndi.map_coordinates(arr[..., k], [yo, xo], order=order, mode='constant', cval=0)
                         for k in range(arr.shape[2])], -1)

    # reduz antes com um filtro (evita serrilhado), depois leva para a tela
    pre = ndi.gaussian_filter(a, (0.5 / F, 0.5 / F, 0))
    img = to_canvas(pre)
    val = to_canvas(valid.astype(np.float32)) > 0.5
    m32 = np.zeros_like(valid, dtype=np.float32); m32[(xx - mx) ** 2 + (yy - my) ** 2 < 420 ** 2] = 1
    m32c = to_canvas(m32) > 0.5
    del a, pre, sm, sm2

    # coordenadas do disco na tela (núcleo no centro, eixo maior em x)
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    x, y = X - W / 2, Y - H / 2
    rdisk = np.hypot(x, y / COSI)

    FE = 90.0                                        # largura da transição, em px da tela final

    def peso(v):
        return smoothstep(0, FE, ndi.distance_transform_edt(v))

    def ref(arr, kind):
        if kind == 'ponto':
            return arr[::-1, ::-1]
        if kind == 'y':
            return arr[::-1, :]
        return arr[:, ::-1]

    # disco exponencial ajustado ao perfil medido (mediana em anéis do disco)
    lumc = img.mean(2)
    rb = np.arange(0, rdisk[val].max(), 40)
    prof, cor = [], []
    for r0 in rb:
        sel = val & (rdisk >= r0) & (rdisk < r0 + 40)
        if sel.sum() < 400:
            prof.append(np.nan); cor.append([np.nan] * 3); continue
        prof.append(np.median(lumc[sel])); cor.append(np.median(img[sel], 0))
    prof, cor = np.array(prof), np.array(cor)
    ok = np.isfinite(prof)
    rmax = rb[ok].max()
    fit = ok & (rb > 0.45 * rmax) & (rb < 0.92 * rmax) & (prof > 0)
    k, b = np.polyfit(rb[fit], np.log(prof[fit]), 1)
    print(f'disco: escala {(-1 / k) * F ** -1 * ARCSEC_PX * D_LY / 206265:.0f} anos-luz; ajuste de {fit.sum()} anéis')
    cor_ext = np.nanmedian(cor[fit], 0); cor_ext = cor_ext / cor_ext.mean()
    model = np.exp(b + k * rdisk)[..., None] * cor_ext[None, None, :]
    # perto do centro o modelo não manda (lá a foto ou os reflexos cobrem)
    model = model.astype(np.float32)

    # cópia sem M32 para os reflexos: tira o excesso de luz de M32 (perfil radial medido em volta dela)
    cy_, cx_ = ndi.center_of_mass(m32c)
    rr = np.hypot(X - cx_, Y - cy_)
    RM = 160.0
    fundo = np.median(img[(rr > RM) & (rr < RM + 30) & val], 0)
    sem = img.copy()
    for r0 in np.arange(0, RM, 3.0):
        anel = (rr >= r0) & (rr < r0 + 3) & val
        if anel.sum() < 5:
            continue
        exc = np.clip(np.median(img[anel], 0) - fundo, 0, None)
        sem[anel] = np.clip(img[anel] - exc, 0, None)
    sem = np.where((rr < RM)[..., None], ndi.gaussian_filter(sem, (1.2, 1.2, 0)), sem)
    print(f'M32 removida da cópia usada nos reflexos (centro na tela: {cx_:.0f}, {cy_:.0f})')

    out = model
    for kind in ['x', 'y', 'ponto']:                 # do menos ao mais parecido com o original
        v = ref(val, kind)
        w = peso(v)[..., None]
        out = ref(sem, kind) * w + out * (1 - w)
    w = peso(val)[..., None]
    out = img * w + out * (1 - w)

    # nas partes fracas, tira as estrelas da Via Láctea na frente e o grão (o realce do vídeo os destacaria)
    # e suaviza a passagem entre a foto e o preenchimento
    fraco = 1 - smoothstep(0.05, 0.16, ndi.gaussian_filter(out.mean(2), 6))
    limpo = np.stack([ndi.gaussian_filter(ndi.median_filter(out[..., k], size=9), 2.0) for k in range(3)], -1)
    out = out * (1 - fraco[..., None]) + limpo * fraco[..., None]

    out = np.clip(out, 0, 1)
    Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(OUT, quality=95)
    lypp = ARCSEC_PX / F * D_LY / 206265
    print(f'salvo {OUT} ({W} × {H}); {lypp:.3f} anos-luz/px; halfKm = [{W / 2:.0f} * {lypp:.3f} * LY, {H / 2:.0f} * {lypp:.3f} * LY]')
    print(f'cobertura do mosaico original na tela: {val.mean() * 100:.1f}%')


if __name__ == '__main__':
    sys.exit(main())
