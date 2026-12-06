"""Prepara as texturas e imagens da etapa 2 (assets/raw/s2 -> assets/tex).
uso: .venv/bin/python -I tools/prep_s2.py [nome ...]   (sem nomes: tudo o que ainda não existe)
Os arquivos de origem são tratados só como imagens."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
RAW, OUT = 'assets/raw/s2/', 'assets/tex/'

def load(name): return Image.open(RAW + name)
def fit(im, w, h=None):
    if h is None: h = round(im.height * w / im.width)
    return im.resize((w, h), Image.LANCZOS)
def save(im, name, q=92):
    im.convert('RGB').save(OUT + name, quality=q, subsampling=0); print('ok', name, im.size)

def eqmap(src, dst, w=4096, shift=0.0, gain=1.0, gray_to_rgb=None, desat=None, fill=False):
    """mapa global equirretangular -> w x w/2; shift = fração da largura para rolar (muda o meridiano central)"""
    def job():
        im = load(src)
        if im.mode not in ('RGB', 'L'): im = im.convert('RGB' if im.mode in ('RGBA', 'P', 'CMYK') else 'L')
        im = fit(im, w, w // 2)
        if fill:       # falhas sem dado (pixels pretos): preenche com a média da vizinhança, para não aparecerem buracos
            rgb = im.convert('RGB'); arr = np.asarray(rgb)
            hole = Image.fromarray(((arr.max(2) < 8) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
            valid = Image.eval(hole, lambda v: 255 - v)
            masked = Image.composite(rgb, Image.new('RGB', rgb.size), valid)
            num = np.asarray(masked.filter(ImageFilter.GaussianBlur(24))).astype(np.float32)
            den = np.asarray(valid.filter(ImageFilter.GaussianBlur(24))).astype(np.float32)[..., None] / 255.0
            filled = Image.fromarray(np.clip(num / np.maximum(den, 0.02), 0, 255).astype(np.uint8))
            im = Image.composite(rgb, filled, valid.filter(ImageFilter.GaussianBlur(2)))
        a = np.asarray(im).astype(np.float32) * gain
        if a.ndim == 2:
            tint = np.array(gray_to_rgb or [1, 1, 1], dtype=np.float32)
            a = a[..., None] * tint
        if desat:      # mosaico de cor realçada: mantém o relevo (luminância) e aproxima da cor natural
            keep, tint = desat
            lum = (a * np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)).sum(-1, keepdims=True)
            a = a * keep + lum * np.array(tint, dtype=np.float32) * (1 - keep)
        if shift: a = np.roll(a, int(round(shift * w)), axis=1)
        save(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), dst)
    return job

def photo(src, dst, w=4096, crop=None, blur=0.0):
    def job():
        im = load(src).convert('RGB')
        if crop: im = im.crop(crop)
        im = fit(im, w)
        if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
        save(im, dst)
    return job

def jades():
    # recorte de 48 x 48 pixels originais em torno da galáxia (posição do manifesto), ampliado ~43x (interpolação suave)
    im = load('jades_z14_esawebb_jades5_large.jpg').convert('RGB')
    cx, cy, h = 7456, 5626, 24      # centro da mancha vermelha (a galáxia); a mancha clara ao lado é uma galáxia mais próxima
    c = im.crop((cx - h, cy - h, cx + h, cy + h)).filter(ImageFilter.GaussianBlur(1.0))
    save(c.resize((2048, 2048), Image.BICUBIC).filter(ImageFilter.GaussianBlur(14)), 'jades_z14.jpg')

def rings():
    # perfil radial dos anéis de Saturno (Björn Jónsson, a partir de dados da Voyager e da Cassini):
    # cor x brilho em luz refletida; opacidade = 1 - transparência. Uma amostra a cada ~5 km.
    col = np.loadtxt(RAW + 'saturn_rings_bjj_color.txt')
    br = np.loadtxt(RAW + 'saturn_rings_bjj_backscattered.txt')
    tr = np.loadtxt(RAW + 'saturn_rings_bjj_transparency.txt')
    n = min(len(col), len(br), len(tr)); col, br, tr = col[:n], br[:n], tr[:n]
    w = 4096; idx = (np.arange(n) * w // n)
    def box(v): return np.array([v[idx == i].mean(0) for i in range(w)])
    rgb = box(col * br[:, None]) * np.array([1.0, 0.95, 0.86]); al = box(1 - tr)      # leve tom bege, como nas fotos em cor natural da Cassini
    im = np.concatenate([np.clip(rgb, 0, 1) ** (1 / 2.2), np.clip(al, 0, 1)[:, None]], -1)      # cor em sRGB, alfa linear
    Image.fromarray((im * 255 + 0.5).astype(np.uint8)[None].repeat(4, 0), 'RGBA').save(OUT + 'saturn_ring.png'); print('ok saturn_ring.png', n, 'amostras')

def cutout(src, dst, thr=14, crop=None, keep_glow=False, flip=False):
    """Foto de sonda com fundo preto -> PNG com transparência. A máscara é a silhueta do corpo:
    limiar de brilho, maior região conectada e buracos internos preenchidos (sombras dentro do corpo
    continuam opacas). Imprime a caixa da silhueta em pixels, usada para acertar a escala física."""
    def job():
        im = load(src)
        if im.mode == 'RGBA':
            bg = Image.new('RGBA', im.size, (0, 0, 0, 255)); im = Image.alpha_composite(bg, im)
        im = im.convert('RGB')
        if crop: im = im.crop(crop)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)       # a imagem original vem espelhada (como no detector)
        a = np.asarray(im).astype(np.float32); lum = a.max(2)
        k = max(1, max(im.size) // 400)                       # trabalha numa versão reduzida
        small = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(k)).resize((im.width // k, im.height // k), Image.BILINEAR))
        m = small > thr
        H, W = m.shape
        # maior componente conectada
        lab = np.zeros(m.shape, np.int32); best, bestn, cur = 0, 0, 0
        for y0, x0 in zip(*np.where(m)):
            if lab[y0, x0]: continue
            cur += 1; st = [(y0, x0)]; lab[y0, x0] = cur; n = 0
            while st:
                y, x = st.pop(); n += 1
                for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not lab[yy, xx]: lab[yy, xx] = cur; st.append((yy, xx))
            if n > bestn: best, bestn = cur, n
        body = lab == best
        # preenche buracos: tudo o que não é alcançável a partir da borda
        ext = np.zeros(m.shape, bool); st = [(y, x) for y in range(H) for x in (0, W - 1)] + [(y, x) for x in range(W) for y in (0, H - 1)]
        while st:
            y, x = st.pop()
            if 0 <= y < H and 0 <= x < W and not ext[y, x] and not body[y, x]:
                ext[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
        sil = ~ext
        ys, xs = np.where(sil); box = (xs.min() * k, ys.min() * k, (xs.max() + 1) * k, (ys.max() + 1) * k)
        al = Image.fromarray((sil * 255).astype(np.uint8)).resize(im.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.2 * k))
        al = np.asarray(al).astype(np.float32) / 255.0
        al = np.clip((al - 0.35) / 0.3, 0, 1)
        if keep_glow: al = np.maximum(al, np.clip(lum / 255.0 * 1.6, 0, 1))      # mantém jatos e coma em volta
        out = np.dstack([a, al * 255]).astype(np.uint8)
        Image.fromarray(out, 'RGBA').save(OUT + dst)
        # maior corda da silhueta (px), para acertar a escala física pela maior corda do modelo 3D
        edge = sil & ~(np.roll(sil, 1, 0) & np.roll(sil, -1, 0) & np.roll(sil, 1, 1) & np.roll(sil, -1, 1))
        ey, ex = np.where(edge); pts = np.stack([ex, ey], -1).astype(np.float32)[::max(1, len(ex) // 1500)]
        chord = float(np.sqrt(((pts[:, None] - pts[None]) ** 2).sum(-1)).max()) * k
        print('ok', dst, im.size, 'silhueta', tuple(int(v) for v in box), 'maior corda %.0f px' % chord, 'centro da caixa', ((box[0] + box[2]) / 2, (box[1] + box[3]) / 2))
    return job

JOBS = {
    'omegacen.jpg': photo('omegacen_eso1119b_large.jpg', 'omegacen.jpg'),
    'lmc.jpg': photo('lmc_noirlab2030a_large.jpg', 'lmc.jpg'),
    'm31.jpg': photo('m31_galex_PIA15416_orig.jpg', 'm31.jpg'),
    'milkyway.jpg': photo('milkyway_PIA10748_orig.jpg', 'milkyway.jpg'),
    'virgo.jpg': photo('virgo_rubin_noirlab2521a_pubjpg.jpg', 'virgo.jpg', w=4000),
    'jades_z14.jpg': jades,
    'ic1101.jpg': photo('ic1101_legacysurvey_dr9_0262.jpg', 'ic1101.jpg', w=3000),
    'mars.jpg': eqmap('mars_viking_color_925m_usgs.tif', 'mars.jpg'),
    'ganymede.jpg': eqmap('ganymede_voyager_galileo_color_1435m_usgs.tif', 'ganymede.jpg', fill=True),
    'pluto.jpg': eqmap('pluto_color_PIA11707.jpg', 'pluto.jpg', desat=(0.45, [1.0, 0.90, 0.78])),      # mapa global em cor realçada (New Horizons), atenuada para perto da cor natural
    'vesta.jpg': eqmap('vesta_dawn_fc_hamo_global_74ppd_usgs.tif', 'vesta.jpg', gray_to_rgb=[1.0, 0.97, 0.93]),
    'mercury.jpg': eqmap('mercury_messenger_color_665m_v3_usgs.tif', 'mercury.jpg', desat=(0.25, [1.06, 1.0, 0.93]), fill=True),
    'ceres.jpg': eqmap('ceres_dawn_fc_global_20ppd_usgs.tif', 'ceres.jpg', gray_to_rgb=[1.0, 0.98, 0.95]),
    'neptune.jpg': eqmap('neptune_bjj_1800.jpg', 'neptune.jpg', w=2048),
    'uranus.jpg': eqmap('uranus_2k_sss.jpg', 'uranus.jpg', w=2048),
    'saturn.jpg': eqmap('saturn_bjj_2880.jpg', 'saturn.jpg', w=4096),
    'saturn_ring.png': rings,
    'dimorphos.png': cutout('dimorphos_draco_11s_before_impact.png', 'dimorphos.png', thr=52, flip=True),
    'bennu.png': cutout('bennu_polycam_mosaic_20181202.png', 'bennu.png', thr=10),
    'c67p.png': cutout('67p_navcam_20150314.jpg', 'c67p.png', thr=70, keep_glow=True),
    'eros.png': cutout('eros_near_PIA02467.jpg', 'eros.png', thr=14),
    'venus_radar.jpg': eqmap('venus_magellan_c3mdir_colorized_4641m_usgs.tif', 'venus_radar.jpg'),
}
if __name__ == '__main__':
    names = sys.argv[1:] or [n for n in JOBS if not os.path.exists(OUT + n)]
    for n in names:
        try: JOBS[n]()
        except FileNotFoundError as e: print('faltando', n, e)
