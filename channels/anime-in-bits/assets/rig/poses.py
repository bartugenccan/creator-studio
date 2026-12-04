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

The master must be in the registry (library.json) as approved, and its file hash must match the registry.
Usage: python poses.py request --spec <pose-spec.json> --library <MEDIA_DIR>/library/anime-in-bits --out <new dir>
       [--registry channels/anime-in-bits/library.json] [--scale 4]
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
        cdir = out / ch['key']
        cdir.mkdir()
        prompts = []
        for n, p in enumerate(ch['poses'], 1):
            d = cdir / f"{n:02d}-{p['id']}"
            d.mkdir()
            ref.save(d / 'reference.png')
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
                    'fields': {f: vals[f] for f in FIELDS}, 'return_as': f"generated/{p['id']}.png"}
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
              '| pose | attempts | accepted attempt | minutes | note |', '|---|---|---|---|---|']
    lines += [f"| `{p['id']}` |  |  |  |  |" for ch in spec['characters'] for p in ch['poses']]
    (out / 'README.md').write_text('\n'.join(lines) + '\n', encoding='utf8')
    print(json.dumps({'ok': True, 'out': str(out), 'poses': len(rows)}))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['request'])
    ap.add_argument('--spec', required=True)
    ap.add_argument('--library', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--registry', default=str(CHANNEL / 'library.json'))
    ap.add_argument('--scale', type=int, default=4, help='reference image scale (native px -> image px)')
    a = ap.parse_args()
    cmd_request(a)


if __name__ == '__main__':
    main()
