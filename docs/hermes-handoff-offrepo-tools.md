# Hermes el devri — repo dışı araçlar (Earshot, `om beats`, Argo) — 2026-12-02

**Durum: yalnız öneri.** Hermes Agent Setup ayrı projedir; bu belge Hermes'te hiçbir şeyi değiştirmez (canlı gateway, sandbox, `host.json`, `bridge/config.json` dokunulmadı). Uygulamak Hermes sahibinin kararıdır. Kullanıcı kararı (2026-12-02 §8): edinme, varlık çözümleme, host aktarımı ve kurtarma Hermes'tedir; Creator Studio devralmaz.

## Okunan yapı [diskte, salt okunur]
| Parça | Ne yapıyor | Bu araçlar için anlamı |
|---|---|---|
| `bridge/worker.py` | git/ajan/test adımları bwrap hapsinde; `--clearenv`, ağ çoğunlukla `--unshare-net`, yalnız açıkça bağlanan yollar (`--ro-bind`/`--bind`) | Windows'taki uv venv'leri (Earshot, Py 3.12) hapiste görünmez; WSL'de ffmpeg/numpy/node yok (lab ölçümü) |
| `host/studio-host.mjs` | Windows host runner; **sabit eylem kataloğu** (`doctor, ffmpeg_selftest, inventory, typecheck, import_assets, frame_match, stills, render, master, qc, sheet, delivery`); çağıran yalnız kimlik/enum verir, yollar `host.json`'dan türetilir; zaman aşımında süreç ağacı öldürülür | Doğru genişleme yeri burasıdır; genel komut çalıştırma eylemi YOKTUR ve eklenmemelidir |
| `bridge/assets.py` · `bridge/studio.py` `recover_acquisition` · `blocked` | otonom edinme/kurtarma; tükenince `blocked` (README "ENGELLENDİ") | C&C eksik materyal sırası bunu kullanır ([adaptive-creative-direction.md](adaptive-creative-direction.md)) |
| Arama | Hermes kodunda `earshot`, `om`/huashu, `argo` referansı yok | bugün hiçbiri Hermes'ten çağrılamaz |

## Öneri (en küçük)
1. **Earshot → tek sabit host eylemi `sfx_forge`** (genel `tool_run` değil). Girdi yalnız: üretim kimliği, `sound` (allowlist kimliği), `seed`, `name` (slug). Host, `host.json`'a eklenecek tek alan `earshot_py` ile `tools/audio/sfx_forge.py`'yi çağırır; `--out` = üretimin `audio/sfx` klasörü (host türetir). Kapı betiğin içindedir (allowlist + sürüm + üzerine yazmama), Hermes tekrarlamaz. Ağ yok; ortam temiz (`HOME`/`USERPROFILE` geçici). Çıktı: wav + `.sfx.json` sha256'ları `artifact()` ile.
2. **`om beats` → yeni eylem gerekmez.** `cs music align` yalnız beat-haritası JSON'u okur (danışma). Haritayı üreten `om beats` (huashu-motion, ayrı kurulum) gerekiyorsa aynı kalıpla sabit `music_beats` eylemi: girdi yalnız kütüphane `music` kimliği; çıktı JSON. Düşük güvende (<0,3) hizalama önerilmez.
3. **Argo → Hermes'e bağlanmaz.** Ham yakalama kullanıcının/EP'nin kendi makinesinde, betikli Playwright ile kendi uygulamaları için (own-capture); son kurgu Remotion/FFmpeg. Gerekçe: GSAP zorunlu bağımlılık ve lisansı OSI değil (aşağıda), Windows'ta Argo export kırık, zamanlama duvar saatinde.

## Uygulamadan önce Hermes tarafında kontrol
- `doctor` eylemi `earshot_py` varlığını ve `importlib.metadata.version('earshot')` = allowlist sürümünü raporlasın.
- Smoke hattında ffmpeg_selftest kalıbıyla `sfx_forge` için allowlist'teki bir kimlikle iki kez aynı seed → aynı sha256; allowlist dışı kimlik → çıkış 3.
- Gizli bilgi: eylem env'e anahtar taşımaz (`doctor` zaten yalnız ad listeler).

## GSAP lisansı (2026-12-02) [resmi: gsap.com/standard-license]
"Standard 'no charge' license": ticari kullanım ücretsiz ("Commercial usage is covered under the standard license"); lisans Webflow Kullanım Koşulları'na bağlıdır; **yasak kullanım**: Webflow'un görsel animasyon oluşturucusuyla yarışan, kodsuz görsel animasyon araçları. OSI açık kaynak lisansı değildir. Hukuki yorum yapılmaz: ortak üretim hattına (Remotion/`cs`) eklenmedi; yalnız lab'daki Argo denemesinde durur.
