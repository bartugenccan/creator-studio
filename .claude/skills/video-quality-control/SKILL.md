---
name: video-quality-control
description: Creator Studio video QC standardı — cs qc ölçümleri (ffprobe export ayarları, blackdetect, silencedetect, ebur128, faststart), CRITICAL/HIGH/MEDIUM/INFO eşikleri, qc-report.md frontmatter'ı ve G4'e bağlanışı, ölçüm dışı elle kontrol listesi. quality-control kullanır; EP G4 öncesi buna göre denetler.
---

# video-quality-control

Sahibi: **quality-control**. Ölçümü EP alır: `npm run cs -- qc <id>` (aşama ≥19; kare sayfaları varsayılan, `--no-sheets` kapatır) → `MEDIA_DIR/.../qc/measurements.json` ve kare sayfaları `MEDIA_DIR/.../qc/sheets/` (`sheet-NN.jpg`, `sheets.md`, `sheets.json`). Eşik tablosu ve G4 koşulları: `docs/edit-plan.md` § QC.

**Okuma haritası:** [Motion Playbook](../../../docs/motion-playbook.md) yalnız §13, §14, §15.

**Format bilinçli hedef:** çözünürlük ve fps prodüksiyonun formatından gelir (`tools/src/formats.ts`): uzun video 1920×1080, dikey Short / C&C narrated-short 1080×1920 (30 fps). Aşağıdaki tablodaki 1920×1080 yalnız uzun video içindir.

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

## Görsel QC — `cs qc visual` (Cost & Culture narrated-short; Playbook §13–§14)
- EP çalıştırır: `npm run cs -- qc visual <id>` (aşama ≥19). Prodüksiyonun gerçek scene props'uyla `CCNarratedShort` bütün kareleri layout probe ile render edilir (yalnız `[data-cc-tok]` metin kutuları ölçülür) → `MEDIA_DIR/.../qc/visual.json` (önizleme sha256'sına bağlı). Varsa `motion-intents.json` şemaya göre doğrulanır ve ölçülür.
- **CRITICAL** (G4'ü her zaman durdurur, kabul edilemez): taşma/kırpılma · güvenli alan ya da kare dışı · marka minimumunun altında metin · iki bloğun metin kutusu çakışması (çıkış payı hariç) · `claimId`'siz veri bloğu · ölçülemeyen ya da yerleşimi kayan blok.
- **HIGH** (G4'ü durdurur; kullanıcı kabul edebilir): okuma tabanı (R7.1) · kontrast <4,5:1 · niyet uyuşmazlığı (`intent-timing/region/hold/stable/missing`) · vurgu onset farkı >1 kare.
- **ADVISORY** (`advisory[]`; G4'ü **hiçbir zaman** durdurmaz, `open_critical`/HIGH sayımına girmez): ölü süre >3 sn · kahraman <%40 · medya üstünde ölçülemeyen kontrast · `feel` niyetleri.
- Görsel HIGH kabulü qc-report `accepted_high` listesinde **`visual:<kod>@<at>`** biçimindedir (ör. `visual:contrast@2.5`); ses/teknik QC anahtarlarıyla karışmaz. Yalnız EP, kullanıcının açık kabulüyle yazar.
- `g4-ready` C&C narrated-short'ta `qc/visual.json`'u ister: kayıt yoksa, önizleme sha'sı eşleşmiyorsa, açık CRITICAL ya da kabulsüz HIGH varsa durur; ADVISORY yalnız not olarak yazılır.
- QC ajanı `visual.json` bulgularını qc-report Bulgular'a aynen taşır; ADVISORY'yi yükseltmez, CRITICAL'ı düşürmez. Eşikler `[öneri-denenmemiş]` ve `VISUAL_THRESHOLDS`'ta tek yerdedir.

## Görüntü sinyalleri — `cs qc signals` (ADVISORY; her format)
EP çalıştırır: `npm run cs -- qc signals <id>` (aşama ≥19) → `MEDIA_DIR/.../qc/signals.json`. Tek ffmpeg geçişi, 192 px gri tam-kare ortalaması: **`flash-1f`** (tek karelik yanlış kare/parlama) · **`freeze`** (≥3 sn neredeyse değişmeyen görüntü) · **`frame0-weak`** (kare 0 tek tonlu). Hepsi `advisory[]`'dedir: `open_critical`, HIGH ve `g4-ready`'e **girmez**; mesaj "kasıtlı mı?" sorusudur (bilinçli durağanlık ve sakin sahne hata değildir). Ölçülmeyenler dosyada yazılıdır (küçük alanlı hareket, 2+ kareli parlama, **fotosensitivite testi değildir**, taneli görüntüde donma). Eşikler `[öneri-denenmemiş]`, `SIGNAL_THRESHOLDS`'ta tek yerde. QC ajanı bulguları rapora aynen taşır, yükseltmez.

## Kullanıcı notunu sahneye eşleme — `cs review locate`
Kullanıcı "şu saniyede, şurada" dediğinde EP: `npm run cs -- review locate <id> --at <sn> [--x 0..1 --y 0..1]` (salt okunur). Çıktı kelime, aktif kit blokları, niyet/storyboard kimliği ve kaynak dosya; güven `block`/`scene`/`ambiguous`/`stale`. `ambiguous`ı tahminle çözme, kullanıcıya sor. Yalnız eşlenen kaynak dosya/prop ilgili ajana hedefli iş olarak verilir (tüm videoyu yeniden üretme).

## Şiddete dayalı inceleme sırası (Playbook R15.1)
1. `cs qc` (+ C&C'de `cs qc visual`) — ölçüm. 2. quality-control ajanı — yalnız ölçümleri ve sayfaları okur. 3. Taze göz: EP, videoyu bilmeyen ayrı bir alt ajana yalnız storyboard ve kare sayfalarını verip "yabancı tarifi" yazdırır; tarif storyboard niyetiyle karşılaştırılır (Shorts'ta isteğe bağlı). 4. Kullanıcı normal hızda izler.
Her rapor kullanıcı izleyene kadar **"normal hızda izlenmedi"** beyanını taşır. Kullanıcı geri bildirimi Playbook R15.2 sözlüğüyle somut değişikliğe çevrilir; yalnız işaretlenen sahne değişir.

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
- **Teknik QC ≠ yaratıcı değerlendirme (Playbook R13.2; kullanıcı 2026-12-02):**
  - Rapor iki ayrı başlık taşır: *Ölçülenler* ve *Yaratıcı gözlem (ADVISORY)*. Teknik geçiş yaratıcı başarı olarak sunulmaz; yaratıcı karar kullanıcınındır.
  - Rapor, nasıl bakıldığını açıkça yazar: "hareket yalnız kare şeritlerinden görüldü / normal hızda izlenmedi", "ses dinlenmedi, yalnız ölçüldü". İncelenmeyen hareket ya da ses doğrulanmış gibi yazılmaz.
  - C&C'de yaratıcı çıta, onaylı referanslarla (`cc-proto-ref-quality-bar`, `cc-v4-publish-quality-reference`) yan yana bakılarak tarif edilir; puan ya da kapı değildir.
- Eşikler ilk öneridir (kullanıcı onayı bekliyor); değiştirilmesi `tools/src/qc.ts` + bu skill + `docs/edit-plan.md` birlikte güncellenerek yapılır.
