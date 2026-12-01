# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools==4.63.0", "uharfbuzz==0.57.0"]
# ///
"""Cost & Culture marka geometrisi — sembolü (Georgia Italic `&`) ve logotype'ı font çizgisinden vektöre çevirir.

Çalıştırma (repo kökünden):
    uv run --script channels/cost-culture/brand/build_brand.py

Girdi : remotion/public/fonts/** (OFL; sha256 brand-tokens.json'da) + C:/Windows/Fonts/georgiai.ttf (sembol ve
        logotype `&`'si; sha256 brand-tokens.json symbol.source_sha256) + channels/cost-culture/brand-tokens.json
        Georgia dosyası okunur, hiçbir yere kopyalanmaz/dağıtılmaz; çıktıda yalnız tek glifin çizgisi vardır.
Çıktı : channels/cost-culture/brand/geometry.json   (Remotion bunu içe aktarır)
        channels/cost-culture/brand/svg/*.svg         (bağımsız vektör dosyaları)

Deterministik: rastgelelik yok, koordinatlar 0.1'e yuvarlanır; aynı fontla aynı bayt çıkar.
Font sha256'sı token'dakiyle uyuşmazsa durur.
"""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[3]
FONTS = ROOT / "remotion" / "public"
BRAND = Path(__file__).resolve().parent
TOKENS = json.loads((BRAND.parent / "brand-tokens.json").read_text(encoding="utf-8"))
P = TOKENS["palette"]

SANS = "fonts/spacegrotesk/SpaceGrotesk[wght].ttf"
# Sembol glifi: Georgia Italic (Windows ile gelen sistem fontu; repoya kopyalanmaz, sha256 token'da).
SYMBOL_FONT = Path(TOKENS["symbol"]["source_file"])


def check_fonts() -> None:
    for rel, want in TOKENS["fonts"]["files"].items():
        got = hashlib.sha256((FONTS / rel).read_bytes()).hexdigest()
        if got != want:
            sys.exit(f"font sha256 uyuşmuyor: {rel}\n  beklenen {want}\n  bulunan  {got}")
    want = TOKENS["symbol"]["source_sha256"]
    got = hashlib.sha256(SYMBOL_FONT.read_bytes()).hexdigest()
    if got != want:
        sys.exit(f"sembol fontu sha256 uyuşmuyor: {SYMBOL_FONT}\n  beklenen {want}\n  bulunan  {got}")


def fmt(v: float) -> str:
    r = round(v, 1)
    return str(int(r)) if r == int(r) else f"{r:.1f}"


class RoundedSVGPen(SVGPathPen):
    """SVGPathPen, sayıları 0.1'e yuvarlayarak yazar (deterministik, kısa)."""

    def __init__(self) -> None:
        super().__init__(None, ntos=fmt)


# --- hb yardımcıları -------------------------------------------------------
class HBFont:
    def __init__(self, rel: str, variations: dict[str, float] | None = None) -> None:
        data = (FONTS / rel).read_bytes()
        self.face = hb.Face(data)
        self.font = hb.Font(self.face)
        if variations:
            self.font.set_variations(variations)
        self.upem = self.face.upem
        self.tt = TTFont(FONTS / rel)

    def shape(self, text: str, tracking: float = 0.0) -> list[tuple[int, float, float]]:
        """(gid, x, y) listesi, font biriminde; tracking em cinsinden harf arası."""
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.font, buf, {"kern": True, "liga": True})
        out, x = [], 0.0
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            out.append((info.codepoint, x + pos.x_offset, pos.y_offset))
            x += pos.x_advance + tracking * self.upem
        self.last_advance = x - tracking * self.upem
        return out

    def glyph_path(self, gid: int, scale: float, dx: float, dy: float) -> str:
        """Glifi SVG koordinatına (y aşağı) çevirir: x' = dx + s·x, y' = dy − s·y."""
        pen = RoundedSVGPen()
        self.font.draw_glyph_with_pen(gid, TransformPen(pen, (scale, 0, 0, -scale, dx, dy)))
        return pen.getCommands()

    def glyph_bounds(self, gid: int) -> tuple[float, float, float, float]:
        pen = BoundsPen(None)
        self.font.draw_glyph_with_pen(gid, pen)
        return pen.bounds  # type: ignore[return-value]


symfont = None  # type: ignore[assignment]
sans = None  # type: ignore[assignment]


def amp_gid() -> int:
    """Logotype `&`'si sembolle aynı glif: Georgia Italic (kullanıcı kararı 2026-11-29).
    Instrument Serif yalnız editoryal tipografide kalır; logotype'ta kullanılmaz."""
    return symfont.font.get_nominal_glyph(ord("&"))


# --- sembol ----------------------------------------------------------------
# Kullanıcının onayladığı referans (2026-11-29): 160×160 kare, Georgia Italic `&`,
# font-size 112, text-anchor middle x=80, baseline y=111; alt çizgi M36 131 H124, kalınlık 4.
# Revizyon: aynı genişlik ve aynı boşluk (çizginin üst kenarı y=129), çizgi daha ince.
REF = {"unit": 160, "font_size": 112, "anchor_x": 80, "baseline": 111,
       "rule_x0": 36, "rule_x1": 124, "rule_top": 129, "rule_h_ref": 4}
U = 1000 / REF["unit"]  # referans birimi → 1000'lik kare


def build_symbol(k: float, rule_h: float, gap: float | None) -> dict:
    """1000×1000 kare içinde Georgia Italic `&` + alt çizgi; ölçüler referans biriminde (160).
    k=1, gap=None: referansın birebir yerleşimi (yalnız çizgi kalınlığı rule_h).
    k>1: küçük boyut varyantı — glif, referans glifinin mürekkep merkezinden k kat büyür;
    çizgi aynı oranda uzar, kalınlaşır; grup referansın görsel merkezine oturur."""
    gid = symfont.font.get_nominal_glyph(ord("&"))
    adv = symfont.font.get_glyph_h_advance(gid)
    bx0, by0, bx1, by1 = symfont.glyph_bounds(gid)
    s1 = REF["font_size"] / symfont.upem
    ox1 = REF["anchor_x"] - adv * s1 / 2  # text-anchor="middle": ilerleme genişliğine göre ortalanır
    ink = (ox1 + bx0 * s1, REF["baseline"] - by1 * s1, ox1 + bx1 * s1, REF["baseline"] - by0 * s1)
    cx, cy = (ink[0] + ink[2]) / 2, (ink[1] + ink[3]) / 2
    ref_gap = REF["rule_top"] - ink[3]
    ref_center = (ink[1] + REF["rule_top"] + rule_h_main) / 2  # ana varyantın görsel merkezi

    s = s1 * k
    ox = cx - (cx - ox1) * k
    base = cy + (REF["baseline"] - cy) * k
    ink_bottom = cy + (ink[3] - cy) * k
    ink_top = cy + (ink[1] - cy) * k
    g = ref_gap if gap is None else gap
    r_top = ink_bottom + g
    r_x0 = cx - (cx - REF["rule_x0"]) * k
    r_x1 = cx + (REF["rule_x1"] - cx) * k
    shift = 0.0 if k == 1 else ref_center - (ink_top + r_top + rule_h) / 2
    path = symfont.glyph_path(gid, s * U, ox * U, (base + shift) * U)
    rule = {"x": round(r_x0 * U, 1), "y": round((r_top + shift) * U, 1),
            "w": round((r_x1 - r_x0) * U, 1), "h": round(rule_h * U, 1)}
    return {"viewBox": [0, 0, 1000, 1000], "glyph": path, "rule": rule,
            "glyph_box": [round((cx - (cx - ink[0]) * k) * U, 1), round((ink_top + shift) * U, 1),
                          round((ink[2] - ink[0]) * k * U, 1), round((ink_bottom - ink_top) * U, 1)],
            "source": {"font": "Georgia Italic", "font_size_ref": round(REF["font_size"] * k, 2),
                       "rule_h_ref": rule_h, "gap_ref": round(g, 2), "unit": REF["unit"]}}


rule_h_main = 3.0  # referans 4 → 3 (kullanıcı: "alt çizgi daha ince olmalı")


# --- logotype --------------------------------------------------------------
def build_wordmark(stacked: bool) -> dict:
    """Space Grotesk 600 + Georgia Italic `&` (sembolle aynı glif, vektör), altı çizili.
    Birim: Space Grotesk büyük harf yüksekliği = 100."""
    cap = sans.tt["OS/2"].sCapHeight
    s_sans = 100 / cap
    track = TOKENS["tracking_em"]["display"]
    gid_amp = amp_gid()
    ax0, ay0, ax1, ay1 = symfont.glyph_bounds(gid_amp)
    amp_h = 112  # & büyük harften %12 yüksek: serif italik optik olarak küçük durur
    s_amp = amp_h / (ay1 - ay0)
    amp_w = (ax1 - ax0) * s_amp
    rule_h = 9.0
    rule_gap = 13.0
    space = sans.font.get_glyph_h_advance(sans.font.get_nominal_glyph(ord(" "))) * s_sans * 0.78
    line_gap = 132  # yığılmışta satır aralığı (baseline→baseline)

    paths: list[dict] = []

    def word(text: str, x: float, baseline: float) -> float:
        for gid, gx, gy in sans.shape(text, track):
            d = sans.glyph_path(gid, s_sans, x + gx * s_sans, baseline - gy * s_sans)
            if d:
                paths.append({"role": "word", "d": d})
        return x + sans.last_advance * s_sans

    def amp(x: float, baseline: float) -> float:
        # glif tabanı (ay0) baseline'a otursun
        dy = baseline + s_amp * ay0
        dx = x - s_amp * ax0
        paths.append({"role": "amp", "d": symfont.glyph_path(gid_amp, s_amp, dx, dy)})
        paths.append({"role": "amp_rule", "rect": [round(x, 1), round(baseline + rule_gap, 1), round(amp_w, 1), rule_h]})
        return x + amp_w

    if not stacked:
        base = amp_h  # en yüksek öğe & → üst kenar 0
        x = word("Cost", 0, base)
        x = amp(x + space, base)
        x = word("Culture", x + space, base)
        w, h = x, base + rule_gap + rule_h
    else:
        base1 = 100
        x1 = word("Cost", 0, base1)
        base2 = base1 + line_gap
        x = amp(0, base2)
        x2 = word("Culture", x + space, base2)
        w, h = max(x1, x2), base2 + rule_gap + rule_h

    # Sol kenarı 0'a hizala (glif yan boşluğu) — yalnız sınırlarını ölçüp kaydır.
    return {"viewBox": [0, 0, round(w, 1), round(h, 1)], "parts": paths, "cap_height": 100}


# --- SVG yazımı ------------------------------------------------------------
def svg_symbol(sym: dict, bg: str | None, fg: str) -> str:
    r = sym["rule"]
    bgrect = f'<rect width="1000" height="1000" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">{bgrect}'
            f'<path fill="{fg}" d="{sym["glyph"]}"/>'
            f'<rect x="{fmt(r["x"])}" y="{fmt(r["y"])}" width="{fmt(r["w"])}" height="{fmt(r["h"])}" fill="{fg}"/></svg>\n')


def svg_wordmark(wm: dict, word: str, amp: str, bg: str | None, pad: float = 0) -> str:
    vb = wm["viewBox"]
    w, h = vb[2] + 2 * pad, vb[3] + 2 * pad
    body = [f'<rect width="{fmt(w)}" height="{fmt(h)}" fill="{bg}"/>'] if bg else []
    body.append(f'<g transform="translate({fmt(pad)} {fmt(pad)})">')
    for p in wm["parts"]:
        color = word if p["role"] == "word" else amp
        if "d" in p:
            body.append(f'<path fill="{color}" d="{p["d"]}"/>')
        else:
            x, y, rw, rh = p["rect"]
            body.append(f'<rect x="{fmt(x)}" y="{fmt(y)}" width="{fmt(rw)}" height="{fmt(rh)}" fill="{color}"/>')
    body.append("</g>")
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {fmt(w)} {fmt(h)}">{"".join(body)}</svg>\n'


def luminance(hex_: str) -> float:
    def ch(c: float) -> float:
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    n = int(hex_.lstrip("#"), 16)
    r, g, b = (n >> 16) & 255, (n >> 8) & 255, n & 255
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def ratio(a: str, b: str) -> float:
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def check_contrast() -> int:
    """brand-tokens.json contrast tablosunu paletten yeniden hesaplar; kuralların dayandığı eşikleri doğrular."""
    colors = {**P, "negative": TOKENS["semantic"]["negative"]}
    fails = 0
    for key, want in TOKENS["contrast"].items():
        if key.startswith("$"):
            continue
        fg, bg = key.split("_on_")
        got = round(ratio(colors[fg], colors[bg]), 2)
        ok = abs(got - want) <= 0.01
        fails += not ok
        print(f"{'OK  ' if ok else 'FAIL'} {key:20s} token={want:<6} hesap={got}")
    # Kuralların dayandığı eşikler (WCAG AA: normal metin 4.5, büyük metin 3.0)
    expect = [
        ("lime_on_paper < 3 (lime metin/çizgi Paper'da yasak)", ratio(P["lime"], P["paper"]) < 3),
        ("ash_on_paper < 3 (ash metin Paper'da yasak)", ratio(P["ash"], P["paper"]) < 3),
        ("ash_on_ink >= 4.5", ratio(P["ash"], P["ink"]) >= 4.5),
        ("negative_on_ink >= 4.5", ratio(colors["negative"], P["ink"]) >= 4.5),
        ("3 <= negative_on_paper < 4.5 (yalnız büyük metin)", 3 <= ratio(colors["negative"], P["paper"]) < 4.5),
        ("negative_on_lime < 3 (yasak)", ratio(colors["negative"], P["lime"]) < 3),
        ("ink_on_lime >= 7 (sembol AAA)", ratio(P["ink"], P["lime"]) >= 7),
    ]
    for name, ok in expect:
        fails += not ok
        print(f"{'OK  ' if ok else 'FAIL'} kural: {name}")
    return fails


def main() -> None:
    global sans, symfont
    if "--check" in sys.argv:
        sys.exit(1 if check_contrast() else 0)
    check_fonts()
    symfont = HBFont(str(SYMBOL_FONT))
    sans = HBFont(SANS, {"wght": TOKENS["weights"]["sans_display"]})

    geometry = {
        "$comment": "build_brand.py üretir; elle düzenlenmez.",
        "symbol": build_symbol(k=1.0, rule_h=rule_h_main, gap=None),
        # ≤48 px: aynı glif %10 büyük, çizgi 3× kalın (16 px'te ~0,9 px), boşluk biraz dar.
        "symbol_small": build_symbol(k=1.1, rule_h=9.0, gap=14.0),
        "wordmark": build_wordmark(stacked=False),
        "wordmark_stacked": build_wordmark(stacked=True),
    }
    (BRAND / "geometry.json").write_text(json.dumps(geometry, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    out = BRAND / "svg"
    out.mkdir(exist_ok=True)
    sym, small = geometry["symbol"], geometry["symbol_small"]
    files = {
        "symbol-primary.svg": svg_symbol(sym, P["lime"], P["ink"]),
        "symbol-inverse.svg": svg_symbol(sym, P["ink"], P["lime"]),
        "symbol-mono-ink.svg": svg_symbol(sym, None, P["ink"]),
        "symbol-mono-paper.svg": svg_symbol(sym, None, P["paper"]),
        "symbol-small-primary.svg": svg_symbol(small, P["lime"], P["ink"]),
        "symbol-small-inverse.svg": svg_symbol(small, P["ink"], P["lime"]),
        "wordmark-ink-on-paper.svg": svg_wordmark(geometry["wordmark"], P["ink"], P["ink"], P["paper"], 40),
        "wordmark-paper-on-ink.svg": svg_wordmark(geometry["wordmark"], P["paper"], P["lime"], P["ink"], 40),
        "wordmark-mono-ink.svg": svg_wordmark(geometry["wordmark"], P["ink"], P["ink"], None),
        "wordmark-stacked-ink-on-paper.svg": svg_wordmark(geometry["wordmark_stacked"], P["ink"], P["ink"], P["paper"], 40),
        "wordmark-stacked-paper-on-ink.svg": svg_wordmark(geometry["wordmark_stacked"], P["paper"], P["lime"], P["ink"], 40),
    }
    for name, text in files.items():
        (out / name).write_text(text, encoding="utf-8")
    print(f"geometry.json + {len(files)} SVG yazildi -> {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
