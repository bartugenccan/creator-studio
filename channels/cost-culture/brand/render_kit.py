# /// script
# requires-python = ">=3.11"
# ///
"""P2b sahne kiti inceleme çıktıları: galeri animasyonları (iki oran), Short demo, kompozisyon demosu, blok başına
still'ler, vurgu kelimesinin ardışık kare şeritleri, yerleşim/yazı tipi ölçümü (cc-layout-probe.mjs) ve determinizm
denetimi (her animasyon iki kez render edilir; ffmpeg framemd5 ile kare kare karşılaştırılır).

Ön koşul (bir kez): örnek görseller kendi üretimimizdir ve MEDIA_DIR/review/cost-culture/p2b/assets/ altındadır:
    blender --background --factory-startup --python channels/cost-culture/brand/sample_assets_blender.py -- <assets>
    (clip-*.mp4 arka plan karelerinden ffmpeg zoompan ile üretilir; eksikse bu betik üretir)

Çalıştırma (repo kökünden):
    uv run --script channels/cost-culture/brand/render_kit.py            # hepsi
    uv run --script channels/cost-culture/brand/render_kit.py --no-determinism

Çıktı: MEDIA_DIR/review/cost-culture/p2b/{motion,stills,strips}/ + layout-probe.json + determinism.json.
Yol güvenliği render_assets.media_dir(). Tüm metin/rakamlar örnektir (veri değil); library.json'a yazılmaz —
inceleme malzemesidir, kanal kütüphanesi değil.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render_assets import ENTRY, REMOTION, media_dir, sha256  # noqa: E402

BLOCK = 105
NAMES = ["01-serif-emphasis-ink", "02-datacard-series-paper", "03-kinetic-caption-paper", "04-depth-headline-tag-ink",
         "05-chapter-numeral-paper", "06-price-tag-ink", "07-datacard-negative-ink", "08-depth-headline-receipt-paper",
         "09-serif-emphasis-paper", "10-money-flow-ink", "11-part-of-whole-paper", "12-side-by-side-paper",
         "13-document-highlight-ink", "14-depth-headline-cutout-backdrop", "15-price-tag-product-backdrop",
         "16-datacard-video-backdrop"]
MOTION = [("CCKitGalleryVertical", "KitGallery-vertical.mp4"), ("CCKitGalleryLandscape", "KitGallery-landscape.mp4"),
          ("CCKitShortDemo", "KitShortDemo.mp4"), ("CCKitCompositionDemo", "KitCompositionDemo.mp4")]
DEMO_STILLS = {"CCKitShortDemo": [0, 12, 30, 60, 100, 150], "CCKitCompositionDemo": [0, 8, 16, 60, 140, 200, 275, 320, 370]}
# Vurgu kelimesinin ilk görünür kareleri (ardışık STRIP_FRAMES kare): (video, şerit adı, ilk kare).
# None = ilk kare yerleşim ölçümünden (Short demodaki SerifEmphasis bloğunun başı) hesaplanır.
STRIPS = [("KitGallery-vertical.mp4", "gallery-vertical-more", 9), ("KitGallery-landscape.mp4", "gallery-landscape-more", 9),
          ("KitGallery-vertical.mp4", "gallery-vertical-price", 847), ("KitGallery-landscape.mp4", "gallery-landscape-price", 847),
          ("KitShortDemo.mp4", "short-demo-goes", None), ("KitCompositionDemo.mp4", "composition-demo-price", 305)]
STRIP_FRAMES = 16
ASSETS = ["cup.png", "bg-vertical.png", "bg-landscape.png", "clip-vertical.mp4", "clip-landscape.mp4"]
NPX = "npx.cmd" if os.name == "nt" else "npx"
PUBLIC: list[str] = []  # --public-dir argümanı (main doldurur)


def run(cmd: list[str], what: str) -> str:
    print("·", what, flush=True)
    r = subprocess.run(cmd, cwd=REMOTION, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        sys.exit(f"başarısız: {what}\n{r.stdout[-3000:]}\n{r.stderr[-2000:]}")
    return r.stdout


def stage_public(assets: Path, dest: Path) -> None:
    """Geçici public klasörü: yazı tipleri + örnek görseller (repoya medya kopyalanmaz)."""
    for layout, w, h in (("vertical", 1080, 1920), ("landscape", 1920, 1080)):
        clip, plate = assets / f"clip-{layout}.mp4", assets / f"bg-{layout}.png"
        if plate.exists() and not clip.exists():
            vf = f"scale={w * 2}:{h * 2},zoompan=z='1+0.0012*on':x='iw/2-(iw/zoom/2)+on*2':y='ih/2-(ih/zoom/2)':d=120:s={w}x{h}:fps=30"
            run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", str(plate), "-vf", vf, "-frames:v", "120",
                 "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", str(clip)], clip.name)
    missing = [n for n in ASSETS if not (assets / n).exists()]
    if missing:
        sys.exit(f"örnek görsel eksik: {missing} — sample_assets_blender.py'yi çalıştır: {assets}")
    shutil.copytree(REMOTION / "public" / "fonts", dest / "fonts")
    (dest / "cc-sample").mkdir()
    for n in ASSETS:
        shutil.copy2(assets / n, dest / "cc-sample" / n)


def mp4(comp: str, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    run([NPX, "remotion", "render", ENTRY, comp, str(out), "--codec=h264", "--crf=16", "--log=error", *PUBLIC], f"{comp} -> {out.name}")


def still(comp: str, frame: int, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    run([NPX, "remotion", "still", ENTRY, comp, str(out), f"--frame={frame}", "--log=error", *PUBLIC], f"{comp}@{frame} -> {out.name}")


def strip(video: Path, first: int, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    w = 480 if "landscape" in out.name else 270
    vf = f"select='between(n,{first},{first + STRIP_FRAMES - 1})',scale={w}:-1,tile=8x2:padding=6:color=0xFF00FF"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vf", vf, "-frames:v", "1", "-update", "1", str(out)], f"şerit {out.name} @{first}")


def framemd5(p: Path) -> list[str]:
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-map", "0:v", "-f", "framemd5", "-"], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"framemd5 başarısız: {p}\n{r.stderr[-1000:]}")
    return [ln.rsplit(",", 1)[-1].strip() for ln in r.stdout.splitlines() if ln and not ln.startswith("#")]


def render_all(root: Path, pub: Path) -> None:
    det = "--no-determinism" not in sys.argv
    report: dict = {"motion": {}, "stills": {}, "strips": {}}
    probe_json = root / "layout-probe.json"
    print(run(["node", "scripts/cc-layout-probe.mjs", str(pub), str(probe_json), *[c for c, _ in MOTION]], "yerleşim + yazı tipi ölçümü"))
    probe = json.loads(probe_json.read_text(encoding="utf-8"))
    for stale in ("stills", "strips"):
        shutil.rmtree(root / stale, ignore_errors=True)
    for comp, name in MOTION:
        out = root / "motion" / name
        mp4(comp, out)
        entry = {"sha256": sha256(out)}
        if det:
            with tempfile.TemporaryDirectory() as td:
                again = Path(td) / name
                mp4(comp, again)
                a, b = framemd5(out), framemd5(again)
                diff = [i for i, (x, y) in enumerate(zip(a, b)) if x != y]
                entry["determinism"] = {"frames": len(a), "frames_second_run": len(b), "differing_frames": len(diff) + abs(len(a) - len(b)),
                                        "first_diff": diff[:5], "file_sha_equal": sha256(again) == entry["sha256"]}
                print(f"  determinizm: {len(a)} kare, farklı {entry['determinism']['differing_frames']}")
        report["motion"][name] = entry
    for layout, comp in (("vertical", "CCKitGalleryVertical"), ("landscape", "CCKitGalleryLandscape")):
        for i, n in enumerate(NAMES):
            out = root / "stills" / layout / f"{n}.png"
            still(comp, i * BLOCK + 80, out)
            report["stills"][f"{layout}/{n}.png"] = sha256(out)
    for comp, frames in DEMO_STILLS.items():
        folder = "short-demo" if comp == "CCKitShortDemo" else "composition-demo"
        for fr in frames:
            out = root / "stills" / folder / f"f{fr:03d}.png"
            still(comp, fr, out)
            report["stills"][f"{folder}/{out.name}"] = sha256(out)
    for video, name, first in STRIPS:
        if first is None:
            serif = [b for b in probe["CCKitShortDemo"]["blocks"] if b["block"].startswith("SerifEmphasis@")]
            first = serif[0]["first"] + 7
        out = root / "strips" / f"{name}.png"
        strip(root / "motion" / video, first, out)
        report["strips"][out.name] = {"first_frame": first, "frames": STRIP_FRAMES, "sha256": sha256(out)}
    (root / "determinism.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    bad = [k for k, v in report["motion"].items() if v.get("determinism", {}).get("differing_frames", 0)]
    print(f"çıktı: {root}")
    if bad:
        sys.exit(f"DETERMİNİZM HATASI: {bad}")


def main() -> None:
    root = media_dir() / "review" / "cost-culture" / "p2b"
    with tempfile.TemporaryDirectory(prefix="cc-public-") as pub:
        stage_public(root / "assets", Path(pub))
        PUBLIC[:] = [f"--public-dir={pub}"]
        render_all(root, Path(pub))


if __name__ == "__main__":
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg yok")
    main()
