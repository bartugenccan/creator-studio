"""Artwork handoff package for one rig spec (channels/anime-in-bits/rig-specs/<spec>.json).

The package only copies and annotates the approved master. It never draws character art: overlays are
boxes, labels, joint markers and overlap rings; pose diagrams are line/point schematics.
Output (a new directory, never overwritten):
  00-master.png / 00-master-x4.png    approved master, byte copy + nearest x4 view (the target assembled look)
  01-separation.png                   master x3 with a labelled region box per layer
  02-joints-overlap.png               master x3 with joints, bones and overlap rings
  03-stacking.png                     back-to-front layer order with the master region of each
  04-poses.png                        schematics: rest, grip, release, guide (joint positions and angles)
  05-sheet-template.png + sheet.json  empty cell sheet for artwork delivery (one canvas-size cell per layer)
  spec.json, README.md                exact requirements; README is the human checklist
Usage: python make_handoff.py --spec <spec.json> --library <MEDIA_DIR>/library/anime-in-bits --out <dir> [--sheet-scale 4]
"""
import argparse
import hashlib
import json
import math
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageDraw

FORBIDDEN = 'd:/creator-studio-media'
BG = (70, 110, 170, 255)
COLS = [(255, 80, 80), (255, 170, 40), (250, 230, 60), (120, 230, 90), (60, 210, 200), (80, 150, 255),
        (170, 110, 255), (255, 110, 210), (255, 255, 255), (200, 160, 120)]


def guard(p: Path):
    if str(p.resolve()).replace('\\', '/').lower().startswith(FORBIDDEN):
        sys.exit('refusing forbidden media path')


def view(master, k):
    b = Image.new('RGBA', master.size, BG)
    b.alpha_composite(master)
    return b.resize((master.width * k, master.height * k), Image.NEAREST)


def box(d, r, k, col, label, width=2):
    x0, y0, x1, y1 = [v * k for v in r]
    d.rectangle([x0, y0, x1, y1], outline=col + (255,), width=width)
    tw = 6 * len(label) + 4
    d.rectangle([x0, y0 - 12, x0 + tw, y0], fill=(0, 0, 0, 200))
    d.text((x0 + 2, y0 - 12), label, fill=col + (255,))


def all_layers(spec):
    out = [dict(l, kind='layer') for l in spec['layers']]
    out += [dict(a, kind='alternate', z=None) for a in spec.get('alternates', [])]
    for n, a in spec.get('attachments', {}).items():
        out.append(dict(a, name=a.get('name', n), kind='attachment', z=None))
    return out


def separation(master, spec, k=3):
    z = view(master, k)
    over = Image.new('RGBA', z.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    for i, l in enumerate(sorted(spec['layers'], key=lambda l: l['z'])):
        box(d, l['region'], k, COLS[i % len(COLS)], l['name'] + ('' if l['required'] else ' (opt)'))
    z.alpha_composite(over)
    return z


def joints_view(master, spec, k=3):
    z = view(master, k)
    d = ImageDraw.Draw(z)
    J = spec['joints']
    chains = [('neck', 'shoulder_l', 'elbow_l', 'wrist_l', 'grip_l'), ('neck', 'shoulder_r', 'elbow_r', 'wrist_r'),
              ('hip_l', 'knee_l', 'ankle_l'), ('hip_r', 'knee_r', 'ankle_r')]
    for ch in chains:
        pts = [(J[n][0] * k, J[n][1] * k) for n in ch if n in J]
        d.line(pts, fill=(255, 255, 0, 255), width=2)
    r = (spec['overlap_px'] + 2) * k
    for n, (x, y) in J.items():
        d.ellipse([x * k - r, y * k - r, x * k + r, y * k + r], outline=(255, 60, 200, 255), width=2)
        d.ellipse([x * k - 3, y * k - 3, x * k + 3, y * k + 3], fill=(255, 255, 0, 255))
        d.text((x * k + r + 2, y * k - 6), f'{n} {x},{y}', fill=(255, 255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0, 255))
    return z


def stacking(master, spec):
    rows = sorted(spec['layers'], key=lambda l: (l['z'], l['name']))
    th = 96
    w = 520
    im = Image.new('RGBA', (w, 30 + len(rows) * (th + 8)), (32, 34, 48, 255))
    d = ImageDraw.Draw(im)
    d.text((8, 8), 'Stacking order: back (top of list) to front (bottom). z = draw order.', fill=(255, 255, 255, 255))
    for i, l in enumerate(rows):
        y = 30 + i * (th + 8)
        crop = master.crop(tuple(l['region']))
        s = min((th) / crop.height, 120 / crop.width)
        t = crop.resize((max(1, int(crop.width * s)), max(1, int(crop.height * s))), Image.NEAREST)
        cell = Image.new('RGBA', (120, th), BG)
        cell.alpha_composite(t, ((120 - t.width) // 2, (th - t.height) // 2))
        im.alpha_composite(cell, (8, y))
        d.text((140, y + 4), f"z{l['z']:>2}  {l['name']}  role={l['role']}{' side=' + l['side'] if l.get('side') else ''}"
               f"{'' if l['required'] else '  (optional)'}", fill=(255, 255, 255, 255))
        d.text((140, y + 22), 'visible: ' + l['visible'][:58], fill=(200, 200, 210, 255))
        d.text((140, y + 40), 'hidden:  ' + l['hidden'][:58], fill=(255, 190, 120, 255))
        if len(l['hidden']) > 58:
            d.text((140, y + 56), '         ' + l['hidden'][58:116], fill=(255, 190, 120, 255))
    return im


def poses(spec, k=2):
    """Line-and-point schematics only (no character drawing)."""
    J = spec['joints']
    W, H = spec['canvas']
    sd = spec.get('near_side', 'l')
    fs = 'r' if sd == 'l' else 'l'
    panels = [('rest (master)', J, None)]
    if f'grip_{sd}' in J:
        panels += [(f'grip: hand_{sd}_grip + sword', J, 'sword'), (f'release: hand_{sd}_open, sword falls', J, 'fall')]
    for p in spec.get('poses', []):
        panels.append((f"pose '{p['id']}'", {**J, **p['joints']}, None))
    im = Image.new('RGBA', (len(panels) * W * k, H * k + 40), (32, 34, 48, 255))
    d = ImageDraw.Draw(im)
    for i, (title, j, extra) in enumerate(panels):
        ox = i * W * k
        d.rectangle([ox, 30, ox + W * k - 1, 30 + H * k - 1], outline=(90, 90, 110, 255))
        d.text((ox + 4, 8), title, fill=(255, 255, 255, 255))
        P = lambda n: (ox + j[n][0] * k, 30 + j[n][1] * k)
        for ch in [('neck', f'shoulder_{fs}', f'elbow_{fs}', f'wrist_{fs}'), ('hip_r', 'knee_r', 'ankle_r'), ('hip_l', 'knee_l', 'ankle_l')]:
            pts = [P(n) for n in ch if n in j]
            if len(pts) > 1:
                d.line(pts, fill=(120, 120, 140, 255), width=3)
        if all(n in j for n in ('neck', 'hip_l', 'hip_r')):
            d.line([P('neck'), ((P('hip_l')[0] + P('hip_r')[0]) / 2, P('hip_l')[1])], fill=(120, 120, 140, 255), width=3)
        if 'neck' in j:
            d.ellipse([P('neck')[0] - 22, P('neck')[1] - 50, P('neck')[0] + 22, P('neck')[1] - 6], outline=(120, 120, 140, 255), width=3)
        arm = [P(f'{n}_{sd}') for n in ('shoulder', 'elbow', 'wrist')]
        if 'neck' in j:
            d.line([P('neck'), arm[0]], fill=(120, 120, 140, 255), width=3)
        d.line(arm, fill=(255, 220, 60, 255), width=4)
        for q in arm:
            d.ellipse([q[0] - 4, q[1] - 4, q[0] + 4, q[1] + 4], fill=(255, 90, 90, 255))
        ang = lambda a, b: math.degrees(math.atan2(j[b][1] - j[a][1], j[b][0] - j[a][0]))
        d.text((ox + 4, 30 + H * k - 40), f"upper arm {ang(f'shoulder_{sd}', f'elbow_{sd}'):.0f} deg, forearm {ang(f'elbow_{sd}', f'wrist_{sd}'):.0f} deg",
               fill=(255, 220, 60, 255))
        d.text((ox + 4, 30 + H * k - 24), '(0 deg = screen right, 90 = down)', fill=(180, 180, 190, 255))
        if extra:
            gx, gy = P(f'grip_{sd}')
            drop = 0 if extra == 'sword' else 40 * k
            d.line([(gx, gy - 10 * k + drop), (gx, gy + 170 * k + drop)], fill=(200, 220, 255, 255), width=3)
            d.rectangle([gx - 5 * k, gy + 8 * k + drop, gx + 5 * k, gy + 10 * k + drop], fill=(200, 220, 255, 255))
            if extra == 'fall':
                d.line([(gx + 14, gy), (gx + 14, gy + drop)], fill=(255, 120, 200, 255), width=2)
                d.text((gx + 18, gy + drop // 2), 'falls straight', fill=(255, 120, 200, 255))
    return im


def sheet_template(spec, scale):
    W, H = spec['canvas']
    names = [l['name'] for l in sorted(spec['layers'], key=lambda l: l['z'])]
    names += [a['name'] for a in spec.get('alternates', [])]
    names += [a.get('name', n) for n, a in spec.get('attachments', {}).items()]
    for p in spec.get('poses', []):
        names += [f"pose_{p['id']}/{n}" for n in p['layers']]
    cols = 6
    rows = math.ceil(len(names) / cols)
    cw, ch = W * scale, H * scale
    im = Image.new('RGBA', (cols * cw, rows * ch), (255, 0, 255, 255))
    d = ImageDraw.Draw(im)
    J = spec['joints']
    cells = []
    for i, n in enumerate(names):
        c, r = i % cols, i // cols
        x0, y0 = c * cw, r * ch
        d.rectangle([x0, y0, x0 + cw - 1, y0 + ch - 1], outline=(120, 0, 120, 255), width=2)
        d.text((x0 + 6, y0 + 6), n, fill=(60, 0, 60, 255))
        pj = next((p['joints'] for p in spec.get('poses', []) if n.startswith(f"pose_{p['id']}/")), {})
        for jn, (x, y) in {**J, **pj}.items():
            d.line([(x0 + x * scale - 4, y0 + y * scale), (x0 + x * scale + 4, y0 + y * scale)], fill=(120, 0, 120, 255))
            d.line([(x0 + x * scale, y0 + y * scale - 4), (x0 + x * scale, y0 + y * scale + 4)], fill=(120, 0, 120, 255))
        cells.append({'name': n, 'col': c, 'row': r})
    m = {'mode': 'cells', 'cell': [cw, ch], 'scale': scale, 'background': '#ff00ff', 'cells': cells,
         'note': 'Draw each part inside its own cell at its final canvas position (the purple crosses are the joints). '
                 'Delete guide text and crosses or keep them in the background colour. Any integer scale works if declared.'}
    return im, m


README = """# {character} · {form} · artwork handoff ({id})

Written for: whoever produces the layered artwork (an external image generator or an artist), and the
user who approves it. The target is the **approved master `00-master.png`**: the assembled layers must
look like it.

## Deliver
One artwork sheet (recommended) or one PNG per layer.

- **Sheet:** draw each part in its own cell of `05-sheet-template.png` ({cols}x{rows} cells, each cell =
  canvas {W}x{H} at x{scale}), at its final position, on the flat magenta background `#ff00ff`
  (or transparent). The purple crosses are joint positions. Cell order and names are in `sheet.json`.
- **Or separate files:** `<layer-name>.png`, canvas-size and aligned. A cropped file is placed
  automatically only if it is mostly visible in the master and fits in exactly one place. Hidden or
  uniform parts, alternates and pose layers must be canvas-size; the ingest rejects ambiguous placement.
- Integer pixel scale (x1-x12) is detected and reduced to native; colours are snapped to the master palette.

## Master mode
{mode_block}

## Canvas, pixels, sides
- Canvas {W}x{H}, every layer the same size, the figure in the same place as the master.
- Hard-edged pixel art at native scale (one native pixel = one art pixel), master palette, transparent
  outside the part, no soft or partially transparent edges.
- Facing {facing}; `l`/`r` are the character's own sides ({sides_note})

## Layers (back to front) — see `01-separation.png`, `03-stacking.png`
| z | layer | required | expected region (x0,y0,x1,y1) | joints | visible in master | hidden part that must also be drawn |
|---|---|---|---|---|---|---|
{layer_rows}

## Joints and overlap — see `02-joints-overlap.png`
Every part extends **{ov} px past each of its joints** under the neighbouring part, so rotating never
opens a gap. Both parts of a joint must be opaque inside the ring drawn around it.

| joint | x, y |
|---|---|
{joint_rows}

## Hand, sword and release — see `04-poses.png`
| layer | requirement |
|---|---|
{alt_rows}

The open hand and the grip hand are drawn with the arm **at rest**, on the same wrist pivot as `hand_l`
({wrist}); the rig swaps them on the same bone.

## Extra pose layers
{pose_rows}

## Acceptance (checked automatically by ingest_sheet.py before AutoRig)
- all required layers present, nothing unknown, every layer canvas-size, hard alpha, master palette
- each layer inside its expected region (±20 px) and opaque around its joints (overlap rings)
- historical mode: rest composite = master exactly; rig-ready mode: composite saved as the candidate master
- AutoRig dry run recognises every layer's role and side as listed above
- reviewed by eye at native x4 and at phone size next to `00-master-x4.png`
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--spec', required=True)
    ap.add_argument('--library', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--sheet-scale', type=int, default=4)
    a = ap.parse_args()
    out = Path(a.out)
    guard(out)
    guard(Path(a.library))
    spec = json.loads(Path(a.spec).read_text(encoding='utf8'))
    src = Path(a.library) / spec['master']['path']
    if hashlib.sha256(src.read_bytes()).hexdigest() != spec['master']['sha256']:
        sys.exit('master hash does not match the spec')
    out.mkdir(parents=True, exist_ok=False)
    shutil.copyfile(src, out / '00-master.png')
    master = Image.open(src).convert('RGBA')
    if list(master.size) != spec['canvas']:
        sys.exit('master size differs from spec canvas')
    view(master, 4).save(out / '00-master-x4.png')
    separation(master, spec).save(out / '01-separation.png')
    joints_view(master, spec).save(out / '02-joints-overlap.png')
    stacking(master, spec).save(out / '03-stacking.png')
    poses(spec).save(out / '04-poses.png')
    tpl, smap = sheet_template(spec, a.sheet_scale)
    tpl.save(out / '05-sheet-template.png')
    (out / 'sheet.json').write_text(json.dumps(smap, indent=1), encoding='utf8')
    shutil.copyfile(a.spec, out / 'spec.json')
    W, H = spec['canvas']
    lr = '\n'.join(f"| {l['z']} | `{l['name']}` | {'yes' if l['required'] else 'optional'} | {tuple(l['region'])} | {', '.join(l['joints'])} | {l['visible']} | {l['hidden']} |"
                   for l in sorted(spec['layers'], key=lambda l: (l['z'], l['name'])))
    jr = '\n'.join(f'| {n} | {x}, {y} |' for n, (x, y) in spec['joints'].items())
    ar = [f"| `{x['name']}` | {x['requirement']} |" for x in spec.get('alternates', [])]
    for n, x in spec.get('attachments', {}).items():
        ar.append(f"| `{x.get('name', n)}` | {x['requirement']}. {x.get('fallback', '')} |")
    pr = '\n'.join(f"- **{p['id']}** ({', '.join('`pose_' + p['id'] + '/' + n + '`' for n in p['layers'])}): {p['requirement']} "
                   f"Joints: {', '.join(f'{k} {v[0]},{v[1]}' for k, v in p['joints'].items())}." for p in spec.get('poses', [])) or 'none'
    rr = spec.get('rig_ready')
    if spec.get('decided_mode') == 'rig-ready' and rr:
        g = rr['identity']
        mode_block = (f"**Decided: rig-ready** ({rr['decision']}).\n\n"
                      f"The stacked rest layers become the new master `{rr['master_id']}`. It is used only after "
                      f"{rr['use_only_after']}. `00-master.png` stays the identity reference and is never edited.\n\n"
                      "- May improve: " + '; '.join(rr['may_improve']) + "\n"
                      "- Must keep: " + '; '.join(rr['must_keep']) + "\n"
                      "- Priorities, in order: " + '; '.join(rr['priorities']) + "\n"
                      f"- Automatic identity guard: silhouette overlap (IoU) with `00-master.png` >= {g['min_silhouette_iou']} "
                      f"(below {g['warn_silhouette_iou']} is flagged for review); colours from the master palette; every changed "
                      "region is listed in the approval review.\n"
                      "- Because the art may differ from the master, deliver every layer aligned (sheet cells or canvas-size files).")
    else:
        mode_block = ("Choose one:\n- **historical**: the rest layers, stacked, reproduce `00-master.png` pixel for pixel.\n"
                      f"- **rig-ready**: improvements are allowed. The stacked result becomes a new master (`{spec['id'].replace('-rig-', '-rigready-')}`), "
                      "which is approved separately. The historical master is not changed.")
    (out / 'README.md').write_text(README.format(mode_block=mode_block,
        character=spec['character'], form=spec['form'], id=spec['id'], W=W, H=H, scale=a.sheet_scale,
        cols=smap['cells'][-1]['col'] + 1 if len(smap['cells']) < 6 else 6, rows=smap['cells'][-1]['row'] + 1,
        facing=spec['facing'], sides_note=spec['sides_note'],
        layer_rows=lr, ov=spec['overlap_px'], joint_rows=jr, alt_rows='\n'.join(ar) or '| - | none |',
        wrist=tuple(spec['joints'].get('wrist_' + spec.get('near_side', 'l'), ())),
        pose_rows=pr), encoding='utf8')
    print(out)


if __name__ == '__main__':
    main()
