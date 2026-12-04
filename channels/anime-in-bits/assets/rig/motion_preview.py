"""Motion review sheets for a PNG frame sequence (provider independent).

Writes to --out:
  <name>-sheet.png   every frame side by side at an integer zoom (pixel check), frame numbers on top
  <name>-phone.png   the same frames at phone display size (the 180x320 grid shown at ~0.35 of 1080x1920)
  <name>-onion.png   all frames stacked with fading alpha (arcs, foot sliding, popping)
  <name>-loop.mp4    looped playback at the clip fps (needs ffmpeg on PATH; skipped with --no-mp4)
Usage: python motion_preview.py --frames <dir> --name <prefix> --fps 12 --out <dir> [--zoom 3]
"""
import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

FORBIDDEN = 'd:/creator-studio-media'
BG = (58, 64, 92, 255)
PHONE = 6 * 0.35          # 6 px per grid cell in 1080x1920, shown at ~35 % on a phone


def guard(p: Path):
    if str(p.resolve()).replace('\\', '/').lower().startswith(FORBIDDEN):
        sys.exit('refusing forbidden media path')


def on_bg(im):
    b = Image.new('RGBA', im.size, BG)
    b.alpha_composite(im)
    return b


def strip(frames, zoom, label=True):
    w, h = frames[0].size
    pad = 12 if label else 0
    sheet = Image.new('RGBA', (len(frames) * w * zoom, h * zoom + pad), BG)
    d = ImageDraw.Draw(sheet)
    for i, f in enumerate(frames):
        sheet.paste(on_bg(f).resize((w * zoom, h * zoom), Image.NEAREST), (i * w * zoom, pad))
        if label:
            d.text((i * w * zoom + 2, 0), str(i), fill=(230, 230, 230, 255))
    return sheet


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--frames', required=True)
    ap.add_argument('--name', required=True)
    ap.add_argument('--fps', type=float, required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--zoom', type=int, default=3)
    ap.add_argument('--no-mp4', action='store_true')
    a = ap.parse_args()
    out = Path(a.out)
    guard(out)
    out.mkdir(parents=True, exist_ok=True)
    paths = sorted(Path(a.frames).glob(a.name + '_*.png'))
    if not paths:
        sys.exit('no frames for ' + a.name)
    frames = [Image.open(p).convert('RGBA') for p in paths]
    if len({f.size for f in frames}) != 1:
        sys.exit('frames differ in size; export with --no-trim')
    w, h = frames[0].size
    strip(frames, a.zoom).save(out / f'{a.name}-sheet.png')
    ph = strip(frames, 1, label=False)
    ph.resize((max(1, round(ph.width * PHONE)), max(1, round(ph.height * PHONE))), Image.BILINEAR).save(out / f'{a.name}-phone.png')
    onion = Image.new('RGBA', (w, h), BG)
    for i, f in enumerate(frames):
        k = 0.25 + 0.75 * (i + 1) / len(frames)
        g = f.copy()
        g.putalpha(g.split()[3].point(lambda v: int(v * k)))
        onion.alpha_composite(g)
    onion.resize((w * a.zoom, h * a.zoom), Image.NEAREST).save(out / f'{a.name}-onion.png')
    if not a.no_mp4 and shutil.which('ffmpeg'):
        with tempfile.TemporaryDirectory() as td:
            for i, f in enumerate(frames * 3):
                z = on_bg(f).resize((w * 4, h * 4), Image.NEAREST)
                z = z.crop((0, 0, z.width // 2 * 2, z.height // 2 * 2))
                z.convert('RGB').save(Path(td) / f'{i:04d}.png')
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-framerate', str(a.fps), '-i', str(Path(td) / '%04d.png'),
                            '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', str(out / f'{a.name}-loop.mp4')], check=True)
    print(out)


if __name__ == '__main__':
    main()
