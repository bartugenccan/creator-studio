"""Master-first hybrid composition of rig layers (docs/character-motion.md § Hybrid composition).

The approved master stays the source of every visible pixel. A spec's "hybrid" block
  own       cuts the master into layers: ordered rules, the first matching rule claims a pixel
            (area: poly | box | mask png, optional "lum": [min, max] and "class": [...] filters)
  borrow    copies pixels into hidden overlap bands ("source": "master" = master pixels owned by "from";
            "layer" = final pixels of layer "from", e.g. a shared hidden wrist for hand alternates)
  requests  the few regions that need new artwork, one focused image request each:
            "fill" = reconstruct what is hidden behind "hole_owners" (pixels go only to layers behind the
            master owner, so the rest pose never changes); "part" = draw a new layer or pose into "draw"
  alias     a layer that starts as a copy of another (e.g. a grip hand that is the master hand)
  deferred  layers left out of the first rig, with the reason
External images fill only their request's hole; every other generated pixel is discarded and the master stays
authoritative. Output is a canvas-size layer dir for ingest_sheet.py, whose validation is unchanged.

  check    ownership (every visible master pixel claimed once), borrow counts, joint coverage forecast:
           which joints pass on master pixels and which wait for which request
  masks    per request: request.png (give this to the image generator), mask.png, reference.png (preserve /
           reconstruct / joints / overlap / boundaries), prompt.md; plus ownership-x3.png and README.md
  compose  aligns each returned image (<generated>/<request id>.png, any size: scale and offset are estimated
           from the unchanged context pixels), resamples to native pixels, writes <out>/<layer>.png
           (+ pose_<id>/), hybrid-report.json and .md
Usage: python hybrid.py check|masks|compose --spec <spec.json> --library <MEDIA_DIR>/library/anime-in-bits
         [--out <dir>] [--generated <dir>] [--scale 8] [--palette-tol 28] [--min-align 0.7]
"""
import argparse
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path

from PIL import Image, ImageDraw

FORBIDDEN = 'd:/creator-studio-media'
MAGENTA = (255, 0, 255)
GREEN = (0, 255, 0)
LAYER_COLOURS = [(230, 60, 60), (60, 200, 90), (70, 120, 240), (240, 200, 40), (200, 80, 220), (40, 210, 220),
                 (250, 140, 40), (150, 220, 60), (140, 100, 250), (250, 90, 160), (120, 180, 180), (210, 170, 120),
                 (100, 100, 100), (255, 255, 255), (160, 40, 40), (40, 120, 60)]


def guard(p: Path):
    if str(p.resolve()).replace('\\', '/').lower().startswith(FORBIDDEN):
        sys.exit('refusing forbidden media path')


# ---------- geometry and colour ----------

def lum(c):
    return (c[0] * 299 + c[1] * 587 + c[2] * 114) // 1000


def colour_class(c):
    r, g, b = c[:3]
    L = lum(c)
    if r > g + 15 and g > b and L > 90:
        return 'skin'
    if L < 45:
        return 'ink'
    if L < 95:
        return 'dark'
    if L < 160:
        return 'mid'
    if b > r + 8 and b > g + 8:
        return 'lavender'
    return 'light'


def is_green(c):
    return c[1] - max(c[0], c[2]) > 100


def is_magenta(c):
    return min(c[0], c[2]) - c[1] > 100


def inpoly(px, py, poly):
    inside = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > py) != (yj > py) and px < (xj - xi) * (py - yi) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def area_pixels(a, W, H, base, _cache={}):
    """Pixel set of an area: "box" [x0,y0,x1,y1) | "poly" [[x,y],...] (pixel centres inside) | "mask" png."""
    key = json.dumps({k: a[k] for k in ('box', 'poly', 'mask') if k in a}, sort_keys=True)
    if key in _cache:
        return _cache[key]
    if 'box' in a:
        x0, y0, x1, y1 = a['box']
        out = {(x, y) for y in range(max(0, y0), min(H, y1)) for x in range(max(0, x0), min(W, x1))}
    elif 'poly' in a:
        p = a['poly']
        xs, ys = [q[0] for q in p], [q[1] for q in p]
        out = {(x, y) for y in range(max(0, int(min(ys))), min(H, int(max(ys)) + 1))
               for x in range(max(0, int(min(xs))), min(W, int(max(xs)) + 1)) if inpoly(x + .5, y + .5, p)}
    elif 'mask' in a:
        m = Image.open(base / a['mask']).convert('L')
        mp = m.load()
        out = {(x, y) for y in range(m.height) for x in range(m.width) if mp[x, y] > 127}
    else:
        raise SystemExit(f'area needs box, poly or mask: {a}')
    _cache[key] = out
    return out


class Palette:
    """Nearest master colour (L1) within a tolerance, via 32-level buckets (exact for tol < 32)."""

    def __init__(self, colours):
        self.set = set(colours)
        self.b = {}
        for c in colours:
            self.b.setdefault((c[0] >> 5, c[1] >> 5, c[2] >> 5), []).append(c)
        self.cache = {}

    def nearest(self, c):
        if c in self.set:
            return c, 0
        if c in self.cache:
            return self.cache[c]
        k = (c[0] >> 5, c[1] >> 5, c[2] >> 5)
        best = (999, None)
        for dr in (-1, 0, 1):
            for dg in (-1, 0, 1):
                for db in (-1, 0, 1):
                    for q in self.b.get((k[0] + dr, k[1] + dg, k[2] + db), ()):
                        d = abs(c[0] - q[0]) + abs(c[1] - q[1]) + abs(c[2] - q[2])
                        if d < best[0]:
                            best = (d, q)
        self.cache[c] = (best[1], best[0])
        return self.cache[c]


# ---------- plan ----------

class Plan:
    def __init__(self, spec_path, library):
        self.spec_path = Path(spec_path)
        self.base = self.spec_path.parent
        self.spec = json.loads(self.spec_path.read_text(encoding='utf8'))
        if 'hybrid' not in self.spec:
            sys.exit('spec has no "hybrid" block')
        self.h = self.spec['hybrid']
        self.W, self.H = self.spec['canvas']
        src = Path(library) / self.spec['master']['path']
        if hashlib.sha256(src.read_bytes()).hexdigest() != self.spec['master']['sha256']:
            sys.exit('master hash does not match the spec')
        self.master = Image.open(src).convert('RGBA')
        self.mp = self.master.load()
        self.layers = {l['name']: l for l in self.spec['layers']}
        self.alts = {a['name']: a for a in self.spec.get('alternates', [])}
        self.poses = {f"pose_{p['id']}/{n}": (p, n) for p in self.spec.get('poses', []) for n in p['layers']}
        self.requests = sorted(self.h.get('requests', []), key=lambda r: r.get('priority', 99))
        self._own()

    def z(self, n):
        if n in self.layers:
            return self.layers[n]['z']
        if n in self.alts:
            return self.layers[self.alts[n]['base']]['z']
        return 99

    def area(self, a):
        return area_pixels(a, self.W, self.H, self.base)

    def _own(self):
        owner = {}
        for r in self.h['own']:
            lo, hi = r.get('lum', [0, 999])
            cl = set(r.get('class', []))
            for p in self.area(r):
                if p in owner:
                    continue
                c = self.mp[p]
                if c[3] < 128 or not lo <= lum(c) <= hi or (cl and colour_class(c) not in cl):
                    continue
                owner[p] = r['layer']
        self.owner = owner
        self.unclaimed = [(x, y) for y in range(self.H) for x in range(self.W)
                          if self.mp[x, y][3] >= 128 and (x, y) not in owner]

    def master_layers(self):
        """Layer pixels from the master alone: ownership + master borrows. Returns ({layer: {p: rgba}}, {layer: {p: src}})."""
        L, S = {}, {}
        for p, n in self.owner.items():
            L.setdefault(n, {})[p] = self.mp[p]
            S.setdefault(n, {})[p] = 'master'
        for b in self.h.get('borrow', []):
            if b.get('source', 'master') != 'master':
                continue
            froms = b['from'] if isinstance(b['from'], list) else [b['from']]
            t, ts = L.setdefault(b['layer'], {}), S.setdefault(b['layer'], {})
            for p in self.area(b):
                if self.owner.get(p) in froms and p not in t:
                    t[p] = self.mp[p]
                    ts[p] = 'borrow'
        return L, S

    def layer_borrows(self, L, S):
        for b in self.h.get('borrow', []):
            if b.get('source') != 'layer':
                continue
            src = L.get(b['from'], {})
            t, ts = L.setdefault(b['layer'], {}), S.setdefault(b['layer'], {})
            for p in self.area(b):
                if p in src and p not in t:
                    t[p] = src[p]
                    ts[p] = 'borrow'
        for a in self.h.get('alias', []):
            if a['from'] in L and a['layer'] not in L:
                L[a['layer']] = dict(L[a['from']])
                S[a['layer']] = {p: 'alias' for p in L[a['layer']]}

    def joints_of(self, n):
        J = dict(self.spec['joints'])
        if n in self.poses:
            p, base = self.poses[n]
            J.update(p['joints'])
            return [(j, J[j]) for j in self.layers[base]['joints'] if j in J]
        d = self.layers.get(n) or self.alts.get(n)
        return [(j, J[j]) for j in (d['joints'] if d else []) if j in J]

    def all_names(self):
        return list(self.layers) + list(self.alts) + list(self.poses)

    def hole(self, req):
        if req['kind'] == 'fill':
            hole = {p for p, n in self.owner.items() if n in req['hole_owners']}
            if 'hole' in req:
                hole &= self.area(req['hole'])
        else:
            hole = set(self.area(req['draw'])) | {p for p, n in self.owner.items() if n in req.get('hide_owners', [])}
            hole -= {p for p, n in self.owner.items() if n in req.get('keep_owners', [])}
        return hole

    def hole_cached(self, req):
        if not hasattr(self, '_holes'):
            self._holes = {}
        if req['id'] not in self._holes:
            self._holes[req['id']] = self.hole(req)
        return self._holes[req['id']]

    def crop(self, hole, req):
        m = req.get('margin', 16)
        xs, ys = [p[0] for p in hole], [p[1] for p in hole]
        return (max(0, min(xs) - m), max(0, min(ys) - m), min(self.W, max(xs) + 1 + m), min(self.H, max(ys) + 1 + m))

    def request_native(self, hole, crop, base=None):
        """Native request: hole magenta, background green, else the master, or what an earlier request
        ("base_from") reconstructed there (e.g. the body behind a removed arm)."""
        x0, y0, x1, y1 = crop
        im = Image.new('RGB', (x1 - x0, y1 - y0))
        ip = im.load()
        base = base or {}
        for y in range(y0, y1):
            for x in range(x0, x1):
                c = self.mp[x, y]
                b = base.get((x, y))
                ip[x - x0, y - y0] = (MAGENTA if (x, y) in hole else (GREEN if b == 'bg' else tuple(b)) if b is not None
                                      else GREEN if c[3] < 128 else c[:3])
        return im

    def assign_layers(self, req):
        return [a['layer'] for a in req['assign']]


def coverage(pixels, x, y, r):
    n = hit = 0
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r:
                n += 1
                hit += (x + dx, y + dy) in pixels
    return hit / n


def sources_for(plan, n, disk, seen=None):
    """Requests that can put pixels into `disk` of layer n: directly, or through layer borrows and aliases."""
    seen = seen or set()
    if n in seen:
        return []
    seen.add(n)
    out = [q['id'] for q in plan.requests for asg in q['assign']
           if asg['layer'] == n and disk & plan.hole_cached(q) & plan.area(asg)]
    for b in plan.h.get('borrow', []):
        if b['layer'] == n and b.get('source') == 'layer' and disk & plan.area(b):
            out += sources_for(plan, b['from'], disk, seen)
    for al in plan.h.get('alias', []):
        if al['layer'] == n:
            out += sources_for(plan, al['from'], disk, seen)
    return list(dict.fromkeys(out))


def forecast(plan, L):
    """Joint coverage per layer (same radius and 60 % rule as ingest_sheet.py) and the requests that would fix a gap."""
    r = max(1, plan.spec['overlap_px'] // 2)
    rows = []
    for n in plan.all_names():
        spec_l = plan.layers.get(n)
        if spec_l and not spec_l.get('required', True) and not L.get(n):
            continue   # optional or deferred layer without pixels: not part of this rig
        for j, (x, y) in plan.joints_of(n):
            if j.startswith('haori') or j == 'grip_l':
                continue   # ingest_sheet.py does not check these either
            cov = coverage(L.get(n, {}), x, y, r)
            disk = {(x + dx, y + dy) for dy in range(-r, r + 1) for dx in range(-r, r + 1) if dx * dx + dy * dy <= r * r}
            rows.append({'layer': n, 'joint': j, 'at': [x, y], 'coverage': round(cov, 2), 'ok': cov >= 0.6,
                         'waits_for': [] if cov >= 0.6 else sources_for(plan, n, disk)})
    return rows


# ---------- check ----------

def ownership_image(plan, L, scale=3):
    W, H = plan.W, plan.H
    names = sorted(L, key=lambda n: -plan.z(n))
    col = {n: LAYER_COLOURS[i % len(LAYER_COLOURS)] for i, n in enumerate(sorted(plan.layers))}
    im = Image.new('RGBA', (W, H), (40, 42, 56, 255))
    ip = im.load()
    for y in range(H):
        for x in range(W):
            c = plan.mp[x, y]
            if c[3] >= 128:
                n = plan.owner.get((x, y))
                k = col.get(n, (255, 0, 0))
                g = lum(c)
                ip[x, y] = ((g + k[0]) // 2, (g + k[1]) // 2, (g + k[2]) // 2, 255) if n else (255, 0, 0, 255)
    big = im.resize((W * scale, H * scale), Image.NEAREST)
    leg = Image.new('RGBA', (170, H * scale), (30, 30, 40, 255))
    d = ImageDraw.Draw(leg)
    for i, n in enumerate(sorted(plan.layers, key=lambda n: -plan.layers[n]['z'])):
        d.rectangle([6, 8 + i * 18, 18, 20 + i * 18], fill=col[n])
        d.text((24, 8 + i * 18), f"{n} ({sum(1 for v in plan.owner.values() if v == n)})", fill=(255, 255, 255))
    d.text((6, 8 + (len(plan.layers) + 1) * 18), 'red = unclaimed', fill=(255, 120, 120))
    out = Image.new('RGBA', (big.width + leg.width, big.height))
    out.paste(big, (0, 0))
    out.paste(leg, (big.width, 0))
    return out


def cmd_check(plan, a):
    L, S = plan.master_layers()
    plan.layer_borrows(L, S)
    fc = forecast(plan, L)
    rep = {'unclaimed_px': len(plan.unclaimed), 'unclaimed_sample': plan.unclaimed[:12],
           'owned_px': dict(Counter(plan.owner.values())),
           'borrowed_px': {n: sum(1 for v in s.values() if v == 'borrow') for n, s in S.items() if any(v == 'borrow' for v in s.values())},
           'joints': fc,
           'requests': [{'id': q['id'], 'priority': q.get('priority'), 'kind': q['kind'], 'layers': plan.assign_layers(q),
                         'hole_px': len(plan.hole(q))} for q in plan.requests],
           'deferred': plan.h.get('deferred', [])}
    if a.out:
        out = Path(a.out)
        guard(out)
        out.mkdir(parents=True, exist_ok=True)
        ownership_image(plan, L).save(out / 'ownership-x3.png')
        (out / 'check.json').write_text(json.dumps(rep, indent=1))
    print(json.dumps(rep, indent=1))
    return 0 if not plan.unclaimed else 1


# ---------- masks ----------

def reference_image(plan, req, hole, crop, K):
    x0, y0, x1, y1 = crop
    w, h = x1 - x0, y1 - y0
    im = Image.new('RGBA', (w, h), (70, 110, 170, 255))
    ip = im.load()
    for y in range(y0, y1):
        for x in range(x0, x1):
            c = plan.mp[x, y]
            if (x, y) in hole:
                base = c[:3] if c[3] >= 128 else (70, 110, 170)
                ip[x - x0, y - y0] = ((base[0] + 2 * 255) // 3, base[1] // 3, (base[2] + 2 * 255) // 3, 255)
            elif c[3] >= 128:
                ip[x - x0, y - y0] = c
    big = im.resize((w * K, h * K), Image.NEAREST)
    head = 64
    out = Image.new('RGBA', (max(big.width, 640), big.height + head), (24, 24, 32, 255))
    out.paste(big, (0, head))
    d = ImageDraw.Draw(out)
    T = lambda x, y: ((x - x0) * K, (y - y0) * K + head)
    cols = {}
    for i, asg in enumerate(req['assign']):
        cols[asg['layer']] = LAYER_COLOURS[(i * 3 + 2) % len(LAYER_COLOURS)]
        if 'poly' in asg:
            pts = [T(*p) for p in asg['poly']]
            d.line(pts + [pts[0]], fill=cols[asg['layer']], width=3)
        elif 'box' in asg:
            bx = asg['box']
            d.rectangle([T(bx[0], bx[1]), T(bx[2], bx[3])], outline=cols[asg['layer']], width=3)
    r_ov = plan.spec['overlap_px']
    names = plan.assign_layers(req)
    J = {}
    for n in names:
        for j, xy in plan.joints_of(n):
            J[j] = xy
    for j, (x, y) in J.items():
        if x0 <= x < x1 and y0 <= y < y1:
            cx, cy = T(x + .5, y + .5)
            d.ellipse([cx - r_ov * K, cy - r_ov * K, cx + r_ov * K, cy + r_ov * K], outline=(255, 230, 0), width=2)
            d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=(255, 230, 0))
            d.text((cx + 6, cy - 14), f'{j} {x},{y}', fill=(255, 255, 0))
    for b in plan.h.get('borrow', []):
        if b['layer'] in names and 'poly' in b:
            pts = [T(*p) for p in b['poly']]
            d.line(pts + [pts[0]], fill=(255, 255, 255), width=1)
    d.text((6, 4), f"{req['id']}  crop {crop} native, shown x{K}", fill=(255, 255, 255))
    d.text((6, 20), 'normal = master pixels to preserve   magenta tint = region to reconstruct/draw', fill=(255, 180, 255))
    d.text((6, 36), 'yellow = joints (ring = overlap)   white = borrowed overlap bands   lines = ' +
           ', '.join(f'{n}' for n in cols), fill=(255, 255, 200))
    return out


PROMPT_RULES = """Rules for the image generator (all of them matter):
- Edit only the magenta area. Every non-magenta pixel stays exactly as it is; the green background stays green.
- Same image size and framing as request.png. Do not crop, pad, zoom or move anything.
- Same retro pixel-art style: the same pixel size as the surrounding art (each art pixel = {K}x{K} image pixels),
  hard pixel edges, no anti-aliasing, no gradients, no blur, no texture noise.
- Only colours already used in the picture. Same light direction and outline weight.
- No text, no new objects, no change to the character's identity, face, costume or proportions."""


def cmd_masks(plan, a):
    out = Path(a.out)
    guard(out)
    out.mkdir(parents=True, exist_ok=False)
    K = a.scale
    L, S = plan.master_layers()
    plan.layer_borrows(L, S)
    ownership_image(plan, L).save(out / 'ownership-x3.png')
    fc = forecast(plan, L)
    lines = [f"# Artwork requests: {plan.spec['id']} (hybrid, master-first)", '',
             f"Master `{plan.spec['master']['library_id']}` (sha256 `{plan.spec['master']['sha256'][:16]}…`) stays the source of every "
             f"visible pixel. {len(plan.owner)} master pixels are cut into {len(set(plan.owner.values()))} layers "
             f"(`ownership-x3.png`; unclaimed: {len(plan.unclaimed)}). Only the regions below need new artwork.",
             '', 'Do **one request at a time**, in order. Give the generator `request.png` (and `mask.png` if it takes a mask) with '
             'the text of `prompt.md`. Save its answer, any size, as `<generated dir>/<request id>.png`, then run '
             '`hybrid.py compose`. Scale, offset and pixel density are normalised by the script, not by the generator.', '',
             '| # | request | kind | fills layers | region px | status |', '|---|---|---|---|---|---|']
    gen = Path(a.generated) if a.generated else None
    pal = Palette(sorted({c[:3] for c in plan.master.getdata() if c[3] >= 128}))
    recon = {}
    for q in plan.requests:
        hole = plan.hole_cached(q)
        crop = plan.crop(hole, q)
        d = out / f"{q.get('priority', 99):02d}-{q['id']}"
        d.mkdir()
        done = bool(gen) and (gen / f"{q['id']}.png").exists()
        waiting = [b for b in q.get('base_from', []) if b not in recon]
        if waiting:
            (d / 'prompt.md').write_text(f"# {q['id']}: after {', '.join(waiting)}\n\nThis request image is built on the "
                                         f"result of {', '.join(waiting)}. Deliver that first, then rerun "
                                         f"`hybrid.py masks --generated <dir>`.\n\n{q['prompt']}\n", encoding='utf8')
            lines.append(f"| {q.get('priority', '')} | `{q['id']}` | {q['kind']} | {', '.join(plan.assign_layers(q))} | {len(hole)} | "
                         f"after {', '.join(waiting)} |")
            continue
        base = {}
        for b in q.get('base_from', []):
            base.update(recon[b])
        if done:
            _, res, _, _ = run_request(plan, q, gen / f"{q['id']}.png", pal, a, recon)
            if res is not None:
                recon[q['id']] = res
        nat = plan.request_native(hole, crop, base)
        nat.resize((nat.width * K, nat.height * K), Image.NEAREST).save(d / 'request.png')
        m = Image.new('L', nat.size, 0)
        mp = m.load()
        for (x, y) in hole:
            if crop[0] <= x < crop[2] and crop[1] <= y < crop[3]:
                mp[x - crop[0], y - crop[1]] = 255
        m.resize((nat.width * K, nat.height * K), Image.NEAREST).save(d / 'mask.png')
        reference_image(plan, q, hole, crop, K).save(d / 'reference.png')
        meta = {'id': q['id'], 'kind': q['kind'], 'crop': list(crop), 'scale': K, 'hole_px': len(hole),
                'layers': plan.assign_layers(q), 'spec': plan.spec['id'], 'master_sha256': plan.spec['master']['sha256']}
        (d / 'request.json').write_text(json.dumps(meta, indent=1))
        (d / 'prompt.md').write_text(f"# {q['id']}\n\n{q['prompt']}\n\n" + PROMPT_RULES.format(K=K) +
                                     f"\n\nreturn: one PNG, saved as `{q['id']}.png` in the generated folder\n", encoding='utf8')
        lines.append(f"| {q.get('priority', '')} | `{q['id']}` | {q['kind']} | {', '.join(plan.assign_layers(q))} | {len(hole)} | "
                     f"{'delivered' if done else 'needed'} |")
    lines += ['', '## Joints on master pixels alone', '', '| layer | joint | coverage | waits for |', '|---|---|---|---|']
    for r in fc:
        lines.append(f"| {r['layer']} | {r['joint']} {tuple(r['at'])} | {r['coverage']:.0%} {'ok' if r['ok'] else ''} | "
                     f"{'' if r['ok'] else (', '.join(r['waits_for']) or '**no source**')} |")
    lines += ['', '## Hidden overlap bands copied from the master (no new artwork)', '']
    lines += [f"- {b['layer']} ← {b['from']} ({b.get('source', 'master')}): {b.get('why', '')}" for b in plan.h.get('borrow', [])]
    lines += ['', '## Reused layers', ''] + [f"- {x['layer']} = {x['from']}: {x.get('why', '')}" for x in plan.h.get('alias', [])]
    lines += ['', '## Deferred (not in the first rig)', ''] + [f"- {x['layer']}: {x['why']}" for x in plan.h.get('deferred', [])]
    (out / 'README.md').write_text('\n'.join(lines) + '\n', encoding='utf8')
    print(json.dumps({'ok': not plan.unclaimed, 'out': str(out), 'requests': [q['id'] for q in plan.requests]}))
    return 0 if not plan.unclaimed else 1


# ---------- compose ----------

def align(gen, ref, hole_local, tol=60):
    """Estimate gen = (o + (native + .5) * s) from unchanged context pixels. Returns (model, score, neighbour score)."""
    cw, ch = ref.size
    rp, gp = ref.load(), gen.load()
    GW, GH = gen.size
    edge, flat = [], []
    for y in range(1, ch - 1):
        for x in range(1, cw - 1):
            if any((x + dx, y + dy) in hole_local for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
                continue
            c = rp[x, y]
            uniform = all(sum(abs(i - j) for i, j in zip(rp[x + dx, y + dy], c)) <= 24 for dx in (-1, 0, 1) for dy in (-1, 0, 1))
            (flat if uniform else edge).append((x, y, c, c == GREEN))
    if len(edge) + len(flat) < 30:
        return None, 0.0, 0.0
    # edges carry the position; flat areas guard against matching the wrong place
    pts = edge[:: max(1, len(edge) // 600)] + flat[:: max(1, len(flat) // 300)]

    def score(m):
        """Mean closeness (1 = same colour, 0 = >= 2 x tol away) of context pixels sampled at cell centres."""
        sx, sy, ox, oy = m
        tot = 0.0
        for x, y, c, bg in pts:
            gx, gy = int(ox + (x + .5) * sx), int(oy + (y + .5) * sy)
            if 0 <= gx < GW and 0 <= gy < GH:
                g = gp[gx, gy]
                if bg:
                    tot += 1.0 if (g[3] < 128 or is_green(g)) else 0.0
                elif g[3] >= 128:
                    tot += max(0.0, 1 - (abs(g[0] - c[0]) + abs(g[1] - c[1]) + abs(g[2] - c[2])) / (2 * tol))
        return tot / len(pts)

    align.score = score   # exposed for diagnostics
    sx0, sy0 = GW / cw, GH / ch
    s_lo, s_hi = min(sx0, sy0), max(sx0, sy0)
    inits = [(sx0, sy0, 0.0, 0.0), (s_lo, s_lo, (GW - cw * s_lo) / 2, (GH - ch * s_lo) / 2),
             (s_hi, s_hi, (GW - cw * s_hi) / 2, (GH - ch * s_hi) / 2)]
    best = (-1.0, None)
    for sx_, sy_, ox_, oy_ in inits:
        for f in [0.94 + 0.01 * i for i in range(13)]:
            sx, sy = sx_ * f, sy_ * f
            for i in range(-4, 5):
                for j in range(-4, 5):
                    m = (sx, sy, ox_ + i * sx, oy_ + j * sy)
                    s = score(m)
                    if s > best[0]:
                        best = (s, m)
    s, m = best

    def descend(params, build, s, step, floor, gain=0.0):
        while step > floor:
            improved = True
            while improved:
                improved = False
                for k in range(len(params)):
                    for sign in (-1, 1):
                        t = list(params)
                        t[k] += sign * step
                        st = score(build(t))
                        if st > s + gain:
                            s, params, improved = st, t, True
            step /= 2
        return params, s

    # anchor coordinates (image positions of native x = cw/4, 3cw/4 and y = ch/4, 3ch/4): all in image px and
    # independent of each other, unlike scale and offset
    ax, bx, ay, by = cw * .25 + .5, cw * .75 + .5, ch * .25 + .5, ch * .75 + .5
    big = max(m[0], m[1])
    # 1) uniform scale first (generators keep the aspect ratio; a thin context cannot pin two scales)
    u = (m[0] + m[1]) / 2
    uni = lambda P: ((P[1] - P[0]) / (bx - ax), (P[1] - P[0]) / (bx - ax),
                     P[0] - ax * (P[1] - P[0]) / (bx - ax), P[2] - ay * (P[1] - P[0]) / (bx - ax))
    P0 = [m[2] + ax * u, m[2] + bx * u, m[3] + ay * u]
    P, s = descend(P0, uni, score(uni(P0)), big * 0.5, big * 0.01)
    m = uni(P)
    # 2) independent scales only when they clearly match better (a stretched answer)
    to_m = lambda A: ((A[1] - A[0]) / (bx - ax), (A[3] - A[2]) / (by - ay),
                      A[0] - ax * (A[1] - A[0]) / (bx - ax), A[2] - ay * (A[3] - A[2]) / (by - ay))
    A, s2 = descend([m[2] + ax * m[0], m[2] + bx * m[0], m[3] + ay * m[1], m[3] + by * m[1]], to_m, s, big * 0.5, big * 0.01)
    if s2 > s + 0.002:
        s, m = s2, to_m(A)
    nb = max(score((m[0], m[1], m[2] + dx * m[0], m[3] + dy * m[1])) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    return m, s, nb


def classify_sample(g, pal, tol):
    """('bg'|'hole'|palette colour|raw colour, weight) for one generated pixel."""
    if g[3] < 128 or is_green(g):
        return 'bg', 1.0
    if is_magenta(g):
        return 'hole', 1.0
    q, d = pal.nearest(g[:3])
    if d <= tol:
        return q, 1.0
    # chroma-key spill: the generator blended art with the key colour at an edge;
    # c = a*q + (1-a)*key  ->  q when that explains the sample within tol
    for a_ in (0.8, 0.65, 0.5):
        for key in (MAGENTA, GREEN):
            est = tuple(max(0, min(255, round((v - (1 - a_) * k) / a_))) for v, k in zip(g[:3], key))
            q2, d2 = pal.nearest(est)
            if d2 <= tol:
                return q2, a_
    return (g[0] & 252, g[1] & 252, g[2] & 252), 0.5   # blended by resampling: half a vote


def resample(gen, m, cw, ch, pal, tol):
    """Native pixels from the aligned image: the cell centre decides (nearest-neighbour downscale of pixel art);
    if the centre is blended, a weighted vote over 9 samples around it."""
    sx, sy, ox, oy = m
    gp = gen.load()
    GW, GH = gen.size
    out = {}
    for y in range(ch):
        for x in range(cw):
            gx, gy = int(ox + (x + .5) * sx), int(oy + (y + .5) * sy)
            if not (0 <= gx < GW and 0 <= gy < GH):
                out[(x, y)] = 'bg'
                continue
            v, w = classify_sample(gp[gx, gy], pal, tol)
            if w == 1.0:
                out[(x, y)] = v
                continue
            votes = Counter()
            for fx in (.3, .5, .7):
                for fy in (.3, .5, .7):
                    gx, gy = int(ox + (x + fx) * sx), int(oy + (y + fy) * sy)
                    if 0 <= gx < GW and 0 <= gy < GH:
                        v, w = classify_sample(gp[gx, gy], pal, tol)
                        votes[v] += w
                    else:
                        votes['bg'] += 1
            out[(x, y)] = votes.most_common(1)[0][0]
    return out


def run_request(plan, q, f, pal, a, recon):
    """Align and resample one returned image. Returns (report, {canvas px: colour | 'bg' | 'hole'} for the hole, errors, warnings)."""
    rr = {'id': q['id'], 'kind': q['kind'], 'delivered': f.exists()}
    if not f.exists():
        return rr, None, [], []
    missing = [b for b in q.get('base_from', []) if b not in recon]
    if missing:
        return rr, None, [f"{q['id']}: needs {', '.join(missing)} first (its request image is built on that result)"], []
    base = {}
    for b in q.get('base_from', []):
        base.update(recon[b])
    hole = plan.hole_cached(q)
    crop = plan.crop(hole, q)
    x0, y0 = crop[0], crop[1]
    ref = plan.request_native(hole, crop, base)
    hole_local = {(x - x0, y - y0) for x, y in hole}
    gen = Image.open(f).convert('RGBA')
    m, sc, nb = align(gen, ref, hole_local)
    rr.update({'size': list(gen.size), 'align_score': round(sc, 3), 'one_px_off_score': round(nb, 3)})
    if m is None or sc < a.min_align:
        return rr, None, [f"{q['id']}: cannot align the returned image to the request (context match {sc:.0%} < {a.min_align:.0%}); "
                          'return it at the same framing as request.png, or check that it answers this request'], []
    warnings = []
    rr['model'] = {'scale_x': round(m[0], 4), 'scale_y': round(m[1], 4), 'offset_x': round(m[2], 2), 'offset_y': round(m[3], 2)}
    if abs(m[0] / m[1] - 1) > 0.03:
        warnings.append(f"{q['id']}: returned image is stretched (x/y scale {m[0] / m[1]:.3f}); normalised, but check the shapes")
    res = resample(gen, m, ref.width, ref.height, pal, a.palette_tol)
    rp = ref.load()
    ctx = [(p, v) for p, v in res.items() if p not in hole_local]
    drift = sum(1 for p, v in ctx if (v == 'bg') != (rp[p] == GREEN) or
                (v not in ('bg', 'hole') and rp[p] != GREEN and sum(abs(i - j) for i, j in zip(v, rp[p])) > a.palette_tol))
    rr['context_changed_share'] = round(drift / max(1, len(ctx)), 3)
    if rr['context_changed_share'] > 0.15:
        warnings.append(f"{q['id']}: the generator changed {rr['context_changed_share']:.0%} of the preserved context "
                        '(discarded: master pixels win), check that the filled part still matches its surroundings')
    out = {(lx + x0, ly + y0): v for (lx, ly), v in res.items() if (lx + x0, ly + y0) in hole}
    return rr, out, [], warnings


def cmd_compose(plan, a):
    out = Path(a.out)
    guard(out)
    if not a.generated:
        sys.exit('compose needs --generated <dir>')
    gen_dir = Path(a.generated)
    out.mkdir(parents=True, exist_ok=False)
    pal = Palette(sorted({c[:3] for c in plan.master.getdata() if c[3] >= 128}))
    L, S = plan.master_layers()
    errors, warnings, reqrep, recon = [], [], [], {}
    for q in plan.requests:
        rr, res, e, w = run_request(plan, q, gen_dir / f"{q['id']}.png", pal, a, recon)
        reqrep.append(rr)
        errors += e
        warnings += w
        if res is None:
            continue
        recon[q['id']] = res
        hole = plan.hole_cached(q)
        areas = [(asg['layer'], plan.area(asg), set(asg.get('class', []))) for asg in q['assign']]
        got = Counter()
        unfilled = blocked = 0
        for P, v in res.items():
            if v == 'hole':
                unfilled += 1
                continue
            if v == 'bg':
                continue
            for n, ar, cl in areas:
                if P not in ar or (cl and colour_class(v) not in cl):
                    continue
                if q['kind'] == 'fill' and plan.z(plan.owner.get(P)) <= plan.z(n):
                    blocked += 1   # would show in the rest pose: the master wins
                    continue
                t = L.setdefault(n, {})
                if P not in t:
                    t[P] = tuple(v) + (255,)
                    S.setdefault(n, {})[P] = q['id']
                    got[n] += 1
        rr.update({'filled_px': dict(got), 'unfilled_px': unfilled, 'hole_px': len(hole), 'front_blocked_px': blocked})
        if q['kind'] == 'fill' and unfilled / max(1, len(hole)) > q.get('max_unfilled', 0.02):
            errors.append(f"{q['id']}: {unfilled} px of the region left magenta (unfilled)")
        for n, ar, _ in areas:
            need = len(ar & hole)
            if need and got[n] / need < q.get('min_fill', {}).get(n, 0):
                errors.append(f"{q['id']}: {n} filled {got[n]}/{need} px, below {q['min_fill'][n]:.0%}")
    plan.layer_borrows(L, S)
    for n in [n for n, src in S.items() if src and all(v == 'borrow' for v in src.values())]:
        L.pop(n)   # only a borrowed overlap band, its own artwork not delivered yet: let ingest report it missing
        S.pop(n)
        warnings.append(f'{n}: not written (only borrowed overlap pixels so far; its request is not delivered)')
    for n, px in L.items():
        im = Image.new('RGBA', (plan.W, plan.H), (0, 0, 0, 0))
        ip = im.load()
        for p, c in px.items():
            ip[p] = c
        dest = out / f'{n}.png'
        dest.parent.mkdir(parents=True, exist_ok=True)
        im.save(dest)
    fc = forecast(plan, L)
    layers = {n: dict(Counter(S.get(n, {}).values())) for n in sorted(L)}
    rep = {'spec': plan.spec['id'], 'ok': not errors and not plan.unclaimed, 'errors': errors, 'warnings': warnings,
           'requests': reqrep, 'layers': layers, 'joints_failing': [r for r in fc if not r['ok']],
           'deferred': plan.h.get('deferred', [])}
    (out / 'hybrid-report.json').write_text(json.dumps(rep, indent=1))
    md = [f"# Hybrid compose {plan.spec['id']}: {'OK' if rep['ok'] else 'FAIL'}", '']
    md += [f'- ERROR {e}' for e in errors] + [f'- warning {w}' for w in warnings]
    md += ['', '| request | delivered | align | filled px | unfilled |', '|---|---|---|---|---|']
    md += [f"| {r['id']} | {r['delivered']} | {r.get('align_score', '')} | {r.get('filled_px', '')} | {r.get('unfilled_px', '')} |" for r in reqrep]
    md += ['', '| layer | pixel sources |', '|---|---|'] + [f'| {n} | {v} |' for n, v in layers.items()]
    md += ['', 'Joints still short of overlap: ' + (', '.join(f"{r['layer']}/{r['joint']} ({r['coverage']:.0%}, waits for {r['waits_for'] or 'no source'})"
                                                     for r in rep['joints_failing']) or 'none')]
    md += ['', f'Next: `python ingest_sheet.py --spec <spec> --library <lib> --layers-dir {out} --out <new dir>` (validation unchanged).']
    (out / 'hybrid-report.md').write_text('\n'.join(md) + '\n', encoding='utf8')
    print(json.dumps({'ok': rep['ok'], 'errors': len(errors), 'warnings': len(warnings), 'out': str(out)}))
    return 0 if rep['ok'] else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['check', 'masks', 'compose'])
    ap.add_argument('--spec', required=True)
    ap.add_argument('--library', required=True)
    ap.add_argument('--out')
    ap.add_argument('--generated')
    ap.add_argument('--scale', type=int, default=8, help='request image scale (native px -> image px)')
    ap.add_argument('--palette-tol', type=int, default=28)
    ap.add_argument('--min-align', type=float, default=0.7)
    a = ap.parse_args()
    guard(Path(a.library))
    if a.cmd != 'check' and not a.out:
        sys.exit('--out is required')
    plan = Plan(a.spec, a.library)
    sys.exit({'check': cmd_check, 'masks': cmd_masks, 'compose': cmd_compose}[a.cmd](plan, a))


if __name__ == '__main__':
    main()
