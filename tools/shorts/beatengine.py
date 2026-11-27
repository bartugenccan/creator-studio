"""
How Things Groove ses motoru (cs shorts audio çağırır).

Girdi: events.json (schema short-events/1). Bu dosyayı remotion/src/shorts/timeline.ts `audioTimeline()` yazar;
bütün zamanlar orada saniyeye çevrilmiştir. Bu betik zaman çizelgesi hesabı yapmaz: her vuruş `round(time * SR)`
örneğine konur. Ses = ekrandaki olay (FORMAT_KIT K1): enstrüman yalnız `sounded` olayında çalar, makine tıkırtısı
her olayda (sesli/sessiz) çalar.

Çıktı (--out-dir): stems/{kick,hats,clap,bass,stab,machine,fx}.wav ve mix.wav (48 kHz, 16 bit, stereo).
stdout: tek satır JSON özet. Gürültü kaynakları olay kimliğiyle tohumlanır: aynı girdi → aynı bayt.

Melodi alıntısı yok; bas ve akor dizisi bu dosyada tanımlı özgün bir dizidir.
"""

from __future__ import annotations

import argparse
import json
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import resample_poly

SR = 48000
SEED = 20261128
STEMS = ("kick", "hats", "clap", "bass", "stab", "machine", "fx")
CEILING_DB = -2.0  # örnek tepe tavanı; gerçek tepe (TP) ≤ −1 dBTP için pay
MACHINE_DROP_DB = -15.0
MIX_TRIM_DB = -10.0  # ham toplam çok sıcak; --gain-db bunun üstüne eklenir  # drop/outro'da makine sesi


# ---------- yardımcılar ----------

def rng(*key: int) -> np.random.Generator:
    return np.random.default_rng([SEED, *key])


def t_axis(sec: float) -> np.ndarray:
    return np.arange(int(round(sec * SR))) / SR


def env_exp(sec: float, decay: float, attack: float = 0.001) -> np.ndarray:
    t = t_axis(sec)
    a = np.clip(t / attack, 0.0, 1.0) if attack > 0 else 1.0
    return a * np.exp(-t / decay)


def lowpass(x: np.ndarray, fc: float | None, order: int = 2) -> np.ndarray:
    """Sıfır fazlı Butterworth genlik yanıtı (FFT). Vuruş başına uygulanır."""
    if fc is None or fc >= SR / 2 or len(x) == 0:
        return x
    n = 1 << int(np.ceil(np.log2(len(x) + 2048)))
    X = np.fft.rfft(x, n)
    f = np.fft.rfftfreq(n, 1 / SR)
    X *= 1.0 / np.sqrt(1.0 + (f / fc) ** (2 * order))
    return np.fft.irfft(X, n)[: len(x)]


def highpass_diff(x: np.ndarray) -> np.ndarray:
    return np.diff(x, prepend=0.0)


def saw(freq: float, t: np.ndarray, detune: float = 0.0) -> np.ndarray:
    ph = (freq * (1 + detune)) * t
    return 2.0 * (ph - np.floor(ph + 0.5))


def place(bus: np.ndarray, sig: np.ndarray, at_sec: float, gain: float = 1.0) -> None:
    i = int(round(at_sec * SR))
    if i >= len(bus) or i + len(sig) <= 0:
        return
    s0 = max(0, -i)
    i0 = max(0, i)
    n = min(len(sig) - s0, len(bus) - i0)
    bus[i0 : i0 + n] += gain * sig[s0 : s0 + n]


# ---------- enstrümanlar ----------

def kick(k: int) -> np.ndarray:
    t = t_axis(0.45)
    f = 45.0 + 110.0 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * env_exp(0.45, 0.16)
    click = highpass_diff(rng(1, k).standard_normal(len(t))) * env_exp(0.45, 0.003) * 0.5
    return body + click


def hats(k: int) -> np.ndarray:
    n = rng(2, k).standard_normal(len(t_axis(0.09)))
    return highpass_diff(highpass_diff(n)) * env_exp(0.09, 0.018) * 0.35


def clap(k: int) -> np.ndarray:
    t = t_axis(0.25)
    n = rng(3, k).standard_normal(len(t))
    e = np.zeros_like(t)
    for j, off in enumerate((0.0, 0.011, 0.022)):
        e += np.where(t >= off, np.exp(-np.maximum(t - off, 0) / (0.006 if j < 2 else 0.07)), 0.0)
    band = lowpass(highpass_diff(n), 3200.0)
    return band * e * 0.9


# Bas dizisi (A1 kökünden yarım ton): özgün, döngü başına bir nota.
BASS_SEQ = (0, 0, 3, -2, 0, 5, 3, -2)


def bass(cycle: int) -> np.ndarray:
    t = t_axis(0.34)
    f = 55.0 * 2 ** (BASS_SEQ[cycle % len(BASS_SEQ)] / 12)
    x = 0.6 * saw(f, t) + 0.4 * saw(f, t, 0.004) + 0.5 * np.sin(2 * np.pi * f * t)
    e = np.clip(t / 0.004, 0, 1) * np.where(t < 0.26, 1.0, np.exp(-(t - 0.26) / 0.03))
    return lowpass(x, 420.0) * e


STAB_CHORDS = ((57, 60, 64, 67), (55, 59, 62, 65))  # Am7 · G7sus-benzeri; MIDI nota


def stab(cycle: int) -> np.ndarray:
    t = t_axis(0.5)
    notes = STAB_CHORDS[(cycle // 4) % len(STAB_CHORDS)]
    x = sum(saw(440 * 2 ** ((m - 69) / 12), t, d) for m in notes for d in (-0.003, 0.003))
    return lowpass(x / 8, 2600.0) * env_exp(0.5, 0.14, 0.002)


# Makine tıkırtısı: parça başına metal kısmi frekanslar (iğne tok, kanca ince, kol tak, dişli sürtme, kilit yumuşak).
TICK = {
    0: ((180.0, 1.0), (1240.0, 0.5), (3100.0, 0.25)),
    1: ((2400.0, 0.6), (3900.0, 0.5), (6100.0, 0.3)),
    2: ((620.0, 0.8), (1900.0, 0.5), (4300.0, 0.2)),
    3: ((900.0, 0.4), (2700.0, 0.3)),
    4: ((420.0, 0.6), (1500.0, 0.4)),
}


def tick(part: int, k: int) -> np.ndarray:
    t = t_axis(0.06)
    x = sum(a * np.sin(2 * np.pi * f * t) for f, a in TICK.get(part % 5, TICK[0]))
    n = highpass_diff(rng(4, k).standard_normal(len(t))) * 0.25
    return (x + n) * env_exp(0.06, 0.012, 0.0005)


def riser(sec: float, key: int) -> np.ndarray:
    t = t_axis(sec)
    if len(t) == 0:
        return t
    u = t / sec
    f = 180.0 * (12.0 ** u)
    ph = 2 * np.pi * np.cumsum(f) / SR
    n = highpass_diff(rng(5, key).standard_normal(len(t)))
    return (0.5 * np.sin(ph) + 0.5 * n * u) * (u**2)


def impact(key: int) -> np.ndarray:
    t = t_axis(1.6)
    f = 30.0 + 70.0 * np.exp(-t / 0.08)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(1.6, 0.5)
    crash = lowpass(highpass_diff(rng(6, key).standard_normal(len(t))), 9000.0) * env_exp(1.6, 0.45)
    return sub + 0.5 * crash


# ---------- hat ----------

def section_cutoffs(sections: list[dict]) -> dict[str, float | None]:
    """Yavaş çekimde ses koyulaşır, her hız basamağı açar (görüntüdeki rozetlerle aynı bölümler)."""
    out: dict[str, float | None] = {}
    steps = (2200.0, 4800.0, 10000.0)
    k = 0
    for s in sections:
        if s["kind"] == "slow":
            out[s["id"]] = 900.0
        elif s["kind"] == "x2":
            out[s["id"]] = steps[min(k, len(steps) - 1)]
            k += 1
        else:
            out[s["id"]] = None
    return out


def build(tl: dict) -> dict[str, np.ndarray]:
    if tl.get("schema") != "short-events/1":
        raise SystemExit(f"events.json şeması short-events/1 değil: {tl.get('schema')}")
    n = int(round(float(tl["duration"]) * SR))
    bus = {k: np.zeros(n) for k in STEMS}
    secs = {s["id"]: s for s in tl["sections"]}
    cut = section_cutoffs(tl["sections"])
    parts = sorted({e["part"] for e in tl["events"]}, key=lambda p: next(i for i, e in enumerate(tl["events"]) if e["part"] == p))
    pidx = {p: i for i, p in enumerate(parts)}
    kicks: list[float] = []

    for k, e in enumerate(tl["events"]):
        fc = cut.get(e["section"])
        sec = secs[e["section"]]
        place(bus["machine"], lowpass(tick(pidx[e["part"]], k), fc), e["time"], 0.35)
        if not e["sounded"]:
            continue
        inst = e["instrument"]
        if inst == "kick":
            sig, g = kick(k), 0.95
            if sec["sound"] == "pattern":
                kicks.append(e["time"])
        elif inst == "hats":
            sig, g = hats(k), 0.5
        elif inst == "clap":
            sig, g = clap(k), 0.55
        elif inst == "bass":
            sig, g = bass(int(e["cycle"])), 0.55
        elif inst == "stab":
            sig, g = stab(int(e["cycle"])), 0.5
        else:
            raise SystemExit(f"bilinmeyen enstrüman: {inst}")
        place(bus[inst], lowpass(sig, fc), e["time"], g)

    # Motor uğultusu: olay hızlarından (cpb → döngü/sn) frekans; sessiz bölgede de çalar, mask ile kesilir.
    times = np.array([e["time"] for e in tl["events"]])
    rates = np.array([e["rate"] for e in tl["events"]]) * float(tl["bpm"]) / 60.0
    if len(times):
        tt = np.arange(n) / SR
        cps = np.interp(tt, times, rates)
        f = 70.0 + 160.0 * cps
        hum = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
        bus["machine"] += 0.05 * hum

    # Makine: drop/outro'da −15 dB.
    mg = np.ones(n)
    for s in tl["sections"]:
        if s["sound"] == "pattern":
            a, b = int(round(s["from"] * SR)), int(round(s["to"] * SR))
            mg[a:b] = 10 ** (MACHINE_DROP_DB / 20)
    mg = uniform_filter1d(mg, size=int(0.02 * SR), mode="nearest")
    bus["machine"] *= mg

    # Riser'lar ve drop.
    for j, c in enumerate(tl["cues"]):
        if c["kind"] == "riser":
            place(bus["fx"], riser(float(c["toSec"]) - float(c["fromSec"]), j), c["fromSec"], 0.28)

    # Sidechain: drop'ta kick bas/akor/makineyi bastırır.
    if kicks:
        duck = np.ones(n)
        d = 1.0 - 0.55 * np.exp(-t_axis(0.25) / 0.09)
        for tk in kicks:
            i = int(round(tk * SR))
            m = min(len(d), n - i)
            if m > 0:
                duck[i : i + m] = np.minimum(duck[i : i + m], d[:m])
        for k in ("bass", "stab", "machine"):
            bus[k] *= duck

    # Drop öncesi sessizlik: her şey susar (5 ms rampa), sonra vuruş.
    mask = np.ones(n)
    ramp = int(0.005 * SR)
    for c in tl["cues"]:
        if c["kind"] == "silence":
            a, b = int(round(c["fromSec"] * SR)), int(round(c["toSec"] * SR))
            mask[a:b] = 0.0
            mask[max(0, a - ramp) : a] = np.minimum(mask[max(0, a - ramp) : a], np.linspace(1, 0, a - max(0, a - ramp)))
    for k in STEMS:
        bus[k] *= mask
    for j, c in enumerate(tl["cues"]):
        if c["kind"] == "impact":
            place(bus["fx"], impact(j), c["fromSec"], 0.8)
    return bus


def stereo(bus: dict[str, np.ndarray]) -> dict[str, np.ndarray]:
    """Hats biraz sağa, makine biraz sola; geri kalanı ortada."""
    pan = {"hats": 0.25, "machine": -0.15}
    out = {}
    for k, x in bus.items():
        p = pan.get(k, 0.0)
        out[k] = np.stack([x * np.sqrt(0.5 * (1 - p)) * np.sqrt(2), x * np.sqrt(0.5 * (1 + p)) * np.sqrt(2)], axis=1)
    return out


def limit(x: np.ndarray, ceiling_db: float) -> tuple[np.ndarray, float]:
    """İleri bakışlı tepe sınırlayıcı. Tepe 4× aşırı örneklenmiş sinyalden ölçülür (gerçek tepe yaklaşımı)."""
    c = 10 ** (ceiling_db / 20)
    up = resample_poly(x, 4, 1, axis=0)
    peak = np.max(np.abs(up), axis=1)[: 4 * len(x)].reshape(len(x), 4).max(axis=1)
    g = np.minimum(1.0, c / np.maximum(peak, 1e-12))
    L = int(0.005 * SR)
    g = minimum_filter1d(g, size=2 * L + 1, mode="nearest")
    g = uniform_filter1d(g, size=L, mode="nearest")
    return x * g[:, None], float(20 * np.log10(max(np.min(g), 1e-12)))


def write_wav(path: Path, x: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.round(np.clip(x, -1.0, 1.0) * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--events", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--gain-db", type=float, default=0.0)
    a = ap.parse_args()
    tl = json.loads(Path(a.events).read_text(encoding="utf-8"))
    out = Path(a.out_dir)
    st = stereo(build(tl))
    files = {}
    for k in STEMS:
        f = out / "stems" / f"{k}.wav"
        write_wav(f, st[k] * 0.5)  # stem'ler ön-master, −6 dB pay
        files[k] = str(f)
    mix = sum(st[k] for k in STEMS) * (10 ** ((a.gain_db + MIX_TRIM_DB) / 20))
    mix = np.stack([lowpass(mix[:, ch], 16000.0, 4) for ch in range(2)], axis=1)
    pre_peak = float(20 * np.log10(max(np.max(np.abs(mix)), 1e-12)))
    y, red = limit(mix, CEILING_DB)
    f = out / "mix.wav"
    write_wav(f, y)
    files["mix"] = str(f)
    print(json.dumps({"sr": SR, "samples": len(y), "duration": len(y) / SR, "gain_db": a.gain_db,
                      "pre_limit_peak_dbfs": round(pre_peak, 2), "limiter_max_reduction_db": round(red, 2), "files": files}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
