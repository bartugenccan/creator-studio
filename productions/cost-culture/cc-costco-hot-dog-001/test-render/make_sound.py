"""Costco pilotu anlatımsız test render'ı: kendi sentezimiz müzik + SFX (deterministik, örnek/servis yok).
İpuçları TAHMİNİ zaman çizelgesinin kelime indekslerine bağlıdır.

    uv run --no-project --with numpy --with scipy python make_sound.py <estimated-timeline.json> <çıktı klasörü>
"""
import json
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
tl = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
W = tl["words"]
BODY = W[-1]["end"] + 0.6
TOTAL = BODY + 2.0
N = int(round(TOTAL * SR))
rng = np.random.default_rng(1985)


def at(i):
    return W[i]["start"]


def t_(d):
    return np.arange(int(d * SR)) / SR


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, btype=kind, fs=SR, output="sos"), x)


def env(n, a=0.003, tau=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / tau)


def noise(d):
    return rng.standard_normal(int(d * SR))


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))

    def add(self, sig, when, gain=1.0, pan=0.0):
        i = int(round(when * SR))
        if i >= N:
            return
        if i < 0:
            sig, i = sig[-i:], 0
        n = min(len(sig), N - i)
        s = sig[:n]
        if s.ndim == 1:
            l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
            s = np.stack([s * l, s * r], 1) * 1.4142
        self.x[i : i + n] += s * gain


# ---------- enstrümanlar ----------
def kick():
    t = t_(0.35)
    f = 46 + 90 * np.exp(-t / 0.028)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.11)


def rim():
    t = t_(0.14)
    return (filt(noise(0.14), "bandpass", [1500, 4200]) * 0.8 + np.sin(2 * np.pi * 820 * t) * 0.4) * env(len(t), 0.001, 0.028)


def hat(tau=0.02):
    return filt(noise(0.1), "highpass", 7500, 4) * env(int(0.1 * SR), 0.001, tau)


def pluck(m, tau=0.22):
    t = t_(0.7)
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.42 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t / 0.04) + 0.18 * np.sin(2 * np.pi * f * 2 * t)
    return s * env(len(t), 0.002, tau)


def bass(m, d):
    t = t_(d)
    f = hz(m)
    s = np.tanh(1.8 * np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t))
    rel = np.minimum(1, (d - t) / 0.06)
    return s * np.minimum(1, t / 0.01) * np.clip(rel, 0, 1) * np.exp(-t / (d * 1.6))


def pad(notes, d, cut=1500):
    t = t_(d)
    out = np.zeros((len(t), 2))
    for k, m in enumerate(notes):
        for det, ch in ((-0.11, 0), (0.12, 1), (0.04, 0), (-0.05, 1)):
            ph = (hz(m + det) * t + rng.random()) % 1
            out[:, ch] += 2 * ph - 1
    for ch in (0, 1):
        out[:, ch] = filt(out[:, ch], "lowpass", cut, 3)
    e = np.minimum(1, t / 0.5) * np.clip((d - t) / 0.6, 0, 1)
    return out * e[:, None] / (len(notes) * 2)


def whoosh(d=0.5, lo=300, hi=5000, up=True):
    x = noise(d)
    n = len(x)
    out = np.zeros(n)
    steps = 24
    for k in range(steps):
        a, b = k * n // steps, (k + 1) * n // steps
        p = k / (steps - 1)
        p = p if up else 1 - p
        f = lo * (hi / lo) ** p
        seg = filt(x[max(0, a - 2000) : b], "bandpass", [f * 0.7, min(f * 1.4, 20000)])
        out[a:b] = seg[-(b - a) :]
    e = np.sin(np.pi * np.arange(n) / n) ** 2.2
    return out * e


def thud(f0=70, tau=0.16):
    t = t_(0.7)
    f = f0 * (1 + 1.6 * np.exp(-t / 0.02))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, tau)
    click = filt(noise(0.7), "bandpass", [900, 3800]) * env(len(t), 0.0005, 0.012)
    return body + 0.5 * click


def bell(f, d=1.2, tau=0.3, partials=((1, 1.0), (2.76, 0.5), (5.4, 0.25), (8.9, 0.1))):
    t = t_(d)
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (tau / (1 + 0.35 * r))) for r, a in partials if f * r < 20000)
    return s * np.minimum(1, t / 0.001)


def coin():
    f = rng.uniform(2300, 3100)
    s = bell(f, 0.5, 0.16, ((1, 1), (1.47, 0.7), (2.09, 0.4), (2.93, 0.2)))
    s2 = np.zeros(len(s))
    j = int(0.055 * SR)
    s2[j:] = s[:-j] * 0.55
    return s + s2


def clank():
    return bell(rng.uniform(520, 640), 0.25, 0.06, ((1, 1), (2.31, 0.8), (3.87, 0.5), (6.2, 0.3))) + 0.4 * filt(noise(0.25), "bandpass", [2000, 6000]) * env(int(0.25 * SR), 0.001, 0.015)


def kachunk():
    out = np.zeros(int(0.6 * SR))
    for off, g, f in ((0.0, 0.8, 120), (0.11, 1.0, 82)):
        s = thud(f, 0.07)
        i = int(off * SR)
        out[i:] += g * s[: len(out) - i]
    b = bell(1870, 0.45, 0.14)
    i = int(0.13 * SR)
    out[i : i + len(b)] += 0.25 * b[: len(out) - i]
    return out


def riser(d):
    t = t_(d)
    p = t / d
    tone = np.sin(2 * np.pi * np.cumsum(hz(50) * 2 ** (p * 2)) / SR)
    n = filt(noise(d), "highpass", 1800)
    return (0.35 * tone + 0.5 * n) * p ** 2.6 * np.clip((d - t) / 0.03, 0, 1)


def swipe():
    d = 0.55
    s = filt(noise(d), "bandpass", [1800, 5200])
    t = t_(d)
    return s * np.minimum(1, t / 0.08) * np.clip((d - t) / 0.2, 0, 1) * (1 + 0.5 * np.sin(2 * np.pi * 31 * t))


# ---------- müzik ----------
music, sfx = Bus(), Bus()
BPM = 92
B = 60 / BPM
CH = [(38, [50, 57, 62, 65]), (34, [46, 53, 58, 62]), (41, [53, 57, 60, 65]), (36, [48, 55, 60, 64])]  # Dm Bb F C
ARP = [0, 2, 1, 3, 2, 1, 3, 2]
t_factory, t_why, t_model, t_read, t_brief, t_stop, t_hit, t_last = at(12), at(21), at(43), at(79), at(93), at(114) + 0.34, at(120), at(122)
t_cents = at(22)


def section(t):
    if t < t_factory:
        return "hook"
    if t < t_why:
        return "factory"
    if t < t_model:
        return "cents"
    if t < t_read:
        return "model"
    if t < t_brief:
        return "read"
    return "brief"


# vuruş ızgarası 0'dan t_stop'a
k = 0
while k * B / 2 < t_stop:
    t = k * B / 2
    beat, half = divmod(k, 2)
    bar, pos = divmod(beat, 4)
    root, notes = CH[(bar // 1) % 4]
    sec = section(t)
    drums = sec in ("hook", "factory", "cents", "brief")
    if drums and half == 0 and pos in (0, 2) and not (sec == "hook" and t < 1.0):
        music.add(kick(), t, 0.52)
    if sec == "model" and half == 0 and pos == 0:
        music.add(kick(), t, 0.32)
    if drums and half == 0 and pos in (1, 3) and sec != "hook":
        music.add(rim(), t, 0.16, 0.15)
    if sec != "model" and t > 1.0:
        music.add(hat(0.035 if half else 0.016), t, 0.055 if half else 0.03, -0.25)
    if sec == "brief" and t > at(105):  # kurulum: on altılık şapka
        music.add(hat(0.012), t + B / 4, 0.045, 0.3)
    if half == 0 and pos == 0 and t + B * 4 <= t_stop + B:
        d = min(B * 4, t_stop - t)
        if d > 0.4:
            cut = {"hook": 1300, "factory": 1100, "cents": 1200, "model": 1700, "read": 1500, "brief": 1900}[sec]
            music.add(pad(notes[1:], d + 0.25, cut), t, 0.17)
            music.add(bass(root, min(d, B * 1.7)), t, 0.30)
    if half == 0 and pos == 2:
        music.add(bass(root, B * 0.9), t, 0.2)
    density = {"hook": (0, 3, 5), "factory": (0, 2, 4, 6), "cents": (0, 3, 6), "model": (0, 3, 4, 6), "read": (0, 4), "brief": (0, 2, 3, 5, 6)}[sec]
    step = k % 8
    if step in density and t > 0.8:
        m = notes[ARP[step]] + 12
        music.add(pluck(m), t, 0.12, 0.35 if step % 2 else -0.35)
        music.add(pluck(m), t + B * 0.75, 0.035, -0.5 if step % 2 else 0.5)
    if sec == "factory" and half == 1:
        music.add(clank(), t, 0.035, 0.4)
    k += 1

# doruk ve kapanış akorları
music.add(pad([50, 57, 62, 65, 69], TOTAL - t_hit, 2600), t_hit, 0.34)
music.add(bass(26, 3.2), t_hit, 0.5)
for j, m in enumerate((74, 77, 81)):
    music.add(pluck(m, 0.5), t_last + j * 0.11, 0.12, (-0.4, 0, 0.4)[j])
music.add(kick(), t_last, 0.5)
for j, m in enumerate((74, 81, 86)):
    music.add(bell(hz(m), 1.6, 0.7, ((1, 1), (2.0, 0.3), (3.01, 0.12))), BODY + 0.12 + j * 0.2, 0.085, (-0.3, 0.1, 0.35)[j])

# ---------- SFX ----------
cues = []


def cue(name, when, sig, gain, pan=0.0, word=None):
    sfx.add(sig, when, gain, pan)
    cues.append({"sfx": name, "at": round(float(when), 3), "word_index": word, "gain": gain})


cue("tag-whoosh", 0.0, whoosh(0.34, 500, 4500, False), 0.22, word=0)
cue("tag-land", 0.3, thud(74, 0.18), 0.62, word=0)
cue("tag-click", 0.31, bell(2400, 0.25, 0.07), 0.09, word=0)
cue("to-factory", t_factory - 0.28, whoosh(0.55), 0.24, word=12)
for j in range(5):
    cue("belt-clank", at(15) + j * 0.34, clank(), 0.07 + 0.008 * j, -0.5 + 0.2 * j, 15)
cue("why-hit", at(21), thud(52, 0.32), 0.6, word=21)
cue("coin", at(33), coin(), 0.13, 0.1, 33)
cue("document-in", at(53) - 0.12, whoosh(0.4, 900, 6000, False), 0.2, word=53)
cue("highlight", at(59), swipe(), 0.16, 0.1, 59)
cue("card-2025", at(62) - 0.15, whoosh(0.4, 700, 4000), 0.16, word=62)
cue("card-2025-set", at(63), thud(110, 0.08), 0.3, word=63)
cue("card-2018", at(93) + 0.2, thud(96, 0.09), 0.34, word=93)
cue("figure-hit", at(114), thud(60, 0.2), 0.5, word=114)
cue("tag-grow", at(119), whoosh(0.36, 500, 8000), 0.2, word=119)
cue("tag-fill-impact", t_hit, thud(46, 0.55), 0.95, word=120)
cue("tag-fill-ring", t_hit, bell(587, 2.2, 0.8), 0.1, word=120)
cue("brief-click", at(126), thud(120, 0.09), 0.5, word=126)
cue("close-whoosh", BODY - 0.25, whoosh(0.55, 350, 5000), 0.2)

# drop öncesi nefes: müzik t_stop → t_hit arasında susar
m = music.x
a, b = int(t_stop * SR), int((t_hit - 0.02) * SR)
ramp = int(0.06 * SR)
g = np.ones(N)
g[a : a + ramp] = np.linspace(1, 0, ramp)
g[a + ramp : b] = 0
# "To me," nefesi: anlatım olmadığı için yatak tam susmaz, kısılır; asıl boşluk darbeden önceki ~1 sn
g[a + ramp : int(at(119) * SR)] = 0.2
# "Why?": müzik kesilir, tek vurgu
a, b = int((t_why - 0.04) * SR), int((t_cents - 0.03) * SR)
g[a : a + ramp] *= np.linspace(1, 0, ramp)
g[a + ramp : b] = 0
g[b : b + ramp] *= np.linspace(0, 1, ramp)
music.x = m * g[:, None]

# "To me," altında sönük tek akor: vuruş ızgarası t_stop'ta bittiği için ayrı eklenir; darbeden hemen önce kısa boşluk kalır
cue("breath-bed", t_stop, pad([38, 50, 57], at(119) - t_stop + 0.2, 900), 0.2, word=117)

# küçük oda
ir_t = t_(0.9)
ir = np.stack([filt(noise(0.9), "lowpass", 5000) * np.exp(-ir_t / 0.22) for _ in range(2)], 1) * 0.012
send = music.x * 0.5 + sfx.x * 0.7
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1)

mix = music.x + sfx.x + wet
mix = np.stack([filt(mix[:, c], "highpass", 28) for c in range(2)], 1)
fade = int(0.7 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.4
mix = np.tanh(mix * 1.15) / 1.15
mix *= 0.89 / np.max(np.abs(mix))
wavfile.write(OUT / "mix-raw.wav", SR, mix.astype(np.float32))
(OUT / "sound-cues.json").write_text(
    json.dumps({"kind": "test-render sound cues (estimated timeline)", "bpm": BPM, "music_stop": round(float(t_stop), 3), "hit": t_hit, "seconds": round(TOTAL, 3), "sfx": cues}, indent=1) + "\n",
    encoding="utf-8",
)
print(f"{TOTAL:.2f} sn · {len(cues)} sfx · durak {t_stop:.2f}-{t_hit:.2f}")
