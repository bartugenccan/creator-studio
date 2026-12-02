#!/usr/bin/env python3
"""Referans videodan hareket İLKESİ çıkarma (yalnız uygun referans varken; her prodüksiyonda zorunlu DEĞİL). ffmpeg + numpy, ağ yok.

Ne ölçer: seçilen kırpımda tek öğenin zaman içindeki ilerleme eğrisi → hareket penceresi (başlangıç/bitiş/süre) → easing AİLESİ
(out · in · in-out · linear · aşımlı) ve en yakın adlı eğri (kanal token'ları dahil). İki video verilirse (--compare) pencere farkı.
Ne ölçmez: öğe-başına birden çok eğri (kırpımı daralt), kamera, 3B, alfa solma/yer değiştirme karışımı güvenilirliği (mod seç).
Çıktı bir İLKE kanıtıdır `[ölçüldü-referans]`; süre/eğri birebir kopyalanmaz (Playbook R10.2). Referansın telifli kareleri
KAYDEDİLMEZ: kareler yalnız bellekte işlenir, çıktı yalnız sayılardır.
Mod:
  centroid  tek öğenin konumu: |kare − arka plan| kütle merkezi (yer değiştirme; arka plan = ilk kare, öğe başta yoksa --bg last)
  diff      solma/belirme/ölçek: ilerleme = ort|kare−ilk| / ort|son−ilk| (monoton varsayımı)
Kullanım (numpy gerekir; sistem Python 3.14'te yok → uv venv yorumlayıcısı; ffmpeg PATH'te; WSL Ubuntu'da ffmpeg/numpy yok, Windows'ta çalışır):
  <venv>\\Scripts\\python.exe -X utf8 tools/motion/motion_ref.py <video> --start 0.0 --dur 3 --fps 30 [--crop W:H:X:Y] [--width 320] [--mode centroid|diff] [--axis x|y|xy] [--compare yeni.mp4]
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys

import numpy as np

# Bezier tabloları: ad → (x1,y1,x2,y2). C&C token'ları brand-tokens.json motion.easing_out / easing_in_out ile aynı sayılar.
CURVES = {
    "linear": None,
    "cc-out (0.22,1,0.36,1)": (0.22, 1.0, 0.36, 1.0),
    "cc-in-out (0.65,0,0.35,1)": (0.65, 0.0, 0.35, 1.0),
    "out-cubic (0.33,1,0.68,1)": (0.33, 1.0, 0.68, 1.0),
    "out-expo (0.16,1,0.3,1)": (0.16, 1.0, 0.3, 1.0),
    "in-cubic (0.32,0,0.67,0)": (0.32, 0.0, 0.67, 0.0),
    "in-out-sine (0.37,0,0.63,1)": (0.37, 0.0, 0.63, 1.0),
}
FAMILY = {"linear": "linear", "cc-out": "out", "out-cubic": "out", "out-expo": "out", "cc-in-out": "in-out", "in-out-sine": "in-out", "in-cubic": "in"}


def bezier(p: tuple[float, float, float, float], n: int = 400):
    x1, y1, x2, y2 = p
    t = np.linspace(0, 1, n)
    bx = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t ** 2 * x2 + t ** 3
    by = 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3
    return bx, by


def curve_at(name: str, u: np.ndarray) -> np.ndarray:
    p = CURVES[name]
    if p is None:
        return u
    bx, by = bezier(p)
    return np.interp(u, bx, by)


def frames(path: str, start: float, dur: float, fps: float, crop: str | None, width: int):
    vf = [f"fps={fps}"]
    if crop:
        w, h, x, y = crop.split(":")
        vf.append(f"crop={w}:{h}:{x}:{y}")
    vf += [f"scale={width}:-2:flags=area", "format=gray"]
    probe = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-t", str(dur), "-i", path, "-vf", ",".join(vf), "-f", "rawvideo", "-"], capture_output=True)
    if probe.returncode != 0:
        raise SystemExit(probe.stderr.decode(errors="replace")[:300])
    # yükseklik: aynı filtreyle bir kare ölç
    meta = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-t", "0.2", "-i", path, "-vf", ",".join(vf), "-frames:v", "1", "-f", "image2pipe", "-vcodec", "pgm", "-"], capture_output=True).stdout
    hdr = meta.split(b"\n", 2)
    w_, h_ = (int(v) for v in hdr[1].split())
    a = np.frombuffer(probe.stdout, dtype=np.uint8)
    n = len(a) // (w_ * h_)
    return a[: n * w_ * h_].reshape(n, h_, w_).astype(np.float32)


def progress(fr: np.ndarray, mode: str, axis: str, bg_last: bool):
    n = len(fr)
    if mode == "diff":
        d0 = np.abs(fr - fr[0]).mean(axis=(1, 2))
        den = np.abs(fr[-1] - fr[0]).mean()
        return np.clip(d0 / max(den, 1e-6), 0, 1.2)
    bg = fr[-1] if bg_last else fr[0]
    xs, ys = [], []
    h, w = fr.shape[1:]
    X, Y = np.meshgrid(np.arange(w), np.arange(h))
    for f in fr:
        m = np.abs(f - bg)
        m[m < 12] = 0
        s = m.sum()
        xs.append((m * X).sum() / s if s > 0 else np.nan)
        ys.append((m * Y).sum() / s if s > 0 else np.nan)
    pos = {"x": np.array(xs), "y": np.array(ys)}
    pos["xy"] = np.hypot(pos["x"] - pos["x"][np.isfinite(pos["x"])][0], pos["y"] - pos["y"][np.isfinite(pos["y"])][0])
    s = pos[axis]
    s = np.where(np.isfinite(s), s, np.nan)
    ok = np.isfinite(s)
    a, b = s[ok][0], s[ok][-1]
    p = (s - a) / (b - a if abs(b - a) > 1e-6 else 1)
    return np.where(ok, p, np.nan)


def analyze(path: str, a) -> dict:
    fr = frames(path, a.start, a.dur, a.fps, a.crop, a.width)
    p = progress(fr, a.mode, a.axis, a.bg == "last")
    n = len(p)
    ok = np.isfinite(p)
    idx = np.nonzero(ok & (p > 0.03) & (p < 0.97))[0]
    if len(idx) < 4:
        return {"file": path, "frames": n, "error": "hareket penceresi bulunamadı (ilerleme eğrisi <4 ara kare) — kırpımı/modu değiştir"}
    i0, i1 = int(idx[0]), int(idx[-1])
    # pencere: ilk eşik öncesi bir kare → son eşik sonrası bir kare (alt-kare belirsizliği ±1 kare)
    i0b, i1b = max(0, i0 - 1), min(n - 1, i1 + 1)
    seg = p[i0b : i1b + 1]
    seg = np.where(np.isfinite(seg), seg, np.interp(np.arange(len(seg)), np.nonzero(np.isfinite(seg))[0], seg[np.isfinite(seg)]))
    u = (np.arange(len(seg))) / max(len(seg) - 1, 1)
    segn = np.clip((seg - seg[0]) / max(seg[-1] - seg[0], 1e-6), -0.2, 1.4)
    overshoot = float(max(0.0, np.nanmax(p[ok]) - 1.0)) * 100
    fits = sorted(((float(np.sqrt(np.mean((segn - curve_at(k, u)) ** 2))), k) for k in CURVES), key=lambda t: t[0])
    best, second = fits[0], fits[1]
    fam = FAMILY[best[1].split(" ")[0]]
    if overshoot > 2:
        fam = f"{fam}+aşımlı (%{overshoot:.1f})"
    return {
        "file": path, "fps": a.fps, "frames": n, "mode": a.mode,
        "window": {"start_s": round(a.start + i0b / a.fps, 3), "end_s": round(a.start + i1b / a.fps, 3), "duration_s": round((i1b - i0b) / a.fps, 3), "resolution_s": round(1 / a.fps, 3)},
        "family": fam, "best_fit": {"curve": best[1], "rmse": round(best[0], 3)}, "runner_up": {"curve": second[1], "rmse": round(second[0], 3)},
        "ambiguous_among_names": bool(second[0] - best[0] < 0.02),
        "note": "Pencere = ilerlemenin %3–%97 aralığı (GÖRÜNÜR hareket; ease-out'ta toplam süreden kısa çıkar). Aile (out/in/in-out/linear) güvenilir; ad ayrımı belirsiz olabilir (ambiguous_among_names). ≤ ~10 ara kare olan hareketlerde ince Bezier ayrımı yapılamaz.",
        "evidence": "[ölçüldü-referans] ilke kanıtı; token/süre kopyalama kaynağı değil (R10.2)",
    }


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video"); ap.add_argument("--start", type=float, default=0.0); ap.add_argument("--dur", type=float, default=3.0)
    ap.add_argument("--fps", type=float, default=30.0); ap.add_argument("--crop"); ap.add_argument("--width", type=int, default=320)
    ap.add_argument("--mode", choices=["centroid", "diff"], default="centroid"); ap.add_argument("--axis", choices=["x", "y", "xy"], default="x")
    ap.add_argument("--bg", choices=["first", "last"], default="first"); ap.add_argument("--compare")
    a = ap.parse_args()
    res = {"reference": analyze(a.video, a)}
    if a.compare:
        res["new"] = analyze(a.compare, a)
        r, n = res["reference"].get("window"), res["new"].get("window")
        if r and n:
            res["delta_new_minus_reference"] = {"start_s": round(n["start_s"] - r["start_s"], 3), "duration_s": round(n["duration_s"] - r["duration_s"], 3), "same_family": res["reference"]["family"].split("+")[0] == res["new"]["family"].split("+")[0]}
    print(json.dumps(res, ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
