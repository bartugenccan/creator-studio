#!/usr/bin/env python3
"""Yerel SFX üretimi + Creator Studio ses kurallarına uyarlama + ölçüm (model-agnostik CLI; ağ yok, ücretli servis yok).

Earshot (MIT, github.com/Leonxlnx/earshot) kurulu bir Python ortamını ÇAĞIRIR; bu betik onu repoya bağımlılık yapmaz.
sound-designer ajanı bu betiği ÇALIŞTIRMAZ (ses üretmez, plan yazar); EP ya da Sonnet/Codex worker çalıştırır, çıktı
`audio-cue-sheet.csv` satırı için `asset`, `license`, `notes` alanlarını sidecar JSON'dan alır.

Kullanım (PowerShell). Sistem Python'u (3.14) numpy/soundfile/numba İÇERMEZ: bu betik ve Earshot AYNI uv venv'in (Python 3.12) yorumlayıcısıyla çalışır.
  $py = "<earshot venv>\\Scripts\\python.exe"; $env:CS_EARSHOT_PY = $py
  & $py -X utf8 tools/audio/sfx_forge.py --want "a soft interface click" --sound click/cursor --seed 7 --name ui-click --out <MEDIA_DIR>\\productions\\<ch>\\<id>\\audio\\sfx
  & $py -X utf8 tools/audio/sfx_forge.py --verify <ses.wav>        # yalnız ölçüm + kural kontrolü
Host erişimi: venv repo dışında kurulur; Hermes'ten çağrı YOK (öneri: docs/hermes-handoff-offrepo-tools.md, Hermes sahibi uygular).
Üretim kapısı: yalnız --sound + earshot-allowlist.json'daki sürüme sabitli Tier A kimlik; var olan çıktı üzerine yazılmaz.

Kurallar (.claude/skills/sound-design + productions/*/sound-design-plan.md "Ortak sentez kuralları"):
  48 kHz, stereo, 24-bit PCM WAV; tepe −3 dBFS; uçlarda 5 ms fade; başta 33 ms (≈1 kare @30fps) sessizlik (--lead-ms 0 ile kapanır);
  aynı komut + aynı seed = aynı bayt (Earshot determinizmi; sidecar'da iki sha256).
Yazma yolu: yalnız --out. Repo ve D:\\creator-studio-media'ya yazmaz; MEDIA_DIR dışı yol kullanıcı sorumluluğundadır.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

FORBIDDEN = ("creator-studio-media",)
# Varsayılan ret (kullanıcı kararı 2026-12-02): yalnız sürüme sabitlenmiş allowlist'teki saf DSP tasarımlar üretilir.
# Allowlist yoksa, sürüm uymuyorsa ya da kimlik listede değilse Earshot üretim için KAPALIDIR.
ALLOWLIST = Path(__file__).with_name("earshot-allowlist.json")


def allowlist_gate(py: str, sound: str | None, env: dict) -> str | None:
    """None = izinli; aksi hâlde ret nedeni."""
    if not sound:
        return "--sound zorunlu (serbest metinle tasarım seçimi allowlist'i atlar)"
    if not ALLOWLIST.exists():
        return f"{ALLOWLIST.name} yok: Earshot üretim için kapalı"
    al = json.loads(ALLOWLIST.read_text(encoding="utf8"))
    v = subprocess.run([py, "-I", "-c", "import importlib.metadata as m;print(m.version('earshot'))"], env=env, capture_output=True, text=True).stdout.strip()
    if v != al.get("earshot_version"):
        return f"Earshot sürümü {v or '?'} ≠ allowlist {al.get('earshot_version')}: kapalı"
    if sound not in {d["id"] for d in al.get("designs", [])}:
        return f"{sound} allowlist'te değil (yalnız Tier A saf DSP): kapalı"
    return None


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def ebur128(path: Path) -> dict:
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    g = lambda pat: (float(m[-1]) if (m := re.findall(pat, r.stderr)) else None)
    return {"lufs": g(r"I:\s+(-?[\d.]+)\s+LUFS"), "lra": g(r"LRA:\s+(-?[\d.]+)\s+LU"), "true_peak_dbtp": g(r"Peak:\s+(-?[\d.]+)\s+dBFS")}


def measure(path: Path) -> dict:
    x, sr = sf.read(str(path), always_2d=True, dtype="float64")
    mono = x.mean(axis=1)
    n = len(mono)
    peak = float(np.max(np.abs(x))) if n else 0.0
    eps = 1e-12
    above = np.nonzero(np.abs(mono) > 10 ** (-60 / 20))[0]
    w = mono * np.hanning(n) if n > 1 else mono
    spec = np.abs(np.fft.rfft(w)) ** 2
    freqs = np.fft.rfftfreq(n, 1 / sr)
    d = {
        "dur_s": round(n / sr, 3), "sr": sr, "ch": x.shape[1],
        "peak_dbfs": round(20 * np.log10(peak + eps), 2),
        "lead_ms": None if not len(above) else round(float(above[0] / sr * 1000), 1),
        "centroid_hz": round(float((freqs * spec).sum() / (spec.sum() + eps))),
        "clipped_samples": int(np.sum(np.abs(x) >= 0.999)),
    }
    d.update({k: (round(v, 2) if v is not None else None) for k, v in ebur128(path).items()})
    return d


def conform(src: Path, dst: Path, peak_db: float = -3.0, lead_ms: float = 33.0, fade_ms: float = 5.0) -> None:
    x, sr = sf.read(str(src), always_2d=True, dtype="float64")
    if sr != 48000:
        import soxr
        x = soxr.resample(x, sr, 48000)
        sr = 48000
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    elif x.shape[1] > 2:
        x = x[:, :2]
    pk = float(np.max(np.abs(x)))
    if pk > 0:
        x = x * (10 ** (peak_db / 20) / pk)
    nf = int(sr * fade_ms / 1000)
    if nf > 0 and len(x) > 2 * nf:
        ramp = np.linspace(0.0, 1.0, nf)
        x[:nf] *= ramp[:, None]
        x[-nf:] *= ramp[::-1][:, None]
    # kaynak başındaki sessizliği de say: hedef başlangıç boşluğu = lead_ms
    thr = 10 ** (-60 / 20)
    idx = np.nonzero(np.abs(x).max(axis=1) > thr)[0]
    if len(idx):
        x = x[idx[0]:]
    pad = np.zeros((int(sr * lead_ms / 1000), 2))
    sf.write(str(dst), np.vstack([pad, x]), sr, subtype="PCM_24")


def rules_check(m: dict, lead_ms: float) -> list[str]:
    out = []
    if m["sr"] != 48000: out.append(f"örnekleme {m['sr']} ≠ 48000")
    if m["ch"] != 2: out.append(f"kanal {m['ch']} ≠ 2")
    if not (-3.3 <= m["peak_dbfs"] <= -2.7): out.append(f"tepe {m['peak_dbfs']} dBFS ≠ −3")
    if m["clipped_samples"]: out.append("kırpma var")
    if lead_ms and m["lead_ms"] is not None and abs(m["lead_ms"] - lead_ms) > 6: out.append(f"ön boşluk {m['lead_ms']} ms ≠ {lead_ms}")
    return out


def main() -> int:
    for s in (sys.stdout, sys.stderr):  # Windows boru/yönlendirmede cp1252 → "≠" çökmesin (--help ve ap.error dahil)
        s.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--want"); ap.add_argument("--sound"); ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--dur", type=float); ap.add_argument("--events", type=int)
    ap.add_argument("--name"); ap.add_argument("--out"); ap.add_argument("--lead-ms", type=float, default=33.0)
    ap.add_argument("--verify", help="yalnız ölçüm + kural kontrolü")
    a = ap.parse_args()
    if a.verify:
        m = measure(Path(a.verify))
        print(json.dumps({"measured": m, "rules": rules_check(m, a.lead_ms) or "OK"}, ensure_ascii=False, indent=1))
        return 0
    if not (a.want and a.name and a.out):
        ap.error("--want, --name ve --out gerekli")
    py = os.environ.get("CS_EARSHOT_PY")
    if not py or not Path(py).exists():
        print("CS_EARSHOT_PY tanımsız ya da yok. Kurulum (ayrı venv, repo dışı): uv venv --python 3.12 <dizin>; "
              "uv pip install --python <dizin>\\Scripts\\python.exe numpy scipy soundfile soxr numba <earshot kaynağı>", file=sys.stderr)
        return 2
    out = Path(a.out).resolve()
    if any(f in str(out).lower() for f in FORBIDDEN):
        print("Yasak çıktı yolu (D:\\creator-studio-media).", file=sys.stderr)
        return 2
    dst = out / f"{a.name}.wav"
    if dst.exists() or (out / f"{a.name}.sfx.json").exists():
        print(f"{dst.name} zaten var: mevcut SFX otomatik değiştirilmez; yeni --name verin.", file=sys.stderr)
        return 2
    with tempfile.TemporaryDirectory() as td:
        env = {k: os.environ[k] for k in ("SYSTEMROOT", "PATH", "TEMP", "TMP") if k in os.environ}  # sırlar ve API anahtarları taşınmaz
        env.update(PYTHONUTF8="1", HOME=td, USERPROFILE=td)
        why = allowlist_gate(py, a.sound, env)
        if why:
            print(f"Earshot kapalı: {why}. Bkz. docs/upstream-capability-review-2026-12-02.md §Earshot.", file=sys.stderr)
            return 3
        out.mkdir(parents=True, exist_ok=True)
        raw = Path(td) / "raw.wav"
        cmd = [py, "-I", "-m", "earshot", "make", a.want, "--sound", a.sound, "--seed", str(a.seed), "-o", str(raw), "--json"]
        if a.dur: cmd += ["--dur", str(a.dur)]
        if a.events: cmd += ["--events", str(a.events)]
        r = subprocess.run(cmd, env=env, capture_output=True, text=True)
        if r.returncode != 0 or not raw.exists():
            print(r.stdout + r.stderr, file=sys.stderr)
            return 1
        try:
            rendered = json.loads(r.stdout).get("sound")
        except Exception:
            rendered = None
        if rendered != a.sound:  # render edilen kimlik allowlist'teki kimlik olmalı
            print(f"Render edilen tasarım {rendered!r} ≠ {a.sound}: çıktı yazılmadı.", file=sys.stderr)
            return 3
        conform(raw, dst, lead_ms=a.lead_ms)
        m = measure(dst)
        # model-free kusur denetimi (Earshot `sfx check`): ölçüm, ses kalitesi hükmü değil
        chk = subprocess.run([py, "-I", "-X", "utf8", "-m", "earshot", "sfx", "check", str(dst), "--json"], env=env, capture_output=True, text=True)
        try:
            cj = json.loads(chk.stdout)
            cj = cj[0] if isinstance(cj, list) else cj
            check = {"ok": cj.get("ok"), "warnings": cj.get("warnings", []), "notes": cj.get("notes", [])}
        except Exception:
            check = {"ok": None, "error": (chk.stderr or chk.stdout)[:200]}
        side = {
            "schema": "creator-studio/sfx-forge@1", "name": a.name, "file": dst.name,
            "tool": "earshot (MIT, Leonxlnx/earshot) — yerel sentez, ağ yok", "command": " ".join(cmd[2:]).replace(str(raw), "<raw.wav>"),
            "seed": a.seed, "sound": rendered, "earshot_log": (r.stderr.strip().splitlines() or [])[:6],
            "sha256_raw": sha256(raw), "sha256_conformed": sha256(dst), "measured": m, "rules": rules_check(m, a.lead_ms) or "OK", "earshot_sfx_check": check,
            "license_note": "PENDING RIGHTS REVIEW — Earshot kodu MIT; tasarım allowlist'te Tier A (saf DSP, kayıt-türevi veri okumaz; earshot-allowlist.json). VERIFIED yalnız EP + kullanıcı onayıyla.",
            "heard": False, "listening_note": "Ölçüm sayıdır; kulakla dinlenmedi. Kullanıcı/EP dinleyene kadar 'kaliteli' denmez. CLAP/sfx check kalite ya da dinleme testi değildir.",
        }
        (out / f"{a.name}.sfx.json").write_text(json.dumps(side, ensure_ascii=False, indent=1), encoding="utf8")
    print(json.dumps({"file": str(dst), "measured": m, "rules": side["rules"]}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
