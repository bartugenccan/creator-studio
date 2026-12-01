"""V1 arka plakası: ürün bölgesini en yakın arka plan pikseliyle doldurur, sonra bulanıklaştırır.
Kullanım: uv run --with pillow --with numpy --with scipy python -I bgplate.py <v1-full.jpg> <v1-mask.png> <çıktı.jpg>"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
im = np.asarray(Image.open(sys.argv[1]).convert("RGB"))
m = np.asarray(Image.open(sys.argv[2])) > 8
m = ndi.binary_dilation(m, iterations=40)
_, (iy, ix) = ndi.distance_transform_edt(m, return_indices=True)
filled = im[iy, ix]
Image.fromarray(filled).filter(ImageFilter.GaussianBlur(28)).save(sys.argv[3], quality=92)
print("ok")
