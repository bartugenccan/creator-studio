"""Registers a build-rig.sh output in channels/anime-in-bits/library.json: one rig, one motion per
exported animation (and the shared clip records if missing). Refuses to overwrite existing IDs.
Usage: python register_rig.py --library <MEDIA_DIR>/library/anime-in-bits --rig-dir rigs/<id> --id <id>
         --character "<name>" --profile <motion profile> --fps 12 --hold 2 --approval <state> --rights-status <s>
         --rights-usage "<text>" --source "<how the layers were made>"
"""
import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image

REPO = Path(__file__).resolve().parents[4]
LIB = REPO / 'channels/anime-in-bits/library.json'
CLIPS = {  # shared_clips.py: category and phase timing (seconds, before profile scaling)
    'idle': ('idle', {'anticipation': 0, 'action': 1.0, 'follow_through': 1.0, 'recovery': 0}),
    'dodge': ('dodge', {'anticipation': 0.10, 'action': 0.12, 'follow_through': 0.24, 'recovery': 0.54}),
    'guide': ('guide', {'anticipation': 0.25, 'action': 0.70, 'follow_through': 0.65, 'recovery': 0.80}),
}
PINNED = {'name': 'rigby2d', 'version': '0.6.2', 'commit': '5ff59363a6d85ee125d3dd7f94b84fcc2280ad45'}


def main():
    ap = argparse.ArgumentParser()
    for k in ('library', 'rig-dir', 'id', 'character', 'profile', 'approval', 'rights-status', 'rights-usage', 'source'):
        ap.add_argument('--' + k, required=True)
    ap.add_argument('--fps', type=float, required=True)
    ap.add_argument('--hold', type=int, default=2)
    a = ap.parse_args()
    root, rel = Path(a.library), a.rig_dir.strip('/')
    if 'creator-studio-media' in str(root.resolve()).replace('\\', '/').lower():
        raise SystemExit('refusing forbidden media path')
    sha = lambda p: hashlib.sha256((root / p).read_bytes()).hexdigest()
    meta = json.loads((root / rel / 'parts.json').read_text())
    rights = {'status': a.rights_status, 'usage': a.rights_usage}
    items = [{
        'id': a.id, 'kind': 'rig', 'character': a.character, 'style_version': a.id,
        'dimensions': meta['canvas'], 'approval': a.approval, 'source': a.source, 'rights': rights,
        'provider': {**PINNED, 'texture_filter': 'nearest',
                     'project': {'path': f'{rel}/rig.rigby', 'sha256': sha(f'{rel}/rig.rigby')}},
        'joints': meta['joints'], 'anchors': {'foot_lock': ['ik_foot_l', 'ik_foot_r'], 'hand': 'hand_l', 'weapon': 'hand_l'},
        'layers': [{'path': f'{rel}/parts/{n}.png', 'sha256': sha(f'{rel}/parts/{n}.png')} for n in meta['order']],
    }]
    frames = sorted((root / rel / 'motion/frames').glob('*.png'))
    doc = json.loads(LIB.read_text(encoding='utf8'))
    have = {i['id'] for i in doc['items']}
    for name, (cat, timing) in CLIPS.items():
        if f'clip-{name}' not in have:
            items.append({'id': f'clip-{name}', 'kind': 'clip', 'category': cat, 'approval': 'system_test',
                          'rights': {'status': 'VERIFIED', 'usage': 'Motion data written in this repo.'},
                          'source': {'file': 'channels/anime-in-bits/assets/rig/clips/shared_clips.py', 'animation': name},
                          'timing': timing})
        fs = [p for p in frames if p.name.startswith(name + '_')]
        if not fs:
            continue
        items.append({'id': f'{a.id}-{name}', 'kind': 'motion', 'approval': a.approval, 'rights': rights,
                      'fps': a.fps, 'hold': a.hold, 'dimensions': list(Image.open(fs[0]).size),
                      'derived_from': {'rig': a.id, 'clip': f'clip-{name}', 'profile': a.profile},
                      'frames': [{'path': f'{rel}/motion/frames/{p.name}', 'sha256': sha(f'{rel}/motion/frames/{p.name}')} for p in fs]})
    clash = [i['id'] for i in items if i['id'] in have]
    if clash:
        raise SystemExit('already registered: ' + ', '.join(clash))
    doc['items'] += items
    LIB.write_text(json.dumps(doc, indent=2, ensure_ascii=False) + '\n', encoding='utf8', newline='\n')
    print(len(items), 'records added')


if __name__ == '__main__':
    main()
