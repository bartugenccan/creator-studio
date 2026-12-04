"""Self-test for hybrid.py on the original test mannequin (no franchise art).
The master is cut into layers by ownership masks; the hidden torso behind the near arm and a new pose hand come
back from a simulated image generator that does not keep coordinates or pixel density (non-integer rescale,
bicubic blur, padding, colour shift). Checks: ownership, forecast, request package, alignment, reconstruction
accuracy, master pixels untouched, rest composite == master, discarded context edits, and that the unchanged
ingest_sheet.py validation passes on the result.
Usage: python selftest_hybrid.py <empty work dir>   (prints a JSON summary; exit 0 = all expectations met)
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import test_mannequin as tm  # noqa: E402

JOINTS_OF = {'head': ['neck'], 'torso': ['neck', 'shoulder_l', 'shoulder_r'], 'pelvis': ['hip_l', 'hip_r'],
             'upperarm': ['shoulder', 'elbow'], 'forearm': ['elbow', 'wrist'], 'hand': ['wrist'], 'thigh': ['hip', 'knee'],
             'shin': ['knee', 'ankle'], 'foot': ['ankle']}
ARM = ['upperarm_l', 'forearm_l', 'hand_l']
HIDDEN_FAR_ARM = ['upperarm_r', 'forearm_r']   # no visible master pixels: deferred, like a real first rig


def py(script, *args):
    r = subprocess.run([sys.executable, str(HERE / script), *map(str, args)], capture_output=True, text=True)
    return r.returncode, r.stdout, r.stderr


def simulate_generator(native_rgb, fx, fy, pad, shift):
    """What an image generator does to a pixel-art request: resample by a non-integer factor, blur, pad, shift colours."""
    big = native_rgb.resize((round(native_rgb.width * fx), round(native_rgb.height * fy)), Image.BICUBIC)
    canvas = Image.new('RGB', (big.width + 2 * pad, big.height + 2 * pad), (0, 255, 0))
    canvas.paste(big, (pad + 3, pad - 2))
    return Image.eval(canvas, lambda v: min(255, v + shift))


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
    mp = master.load()

    # ownership masks: the topmost part at each visible pixel (what a person would trace on the master)
    (work / 'masks').mkdir()
    top = {}
    for n in order:
        pp = parts[n].load()
        for y in range(H):
            for x in range(W):
                if pp[x, y][3]:
                    top[(x, y)] = n
    for n in order:
        m = Image.new('L', (W, H), 0)
        for p, o in top.items():
            if o == n:
                m.putpixel(p, 255)
        m.save(work / 'masks' / f'{n}.png')

    layers = []
    for z, n in enumerate(order):
        kind, _, side = n.partition('_')
        b = parts[n].split()[3].getbbox()
        js = [j if j in tm.JOINTS else f'{j}_{side}' for j in JOINTS_OF[kind]]
        layers.append({'name': n, 'role': kind, **({'side': side} if side else {}), 'z': z, 'required': n not in HIDDEN_FAR_ARM,
                       'region': [b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2], 'joints': [j for j in js if j in tm.JOINTS],
                       'visible': '-', 'hidden': '-'})
    wl = tm.JOINTS['wrist_l']
    lift = (wl[0], wl[1] - 10)
    hb = parts['hand_l'].split()[3].getbbox()
    behind = [n for n in order if n not in ARM]
    spec = {
        'id': 'mannequin-hybrid-test', 'character': 'test mannequin', 'form': 'base', 'canvas': [W, H],
        'master': {'library_id': 'x', 'path': 'm/master.png', 'sha256': hashlib.sha256((lib / 'm/master.png').read_bytes()).hexdigest()},
        'facing': 'right', 'near_side': 'l', 'sides_note': '-', 'overlap_px': 2, 'joints': dict(tm.JOINTS), 'layers': layers,
        'alternates': [{'name': 'hand_l_alt', 'base': 'hand_l', 'required': True, 'region': [hb[0] - 2, hb[1] - 2, hb[2] + 2, hb[3] + 2],
                        'joints': ['wrist_l'], 'requirement': '-'}],
        'poses': [{'id': 'lift', 'required': True, 'layers': ['hand_l'], 'joints': {'wrist_l': list(lift)}, 'requirement': '-'}],
        'hybrid': {
            'own': [{'layer': n, 'mask': f'masks/{n}.png'} for n in reversed(order)],
            # hidden overlap bands from the master: everything behind the arm is reconstructed; elsewhere the
            # parts share joints, so a back part borrows its neighbour's master pixels around each joint
            'borrow': [{'layer': n, 'from': [o for o in order if o != n and (n != 'torso' or o not in ARM)], 'box': [x - 3, y - 3, x + 4, y + 4], 'why': f'{j} overlap'}
                       for n in order if n not in ARM for j in JOINTS_OF[n.partition('_')[0]]
                       for jj in [j if j in tm.JOINTS else f"{j}_{n.partition('_')[2]}"] if jj in tm.JOINTS
                       for x, y in [tm.JOINTS[jj]]]
                      + [{'layer': 'upperarm_l', 'from': 'forearm_l', 'box': [30, 55, 60, 62], 'why': 'elbow'},
                         {'layer': 'forearm_l', 'from': 'upperarm_l', 'box': [30, 52, 60, 58], 'why': 'elbow'},
                         {'layer': 'hand_l', 'from': 'forearm_l', 'box': [40, 68, 60, 76], 'why': 'wrist'},
                         {'layer': 'forearm_l', 'from': 'hand_l', 'box': [44, 70, 53, 77], 'why': 'wrist (test only)'}],
            'requests': [
                {'id': 'r1-behind-arm', 'priority': 1, 'kind': 'fill', 'hole_owners': ARM, 'margin': 8,
                 'assign': [{'layer': n, 'box': [0, 0, W, H]} for n in ['torso']], 'min_fill': {'torso': 0.3},
                 'prompt': 'Reconstruct the body behind the removed arm.'},
                {'id': 'r2-lift-hand', 'priority': 2, 'kind': 'part', 'draw': {'box': [hb[0] - 2, hb[1] - 12, hb[2] + 2, hb[3] - 8]},
                 'hide_owners': ['hand_l'], 'margin': 6, 'base_from': ['r1-behind-arm'],
                 'assign': [{'layer': 'pose_lift/hand_l', 'box': [0, 0, W, H]}], 'prompt': 'Draw the hand raised.'}],
            'alias': [{'layer': 'hand_l_alt', 'from': 'hand_l', 'why': 'test alias'}],
            'deferred': [{'layer': ', '.join(HIDDEN_FAR_ARM), 'why': 'hidden in the master'}]}}
    sp = work / 'spec.json'
    sp.write_text(json.dumps(spec))
    base = ['--spec', sp, '--library', lib]
    res = {}

    rc, out, _ = py('hybrid.py', 'check', *base, '--out', work / 'check')
    chk = json.loads(out)
    res['check_ok'] = rc == 0 and chk['unclaimed_px'] == 0
    res['forecast_names_request'] = any(r['layer'] == 'torso' and r['joint'] == 'shoulder_l' and not r['ok'] and r['waits_for'] == ['r1-behind-arm']
                                        for r in chk['joints'])
    rc, out, _ = py('hybrid.py', 'masks', *base, '--out', work / 'masks-out', '--scale', 6)
    d = work / 'masks-out' / '01-r1-behind-arm'
    res['masks'] = rc == 0 and all((d / f).exists() for f in ('request.png', 'mask.png', 'reference.png', 'prompt.md')) \
        and (work / 'masks-out/README.md').exists()

    # simulated generator answers
    gen = work / 'generated'
    gen.mkdir()
    sys.path.insert(0, str(HERE))
    import hybrid  # noqa: E402
    plan = hybrid.Plan(sp, lib)
    truth = Image.new('RGBA', (W, H), (0, 0, 0, 0))   # what is really behind the arm
    for n in behind:
        truth.alpha_composite(parts[n])
    q1, q2 = plan.requests
    hole = plan.hole(q1)
    crop = plan.crop(hole, q1)
    nat = plan.request_native(hole, crop)
    npx, tp = nat.load(), truth.load()
    for (x, y) in hole:
        c = tp[x, y]
        npx[x - crop[0], y - crop[1]] = c[:3] if c[3] else (0, 255, 0)
    npx[2, 2] = (200, 30, 30)   # a context edit the generator made on its own: must be discarded
    simulate_generator(nat, 7.3, 7.1, 9, 4).save(gen / 'r1-behind-arm.png')
    import types
    args = types.SimpleNamespace(min_align=0.7, palette_tol=28)
    pal = hybrid.Palette(sorted({c[:3] for c in master.getdata() if c[3] >= 128}))
    _, base1, _, _ = hybrid.run_request(plan, q1, gen / 'r1-behind-arm.png', pal, args, {})
    hole2 = plan.hole(q2)
    crop2 = plan.crop(hole2, q2)
    nat2 = plan.request_native(hole2, crop2, base1)   # built on r1: the old arm is gone
    n2, hp = nat2.load(), parts['hand_l'].load()
    for y in range(H):
        for x in range(W):
            if hp[x, y][3] and (x, y - 10) in hole2:
                n2[x - crop2[0], y - 10 - crop2[1]] = hp[x, y][:3]
    simulate_generator(nat2, 5.5, 5.5, 4, 0).save(gen / 'r2-lift-hand.png')

    rc, out, err = py('hybrid.py', 'compose', *base, '--generated', gen, '--out', work / 'layers')
    rep = json.loads((work / 'layers/hybrid-report.json').read_text())
    res['compose_ok'] = rc == 0
    r1 = rep['requests'][0]
    res['aligned'] = r1.get('align_score', 0) >= 0.9 and r1['align_score'] > r1['one_px_off_score']
    torso = Image.open(work / 'layers/torso.png').load()
    rec = [(x, y) for (x, y) in hole if torso[x, y][3]]
    right = sum(1 for (x, y) in rec if tp[x, y][3] and sum(abs(i - j) for i, j in zip(torso[x, y][:3], tp[x, y][:3])) <= 28)
    truth_px = sum(1 for p in hole if parts['torso'].getpixel(p)[3])
    res['reconstruction'] = len(rec) > 0 and right / len(rec) >= 0.9 and len(rec) >= 0.8 * truth_px
    res['context_edit_discarded'] = torso[crop[0] + 2, crop[1] + 2] == mp[crop[0] + 2, crop[1] + 2] or not torso[crop[0] + 2, crop[1] + 2][3]
    owned = {p for p, o in top.items() if o == 'torso'}
    res['master_pixels_kept'] = all(torso[p] == mp[p] for p in owned)
    comp = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for n in order:
        if (work / 'layers' / f'{n}.png').exists():
            comp.alpha_composite(Image.open(work / 'layers' / f'{n}.png'))
    res['borrow_only_not_written'] = not (work / 'layers/upperarm_r.png').exists() and         any(w.startswith('upperarm_r: not written') for w in rep['warnings'])
    res['rest_equals_master'] = comp.tobytes() == master.tobytes()
    res['pose_layer_on_base'] = (work / 'layers/pose_lift/hand_l.png').exists() and rep['requests'][1].get('align_score', 0) >= 0.9
    res['masks_wait_for_base'] = 'after r1-behind-arm' in (work / 'masks-out/README.md').read_text(encoding='utf8')
    res['alias'] = Image.open(work / 'layers/hand_l_alt.png').tobytes() == Image.open(work / 'layers/hand_l.png').tobytes()

    rc, out, _ = py('ingest_sheet.py', *base, '--layers-dir', work / 'layers', '--mode', 'historical', '--out', work / 'ingest')
    ing = json.loads((work / 'ingest/report.json').read_text())
    res['ingest_pass_unchanged_validation'] = rc == 0 and ing['composite_diff_px'] == 0

    # negative: an answer to a different request (or a wrong framing) must not be composed
    bad = work / 'generated-bad'
    bad.mkdir()
    Image.new('RGB', (300, 500), (90, 40, 120)).save(bad / 'r1-behind-arm.png')
    rc, _, _ = py('hybrid.py', 'compose', *base, '--generated', bad, '--out', work / 'layers-bad')
    res['rejects_unalignable'] = rc != 0

    ok = all(res.values())
    print(json.dumps({'ok': ok, 'checks': res, 'r1': r1, 'ingest_errors': ing['errors'][:6]}))
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
