---
render_sha256: ed5627534ce96b3d2b8fb0521ee27b754dfe1256695fe888595892defff789a2
measurements_sha256: c5cca56a53a01eae12a2e2b37ed1fc04ae80962dec55c28c90e71707aad51f37
open_critical: 0
---

# QC raporu — gaming-gta6-living-world-001-short01 (türetilmiş dikey tanıtım Short'u, önizleme)

Ölçüm: `qc/measurements.json` (`cs qc`, 2026-11-27T20:10:58Z), dosya `render/preview.mp4`, 35.367 sn, 1061 kare. Bu rapor ilk sürümdür. Bağlam: açık karar 25 (türetilmiş tanıtım Short'u; ebeveynin onaylı anlatım dilimi kelime 0–76; gömülü altyazı açık; G2/G3 ebeveynden feragatle; G4 + kullanıcının G5'i; yükleme private).

**Hash notu:** `measurements_sha256` alanını EP doldurdu (sha256sum, `qc/measurements.json`). Taslağı yazan QC ajanı hash hesaplayamıyordu. `render_sha256` ve `open_critical` ölçüm dosyasından aynen alındı.

**Kaynak ayrımı:** "Bulgular (ölçüm)" tablosu yalnız `measurements.json`'a dayanır. "Kare gözlemleri" bölümü, QC ajanının yalnız durağan karelere bakarak yaptığı gözlemdir: kare sayfası hücre 1 (13.9 sn) ve hücre 2 (31.6 sn), ayrıca EP'nin ek sayfasındaki 5 kare (kare 15, 300, 820, 880, 1000; yaklaşık 0.5, 10.0, 27.3, 29.3, 33.3 sn). QC ajanı videoyu izlemedi, sesi dinlemedi. Kare aralarında olanlar ve ses ölçüm kapsamı dışındadır.

## Özet

Ölçüm sonucu: **CRITICAL 0 · HIGH 1 · MEDIUM 1**. `open_critical: 0` (ölçümden aynen). Eşikler gevşetilmedi, hiçbir bulgunun şiddeti düşürülmedi.

**G4'ü durduran madde:** HIGH `loudness` (−15.5 LUFS). `cs g4-ready`, `accepted_high` içinde kullanıcı kabulü olmadan paketi durdurur. Bu alanı QC ajanı yazmaz; EP yalnız kullanıcının açık kabulüyle ekler. Kullanıcı düzeltme isterse yeni render ve yeni ölçüm gerekir.

Ölçümün geçen kalemleri:
- Süre: 35.367 sn. edit-plan beklentisi 35.38 sn, fark 0.013 sn (±0.1 içinde). Dikey profil üst sınırı olan 60 sn'nin altında.
- Video: h264 High, yuv420p, 1080×1920, 30 fps (8.10 Mb/sn, bilgi).
- Faststart: true.
- Ses biçimi: AAC-LC, 48 kHz, stereo.
- True peak: −3.9 dBTP (sınır ≤ −1.0).
- LRA: 4.9 (ölçüldü; eşiği yok).
- Siyah kare yok. Sessizlik (−50 dB, ≥1 sn) yok.

## Bulgular (ölçüm)

| Şiddet | Kod | Ölçüm | Zaman | Not |
|---|---|---|---|---|
| HIGH | loudness | Tümleşik −15.5 LUFS. Hedef −14 ±1 (−15…−13), hedeften 1.5 LU uzak; 1–2 LU sapma HIGH sayılır. | tüm video | Alt sınırın 0.5 LU altında. Ebeveyn video da aynı audio-post zinciriyle −15.5 LUFS ölçülmüştü; bu, Short'taki bulgunun şiddetini düşürmez. Bulgu olduğu gibi duruyor. |
| MEDIUM | audio-bitrate | 281 kbps (hedef ~384; skill tablosunda ≥320) | tüm video | Ebeveynde 294 kbps idi. |

## Kare gözlemleri (ölçüm dışı; durağan karelerden, ses ve hareket değerlendirilmedi)

Şiddet önerileri QC ajanınındır; `open_critical`'ı değiştirmez.

1. **Atıf satırı:** SCOPE sahnesinde (hücre 1; ~0.5, ~10.0 ve ~27.3 sn kareleri) "u/newmaker--- · r/GTA6unmoderated · Nov 2026" görünüyor. ART_COVER sahnesinde (hücre 2, ~29.3 sn) "Official artwork · Rockstar Games" görünüyor. İkisi de ön plan karesinin hemen üstündeki bulanık bantta, küçük, soluk gri plaka üzerinde. Satırların varlığı görüldü; telefonda okunabilirlikleri [belirsiz] (bkz. elle kontrol listesi).
2. **Dürbün klibi:** 16:9 kare dikey çerçevenin ortasında tam görünüyor; dürbün dairesi kırpılmadan içeride (hücre 1; ~0.5 ve ~10.0 sn). Bu karelerde zoom ya da kırpma yok. ART_COVER'da edit-plan `push: [1, 1.06]` uyguluyor (planlı hafif yaklaşma). v4 §1'deki "full frame, no zoom" kuralı SCOPE içindir; ART_COVER'daki push'un kabulü kullanıcıya kalır.
3. **Klibin kendi arayüzü:** SCOPE kaynağının kendi "ZOOM" göstergesi ve sol üstteki mor çubuk karede görünüyor. İkisi kaynak klibin parçası, montaj eklemedi. Bilgi; kusur sayılmaz.
4. **Altyazı:** Altyazı ön plan karesinin dışında, alttaki bulanık bantta, koyu plaka üzerinde; karelerde okunuyor ("Right after GTA", "clip leaves me with.", "is anyone doing anything?"). Başlık aralığında (kelime 67–76, ~29.3 sn karesi) altyazı yok, yalnız başlık var; `hide_captions` uygulanmış.
5. **Başlık metni:** "WHAT IF GTA 6'S WORLD DOESN'T NEED YOU AT ALL?" Metin v4'te anlatılan cümleyle ("What if GTA 6's world doesn't need you at all?") birebir aynı; yalnız büyük harfle yazılmış. Üst bulanık bantta, art karesinin dışında duruyor.
6. **Bitiş kartı:** ~33.3 sn karesinde siyah zemin üstünde "GTA 6'S NPCS FEEL ALIVE. CAN WE PROVE IT?", "Full video on the channel", "Press Start Theory". Yayınlanan başlık kartta yer alıyor. Kart SCOPE'u örtmüyor: SCOPE 27.9 sn'de bitiyor, kart 31.88 sn'den itibaren ART_COVER sahnesinin üstünde. ART_COVER atıf satırı kart süresince görünmüyor.
7. **Never-list / C70:** Ekran yazıları (başlık, bitiş kartı) ve `captions.srt` metni v4'ün yasak listesindeki ifadelerin ("NPCs remember you", "memory system", "nemesis system", "held a grudge", "NPCs notice snipers", "$2,000", "teleport" vb.) hiçbirini içermiyor. Metin, C69'un onaylı paylaşım cümlesinden ve C70 çizgisindeki sorulardan oluşuyor. "Yaya bir şey fark etti" diye ima eden bir cümle yok. Bu kontrol `script.v4.md` yorum satırlarına ve görünen metinlere dayanır; `claim-ledger.md` satır satır yeniden doğrulanmadı.
8. **Siyah/boş kare, logo çakışması:** Bakılan karelerde yok. Yalnız 7 kareye bakıldı; ölçüm de siyah kare saptamadı.

Bu gözlemlerin hiçbiri CRITICAL, HIGH ya da MEDIUM önerisi gerektirmiyor.

## Kullanıcının elle kontrol edeceği

Ölçüm dışı, QC ajanının doğrulayamadığı noktalar (izlerken bakılmalı):
- Sesin kulakla dengesi: müzik yatağı (C01, −18 dB) ile anlatım dengeli mi, başlık stingi (C03, kelime 67) anlatımı bastırıyor mu, gömülü altyazı anlatımla zamanında mı. [belirsiz]
- Kare aralarındaki hareket: dürbün klibinin akışı, SCOPE→ART_COVER geçişi (~27.9 sn), ART_COVER push'unda titreme olup olmadığı, bitiş kartına geçiş (`leadIn: pause`).
- Atıf satırlarının telefonda okunabilirliği (küçük, soluk gri).
- ART_COVER push'unun (1→1.06) kabulü.
- Anlatım ile görüntünün uyumu; fragman ya da resmi görselin oyun içi görüntü gibi okunmaması (ART_COVER "Official artwork" etiketli).
- Atıf bloğunun (SCOPE kaynağı, ART_COVER resmi görsel) yayın açıklamasında yer alması.
- Ebeveynden devralınan anlatım diliminin (kelime 0–76) kesim noktasının kulağa temiz gelmesi (`cut_end` 32.23 sn).
- `narration-deviations.md` sapmaları ebeveynde G3'te kabul edilmişti. Bu Short'un diliminde yeni bir sapma olmadığını EP beyan eder.

## Manifest

`cs manifest validate` (EP çalıştırdı, 2026-11-27): "manifest geçerli · 2 dış klip (hepsi VERIFIED)". `asset-manifest.csv` dosyasında SCOPE ve ART_COVER satırlarının ikisi de `rights_status: VERIFIED`, `verified_by: user`, `verified_at: 2026-11-25T21:38:20Z` (açık karar 21; ebeveynden türetme, açık karar 25). `edit-plan.json` yalnız bu iki varlığı kullanıyor; manifest dışı klip görülmedi. Müzik ve SFX dosyaları (`bed-a-start.mp3`, `sting-title.mp3`) manifestte yok, çünkü müzik kütüphane/`media` kaydında tutuluyor. Lisansları bu raporda doğrulanmadı.
