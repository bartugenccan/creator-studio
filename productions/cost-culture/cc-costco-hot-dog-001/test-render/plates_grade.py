"""Alt künye/altyazı bantları için yumuşak koyulaştırma (1920 ölçeğinde y başlangıç, y tam, güç)."""
import sys
from pathlib import Path
from PIL import Image
src, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
G = {'hero': (1130, 1300, 0.78), 'close': (1100, 1290, 0.82), 'coins': (1030, 1220, 0.88), 'factory': (950, 1260, 0.86)}
for n, (y0, y1, k) in G.items():
    im = Image.open(src / f'{n}.png').convert('RGB'); w, h = im.size; s = h / 1920
    col = Image.new('L', (1, h))
    for y in range(h):
        t = min(1.0, max(0.0, (y / s - y0) / (y1 - y0))); t = t * t * (3 - 2 * t)
        col.putpixel((0, y), int(255 * k * t))
    Image.composite(Image.new('RGB', im.size, (12, 11, 10)), im, col.resize(im.size)).save(out / f'{n}.png')
print('graded')
