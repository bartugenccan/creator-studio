"""V3 fiyat kartı: Paper zemin + hafif kâğıt dokusu (deterministik) ve ayrı yumuşak gölge katmanı. Yazı yok; rakamları motor çizer.
Kullanım: uv run --with pillow --with numpy --with scipy python -I card.py <çıktı_dizini>"""
import sys, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
W, H, R = 640, 300, 4
rng = np.random.default_rng(150)
paper = np.array([0xF4, 0xF1, 0xE8], np.float32)
fiber = ndi.gaussian_filter(rng.standard_normal((H, W)), (0.6, 3.0)) * 5.0
grain = rng.standard_normal((H, W)) * 1.6
light = np.linspace(4, -4, W)[None, :] + np.linspace(3, -3, H)[:, None]   # ışık sol üstten (V1 ile aynı)
rgb = np.clip(paper[None, None, :] + (fiber + grain + light)[..., None], 0, 255).astype(np.uint8)
mask = Image.new("L", (W, H), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, W - 1, H - 1], R, fill=255)
card = Image.fromarray(rgb).convert("RGBA"); card.putalpha(mask)
card.save(out / "card.png")
P = 60
sh = Image.new("L", (W + 2 * P, H + 2 * P), 0); ImageDraw.Draw(sh).rounded_rectangle([P, P, P + W, P + H], R, fill=150)
sh = sh.filter(ImageFilter.GaussianBlur(22))
shadow = Image.new("RGBA", sh.size, (20, 20, 20, 0)); shadow.putalpha(sh)
shadow.save(out / "card-shadow.png")
print("card", card.size, "shadow", shadow.size, "pad", P)
