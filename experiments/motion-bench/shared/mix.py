"""Benchmark ses karışımı: yerel, deterministik SFX + (varsa) anlatım -> mix.wav.

Kullanım:
  uv run --with numpy --with scipy python -I mix.py <timing.json> <çıktı_dizini> [narration.wav]

Ücretli servis yok, model yok. Tohum sabit (1985). Üç motorun videosuna aynı mix.wav bağlanır.
SFX dosyaları ayrıca çıktı dizinine yazılır (sfx-*.wav) ki varlık paketinde sha256'ları kayıtlı olsun.
"""
import json
import sys
import pathlib

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
FPS = 30
rng = np.random.default_rng(1985)


def env(n, attack, decay):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(t - attack, 0) / decay)


def band(x, lo, hi):
    return sosfilt(butter(4, [lo, hi], btype="band", fs=SR, output="sos"), x)


def lowpass(x, hz):
    return sosfilt(butter(4, hz, btype="low", fs=SR, output="sos"), x)


def ka_chunk():
    """Kasa / zımba tınısı: kısa metalik 'ka' + 45 ms sonra gövdeli 'chunk'."""
    n = int(0.35 * SR)
    ka = band(rng.standard_normal(n), 2500, 7000) * env(n, 0.001, 0.012)
    body = band(rng.standard_normal(n), 120, 900) * env(n, 0.002, 0.05)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * 95 * t) * env(n, 0.002, 0.07)
    chunk = np.zeros(n)
    off = int(0.045 * SR)
    chunk[off:] = (0.9 * body + 0.8 * thump)[: n - off]
    return 0.55 * ka + chunk


def tick(i, total):
    """Sayaç tıkırtısı; ilerledikçe hafifçe pesleşir (yavaşlama hissi)."""
    n = int(0.03 * SR)
    lo = 3200 - 1400 * (i / max(total - 1, 1))
    return band(rng.standard_normal(n), lo, lo * 2.2) * env(n, 0.0005, 0.006)


def bass_hit():
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    f = 58 * np.exp(-t * 1.2) + 38
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * env(n, 0.004, 0.55)
    click = lowpass(rng.standard_normal(n), 1800) * env(n, 0.001, 0.015)
    return 0.95 * sub + 0.25 * click


def room_tone(n):
    pink = np.cumsum(rng.standard_normal(n)) * 0.002
    pink -= lowpass(pink, 20)
    return lowpass(band(pink, 40, 4000), 3000)


def frame_of(timing, ref):
    return timing["beats"][ref] if isinstance(ref, str) else int(ref)


def counter_change_frames(timing):
    c = timing["tracks"]["counter"]
    start_f = frame_of(timing, c["from"])
    prev, out = c["start"], []
    for f in range(start_f, start_f + c["frames"] + 1):
        t = (f - start_f) / c["frames"]
        v = round(c["start"] + (c["end"] - c["start"]) * (1 - (1 - t) ** 4))
        if v != prev:
            out.append(f)
            prev = v
    return out


def place(buf, clip, frame, gain):
    s = int(round(frame * SR / FPS))
    e = min(len(buf), s + len(clip))
    buf[s:e] += gain * clip[: e - s]


def db(x):
    return 10 ** (x / 20)


def main():
    timing = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    out = pathlib.Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    narration = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else None

    n = int(timing["canvas"]["frames"] / FPS * SR)
    mix = np.zeros(n)

    kc, bh = ka_chunk(), bass_hit()
    ticks = counter_change_frames(timing)
    rt = room_tone(n)

    for name, clip in [("ka-chunk", kc), ("bass-hit", bh), ("tick", tick(0, 1)), ("room-tone", rt)]:
        wavfile.write(out / f"sfx-{name}.wav", SR, (clip / (np.abs(clip).max() + 1e-9) * 0.9).astype(np.float32))

    place(mix, rt / (np.abs(rt).max() + 1e-9), 0, db(-48))
    place(mix, kc / np.abs(kc).max(), frame_of(timing, timing["sfx"]["ka_chunk"]), db(-9))
    for i, f in enumerate(ticks):
        tk = tick(i, len(ticks))
        place(mix, tk / np.abs(tk).max(), f, db(-20 - 6 * i / len(ticks)))
    place(mix, bh / np.abs(bh).max(), frame_of(timing, timing["sfx"]["bass_hit"]), db(-7))

    if narration:
        sr, v = wavfile.read(narration)
        if sr != SR:
            raise SystemExit(f"anlatım {SR} Hz olmalı (cs audio-post çıktısı), gelen {sr}")
        v = v.astype(np.float64)
        if v.ndim > 1:
            v = v.mean(axis=1)
        if np.issubdtype(np.asarray(v).dtype, np.integer) or np.abs(v).max() > 1.5:
            v = v / (2 ** 23 if np.abs(v).max() > 40000 else 2 ** 15)
        place(mix, v, 0, 1.0)  # cs audio-post zaten -14 LUFS'a getirir

    peak = np.abs(mix).max()
    if peak > db(-1.5):
        mix *= db(-1.5) / peak
    wavfile.write(out / "mix.wav", SR, mix.astype(np.float32))
    (out / "mix-cues.json").write_text(json.dumps({
        "ka_chunk": frame_of(timing, timing["sfx"]["ka_chunk"]),
        "ticks": ticks,
        "bass_hit": frame_of(timing, timing["sfx"]["bass_hit"]),
        "narration": str(narration) if narration else None,
        "timing_status": timing["status"],
    }, indent=1), encoding="utf-8")
    print(f"mix.wav {len(mix)/SR:.2f}s, ticks={len(ticks)}, narration={'var' if narration else 'yok (fikstür)'}")


if __name__ == "__main__":
    main()
