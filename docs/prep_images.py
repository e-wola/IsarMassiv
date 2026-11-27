# Convert raw AI photos (src/img-raw/*.webp) to responsive WebP in site/img: <name>-480/800/1200.webp
from PIL import Image
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
raw, out = root / 'src' / 'img-raw', root / 'site' / 'img'
out.mkdir(parents=True, exist_ok=True)
for f in sorted(x for x in raw.iterdir() if x.suffix in ('.webp','.png') and x.stem != 'logo'):
    im = Image.open(f).convert('RGB')
    for w in (480, 800, 1200):
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).save(out / f'{f.stem}-{w}.webp', 'WEBP', quality=76, method=6)
    print(f.stem, im.size)
