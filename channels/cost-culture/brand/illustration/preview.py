"""Builds contact sheet + light/dark previews (HTML -> PNG via local headless Chrome). Reference-sheet tool (illustration direction review).
Usage: python -X utf8 preview.py <svg_dir> <html_dir> <png_dir>
"""
import subprocess
import sys
from pathlib import Path

CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
svg_dir, html_dir, png_dir = (Path(a) for a in sys.argv[1:4])
html_dir.mkdir(parents=True, exist_ok=True)
png_dir.mkdir(parents=True, exist_ok=True)
svgs = [(p.stem, p.read_text(encoding='utf-8')) for p in sorted(svg_dir.glob('*.svg'))]

BASE = '''<!doctype html><meta charset="utf-8"><style>
html,body{margin:0}
body{background:%(bg)s;--cc-shadow:%(shadow)s;font:500 15px/1.2 "IBM Plex Mono",Consolas,monospace;color:%(fg)s;letter-spacing:.08em}
.grid{display:grid;grid-template-columns:repeat(%(cols)d,%(cell)dpx);gap:%(gap)dpx;padding:%(pad)dpx}
.cell svg{width:%(cell)dpx;height:%(cell)dpx;display:block}
.cell div{margin-top:10px;text-transform:uppercase;opacity:.55}
</style><body><div class="grid">%(cells)s</div></body>'''


def page(name, bg, fg, shadow, cols, cell, gap, pad, labels=True):
    cells = ''.join(f'<div class="cell">{s}' + (f'<div>{n[3:].replace("-", " ")}</div>' if labels else '') + '</div>' for n, s in svgs)
    html = BASE % dict(bg=bg, fg=fg, shadow=shadow, cols=cols, cell=cell, gap=gap, pad=pad, cells=cells)
    f = html_dir / f'{name}.html'
    f.write_text(html, encoding='utf-8')
    rows = -(-len(svgs) // cols)
    w = pad * 2 + cols * cell + (cols - 1) * gap
    h = pad * 2 + rows * (cell + (40 if labels else 0)) + (rows - 1) * gap
    out = png_dir / f'{name}.png'
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    f'--window-size={w},{h}', f'--screenshot={out}', f.as_uri()], check=True, capture_output=True)
    print(out, f'{w*2}x{h*2}')


page('contact-sheet', '#F4F1E8', '#141414', '#141414', 5, 600, 40, 80)
page('preview-light', '#F4F1E8', '#141414', '#141414', 3, 560, 60, 90)
page('preview-dark', '#141414', '#F4F1E8', '#34302B', 3, 560, 60, 90)
