"""Self-test for ingest_sheet.py + make_handoff.py on the original test mannequin (no franchise art).
Builds a throwaway library, spec, and artwork in every delivery form, then checks pass/fail outcomes.
Usage: python selftest_ingest.py <empty work dir>   (prints a JSON summary; exit 0 = all expectations met)
"""
import hashlib
import json
import random
import subprocess
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import test_mannequin as tm  # noqa: E402

ROLE = {'upperarm': 'upperarm', 'forearm': 'forearm', 'hand': 'hand', 'thigh': 'thigh', 'shin': 'shin', 'foot': 'foot'}
JOINTS_OF = {'head': ['neck'], 'torso': ['neck', 'shoulder_l', 'shoulder_r'], 'pelvis': ['hip_l', 'hip_r'],
             'upperarm': ['shoulder', 'elbow'], 'forearm': ['elbow', 'wrist'], 'hand': ['wrist'], 'thigh': ['hip', 'knee'],
             'shin': ['knee', 'ankle'], 'foot': ['ankle']}


def run(args):
    r = subprocess.run([sys.executable, str(HERE / 'ingest_sheet.py'), *args], capture_output=True, text=True)
    return r.returncode, (json.loads(r.stdout.strip().splitlines()[-1]) if r.stdout.strip() else {'stderr': r.stderr[-300:]})


def main():
    work = Path(sys.argv[1])
    work.mkdir(parents=True, exist_ok=False)
    parts, order = tm.build('a')
    W, H = tm.W, tm.H
    lib = work / 'library'
    (lib / 'm').mkdir(parents=True)
    master = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for n in order:
        master.alpha_composite(parts[n])
    master.save(lib / 'm' / 'master.png')
    layers = []
    for z, n in enumerate(order):
        kind, _, side = n.partition('_')
        b = parts[n].split()[3].getbbox()
        js = [j if j in tm.JOINTS else f'{j}_{side}' for j in JOINTS_OF[kind]]
        layers.append({'name': n, 'role': ROLE.get(kind, kind), **({'side': side} if side else {}), 'z': z, 'required': True,
                       'region': [b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2], 'joints': [j for j in js if j in tm.JOINTS],
                       'visible': '-', 'hidden': '-'})
    spec = {'id': 'mannequin-rig-test', 'character': 'test mannequin', 'form': 'base', 'canvas': [W, H],
            'master': {'library_id': 'x', 'path': 'm/master.png', 'sha256': hashlib.sha256((lib / 'm/master.png').read_bytes()).hexdigest()},
            'facing': 'right', 'near_side': 'r', 'sides_note': '-', 'overlap_px': 2, 'joints': dict(tm.JOINTS), 'layers': layers}
    sp = work / 'spec.json'
    sp.write_text(json.dumps(spec))
    base = ['--spec', str(sp), '--library', str(lib)]
    res = {}

    # handoff package renders for any spec
    r = subprocess.run([sys.executable, str(HERE / 'make_handoff.py'), '--spec', str(sp), '--library', str(lib), '--out', str(work / 'handoff')],
                       capture_output=True, text=True)
    res['handoff'] = r.returncode == 0 and (work / 'handoff/README.md').exists()

    # A) cell sheet, x4, magenta background
    s = 4
    cols = 6
    sheet = Image.new('RGBA', (cols * W * s, -(-len(order) // cols) * H * s), (255, 0, 255, 255))
    cells = []
    for i, n in enumerate(order):
        c, rr = i % cols, i // cols
        big = parts[n].resize((W * s, H * s), Image.NEAREST)
        sheet.alpha_composite(big, (c * W * s, rr * H * s))
        cells.append({'name': n, 'col': c, 'row': rr})
    sheet.convert('RGB').save(work / 'cells.png')
    (work / 'cells.json').write_text(json.dumps({'mode': 'cells', 'cell': [W * s, H * s], 'scale': s, 'background': '#ff00ff', 'cells': cells}))
    res['cells'] = run(base + ['--sheet', str(work / 'cells.png'), '--map', str(work / 'cells.json'), '--out', str(work / 'o-cells')])

    # B) loose sheet, x3, transparent, auto separation in reading order
    s = 3
    crops = [(n, parts[n].crop(parts[n].split()[3].getbbox())) for n in order]
    rowh = max(c.height for _, c in crops) + 6
    sheet = Image.new('RGBA', (8 * 40 * s, 3 * rowh * s), (0, 0, 0, 0))
    x = y = 0
    names = []
    for n, c in crops:
        if x + c.width + 6 > 8 * 40:
            x, y = 0, y + rowh
        sheet.alpha_composite(c.resize((c.width * s, c.height * s), Image.NEAREST), ((x + 3) * s, (y + 3) * s))
        names.append(n)
        x += c.width + 8
    sheet.save(work / 'loose.png')
    # occluded or uniform parts (ambiguous to place) arrive aligned; distinctive visible parts are placed automatically
    hidden = ['upperarm_r', 'forearm_r', 'hand_r', 'thigh_r', 'shin_r', 'pelvis', 'thigh_l', 'shin_l', 'forearm_l']
    at = {n: list(parts[n].split()[3].getbbox()[:2]) for n in hidden}
    (work / 'loose.json').write_text(json.dumps({'mode': 'loose', 'background': 'transparent', 'order': names, 'at': at}))
    res['loose'] = run(base + ['--sheet', str(work / 'loose.png'), '--map', str(work / 'loose.json'), '--out', str(work / 'o-loose')])

    # C) per-layer files, cropped and x2
    d = work / 'files'
    d.mkdir()
    for n, c in crops:
        (parts[n] if n in hidden else c.resize((c.width * 2, c.height * 2), Image.NEAREST)).save(d / f'{n}.png')
    res['files'] = run(base + ['--layers-dir', str(d), '--out', str(work / 'o-files')])

    # negatives: missing layer, off-palette colour, gap at a joint, changed art in historical vs rig-ready mode
    def variant(tag, mutate):
        dd = work / f'neg-{tag}'
        dd.mkdir()
        for n in order:
            im = parts[n].copy()
            im = mutate(n, im)
            if im is not None:
                im.save(dd / f'{n}.png')
        return dd
    res['missing'] = run(base + ['--layers-dir', str(variant('missing', lambda n, im: None if n == 'hand_r' else im)), '--out', str(work / 'o-missing')])

    def recolour(n, im):
        if n == 'torso':
            px = im.load()
            for yy in range(im.height):
                for xx in range(im.width):
                    if px[xx, yy][3]:
                        px[xx, yy] = (0, 255, 0, 255)
        return im
    res['offpalette'] = run(base + ['--layers-dir', str(variant('pal', recolour)), '--out', str(work / 'o-pal')])

    def gap(n, im):
        if n == 'forearm_l':
            ex, ey = tm.JOINTS['elbow_l']
            px = im.load()
            for yy in range(ey - 6, ey + 6):
                for xx in range(im.width):
                    px[xx, yy] = (0, 0, 0, 0)
        return im
    res['gap'] = run(base + ['--layers-dir', str(variant('gap', gap)), '--out', str(work / 'o-gap')])

    def edit(n, im):
        if n == 'head':
            px = im.load()
            px[50, 26] = tm.INK  # a one-pixel "improvement" in master palette
        return im
    vd = variant('edit', edit)
    res['edit-historical'] = run(base + ['--layers-dir', str(vd), '--out', str(work / 'o-edit-h')])
    res['edit-rigready'] = run(base + ['--layers-dir', str(vd), '--mode', 'rig-ready', '--out', str(work / 'o-edit-r')])

    # rig-ready lifecycle: propose (pending) -> build gate refuses -> user approval -> gate passes
    reg = work / 'library.json'
    reg.write_text(json.dumps({'channel': 'anime-in-bits', 'items': [{'id': 'mq-master', 'kind': 'form', 'approval': 'approved_internal',
        'rights': {'status': 'VERIFIED', 'usage': 'test'}, 'path': 'm/master.png', 'sha256': spec['master']['sha256'], 'dimensions': [W, H]}]}))
    rm = [sys.executable, str(HERE / 'register_master.py')]
    common = ['--library', str(lib), '--registry', str(reg)]
    cyc = {}
    cyc['propose'] = subprocess.run(rm + ['propose', *common, '--ingest', str(work / 'o-edit-r'), '--id', 'mq-rigready-r1',
                                          '--review-root', str(work / 'review')], capture_output=True, text=True).returncode == 0
    gate = lambda: subprocess.run(rm + ['check', *common, '--parts', str(work / 'o-edit-r/parts.json')], capture_output=True, text=True).returncode
    cyc['gate_blocks_pending'] = gate() != 0
    cyc['approve_needs_user'] = subprocess.run(rm + ['approve', *common, '--id', 'mq-rigready-r1', '--by', 'claude'], capture_output=True).returncode != 0
    cyc['approve'] = subprocess.run(rm + ['approve', *common, '--id', 'mq-rigready-r1', '--by', 'user'], capture_output=True).returncode == 0
    cyc['gate_passes_approved'] = gate() == 0
    cyc['historical_untouched'] = hashlib.sha256((lib / 'm/master.png').read_bytes()).hexdigest() == spec['master']['sha256']
    cyc['review_sheets'] = (work / 'review/compare-x3.png').exists() and (work / 'review/compare-phone.png').exists()
    cyc['iou_reported'] = 'silhouette IoU' in (work / 'o-edit-r/report.md').read_text(encoding='utf8')

    expect = {'cells': 0, 'loose': 0, 'files': 0, 'missing': 1, 'offpalette': 1, 'gap': 1, 'edit-historical': 1, 'edit-rigready': 0}
    summary = {k: (res[k][0] == v) for k, v in expect.items()}
    summary['handoff'] = res['handoff']
    summary.update({'master_' + k: v for k, v in cyc.items()})
    summary['cells_exact'] = res['cells'][0] == 0 and json.loads((work / 'o-cells/report.json').read_text())['composite_diff_px'] == 0
    print(json.dumps({'ok': all(summary.values()), 'checks': summary,
                      'details': {k: v[1] for k, v in res.items() if k != 'handoff'}}))
    sys.exit(0 if all(summary.values()) else 1)


if __name__ == '__main__':
    main()
