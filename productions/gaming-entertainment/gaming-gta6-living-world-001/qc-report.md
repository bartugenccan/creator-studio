---
render_sha256: f84c160f77fefd0403d50f620fc3729bdd9749b15c634932ff0f280fc6779792
measurements_sha256: 15f80c33a9801584e2d9cd212dd7de2d2c62ba3262af5d2c5778cf34d67bc967
open_critical: 0
---

# QC raporu — gaming-gta6-living-world-001 (önizleme, G4 revizyon 3)

Ölçüm: `qc/measurements.json` (`cs qc`, 2026-11-26T15:58:23Z), dosya `render/preview.mp4`, 636.433 sn. Bu rapor önceki sürümü (render ceead02e…) değiştirir; onun hash'leri geçersizdir.

**Hash notu (G4'ü teknik olarak engeller):** `measurements_sha256` alanı DOLDURULMADI. İstem bu hash'i vermedi ve bu ajan dosya hash'i hesaplayamıyor (yalnız okuma/yazma araçları var). Önceki sürümdeki değer (f6f24da9…) eski ölçüme aittir, geçersizdir. EP, `qc/measurements.json` dosyasının sha256'sını hesaplayıp bu alana yazmalı. `render_sha256` ve `open_critical` ölçüm dosyasından aynen alındı.

Kaynak ayrımı: "Bulgular" tablosu ölçümdür (measurements.json). "EP ölçümleri / kare kontrolü" bölümündeki her madde EP'nin kendi ölçümü ya da gözlemidir; measurements.json'da yoktur ve bu ajan tarafından yeniden doğrulanmadı. Bu ajan videoyu izlemedi, sesi dinlemedi, kare incelemedi.

## Özet

Ölçüm sonucu: **CRITICAL 0 · HIGH 1 · MEDIUM 1 · INFO 1**. `open_critical: 0` (ölçümden aynen). Eşikler gevşetilmedi. Ek olarak EP'nin bildirdiği, ölçüm dışı 1 açık görsel not MEDIUM (elle kontrol) olarak aşağıda ayrıca listelendi; ölçüm bulgusu sayısına dahil değildir.

Ölçümün geçen kalemleri:
- Süre 636.433 sn, edit-plan 636.42 (fark 0.013 sn, ±0.1 içinde)
- h264 High, yuv420p, 1920x1080, 30 fps (video 7.83 Mb/sn, bilgi)
- Faststart true
- AAC-LC 48 kHz stereo
- True peak −1.4 dBTP (≤ −1.0)
- Sessizlik (−50 dB, ≥1 sn) yok

## Bulgular (ölçüm)

| Şiddet | Kod | Ölçüm | Zaman | Not |
|---|---|---|---|---|
| HIGH | loudness | tümleşik −15.5 LUFS (hedef −14 ±1, yani −15…−13); LRA 3.4 | tüm video | Alt sınırın 0.5 LU altında. Önceki revizyonla aynı, düzelmedi. Bulgu düşürülmedi. |
| MEDIUM | audio-bitrate | 294 kbps (293.681; hedef ~384, skill tablosu ≥320) | tüm video | Önceki revizyonla aynı. |
| INFO | black-intended | siyah 482.933–484.967 sn (2.03 sn) | 482.93–484.97 | Ölçüm bunu edit-plan'daki koyu renk sahnesi olarak sınıfladı (niyetli). |

## EP ölçümleri / kare kontrolü (measurements.json dışı; EP beyanı)

- Başlık kesimleri: 7 cut_at değerinin tümü (words zamanı 32.449, 91.109, 132.097, 223.158, 317.004, 423.779, 499.154) silencedetect −45 dB ile ölçülen anlatım sessizliklerinin içinde; her iki yanda ≥200 ms pay. Başlıktan sonra artık hece çalmıyor.
- Kare kontrolü (contact sheet): s11 (103.2–114.2 sn), s11b, s13, s39 net, bulanıklık yok, HUD/minimap görünmüyor. s18 yumuşak blur rampası; "REVIEWS" başlığı "came in" sonrası (~177.2 sn) geliyor; s19 ~217.2 sn'de yeniden net. Kapanış: ClosingLine satır 1–2 ART_COVER üzerinde; EndCard "PRESS START THEORY" ~628 sn'ye kadar crossfade ile geliyor.
- Push titremesi (YDIF kare farkı, 960 px luma): s15 ort 0.375 / maks 0.77; s50 0.355 / 0.667; s60 0.674 / 1.48 (EndCard crossfade dahil). Ortalama 1/255 altında, testere dişi sıçraması yok.
- Kapanış müziği: anlatım bitişinden (626.4 sn) sonra momentary loudness −15.8 (628 sn) / −12.8 (629 sn) LUFS, sonra sona fade.
- Gömülü altyazı bilerek kapalı (`burn_captions: false`, E3-a, kullanıcı kararı); YouTube yüklemesi için `captions.srt` (193 cue) var. Kusur sayılmaz.
- Müzik lisansı: kullanıcı 2026-11-26'da tüm müziğin ücretsiz ve atıfsız olduğunu bildirdi (sound-design-plan.md / editorial-decisions.md'de kayıtlı). Önceki revizyondaki "lisans bekleniyor" notu bu beyana dayanarak kapandı; bu ajan lisansı bağımsız doğrulamadı.

Önceki revizyonda açık görülen HUD, oyun altyazısı, VideoTitleCard/logo çakışması gibi maddelerin bu render'daki durumu için istem EP kanıtı vermedi (yalnız s11, s11b, s13, s39'da HUD yok denildi). Diğer sahnelerde (ör. s12, s49, s50) durum bu ajan tarafından teyit edilmedi; kullanıcı kontrol etmeli.

## Açık görsel not (EP gözlemi; MEDIUM, elle kontrol)

- **MEDIUM — ClosingLine okunabilirliği (~618–627 sn):** metin ART_COVER üzerinde doğrudan GTA logosunun üstünde, arkasında plaka yok; okunabilirlik azalıyor. Ölçüm bulgusu değildir, CRITICAL değildir; kabul ya da düzeltme kararı kullanıcı ve EP'nindir.

## Kullanıcının elle kontrol edeceği

Ölçüm dışı, bu ajanın doğrulayamadığı:
- ClosingLine okunabilirliği (~618–627 sn) kabulü ya da düzeltmesi.
- Kullanıcının 10 G4 notunun görüntüde gerçekten uygulandığı (özellikle s18 blur/"REVIEWS" zamanlaması, s19 dönüşü, başlık kesimlerinin kulakla duyulur temizliği).
- Önceki revizyondan gelen, bu istemde yeniden teyit edilmeyen görsel maddeler: oyun HUD'u (s12, s49), oyun altyazısı (s50), VideoTitleCard (~0:36) logo çakışması, s37 renk saçağı (kaynak özelliği), s05–s58 arası 2.64 sn S40 tekrarı.
- Anlatım ile görüntü uyumu ve sahne geçişlerinin zamanlaması.
- Görüntünün iddiayı abartmaması: oyun içi görüntü / Reddit klipleri "kanıt" olarak sunuluyorsa EvidenceBoard'daki "Said / Seen / Can't prove" ayrımı doğru mu.
- Ekrandaki metinde yazım/olgu hatası.
- Atıf bloğunun (ör. "Gameplay · Fox - No Copyright Gameplay") yayın açıklamasında yer alacağı.
- `narration-deviations.md`'deki sapmaların G3'te kabul edildiği.
- Loudness (−15.5 LUFS) ve ses bit hızı (294 kbps) bulgularının kabulü ya da yeniden ses işleme kararı.
- Kapanış müziğinin −12.8 LUFS momentary tepesinin (629 sn) kabulü.

## Manifest

`cs manifest validate` çıktısı bu istemde verilmedi; bu render için **doğrulanmadı**. Önceki revizyonda `asset-manifest.csv` satırlarının (S40, N1, N2, SCOPE, BAR, ART_COVER, ART_ROOFTOP) `VERIFIED`, `verified_by: user` olduğu görülmüştü; bu revizyonda yeniden okunmadı ve yeni render'da manifest dışı kaynak kullanılıp kullanılmadığı kontrol edilmedi. EP G4 öncesi `cs manifest validate` çalıştırmalı.
