"""Ingest externally produced artwork into aligned, named, validated rig layers (before AutoRig).

Inputs (one of):
  --sheet <png> --map <sheet.json>   mode "cells": one canvas-size cell per layer, drawn at final position
                                     (make_handoff.py writes the template + map); mode "loose": parts anywhere,
                                     "parts": [{"name", "box": [x0,y0,x1,y1]}] or "order": [names] for
                                     auto-separated parts in reading order (top-to-bottom, left-to-right)
  --layers-dir <dir>                 <layer-name>.png files (canvas-size = aligned; smaller = placed automatically)
Pose layers are named pose_<id>/<layer>; in a layers dir they live in pose_<id>/ subfolders.

Processing: background removal (transparent, a key colour, or auto from the corner), hard alpha, integer
pixel-scale detection and block-majority downscale, palette snap to the master, placement of cropped parts
by matching against the master inside the spec region (visible parts only; hidden parts, alternates and
pose layers must arrive aligned or with "at": {name: [x, y]} in a loose map), then validation:
required/unknown names, canvas size, hard alpha, region (+-20 px), joint overlap rings, palette, rest
composite vs master (historical: exact; rig-ready: candidate master written), optional AutoRig dry run.
Outputs: <out>/parts/*.png + *.rgba + parts.json (build-rig.sh input), poses/, attachments/, composite.png,
diff.png, layers-x2.png, report.json, report.md. Exit code 0 only when every check passes.
Usage: python ingest_sheet.py --spec <spec.json> --library <MEDIA_DIR>/library/anime-in-bits
         (--sheet s.png --map m.json | --layers-dir d) --out <new dir> [--mode historical|rig-ready]
         [--rigby <rigby install dir>] [--palette-tol 28] [--scale N]
"""
import argparse
import hashlib
import json
import subprocess
import sys
from collections import Counter
from pathlib import Path

from PIL import Image

FORBIDDEN = 'd:/creator-studio-media'
HERE = Path(__file__).resolve().parent


def guard(p: Path):
    if str(p.resolve()).replace('\\', '/').lower().startswith(FORBIDDEN):
        sys.exit('refusing forbidden media path')


# ---------- cleanup ----------

def parse_colour(s):
    s = s.lstrip('#')
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))


def remove_bg(im, background, tol=40):
    im = im.convert('RGBA')
    px = im.load()
    W, H = im.size
    key = None
    if background == 'auto':
        c = px[0, 0]
        key = None if c[3] < 128 else c[:3]
    elif background and background != 'transparent':
        key = parse_colour(background)
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if a < 128 or (key and abs(r - key[0]) + abs(g - key[1]) + abs(b - key[2]) <= tol):
                px[x, y] = (0, 0, 0, 0)
            else:
                px[x, y] = (r, g, b, 255)
    return im


def detect_scale(im, max_s=12):
    """Largest integer s whose s x s blocks are (almost) uniform: generators often upscale pixel art."""
    px = im.load()
    W, H = im.size
    best = 1
    for s in range(2, max_s + 1):
        if W < s * 4 or H < s * 4:
            break
        tot = ok = 0
        for by in range(0, H - s + 1, s * max(1, (H // s) // 60)):
            for bx in range(0, W - s + 1, s * max(1, (W // s) // 60)):
                c = Counter(px[bx + i, by + j] for i in range(s) for j in range(s))
                top = c.most_common(1)[0]
                if top[0][3] == 0 and top[1] == s * s:
                    continue
                tot += 1
                ok += top[1] >= s * s * 0.8
        if tot >= 20 and ok / tot >= 0.9:
            best = s
    return best


def downscale(im, s):
    if s == 1:
        return im
    W, H = im.size[0] // s, im.size[1] // s
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px, op = im.load(), out.load()
    for y in range(H):
        for x in range(W):
            op[x, y] = Counter(px[x * s + i, y * s + j] for i in range(s) for j in range(s)).most_common(1)[0][0]
    return out


def snap_palette(im, palette, tol):
    px = im.load()
    off = set()
    cache = {c: (c, 0) for c in palette}   # exact master colours need no search (large generated palettes)
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if not p[3]:
                continue
            c = p[:3]
            if c not in cache:
                d, q = min((abs(c[0] - q[0]) + abs(c[1] - q[1]) + abs(c[2] - q[2]), q) for q in palette)
                cache[c] = (q, d)
            q, d = cache[c]
            if d <= tol:
                px[x, y] = q + (255,)
            else:
                off.add((x, y))
    return off


# ---------- separation and placement ----------

def components(im, min_px=12, join=3):
    """8-connected opaque components, small islands within `join` px merged into their neighbour."""
    px = im.load()
    W, H = im.size
    lab = {}
    comps = []
    for y in range(H):
        for x in range(W):
            if px[x, y][3] and (x, y) not in lab:
                stack, pts = [(x, y)], []
                lab[(x, y)] = len(comps)
                while stack:
                    cx, cy = stack.pop()
                    pts.append((cx, cy))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            nx, ny = cx + dx, cy + dy
                            if 0 <= nx < W and 0 <= ny < H and px[nx, ny][3] and (nx, ny) not in lab:
                                lab[(nx, ny)] = len(comps)
                                stack.append((nx, ny))
                comps.append(pts)
    boxes = [[min(p[0] for p in c), min(p[1] for p in c), max(p[0] for p in c) + 1, max(p[1] for p in c) + 1, len(c)] for c in comps]
    big = [b for b in boxes if b[4] >= min_px]
    for b in boxes:
        if b[4] < min_px:
            for g in big:
                if b[0] < g[2] + join and b[2] > g[0] - join and b[1] < g[3] + join and b[3] > g[1] - join:
                    g[0], g[1], g[2], g[3] = min(g[0], b[0]), min(g[1], b[1]), max(g[2], b[2]), max(g[3], b[3])
                    break
    big.sort(key=lambda b: (b[1] // 40, b[0]))
    return [tuple(b[:4]) for b in big]


def place(part, master, region, search=24):
    """Best offset of a cropped part inside the canvas: maximise exact matches with the master over the
    part's opaque pixels, searching the spec region (+-search). Returns (x, y, score 0..1)."""
    pp = part.load()
    pts = [(x, y, pp[x, y][:3]) for y in range(part.height) for x in range(part.width) if pp[x, y][3]]
    if len(pts) > 500:
        pts = pts[:: len(pts) // 500 + 1]
    mp = master.load()
    W, H = master.size
    x0, y0, x1, y1 = region
    best = (x0, y0, -1.0)
    scores = []
    for oy in range(max(-part.height, y0 - search), min(H, y1 - part.height + search) + 1):
        for ox in range(max(-part.width, x0 - search), min(W, x1 - part.width + search) + 1):
            hit = 0
            for x, y, c in pts:
                X, Y = ox + x, oy + y
                if 0 <= X < W and 0 <= Y < H:
                    m = mp[X, Y]
                    if m[3] and abs(m[0] - c[0]) + abs(m[1] - c[1]) + abs(m[2] - c[2]) <= 12:
                        hit += 1
            s = hit / len(pts)
            scores.append((s, ox, oy))
            if s > best[2]:
                best = (ox, oy, s)
    # a placement is trusted only if no clearly different offset (> 2 px away) scores almost as well
    second = max((sc for sc, ox, oy in scores if abs(ox - best[0]) > 2 or abs(oy - best[1]) > 2), default=0.0)
    return best[0], best[1], best[2], second


# ---------- validation ----------

def coverage(im, x, y, r):
    px = im.load()
    n = hit = 0
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r and 0 <= x + dx < im.width and 0 <= y + dy < im.height:
                n += 1
                hit += px[x + dx, y + dy][3] > 0
    return hit / max(1, n)


def bbox(im):
    return im.split()[3].getbbox()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--spec', required=True)
    ap.add_argument('--library', required=True)
    ap.add_argument('--sheet')
    ap.add_argument('--map')
    ap.add_argument('--layers-dir')
    ap.add_argument('--out', required=True)
    ap.add_argument('--mode', choices=['historical', 'rig-ready'], help="default: the spec's decided_mode, else historical")
    ap.add_argument('--scale', type=int, default=0, help='0 = detect')
    ap.add_argument('--palette-tol', type=int, default=28)
    ap.add_argument('--min-match', type=float, default=0.55)
    ap.add_argument('--rigby')
    a = ap.parse_args()
    out = Path(a.out)
    for p in (out, Path(a.library)):
        guard(p)
    if bool(a.sheet) == bool(a.layers_dir):
        sys.exit('give --sheet (+ --map) or --layers-dir')
    spec = json.loads(Path(a.spec).read_text(encoding='utf8'))
    a.mode = a.mode or spec.get('decided_mode', 'historical')
    W, H = spec['canvas']
    src = Path(a.library) / spec['master']['path']
    if hashlib.sha256(src.read_bytes()).hexdigest() != spec['master']['sha256']:
        sys.exit('master hash does not match the spec')
    master = Image.open(src).convert('RGBA')
    palette = sorted({p[:3] for p in master.getdata() if p[3] > 128})
    layers = {l['name']: l for l in spec['layers']}
    alts = {x['name']: x for x in spec.get('alternates', [])}
    atts = {x.get('name', n): x for n, x in spec.get('attachments', {}).items()}
    pose_names = {f"pose_{p['id']}/{n}": (p, n) for p in spec.get('poses', []) for n in p['layers']}
    known = set(layers) | set(alts) | set(atts) | set(pose_names)
    region_of = lambda n: (layers.get(n) or alts.get(n) or atts.get(n) or layers[pose_names[n][1]])['region'] if n not in pose_names \
        else [0, 0, W, H]

    errors, warnings, notes = [], [], []
    raw = {}   # name -> (image, aligned?)
    if a.sheet:
        smap = json.loads(Path(a.map).read_text(encoding='utf8'))
        sheet = remove_bg(Image.open(a.sheet), smap.get('background', 'auto'))
        s = a.scale or smap.get('scale') or 0
        if smap['mode'] == 'cells':
            cw, ch = smap['cell']
            for c in smap['cells']:
                raw[c['name']] = (sheet.crop((c['col'] * cw, c['row'] * ch, (c['col'] + 1) * cw, (c['row'] + 1) * ch)), True)
            s = s or round(cw / W)
            if cw != W * s or ch != H * s:
                errors.append(f'cell {cw}x{ch} is not canvas {W}x{H} x{s}')
        else:
            if 'parts' in smap:
                for p in smap['parts']:
                    raw[p['name']] = (sheet.crop(tuple(p['box'])), False)
            else:
                boxes = components(sheet)
                if len(boxes) != len(smap['order']):
                    errors.append(f"auto separation found {len(boxes)} parts, map lists {len(smap['order'])}")
                for n, b in zip(smap['order'], boxes):
                    raw[n] = (sheet.crop(b), False)
            at = smap.get('at', {})
            s = s or detect_scale(sheet)
        notes.append(f'pixel scale x{s}')
        raw = {n: (downscale(im, s), al) for n, (im, al) in raw.items()}
        if smap['mode'] != 'cells':
            for n, (x, y) in smap.get('at', {}).items():
                if n in raw:
                    im = raw[n][0]
                    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
                    c.alpha_composite(im.crop(bbox(im)), (x, y))
                    raw[n] = (c, True)
    else:
        d = Path(a.layers_dir)
        for f in sorted(d.rglob('*.png')):
            n = f.relative_to(d).with_suffix('').as_posix()
            im = remove_bg(Image.open(f), 'auto')
            s = a.scale or (1 if im.size == (W, H) else detect_scale(im))
            im = downscale(im, s)
            raw[n] = (im, im.size == (W, H))
            if s > 1:
                notes.append(f'{n}: pixel scale x{s}')

    final = {}
    offpal = {}
    for n, (im, aligned) in raw.items():
        if n not in known:
            errors.append(f'unknown layer name: {n}')
            continue
        off = snap_palette(im, palette, a.palette_tol)
        opaque = sum(1 for p in im.getdata() if p[3])
        if not opaque:
            errors.append(f'{n}: empty')
            continue
        if aligned:
            final[n] = im
            offpal[n] = off
        elif n in pose_names or n in alts or n in atts:
            errors.append(f'{n}: not in the master, so it cannot be placed automatically; deliver it aligned (sheet cell, canvas-size file, or "at" in the map)')
        else:
            b = bbox(im)
            crop = im.crop(b)
            x, y, score, second = place(crop, master, region_of(n))
            if score >= a.min_match and second >= score * 0.95:
                score = 0.0   # ambiguous: a uniform part fits several places
            canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            canvas.alpha_composite(crop, (max(0, x), max(0, y)))
            final[n] = canvas
            offpal[n] = {(px_ - b[0] + max(0, x), py_ - b[1] + max(0, y)) for px_, py_ in off}
            msg = f'{n}: placed at {x},{y} (match {score:.0%}, next best {second:.0%})'
            (errors if score < a.min_match else notes).append(msg + ('' if score >= a.min_match else
                f' below {a.min_match:.0%}; deliver it aligned (canvas-size or sheet cell)'))

    for n, l in layers.items():
        if l['required'] and n not in final:
            errors.append(f'missing required layer: {n}')
    for n, x in list(alts.items()) + list(atts.items()):
        if x.get('required') and n not in final and not x.get('fallback'):
            errors.append(f'missing required layer: {n}')
        elif x.get('required') and n not in final:
            warnings.append(f'{n} missing: fallback applies ({x["fallback"]})')
    for n in pose_names:
        if pose_names[n][0].get('required') and n not in final:
            errors.append(f'missing pose layer: {n}')

    r = max(1, spec['overlap_px'] // 2)   # the part must be solid on and just past each joint
    for n, im in final.items():
        if im.size != (W, H):
            errors.append(f'{n}: size {im.size} != canvas')
            continue
        b = bbox(im)
        x0, y0, x1, y1 = region_of(n)
        if b and (b[0] < x0 - 20 or b[1] < y0 - 20 or b[2] > x1 + 20 or b[3] > y1 + 20):
            warnings.append(f'{n}: extends outside its expected region {tuple(region_of(n))} -> {b}')
        spec_l = layers.get(n) or alts.get(n)
        jn = spec_l['joints'] if spec_l else []
        J = dict(spec['joints'])
        if n in pose_names:
            p, base = pose_names[n]
            J.update(p['joints'])
            jn = layers[base]['joints']
        for j in jn:
            if j in J and not j.startswith('haori') and j != 'grip_l':
                cov = coverage(im, *J[j], r)
                if cov < 0.6:
                    errors.append(f'{n}: only {cov:.0%} opaque around joint {j} {tuple(J[j])} (need overlap past the joint)')

    # rest composite
    rest = [l for l in sorted(spec['layers'], key=lambda l: (l['z'], l['name'])) if l['name'] in final]
    comp = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for l in rest:
        comp.alpha_composite(final[l['name']])
    mp, cp = master.load(), comp.load()
    diff = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    dp = diff.load()
    nd = 0
    for y in range(H):
        for x in range(W):
            m, c = mp[x, y], cp[x, y]
            same = (m[3] < 128 and c[3] < 128) or (m[3] >= 128 and c[3] >= 128 and m[:3] == c[:3])
            if not same:
                nd += 1
                dp[x, y] = (255, 0, 80, 255)
    total = sum(1 for p in master.getdata() if p[3] >= 128)
    top = {}
    for l in rest:
        fp = final[l['name']].load()
        for y in range(H):
            for x in range(W):
                if fp[x, y][3]:
                    top[(x, y)] = l['name']
    for n, off in offpal.items():
        if not off:
            continue
        shown = sum(1 for q in off if top.get(q) == n) if n in layers else len(off)
        opaque = sum(1 for p in final[n].getdata() if p[3])
        if shown / opaque > 0.005:
            errors.append(f'{n}: {shown} visible px off the master palette (tol {a.palette_tol})')
        else:
            warnings.append(f'{n}: {len(off)} off-palette px, all hidden under other layers in the rest pose (check them in motion)')
    if a.mode == 'historical' and nd:
        errors.append(f'rest composite differs from the master in {nd} px ({nd / total:.2%}); see diff.png '
                      '(or ingest with --mode rig-ready to propose a new versioned master)')
    elif a.mode == 'rig-ready':
        notes.append(f'rig-ready candidate master differs from the historical master in {nd} px ({nd / total:.2%}); needs user approval')
        # identity guards: improvements are allowed, a different silhouette or palette is not
        g = spec.get('rig_ready', {}).get('identity', {})
        ma = [mp[x, y][3] >= 128 for y in range(H) for x in range(W)]
        ca = [cp[x, y][3] >= 128 for y in range(H) for x in range(W)]
        inter = sum(1 for i, j in zip(ma, ca) if i and j)
        iou = inter / max(1, sum(1 for i, j in zip(ma, ca) if i or j))
        lo, warn_at = g.get('min_silhouette_iou', 0.85), g.get('warn_silhouette_iou', 0.92)
        (errors if iou < lo else warnings if iou < warn_at else notes).append(
            f'silhouette IoU with the historical master {iou:.3f} (fail < {lo}, review < {warn_at})')
        changed = {}
        for l in spec['layers']:
            x0, y0, x1, y1 = l['region']
            n_ = d_ = 0
            for y in range(max(0, y0), min(H, y1)):
                for x in range(max(0, x0), min(W, x1)):
                    if mp[x, y][3] >= 128:
                        n_ += 1
                        d_ += dp[x, y][3] > 0
            changed[l['name']] = round(d_ / max(1, n_), 3)
        notes.append('changed share of master pixels per layer region: ' + ', '.join(f'{k} {v:.0%}' for k, v in changed.items()))
        lim = g.get('max_changed_share_per_region', 0.6)
        for k, v in changed.items():
            if v > lim:
                warnings.append(f'{k}: {v:.0%} of its master region changed (> {lim:.0%}); confirm identity in the approval review')

    out.mkdir(parents=True, exist_ok=False)
    (out / 'parts').mkdir()
    rig_order = []
    for l in rest:
        rig_order.append(l['name'])
        for x in spec.get('alternates', []):
            if x['base'] == l['name'] and x['name'] in final:
                rig_order.append(x['name'])
    # the grip alternate carries the sword (blade under the fingers) so the rig shows both on one bone
    if 'hand_l_grip' in final and 'sword' in final:
        g = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        g.alpha_composite(final['sword'])
        g.alpha_composite(final['hand_l_grip'])
        final['hand_l_grip'] = g
        notes.append('hand_l_grip includes the sword (sword under the fingers); sword is also kept alone in attachments/')
    for n in rig_order:
        final[n].save(out / 'parts' / f'{n}.png')
        (out / 'parts' / f'{n}.rgba').write_bytes(final[n].tobytes())
    for n, im in final.items():
        if n in pose_names:
            p, base = pose_names[n]
            (out / 'poses' / p['id']).mkdir(parents=True, exist_ok=True)
            im.save(out / 'poses' / p['id'] / f'{base}.png')
        elif n in atts:
            (out / 'attachments').mkdir(exist_ok=True)
            im.save(out / 'attachments' / f'{n}.png')
    comp.save(out / ('rig-ready-master-candidate.png' if a.mode == 'rig-ready' else 'composite.png'))
    if nd:
        diff.save(out / 'diff.png')
    sheet = Image.new('RGBA', (len(final) * (W + 4) * 2, H * 2 + 14), (40, 42, 56, 255))
    for i, (n, im) in enumerate(sorted(final.items())):
        bg = Image.new('RGBA', (W, H), (70, 110, 170, 255))
        bg.alpha_composite(im)
        sheet.paste(bg.resize((W * 2, H * 2), Image.NEAREST), (i * (W + 4) * 2, 14))
        from PIL import ImageDraw
        ImageDraw.Draw(sheet).text((i * (W + 4) * 2 + 2, 0), n, fill=(255, 255, 255, 255))
    sheet.save(out / 'layers-x2.png')
    joints = dict(spec['joints'])
    cand = out / ('rig-ready-master-candidate.png' if a.mode == 'rig-ready' else 'composite.png')
    (out / 'parts.json').write_text(json.dumps({'canvas': [W, H], 'order': rig_order, 'joints': joints,
        'facing': spec['facing'], 'near_side': spec['near_side'], 'spec': spec['id'], 'mode': a.mode,
        'historical_master_sha256': spec['master']['sha256'],
        'master_sha256': hashlib.sha256(cand.read_bytes()).hexdigest() if a.mode == 'rig-ready' else spec['master']['sha256']}, indent=1))

    if a.rigby and not errors:
        psd = out / 'rig.psd'
        r1 = subprocess.run(['node', str(HERE / 'pack_psd.mjs'), a.rigby, str(out), str(psd)], capture_output=True, text=True)
        r2 = subprocess.run(['node', 'bin/rigby.js', 'autorig', str(psd), '--dry-run', '--json'], cwd=a.rigby, capture_output=True, text=True)
        if r1.returncode or r2.returncode:
            errors.append('AutoRig dry run failed: ' + (r1.stderr + r2.stderr)[-400:])
        else:
            got = {p['name']: p for p in json.loads(r2.stdout).get('parts', [])}
            for n in rig_order:
                want = layers.get(n) or layers[alts[n]['base']]
                g = got.get(n, {})
                if g.get('role') != want['role'] or (want.get('side') and g.get('side') != want['side']):
                    errors.append(f"AutoRig reads {n} as role={g.get('role')} side={g.get('side')}, spec wants {want['role']}/{want.get('side', '-')}")
            notes.append(f'AutoRig dry run: {len(got)} layers recognised')

    ok = not errors
    rep = {'spec': spec['id'], 'mode': a.mode, 'ok': ok, 'errors': errors, 'warnings': warnings, 'notes': notes,
           'layers': sorted(final), 'rig_order': rig_order, 'composite_diff_px': nd}
    (out / 'report.json').write_text(json.dumps(rep, indent=1))
    (out / 'report.md').write_text(f"# Ingest {spec['id']} ({a.mode}): {'PASS' if ok else 'FAIL'}\n\n"
                                   + ''.join(f'- ERROR {e}\n' for e in errors) + ''.join(f'- warning {w}\n' for w in warnings)
                                   + ''.join(f'- {x}\n' for x in notes), encoding='utf8')
    print(json.dumps({'ok': ok, 'errors': len(errors), 'warnings': len(warnings), 'out': str(out)}))
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
