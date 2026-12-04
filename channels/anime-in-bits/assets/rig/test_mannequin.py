"""Original rig-test mannequin for the Character Motion System (not a franchise character).

Builds same-canvas transparent PNG layers named for Rigby2D AutoRig (head, torso, pelvis,
upperarm/forearm/hand/thigh/shin/foot x l/r; the rod lives in hand_l) plus raw RGBA dumps for the PSD packer.
Side view facing right; the near limbs are the character's left (l). Joints overlap by design.
Usage: python test_mannequin.py --out <dir>
"""
import argparse
import json
import math
import sys
from pathlib import Path

from PIL import Image

FORBIDDEN = 'd:/creator-studio-media'
W, H = 80, 150
INK = (28, 24, 38, 255)
RAMPS = {  # light, base, shade
    'skin': [(246, 204, 170), (226, 170, 138), (186, 124, 104)],
    'hair': [(96, 196, 190), (52, 140, 146), (30, 88, 104)],
    'tunic': [(240, 120, 84), (206, 78, 62), (140, 46, 56)],
    'pants': [(92, 98, 140), (64, 66, 104), (42, 42, 72)],
    'boot': [(120, 92, 74), (86, 62, 52), (58, 40, 38)],
    'rod': [(236, 232, 220), (190, 184, 170), (128, 120, 112)],
}
FAR_DIM = 0.72        # far-side limbs sit in shadow


def guard(path: Path):
    if str(path.resolve()).replace('\\', '/').lower().startswith(FORBIDDEN):
        sys.exit('refusing forbidden media path')


def capsule(a, b, r0, r1, ramp, dim=1.0):
    """Tapered capsule a->b, 3-tone light from upper-left, 1px ink outline."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = im.load()
    ax, ay = a; bx, by = b
    vx, vy = bx - ax, by - ay
    L2 = vx * vx + vy * vy or 1
    nx, ny = -vy / math.sqrt(L2), vx / math.sqrt(L2)
    if nx * -1 + ny * -1 < 0:            # normal pointing toward the light (upper-left)
        nx, ny = -nx, -ny
    for y in range(H):
        for x in range(W):
            t = max(0.0, min(1.0, ((x + .5 - ax) * vx + (y + .5 - ay) * vy) / L2))
            cx, cy = ax + vx * t, ay + vy * t
            r = r0 + (r1 - r0) * t
            d = math.hypot(x + .5 - cx, y + .5 - cy)
            if d <= r:
                side = ((x + .5 - cx) * nx + (y + .5 - cy) * ny) / max(r, 1)
                k = 0 if side > .45 else (2 if side < -.35 else 1)
                c = ramp[k]
                px[x, y] = tuple(round(v * dim) for v in c) + (255,)
    return outline(im)


def outline(im):
    px = im.load()
    out = im.copy(); op = out.load()
    for y in range(H):
        for x in range(W):
            if px[x, y][3]:
                continue
            if any(0 <= x + dx < W and 0 <= y + dy < H and px[x + dx, y + dy][3]
                   for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                op[x, y] = INK
    return out


def over(*ims):
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for im in ims:
        out.alpha_composite(im)
    return out


def head():
    face = capsule((43, 22), (44, 24), 10, 9, RAMPS['skin'])
    hair = capsule((40, 17), (36, 22), 10, 7, RAMPS['hair'])
    im = over(face, hair)
    px = im.load()
    for y in (21, 22):                       # eye
        px[49, y] = INK
    px[51, 26] = RAMPS['skin'][2] + (255,)   # nose shade
    return im


JOINTS = {
    'neck': (42, 33), 'shoulder_l': (44, 39), 'shoulder_r': (39, 39),
    'elbow_l': (45, 57), 'elbow_r': (38, 57), 'wrist_l': (48, 73), 'wrist_r': (37, 73),
    'hip_l': (44, 78), 'hip_r': (40, 78), 'knee_l': (45, 105), 'knee_r': (39, 105),
    'ankle_l': (45, 131), 'ankle_r': (39, 131),
}


def variant(name):
    """'a' = base; 'b' = long-legged, broader build (proves clips are reusable across proportions)."""
    if name == 'a':
        return dict(JOINTS)
    j = {}
    for k, (x, y) in JOINTS.items():
        if k.startswith(('knee', 'ankle')):
            y = round(78 + (y - 78) * 1.12)
        if k.startswith(('shoulder', 'elbow', 'wrist')):
            x = x + (1 if k.endswith('_l') else -1)
        j[k] = (x, y)
    return j


def build(name='a'):
    j = variant(name)
    parts = {}
    for s, dim in (('r', FAR_DIM), ('l', 1.0)):
        parts['upperarm_' + s] = capsule(j['shoulder_' + s], j['elbow_' + s], 5, 4.2, RAMPS['tunic'], dim)
        parts['forearm_' + s] = capsule(j['elbow_' + s], j['wrist_' + s], 4.2, 3.4, RAMPS['tunic'], dim)
        wx, wy = j['wrist_' + s]
        parts['hand_' + s] = capsule((wx, wy + 1), (wx + 1, wy + 5), 3.6, 3.2, RAMPS['skin'], dim)
        parts['thigh_' + s] = capsule(j['hip_' + s], j['knee_' + s], 6, 5, RAMPS['pants'], dim)
        parts['shin_' + s] = capsule(j['knee_' + s], j['ankle_' + s], 5, 4, RAMPS['pants'], dim)
        ax, ay = j['ankle_' + s]
        parts['foot_' + s] = capsule((ax - 1, ay + 4), (ax + 8, ay + 6), 4, 3, RAMPS['boot'], dim)
    parts['torso'] = capsule((42, 40), (42, 70), 9.5, 8.5, RAMPS['tunic'])
    parts['pelvis'] = capsule((42, 72), (42, 80), 8.5, 8, RAMPS['pants'])
    parts['head'] = head()
    wx, wy = j['wrist_l']
    # the rod is drawn into the near hand layer so it rides the hand bone; it points away from the forearm so AutoRig still finds the wrist
    parts['hand_l'] = over(capsule((wx + 2, wy + 4), (wx + 16, wy + 40), 1.6, 1.4, RAMPS['rod']), parts['hand_l'])
    order = ['upperarm_r', 'forearm_r', 'hand_r', 'thigh_r', 'shin_r', 'foot_r', 'pelvis', 'torso',
             'thigh_l', 'shin_l', 'foot_l', 'head', 'upperarm_l', 'forearm_l', 'hand_l']
    return parts, order


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--variant', choices=['a', 'b'], default='a')
    args = ap.parse_args()
    out = Path(args.out)
    guard(out)
    (out / 'parts').mkdir(parents=True, exist_ok=False)
    parts, order = build(args.variant)
    for n in order:
        parts[n].save(out / 'parts' / (n + '.png'))
        (out / 'parts' / (n + '.rgba')).write_bytes(parts[n].tobytes())
    over(*[parts[n] for n in order]).save(out / 'composite.png')
    (out / 'parts.json').write_text(json.dumps(
        {'canvas': [W, H], 'order': order, 'joints': variant(args.variant), 'variant': args.variant, 'facing': 'right', 'near_side': 'l'}, indent=1))
    print(out)


if __name__ == '__main__':
    main()
