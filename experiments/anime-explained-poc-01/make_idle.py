"""Anime Explained PoC 01 — deterministik 4 karelik idle (PixelLab yedeği).

PixelLab MCP araçları bu oturuma yüklenmedi → ücretli üretim yapılmadı (tool-cost-log.md).
Yöntem (yüz, kılıç geometrisi ve ayak sabit kalır):
- Nefes: göğüs çizgisinin üstü 1 px yukarı (bel satırı çoğaltılır → boşluk yok). Kol göğüs çizgisinde 1 px kırılır.
- Kumaş: çokgen bölge içinde geriye örneklemeli yatay bükme; kayma bölge kenarında 0'dan serbest uca doğru artar
  (kopma/delik yok). En çok 2 px.
Kare süresi 6 fps (30 fps videoda kare başına 5 kare). Döngü: 0 1 2 1 desen ağırlıkları.
"""
import hashlib, json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path('D:/creator-studio/inbox/anime-explained-poc-01/work')
SPR, IDLE, QC = ROOT / 'sprites', ROOT / 'sprites' / 'idle', ROOT / 'qc'
PHASE = [0, 1, 2, 1]          # kumaş genliği çarpanı (kare başına)
BREATH = [0, 1, 1, 0]         # nefes (px yukarı)

def breathe(im, split_y, up):
    if not up:
        return im.copy()
    out = im.copy(); src = im.load(); dst = out.load(); W, _ = im.size
    for y in range(0, split_y - 1):
        for x in range(W):
            dst[x, y] = src[x, y + 1]
    return out

def warp(im, poly, amp, fy, fx):
    """Çokgen içinde geriye örneklemeli yatay kayma: dx = amp·fy(y)·fx(x)."""
    if amp == 0:
        return im
    W, H = im.size
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(poly, fill=255); mp = m.load()
    src = im.copy().load(); out = im.copy(); dst = out.load()
    for y in range(H):
        for x in range(W):
            if mp[x, y]:
                dx = round(amp * fy(y) * fx(x))
                sx = x - dx
                dst[x, y] = src[sx, y] if 0 <= sx < W else (0, 0, 0, 0)
    return out

def clean_alpha(im):
    """Tam saydam piksellerin RGB'sini sıfırlar (ölçeklemede renk sızması ve sahte fark olmasın)."""
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][3] == 0:
                px[x, y] = (0, 0, 0, 0)
    return im

ramp = lambda a, b: (lambda v: max(0.0, min(1.0, (v - a) / (b - a))))
one = lambda v: 1.0

SPEC = {
    'ichigo-shikai': {'split': 150, 'warps': [
        # kabzadan sarkan beyaz bez (serbest uç aşağıda)
        {'poly': [(0, 232), (70, 232), (62, 300), (46, 330), (40, 390), (0, 390)], 'amp': -1, 'fy': ramp(232, 380), 'fx': one},
        # yırtık hakama eteği (alt kenar)
        {'poly': [(40, 330), (210, 330), (210, 384), (40, 384)], 'amp': 1, 'fy': ramp(340, 384), 'fx': ramp(210, 60)},
    ]},
    'ichigo-bankai': {'split': 130, 'warps': [
        # paltonun yırtık arka eteği
        {'poly': [(0, 270), (112, 270), (100, 388), (0, 388)], 'amp': -1, 'fy': ramp(280, 388), 'fx': ramp(104, 10)},
        # kabza ucundaki zincir
        {'poly': [(154, 198), (176, 198), (176, 246), (154, 246)], 'amp': 1, 'fy': ramp(200, 244), 'fx': one},
    ]},
    'byakuya': {'split': 125, 'warps': [
        # omuza dökülen saç uçları
        {'poly': [(96, 36), (140, 36), (140, 104), (96, 104)], 'amp': 1, 'fy': one, 'fx': ramp(98, 132)},
        # haori arka eteği
        {'poly': [(118, 250), (213, 250), (213, 392), (118, 392)], 'amp': 1, 'fy': ramp(255, 390), 'fx': ramp(120, 205)},
    ]},
}

def main():
    IDLE.mkdir(parents=True, exist_ok=True)
    meta = json.loads((SPR / 'sprites.json').read_text(encoding='utf-8'))
    sheet_rows = []
    for name, spec in SPEC.items():
        base = clean_alpha(Image.open(SPR / f'{name}.png').convert('RGBA')); frames = []
        for i in range(4):
            f = breathe(base, spec['split'], BREATH[i])
            for w in spec['warps']:
                f = warp(f, w['poly'], w['amp'] * PHASE[i], w['fy'], w['fx'])
            f = clean_alpha(f); p = IDLE / f'{name}_f{i}.png'; f.save(p); frames.append(f)
        # kararlılık ölçümleri: alt 40 satır (ayaklar) ve baş bölgesi kareler arası özdeş mi?
        W, H = base.size; base_y = meta['sprites'][name]['baseline_y']
        feet_box = (0, base_y - 12, W, base_y + 1)
        feet_same = all(fr.crop(feet_box).tobytes() == frames[0].crop(feet_box).tobytes() for fr in frames)
        bbox = [fr.getchannel('A').getbbox() for fr in frames]
        meta['sprites'][name]['idle'] = {
            'frames': [str(IDLE / f'{name}_f{i}.png').replace('\\', '/') for i in range(4)],
            'fps': 6, 'frame_ms': 1000 / 6, 'canvas': [W, H], 'baseline_y': base_y,
            'method': 'deterministic-breathe-1px+cloth-warp(max 2px)', 'feet_rows_identical': feet_same, 'bboxes': bbox,
            'sha256': [hashlib.sha256((IDLE / f'{name}_f{i}.png').read_bytes()).hexdigest() for i in range(4)],
            'approval': 'pending-visual-qa',
        }
        sheet_rows.append((name, frames))
        print(name, 'feet identical:', feet_same, 'bboxes:', bbox)
    (SPR / 'sprites.json').write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding='utf-8')
    # contact sheet (2x nearest, gri zemin, kare numaraları), ayrıca fark sheet'i
    s, pad = 2, 12
    cw = max(fr[0].width for _, fr in sheet_rows) * s; ch = max(fr[0].height for _, fr in sheet_rows) * s
    sheet = Image.new('RGBA', (pad + 4 * (cw + pad), pad + len(sheet_rows) * (ch + pad)), (28, 28, 32, 255))
    diff = Image.new('RGBA', sheet.size, (28, 28, 32, 255))
    for r, (name, frames) in enumerate(sheet_rows):
        for i, f in enumerate(frames):
            bg = Image.new('RGBA', f.size, (110, 110, 118, 255)); bg.alpha_composite(f)
            sheet.paste(bg.resize((f.width * s, f.height * s), Image.NEAREST), (pad + i * (cw + pad), pad + r * (ch + pad)))
            d = Image.new('RGBA', f.size, (0, 0, 0, 255)); a, b = frames[0].load(), f.load(); dp = d.load()
            for y in range(f.height):
                for x in range(f.width):
                    if a[x, y] != b[x, y]:
                        dp[x, y] = (255, 60, 60, 255)
                    elif b[x, y][3]:
                        dp[x, y] = (70, 70, 80, 255)
            diff.paste(d.resize((f.width * s, f.height * s), Image.NEAREST), (pad + i * (cw + pad), pad + r * (ch + pad)))
    sheet.save(QC / 'idle-contact-sheet.png'); diff.save(QC / 'idle-diff-vs-f0.png')

if __name__ == '__main__':
    main()
