# /// script
# requires-python = ">=3.11"
# ///
"""Cost & Culture marka varlıklarını render eder ve channels/cost-culture/library.json dizinini (sha256) yeniler.

Çalıştırma (repo kökünden):
    uv run --script channels/cost-culture/brand/render_assets.py            # hepsi
    uv run --script channels/cost-culture/brand/render_assets.py ccprofile  # yalnız verilen kimlikler

Çıktı: MEDIA_DIR/library/cost-culture/brand/{stills,motion}/ (repo dışında). Önce build_brand.py çalışmış olmalı
(geometry.json). Georgia font dosyası hiçbir çıktıya kopyalanmaz; render'lar yalnız geometry.json çizgisini kullanır.

Yol güvenliği (CLAUDE.md § Yollar): MEDIA_DIR tanımsızsa, repo ile aynı/iç içeyse, vault içindeyse ya da
D:/creator-studio-media (veya altı) ise durur.
"""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
REMOTION = ROOT / "remotion"
LIB_JSON = ROOT / "channels" / "cost-culture" / "library.json"
TOKENS = json.loads((ROOT / "channels" / "cost-culture" / "brand-tokens.json").read_text(encoding="utf-8"))
VAULT = Path(r"C:\Users\bartu\Desktop\personal\workflowsetup")
FORBIDDEN = Path(r"D:\creator-studio-media")
ENTRY = "src/cost-culture/index.ts"
LICENSE = "kendi üretimimiz; yazı tipleri OFL-1.1 (Space Grotesk, Instrument Serif, IBM Plex Mono); sembol/logotype `&`'si Georgia Italic glif çizgisi (vektör; font dosyası dağıtılmaz — lisans belirsizliği brand-tokens.json symbol.license_uncertainty)"

# id, tür, yol, kompozisyon, props, kare (still) / codec (motion), rol
ITEMS: list[dict] = [
    {"id": "ccprofile", "kind": "still", "path": "brand/stills/CCProfile.png", "comp": "CCProfile", "props": {"variant": "primary", "circleGuide": False}, "role": "YouTube profil görseli 800×800, birincil"},
    {"id": "ccprofile-inverse", "kind": "still", "path": "brand/stills/CCProfile-inverse.png", "comp": "CCProfile", "props": {"variant": "inverse", "circleGuide": False}, "role": "profil görseli, ters varyant (yedek)"},
    {"id": "ccprofile-circle-guide", "kind": "still", "path": "brand/stills/CCProfile-circle-guide.png", "comp": "CCProfile", "props": {"variant": "primary", "circleGuide": True}, "role": "profil daire kırpma kılavuzu (yüklenmez)"},
    {"id": "ccwatermark", "kind": "still", "path": "brand/stills/CCWatermark.png", "comp": "CCWatermark", "role": "YouTube filigranı 150×150"},
    {"id": "ccbanner", "kind": "still", "path": "brand/stills/CCBanner.png", "comp": "CCBanner", "props": {"guides": False}, "role": "YouTube kanal kapağı 2560×1440"},
    {"id": "ccbanner-guides", "kind": "still", "path": "brand/stills/CCBanner-guides.png", "comp": "CCBanner", "props": {"guides": True}, "role": "kapak güvenli alan kılavuzu (yüklenmez)"},
    {"id": "ccbrandboard", "kind": "still", "path": "brand/stills/CCBrandBoard.png", "comp": "CCBrandBoard", "role": "marka panosu (P2a, onaylı)"},
    {"id": "ccsymbolreview", "kind": "still", "path": "brand/stills/CCSymbolReview.png", "comp": "CCSymbolReview", "role": "sembol + slogan onay sayfası (arşiv)"},
    {"id": "ccendcard-f599", "kind": "still", "path": "brand/stills/CCEndCard-f599.png", "comp": "CCEndCard", "props": {"guides": False}, "frame": 599, "role": "bitiş ekranı son kare"},
    {"id": "ccendcard-f599-guides", "kind": "still", "path": "brand/stills/CCEndCard-f599-guides.png", "comp": "CCEndCard", "props": {"guides": True}, "frame": 599, "role": "bitiş ekranı öğe yerleri kılavuzu (yüklenmez)"},
    {"id": "ccshortopen-f30", "kind": "still", "path": "brand/stills/CCShortOpen-f30.png", "comp": "CCShortOpen", "props": {"backdrop": True, "surface": "ink"}, "frame": 30, "role": "Short açılış imzası, bekleme karesi (önizleme zemini)"},
    {"id": "ccshortclose-f59", "kind": "still", "path": "brand/stills/CCShortClose-f59.png", "comp": "CCShortClose", "frame": 59, "role": "Short kapanış son kare"},
    {"id": "ccendcard", "kind": "motion", "path": "brand/motion/CCEndCard.mp4", "comp": "CCEndCard", "props": {"guides": False}, "codec": "h264", "role": "uzun video bitiş ekranı, 20 sn, 1920×1080"},
    {"id": "ccshortclose", "kind": "motion", "path": "brand/motion/CCShortClose.mp4", "comp": "CCShortClose", "codec": "h264", "role": "Short kapanışı, 2 sn, 1080×1920"},
    {"id": "ccshortopen", "kind": "motion", "path": "brand/motion/CCShortOpen.mov", "comp": "CCShortOpen", "props": {"backdrop": False, "surface": "ink"}, "codec": "prores4444", "role": "Short açılış imzası, ink sahne üstü bindirme, 1,6 sn, ProRes 4444 alfa — ilk içerik sahnesiyle 0. karede başlar"},
    {"id": "ccshortopen-paper", "kind": "motion", "path": "brand/motion/CCShortOpen-paper.mov", "comp": "CCShortOpen", "props": {"backdrop": False, "surface": "paper"}, "codec": "prores4444", "role": "Short açılış imzası, paper sahne üstü bindirme, 1,6 sn, ProRes 4444 alfa"},
]
RETIRED = {"ccshortopen-f23"}  # eski açılış (0,8 sn bağımsız künye) — yerini ccshortopen-f30 aldı


def media_dir() -> Path:
    raw = os.environ.get("MEDIA_DIR")
    if not raw:
        env = ROOT / ".env"
        if env.exists():
            for line in env.read_text(encoding="utf-8").splitlines():
                if line.startswith("MEDIA_DIR="):
                    raw = line.split("=", 1)[1].strip().strip('"')
    if not raw:
        sys.exit("MEDIA_DIR tanımsız")
    m = Path(raw).resolve()
    repo = ROOT.resolve()

    def inside(a: Path, b: Path) -> bool:
        return a == b or b in a.parents

    if inside(m, repo) or inside(repo, m):
        sys.exit(f"MEDIA_DIR repo ile iç içe: {m}")
    if inside(m, VAULT.resolve()):
        sys.exit(f"MEDIA_DIR vault içinde: {m}")
    if inside(m, FORBIDDEN):
        sys.exit(f"MEDIA_DIR yasak yolda: {m}")
    return m


def render(item: dict, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    npx = "npx.cmd" if os.name == "nt" else "npx"
    props = ["--props", json.dumps(item["props"])] if item.get("props") else []
    if item["kind"] == "still":
        cmd = [npx, "remotion", "still", ENTRY, item["comp"], str(out), f"--frame={item.get('frame', 0)}", *props]
    else:
        codec = item["codec"]
        extra = (["--codec=prores", "--prores-profile=4444", "--pixel-format=yuva444p10le", "--image-format=png"]
                 if codec == "prores4444" else ["--codec=h264", "--crf=16"])
        cmd = [npx, "remotion", "render", ENTRY, item["comp"], str(out), *extra, *props]
    print("·", item["id"], flush=True)
    r = subprocess.run(cmd, cwd=REMOTION, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        sys.exit(f"render başarısız: {item['id']}\n{r.stdout[-2000:]}\n{r.stderr[-2000:]}")


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> None:
    lib_root = media_dir() / "library" / "cost-culture"
    wanted = set(sys.argv[1:])
    unknown = wanted - {i["id"] for i in ITEMS}
    if unknown:
        sys.exit(f"bilinmeyen kimlik: {sorted(unknown)}")
    for item in ITEMS:
        if not wanted or item["id"] in wanted:
            render(item, lib_root / item["path"])

    lib = json.loads(LIB_JSON.read_text(encoding="utf-8"))
    entries = []
    for item in sorted(ITEMS, key=lambda i: (i["kind"] != "motion", i["id"])):
        p = lib_root / item["path"]
        if not p.exists():
            sys.exit(f"dosya yok (render edilmedi): {p}")
        entries.append({"id": item["id"], "kind": item["kind"], "path": item["path"], "sha256": sha256(p),
                        "role": item["role"], "license": LICENSE,
                        "source": f"remotion/src/cost-culture · {item['comp']} (channels/cost-culture/brand/render_assets.py)"})
    for rid in RETIRED:
        old = lib_root / next((e["path"] for e in lib.get("items", []) if e["id"] == rid), "__none__")
        if old.is_file():
            old.unlink()
            print(f"kaldırıldı: {old}")
    lib["status"] = TOKENS["status"]
    lib["approved_at"] = TOKENS.get("approved_at")
    lib["note"] = ("Kanal düzeyi, videolar arası yeniden kullanılan medya. Dosyalar repo dışında (MEDIA_DIR). Prodüksiyonlar kopya "
                   "alır; kopyanın sha256'sı buradakiyle aynı olmalı. Vektör kaynaklar repoda: channels/cost-culture/brand/svg "
                   "(build_brand.py üretir); raster/hareket: render_assets.py. Görsel onay: kullanıcı 2026-11-29 — hukuki marka "
                   "tescil onayı değildir.")
    lib["items"] = entries
    LIB_JSON.write_text(json.dumps(lib, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"library.json: {len(entries)} öğe")


if __name__ == "__main__":
    main()
