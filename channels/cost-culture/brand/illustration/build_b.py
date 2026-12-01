"""Cost & Culture — Direction B "Refined Editorial": APPROVED illustration direction (user decision 2026-12-01).
Output = reference/ (approved visual reference set). Direction A is archived in archive/direction-a/.

Grammar B:
  * no compulsory outline: shapes are defined by flat print colour; hairlines (1.4–1.8) only where an edge must read;
  * variable contour weight: an ink "under-print" offset down-right under key silhouettes, so the line swells on
    the shadow side and vanishes on the lit side (engraver's swelling line);
  * shading by engraving: parallel lines that get denser and heavier towards the shadow edge, plus 45° hatching;
  * no block shadow: floor objects sit on a hatched contact shadow, upright objects cast a faint hatched offset;
  * material-specific detail (brushed steel, fluted bezel, sunburst dial, pebbled leather, saddle stitching,
    reeded coin edges, perspective factory bays);
  * lime is selective: only where the story's focus is (watch seconds hand, one lit factory window).
Usage: python -X utf8 build_b.py reference
"""
import math
import sys
from pathlib import Path

INK, PAPER, LIME = '#141414', '#F4F1E8', '#C5F04A'
STONE, STONE_D = '#E2D9C6', '#C4B79C'
BRASS, BRASS_L, BRASS_D = '#C29D5C', '#DDC48E', '#8F6F37'
STEEL, STEEL_L, STEEL_D = '#AEB1AB', '#D3D4CE', '#7C807A'
COGNAC, COGNAC_D = '#97482B', '#6B2F1D'
BRICK = '#9A5638'
SLATE, SLATE_D = '#4F5D58', '#2F3935'
DIAL = '#1B2321'
BUN, BUN_D, BUN_L = '#D6AD72', '#AF8247', '#E8CB98'
SAUSAGE, SAUSAGE_D = '#A3432A', '#71291A'
OCHRE = '#D7A12A'
HAIR = 1.6


def defs(p):
    return f'''<defs>
  <pattern id="{p}-h" width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect x="0" y="0" width="1.05" height="4.2" fill="{INK}"/></pattern>
  <pattern id="{p}-hd" width="2.8" height="2.8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect x="0" y="0" width="1.1" height="2.8" fill="{INK}"/></pattern>
  <pattern id="{p}-hx" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
    <rect x="0" y="0" width="0.9" height="3.4" fill="{INK}"/></pattern>
  <pattern id="{p}-sh" width="3.6" height="3.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)">
    <rect x="0" y="0" width="1.2" height="3.6" fill="{INK}" style="fill:var(--cc-hatch,{INK})"/></pattern>
  <pattern id="{p}-pebble" width="13" height="13" patternUnits="userSpaceOnUse">
    <circle cx="2" cy="3" r="1" fill="{INK}"/><circle cx="8.5" cy="1.5" r="0.8" fill="{INK}"/>
    <circle cx="5.5" cy="8" r="1.1" fill="{INK}"/><circle cx="11" cy="9.5" r="0.8" fill="{INK}"/>
    <circle cx="1" cy="11.5" r="0.7" fill="{INK}"/></pattern>
  <filter id="{p}-grain" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="11" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.08  0 0 0 0 0.08  2.4 0 0 0 -1.3" result="specks"/>
    <feComposite in="specks" in2="SourceAlpha" operator="in" result="grain"/>
    <feComponentTransfer in="grain" result="g2"><feFuncA type="linear" slope="0.4"/></feComponentTransfer>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g2"/></feMerge>
  </filter>
</defs>'''


class Svg:
    def __init__(self, prefix, title):
        self.p, self.title, self.parts, self.n, self.tf = prefix, title, [], 0, ''

    def add(self, s):
        self.parts.append(s)

    def clip(self, d):
        self.n += 1
        cid = f'{self.p}-c{self.n}'
        self.add(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        return cid

    def under(self, d, dx=3.5, dy=4.5):
        """Swelling contour: ink printed under the shape, offset to the shadow side."""
        self.add(f'<path d="{d}" fill="{INK}" transform="translate({dx},{dy})"/>')

    def shape(self, d, fill, hair=False, extra=''):
        h = f' stroke="{INK}" stroke-width="{HAIR}" stroke-linejoin="round"' if hair else ''
        self.add(f'<path d="{d}" fill="{fill}"{h} {extra}/>')

    def hatch(self, d, clipd, kind='h', op=0.5):
        cid = self.clip(clipd)
        self.add(f'<path d="{d}" fill="url(#{self.p}-{kind})" opacity="{op}" clip-path="url(#{cid})"/>')

    def engrave(self, d, a0, a1, b0, b1, n=14, axis='y', w=1.3, op=0.75, color=INK, bow=0):
        """Parallel engraved lines across shape d, denser + heavier towards b1 (the shadow edge)."""
        cid = self.clip(d)
        out = []
        for k in range(1, n + 1):
            t = math.sqrt(k / n)
            v = b0 + (b1 - b0) * t
            sw = w * (0.35 + 0.9 * t)
            if axis == 'y':
                mid = (a0 + a1) / 2
                out.append(f'<path d="M{a0},{v:.1f} Q{mid},{v + bow:.1f} {a1},{v:.1f}" stroke-width="{sw:.2f}"/>')
            else:
                mid = (a0 + a1) / 2
                out.append(f'<path d="M{v:.1f},{a0} Q{v + bow:.1f},{mid} {v:.1f},{a1}" stroke-width="{sw:.2f}"/>')
        self.add(f'<g fill="none" stroke="{color}" opacity="{op}" clip-path="url(#{cid})">' + ''.join(out) + '</g>')

    def contact(self, cx, cy, rx, ry, op=0.55):
        self.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#{self.p}-sh)" opacity="{op}"/>')

    def hair(self, d, w=HAIR, color=INK, op=1, extra=''):
        self.add(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{op}" {extra}/>')

    def render(self):
        body = '\n'.join(self.parts)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="{self.title}">\n'
                f'<title>{self.title} — Cost &amp; Culture illustration test, Direction B (experimental)</title>\n{defs(self.p)}\n'
                f'<g filter="url(#{self.p}-grain)"><g transform="{self.tf}">\n{body}\n</g></g>\n</svg>\n')


def circle(cx, cy, r):
    return f'M{cx - r},{cy} A{r},{r} 0 1 1 {cx + r},{cy} A{r},{r} 0 1 1 {cx - r},{cy} Z'


def ellipse(cx, cy, rx, ry):
    return f'M{cx - rx},{cy} A{rx},{ry} 0 1 1 {cx + rx},{cy} A{rx},{ry} 0 1 1 {cx - rx},{cy} Z'


def poly(pts, close=True):
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + (' Z' if close else '')


# ---------------------------------------------------------------- 1 hot dog
def hot_dog():
    s = Svg('cb-hd', 'Hot dog')
    s.contact(300, 432, 232, 15)
    back = 'M122,272 C122,224 164,208 214,208 H386 C436,208 478,224 478,272 Z'
    s.shape(back, BUN_D)
    s.engrave(back, 110, 490, 214, 272, n=7, w=1.1, op=0.35)
    s.hair('M150,222 C180,212 220,210 260,210', 3, BUN_L)
    # sausage: tapered, pinched casing ends
    sausage = ('M92,238 C84,238 66,250 66,274 C66,298 84,310 92,310 '
               'H508 C516,310 534,298 534,274 C534,250 516,238 508,238 Z')
    s.under(sausage, 3, 4)
    s.shape(sausage, SAUSAGE)
    s.engrave(sausage, 60, 540, 272, 312, n=9, w=1.2, op=0.6, bow=6)
    s.hair('M118,252 C200,246 300,246 372,250', 4.5, PAPER, 0.75)
    s.hair('M392,252 C410,252 424,253 432,254', 4.5, PAPER, 0.5)
    # mustard: a single, confident ribbon (ochre, not lime: the lime is not compulsory)
    wave = 'M128,268 C152,246 176,290 200,268 S248,246 272,268 S320,290 344,268 S392,246 416,268 S452,286 470,266'
    s.hair(wave, 10, SAUSAGE_D, 0.55, 'transform="translate(1.5,3)"')
    s.hair(wave, 9, OCHRE)
    s.hair('M140,258 C150,252 158,254 164,258 M284,258 C294,252 302,254 308,258', 2.2, PAPER, 0.7)
    # front bun half
    front = 'M88,296 Q300,322 512,296 C526,346 498,396 426,404 Q300,416 174,404 C102,396 74,346 88,296 Z'
    s.under(front, 3.5, 5)
    s.shape(front, BUN)
    s.engrave(front, 70, 530, 330, 410, n=13, w=1.25, op=0.6, bow=-10)
    s.hatch(front, 'M430,0 H600 V600 H430 Z', 'h', 0.28)
    s.hair('M112,312 Q300,336 488,312', 5, BUN_L, 0.9)
    s.hair('M96,302 Q300,326 504,302', HAIR, INK, 0.9)
    return s


# ---------------------------------------------------------------- 2 wristwatch
def watch():
    s = Svg('cb-wa', 'Luxury wristwatch')
    cx, cy, R = 300, 300, 150
    # bracelet: three-link rows narrowing away from the case (perspective), brushed outer, polished centre
    def bracelet(top):
        rows = 5
        for i in range(rows):
            k = i if top else i
            w = 150 - k * 7
            h = 24 - k * 1.5
            y = (cy - R + 2 - (i + 1) * (h + 3)) if top else (cy + R - 2 + i * (h + 3) + 3)
            x0 = cx - w / 2
            cw = w * 0.36
            outer = f'M{x0 + 4},{y} H{x0 + w - 4} Q{x0 + w},{y} {x0 + w},{y + 4} V{y + h - 4} Q{x0 + w},{y + h} {x0 + w - 4},{y + h} H{x0 + 4} Q{x0},{y + h} {x0},{y + h - 4} V{y + 4} Q{x0},{y} {x0 + 4},{y} Z'
            s.under(outer, 1, 1.5)
            s.shape(outer, STEEL)
            s.engrave(outer, x0, x0 + w, y, y + h, n=5, w=0.7, op=0.35)
            s.hatch(outer, f'M{cx + w * 0.22},0 H600 V600 H{cx + w * 0.22} Z', 'h', 0.45)
            s.shape(f'M{cx - cw / 2},{y} H{cx + cw / 2} V{y + h} H{cx - cw / 2} Z', STEEL_L, True)
            s.hair(f'M{cx - cw / 2 + 5},{y + 5} V{y + h - 5}', 2.5, PAPER, 0.9)
    bracelet(True)
    bracelet(False)
    # lugs
    for sgn in (-1, 1):
        lug = poly([(cx - 78, cy + sgn * 150), (cx - 70, cy + sgn * 118), (cx + 70, cy + sgn * 118), (cx + 78, cy + sgn * 150)])
        s.shape(lug, STEEL_D)
    # faint hatched cast shadow instead of a block shadow
    s.add(f'<path d="{circle(cx + 12, cy + 14, R)}" fill="url(#{s.p}-sh)" opacity="0.4"/>')
    # crown with knurling
    crown = f'M{cx + R - 4},{cy - 17} H{cx + R + 20} Q{cx + R + 25},{cy - 17} {cx + R + 25},{cy - 12} V{cy + 12} Q{cx + R + 25},{cy + 17} {cx + R + 20},{cy + 17} H{cx + R - 4} Z'
    s.under(crown, 2, 3)
    s.shape(crown, STEEL)
    s.add('<g stroke="#141414" stroke-width="1" opacity="0.55">' + ''.join(
        f'<path d="M{cx + R + 6 + 3 * i},{cy - 15} V{cy + 15}"/>' for i in range(6)) + '</g>')
    # case + fluted bezel
    s.under(circle(cx, cy, R), 4, 5)
    s.shape(circle(cx, cy, R), STEEL)
    s.engrave(circle(cx, cy, R), cy - R, cy + R, cx + 40, cx + R, n=12, axis='x', w=1.2, op=0.55, bow=0)
    flutes = []
    for k in range(120):
        a = math.radians(k * 3)
        x0, y0 = cx + 133 * math.sin(a), cy - 133 * math.cos(a)
        x1, y1 = cx + 146 * math.sin(a), cy - 146 * math.cos(a)
        flutes.append(f'M{x0:.1f},{y0:.1f} L{x1:.1f},{y1:.1f}')
    s.add(f'<path d="{" ".join(flutes)}" stroke="{INK}" stroke-width="1" opacity="0.45"/>')
    s.hair(f'M{cx - 136},{cy - 30} A140,140 0 0 1 {cx - 30},{cy - 136}', 5, PAPER, 0.9)
    s.hair(circle(cx, cy, 131), 1.2, INK, 0.8)
    # dial: deep green-black with sunburst
    s.shape(circle(cx, cy, 130), DIAL)
    rays = []
    for k in range(144):
        a = math.radians(k * 2.5)
        rays.append(f'M{cx + 10 * math.sin(a):.1f},{cy - 10 * math.cos(a):.1f} L{cx + 128 * math.sin(a):.1f},{cy - 128 * math.cos(a):.1f}')
    s.add(f'<path d="{" ".join(rays)}" stroke="{PAPER}" stroke-width="0.8" opacity="0.07"/>')
    s.add(f'<path d="M{cx - 128},{cy} A128,128 0 0 1 {cx},{cy - 128} L{cx},{cy} Z" fill="{PAPER}" opacity="0.05"/>')
    ticks = []
    for k in range(60):
        if k % 5 == 0:
            continue
        a = math.radians(k * 6)
        ticks.append(f'M{cx + 117 * math.sin(a):.1f},{cy - 117 * math.cos(a):.1f} L{cx + 125 * math.sin(a):.1f},{cy - 125 * math.cos(a):.1f}')
    s.add(f'<path d="{" ".join(ticks)}" stroke="{PAPER}" stroke-width="1.2" opacity="0.8"/>')
    s.hair(circle(cx, cy, 113), 0.8, PAPER, 0.35)
    # applied brass indices (lit half / shaded half)
    for k in range(12):
        if k == 6:
            continue
        g = f'<g transform="rotate({k * 30},{cx},{cy})">'
        if k == 0:
            g += (f'<rect x="{cx - 11}" y="{cy - 120}" width="8" height="30" fill="{BRASS_L}"/><rect x="{cx - 7}" y="{cy - 120}" width="4" height="30" fill="{BRASS_D}"/>'
                  f'<rect x="{cx + 3}" y="{cy - 120}" width="8" height="30" fill="{BRASS_L}"/><rect x="{cx + 7}" y="{cy - 120}" width="4" height="30" fill="{BRASS_D}"/>')
        else:
            g += f'<rect x="{cx - 4}" y="{cy - 118}" width="8" height="24" fill="{BRASS_L}"/><rect x="{cx}" y="{cy - 118}" width="4" height="24" fill="{BRASS_D}"/>'
        s.add(g + '</g>')
    # small seconds sub-dial at 6
    sx, sy = cx, cy + 62
    s.shape(circle(sx, sy, 30), '#232D2A')
    s.hair(circle(sx, sy, 30), 1.2, BRASS_L, 0.9)
    s.add(f'<path d="' + ' '.join(
        f'M{sx + 24 * math.sin(math.radians(k * 30)):.1f},{sy - 24 * math.cos(math.radians(k * 30)):.1f} L{sx + 28 * math.sin(math.radians(k * 30)):.1f},{sy - 28 * math.cos(math.radians(k * 30)):.1f}'
        for k in range(12)) + f'" stroke="{PAPER}" stroke-width="1" opacity="0.7"/>')
    s.hair(f'M{sx},{sy} L{sx + 20 * math.sin(math.radians(130)):.1f},{sy - 20 * math.cos(math.radians(130)):.1f}', 1.6, PAPER)

    def dauphine(deg, length, width):
        a = math.radians(deg)
        ux, uy = math.sin(a), -math.cos(a)
        px, py = -uy, ux
        base = (cx - ux * 14, cy - uy * 14)
        tip = (cx + ux * length, cy + uy * length)
        mid = (cx + ux * length * 0.22, cy + uy * length * 0.22)
        left = (mid[0] + px * width / 2, mid[1] + py * width / 2)
        right = (mid[0] - px * width / 2, mid[1] - py * width / 2)
        s.add(f'<path d="{poly([base, left, tip])}" fill="{BRASS_L}"/>')
        s.add(f'<path d="{poly([base, tip, right])}" fill="{BRASS_D}"/>')
    dauphine(305, 76, 15)
    dauphine(52, 112, 12)
    # seconds hand: the one lime focus
    a = math.radians(212)
    ux, uy = math.sin(a), -math.cos(a)
    s.add(f'<path d="M{cx - ux * 28:.1f},{cy - uy * 28:.1f} L{cx + ux * 122:.1f},{cy + uy * 122:.1f}" stroke="{LIME}" stroke-width="2.4" stroke-linecap="round"/>')
    s.add(f'<circle cx="{cx - ux * 24:.1f}" cy="{cy - uy * 24:.1f}" r="4.5" fill="{LIME}"/>')
    s.add(f'<circle cx="{cx}" cy="{cy}" r="7" fill="{BRASS_L}"/><circle cx="{cx}" cy="{cy}" r="3" fill="{LIME}"/>')
    return s


# ---------------------------------------------------------------- 3 handbag
def handbag():
    s = Svg('cb-hb', 'Luxury handbag')
    s.contact(318, 502, 236, 15)
    # handle (behind the top), rolled leather
    handle = 'M206,246 C206,112 430,112 430,246'
    s.hair(handle, 26, INK, 1, 'transform="translate(2.5,3)"')
    s.hair(handle, 24, COGNAC)
    s.hair(handle, 3, PAPER, 0.5, 'stroke-dasharray="190 1000" transform="translate(-6,-3)"')
    s.hair(handle, 1.2, '#E9D7C0', 0.7, 'stroke-dasharray="5 5" transform="translate(0,0)"')
    for x in (198, 422):
        s.add(f'<rect x="{x}" y="232" width="16" height="22" rx="4" fill="{BRASS}" stroke="{INK}" stroke-width="1.2"/>')
    top = poly([(132, 258), (186, 238), (498, 238), (448, 258)])
    gusset = 'M448,258 L498,238 L520,468 Q521,478 512,482 L472,494 Z'
    front = 'M132,258 H448 L472,488 Q474,500 462,500 H120 Q108,500 110,488 Z'
    s.shape(top, COGNAC_D)
    s.under(gusset, 3, 4)
    s.shape(gusset, COGNAC_D)
    s.hatch(gusset, gusset, 'hd', 0.45)
    s.hair('M474,250 L497,484', 1.2, INK, 0.6)
    s.under(front, 3.5, 4.5)
    s.shape(front, COGNAC)
    s.add(f'<path d="{front}" fill="url(#{s.p}-pebble)" opacity="0.16"/>')
    s.engrave(front, 100, 480, 420, 500, n=9, w=1.1, op=0.5)
    s.hatch(front, 'M400,0 H600 V600 H400 Z', 'h', 0.3)
    s.hair('M126,480 Q300,490 466,480', 1.3, '#E9D7C0', 0.55, 'stroke-dasharray="5 5"')
    # flap with saddle stitching
    flap = 'M132,258 H448 L459,352 C404,388 352,398 290,398 C228,398 176,388 121,352 Z'
    s.under(flap, 2.5, 4)
    s.shape(flap, COGNAC)
    s.add(f'<path d="{flap}" fill="url(#{s.p}-pebble)" opacity="0.16"/>')
    s.engrave(flap, 110, 470, 330, 400, n=7, w=1, op=0.45, bow=26)
    s.hatch(flap, 'M410,0 H600 V600 H410 Z', 'h', 0.3)
    s.hair('M144,270 H436 L445,345 C396,377 348,386 290,386 C232,386 184,377 135,345 Z', 1.3, '#E9D7C0', 0.7, 'stroke-dasharray="5 5"')
    s.hair('M148,266 H300', 3, PAPER, 0.55)
    # brass turn-lock hardware
    plate = 'M266,374 H316 Q324,374 324,382 V412 Q324,420 316,420 H266 Q258,420 258,412 V382 Q258,374 266,374 Z'
    s.under(plate, 2, 3)
    s.shape(plate, BRASS, True)
    s.add(f'<path d="M291,374 H316 Q324,374 324,382 V412 Q324,420 316,420 H291 Z" fill="{BRASS_D}" opacity="0.55"/>')
    s.add(f'<ellipse cx="291" cy="397" rx="11" ry="8" fill="{BRASS_L}" stroke="{INK}" stroke-width="1.2"/>')
    s.hair('M266,380 H286', 2, PAPER, 0.9)
    for x in (134, 446):
        s.add(f'<ellipse cx="{x}" cy="503" rx="9" ry="4" fill="{BRASS_D}"/>')
    return s


# ---------------------------------------------------------------- 4 factory
def factory():
    s = Svg('cb-fa', 'Industrial factory')
    s.tf = 'translate(0,34)'
    VX, VY, NEAR = 760, 330, 70
    K = (NEAR - VX) / (440 - VX) - 1  # far end of the hall lands at x=440

    def P(u, y):
        z = 1 + K * u
        return (VX + (NEAR - VX) / z, VY + (y - VY) / z)

    def quad(u0, u1, y0, y1):
        return poly([P(u0, y0), P(u1, y0), P(u1, y1), P(u0, y1)])

    # tall stacks behind the hall (scale), engraved smoke plume
    for (x, top, w) in ((318, 74, 24), (372, 118, 20)):
        stack = poly([(x - w / 2, top), (x + w / 2, top), (x + w / 2 + 5, 330), (x - w / 2 - 5, 330)])
        s.under(stack, 2.5, 3)
        s.shape(stack, BRICK)
        s.engrave(stack, top, 330, x, x + w / 2 + 6, n=6, axis='x', w=1, op=0.6)
        for yy in (top + 18, top + 70):
            s.add(f'<rect x="{x - w / 2 - 2}" y="{yy}" width="{w + 4}" height="5" fill="{BRASS_D}"/>')
        plume = []
        for i in range(5):
            yy = top - 8 - i * 6
            plume.append(f'M{x},{yy} C{x + 40},{yy - 16} {x + 70},{yy + 12} {x + 120},{yy - 6} S{x + 180},{yy - 8} {x + 200 - i * 16},{yy - 2}')
        s.hair(' '.join(plume), 1.3, INK, 0.45, 'style="stroke:var(--cc-hatch,#141414)"')
    BAYS = 8
    # near gable end (lit, facing left)
    VX2 = -700
    def Q(w, y):
        z = 1 + 0.075 * w
        return (VX2 + (NEAR - VX2) / z, VY + (y - VY) / z)
    gable = poly([Q(0, 300), Q(1, 300), Q(1, 480), Q(0, 480)])
    s.shape(gable, STONE)
    s.engrave(gable, 0, 600, 300, 480, n=6, w=0.8, op=0.25)
    # long facade receding to the right
    facade = poly([P(0, 300), P(1, 300), P(1, 480), P(0, 480)])
    s.under(facade, 3, 4)
    s.shape(facade, STONE_D)
    s.engrave(facade, 0, 600, 300, 480, n=10, w=1, op=0.35)
    s.hatch(facade, poly([P(0.55, 0), (600, 0), (600, 600), P(0.55, 600)]), 'h', 0.35)
    # sawtooth roof bays in perspective
    for i in range(BAYS):
        u0, u1 = i / BAYS, (i + 1) / BAYS
        tooth = poly([P(u0, 300), P(u0, 236), P(u1, 300)])
        s.shape(tooth, STONE)
        glass = poly([P(u0, 300), P(u0, 236), P(u0 + 0.03, 241), P(u0 + 0.03, 300)])
        s.shape(glass, SLATE)
        s.hatch(tooth, tooth, 'h', 0.22 + 0.04 * i)
        s.hair(poly([P(u0, 236), P(u1, 300)], close=False), 1.1, INK, 0.7)
    # pilasters + windows, two storeys
    lit = (2, 0)
    for i in range(BAYS):
        for j in range(2):
            u0, u1 = i / BAYS + 0.022, i / BAYS + 0.055
            u2, u3 = i / BAYS + 0.07, i / BAYS + 0.103
            for (a, b) in ((u0, u1), (u2, u3)):
                y0, y1 = (322, 384) if j == 0 else (402, 456)
                win = quad(a, b, y0, y1)
                is_lit = (i, j) == lit and a == u0
                s.shape(win, LIME if is_lit else SLATE_D)
                if not is_lit:
                    s.hair(poly([P(a, (y0 + y1) / 2), P(b, (y0 + y1) / 2)], close=False), 0.9, STONE, 0.6)
        s.hair(poly([P(i / BAYS, 300), P(i / BAYS, 480)], close=False), 1.1, INK, 0.5)
    s.hair(poly([P(0, 300), P(1, 300)], close=False), 2, INK, 0.9)
    s.hair(poly([P(0, 300), P(0, 480)], close=False), 1.6, INK)
    # ground plane + tiny truck for scale
    ground = poly([Q(1, 480), P(0, 480), P(1, 480), P(1.18, 480), P(1.18, 540), P(0, 540), Q(1, 540)])
    s.add(f'<path d="{ground}" fill="url(#{s.p}-sh)" opacity="0.4"/>')
    tx, ty = 104, 488
    s.shape(f'M{tx},{ty} H{tx + 34} V{ty + 16} H{tx} Z', STONE, True)
    s.shape(f'M{tx + 34},{ty + 5} H{tx + 44} L{tx + 48},{ty + 10} V{ty + 16} H{tx + 34} Z', SLATE, True)
    for wx in (tx + 7, tx + 40):
        s.add(f'<circle cx="{wx}" cy="{ty + 17}" r="3" fill="{INK}"/>')
    return s


# ---------------------------------------------------------------- 5 coin stack
def coins():
    s = Svg('cb-co', 'Stack of coins')
    rx, ry, t = 100, 28, 19
    s.contact(330, 470, 210, 16)

    def coin(cx, cy, top=False):
        side = f'M{cx - rx},{cy} A{rx},{ry} 0 0 0 {cx + rx},{cy} V{cy + t} A{rx},{ry} 0 0 1 {cx - rx},{cy + t} Z'
        s.under(side, 2.5, 2.5)
        s.shape(side, BRASS)
        cid = s.clip(side)
        reeds = ' '.join(f'M{x},{cy - 4} V{cy + t + ry + 2}' for x in range(cx - rx + 3, cx + rx, 4))
        s.add(f'<path d="{reeds}" stroke="{INK}" stroke-width="0.9" opacity="0.32" clip-path="url(#{cid})"/>')
        s.engrave(side, cy - 6, cy + t + ry + 4, cx + 20, cx + rx, n=8, axis='x', w=1.4, op=0.55)
        s.hair(f'M{cx - rx},{cy} A{rx},{ry} 0 0 0 {cx + rx},{cy}', 1, BRASS_L, 0.9)
        if top:
            face = ellipse(cx, cy, rx, ry)
            s.shape(face, BRASS_L)
            s.hair(ellipse(cx, cy, rx - 9, ry - 3), 1.2, BRASS_D, 0.9)
            s.hair(ellipse(cx, cy, rx - 14, ry - 5), 0.8, BRASS_D, 0.6)
            s.hatch(face, f'M{cx + 30},0 H600 V600 H{cx + 30} Z', 'h', 0.25)
            s.hair(f'M{cx - rx + 18},{cy - 9} Q{cx - 50},{cy - ry + 3} {cx - 4},{cy - ry + 5}', 3, PAPER, 0.8)

    jit = [0, -4, 3, -2, 5, 0, -3, 2]
    for i in range(4):
        coin(232 + jit[i], 300 - i * t, top=(i == 3))
    for i in range(7):
        coin(368 + jit[i], 420 - i * t, top=(i == 6))
    # one coin standing on edge, face to camera: engraved laurel and rings
    cx, cy, R = 176, 392, 84
    s.add(f'<path d="{circle(cx + 12, cy + 4, R)}" fill="{BRASS_D}"/>')
    s.add(f'<path d="M{cx + 12},{cy - R + 4} V{cy + R + 4}" stroke="none"/>')
    edge_clip = s.clip(circle(cx + 12, cy + 4, R))
    s.add(f'<path d="' + ' '.join(f'M{cx + 12 - R + k},{cy - R} V{cy + R + 10}' for k in range(0, 2 * R + 12, 4)) + f'" stroke="{INK}" stroke-width="0.9" opacity="0.35" clip-path="url(#{edge_clip})"/>')
    s.under(circle(cx, cy, R), 2.5, 3)
    s.shape(circle(cx, cy, R), BRASS_L)
    s.engrave(circle(cx, cy, R), cy - R, cy + R, cx + 10, cx + R, n=10, axis='x', w=1.2, op=0.5, bow=8)
    s.hair(circle(cx, cy, R - 8), 1.4, BRASS_D)
    s.hair(circle(cx, cy, R - 12), 0.8, BRASS_D, 0.7)
    leaves = []
    for side in (-1, 1):
        for k in range(7):
            a = math.radians(200 - k * 17) if side < 0 else math.radians(-20 + k * 17)
            lx, ly = cx + 54 * math.cos(a) * (1 if side > 0 else 1), cy + 54 * math.sin(a) * -1
            ang = math.degrees(a) + (90 if side > 0 else -90)
            leaves.append(f'<ellipse cx="{lx:.1f}" cy="{ly:.1f}" rx="7" ry="3" transform="rotate({-ang:.1f},{lx:.1f},{ly:.1f})"/>')
    s.add(f'<g fill="{BRASS}" stroke="{BRASS_D}" stroke-width="1">' + ''.join(leaves) + '</g>')
    s.add(f'<path d="M{cx},{cy - 22} L{cx + 6},{cy - 6} L{cx + 22},{cy} L{cx + 6},{cy + 6} L{cx},{cy + 22} L{cx - 6},{cy + 6} L{cx - 22},{cy} L{cx - 6},{cy - 6} Z" fill="{BRASS}" stroke="{BRASS_D}" stroke-width="1.2"/>')
    s.add(f'<path d="M{cx},{cy - 22} L{cx + 6},{cy - 6} L{cx + 22},{cy} L{cx},{cy} Z M{cx},{cy} L{cx},{cy + 22} L{cx - 6},{cy + 6} L{cx - 22},{cy} Z" fill="{BRASS_D}" opacity="0.6"/>')
    s.hair(f'M{cx - R + 14},{cy - 20} A{R - 12},{R - 12} 0 0 1 {cx - 20},{cy - R + 14}', 3.5, PAPER, 0.85)
    return s


ILLUS = {'01-hot-dog': hot_dog, '02-wristwatch': watch, '03-handbag': handbag, '04-factory': factory, '05-coin-stack': coins}

if __name__ == '__main__':
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for name, fn in ILLUS.items():
        (out / f'{name}.svg').write_text(fn().render(), encoding='utf-8')
        print('wrote', name)
