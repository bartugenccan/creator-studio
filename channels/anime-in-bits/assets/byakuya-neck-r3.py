"""Byakuya neck r3: shading-only correction on top of the approved neck-r2 sprite.

r2 fixed the neck length at native size. Scaled about 6x in the release close-ups,
the exposed neck still reads as one flat, face-wide skin block. r3 keeps every
silhouette pixel, the collar and the face. It changes only skin pixels below the ear:
jaw cast shadow, darker nape and a thin rim on the throat. Inputs are read-only;
outputs go to a new directory.
"""
import argparse
from pathlib import Path

from PIL import Image

LIGHT = (240, 184, 158)
MID = (221, 165, 141)
SHADE = (207, 146, 124)
DEEP = (175, 119, 107)
NECK = (68, 62, 90, 73)  # x0, y0, x1, y1 inclusive, native grid


def is_skin(p):
    r, g, b, a = p
    return a >= 128 and r > 140 and r - b > 40


def shade(src: Image.Image) -> Image.Image:
    out = src.copy()
    px = out.load()
    x0, y0, x1, y1 = NECK
    for y in range(y0, y1 + 1):
        row = [x for x in range(x0, x1 + 1) if is_skin(px[x, y])]
        if not row:
            continue
        left, right = min(row), max(row)
        for x in row:
            a = px[x, y][3]
            tone = MID
            jaw = 67 - (x - 62) * 5 / 16   # jawline rises from chin toward the ear
            if y <= jaw + 1:
                tone = DEEP          # cast shadow directly under the jaw
            elif y <= jaw + 3:
                tone = SHADE         # softer edge of the jaw shadow
            if x >= right - 3:
                tone = DEEP if x >= right - 1 else SHADE  # nape turns away from light
            if x == left and y >= 66:
                tone = LIGHT         # throat rim
            px[x, y] = tone + (a,)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--library', required=True, help='MEDIA_DIR/library/anime-in-bits')
    args = ap.parse_args()
    lib = Path(args.library)
    if str(lib.resolve()).replace('\\', '/').lower().startswith('d:/creator-studio-media'):
        raise SystemExit('refusing forbidden media path')
    src = lib / 'revisions' / 'byakuya-neck-r2' / 'byakuya.png'
    dest = lib / 'revisions' / 'byakuya-neck-r3'
    dest.mkdir(parents=True, exist_ok=False)
    shade(Image.open(src).convert('RGBA')).save(dest / 'byakuya.png')
    print(dest / 'byakuya.png')


if __name__ == '__main__':
    main()
