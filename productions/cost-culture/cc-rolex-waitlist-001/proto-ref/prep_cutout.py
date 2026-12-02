"""CC-009 proto-ref: yeşil zeminli ürün fotoğrafından RGBA özne kesiği (yerel, ağ yok).

Kullanım (REA venv'inde cv2 + numpy var; -I ile, betik dizini dışından çalıştır):
  & C:\\Users\\bartu\\Desktop\\personal\\rea-video\\.venv\\Scripts\\python.exe -I prep_cutout.py <girdi.jpg> <cikti.png> [--check <kontrol.jpg>]

Yöntem: HSV yeşil anahtar -> kenara bağlı yeşil bölge = arka plan (flood-fill mantığı; çelikteki yeşil yansımalar
delik açmaz) -> en büyük ön plan bileşeni -> morfolojik kapama -> 2 px yumuşak kenar -> yeşil yansıma despill.
Yalnız düz, doygun yeşil zeminli görseller içindir. Başka zemin: alfa maskeli PNG'yi elle hazırla ve assets.json'a ver.
"""
import sys

import cv2
import numpy as np


def main() -> None:
    src, dst = sys.argv[1], sys.argv[2]
    check = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None
    bgr = cv2.imread(src, cv2.IMREAD_COLOR)
    if bgr is None:
        raise SystemExit(f'okunamadı: {src}')
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    h, s, v = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    green = ((h >= 38) & (h <= 95) & (s >= 60) & (v >= 25)).astype(np.uint8)
    green = cv2.morphologyEx(green, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # Kenara dokunan yeşil bileşenler arka plandır.
    n, lab = cv2.connectedComponents(green, connectivity=8)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    fg = (~bg).astype(np.uint8)
    # En büyük ön plan bileşeni (saat) + delik doldurma.
    n2, lab2, stats, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
    keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    fg = (lab2 == keep).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    inv = (1 - fg).astype(np.uint8)
    n3, lab3 = cv2.connectedComponents(inv, connectivity=4)
    edge = set(np.unique(np.concatenate([lab3[0], lab3[-1], lab3[:, 0], lab3[:, -1]]))) - {0}
    holes = (lab3 > 0) & ~np.isin(lab3, list(edge))
    fg[holes] = 1
    # Kenarı 1 px içeri al, 2 px yumuşat.
    fg = cv2.erode(fg, np.ones((3, 3), np.uint8))
    alpha = cv2.GaussianBlur(fg.astype(np.float32), (0, 0), 1.2)
    alpha = np.clip(alpha, 0, 1)
    # Despill: yeşil kanal, kırmızı/mavi ortalamasını aşmasın (yansımalardaki yeşil cast).
    out = bgr.astype(np.float32)
    b, g, r = out[..., 0], out[..., 1], out[..., 2]
    lim = (r + b) / 2 + 6
    out[..., 1] = np.minimum(g, lim)
    rgba = np.dstack([np.clip(out, 0, 255).astype(np.uint8), (alpha * 255).astype(np.uint8)])
    cv2.imwrite(dst, rgba)
    print(f'{dst}: {bgr.shape[1]}x{bgr.shape[0]}, opak oran {alpha.mean():.3f}')
    if check:
        hh, ww = bgr.shape[:2]
        yy, xx = np.mgrid[0:hh, 0:ww]
        board = np.where(((yy // 40 + xx // 40) % 2)[..., None] == 0, 200, 90).astype(np.float32) * np.ones(3)
        a = alpha[..., None]
        comp = out * a + board * (1 - a)
        cv2.imwrite(check, np.clip(comp, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])


if __name__ == '__main__':
    main()
