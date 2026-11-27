# User-supplied logo (src/img-raw/user-logo.webp) + icon (src/img-raw/user-icon.png) -> light/dark logo variants, favicons, icons, OG image in site/
# The wordmark in the source is near-white: for light backgrounds it is recoloured to ink, for dark backgrounds the grey subline is lightened.
from PIL import Image
import numpy as np, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = Image.open(root/'src/img-raw/user-logo.webp').convert('RGBA')
a = np.asarray(src).astype(float)
rgb, al = a[..., :3], a[..., 3]
lum = rgb.mean(axis=2); sat = rgb.max(axis=2) - rgb.min(axis=2)
white = (lum > 190) & (sat < 30)
grey = (lum > 60) & (lum <= 140) & (sat < 30)
INK = np.array([0x12, 0x16, 0x1A], float)
light = rgb.copy(); light[white] = INK
dark = rgb.copy(); dark[white] = (255, 255, 255); dark[grey] = (0xC9, 0xCE, 0xD2)
def mk(c): return Image.fromarray(np.dstack([c, al]).astype('uint8'), 'RGBA')
L, D = mk(light), mk(dark)
bb = src.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
pad = 8; bb = (max(bb[0]-pad, 0), max(bb[1]-pad, 0), min(bb[2]+pad, src.width), min(bb[3]+pad, src.height))
out = root/'site/img'; out.mkdir(parents=True, exist_ok=True)
for name, im2 in (('logo-light', L), ('logo-dark', D)):
    c = im2.crop(bb)
    for w in (240, 480):
        c.resize((w, round(c.height*w/c.width)), Image.LANCZOS).save(out/f'{name}-{w}.webp', 'WEBP', quality=90, method=6)
    c.resize((480, round(c.height*480/c.width)), Image.LANCZOS).save(out/f'{name}-480.png', optimize=True)
    print(name, c.size)
ic = Image.open(root/'src/img-raw/user-icon.png').convert('RGBA')
for sz, n in ((180, 'apple-touch-icon.png'), (192, 'icon-192.png'), (512, 'icon-512.png'), (32, 'favicon-32.png'), (64, 'favicon-64.png')):
    (ic if sz == 180 else ic.resize((sz, sz), Image.LANCZOS)).save(root/'site'/n, optimize=True)
og = Image.new('RGB', (1200, 630), (0x12, 0x16, 0x1A))
lg = D.crop(bb); k = 860 / lg.width; lg = lg.resize((860, round(lg.height*k)), Image.LANCZOS)
og.paste(lg, ((1200-860)//2, (630-lg.height)//2), lg)
og.paste(Image.new('RGB', (1200, 14), (0xF0, 0xB3, 0x23)), (0, 616))
og.save(out/'og-image.png', optimize=True); print('ok', lg.size)
