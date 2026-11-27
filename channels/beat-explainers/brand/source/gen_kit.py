"""How Things Groove logo kiti üreticisi (b4 geometrisi + renk + yazı yolları).
Kullanım: python gen_kit.py <brand_dir> <font_ttf>
"""
import math, sys, json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

out = Path(sys.argv[1]); font_path = sys.argv[2]
(out / "logo").mkdir(parents=True, exist_ok=True)
(out / "channel").mkdir(parents=True, exist_ok=True)

NAVY, CREAM = "#0B1030", "#F4F1E8"
# Halka saat yönünde kuzeyden başlar; renk çarkı sırası. Dalga doğu köşesinden aynı sırayla devam eder.
SPEC = ["#FFE45C", "#FF7A2F", "#FF5D73", "#FF4FD8", "#A47BEA", "#7EC8FF", "#3DE3FF", "#2EC4B6"]
C225 = math.cos(math.radians(22.5))

def f(v): return f"{v:.2f}".rstrip("0").rstrip(".")
def poly(pts): return "M" + " L".join(f"{f(x)} {f(y)}" for x, y in pts) + " Z"
def V(cx, cy, R, k): a = math.radians(45 * k); return (cx + R * math.sin(a), cy - R * math.cos(a))
def shrink(p, q, g):
    dx, dy = q[0] - p[0], q[1] - p[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L
    return (p[0] + ux * g / 2, p[1] + uy * g / 2), (q[0] - ux * g / 2, q[1] - uy * g / 2)

def facet_list(cx, cy, Rm, t, g):
    Ro, Ri = Rm + t / 2, Rm - t / 2; res = []
    for k in range(8):
        o1, o2 = shrink(V(cx, cy, Ro, k), V(cx, cy, Ro, k + 1), g); i1, i2 = shrink(V(cx, cy, Ri, k), V(cx, cy, Ri, k + 1), g)
        res.append(poly([o1, o2, i2, i1]))
    return res
def hub(cx, cy, r): return poly([V(cx, cy, r / C225, k + 0.5) for k in range(8)])
def wave_list(x0, cy, amp, step, th, g, n=8):
    pts = [(x0 + i * step, cy - amp * math.sin(2 * math.pi * i / 8)) for i in range(n + 1)]; res = []
    for a, b in zip(pts, pts[1:]):
        a2, b2 = shrink(a, b, g); dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); nx, ny = -dy / L * th / 2, dx / L * th / 2
        res.append(poly([(a2[0] + nx, a2[1] + ny), (b2[0] + nx, b2[1] + ny), (b2[0] - nx, b2[1] - ny), (a2[0] - nx, a2[1] - ny)]))
    return res

def P(d, fill): return f'<path fill="{fill}" d="{d}"/>'

def symbol(cx, cy, Rm, t, g, hr, mode, hubfill=None):
    """mode: 'spectrum' ya da tek renk (hex)."""
    fs = facet_list(cx, cy, Rm, t, g)
    if mode == "spectrum":
        body = "".join(P(d, SPEC[k]) for k, d in enumerate(fs)) + P(hub(cx, cy, hr), hubfill)
    else:
        body = P(" ".join(fs) + " " + hub(cx, cy, hr), mode)
    return body

def mark(cx, cy, Rm, t, g, hr, step, mode, hubfill=None):
    th = t * C225
    body = symbol(cx, cy, Rm, t, g, hr, mode, hubfill)
    ws = wave_list(cx + Rm + t / 2 + g + th / 2, cy, Rm, step, th, g)
    if mode == "spectrum":  # dalga i. parçası = doğu köşesinden saat yönünde (k=2'den) halka dilimi rengi
        body += "".join(P(d, SPEC[(2 + i) % 8]) for i, d in enumerate(ws))
    else:
        body += P(" ".join(ws), mode)
    right = cx + Rm + t / 2 + g + th / 2 + 8 * step + th / 2
    return body, right

# ---------- yazı (Press Start 2P → yol) ----------
font = TTFont(font_path); gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font["head"].unitsPerEm
def text_path(s, x, y_base, size, tracking=0.0):
    """Sol-alt taban çizgisinden; döner (d, genişlik)."""
    sc = size / upm; parts = []; cx = x
    for ch in s:
        gname = cmap[ord(ch)]; g = gs[gname]
        pen = SVGPathPen(gs); tp = TransformPen(pen, (sc, 0, 0, -sc, cx, y_base)); g.draw(tp)
        if pen.getCommands(): parts.append(pen.getCommands())
        cx += g.width * sc + tracking * size
    return " ".join(parts), cx - x - tracking * size
CAP = 0.875  # Press Start 2P büyük harf yüksekliği ≈ 7/8 em (8×8 ızgarada 7 piksel)

def svg(body, title, w, h, bg=None):
    rect = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><title>{title}</title>{rect}{body}</svg>\n'

def write(rel, text): (out / rel).write_text(text, encoding="utf-8"); print("wrote", rel)

NAME = "How Things Groove"
# ---------- sembol (profil kesimi) ----------
S_ARGS = (128, 128, 82, 32, 9, 26)
write("logo/symbol-color-dark.svg", svg(symbol(*S_ARGS, "spectrum", CREAM), NAME, 256, 256))
write("logo/symbol-color-light.svg", svg(symbol(*S_ARGS, "spectrum", NAVY), NAME, 256, 256))
write("logo/symbol-navy.svg", svg(symbol(*S_ARGS, NAVY), NAME, 256, 256))
write("logo/symbol-black.svg", svg(symbol(*S_ARGS, "#000"), NAME, 256, 256))
write("logo/symbol-white.svg", svg(symbol(*S_ARGS, "#FFF"), NAME, 256, 256))
# Küçük boyut kesimi (16–48 px): kalın halka, geniş boşluk, büyük göbek
SM_ARGS = (128, 128, 78, 52, 22, 34)
write("logo/symbol-small-color.svg", svg(symbol(*SM_ARGS, "spectrum", CREAM), NAME, 256, 256, NAVY))
write("logo/symbol-small-black.svg", svg(symbol(*SM_ARGS, "#000"), NAME, 256, 256))

# ---------- tam işaret (halka + dalga) ----------
M_ARGS = (50, 128, 34, 16, 5, 10, 18)
for nm, mode, hubc in [("color-dark", "spectrum", CREAM), ("color-light", "spectrum", NAVY), ("navy", NAVY, None), ("black", "#000", None), ("white", "#FFF", None)]:
    b, right = mark(*M_ARGS, mode, hubc)
    write(f"logo/mark-{nm}.svg", svg(b, NAME, 256, 256))

# ---------- yerleşimler ----------
def lockup_h(mode, hubc, ink):
    # sembol solda (yükseklik 160), sağda iki satır yazı
    Rm, t = 52, 20; cx = cy = 80
    body = symbol(cx, cy, Rm, t, 6, 16, mode, hubc)
    size = 44; x0 = 172
    d1, w1 = text_path("HOW THINGS", x0, 70, size, 0.05)
    d2, w2 = text_path("GROOVE", x0, 70 + size * CAP + 26 + 4, size * 1.0, 0.05)
    body += P(d1 + " " + d2, ink)
    W = math.ceil(x0 + max(w1, w2) + 8)
    return svg(body, NAME, W, 160)
def lockup_s(mode, hubc, ink):
    b, right = mark(50, 70, 34, 16, 5, 10, 18, mode, hubc)
    # işaret genişliği: 50-42=8 … right
    left = 50 - 34 - 8 - 2
    size = 22; d, w = text_path("HOW THINGS GROOVE", 0, 0, size, 0.05)
    mw = right - left; W = max(mw, w) + 32
    dx_mark = (W - mw) / 2 - left; dx_txt = (W - w) / 2
    d, w = text_path("HOW THINGS GROOVE", dx_txt, 170, size, 0.05)
    return svg(f'<g transform="translate({f(dx_mark)} 0)">{b}</g>' + P(d, ink), NAME, math.ceil(W), 190)
for nm, mode, hubc, ink in [("color-dark", "spectrum", CREAM, CREAM), ("color-light", "spectrum", NAVY, NAVY), ("black", "#000", None, "#000"), ("white", "#FFF", None, "#FFF")]:
    write(f"logo/lockup-horizontal-{nm}.svg", lockup_h(mode, hubc, ink))
    write(f"logo/lockup-stacked-{nm}.svg", lockup_s(mode, hubc, ink))
d, w = text_path("HOW THINGS GROOVE", 4, 4 + 32 * CAP, 32, 0.05)
write("logo/wordmark-navy.svg", svg(P(d, NAVY), NAME, math.ceil(w + 8), math.ceil(32 * CAP + 8)))
write("logo/wordmark-cream.svg", svg(P(d, CREAM), NAME, math.ceil(w + 8), math.ceil(32 * CAP + 8)))

# ---------- kanal görselleri ----------
# Profil 800×800: daire kırpma; içerik çapı ≈ %62
write("channel/profile.svg", svg(symbol(400, 400, 196, 76, 20, 60, "spectrum", CREAM), NAME, 800, 800, NAVY))
# Banner 2560×1440: güvenli alan 1544×423 ortada (Gaming ChannelArt ile aynı hesap: 1235×338 ×1.25)
BW, BH = 2560, 1440; SW, SH = round(1235 * 1.25), round(338 * 1.25)
body = ""
# süs: güvenli alanın (orta 1544×422) üstünde ve altında, soluk dalga parçaları (masaüstü/TV'de görünür)
for row, (yc, amp, op, ph) in enumerate([(BH / 2 - 400, 70, 0.20, 0), (BH / 2 + 400, 70, 0.20, 4)]):
    n = 40; step = (BW - 120) / n
    ws = wave_list(60, yc, amp, step, 26, 12, n=n)
    body += "".join(f'<path fill="{SPEC[(i + ph) % 8]}" fill-opacity="{op}" d="{d}"/>' for i, d in enumerate(ws))
# merkez (dikey): işaret üstte, yazı ortada, slogan altta — hepsi güvenli alanda
sc = 1.7
b, right = mark(50, 128, 34, 16, 5, 10, 18, "spectrum", CREAM)
left = 50 - 34 - 8 - 2; mw = (right - left) * sc
y_top = BH / 2 - SH / 2 + 30                      # güvenli alan üstü + pay
ring_top = 128 - 34 - 8 - 2                       # halka dış üstü (256 kutusunda)
x_mark = (BW - mw) / 2 - left * sc; y_mark = y_top - (ring_top - 0) * sc - 0
# dalga genliği halkayla aynı: işaret yüksekliği ≈ 2*(Rm+t/2) = 84 → ×sc
body += f'<g transform="translate({f(x_mark)} {f(y_mark)}) scale({sc})">{b}</g>'
mark_bottom = y_top + 84 * sc
size = 60; _, wt = text_path("HOW THINGS GROOVE", 0, 0, size, 0.05)
base = mark_bottom + 56 + size * CAP
dt, _ = text_path("HOW THINGS GROOVE", (BW - wt) / 2, base, size, 0.05)
body += P(dt, CREAM)
tag = "EVERY PART IS AN INSTRUMENT"; ts = 26
_, wg = text_path(tag, 0, 0, ts, 0.08)
tbase = base + 44 + ts * CAP
dg, _ = text_path(tag, (BW - wg) / 2, tbase, ts, 0.08)
body += P(dg, SPEC[0])
total = max(mw, wt)
print("banner content", round(total), "x", round(tbase - y_top + 30), "safe", SW, "x", SH)
write("channel/banner.svg", svg(body, NAME + " banner", BW, BH, NAVY))

tokens = {
    "channel": "beat-explainers", "name": NAME, "handle": "@howthingsgroove",
    "color": {"night": NAVY, "cream": CREAM,
              "spectrum": {"yellow": SPEC[0], "orange": SPEC[1], "coral": SPEC[2], "magenta": SPEC[3],
                           "purple": SPEC[4], "sky": SPEC[5], "cyan": SPEC[6], "teal": SPEC[7]},
              "stems": {"kick": "#3DE3FF", "hats": "#2EC4B6", "clap": "#FF7A2F", "bass": "#A47BEA", "stab": "#FFE45C"}},
    "type": {"display": {"family": "Press Start 2P", "file": "remotion/public/fonts/pressstart2p/PressStart2P-Regular.ttf", "license": "OFL", "case": "upper", "tracking_em": 0.05},
             "text": {"family": "Inter", "file": "remotion/public/fonts/inter/Inter[opsz,wght].ttf", "license": "OFL"}},
    "logo": {"min_size_px": {"symbol": 16, "symbol_regular_cut_from": 48, "mark": 96, "lockup_horizontal_height": 40},
             "clear_space": "halka kalınlığı (t) kadar her yönde"},
}
write("brand-tokens.json", json.dumps(tokens, ensure_ascii=False, indent=2) + "\n")
