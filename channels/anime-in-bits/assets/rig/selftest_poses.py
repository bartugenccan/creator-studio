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
ok = all(c.values()) and len(c) == 9
print(json.dumps({'ok': ok, 'checks': c}))
sys.exit(0 if ok else 1)
