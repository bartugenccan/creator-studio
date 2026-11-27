---
name: video-quality-control
description: Creator Studio video QC standardı — cs qc ölçümleri (ffprobe export ayarları, blackdetect, silencedetect, ebur128, faststart), CRITICAL/HIGH/MEDIUM/INFO eşikleri, qc-report.md frontmatter'ı ve G4'e bağlanışı, ölçüm dışı elle kontrol listesi. quality-control kullanır; EP G4 öncesi buna göre denetler.
---

# video-quality-control

Sahibi: **quality-control**. Ölçümü EP alır: `npm run cs -- qc <id>` (aşama ≥19; kare sayfaları varsayılan, `--no-sheets` kapatır) → `MEDIA_DIR/.../qc/measurements.json` ve kare sayfaları `MEDIA_DIR/.../qc/sheets/` (`sheet-NN.jpg`, `sheets.md`, `sheets.json`). Eşik tablosu ve G4 koşulları: `docs/edit-plan.md` § QC.

## Ölçülenler
| Ölçüm | Araç | Hedef |
|---|---|---|
| Video codec/profil/pix_fmt/çözünürlük/fps | ffprobe | h264 High, yuv420p, 1920×1080, 30 |
| Ses codec/profil/örnekleme/kanal/bit hızı | ffprobe | AAC-LC, 48 kHz, 2, ≥320 kb/sn |
| Faststart | moov/mdat sırası | moov önce |
| Integrated loudness, LRA | ebur128 | −14 LUFS ±1 |
| True peak | ebur128 (peak=true) | ≤ −1.0 dBTP |
| Siyah kare | blackdetect d=0.1 pix_th=0.1 | yok (koyu `color` sahnesi hariç → INFO) |
| Sessizlik | silencedetect −50 dB, ≥1 sn | yok |
| Süre | ffprobe vs edit-plan | ±0.1 sn |

## qc-report.md
```yaml
---
render_sha256: <ölçümdeki sha256>
measurements_sha256: <measurements.json dosyasının sha256'sı>
open_critical: <ölçümdeki değer, aynen>
---
```
Bölümler: **Özet** (geçti/kaldı, sayılar) · **Bulgular** (ölçümdeki her bulgu, şiddet, zaman) · **Kullanıcının elle kontrol edeceği** · **Manifest** (`cs manifest validate` sonucu ya da "doğrulanmadı").

## Kare sayfaları (varsayılan)
- Sahne başına orta kare, 4×4 sayfa; hücre etiketi `#hücre zaman`. `sheets.md` hücre → sahne → görsel tablosudur.
- Sayfalar G4'e bağlı değildir (onay girdisi değil, bakış aracı). Önizleme değişirse yeniden üretilir; `sheets.json` önizleme sha256'sını taşır, eşleşmezse sayfalar eskidir.
- Sayfada görülen sorun (logo/metin çakışması, yanlış klip, siyah ya da boş kare, HUD) `qc-report.md` Bulgular'a hücre ve sahne kimliğiyle yazılır; ölçüm dışı olduğu için şiddeti QC ajanı önerir, `open_critical`'ı değiştirmez.

## Elle kontrol listesi (ölçülemeyen)
- Anlatım ile görüntü uyumu, sahne geçişlerinin zamanlaması.
- Görüntünün iddiayı abartmaması (fragman ≠ oyun içi).
- Ekrandaki metinde yazım/olgu hatası.
- Atıf bloğunun açıklamada yer alacağı.
- `narration-deviations.md`'deki sapmaların kabul edildiği (G3'te).

## Kurallar
- `open_critical` ölçümden aynen alınır; QC ajanı bulguyu düşüremez. G4, `open_critical: 0` ve hash eşleşmesi olmadan verilmez.
- **G4 paketi ölçütü (iyileştirme turu madde 13):** `npm run cs -- g4-ready <id>` çıkış 0 olmadan paket kullanıcıya gösterilmez. Denetler: ölçüm ve kare sayfaları güncel önizlemeye ait, qc-report hash'leri doğru (beklenen `measurements_sha256` çıktıda yazar), CRITICAL yok, kabul edilmemiş HIGH yok, manifest geçerli.
- `accepted_high: [<kod>|<kod>@<at>]` qc-report frontmatter'ındadır. Yalnız EP, kullanıcının o bulgu için açık kabulüyle yazar; QC ajanı yazmaz. `cs gate approve G4` bu listeye bakmaz.
- Retention, izlenme ya da "viral" tahmini yazılmaz.
- Eşikler ilk öneridir (kullanıcı onayı bekliyor); değiştirilmesi `tools/src/qc.ts` + bu skill + `docs/edit-plan.md` birlikte güncellenerek yapılır.
