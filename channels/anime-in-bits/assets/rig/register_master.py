"""Rig-ready master lifecycle: propose → (user approves) → approve → build gate.

  propose  --ingest <PASS rig-ready ingest dir> --id <id>
           copies the candidate to <library>/revisions/<id>/master.png (new dir), writes an approval review
           (historical vs candidate x4, phone size, diff overlay) to <MEDIA_DIR>/review/anime-in-bits/masters/<id>/,
           registers library.json item kind "form", approval "pending_user_review", derived_from the historical id.
  approve  --id <id> --by user
           ONLY after the user explicitly approves the review: approval -> "approved_internal", approved_at.
  check    --parts <parts.json>
           build gate used by build-rig.sh: historical-mode layers pass; rig-ready layers pass only if a
           library item with the same sha256 is approved. The historical master is never modified.
Common: --library <MEDIA_DIR>/library/anime-in-bits [--registry channels/anime-in-bits/library.json]
"""
import argparse
import datetime
import hashlib
import json
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageDraw

REPO = Path(__file__).resolve().parents[4]
FORBIDDEN = 'd:/creator-studio-media'


def guard(p: Path):
    if str(p.resolve()).replace('\\', '/').lower().startswith(FORBIDDEN):
        sys.exit('refusing forbidden media path')


def load(reg):
    return json.loads(reg.read_text(encoding='utf8'))


def save(reg, doc):
    reg.write_text(json.dumps(doc, indent=2, ensure_ascii=False) + '\n', encoding='utf8', newline='\n')


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def review_sheet(hist, cand, out):
    W, H = hist.size
    bg = (70, 110, 170, 255)
    def v(im, k):
        b = Image.new('RGBA', im.size, bg)
        b.alpha_composite(im)
        return b.resize((W * k, H * k), Image.NEAREST)
    diff = cand.copy()
    hp, cp, dp = hist.load(), cand.load(), diff.load()
    for y in range(H):
        for x in range(W):
            a, b = hp[x, y], cp[x, y]
            same = (a[3] < 128 and b[3] < 128) or (a[3] >= 128 and b[3] >= 128 and a[:3] == b[:3])
            if not same:
                dp[x, y] = (255, 0, 80, 255)
    k = 3
    sheet = Image.new('RGBA', (W * k * 3 + 40, H * k + 30), (32, 34, 48, 255))
    d = ImageDraw.Draw(sheet)
    for i, (t, im) in enumerate([('historical (unchanged)', hist), ('rig-ready candidate', cand), ('changed pixels', diff)]):
        sheet.alpha_composite(v(im, k), (i * (W * k + 20), 26))
        d.text((i * (W * k + 20) + 4, 6), t, fill=(255, 255, 255, 255))
    sheet.save(out / 'compare-x3.png')
    # phone size: 6 px per grid cell on 1080x1920 shown at ~35 %
    ph = [v(im, 1).resize((round(W * 2.1), round(H * 2.1)), Image.BILINEAR) for im in (hist, cand)]
    p = Image.new('RGBA', (ph[0].width * 2 + 20, ph[0].height), (32, 34, 48, 255))
    p.alpha_composite(ph[0], (0, 0))
    p.alpha_composite(ph[1], (ph[0].width + 20, 0))
    p.save(out / 'compare-phone.png')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['propose', 'approve', 'check'])
    ap.add_argument('--library', required=True)
    ap.add_argument('--registry', default=str(REPO / 'channels/anime-in-bits/library.json'))
    ap.add_argument('--ingest')
    ap.add_argument('--id')
    ap.add_argument('--by')
    ap.add_argument('--parts')
    ap.add_argument('--review-root')
    a = ap.parse_args()
    lib, reg = Path(a.library), Path(a.registry)
    guard(lib)
    doc = load(reg)
    items = {i['id']: i for i in doc['items']}

    if a.cmd == 'check':
        parts = json.loads(Path(a.parts).read_text())
        if parts.get('mode', 'historical') != 'rig-ready':
            print('historical layers: no new master needed')
            return
        hit = [i for i in doc['items'] if i.get('sha256') == parts.get('master_sha256')]
        if not hit:
            sys.exit('rig-ready master is not registered: run register_master.py propose, then get user approval')
        if hit[0].get('approval') != 'approved_internal':
            sys.exit(f"rig-ready master {hit[0]['id']} is {hit[0].get('approval')}: the user must approve it before rigging")
        print(f"rig-ready master {hit[0]['id']} approved")
        return

    if a.cmd == 'propose':
        ing = Path(a.ingest)
        rep = json.loads((ing / 'report.json').read_text())
        parts = json.loads((ing / 'parts.json').read_text())
        if not rep['ok'] or rep['mode'] != 'rig-ready':
            sys.exit('ingest must be a PASS in rig-ready mode')
        if a.id in items:
            sys.exit('id already registered: ' + a.id)
        hist = next((i for i in doc['items'] if i.get('sha256') == parts['historical_master_sha256']), None)
        if not hist:
            sys.exit('historical master is not in the registry')
        cand_p = ing / 'rig-ready-master-candidate.png'
        if sha(cand_p) != parts['master_sha256']:
            sys.exit('candidate does not match the ingest record')
        rel = f'revisions/{a.id}/master.png'
        dest = lib / rel
        dest.parent.mkdir(parents=True, exist_ok=False)
        shutil.copyfile(cand_p, dest)
        review = Path(a.review_root) if a.review_root else lib.parents[1] / 'review' / 'anime-in-bits' / 'masters' / a.id
        guard(review)
        review.mkdir(parents=True, exist_ok=False)
        review_sheet(Image.open(lib / hist['path']).convert('RGBA'), Image.open(dest).convert('RGBA'), review)
        (review / 'ingest-report.md').write_text((ing / 'report.md').read_text(encoding='utf8'), encoding='utf8')
        item = {k: hist[k] for k in ('anime', 'character', 'arc', 'form', 'weapon', 'catalog') if k in hist}
        item.update({'id': a.id, 'kind': 'form', 'style_version': a.id, 'dimensions': hist.get('dimensions'),
                     'approval': 'pending_user_review', 'derived_from': hist['id'],
                     'source': f"Rig-ready master from layered artwork (spec {parts['spec']}); ingest {ing.name}. "
                               f"Historical master {hist['id']} unchanged.",
                     'rights': hist['rights'], 'path': rel, 'sha256': parts['master_sha256'],
                     'review': str(review)})
        doc['items'].append(item)
        save(reg, doc)
        print(json.dumps({'proposed': a.id, 'approval': 'pending_user_review', 'review': str(review)}))
        return

    if a.cmd == 'approve':
        if a.by != 'user':
            sys.exit('approve only records an explicit user approval: --by user')
        it = items.get(a.id)
        if not it or it.get('approval') != 'pending_user_review':
            sys.exit('nothing pending under ' + str(a.id))
        if sha(lib / it['path']) != it['sha256']:
            sys.exit('master file changed since it was proposed')
        it['approval'] = 'approved_internal'
        it['approved_by'] = 'user'
        it['approved_at'] = datetime.date.today().isoformat()
        save(reg, doc)
        print(json.dumps({'approved': a.id}))


if __name__ == '__main__':
    main()
