"""V1 ön/arka plan maskesi: renk doygunluğu eşiği + en büyük bağlı bileşen.
Kullanım: uv run --with pillow --with numpy --with scipy python -I mask.py <girdi.jpg> <çıktı_dizini>
Deterministik; model indirmez."""
import sys, pathlib
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
im = Image.open(src).convert("RGB")
hsv = np.asarray(im.convert("HSV")).astype(np.float32) / 255.0
h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
blue = (h > 0.50) & (h < 0.75)            # bardak hariç
cand = (s > 0.22) & (v > 0.25) & ~blue
cand = ndi.binary_opening(cand, iterations=3)
lab, n = ndi.label(cand)
sizes = ndi.sum(cand, lab, range(1, n + 1))
fg = lab == (int(np.argmax(sizes)) + 1)
fg = ndi.binary_fill_holes(fg)
fg = ndi.binary_closing(fg, iterations=6)
fg = ndi.binary_fill_holes(fg)
m = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.5))
m.save(out / "v1-mask.png")
rgba = im.copy(); rgba.putalpha(m)
rgba.save(out / "v1-fg.png", optimize=True)
ys, xs = np.nonzero(fg)
print(f"fg bbox x{xs.min()}-{xs.max()} y{ys.min()}-{ys.max()} of {im.size}; coverage {fg.mean():.3f}")
