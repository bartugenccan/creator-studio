"""Cost & Culture — Direction A "Retro Editorial": ARCHIVED creative experiment (not approved; Direction B chosen 2026-12-01).

Five pure-SVG illustrations built from one shared grammar so they read as one editorial family:
  * one ink line weight (LINE) for silhouettes, a thinner one (DETAIL) for interior detail;
  * flat print colours from a restrained palette (ink, paper, sand, clay, slate) + ONE lime accent per object,
    printed slightly off-register from its ink keyline (riso misregistration) and marking "where the money is";
  * light from top-left: paper highlight ticks top-left, halftone dots (30°) on the lower-right shadow side;
  * depth always falls downward (a darker thickness band under each object), plus a hard offset block shadow;
  * fine print grain over the whole object.
Usage: python -X utf8 build_a.py <svg_out_dir>
"""
import math
import sys
from pathlib import Path

INK, PAPER, LIME = '#141414', '#F4F1E8', '#C5F04A'
SAND, SAND_D = '#E6D8B9', '#C9B48C'
CLAY, CLAY_D = '#B86B45', '#8A4A2E'
SLATE, SLATE_D = '#5B6A64', '#3F4A46'
LINE, DETAIL = 6, 3
REG = (5, -4)  # lime misregistration offset


def defs(p):
    return f'''<defs>
  <pattern id="{p}-ht" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
    <circle cx="5" cy="5" r="2.7" fill="{INK}"/>
  </pattern>
  <pattern id="{p}-htf" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
    <circle cx="4" cy="4" r="1.5" fill="{INK}"/>
  </pattern>
  <filter id="{p}-print" x="-10%" y="-10%" width="125%" height="125%" color-interpolation-filters="sRGB">
    <feOffset in="SourceAlpha" dx="12" dy="12" result="off"/>
    <feFlood flood-color="{INK}" style="flood-color:var(--cc-shadow,{INK})" result="sc"/>
    <feComposite in="sc" in2="off" operator="in" result="shadow"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.08  0 0 0 0 0.08  2.2 0 0 0 -1.15" result="specks"/>
    <feComposite in="specks" in2="SourceAlpha" operator="in" result="grain"/>
    <feComponentTransfer in="grain" result="grainSoft"><feFuncA type="linear" slope="0.55"/></feComponentTransfer>
    <feMerge><feMergeNode in="shadow"/><feMergeNode in="SourceGraphic"/><feMergeNode in="grainSoft"/></feMerge>
  </filter>
</defs>'''


def ln(w=LINE):
    return f'stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'


class Svg:
    def __init__(self, prefix, title):
        self.p, self.title, self.parts, self.n = prefix, title, [], 0

    def add(self, s):
        self.parts.append(s)

    def shade(self, d, clip, fine=False, op=0.5):
        """Halftone over shape d, only inside the clip region (the shadow side)."""
        self.n += 1
        cid = f'{self.p}-c{self.n}'
        pat = f'{self.p}-htf' if fine else f'{self.p}-ht'
        self.add(f'<clipPath id="{cid}"><path d="{clip}"/></clipPath>'
                 f'<path d="{d}" fill="url(#{pat})" opacity="{op}" clip-path="url(#{cid})"/>')

    def clip(self, d):
        self.n += 1
        cid = f'{self.p}-c{self.n}'
        self.add(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        return cid

    def render(self):
        body = '\n'.join(self.parts)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="{self.title}">\n'
                f'<title>{self.title} — Cost &amp; Culture illustration test (experimental)</title>\n{defs(self.p)}\n'
                f'<g filter="url(#{self.p}-print)">\n{body}\n</g>\n</svg>\n')


def capsule(x, y, w, h):
    r = h / 2
    return f'M{x+r},{y} H{x+w-r} A{r},{r} 0 0 1 {x+w-r},{y+h} H{x+r} A{r},{r} 0 0 1 {x+r},{y} Z'


def lime_mark(svg, d, fill=True, w=14):
    """Lime accent printed off-register, then its ink keyline in register."""
    dx, dy = REG
    if fill:
        svg.add(f'<path d="{d}" fill="{LIME}" transform="translate({dx},{dy})"/>')
        svg.add(f'<path d="{d}" fill="none" {ln(DETAIL)}/>')
    else:
        svg.add(f'<path d="{d}" fill="none" stroke="{LIME}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" transform="translate({dx},{dy})"/>')
        svg.add(f'<path d="{d}" fill="none" {ln(DETAIL)}/>')


def tick(svg, d, w=6):
    svg.add(f'<path d="{d}" fill="none" stroke="{PAPER}" stroke-width="{w}" stroke-linecap="round"/>')


# ---------------------------------------------------------------- 1 hot dog
def hot_dog():
    s = Svg('cc-hd', 'Hot dog')
    back = 'M118,262 C118,214 150,196 196,196 H404 C450,196 482,214 482,262 Z'
    s.add(f'<path d="{back}" fill="{SAND_D}" {ln()}/>')
    sausage = capsule(56, 226, 488, 100)
    s.add(f'<path d="{sausage}" fill="{CLAY}" {ln()}/>')
    s.shade(sausage, 'M0,282 H600 V600 H0 Z', op=0.55)
    tick(s, 'M120,248 H330', 8)
    s.add(f'<path d="M92,250 Q84,276 92,302" fill="none" {ln(DETAIL)}/>')
    s.add(f'<path d="M508,250 Q516,276 508,302" fill="none" {ln(DETAIL)}/>')
    zig = 'M150,262 ' + ' '.join(f'L{170 + k*36},{248 if k % 2 == 0 else 280}' for k in range(9))
    lime_mark(s, zig, fill=False, w=16)
    base = 'M96,300 Q300,322 504,300 C504,372 470,400 420,402 H180 C130,400 96,372 96,300 Z'
    thick = 'M108,352 C122,388 150,402 180,402 H420 C450,402 478,388 492,352 C482,396 452,420 412,420 H188 C148,420 118,396 108,352 Z'
    s.add(f'<path d="{thick}" fill="{SAND_D}" {ln()}/>')
    s.add(f'<path d="{base}" fill="{SAND}" {ln()}/>')
    s.shade(base, 'M0,366 H600 V600 H0 Z', op=0.45)
    tick(s, 'M140,330 Q220,338 300,338', 7)
    return s


# ---------------------------------------------------------------- 2 wristwatch
def watch():
    s = Svg('cc-wa', 'Luxury wristwatch')
    cx, cy = 300, 300
    top = f'M222,40 H378 L370,{cy-118} H230 Z'
    bot = f'M230,{cy+118} H370 L378,560 H222 Z'
    for d in (top, bot):
        s.add(f'<path d="{d}" fill="{SLATE}" {ln()}/>')
        s.shade(d, 'M320,0 H600 V600 H320 Z', op=0.5)
    s.add(f'<path d="M244,48 V{cy-126} M356,48 V{cy-126} M244,{cy+126} V552 M356,{cy+126} V552" stroke="{PAPER}" stroke-width="2.5" stroke-dasharray="7 7" opacity="0.8"/>')
    for (x, y) in ((214, cy-150), (352, cy-150), (214, cy+118), (352, cy+118)):
        s.add(f'<rect x="{x}" y="{y}" width="34" height="34" rx="6" fill="{SAND_D}" {ln()}/>')
    s.add(f'<rect x="{cx+150}" y="{cy-22}" width="30" height="44" rx="6" fill="{SAND_D}" {ln()}/>')
    s.add(f'<path d="M{cx+166},{cy-22} V{cy+22}" stroke="{INK}" stroke-width="{DETAIL}"/>')
    s.add(f'<circle cx="{cx}" cy="{cy+12}" r="156" fill="{SAND_D}" {ln()}/>')
    case = f'M{cx-156},{cy} A156,156 0 1 1 {cx+156},{cy} A156,156 0 1 1 {cx-156},{cy} Z'
    s.add(f'<path d="{case}" fill="{SAND}" {ln()}/>')
    s.shade(case, f'M{cx-40},{cy+190} L{cx+200},{cy-60} V600 H0 Z', op=0.5)
    tick(s, f'M{cx-128},{cy-60} A140,140 0 0 1 {cx-60},{cy-128}', 8)
    s.add(f'<circle cx="{cx}" cy="{cy}" r="126" fill="{INK}" {ln(DETAIL)}/>')
    for k in range(12):
        a = math.radians(k * 30)
        r0, r1 = (96, 120) if k % 3 == 0 else (106, 120)
        w = 9 if k % 3 == 0 else 4
        x0, y0 = cx + r0*math.sin(a), cy - r0*math.cos(a)
        x1, y1 = cx + r1*math.sin(a), cy - r1*math.cos(a)
        s.add(f'<path d="M{x0:.1f},{y0:.1f} L{x1:.1f},{y1:.1f}" stroke="{PAPER}" stroke-width="{w}" stroke-linecap="butt"/>')

    def hand(deg, length, width):
        a = math.radians(deg)
        ux, uy = math.sin(a), -math.cos(a)
        px, py = -uy, ux
        pts = [(cx - ux*16 + px*width/2, cy - uy*16 + py*width/2), (cx + ux*length, cy + uy*length),
               (cx - ux*16 - px*width/2, cy - uy*16 - py*width/2)]
        d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + ' Z'
        s.add(f'<path d="{d}" fill="{PAPER}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>')

    hand(300, 70, 16)
    hand(60, 104, 12)
    a = math.radians(200)
    sx, sy = cx + 112*math.sin(a), cy - 112*math.cos(a)
    tx, ty = cx - 34*math.sin(a), cy + 34*math.cos(a)
    dx, dy = REG
    s.add(f'<path d="M{tx:.1f},{ty:.1f} L{sx:.1f},{sy:.1f}" stroke="{LIME}" stroke-width="6" stroke-linecap="round" transform="translate({dx},{dy})"/>')
    s.add(f'<circle cx="{tx:.1f}" cy="{ty:.1f}" r="9" fill="{LIME}" transform="translate({dx},{dy})"/>')
    s.add(f'<circle cx="{cx}" cy="{cy}" r="9" fill="{LIME}" stroke="{INK}" stroke-width="{DETAIL}"/>')
    return s


# ---------------------------------------------------------------- 3 handbag
def handbag():
    s = Svg('cc-hb', 'Luxury handbag')
    s.add(f'<path d="M214,262 C214,112 386,112 386,262" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>')
    s.add(f'<path d="M214,262 C214,112 386,112 386,262" fill="none" stroke="{CLAY_D}" stroke-width="20" stroke-linecap="round"/>')
    tick(s, 'M232,206 C238,166 262,146 290,140', 5)
    for x in (204, 372):
        s.add(f'<rect x="{x}" y="244" width="24" height="30" rx="5" fill="{SAND_D}" {ln(DETAIL)}/>')
    thick = 'M84,486 H516 L512,512 C510,522 502,528 490,528 H110 C98,528 90,522 88,512 Z'
    s.add(f'<path d="{thick}" fill="{CLAY_D}" {ln()}/>')
    body = 'M146,262 H454 C468,262 476,270 478,282 L516,486 C518,498 510,506 498,506 H102 C90,506 82,498 84,486 L122,282 C124,270 132,262 146,262 Z'
    s.add(f'<path d="{body}" fill="{CLAY}" {ln()}/>')
    s.shade(body, 'M400,0 H600 V600 H400 Z M0,452 H600 V600 H0 Z', op=0.5)
    flap = 'M130,262 H470 L486,346 C430,388 368,402 300,402 C232,402 170,388 114,346 Z'
    s.add(f'<path d="{flap}" fill="{CLAY_D}" {ln()}/>')
    s.shade(flap, 'M420,0 H600 V600 H420 Z', fine=True, op=0.55)
    s.add(f'<path d="M140,282 H460 L470,338 C420,372 362,384 300,384 C238,384 180,372 130,338 Z" fill="none" stroke="{PAPER}" stroke-width="2.5" stroke-dasharray="8 7" opacity="0.75"/>')
    tick(s, 'M150,284 H262', 6)
    s.add(f'<path d="M150,420 Q300,436 450,420" fill="none" {ln(DETAIL)} opacity="0.55"/>')
    lime_mark(s, 'M272,380 H328 C334,380 338,384 338,390 V430 C338,436 334,440 328,440 H272 C266,440 262,436 262,430 V390 C262,384 266,380 272,380 Z')
    s.add(f'<rect x="288" y="398" width="24" height="24" rx="12" fill="{INK}"/>')
    return s


# ---------------------------------------------------------------- 4 factory
def factory():
    s = Svg('cc-fa', 'Industrial factory')
    for i, (cx, cy, r) in enumerate(((506, 112, 34), (548, 74, 26), (580, 46, 18))):
        s.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{PAPER}" {ln(DETAIL)}/>')
        s.shade(f'M{cx-r},{cy} A{r},{r} 0 1 1 {cx+r},{cy} A{r},{r} 0 1 1 {cx-r},{cy} Z', f'M{cx},{cy} H700 V700 H{cx} Z', fine=True, op=0.4)
    chim = 'M450,138 H500 V470 H450 Z'
    s.add(f'<path d="{chim}" fill="{CLAY}" {ln()}/>')
    s.shade(chim, 'M478,0 H600 V600 H478 Z', op=0.55)
    s.add(f'<rect x="444" y="200" width="62" height="18" fill="{PAPER}" {ln(DETAIL)}/>')
    s.add(f'<rect x="444" y="262" width="62" height="18" fill="{PAPER}" {ln(DETAIL)}/>')
    s.add(f'<ellipse cx="475" cy="138" rx="25" ry="9" fill="{CLAY_D}" {ln(DETAIL)}/>')
    s.add(f'<path d="M40,470 H560 V492 C560,500 554,506 546,506 H54 C46,506 40,500 40,492 Z" fill="{SAND_D}" {ln()}/>')
    annex = 'M402,330 H452 V470 H402 Z'
    s.add(f'<path d="{annex}" fill="{SAND_D}" {ln()}/>')
    s.shade(annex, 'M402,330 H600 V600 H402 Z', op=0.45)
    teeth = 'M70,300 ' + ' '.join(f'L{70+110*i},214 L{70+110*(i+1)},300' for i in range(3))
    roof = teeth + ' Z'
    s.add(f'<path d="{roof}" fill="{SAND}" {ln()}/>')
    s.add(f'<path d="M70,300 H400 V470 H70 Z" fill="{SAND}" {ln()}/>')
    for i in range(3):
        x0 = 70 + 110*i
        glass = f'M{x0},214 L{x0+40},248 V300 H{x0} Z'
        s.add(f'<path d="{glass}" fill="{SLATE}" {ln(DETAIL)}/>')
        tick(s, f'M{x0+10},236 V284', 4)
    s.shade('M70,300 H400 V470 H70 Z', 'M0,420 H600 V600 H0 Z', op=0.45)
    tick(s, 'M86,318 H220', 6)
    for i in range(4):
        x = 98 + 76*i
        lime_mark(s, f'M{x},340 H{x+44} V400 H{x} Z')
    s.add(f'<path d="M208,428 H262 V470 H208 Z" fill="{INK}"/>')
    s.add(f'<path d="M84,430 H190 M282,430 H388" {ln(DETAIL)} opacity="0.5"/>')
    return s


# ---------------------------------------------------------------- 5 coin stack
def coins():
    s = Svg('cc-co', 'Stack of coins')
    rx, ry, t = 118, 38, 30

    def coin(cx, cy, top=False, face_lime=False):
        side = f'M{cx-rx},{cy} A{rx},{ry} 0 0 0 {cx+rx},{cy} V{cy+t} A{rx},{ry} 0 0 1 {cx-rx},{cy+t} Z'
        s.add(f'<path d="{side}" fill="{CLAY}" {ln()}/>')
        cid = s.clip(side)
        reeds = ' '.join(f'M{x},{cy-10} V{cy+t+ry+4}' for x in range(cx-rx+6, cx+rx, 11))
        s.add(f'<path d="{reeds}" stroke="{INK}" stroke-width="2" opacity="0.35" clip-path="url(#{cid})"/>')
        s.shade(side, f'M{cx+int(rx*0.3)},0 H700 V700 H{cx+int(rx*0.3)} Z', op=0.55)
        if top:
            face = f'M{cx-rx},{cy} A{rx},{ry} 0 1 1 {cx+rx},{cy} A{rx},{ry} 0 1 1 {cx-rx},{cy} Z'
            s.add(f'<path d="{face}" fill="{SAND}" {ln()}/>')
            s.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx-20}" ry="{ry-8}" fill="none" stroke="{SAND_D}" stroke-width="5"/>')
            tick(s, f'M{cx-rx+26},{cy-12} Q{cx-60},{cy-ry+4} {cx-10},{cy-ry+6}', 5)
            if face_lime:
                lime_mark(s, f'M{cx-62},{cy} A62,20 0 1 1 {cx+62},{cy} A62,20 0 1 1 {cx-62},{cy} Z')
                s.add(f'<path d="M{cx+14},{cy-8} Q{cx},{cy-15} {cx-14},{cy-7} Q{cx-24},{cy} {cx-14},{cy+7} Q{cx},{cy+15} {cx+14},{cy+8} M{cx},{cy-19} V{cy+19}" fill="none" {ln(DETAIL)}/>')

    # back stack (3), then front stack (6), then a single coin leaning flat in front
    back = [(196, 300 - i*t) for i in range(3)]
    for i, (cx, cy) in enumerate(back):
        coin(cx + (i % 2)*5, cy, top=(i == len(back)-1))
    front = [(352, 444 - i*t) for i in range(7)]
    jit = [0, -6, 4, -3, 7, 0, -5]
    for i, (cx, cy) in enumerate(front):
        coin(cx + jit[i], cy, top=(i == len(front)-1), face_lime=(i == len(front)-1))
    return s


ILLUS = {'01-hot-dog': hot_dog, '02-wristwatch': watch, '03-handbag': handbag, '04-factory': factory, '05-coin-stack': coins}

if __name__ == '__main__':
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for name, fn in ILLUS.items():
        (out / f'{name}.svg').write_text(fn().render(), encoding='utf-8')
        print('wrote', name)
