"""Self-test for poses.py request on the original test mannequin (no franchise art).
Usage: python selftest_poses.py <empty work dir>; prints one JSON line with ok and checks."""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
w = Path(sys.argv[1])
lib = w / 'lib'
(lib / 'm').mkdir(parents=True)
m = Image.new('RGBA', (40, 80), (0, 0, 0, 0))
for y in range(10, 75):
    for x in range(14, 26):
        m.putpixel((x, y), (40, 40, 60, 255) if x in (14, 25) or y in (10, 74) else (200, 200, 220, 255))
m.save(lib / 'm' / 'dummy.png')
sha = hashlib.sha256((lib / 'm' / 'dummy.png').read_bytes()).hexdigest()


def registry(status, digest):
    p = w / f'reg-{status}-{digest[:4]}.json'
    p.write_text(json.dumps({'items': [{'id': 'dummy', 'kind': 'form', 'path': 'm/dummy.png', 'sha256': digest,
                                        'approval': status}]}))
    return p


pose = {k: 'x' for k in ('action', 'posture', 'limbs', 'weapon', 'clothing', 'purpose', 'entry', 'exit')}
spec = {'id': 'selftest-poses', 'characters': [{'key': 'dummy', 'name': 'Dummy', 'form': 'test', 'master': 'dummy',
        'facing': 'right', 'camera': 'side', 'identity': 'grey box', 'poses': [
            dict(pose, id='p1-a', title='a', height_ratio=[0.9, 1.1], ground_contact=True),
            dict(pose, id='p2-b', title='b', height_ratio=[0.5, 0.8], ground_contact=False)]}]}
sp = w / 'spec.json'
sp.write_text(json.dumps(spec))


def run(out, reg, spec_path=sp):
    return subprocess.run([sys.executable, str(HERE / 'poses.py'), 'request', '--spec', str(spec_path), '--library', str(lib),
                           '--out', str(w / out), '--registry', str(reg), '--scale', '3'], capture_output=True, text=True)


c = {}
r = run('ok', registry('approved_internal', sha))
d = w / 'ok' / 'dummy' / '01-p1-a'
c['builds'] = r.returncode == 0 and all((d / f).exists() for f in ('reference.png', 'prompt.md', 'request.json'))
if c['builds']:
    meta = json.loads((d / 'request.json').read_text(encoding='utf8'))
    c['request_meta'] = meta['master']['sha256'] == sha and meta['tier'] == 2 and meta['master']['bbox'] == [14, 10, 26, 75]
    ref = Image.open(d / 'reference.png')
    c['reference_scaled_on_green'] = ref.size == (120, 240) and ref.getpixel((0, 0))[:3] == (0, 255, 0)
    txt = (d / 'prompt.md').read_text(encoding='utf8')
    c['prompt_filled'] = '{{' not in txt and '65 art pixels' in txt and 'Facing right' in txt
    c['batch_and_generated'] = (w / 'ok' / 'dummy' / 'batch.md').exists() and (w / 'ok' / 'generated').is_dir()
c['refuses_unapproved'] = run('u', registry('pending_user_review', sha)).returncode != 0
c['refuses_hash_mismatch'] = run('h', registry('approved_internal', '0' * 64)).returncode != 0
c['refuses_existing_out'] = run('ok', registry('approved_internal', sha)).returncode != 0
bad = json.loads(sp.read_text())
del bad['characters'][0]['poses'][1]['limbs']
(w / 'bad.json').write_text(json.dumps(bad))
c['refuses_missing_field'] = run('f', registry('approved_internal', sha), w / 'bad.json').returncode != 0
# normalize: a generated pose at 1.25x on off-green with a stray island, and a crouch half as tall
gd = w / 'gen'
gd.mkdir()
for pid, crop_top in (('p1-a', 0), ('p2-b', 33)):
    body = m.crop((0, crop_top, 40, 80)).resize((50, round((80 - crop_top) * 1.25)), Image.NEAREST)
    g = Image.new('RGBA', (90, 120), (12, 236, 24, 255))
    g.alpha_composite(body, (20, 120 - body.height - 6))
    g.putpixel((3, 3), (200, 200, 220, 255))
    g.convert('RGB').save(gd / f'{pid}.png')
r = subprocess.run([sys.executable, str(HERE / 'poses.py'), 'normalize', '--spec', str(sp), '--library', str(lib), '--generated', str(gd),
                    '--out', str(w / 'norm'), '--registry', str(registry('approved_internal', sha))], capture_output=True, text=True)
if r.returncode == 0:
    rep = json.loads((w / 'norm' / 'normalize-report.json').read_text(encoding='utf8'))['characters']['dummy']
    pa, pb = rep['poses']['p1-a'], rep['poses']['p2-b']
    c['normalize_density'] = abs(rep['scale'] - 0.8) < 0.03 and pa['height_ratio'] == 1.0 and pa['palette_within_tol'] >= 0.85
    c['normalize_keeps_posture'] = 0.58 < pb['height_ratio'] < 0.72 and pa['stray_px_removed'] >= 1
    ia, ib = Image.open(w / 'norm' / 'dummy-p1-a.png'), Image.open(w / 'norm' / 'dummy-p2-b.png')
    c['normalize_ground_and_alpha'] = ia.getbbox()[3] == ib.getbbox()[3] and ia.getpixel((0, 0))[3] == 0
else:
    c['normalize_density'] = c['normalize_keeps_posture'] = c['normalize_ground_and_alpha'] = False
ok = all(c.values()) and len(c) == 12
print(json.dumps({'ok': ok, 'checks': c}))
sys.exit(0 if ok else 1)
