"""Anime Explained PoC 01 — karşılaştırma için shikai bıçak maskesi + Remotion yerleşim verisi (layout.json)."""
import json
from pathlib import Path
from PIL import Image, ImageDraw

W = Path('D:/creator-studio/inbox/anime-explained-poc-01/work')
SPR = W / 'sprites'
# Zangetsu (shikai): bıçak + sargılı kabza (kaynak piksel koordinatları, temiz sprite tuvali)
BLADE = [(98, 216), (140, 222), (392, 325), (388, 331), (300, 351), (268, 348), (126, 293), (134, 252), (100, 238)]
im = Image.open(SPR / 'ichigo-shikai.png').convert('RGBA')
m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(BLADE, fill=255)
blade = Image.new('RGBA', im.size, (0, 0, 0, 0)); blade.paste(im, (0, 0), m)
blade.save(SPR / 'shikai-blade.png')

def front_foot(name):
    s = Image.open(SPR / f'{name}.png').convert('RGBA'); meta = json.loads((SPR / 'sprites.json').read_text(encoding='utf-8'))['sprites'][name]
    y = meta['baseline_y'] - 3; a = s.getchannel('A').load()
    xs = [x for x in range(s.width) if a[x, y]]
    return {'canvas': list(s.size), 'baseline_y': meta['baseline_y'], 'front_foot_x': max(xs), 'rear_foot_x': min(xs)}

layout = {n: front_foot(n) for n in ['ichigo-shikai', 'ichigo-bankai', 'byakuya']}
layout['shikai_blade_poly'] = BLADE
(W / 'sprites' / 'layout.json').write_text(json.dumps(layout, indent=2), encoding='utf-8')
print(json.dumps(layout))
