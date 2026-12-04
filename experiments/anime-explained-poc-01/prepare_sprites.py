"""Anime Explained PoC 01 — taslak sprite temizliği + kanon düzeltmeleri (deterministik, yerel).

Girdi : D:/creator-studio/inbox/anime-explained-poc-01/draft-sprites/*.png (dokunulmaz)
Çıktı : .../work/sprites/<ad>.png (temiz, kendi tuvali) + sprites.json (metadata, sha256)
        .../work/qc/before-after.png

Kanon dayanağı (work/reports/canon-audit.md): Ep58 kareleri.
- Bankai: zincir kabzanın ucundan (pommel) sarkar, korumadan değil  → zincir taşınır, kısaltılır.
- Bankai tsuba: 卍 (manji). Taslaktaki iki kollu kanca → dört kollu manji. (Ep58 kareleri tsubayı çözmüyor; kaynak: kanon brifi + bölüm sayfası; işaret: TEXT-SOURCED)
- Yüz: Ep58'de yanakta yara bandı yok; alından/yüzden kan izi var → bant cilde boyanır, ince kan çizgisi.
- Byakuya: Ep58'in 5 karesinde atkı (Ginpaku Kazahana no Uginu) yok → atkı kaldırılır, boyun/yaka yeniden boyanır.
Stil: agresif downsample/quantize yok; yalnız yerel piksel onarımı.
"""
import colorsys, hashlib, json, sys
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path('D:/creator-studio/inbox/anime-explained-poc-01')
DRAFT, WORK = ROOT / 'draft-sprites', ROOT / 'work'
OUT, QC = WORK / 'sprites', WORK / 'qc'

def hls(p):
    r, g, b = p[:3]
    return colorsys.rgb_to_hls(r / 255, g / 255, b / 255)

def neighbors4(x, y, W, H):
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        u, v = x + dx, y + dy
        if 0 <= u < W and 0 <= v < H:
            yield u, v

# ---------- genel temizlik ----------
def defringe(im, exclude=lambda x, y: False, passes=2):
    """Kenardaki gök mavisi saçak piksellerini kaldırır (yalnız siluet kenarı)."""
    px = im.load(); W, H = im.size; removed = 0
    for _ in range(passes):
        kill = []
        for y in range(H):
            for x in range(W):
                p = px[x, y]
                if p[3] == 0 or exclude(x, y):
                    continue
                edge = any(px[u, v][3] == 0 for u, v in neighbors4(x, y, W, H)) or x in (0, W - 1) or y in (0, H - 1)
                if not edge:
                    continue
                h, l, s = hls(p)
                if 0.5 < h < 0.7 and s > 0.35 and l > 0.4 and p[2] > 150:
                    kill.append((x, y))
        for x, y in kill:
            px[x, y] = (0, 0, 0, 0)
        removed += len(kill)
    return removed

def drop_specks(im, min_px=20):
    px = im.load(); W, H = im.size; seen = set(); removed = 0
    for y in range(H):
        for x in range(W):
            if px[x, y][3] and (x, y) not in seen:
                q = deque([(x, y)]); seen.add((x, y)); comp = []
                while q:
                    a, b = q.popleft(); comp.append((a, b))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            u, v = a + dx, b + dy
                            if 0 <= u < W and 0 <= v < H and px[u, v][3] and (u, v) not in seen:
                                seen.add((u, v)); q.append((u, v))
                if len(comp) < min_px:
                    for a, b in comp:
                        px[a, b] = (0, 0, 0, 0)
                    removed += len(comp)
    return removed

def fill_pinholes(im, max_px=3):
    """Siluet içindeki ≤max_px saydam delikleri komşu ortalamasıyla doldurur (büyük boşluklar meşrudur)."""
    px = im.load(); W, H = im.size; seen = set(); filled = 0
    for y in range(H):
        for x in range(W):
            if px[x, y][3] == 0 and (x, y) not in seen:
                q = deque([(x, y)]); seen.add((x, y)); comp = []; border = False
                while q:
                    a, b = q.popleft(); comp.append((a, b))
                    if a in (0, W - 1) or b in (0, H - 1):
                        border = True
                    for u, v in neighbors4(a, b, W, H):
                        if px[u, v][3] == 0 and (u, v) not in seen:
                            seen.add((u, v)); q.append((u, v))
                if not border and len(comp) <= max_px:
                    for a, b in comp:
                        ns = [px[u, v] for u, v in neighbors4(a, b, W, H) if px[u, v][3]]
                        px[a, b] = tuple(sum(c[i] for c in ns) // len(ns) for i in range(3)) + (255,)
                    filled += len(comp)
    return filled

def sole_baseline(im):
    """Taban çizgisi: ≥8 piksel neredeyse siyah içeren en alt satır (sandaletin dış çizgisi)."""
    px = im.load(); W, H = im.size
    for y in range(H - 1, 0, -1):
        dark = sum(1 for x in range(W) if px[x, y][3] and sum(px[x, y][:3]) < 110)
        if dark >= 8:
            return y
    return H - 1

def strip_ground(im, base):
    """Taban çizgisinin altındaki zemin/gölge artığını ve ayak bölgesindeki ten-dışı toprak lekesini siler."""
    px = im.load(); W, H = im.size; removed = 0
    for y in range(base + 1, H):
        for x in range(W):
            if px[x, y][3]:
                px[x, y] = (0, 0, 0, 0); removed += 1
    return removed

# ---------- kanon düzeltmeleri ----------
def paint_mask(im, mask_pts, color, paintable):
    px = im.load(); n = 0
    for x, y in mask_pts:
        if 0 <= x < im.width and 0 <= y < im.height and paintable(x, y):
            px[x, y] = color; n += 1
    return n

def thick_polyline(points, width):
    m = Image.new('L', (600, 600), 0); d = ImageDraw.Draw(m)
    d.line(points, fill=255, width=width, joint='curve')
    for p in points:
        r = width / 2
        d.rectangle([p[0] - r + 0.5, p[1] - r + 0.5, p[0] + r - 0.5, p[1] + r - 0.5], fill=255)
    return {(x, y) for y in range(600) for x in range(600) if m.getpixel((x, y))}

def dilate(pts):
    return {(x + dx, y + dy) for x, y in pts for dx in (-1, 0, 1) for dy in (-1, 0, 1)}

def is_skin(p):
    r, g, b, a = p
    return a and r > 150 and r - b > 45 and g > 90

def fix_bankai(im, notes):
    px = im.load()
    # 1) zinciri ayıkla (x 188–201, y 209–284) ve sil
    chain = {}
    for y in range(209, 285):
        for x in range(186, 203):
            p = px[x, y]
            if p[3] and not is_skin(p):
                chain[(x, y)] = p; px[x, y] = (0, 0, 0, 0)
    # 2) eski korumayı sil: bıçak bandının dışındaki koyu pikseller
    top = lambda x: 201.25 + (x - 210) * 0.2475
    bot = lambda x: 210.0 + (x - 210) * 0.25
    old_guard = 0
    for y in range(176, 236):
        for x in range(198, 236):
            p = px[x, y]
            if not p[3] or is_skin(p):
                continue
            if x < 205 and y < 210:      # el ve manşet
                continue
            if y < top(x) - 0.6 or y > bot(x) + 0.6:
                px[x, y] = (0, 0, 0, 0); old_guard += 1
    # 3) dört kollu manji tsuba, bıçak kökünde, yüzü görünür ve dolu (yalnız el önde kalır)
    cx, cy, L, k = 209, 205, 10, 6
    arms = [[(cx, cy), (cx, cy - L), (cx + k, cy - L)],
            [(cx, cy), (cx + L, cy), (cx + L, cy + k)],
            [(cx, cy), (cx, cy + L), (cx - k, cy + L)],
            [(cx, cy), (cx - L, cy), (cx - L, cy - k)]]
    core = set()
    for a in arms:
        core |= thick_polyline(a, 3)
    ring = dilate(core) - core
    hand = lambda x, y: is_skin(px[x, y]) or (x < 205 and y < 210 and px[x, y][3] and not (x, y) in core and hls(px[x, y])[1] > 0.45)
    n1 = paint_mask(im, ring, (10, 9, 16, 255), lambda x, y: not hand(x, y))
    n2 = paint_mask(im, core, (52, 50, 66, 255), lambda x, y: not hand(x, y))
    hi = {(x, y) for x, y in core if (x, y - 1) not in core or (x - 1, y) not in core}
    paint_mask(im, hi, (118, 122, 146, 255), lambda x, y: px[x, y][:3] == (52, 50, 66))
    # 4) kısaltılmış zinciri (2 halka + uç, kaynak y 236–284) kabza ucuna as
    dx, dy = 165 - 195, 197 - 236
    pasted = 0
    moved = {(x + dx, y + dy): p for (x, y), p in chain.items() if y >= 236}
    for (x, y), p in moved.items():
        px[x, y] = p; pasted += 1
    # koyu paltoda okunması için zincirin dışına 1 px açık kenar (yalnız palto üstünde)
    rim = {(x + ex, y) for (x, y) in moved for ex in (-1, 1)} - set(moved)
    for x, y in rim:
        if px[x, y][3] and hls(px[x, y])[1] < 0.3:
            px[x, y] = (78, 84, 108, 255)
    notes.append(f'bankai: zincir {len(chain)} px ayıklandı, {pasted} px kabza ucuna (165,197) asıldı (2 halka + uç); '
                 f'eski 2 kollu koruma {old_guard} px silindi; manji tsuba çizildi (merkez {cx},{cy}, kol {L}, kanca {k}; {n1 + n2} px)')

def fix_cheek(im, box, streak, notes, name):
    px = im.load(); x0, y0, x1, y1 = box
    skin = [px[x, y] for y in range(y0 - 4, y1 + 4) for x in range(x0 - 4, x1 + 4) if is_skin(px[x, y]) and hls(px[x, y])[1] < 0.9]
    skin.sort(key=lambda p: sum(p[:3])); base = skin[len(skin) // 2]; shade = skin[len(skin) // 5]
    n = 0
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            p = px[x, y]
            if not p[3] or is_skin(p):
                continue
            h, l, s = hls(p)
            bandage = (l > 0.55 and s < 0.35) or (p[2] >= p[0] - 5 and l > 0.35)
            if bandage:
                px[x, y] = shade if y > (y0 + y1) / 2 + 2 else base; n += 1
    for x, y in streak:
        if px[x, y][3]:
            px[x, y] = (150, 24, 30, 255)
    notes.append(f'{name}: yanak bandı {n} px cilde boyandı; {len(streak)} px kan çizgisi')

def fix_byakuya(im, notes):
    px = im.load(); W, H = im.size
    light = lambda p: p[3] and hls(p)[1] > 0.55 and hls(p)[2] < 0.35
    # 1) atkı kuyrukları: kolun arkasındaki bölge tamamen temizlenir
    tails = 0
    for y in range(92, 216):
        for x in range(W):
            if (x >= 131 and y < 200) or (x >= 152 and y >= 200):
                if px[x, y][3]:
                    px[x, y] = (0, 0, 0, 0); tails += 1
    # 1b) kolun arka kenarı boyunca kalan atkı şeridi (açık pikseller; kol koyudur)
    for y in range(92, 186):
        for x in range(108, 131):
            if light(px[x, y]) or (px[x, y][3] and hls(px[x, y])[1] > 0.42 and px[x, y][2] >= px[x, y][0]):
                px[x, y] = (0, 0, 0, 0); tails += 1
    # 2) boyun sargısı: çene altından omuza kadar saç dışındaki her şey silinir, yaka yeniden boyanır
    wrap = 0
    hair = lambda p: p[3] and hls(p)[1] < 0.27
    for y in range(54, 101):
        for x in range(40, 131):
            p = px[x, y]
            if not p[3]:
                continue
            if y < 63:
                kill = light(p)                      # çene bölgesinde yalnız açık (atkı) pikseller
            else:
                kill = not (hair(p) and x >= 86)     # omuzdaki saç tutulur
            if kill:
                px[x, y] = (0, 0, 0, 0); wrap += 1
    # renkler: cilt yüzden, siyah ve beyaz giysiden örneklenir (taslağın paleti korunur)
    def sample(box, pred):
        xs = sorted((px[x, y] for y in range(box[1], box[3]) for x in range(box[0], box[2]) if px[x, y][3] and pred(px[x, y])), key=lambda p: sum(p[:3]))
        return xs[len(xs) // 2], xs[len(xs) // 5], xs[(len(xs) * 4) // 5]
    SKIN, SKIN_SH, _ = sample((48, 30, 85, 56), is_skin)
    BLACK, _, BLACK_HI = sample((90, 110, 125, 170), lambda p: hls(p)[1] < 0.3)
    _, WHITE_SH, WHITE = sample((62, 110, 82, 170), lambda p: hls(p)[1] > 0.7)
    OUTL = (14, 12, 20, 255)
    def poly(points, color, only_empty=True):
        m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(points, fill=255)
        n = 0
        for y in range(H):
            for x in range(W):
                if m.getpixel((x, y)) and (not only_empty or px[x, y][3] == 0):
                    px[x, y] = color; n += 1
        return n
    # boyun (çenenin altından yakaya)
    poly([(70, 58), (86, 58), (87, 77), (77, 84), (70, 78)], SKIN)
    poly([(70, 58), (86, 58), (86, 63), (70, 63)], SKIN_SH, only_empty=False)    # çene altı gölgesi
    poly([(70, 63), (73, 63), (73, 79), (70, 78)], SKIN_SH, only_empty=False)    # boynun ön kenarı
    poly([(66, 76), (92, 76), (92, 86), (66, 86)], BLACK)                        # yaka altındaki boşluk
    # kosode (siyah) omuz ve göğüs
    poly([(50, 82), (66, 78), (74, 84), (88, 76), (104, 80), (118, 88), (128, 98), (128, 101), (46, 101), (46, 90)], BLACK)
    # beyaz juban yakası (V) ve haori yakaları
    poly([(66, 78), (70, 77), (79, 92), (76, 94)], WHITE, only_empty=False)
    poly([(86, 76), (90, 76), (80, 93), (78, 92)], WHITE, only_empty=False)
    poly([(62, 82), (67, 79), (78, 101), (72, 101)], WHITE_SH, only_empty=False)   # haori sol yaka (gölge)
    poly([(90, 77), (96, 79), (86, 101), (80, 101)], WHITE, only_empty=False)      # haori sağ yaka
    poly([(46, 90), (50, 86), (52, 101), (47, 101)], WHITE, only_empty=False)      # haori ön kenar çizgisi
    # dış çizgi: yeni boyanan bölgenin saydamla komşu pikselleri
    painted = [(x, y) for y in range(54, 102) for x in range(42, 131) if px[x, y][3]]
    for x, y in painted:
        if y < 101 and any(px[u, v][3] == 0 for u, v in neighbors4(x, y, W, H)) and px[x, y] in (BLACK, SKIN, SKIN_SH, WHITE, WHITE_SH):
            px[x, y] = OUTL
    # 3) sağ ayağın solundaki zemin/gök artığı: sandal dış çizgisine kadar sil
    resid = 0
    for y in range(386, 411):
        for x in range(94, 116):
            if px[x, y][3] and sum(px[x, y][:3]) < 200:
                break
            if px[x, y][3]:
                px[x, y] = (0, 0, 0, 0); resid += 1
    notes.append(f'byakuya: sağ ayak artığı {resid} px')
    # 4) kalçadaki altın nesne (Ep58'de kılıç zaten toprağa gömülü): hakama siyahıyla boyanır
    gold = 0
    for y in range(195, 240):
        for x in range(15, 45):
            r, g, b, a = px[x, y]
            if a and r > 140 and g > 100 and b < 110 and r - b > 60:
                px[x, y] = BLACK; gold += 1
    notes.append(f'byakuya: kalçadaki altın nesne {gold} px kaldırıldı')
    notes.append(f'byakuya: atkı kuyrukları {tails} px, boyun sargısı {wrap} px silindi; boyun, kosode yakası, beyaz juban ve haori yakaları yeniden boyandı (Ep58 ByakuyaDecidesActivate/RefusesBelieve)')

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    OUT.mkdir(parents=True, exist_ok=True); QC.mkdir(parents=True, exist_ok=True)
    meta = {'project': 'anime-explained-poc-01', 'generator': 'experiments/anime-explained-poc-01/prepare_sprites.py', 'sprites': {}}
    cleaned = {}
    for name in ['ichigo-shikai', 'ichigo-bankai', 'byakuya']:
        src = DRAFT / f'{name}.png'
        im = Image.open(src).convert('RGBA'); notes = []
        chain_box = (lambda x, y: 186 <= x <= 203 and 205 <= y <= 290) if name == 'ichigo-bankai' else (lambda x, y: False)
        notes.append(f'saçak: {defringe(im, exclude=chain_box)} px')
        if name == 'ichigo-bankai':
            fix_bankai(im, notes)
            fix_cheek(im, (131, 50, 143, 63), [(138, 47), (138, 48), (138, 49), (137, 50), (137, 51), (137, 52), (137, 53), (136, 54)], notes, name)
        if name == 'ichigo-shikai':
            fix_cheek(im, (124, 52, 137, 66), [(132, 49), (132, 50), (131, 51), (131, 52), (131, 53), (130, 54), (130, 55)], notes, name)
        if name == 'byakuya':
            fix_byakuya(im, notes)
        base = sole_baseline(im)
        notes.append(f'zemin artığı: {strip_ground(im, base)} px (taban y={base})')
        notes.append(f'kırıntı: {drop_specks(im)} px')
        notes.append(f'iğne deliği: {fill_pinholes(im)} px')
        out = OUT / f'{name}.png'; im.save(out); cleaned[name] = im
        bbox = im.getchannel('A').getbbox()
        meta['sprites'][name] = {
            'path': str(out).replace('\\', '/'), 'size': im.size, 'bbox': bbox, 'baseline_y': base,
            'source': str(src).replace('\\', '/'), 'source_sha256': sha(src), 'sha256': sha(out),
            'notes': notes, 'approval': 'pending-visual-qa',
        }
        print(name, *notes, sep='\n  ')
    (OUT / 'sprites.json').write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding='utf-8')
    # önce/sonra sayfası: üst satır taslak, alt satır temiz, gri ve yeşil zemin
    tiles = []
    for name in ['ichigo-shikai', 'ichigo-bankai', 'byakuya']:
        before = Image.open(DRAFT / f'{name}.png').convert('RGBA'); after = cleaned[name]
        tiles.append((before, after))
    s = 2; pad = 16
    Wt = sum(max(b.width, a.width) * s + pad for b, a in tiles) + pad
    Ht = max(max(b.height, a.height) for b, a in tiles) * s * 2 + pad * 3
    sheet = Image.new('RGBA', (Wt, Ht), (32, 32, 36, 255)); x = pad
    for i, (b, a) in enumerate(tiles):
        w = max(b.width, a.width) * s
        for row, im in enumerate((b, a)):
            bg = Image.new('RGBA', im.size, (0, 170, 0, 255) if row == 0 else (110, 110, 118, 255)); bg.alpha_composite(im)
            sheet.paste(bg.resize((im.width * s, im.height * s), Image.NEAREST), (x, pad + row * (Ht // 2)))
        x += w + pad
    sheet.save(QC / 'before-after.png')

if __name__ == '__main__':
    main()
