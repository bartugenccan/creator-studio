"""A/B comparison sheet (rows = objects; columns = A light, B light, A dark, B dark) via local headless Chrome. Reference-sheet tool (illustration direction review).
Usage: python -X utf8 compare.py <svg_a_dir> <svg_b_dir> <html_dir> <png_dir>
"""
import subprocess
import sys
from pathlib import Path

CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
a_dir, b_dir, html_dir, png_dir = (Path(x) for x in sys.argv[1:5])
html_dir.mkdir(parents=True, exist_ok=True)
png_dir.mkdir(parents=True, exist_ok=True)
names = [p.stem for p in sorted(a_dir.glob('*.svg'))]
CELL, GAP, PAD = 440, 28, 64


def uniq(svg, tag):
    # each inline copy gets its own ids so dark copies resolve their own (dark) CSS variables
    for pre in ('cc-', 'cb-'):
        svg = svg.replace(f'id="{pre}', f'id="{tag}{pre}').replace(f'#{pre}', f'#{tag}{pre}')
    return svg


def sheet(name, cols):
    """cols: list of (label, dir, surface)"""
    head = ''.join(f'<div class="h {surf}">{lab}</div>' for lab, _, surf in cols)
    rows = ''
    for n in names:
        for ci, (lab, d, surf) in enumerate(cols):
            svg = uniq((d / f'{n}.svg').read_text(encoding='utf-8'), f'x{ci}')
            rows += f'<div class="c {surf}">{svg}</div>'
    html = f'''<!doctype html><meta charset="utf-8"><style>
html,body{{margin:0;background:#E9E5DA}}
body{{font:500 14px/1 "IBM Plex Mono",Consolas,monospace;letter-spacing:.1em;text-transform:uppercase}}
.g{{display:grid;grid-template-columns:repeat({len(cols)},{CELL}px);gap:{GAP}px;padding:{PAD}px}}
.c{{width:{CELL}px;height:{CELL}px}} .c svg{{width:100%;height:100%;display:block}}
.paper{{background:#F4F1E8;color:#141414}} .ink{{background:#141414;color:#F4F1E8;--cc-shadow:#34302B;--cc-hatch:#6B645A}}
.h{{padding:18px 20px;opacity:.9}}
</style><body><div class="g">{head}{rows}</div></body>'''
    f = html_dir / f'{name}.html'
    f.write_text(html, encoding='utf-8')
    w = PAD * 2 + len(cols) * CELL + (len(cols) - 1) * GAP
    h = PAD * 2 + 50 + GAP + len(names) * CELL + (len(names) - 1) * GAP
    out = png_dir / f'{name}.png'
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    f'--window-size={w},{h}', f'--screenshot={out}', f.as_uri()], check=True, capture_output=True)
    print(out, f'{w * 2}x{h * 2}')


sheet('compare-a-b', [('A · Retro · light', a_dir, 'paper'), ('B · Refined · light', b_dir, 'paper'),
                      ('A · Retro · dark', a_dir, 'ink'), ('B · Refined · dark', b_dir, 'ink')])
sheet('b-only-light-dark', [('B · light', b_dir, 'paper'), ('B · dark', b_dir, 'ink')])
