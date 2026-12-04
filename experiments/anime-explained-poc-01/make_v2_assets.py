"""Anime Explained PoC 01 · V2 — yeni poz ve kanon düzeltmeleri (deterministik, yerel, $0).

Girdi : work/sprites/*.png (V1 temiz sprite'ları; DOKUNULMAZ)
Çıktı : work/sprites-v2/  (V1'den ayrı)

Kanon dayanağı: Ep58 kareleri (D:/creator-studio/research-refs/anime-explained-poc-01/frames/).
- Shikai Ichigo (Ep58 PreparesActivate / ExertsReiatsu): üst giysi yırtılıp gitmiş; gövde ve kollar
  çizgili sargı bezi; omuz arkasında yırtık siyah parça kalır; hakama + beyaz kuşak aynen.
- Byakuya: boyun/yaka gölgesi (V1 QA: düz ten bloğu).
- Bırakma pozu (PreparesActivate): kol öne uzanır, Zangetsu ileri doğrultulur, bez kola sarılır.
- Gırtlak pozu (BladeToTheNeck): Tensa Zangetsu Byakuya'nın boynu hizasında, temas/yara yok.
Stil: master referansın kalitesi korunur; agresif downsample/quantize yok.
"""
import hashlib, json, math, sys
from pathlib import Path
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from prepare_sprites import is_skin, neighbors4, hls, drop_specks  # noqa: E402
from make_idle import clean_alpha, breathe, warp, SPEC, BREATH, PHASE  # noqa: E402

WORK = Path('D:/creator-studio/inbox/anime-explained-poc-01/work')
SPR, OUT, QC = WORK / 'sprites', WORK / 'sprites-v2', WORK / 'qc-v2'

# ---------- yardımcılar ----------
def poly_mask(size, poly):
    m = Image.new('L', size, 0); ImageDraw.Draw(m).polygon(poly, fill=255); return m.load()

def lum(p):
    return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]

def mix(c, f):
    return tuple(max(0, min(255, round(v * f))) for v in c[:3]) + (255,)

def is_robe(p):
    """Siyah giysi pikselleri (koyu, hafif mavi-mor)."""
    return p[3] and lum(p) < 95 and not is_skin(p) and not (p[0] > 150 and p[1] < 140)

def is_outline(px, x, y, W, H):
    return any(px[u, v][3] == 0 for u, v in neighbors4(x, y, W, H))

# Sargı bezi paleti: ön koldaki mevcut sargıdan örneklendi (açık / orta / şerit / kontur).
BAND_LIGHT, BAND_MID, BAND_STRIPE, BAND_LINE = (236, 233, 242), (206, 201, 217), (150, 144, 166), (52, 46, 62)

def bandage_color(x, y, t, slope, period, shade):
    """t: silindir boyunca 0..1 (arka→ön). Şeritler silindire sarılıyormuş gibi ortada aşağı kavislenir."""
    b = y + slope * x + 2.2 * ((t - 0.5) * 2) ** 2
    band = math.floor(b) // period
    b += 1.2 * h01(band, 11) * (t - 0.3)          # elle sarılmış: her tur biraz farklı eğimde
    ph = math.floor(b) % period
    gap = h01(band, math.floor(x / 6)) < 0.12      # şerit yer yer kesilir (bindirme)
    base = (BAND_MID if gap else BAND_STRIPE) if ph == 0 else BAND_MID if ph == 1 else BAND_LIGHT
    return mix(base, shade)

def cyl(t, lo=0.66, hi=1.04):
    """Silindir gölgesi: arka kenar koyu, ön-orta en açık, ön kenarda hafif düşüş."""
    return lo + (hi - lo) * math.sin(math.pi * min(1.0, max(0.0, 0.12 + 0.8 * t)))

def h01(x, y):
    return ((x * 73856093) ^ (y * 19349663)) % 1000 / 1000

# ---------- 1) Shikai: üst giysi → sargı ----------
TORN_REMNANT = [(52, 72), (92, 72), (92, 96), (86, 104), (84, 118), (78, 124), (70, 116), (60, 112), (52, 100)]
TORSO = [(96, 62), (162, 62), (162, 177), (96, 177), (101, 125), (98, 106)]
ARM = [(78, 100), (97, 103), (100, 125), (97, 173), (70, 173), (71, 124)]
WAIST_Y = 177

def shikai_bandage(im, notes):
    W, H = im.size; px = im.load(); src = im.copy().load()
    rem, tor, arm = poly_mask(im.size, TORN_REMNANT), poly_mask(im.size, TORSO), poly_mask(im.size, ARM)
    region = {}
    for y in range(60, WAIST_Y + 1):
        for x in range(60, 165):
            p = src[x, y]
            if not p[3] or (rem[x, y] and not (is_skin(p) and y > 98)):
                continue
            if arm[x, y] or (rem[x, y] and is_skin(p)):
                region[(x, y)] = 'arm'
            elif tor[x, y] and is_robe(p):
                # bel üstünde düzensiz yırtık siyah saçak (üst giysinin hakamaya sıkışmış artığı)
                if y >= WAIST_Y - 2 - round(6 * h01(x // 2, 7)):
                    continue
                region[(x, y)] = 'torso'
    span = {}
    for (x, y), k in region.items():
        lo, hi = span.get((k, y), (x, x)); span[(k, y)] = (min(lo, x), max(hi, x))
    changed = 0
    for (x, y), k in region.items():
        if is_outline(src, x, y, W, H):
            px[x, y] = BAND_LINE + (255,); changed += 1; continue
        lo, hi = span[(k, y)]
        t = (x - lo) / max(1, hi - lo)
        fold = 0.84 + 0.16 * max(0.0, min(1.0, (lum(src[x, y]) - 26) / 36))
        if k == 'torso':
            px[x, y] = bandage_color(x, y, t, -0.22, 5, cyl(t) * fold)
        else:
            px[x, y] = bandage_color(x, y, t, 0.16, 4, cyl(t, 0.70, 1.0) * fold)
        changed += 1
    # kol önde: kolun gövdeye bakan kenarına 1 px kontur + gövdede 1 px gölge
    for (x, y), k in list(region.items()):
        if k == 'arm' and any(region.get((u, v)) == 'torso' for u, v in neighbors4(x, y, W, H)):
            px[x, y] = BAND_LINE + (255,)
            if region.get((x + 1, y)) == 'torso':
                px[x + 1, y] = mix(px[x + 1, y], 0.72)
    # kolun altında (koltuk altı / bel) gövdeye düşen gölge
    for (x, y), k in region.items():
        if k == 'torso' and y > 160 and x < 112:
            px[x, y] = mix(px[x, y], 0.85)
    # Ep58: sargıda kan lekesi (göğüs) — küçük, abartısız
    BLOOD, BLOOD_D = (150, 38, 44, 255), (104, 26, 34, 255)
    for i, (x, y) in enumerate([(131, 98), (132, 99), (132, 100), (133, 101), (133, 102), (133, 103), (134, 105), (134, 106), (135, 108)]):
        if region.get((x, y)) == 'torso':
            px[x, y] = BLOOD_D if i % 3 == 2 else BLOOD
    notes.append(f'shikai: üst giysi → çizgili sargı ({changed} px); omuz arkasında yırtık siyah parça ve bel saçağı korundu')
    return im

# ---------- rig yardımcıları ----------
def cdist(a, b):
    if a[3] == 0 or b[3] == 0:
        return 0 if a[3] == b[3] else 999
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])

def scale2x(im, tol=36):
    """EPX/Scale2x (renk benzerliği eşikli): döndürmeden önce çapraz kenarları yumuşatır, piksel sanatını bulandırmaz."""
    W, H = im.size; s = im.load(); out = Image.new('RGBA', (W * 2, H * 2)); o = out.load()
    eq = lambda a, b: cdist(a, b) <= tol
    for y in range(H):
        for x in range(W):
            P = s[x, y]
            A = s[x, y - 1] if y else P; D = s[x, y + 1] if y < H - 1 else P
            C = s[x - 1, y] if x else P; B = s[x + 1, y] if x < W - 1 else P
            e0 = A if eq(C, A) and not eq(C, D) and not eq(A, B) else P
            e1 = B if eq(A, B) and not eq(A, C) and not eq(B, D) else P
            e2 = C if eq(D, C) and not eq(D, B) and not eq(C, A) else P
            e3 = D if eq(B, D) and not eq(B, A) and not eq(D, C) else P
            o[2 * x, 2 * y] = e0; o[2 * x + 1, 2 * y] = e1; o[2 * x, 2 * y + 1] = e2; o[2 * x + 1, 2 * y + 1] = e3
    return out

def rot_part(part, angle, pivot, dest=None):
    """Parçayı pivot etrafında angle derece (saat yönü tersine, ekranda yukarı kaldırma) döndürür; pivot dest'e taşınır.
    4× Scale2x → en yakın komşu döndürme → merkez örnekleme (RotSprite benzeri)."""
    bb = part.getbbox()
    if not bb:
        return part.copy()
    pad = 2; x0, y0 = bb[0] - pad, bb[1] - pad
    crop = part.crop((x0, y0, bb[2] + pad, bb[3] + pad))
    big = scale2x(scale2x(crop))
    k = 4
    px_, py_ = (pivot[0] - x0) * k + k / 2, (pivot[1] - y0) * k + k / 2
    R = max(big.size) * 2
    canvas = Image.new('RGBA', (R, R), (0, 0, 0, 0))
    ox, oy = round(R / 2 - px_), round(R / 2 - py_)
    canvas.paste(big, (ox, oy))
    rr = canvas.rotate(angle, resample=Image.NEAREST, center=(R / 2, R / 2))
    small = rr.resize((R // k, R // k), Image.NEAREST)   # küçük tuvalde pivot = (R/2k, R/2k)
    d = dest or pivot
    sx, sy = round(d[0] - R / (2 * k)), round(d[1] - R / (2 * k))
    m = R // k   # taşmaya karşı kenar payı
    tmp = Image.new('RGBA', (part.width + 2 * m, part.height + 2 * m), (0, 0, 0, 0))
    tmp.alpha_composite(small, (sx + m, sy + m))
    return hard_alpha(tmp.crop((m, m, m + part.width, m + part.height)))

def hard_alpha(im):
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if p[3] and p[3] < 128:
                px[x, y] = (0, 0, 0, 0)
            elif p[3]:
                px[x, y] = p[:3] + (255,)
    return im

def rot_pt(p, angle, pivot, dest=None):
    a = math.radians(angle); dx, dy = p[0] - pivot[0], p[1] - pivot[1]
    d = dest or pivot
    return (d[0] + dx * math.cos(a) + dy * math.sin(a), d[1] - dx * math.sin(a) + dy * math.cos(a))

def take(im, poly, pred=lambda p: True):
    """poly içindeki (pred'i sağlayan) pikselleri ayrı katmana alır ve kaynaktan siler."""
    m = poly_mask(im.size, poly); src = im.load()
    part = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = part.load()
    for y in range(im.height):
        for x in range(im.width):
            if m[x, y] and src[x, y][3] and pred(src[x, y]):
                d[x, y] = src[x, y]; src[x, y] = (0, 0, 0, 0)
    return part

def widen(im, left=0, right=0, top=0):
    out = Image.new('RGBA', (im.width + left + right, im.height + top), (0, 0, 0, 0)); out.paste(im, (left, top)); return out

# ---------- 2) Bırakma pozu (Ep58 PreparesActivate) ----------
S, E, WR, G = (86, 108), (84, 172), (88, 205), (90, 222)   # omuz, dirsek, bilek, kavrama (shikai tuvali)
CLOTH_ANCHOR = (76, 214)                                  # bez kabza ucundan çıkar
FORE_POLY = [(69, 170), (98, 170), (98, 204), (70, 206)]
FIST_POLY = [(70, 204), (98, 202), (106, 210), (106, 238), (94, 242), (74, 240)]
SWORD_POLY = [(96, 212), (142, 218), (394, 324), (390, 333), (300, 353), (266, 350), (126, 295), (132, 256), (96, 244)]
CLOTH_POLY = [(0, 198), (82, 198), (80, 234), (62, 236), (54, 260), (42, 300), (32, 330), (28, 374), (0, 374)]
# kare başına (üst kol, ön kol, yumruk+kılıç) dönüş derecesi + gövde eğilmesi (px). El hafif geriden gelir.
RELEASE = [(0, 0, 0, 0), (20, 13, 7, 3), (52, 39, 20, 14), (83, 79, 34, 36)]
REL_LEFT, REL_RIGHT = 40, 160
CLOTH_W, CLOTH_FILL, CLOTH_SHADE = 18, (238, 236, 244), (186, 182, 200)

HAKAMA = [(88, 188), (166, 188), (182, 220), (188, 250), (190, 300), (194, 386), (44, 386), (48, 350), (58, 300), (70, 250), (82, 214)]

def fill_hakama(im, holes):
    """Hakama silueti içindeki delikleri aynı sütundaki en yakın hakama pikseliyle doldurur (pliler dikey)."""
    m = poly_mask(im.size, HAKAMA); px = im.load(); W, H = im.size; n = 0
    todo = [(x, y) for (x, y) in holes if 0 <= x < W and m[x, y] and not px[x, y][3]]
    src = im.copy().load()
    ok = lambda x, y: src[x, y][3] and (x, y) not in holes and is_robe(src[x, y])
    for x, y in todo:
        c = None
        dn = next((d for d in range(1, 160) if y + d < H and ok(x, y + d)), None)
        up = next((d for d in range(1, 160) if y - d >= 188 and ok(x, y - d)), None)
        if dn and up:   # üst ve alt pli renkleri arasında doğrusal geçiş (gerilmiş şerit olmasın)
            a, b = src[x, y - up], src[x, y + dn]; t = up / (up + dn)
            c = tuple(round(a[j] * (1 - t) + b[j] * t) for j in range(3)) + (255,)
        elif dn or up:
            c = src[x, y + dn] if dn else src[x, y - up]
        if c is None:
            for d in range(1, 40):
                if x - d >= 0 and ok(x - d, y):
                    c = src[x - d, y]; break
        if c is not None:
            px[x, y] = c; n += 1
    # dolgu ile özgün kenar arasında kalan dar yatay boşlukları kapat (≤6 px)
    for y in range(188, 387):
        xs = [x for x in range(W) if px[x, y][3]]
        for x in range(30, 215):
            if not px[x, y][3] and m[x, y] if False else (not px[x, y][3] and 150 < x < 215):
                l = next((d for d in range(1, 7) if px[x - d, y][3]), None); r = next((d for d in range(1, 7) if x + d < W and px[x + d, y][3]), None)
                if l and r and is_robe(px[x - l, y]) and is_robe(px[x + r, y]):
                    px[x, y] = px[x - l, y]; todo.append((x, y))
    # silüet kenarı: hakama dolgusunun saydama bakan pikselleri kontur
    for x, y in todo:
        if px[x, y][3] and any(not px[u, v][3] for u, v in neighbors4(x, y, W, H)):
            px[x, y] = mix(px[x, y], 0.55)
    return n

def fill_holes_vertical(im, holes, ymin):
    """Hakama arkasındaki delikleri dikey pli devamıyla doldurur: üstte ve altta opak varsa alttakinden kopyalar."""
    px = im.load(); W, H = im.size; n = 0
    for x, y in sorted(holes, key=lambda t: -t[1]):
        if y < ymin or px[x, y][3]:
            continue
        below = next((yy for yy in range(y + 1, min(H, y + 70)) if px[x, yy][3] and (x, yy) not in holes), None)
        above = next((yy for yy in range(y - 1, max(0, y - 70), -1) if px[x, yy][3]), None)
        if below is not None and above is not None and is_robe(px[x, below]) and (is_robe(px[x, above]) or above < 192):
            px[x, y] = px[x, below]; n += 1
    return n

def build_base(sh):
    """Kolu, kılıcı ve bezi ayırır; arkalarında kalan gövde/kuşak/hakamayı onarır."""
    base = sh.copy()
    cloth = take(base, CLOTH_POLY, lambda p: True)
    fist = take(base, FIST_POLY, lambda p: True)
    fore = take(base, FORE_POLY, lambda p: True)
    upper = take(base, ARM, lambda p: True)
    sword = take(base, SWORD_POLY, lambda p: True)
    holes = set()
    for part in (cloth, fist, fore, upper, sword):
        pp = part.load()
        holes |= {(x, y) for y in range(part.height) for x in range(part.width) if pp[x, y][3]}
    px = base.load(); W, H = base.size
    # a) kolun arkasındaki gövde: x ≥ 91 sargı (sol kenar kontur), solu saydam kalır
    for y in range(96, 177):
        row = [x for x in range(86, 102) if (x, y) in holes and not px[x, y][3]]
        for x in row:
            t = (x - 87) / 40
            px[x, y] = BAND_LINE + (255,) if x == 87 else bandage_color(x, y, t, -0.22, 5, cyl(t) * 0.9)
    # b) kuşak (y 177–190): x 101 sütunu sola uzatılır, sol uç x=86 konturlu
    for (x, y) in holes:
        if 177 <= y <= 190 and 86 <= x <= 100 and px[101, y][3]:
            c = px[101, y]
            px[x, y] = BAND_LINE + (255,) if x == 86 or y in (177, 190) and lum(c) > 120 and False else mix(c, 0.92 if x < 92 else 1.0)
        if 177 <= y <= 190 and x == 86:
            px[x, y] = BAND_LINE + (255,)
    # c) hakama: dikey pli devamı
    n = fill_hakama(base, holes)
    # kolun eskiden örttüğü gövde arka kenarındaki boşluklar
    for y in range(96, 177):
        if any(px[x, y][3] for x in range(102, 120)):
            for x in range(88, 102):
                if not px[x, y][3]:
                    t = (x - 87) / 40
                    px[x, y] = bandage_color(x, y, t, -0.22, 5, cyl(t) * 0.9)
            px[87, y] = BAND_LINE + (255,)
    drop_specks(base, 30)
    return base, dict(cloth=cloth, fist=fist, fore=fore, upper=upper, sword=sword), n

def lean(im, amount, waist=177, top=0):
    if not amount:
        return im
    src = im.load(); out = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = out.load(); W, H = im.size
    for y in range(H):
        dx = round(amount * max(0, waist - y) / (waist - top)) if y < waist else 0
        for x in range(W):
            sx = x - dx
            if 0 <= sx < W:
                d[x, y] = src[sx, y]
    return out

def disc(im, c, r, color_fn):
    px = im.load()
    for y in range(int(c[1] - r), int(c[1] + r) + 1):
        for x in range(int(c[0] - r), int(c[0] + r) + 1):
            if 0 <= x < im.width and 0 <= y < im.height and (x - c[0]) ** 2 + (y - c[1]) ** 2 <= r * r:
                px[x, y] = color_fn(x, y)

def catmull(pts, step=0.25):
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        seg = max(1, int(math.dist(p1, p2) / step))
        for k in range(seg):
            t = k / seg; t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)))
    out.append(pts[-1])
    return out

def ribbon(size, pts, w=CLOTH_W, seed=1):
    """Kabzadan uçuşan beyaz bez: kıvrımda genişlik değişir (bükülme), gölge kenarı, kontur, yırtık uç."""
    lay = Image.new('RGBA', size, (0, 0, 0, 0)); px = lay.load()
    path = catmull(pts); L = len(path)
    owner = {}
    for i, (x, y) in enumerate(path):
        s = i / max(1, L - 1)
        ww = w * (0.85 + 0.2 * math.sin(s * 9 + seed)) * (1 - 0.45 * max(0, s - 0.8) / 0.2)
        r = max(1.5, ww / 2)
        # yön (gölge tarafı için normal)
        j = min(L - 1, i + 2); k = max(0, i - 2)
        tx, ty = path[j][0] - path[k][0], path[j][1] - path[k][1]; tl = math.hypot(tx, ty) or 1
        nx, ny = -ty / tl, tx / tl
        for yy in range(int(y - r) - 1, int(y + r) + 2):
            for xx in range(int(x - r) - 1, int(x + r) + 2):
                if 0 <= xx < size[0] and 0 <= yy < size[1]:
                    dd = (xx - x) * nx + (yy - y) * ny; dl = math.hypot(xx - x, yy - y)
                    if dl <= r:
                        owner[(xx, yy)] = dd / r
    for (x, y), v in owner.items():
        px[x, y] = (CLOTH_SHADE if v > 0.35 else CLOTH_FILL) + (255,)
    for (x, y) in owner:
        if any((u, v) not in owner for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))):
            px[x, y] = BAND_LINE + (255,)
    return lay

# bez yolu: çapa noktasına göre göreli kontrol noktaları (kare başına; hareketin gerisinde kalır)
CLOTH_PATHS = [None,
    [(0, 0), (-12, 24), (-28, 60), (-38, 104), (-40, 148), (-34, 176)],
    [(0, 0), (-30, 10), (-70, 18), (-108, 36), (-136, 66), (-152, 100)],
    [(0, 0), (-20, -50), (-64, -100), (-102, -110), (-150, -82), (-188, -60)],
]
CLOTH_FRONT = [None, True, True, False]   # f1–f2 bez yakın tarafta (önde), f3'te omuz arkasından yükselir

def release_frames(sh, notes):
    base, parts, nfill = build_base(sh)
    frames = []
    for fi, (a_up, a_fore, a_fist, lean_px) in enumerate(RELEASE):
        if fi == 0:
            frames.append(widen(sh, REL_LEFT, REL_RIGHT)); continue
        cv = widen(base, REL_LEFT, REL_RIGHT); size = cv.size
        P = lambda pt: (pt[0] + REL_LEFT, pt[1])
        wide = {k: widen(v, REL_LEFT, REL_RIGHT) for k, v in parts.items()}
        # zincir: omuz → dirsek → bilek → kavrama
        e2 = rot_pt(P(E), a_up, P(S))
        w2 = rot_pt(P(WR), a_fore, P(E), e2)
        up = rot_part(wide['upper'], a_up, P(S))
        fo = rot_part(wide['fore'], a_fore, P(E), e2)
        unit = Image.new('RGBA', size, (0, 0, 0, 0)); unit.alpha_composite(wide['sword']); unit.alpha_composite(wide['fist'])
        fs = rot_part(unit, a_fist, P(WR), w2)
        anchor = rot_pt(P(CLOTH_ANCHOR), a_fist, P(WR), w2)
        pts = [(anchor[0] + dx, anchor[1] + dy) for dx, dy in CLOTH_PATHS[fi]]
        rb = ribbon(size, pts, seed=fi)
        out = Image.new('RGBA', size, (0, 0, 0, 0))
        out.alpha_composite(rb)            # bez gövdenin arkasında ...
        out.alpha_composite(cv)
        near = rb.copy(); npx = near.load()
        for y in range(size[1]):
            for x in range(size[0]):
                if npx[x, y][3] and math.dist((x, y), anchor) > 22:
                    npx[x, y] = (0, 0, 0, 0)
        out.alpha_composite(rb if CLOTH_FRONT[fi] else near)   # ... çapaya yakın kısmı (f1–f2'de tamamı) önde
        band = lambda x, y: bandage_color(x, y, 0.5, 0.16, 4, 0.92)
        disc(out, P(S), 10, band)          # omuz başı
        out.alpha_composite(up)
        disc(out, e2, 9, band)             # dirsek
        out.alpha_composite(fo)
        # kol gövdenin önünde: kol siluetinin gövdeye değen kenarına 1 px kontur
        arm = Image.new('RGBA', size, (0, 0, 0, 0)); arm.alpha_composite(up); arm.alpha_composite(fo)
        am, op = arm.load(), out.load()
        for y in range(1, size[1] - 1):
            for x in range(1, size[0] - 1):
                if am[x, y][3] and any(not am[u, v][3] and op[u, v][3] for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))):
                    op[x, y] = BAND_LINE + (255,)
        # omuz bölgesinde kalan ten/kan lekesi → sargı
        for y in range(92, 140):
            for x in range(66 + REL_LEFT, 112 + REL_LEFT):
                if is_skin(op[x, y]) or (op[x, y][3] and op[x, y][0] > 120 and op[x, y][1] < 90):
                    op[x, y] = band(x, y)
        out.alpha_composite(fs)
        # omuzdaki yırtık parça kolun üstünde kalır
        rem = take(widen(sh, REL_LEFT, REL_RIGHT), [(x + REL_LEFT, y) for x, y in TORN_REMNANT], lambda p: is_robe(p))
        out.alpha_composite(rem)
        frames.append(hard_alpha(lean(out, lean_px)))
    notes.append(f'bırakma pozu: 4 kare (öne uzanan kol, başın üzerinden geçen kabza bezi, taban sabit); arka dolgu {nfill} px hakama')
    return frames

# ---------- 3) Gırtlak pozu (Ep58 BladeToTheNeck; geniş plan, yan görünüş) ----------
BK_S, BK_CUFF = (140, 106), (184, 187)              # omuz pivotu, kol ağzı (bilek)
BK_ARM = [(126, 94), (152, 94), (172, 138), (196, 176), (194, 194), (178, 197), (150, 172), (126, 142)]
BK_FIST = [(172, 182), (206, 180), (216, 194), (216, 226), (200, 216), (176, 214), (168, 200)]
BK_CHAIN = [(157, 194), (175, 194), (175, 250), (157, 250)]
BK_BLADE = [(206, 188), (232, 190), (394, 244), (394, 264), (232, 228), (206, 230)]
BK_RIGHT = 80
THROAT = dict(arm=66, unit=26)   # kılıç ucu yakanın üstünde, çenenin hemen altında

def coat_fill(base, holes, notes):
    """Kolun arkasında kalan palto: aynı satırdaki sol paltodan renk; ön açıklık kenarı (beyaz astar) yukarı uzatılır."""
    px = base.load(); W, H = base.size
    edge = lambda y: 150 + (y - 98) * (163 - 150) / (172 - 98)     # ön açıklık çizgisi x(y)
    n = 0
    for y in range(94, 200):
        ex = edge(min(y, 172)) if y <= 172 else 163 - (y - 172) * 0.35
        # kaynak renk: x 118–126 sütunlarının ±4 satır ortalaması (satır gürültüsü yatay şerit yapmasın)
        acc = [px[x, yy] for yy in range(y - 4, y + 5) for x in range(118, 127) if 0 <= yy < H and px[x, yy][3] and (x, yy) not in holes]
        c = tuple(sum(p[j] for p in acc) // len(acc) for j in range(3)) + (255,) if acc else None
        for x in range(120, 200):
            if (x, y) in holes and not px[x, y][3] and c:
                if x <= ex:
                    px[x, y] = mix(c, 0.96 + 0.08 * ((x - 120) / 45)); n += 1
                elif y > 172 and x <= 178:   # kolun altında hakama önü: aynı sütunda alttan
                    b = next((px[x, yy] for yy in range(y + 1, min(H, y + 60)) if px[x, yy][3] and (x, yy) not in holes), None)
                    if b:
                        px[x, y] = b; n += 1
    for y in range(98, 173):
        x = round(edge(y))
        if px[x, y][3]:
            px[x, y] = (226, 224, 232, 255)          # beyaz astar kenarı (özgün çizginin devamı)
            if x + 1 < W and px[x + 1, y][3]:
                px[x + 1, y] = BAND_LINE + (255,)
    # dış kontur: dolgunun saydama bakan pikselleri
    for y in range(94, 200):
        for x in range(120, 200):
            if px[x, y][3] and (x, y) in holes and any(not px[u, v][3] for u, v in neighbors4(x, y, W, H)):
                px[x, y] = (20, 18, 28, 255)
    notes.append(f'gırtlak pozu: kolun arkasındaki palto {n} px dolduruldu, ön açıklık astarı uzatıldı')

CH_OUT, CH_BODY, CH_HI = (10, 9, 16, 255), (52, 50, 66, 255), (118, 122, 146, 255)

def draw_chain(im, top, n=4, sway=-0.12):
    """Kabza ucundan sarkan zincir: yüzü görünen halka (elips) ile yandan görünen halka (çubuk) dönüşümlü + uç parçası."""
    px = im.load(); x0, y0 = top
    def put(x, y, c):
        if 0 <= x < im.width and 0 <= y < im.height:
            px[x, y] = c
    y = y0
    for i in range(n):
        cx = x0 + sway * (y - y0)
        if i % 2 == 0:   # yüzü görünen halka 7×10
            for yy in range(10):
                for xx in range(7):
                    ex, ey = (xx - 3) / 3.5, (yy - 4.5) / 5
                    r = ex * ex + ey * ey
                    X, Y = round(cx - 3 + xx), y + yy
                    if r <= 1.0 and r > 0.2:
                        put(X, Y, CH_OUT if r > 0.72 or r < 0.3 else (CH_HI if xx < 3 and yy < 5 else CH_BODY))
            y += 8
        else:            # yandan görünen halka 3×10
            for yy in range(10):
                for xx in range(3):
                    X, Y = round(cx - 1 + xx), y + yy
                    put(X, Y, CH_OUT if xx in (0, 2) or yy in (0, 9) else CH_HI if yy < 4 else CH_BODY)
            y += 8
    cx = round(x0 + sway * (y - y0))
    for yy, w in enumerate([1, 2, 3, 2, 1]):   # uç parçası
        for xx in range(-w, w + 1):
            put(cx + xx, y + yy, CH_OUT if abs(xx) == w or yy in (0, 4) else CH_BODY)
    return im

def throat_pose(bk, notes):
    base = bk.copy()
    unit = take(base, BK_FIST, lambda p: True)
    unit.alpha_composite(take(base, BK_BLADE, lambda p: True))
    # eski zincir: palto üstünde, aynı satırın solundaki palto rengiyle kapatılır (zincir yeniden çizilir)
    # V1 temizliği zinciri buraya taşımıştı; aynı koordinatlarda taslak sprite zincirsiz paltoyu/hakamayı içerir
    draft = Image.open(WORK.parent / 'draft-sprites' / 'ichigo-bankai.png').convert('RGBA').load()
    cm = poly_mask(base.size, BK_CHAIN); bp = base.load()
    for y in range(194, 251):
        for x in range(157, 176):
            if cm[x, y]:
                d = draft[x, y]
                bp[x, y] = d[:3] + (255,) if d[3] >= 128 else (0, 0, 0, 0)
    arm = take(base, BK_ARM, lambda p: True)
    # kolun altından kalan manşet/kontur kırıntıları: hakama alttan yukarı uzatılır, yoksa saydam
    for y in range(168, 197):
        for x in range(161, 182):
            b = bp[x, 202]
            bp[x, y] = b if b[3] and is_robe(b) else (0, 0, 0, 0)
    holes = set()
    for part in (unit, arm):
        pp = part.load()
        holes |= {(x, y) for y in range(part.height) for x in range(part.width) if pp[x, y][3]}
    coat_fill(base, holes, notes)
    size = (bk.width + BK_RIGHT, bk.height)
    cv, arm_w, unit_w = widen(base, 0, BK_RIGHT), widen(arm, 0, BK_RIGHT), widen(unit, 0, BK_RIGHT)
    a = rot_part(arm_w, THROAT['arm'], BK_S)
    cuff = rot_pt(BK_CUFF, THROAT['arm'], BK_S)
    u = rot_part(unit_w, THROAT['unit'], BK_CUFF, cuff)
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    out.alpha_composite(cv); out.alpha_composite(u); out.alpha_composite(a)   # kol ağzı elin üstünü örter
    # omuz başı kolun üstünde: döndürülen kolun kök ucu omuzun altına girer
    shoulder = take(cv.copy(), [(118, 88), (152, 88), (156, 112), (150, 132), (124, 136)], lambda p: True)
    out.alpha_composite(shoulder)
    pommel = rot_pt((165, 197), THROAT['unit'], BK_CUFF, cuff)
    draw_chain(out, (round(pommel[0]), round(pommel[1])), n=4, sway=-0.12)
    out.alpha_composite(a)   # zincirin kökü kol ağzının arkasında kalabilir
    drop_specks(out, 12)
    tip = rot_pt((392, 254), THROAT['unit'], BK_CUFF, cuff)
    notes.append(f'gırtlak pozu: kol +{THROAT["arm"]}°, yumruk+kılıç +{THROAT["unit"]}°; kılıç ucu ≈ ({tip[0]:.0f}, {tip[1]:.0f})')
    return hard_alpha(out), tip

# ---------- 4) Byakuya boyun/yaka (V1 QA: düz ten bloğu) ----------
SK_L, SK_M, SK_S, SK_LINE = (251, 200, 174, 255), (226, 169, 142, 255), (201, 143, 121, 255), (118, 62, 60, 255)
HAIR, HAIR_HI = (26, 24, 40, 255), (58, 56, 84, 255)

def byakuya_neck(by, notes):
    px = by.load(); n = 0
    skin = lambda p: p[3] and p[0] > 150 and p[0] - p[2] > 40
    for y in range(63, 80):
        fx = round(67 + (y - 63) * 0.25)                          # gırtlak çizgisi çenenin altından yakaya eğik iner
        row = [x for x in range(fx, 92) if skin(px[x, y]) or (x <= 70 and not px[x, y][3]) or (x == 70)]
        if not row:
            continue
        bx = max(x for x in range(70, 92) if skin(px[x, y]))      # ense kenarı (özgün)
        diag = 84 - (y - 63) * (84 - 73) / (79 - 63)               # boyun kası gölgesi (kulak arkası → yaka önü)
        for x in range(fx, bx + 1):
            if x == fx:
                c = SK_LINE
            elif y <= 64 or y >= 78:
                c = SK_S if (y == 63 and x <= fx + 6) else SK_M        # çene altı (önde koyu) ve yaka gölgesi
            elif x >= diag:
                c = SK_S if x >= bx - 1 else SK_M                      # boynun arka yarısı gölgede
            else:
                c = SK_L
            if abs(x - diag) < 0.6 and 64 < y < 78:
                c = SK_M
            px[x, y] = c; n += 1

    notes.append(f'byakuya: boyun yeniden boyandı ({n} px): eğik gırtlak çizgisi, çene altı/yaka gölgesi, boyun kası gölgesi, ense gölgesi')
    return by

# ---------- 5) Bankai yanak (V1 QA: bant yerinde düz yama + beyaz noktalar) ----------
CHEEK_BOX, BLOOD = (131, 51, 144, 62), (0x96, 0x18, 0x1e)

def bankai_cheek(bk, notes):
    """Yama kutusu, çevresindeki tenden Laplace yayılımıyla yeniden boyanır; kan çizgisi korunur."""
    px = bk.load(); x0, y0, x1, y1 = CHEEK_BOX
    inner = [(x, y) for y in range(y0, y1) for x in range(x0, x1) if px[x, y][:3] != BLOOD]
    inner_set = set(inner)
    val = {(x, y): [float(c) for c in px[x, y][:3]] for y in range(y0 - 1, y1 + 1) for x in range(x0 - 1, x1 + 1)}
    for _ in range(120):
        for (x, y) in inner:
            nb = [val[(u, v)] for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if (u, v) in val and px[u, v][:3] != BLOOD and ((u, v) in inner_set or lum(px[u, v]) > 150)]
            if nb:
                val[(x, y)] = [sum(c[j] for c in nb) / len(nb) for j in range(3)]
    for (x, y) in inner:
        px[x, y] = tuple(round(v) for v in val[(x, y)]) + (255,)
    notes.append(f'bankai: yanak yaması ({len(inner)} px) çevre tenden yumuşak geçişle yeniden boyandı; kan çizgisi korundu')
    return bk

# ---------- 6) Yakın plan (Ep58 BladeToTheNeck): 180×320 düşük çözünürlük → Remotion'da 6× en yakın komşu ----------
CU_W, CU_H, CU_SCALE = 180, 320, 6
PANEL_A = [(0, 22), (180, 8), (180, 150), (0, 168)]      # Byakuya (üst-sağ)
PANEL_B = [(0, 184), (180, 166), (180, 286), (0, 302)]   # Ichigo (alt-sol)
BY_CROP, BY_AT = (30, 0, 150, 140), (64, 18)
IC_CROP, IC_AT = (95, 8, 185, 140), (6, 172)
BLADE_FROM, BLADE_TIP = (-6, 101), (103, 84)
SKY = [(26, 50, 128), (36, 72, 160), (52, 100, 190), (84, 134, 212)]
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

def surprised(by, notes):
    """Gözler açılır: üst kirpik 1 px yukarı, beyaz göz akı, küçük göz bebeği (Ichigo'ya, sola bakar)."""
    px = by.load()
    LASH, WHITE, WHITE2, PUP = (20, 14, 22, 255), (246, 242, 242, 255), (214, 208, 214, 255), (64, 66, 92, 255)
    for x in range(55, 61):
        px[x, 37] = LASH
    for x in range(56, 62):
        px[x, 38] = WHITE
    px[56, 39] = LASH
    for x in range(58, 62):
        px[x, 39] = WHITE
    px[62, 39] = WHITE2; px[61, 38] = WHITE2
    px[57, 38] = PUP; px[57, 39] = PUP
    notes.append('byakuya şaşkın varyant: göz 1 px büyütüldü, göz bebeği küçültüldü (yalnız yakın plan)')
    return by

def panel_layer(poly, seed):
    m = poly_mask((CU_W, CU_H), poly)
    lay = Image.new('RGBA', (CU_W, CU_H), (0, 0, 0, 0)); px = lay.load()
    ys = [p[1] for p in poly]; y0, y1 = min(ys), max(ys)
    for y in range(CU_H):
        for x in range(CU_W):
            if m[x, y]:
                t = (y - y0) / max(1, y1 - y0) * (len(SKY) - 1)
                k = int(t); f = t - k
                c = SKY[min(len(SKY) - 1, k + (1 if f * 16 > BAYER[y % 4][x % 4] else 0))]
                px[x, y] = c + (255,)
    # hız çizgileri: seyrek, 1 px, yatay (deterministik)
    for i in range(26):
        y = y0 + int(h01(i, seed) * (y1 - y0)); L = 8 + int(h01(i, seed + 1) * 34); x = int(h01(i, seed + 2) * CU_W)
        for xx in range(x, min(CU_W, x + L)):
            if m[xx, y]:
                px[xx, y] = (150, 186, 236, 255) if xx < x + L - 3 else (110, 150, 214, 255)
    return lay, m

def paste_masked(dst, src_im, at, mask):
    sp = src_im.load(); dp = dst.load()
    for y in range(src_im.height):
        for x in range(src_im.width):
            X, Y = at[0] + x, at[1] + y
            if 0 <= X < CU_W and 0 <= Y < CU_H and mask[X, Y] and sp[x, y][3]:
                dp[X, Y] = sp[x, y]

def borders(img, masks):
    px = img.load()
    inside = lambda x, y: any(m[x, y] for m in masks)
    edge = set()
    for y in range(CU_H):
        for x in range(CU_W):
            if inside(x, y) and any(not (0 <= u < CU_W and 0 <= v < CU_H) or not inside(u, v) for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))):
                edge.add((x, y))
    for x, y in edge:
        px[x, y] = (236, 236, 246, 255)                               # iç beyaz çizgi
    for x, y in edge:
        for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1), (x + 2, y), (x - 2, y), (x, y + 2), (x, y - 2)):
            if 0 <= u < CU_W and 0 <= v < CU_H and not inside(u, v):
                px[u, v] = (6, 6, 12, 255)                            # 2 px siyah çerçeve

def blade_layer():
    """Tensa Zangetsu: siyah gövde, gırtlağa bakan gümüş ağız, uçta katana eğimi; temas efekti/kan yok."""
    lay = Image.new('RGBA', (CU_W, CU_H), (0, 0, 0, 0)); px = lay.load()
    (x0, y0), (x1, y1) = BLADE_FROM, BLADE_TIP
    L = math.dist(BLADE_FROM, BLADE_TIP); dx, dy = (x1 - x0) / L, (y1 - y0) / L
    nx, ny = dy, -dx            # sol (ağız) tarafı: gırtlağa bakar
    W = 7.0
    for y in range(CU_H):
        for x in range(CU_W):
            vx, vy = x - x0, y - y0
            along = vx * dx + vy * dy; across = vx * nx + vy * ny   # across > 0: ağız tarafı
            if along < 0 or along > L:
                continue
            rem = L - along
            half = W / 2 if rem > 12 else W / 2 * rem / 12          # uç: sırt tarafı ağza doğru eğilir
            lo, hi = -W / 2, -W / 2 + 2 * half
            if lo - 1 <= across <= hi + 1:
                if across < lo or across > hi:
                    px[x, y] = (6, 6, 12, 255)
                elif across > hi - 1.2:
                    px[x, y] = (214, 220, 236, 255)                  # gümüş ağız
                elif across > hi - 2.2:
                    px[x, y] = (120, 124, 148, 255)
                elif across < lo + 1:
                    px[x, y] = (64, 62, 80, 255)                     # sırt ışığı
                else:
                    px[x, y] = (24, 22, 32, 255)
    return lay

def closeup(notes):
    by = Image.open(OUT / 'byakuya.png').convert('RGBA')
    ic = Image.open(OUT / 'ichigo-bankai.png').convert('RGBA')
    by_s = surprised(by.copy(), notes)
    la, ma = panel_layer(PANEL_A, 3); lb, mb = panel_layer(PANEL_B, 9)
    outs = {}
    for name, b in (('normal', by), ('surprised', by_s)):
        img = Image.new('RGBA', (CU_W, CU_H), (10, 12, 26, 255))
        img.alpha_composite(la); img.alpha_composite(lb)
        paste_masked(img, b.crop(BY_CROP), BY_AT, ma)
        paste_masked(img, ic.crop(IC_CROP), IC_AT, mb)
        borders(img, [ma, mb])
        outs[name] = img
    blade = blade_layer()
    (OUT / 'closeup').mkdir(exist_ok=True)
    for k, v in outs.items():
        v.save(OUT / 'closeup' / f'cu-{k}.png')
    blade.save(OUT / 'closeup' / 'cu-blade.png')
    prev = outs['surprised'].copy(); prev.alpha_composite(blade)
    prev.resize((CU_W * CU_SCALE, CU_H * CU_SCALE), Image.NEAREST).save(QC / 'closeup-preview-6x.png')
    notes.append(f'yakın plan: {CU_W}×{CU_H} → {CU_SCALE}× (1080×1920), iki panel + bıçak katmanı; Byakuya normal/şaşkın')

def zoom(im, box, k, path):
    c = im.crop(box); bg = Image.new('RGBA', c.size, (90, 140, 190, 255)); bg.alpha_composite(c)
    bg.resize((c.width * k, c.height * k), Image.NEAREST).save(path)

def sheet(frames, path, k=1):
    W = sum(f.width for f in frames) + 10 * (len(frames) - 1); H = max(f.height for f in frames)
    c = Image.new('RGBA', (W, H), (90, 140, 190, 255)); x = 0
    for f in frames:
        c.alpha_composite(f, (x, 0)); x += f.width + 10
    if k > 1:
        c = c.resize((c.width * k, c.height * k), Image.NEAREST)
    c.save(path)

def rightmost(path):
    im = Image.open(path).convert('RGBA'); px = im.load()
    for x in range(im.width - 1, -1, -1):
        ys = [y for y in range(im.height) if px[x, y][3]]
        if ys:
            return [x, round(sum(ys) / len(ys))]

def write_meta(notes, tip):
    def info(path, baseline, front, **extra):
        im = Image.open(path)
        return dict(path=str(path).replace('\\', '/'), canvas=list(im.size), baseline=baseline, frontFoot=front,
                    bbox=list(im.getchannel('A').getbbox()), sha256=sha(path), **extra)
    meta = {
        'note': 'V2 sprite seti (V1 work/sprites/ dokunulmadı). Koordinatlar sprite tuvali pikseli.',
        'sprites': {
            'ichigo-shikai': info(OUT / 'ichigo-shikai.png', 413, 204, idle=[f'idle/ichigo-shikai_f{i}.png' for i in range(4)]),
            'ichigo-bankai': info(OUT / 'ichigo-bankai.png', 410, 202, idle=[f'idle/ichigo-bankai_f{i}.png' for i in range(4)]),
            'byakuya': info(OUT / 'byakuya.png', 411, 138, idle=[f'idle/byakuya_f{i}.png' for i in range(4)], throat=[68, 66]),
            'ichigo-release': info(OUT / 'release' / 'ichigo-release_f3.png', 413, 204 + REL_LEFT,
                                   frames=[f'release/ichigo-release_f{i}.png' for i in range(4)]),
            'ichigo-bankai-throat': info(OUT / 'ichigo-bankai-throat.png', 410, 202, tip=rightmost(OUT / 'ichigo-bankai-throat.png'),
                                         idle=[f'idle/ichigo-bankai-throat_f{i}.png' for i in range(2)]),
        },
        'closeup': {'size': [CU_W, CU_H], 'scale': CU_SCALE, 'layers': ['closeup/cu-normal.png', 'closeup/cu-surprised.png', 'closeup/cu-blade.png'],
                    'blade_from': list(BLADE_FROM), 'blade_tip': list(BLADE_TIP)},
        'notes': notes,
    }
    (OUT / 'sprites.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding='utf-8')

def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()

def main(step='all'):
    OUT.mkdir(parents=True, exist_ok=True); QC.mkdir(parents=True, exist_ok=True)
    notes = []
    sh = clean_alpha(shikai_bandage(Image.open(SPR / 'ichigo-shikai.png').convert('RGBA'), notes))
    sh.save(OUT / 'ichigo-shikai.png')
    zoom(sh, (50, 55, 170, 235), 5, QC / 'zoom-shikai-torso.png')
    rel = release_frames(sh, notes)
    (OUT / 'release').mkdir(exist_ok=True)
    for i, f in enumerate(rel):
        clean_alpha(f).save(OUT / 'release' / f'ichigo-release_f{i}.png')
    sheet(rel, QC / 'release-contact.png')
    bk = bankai_cheek(Image.open(SPR / 'ichigo-bankai.png').convert('RGBA'), notes)
    clean_alpha(bk).save(OUT / 'ichigo-bankai.png')
    th, tip = throat_pose(bk, notes)
    clean_alpha(th).save(OUT / 'ichigo-bankai-throat.png')
    sheet([widen(bk, 0, BK_RIGHT), th], QC / 'throat-contact.png', 2)
    by0 = Image.open(SPR / 'byakuya.png').convert('RGBA')
    by = byakuya_neck(by0.copy(), notes)
    clean_alpha(by).save(OUT / 'byakuya.png')
    zoom(by0, (40, 0, 140, 110), 5, QC / 'zoom-byakuya-neck-v1.png'); zoom(by, (40, 0, 140, 110), 5, QC / 'zoom-byakuya-neck-v2.png')
    closeup(notes)
    # V2 idle kareleri (V1 yöntemi: 1 px nefes + çokgen kumaş salınımı); V1 idle dosyalarına dokunulmaz
    (OUT / 'idle').mkdir(exist_ok=True)
    idle_frames = {}
    for name in ('ichigo-shikai', 'ichigo-bankai', 'byakuya'):
        src = Image.open(OUT / f'{name}.png').convert('RGBA'); spec = SPEC[name]; fr = []
        for i in range(4):
            f = breathe(src, spec['split'], BREATH[i])
            for w in spec['warps']:
                f = warp(f, w['poly'], w['amp'] * PHASE[i], w['fy'], w['fx'])
            f = clean_alpha(f); f.save(OUT / 'idle' / f'{name}_f{i}.png'); fr.append(f)
        idle_frames[name] = fr
        sheet(fr, QC / f'idle-{name}.png')
    # gırtlak pozu: 2 kare nefes (kol/kılıç sabit kalsın diye bölme çizgisi omzun üstünde)
    th0 = Image.open(OUT / 'ichigo-bankai-throat.png').convert('RGBA')
    for i, up in enumerate((0, 1)):
        clean_alpha(breathe(th0, 92, up)).save(OUT / 'idle' / f'ichigo-bankai-throat_f{i}.png')
    write_meta(notes, tip)
    print('\n'.join(notes))

if __name__ == '__main__':
    main(*sys.argv[1:])
