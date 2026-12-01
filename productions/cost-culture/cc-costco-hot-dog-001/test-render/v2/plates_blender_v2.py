"""V2 kesikleri (şeffaf zemin + gölge yakalayıcı) ve tek arka plan. V1 `plates_blender.py` yardımcılarını yeniden kullanır
(dosya, sondaki render döngüsü çıkarılarak çalıştırılır; V1 dosyası değişmez). Hepsi temsilîdir, Costco fotoğrafı değildir.

    blender --background --factory-startup --python plates_blender_v2.py -- <OUT> [ad ...] [--preview]
"""
import math
import sys
from pathlib import Path

import bpy

_src = (Path(__file__).resolve().parent.parent / "plates_blender.py").read_text(encoding="utf-8")
_src = _src[: _src.rindex("for name in WANT:")]
exec(compile(_src, "plates_blender.py", "exec"), globals())

SAMPLES_V2 = 24 if PREVIEW else 96
WANT_V2 = [a for a in argv[1:] if not a.startswith("--")] or ["combo", "hotdog", "sausage", "coin_a", "coin_b", "coin_c", "cup", "bg_counter"]


def cut(w, h, catcher=True):
    """Şeffaf film + gölge yakalayıcı zemin."""
    sc = bpy.context.scene
    sc.cycles.samples = SAMPLES_V2
    sc.render.resolution_x, sc.render.resolution_y = (w // 2, h // 2) if PREVIEW else (w, h)
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = "RGBA"
    if not catcher:
        return
    v = [(-40, -40, -0.1), (40, -40, -0.1), (40, 40, -0.1), (-40, 40, -0.1)]
    o = mesh("catcher", v, [(0, 1, 2, 3)], mat("catch", "#808080", 0.6), smooth=False)
    o.is_shadow_catcher = True


def key_lights(k=1.0):
    area((-7, -5, 10), (0, 0, 0), 1300 * k, 5, "#FFF1DE")
    area((7, 6, 5), (0, 0.5, 1), 600 * k, 2.5, "#FFB06A")
    area((3, -9, 4), (0, 0, 0), 340 * k, 7, "#D5E0F2")


def combo():
    reset()
    cut(1400, 1400)
    hotdog((-0.9, -0.6, 0.0), 17)
    cup((1.7, 1.2, -0.08))
    key_lights()
    camera((0.3, 0.25, 1.5), 17, 24, lens=60, fstop=None)
    render("combo")


def hotdog_only():
    reset()
    cut(1600, 900)
    hotdog((0, 0, 0), 0, wrap=False)
    key_lights()
    camera((0, 0, 0.6), 22, 22, lens=70, fstop=None)
    render("hotdog")


def sausage_only():
    reset()
    cut(1400, 500)
    e = empty((0, 0, -0.32))
    sausage(e)
    key_lights(0.8)
    camera((0, 0, 0.35), 15, 14, lens=85, fstop=None)
    render("sausage")


def cup_only():
    reset()
    cut(800, 1300)
    cup((0, 0, -0.08))
    key_lights()
    camera((0, 0, 2.3), 20, 12, lens=70, fstop=None)
    render("cup")


def coin_cut(name, tilt):
    def f():
        reset()
        cut(600, 600, catcher=False)
        cu = mat("copper", "#B96B3E", 0.34, 1.0, bump=0.08, bscale=30, color2="#D88E58", cscale=3)
        coin((0, 0, 0.3), 0.95, cu, tilt)
        area((-8, 1, 6), (0, 0, 0), 800, 2.5, "#FFD9A8")
        area((7, 4, 4), (0, 0, 0), 500, 4, "#FFB067")
        area((2, -7, 9), (0, 0, 0), 300, 7, "#D5DEF0")
        camera((0, 0, 0.35), 9, 50, lens=85, fstop=None)
        render(name)
    return f


def bg_counter():
    """S1/S7 arka planı: boş tezgâh, alçak açı, sıcak bokeh (V1 plakalarından farklı kadraj)."""
    reset()
    sc = bpy.context.scene
    sc.cycles.samples = SAMPLES_V2
    counter("#1A1410", "#2C2017", 0.32)
    area((-6, -3, 8), (0, 2, 0), 700, 6, "#FFE6C8")
    area((8, 8, 4), (0, 6, 1), 520, 3, "#FFA866")
    bokeh(70, 14, 40, 0.3, 10, xr=18, e=5.0)
    camera((0, 6, 0.4), 24, 9, lens=50, focus=(0, 7, 0.3), fstop=0.25)
    render("bg_counter")


TABLE = {
    "combo": combo,
    "hotdog": hotdog_only,
    "sausage": sausage_only,
    "cup": cup_only,
    "coin_a": coin_cut("coin_a", (math.radians(18), math.radians(-12), 0.4)),
    "coin_b": coin_cut("coin_b", (math.radians(62), math.radians(8), 1.1)),
    "coin_c": coin_cut("coin_c", (math.radians(84), 0, 2.0)),
    "bg_counter": bg_counter,
}
for n in WANT_V2:
    TABLE[n]()
