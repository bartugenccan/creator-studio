"""Pose-first (Tier 2) artwork requests for Anime in Bits.

A pose is one complete full-body image of a registered character, drawn by an external generator with the
approved master as the visual reference. No body parts, ownership masks, hidden anatomy or skeleton.

  request  builds a request package from a pose spec (channels/anime-in-bits/pose-specs/<id>.json):
           <out>/README.md                       order, return instructions, effort log
           <out>/<character>/batch.md            every prompt of that character, for one generator conversation
           <out>/<character>/<NN-pose>/reference.png   approved master on #00FF00, nearest x scale
           <out>/<character>/<NN-pose>/prompt.md       POSE_REQUEST_TEMPLATE.md filled from the spec
           <out>/<character>/<NN-pose>/request.json    spec fields + master id/sha256 + measured master size
           <out>/generated/                      the user saves returned images here as <pose id>.png
           <out>/pose-spec.json                  copy of the spec

  normalize  returned poses -> master pixel density and palette, transparent, feet on one ground line; one scale per
           character set from its most master-like standing pose, other poses keep their own height; writes
           <character>-<pose>.png, <character>-contact-x2.png / -contact-phone.png and normalize-report.json.
           Output is a draft: nothing is registered or approved here.

The master must be in the registry (library.json) as approved, and its file hash must match the registry.
Usage: python poses.py request --spec <pose-spec.json> --library <MEDIA_DIR>/library/anime-in-bits --out <new dir>
       [--registry channels/anime-in-bits/library.json] [--scale 4]
       python poses.py normalize --spec … --library … --generated <dir with <pose id>.png> --out <new dir> [--shared-scale]
"""
import argparse
import hashlib
import json
import shutil
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from hybrid import GREEN, guard  # noqa: E402

CHANNEL = Path(__file__).resolve().parents[2]
APPROVED = ('approved', 'approved_internal')
FIELDS = ('action', 'posture', 'limbs', 'weapon', 'clothing', 'camera', 'purpose', 'entry', 'exit')


def fill(tpl, values):
    for k, v in values.items():
        tpl = tpl.replace('{{' + k + '}}', str(v))
    if '{{' in tpl:
        sys.exit('template placeholder left unfilled: ' + tpl[tpl.index('{{'):tpl.index('{{') + 30])
    return tpl


def master_of(ch, items, library):
    it = next((i for i in items if i.get('id') == ch['master']), None)
    if it is None:
        sys.exit(f"master {ch['master']} is not in the registry")
    status = it.get('approval', {}).get('status') if isinstance(it.get('approval'), dict) else it.get('approval')
    if status not in APPROVED:
        sys.exit(f"master {ch['master']} is not approved ({status})")
    src = library / it['path']
    if hashlib.sha256(src.read_bytes()).hexdigest() != it['sha256']:
        sys.exit(f"master {ch['master']} file hash differs from the registry")
    return it, src


def cmd_request(a):
    out, library = Path(a.out), Path(a.library)
    guard(out)
    guard(library)
    spec = json.loads(Path(a.spec).read_text(encoding='utf8'))
    items = json.loads(Path(a.registry).read_text(encoding='utf8'))['items']
    tpl = (CHANNEL / 'POSE_REQUEST_TEMPLATE.md').read_text(encoding='utf8')
    K = a.scale
    seen = set()
    for ch in spec['characters']:
        for p in ch['poses']:
            if p['id'] in seen:
                sys.exit(f"duplicate pose id {p['id']}")
            seen.add(p['id'])
            missing = [f for f in FIELDS if not p.get(f) and not ch.get(f)]
            if missing:
                sys.exit(f"{p['id']}: missing {', '.join(missing)}")
    masters = {ch['key']: master_of(ch, items, library) for ch in spec['characters']}
    out.mkdir(parents=True, exist_ok=False)
    (out / 'generated').mkdir()
    shutil.copyfile(a.spec, out / 'pose-spec.json')
    rows = []
    for ch in spec['characters']:
        it, src = masters[ch['key']]
        m = Image.open(src).convert('RGBA')
        bb = m.getbbox()
        native_h = bb[3] - bb[1]
        ref = Image.new('RGBA', m.size, GREEN + (255,))
        ref.alpha_composite(m)
        ref = ref.convert('RGB').resize((m.width * K, m.height * K), Image.NEAREST)
        ref2 = None
        if ch.get('extra_reference'):                   # an accepted pose of this set: camera and style anchor
            e = Image.open(ch['extra_reference']['path']).convert('RGBA')
            e = e.crop(e.getbbox())
            ref2 = Image.new('RGBA', (e.width + 16, e.height + 16), GREEN + (255,))
            ref2.alpha_composite(e, (8, 8))
            ref2 = ref2.convert('RGB').resize((ref2.width * K, ref2.height * K), Image.NEAREST)
        cdir = out / ch['key']
        cdir.mkdir()
        prompts = []
        for n, p in enumerate(ch['poses'], 1):
            d = cdir / f"{n:02d}-{p['id']}"
            d.mkdir()
            ref.save(d / 'reference.png')
            if ref2 is not None:
                ref2.save(d / 'reference-2.png')
            vals = {f: p.get(f) or ch.get(f) for f in FIELDS}
            vals.update(pose_id=p['id'], character=ch['name'], form=ch['form'], identity=ch['identity'],
                        facing=p.get('facing', ch['facing']), K=K, native_h=native_h)
            text = fill(tpl, vals)
            (d / 'prompt.md').write_text(text, encoding='utf8')
            prompts.append(text)
            meta = {'pose': p['id'], 'spec': spec['id'], 'production': spec.get('production'), 'character': ch['key'],
                    'form': ch['form'], 'tier': 2, 'master': {'id': it['id'], 'path': it['path'], 'sha256': it['sha256'],
                    'size': list(m.size), 'bbox': list(bb)}, 'reference_scale': K, 'facing': vals['facing'],
                    'height_ratio': p['height_ratio'], 'ground_contact': p['ground_contact'],
                    'motion_profile': ch.get('motion_profile'), 'reuse': p.get('reuse'),
                    'fields': {f: vals[f] for f in FIELDS}, 'return_as': f"generated/{p['id']}.png",
                    'extra_reference': ch.get('extra_reference', {}).get('why')}
            (d / 'request.json').write_text(json.dumps(meta, indent=1, ensure_ascii=False), encoding='utf8')
            rows.append(f"| {ch['key']} | {n} | `{p['id']}` | {p['title']} | {p['entry']} → {p['exit']} | "
                        f"{'yes' if p['ground_contact'] else 'airborne'} | `{ch['key']}/{d.name}` |")
        (cdir / 'batch.md').write_text(
            f"# {ch['name']} ({ch['form']}): {len(prompts)} poses in one conversation\n\n"
            "Use one generator conversation for this character. Attach `reference.png` with every prompt, send the "
            "prompts in order, and ask for one separate image per prompt (not a sheet). Keep the best image of each; "
            "a pose that drifts from the reference is regenerated alone, with the same prompt.\n\n---\n\n"
            + '\n\n---\n\n'.join(prompts), encoding='utf8')
    reuse = [f"- `{r['what']}`: {r['why']}" for r in spec.get('reuse', [])]
    lines = [f"# Pose requests: {spec['id']} (Tier 2, pose-first)", '',
             spec.get('doc', ''), '',
             'Per character, open `batch.md` (or each pose folder) and generate the poses in order. '
             'Return each image, any size, as `generated/<pose id>.png`. Scale, pixel grid, palette and placement are '
             'normalised by the pipeline; poses keep their own height and silhouette.', '',
             '| character | # | pose | what | entry → exit | ground | folder |', '|---|---|---|---|---|---|---|'] + rows
    lines += ['', '## Reused, no new artwork', ''] + (reuse or ['- none'])
    lines += ['', '## Effort log (fill in while generating)', '',
              'Active = minutes you spent working; elapsed = wall-clock minutes until the accepted image, waiting included.', '',
              '| pose | attempts | accepted attempt | active min | elapsed min | note |', '|---|---|---|---|---|---|']
    lines += [f"| `{p['id']}` |  |  |  |  |  |" for ch in spec['characters'] for p in ch['poses']]
    lines += ['', '## Provenance (docs/character-motion.md § Artwork provider boundary)', '',
              'Write `unrecorded` for anything the provider does not show. Never guess a seed or model version.', '',
              '- provider and model as shown: ', '- prompt changes from `prompt.md` (paste the sent text if it differs): ',
              '- seed / model version / settings: ', '- cost (credits or plan): ']
    (out / 'README.md').write_text('\n'.join(lines) + '\n', encoding='utf8')
    print(json.dumps({'ok': True, 'out': str(out), 'poses': len(rows)}))


def key_green(im):
    """RGBA with the generated green background removed (any near-green, not only #00FF00) and green spill cut."""
    im = im.convert('RGBA')
    px = im.load()
    W, H = im.size
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            d = g - max(r, b)
            if a == 0 or d > 60:
                px[x, y] = (0, 0, 0, 0)
            elif d > 20:
                px[x, y] = (r, max(r, b), b, a)      # despill an edge pixel, keep it opaque
    return im


def components(im, keep_share):
    """Drop opaque islands smaller than keep_share of the largest (stray streaks, crop leftovers)."""
    a = im.getchannel('A').load()
    W, H = im.size
    seen = bytearray(W * H)
    comps = []
    for y in range(H):
        for x in range(W):
            if a[x, y] and not seen[y * W + x]:
                st, comp = [(x, y)], []
                seen[y * W + x] = 1
                while st:
                    p = st.pop()
                    comp.append(p)
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            q = (p[0] + dx, p[1] + dy)
                            if 0 <= q[0] < W and 0 <= q[1] < H and a[q] and not seen[q[1] * W + q[0]]:
                                seen[q[1] * W + q[0]] = 1
                                st.append(q)
                comps.append(comp)
    big = max(len(c) for c in comps)
    px = im.load()
    removed = 0
    for c in comps:
        if len(c) < keep_share * big:
            removed += len(c)
            for p in c:
                px[p] = (0, 0, 0, 0)
    return removed


def feet_anchor(im):
    """(x, y) of the ground contact: centre of the opaque pixels in the lowest 4 % of the figure, bottom row."""
    bb = im.getbbox()
    a = im.getchannel('A').load()
    band = max(2, (bb[3] - bb[1]) // 25)
    xs = [x for y in range(bb[3] - band, bb[3]) for x in range(bb[0], bb[2]) if a[x, y] > 127]
    return sum(xs) / len(xs), bb[3]


def lower_match(ref, im, dx, dy, top):
    """Mismatch of the lower body (rows below `top`) between two placed poses: share of xor-alpha pixels."""
    ra, ia = ref.getchannel('A').load(), im.getchannel('A').load()
    W, H = ref.size
    tot = bad = 0
    for y in range(top, H):
        for x in range(W):
            u = ra[x, y] > 127
            sx, sy = x - dx, y - dy
            v = 0 <= sx < W and 0 <= sy < H and ia[sx, sy] > 127
            if u or v:
                tot += 1
                bad += u != v
    return bad / max(tot, 1)


def cmd_normalize(a):
    """Generated poses -> master pixel density and palette, transparent, feet on one ground line.

    One scale per character set (poses from one sheet or conversation share their density): taken from the pose
    whose expected height range contains 1.0 with the tightest upper bound, i.e. the most master-like standing pose.
    Other poses keep their own height and silhouette; their height is only checked against the spec range.
    A set with no standing pose borrows the scale of a set from the same sheet (--shared-scale) and says so.
    """
    from hybrid import Palette  # noqa: E402
    out, library, gen = Path(a.out), Path(a.library), Path(a.generated)
    guard(out)
    guard(library)
    spec = json.loads(Path(a.spec).read_text(encoding='utf8'))
    items = json.loads(Path(a.registry).read_text(encoding='utf8'))['items']
    out.mkdir(parents=True, exist_ok=False)
    rep = {'spec': spec['id'], 'generated': str(gen), 'status': 'draft, not registered', 'characters': {}}
    shared = None
    order = sorted(spec['characters'], key=lambda c: not c.get('scale') and not any(p['ground_contact'] and p['height_ratio'][0] <= 1 <= p['height_ratio'][1]
                                                             for p in c['poses']))
    for ch in order:
        it, src = master_of(ch, items, library)
        m = Image.open(src).convert('RGBA')
        mb = m.getbbox()
        mh = mb[3] - mb[1]
        pal = Palette(sorted({c[:3] for c in m.get_flattened_data() if c[3] >= 128}))
        keyed, notes, farc = {}, [], {}
        for p in ch['poses']:
            f = gen / f"{p['id']}.png"
            if not f.exists():
                notes.append(f"{p['id']}: not delivered")
                continue
            im = key_green(Image.open(f))
            removed = components(im, a.keep_share)
            keyed[p['id']] = (im.crop(im.getbbox()), removed)
        refs = [p for p in ch['poses'] if p['id'] in keyed and p['ground_contact'] and p['height_ratio'][0] <= 1 <= p['height_ratio'][1]]
        if ch.get('scale'):                             # measured elsewhere (e.g. head size) and stated in the spec
            s, scale_from = ch['scale']['value'], ch['scale']['why']
        elif refs:
            ref = min(refs, key=lambda p: p['height_ratio'][1])
            s = mh / keyed[ref['id']][0].height
            scale_from = f"{ref['id']} standing height = master height {mh}"
        elif shared and a.shared_scale:
            s, scale_from = shared, 'borrowed from the other set of the same sheet (--shared-scale); no standing pose in this set'
        else:
            sys.exit(f"{ch['key']}: no standing pose to take the scale from (use --shared-scale for one-sheet batches)")
        shared = shared or s
        placed, crep = {}, {'master': it['id'], 'master_height': mh, 'scale': round(s, 4), 'scale_from': scale_from,
                            'notes': notes, 'poses': {}}
        for p in ch['poses']:
            if p['id'] not in keyed:
                continue
            im, removed = keyed[p['id']]
            w, h = max(1, round(im.width * s)), max(1, round(im.height * s))
            sm = im.convert('RGBa').resize((w, h), Image.BOX).convert('RGBA')
            px = sm.load()
            far = within = n = 0
            for y in range(h):
                for x in range(w):
                    r, g, b, al = px[x, y]
                    if al < 128:
                        px[x, y] = (0, 0, 0, 0)
                        continue
                    n += 1
                    q, d = pal.nearest((r, g, b))
                    if q is None:
                        far += 1
                        q = farc.get((r, g, b)) or farc.setdefault((r, g, b), min(pal.set, key=lambda c: abs(c[0] - r) + abs(c[1] - g) + abs(c[2] - b)))
                    elif d <= a.palette_tol:
                        within += 1
                    px[x, y] = q + (255,)
            components(sm, a.keep_share)
            fx, fy = feet_anchor(sm)
            hr = sm.getbbox()[3] - sm.getbbox()[1]
            placed[p['id']] = (sm, fx, fy)
            lo, hi = p['height_ratio']
            crep['poses'][p['id']] = {'source_px': list(Image.open(gen / f"{p['id']}.png").size), 'stray_px_removed': removed,
                                      'size': [w, h], 'height_ratio': round(hr / mh, 3), 'expected': [lo, hi],
                                      'height_ok': lo <= hr / mh <= hi, 'palette_within_tol': round(within / max(n, 1), 3),
                                      'palette_far': far, 'ground_contact': p['ground_contact']}
        # one canvas per character: feet anchors on a common ground line, master as the first frame
        mfx, mfy = feet_anchor(m)
        left = max([fx for _, fx, _ in placed.values()] + [mfx]) + 8
        right = max([sm.width - fx for sm, fx, _ in placed.values()] + [m.width - mfx]) + 8
        top = max([fy for _, _, fy in placed.values()] + [mfy]) + 8
        CW, CH, gx, gy = int(left + right), int(top + 8), int(left), int(top)
        canv = {}
        base = Image.new('RGBA', (CW, CH))
        base.alpha_composite(m, (int(round(gx - mfx)), int(gy - mfy)))
        canv['master'] = base
        prev = None
        for p in ch['poses']:
            if p['id'] not in placed:
                continue
            sm, fx, fy = placed[p['id']]
            c = Image.new('RGBA', (CW, CH))
            c.alpha_composite(sm, (int(round(gx - fx)), int(gy - fy)))
            r = crep['poses'][p['id']]
            if prev is not None and p['ground_contact'] and prev[1]:
                topband = gy - int(mh * 0.45)
                best = min(((lower_match(prev[0], c, dx, dy, topband), dx, dy) for dx in range(-4, 5) for dy in range(-2, 3)))
                base0 = lower_match(prev[0], c, 0, 0, topband)
                if best[0] < base0 - 0.01 and best[0] <= 0.15:     # same stance only; a changed stance keeps the feet anchor
                    shifted = Image.new('RGBA', (CW, CH))
                    shifted.alpha_composite(c, (best[1], best[2]))
                    c = shifted
                r['registered_to_previous'] = {'shift': [best[1], best[2]], 'lower_body_mismatch': round(min(best[0], base0), 3)}
            canv[p['id']] = c
            c.save(out / f"{ch['key']}-{p['id']}.png")
            prev = (c, p['ground_contact'])
        crep['canvas'] = [CW, CH]
        crep['ground'] = [gx, gy]
        # contact sheets: native x2 and phone size (6 px grid cell at ~35 %)
        names = list(canv)
        sheet = Image.new('RGBA', (len(names) * (CW + 6), CH), (58, 64, 92, 255))
        for i, n in enumerate(names):
            sheet.alpha_composite(canv[n], (i * (CW + 6), 0))
        for x in range(sheet.width):
            sheet.putpixel((x, gy), (120, 200, 255, 255))
        sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save(out / f"{ch['key']}-contact-x2.png")
        k = 6 * 0.35 * 320 / max(CH, 1) / 2
        sheet.resize((max(1, round(sheet.width * k)), max(1, round(sheet.height * k))), Image.BOX).save(out / f"{ch['key']}-contact-phone.png")
        rep['characters'][ch['key']] = crep
    (out / 'normalize-report.json').write_text(json.dumps(rep, indent=1), encoding='utf8')
    print(json.dumps({'ok': True, 'out': str(out)}))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['request', 'normalize'])
    ap.add_argument('--spec', required=True)
    ap.add_argument('--library', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--generated', help='normalize: folder with <pose id>.png')
    ap.add_argument('--registry', default=str(CHANNEL / 'library.json'))
    ap.add_argument('--scale', type=int, default=4, help='reference image scale (native px -> image px)')
    ap.add_argument('--palette-tol', type=int, default=28)
    ap.add_argument('--keep-share', type=float, default=0.015, help='drop islands below this share of the largest')
    ap.add_argument('--shared-scale', action='store_true', help='sets from one sheet share one density')
    a = ap.parse_args()
    cmd_request(a) if a.cmd == 'request' else cmd_normalize(a)


if __name__ == '__main__':
    main()
