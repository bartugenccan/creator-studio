---
render_sha256: 93fbf36edfd5fba929727a6f11d4041431417d116d0de65911e954f007572aa0
measurements_sha256: 7902f8db44d85da9005f8ad91b3d17d2183c1fc9b792d47725d45ef327279ab9
open_critical: 0
---

# QC raporu — cc-rolex-waitlist-001 (CC-009)

**Normal hızda izlenmedi.** Bu rapor yalnız `cs qc` ve `cs qc visual` ölçümlerine, senaryo/iddia/kurgu dosyalarına ve iki kare sayfasına (QC `sheet-01.jpg` tek hücre: sahne ortası 22.7 sn; EP'nin `final_tile.png` 10×3 kontak sayfası) dayanır. Ses dinlenmedi.

## Özet

- Önizleme: `render/preview.mp4`, sha256 `93fbf36e…72aa0`, 45.467 sn (edit-plan beklentisi 45.46; fark 0.007 sn, eşik ±0.1), 1080×1920, 30 fps, h264 High yuv420p, faststart var.
- Teknik QC (`measurements.json`): CRITICAL 0 · HIGH 0 · MEDIUM 1 · INFO 0. Siyah kare yok, sessizlik yok.
- Görsel QC (`visual.json`, önizleme sha'sı eşleşiyor): CRITICAL 0 · HIGH 11 (7 `reading-floor`, 4 `intent-region`) · ADVISORY (G4'ü durdurmaz): contrast-unmeasured (çok sayıda, medya üstü metin), dead-time 9 aralık, intent-feel 2 (i12, i14).
- `open_critical: 0` ölçümden aynen alındı (hem `measurements.json` hem `visual.json` 0).
- **G4 durumu:** CRITICAL yok; ancak `cs g4-ready` 11 açık görsel HIGH yüzünden durur. QC ajanı kabul yazmaz (`accepted_high` EP + kullanıcı kabulüyle). Aşağıdaki yargı yalnız öneridir, bulguyu düşürmez.

## Bulgular

### Teknik (ölçüm)
| Şiddet | Kod | Ayrıntı |
|---|---|---|
| MEDIUM | audio-bitrate | AAC-LC 273 kbps (hedef ~384). Loudness −14.0 LUFS (hedef −14 ±1), LRA 2.4, true peak −1.2 dBTP (≤ −1.0) geçti. Kalite etkisi izleyerek/dinleyerek değerlendirilir; G4'ü durdurmaz. |

Ses: 48 kHz, 2 kanal, AAC-LC. Not: ses EP'nin ffmpeg ile `render.ts` mantığını taklit ettiği bir miksajdır (ölçüm sonucu bunu değiştirmez; gerçek `cs render` yolundan farklı olduğu için duyum/ducking elle kontrol edilmeli).

### Görsel — reading-floor (7 HIGH)
Kelime sayısı, görünür süre, gereken süre (ölçümden aynen):

| # | At (sn) | Blok | Görünür | Gereken | Fark | QC ajanı değerlendirmesi |
|---|---|---|---|---|---|---|
| 1 | 4.067 | SourceStamp (S02, "US retail · Sept 2026 · via Luxury Bazaar") | 2.50 | 3.20 | 0.70 | Atıf şeridi; anlatım okumuyor. Anlama için gerekmiyor. Kabul edilebilir öneri. |
| 2 | 9.367 | DataCard (S03, 22 kelime) | 3.23 | 7.10 | 3.87 | **Tek ciddi olan.** İri "≈2× retail" okunur ama küçük satırlar ("Estimated resale value · white dial · pre-owned", "estimate, not a sale price", kaynak) anlatımın cümlesi değil; 3.2 sn'de okunması beklenemez. Dürüstlük kayıtları (tahmin/ikinci el) sesle de söyleniyor ("estimated resale value", S09'da "That's an estimate, not a guaranteed profit"), bu yüzden risk azalıyor. Kullanıcı izleyerek karar vermeli. |
| 3 | 12.6 | SerifEmphasis (S04, 10 kelime) | 3.03 | 3.50 | 0.47 | Metin anlatılan cümlenin kendisi, sesle senkron. Kabul edilebilir öneri. |
| 4 | 15.633 | DocumentHighlight (S05, 28 kelime) | 7.30 | 8.90 | 1.60 | Kart başlığı + birebir alıntı + kaynak. Anlatım alıntıyı sözcüğü sözcüğüne okumuyor (aktarım); vurgulanan "independently manage the allocation" tam görünür. Kabul edilebilir öneri, kullanıcı izlesin. |
| 5 | 35.433 | SerifEmphasis (S09, 8 kelime) | 2.47 | 2.90 | 0.43 | Anlatılan cümle. Kabul edilebilir öneri. |
| 6 | 37.9 | SourceStamp (S10) | 2.77 | 3.20 | 0.43 | Atıf şeridi. Kabul edilebilir öneri. |
| 7 | 40.667 | SerifEmphasis (S11, 10 kelime) | 2.80 | 3.50 | 0.70 | Anlatılan cümle ("The hard part is being chosen to pay it."), sesle senkron. Kabul edilebilir öneri. |

EP'nin "ekrandaki metin anlatılan cümlenin kendisi" gerekçesi 3, 5, 7 (ve kısmen 4) için dosyalarla uyuşuyor (`scene-list.json` lead/word/tail metinleri `script.v3.md` ile aynı). 1, 2, 6 için doğru değil: bunlar atıf/künye metni, anlatım okumuyor; bu yüzden gerekçe "atıf satırı, anlama için zorunlu değil" olmalı, 2 için ayrıca yukarıdaki not geçerli.

### Görsel — intent-region (4 HIGH)
| At (sn) | Niyet | Ölçülen | Beklenen | Değerlendirme |
|---|---|---|---|---|
| 9.367 | i03 DataCard | middle | lower | Kontak sayfasında kart ortada, plakadaki iki etiket üstte; çakışma yok. |
| 12.6 | i04 SerifEmphasis | middle | upper | Metin vitrin plakasının üst yarısında, vitrin/saat altta; çakışma yok. |
| 26.433 | i07 DepthHeadline | middle | upper | Başlık ortada, plakadaki etiketler altta; çakışma yok. |
| 29.533 | i08 SerifEmphasis | middle | lower | Sayfada metin ortada, plaka altta; ancak "buy" ve "Daytona." satırları plakanın etiket/kol çizgisine çok yakın (aşağıya bak). |

Dördü de LAYOUT.md'nin dikey akışındaki gerçek orta bölge ile yaratıcı yönetmenin planlanmış bölgesi arasında fark; ölçülen çakışma (CRITICAL) yok. Öneri: kabul edilebilir. Alternatif temiz yol (kullanıcı uygun görürse): EP `motion-intents.json` bölgelerini gerçek tasarıma çekip `cs qc visual`'ı yeniden çalıştırır (önizleme değişmez); bu eşiği gevşetmek değil niyeti düzeltmektir, ama niyeti sırf geçmek için değiştirmek sayılmasın diye kullanıcı kararı gerekir.

### Görsel — ADVISORY (G4'ü durdurmaz, yükseltilmedi)
- contrast-unmeasured: medya plakası üstündeki bütün metinler (DepthHeadline, PriceTag, SourceStamp, DataCard, SerifEmphasis). Kontrast kullanıcı izlemesiyle değerlendirilir. Kontak sayfasında küçük gri künye/kaynak satırları (DataCard "Source: WatchCharts…", SourceStamp şeritleri) fade-in başında soluk görünüyor.
- dead-time: 0–3.27, 4.07–9.37, 9.37–12.6, 12.6–15.63, 15.63–22.93, 22.93–26.43, 26.43–29.53, 29.53–35.43, 40.67–45.47 sn aralıklarında yeni ekran olayı yok (plaka hareketi sürüyor; blok olayı sayılmıyor).
- intent-feel: i12 (iki etiketin boy oranı tam 1:2.0, ortak üst kenar, tik/rakam yok; RatioTags plaka içinde ölçülemez) ve i14 (künye şeridi sessiz, okunur, kesin ikinci el rakamı yok).
- Niyet özeti: toplam 13, doğrulanan 9, başarısız 4 (yukarıdaki intent-region), feel 2. EP notu: S10 KineticCaption niyeti i11 `$17,000`'ı `claimId`'siz göstereceği için kaldırılmış; `motion-intents.json`'da i11 yok (i13 ve i12/i14 var), tutarlı.

## Kullanıcının elle kontrol edeceği (ölçülemeyen)
1. **DataCard (≈9.4–12.6 sn):** "estimate, not a sale price" ve "white dial · pre-owned" okunabiliyor mu? Gerekirse kart süresi/yerleşimi değişsin ya da HIGH #2 bilinçli kabul edilsin. Kartta kesin rakam yok (yalnız ≈2×); iddia ledger'da C2 (confidence: medium; kesin $34,866 sayfadan doğrudan okunmadı, tek kaynak S8 arama özeti). "≈2×" abartı sayılır mı, kullanıcı karar versin.
2. **S08 (≈29.5–35.4 sn):** "On paper, the gap is roughly enough to buy another Daytona." satırları kontak sayfasında alttaki plaka çizgisi/etiketlerle çok yakın (özellikle "buy" ve "Daytona."); kare kare izleyin, dokunma ya da sıkışma var mı. Ölçüm yalnız metin-metin çakışmasına bakar, plakayı görmez.
3. **PriceTag (≈3–7 sn ve 37.9–40.7 sn):** son "0"ın lime vurgusu istenen mi yoksa hata gibi mi görünüyor. Ölçümde fiyat "$16,90 0" diye bölünmüş metin olarak görünüyor; ekranda sorun yok görünüyor ama animasyonda kontrol edin. EP'nin PriceTag fit düzeltmesi sonrası uzun fiyatın etiketten taşmadığını da izleyin ($16,900 kontak sayfasında sığıyor).
4. **Atıf ve künye:** SourceStamp'ta "via Luxury Bazaar" (S2, gri piyasa bayisi; ticari çıkarı var) ve DocumentHighlight'ta "via Time+Tide" atfı doğru ve istenen biçimde mi. Atıf bloğunun açıklamada yer alacağı (paylaşım metni) ayrıca kontrol edilmeli.
5. **Zamana duyarlılık:** C1 ($16,900) Rolex'in yılbaşı fiyat değişikliğine duyarlı; yayın 1 Oca 2027'den sonraya kalırsa yeniden doğrulanmalı (ledger notu). Rolex birincil sayfası okunmadı.
6. **Ses (dinlenmedi):** anlatım/müzik dengesi, M01 ducking ve rampalar (word 87 → −26 dB, 94 → −6 dB, 111 → −3 dB), SFX X01–X09 zamanlaması ve seviyeleri, sonda 2.9 sn kuyruk + CCShortClose. Miksaj EP'nin ffmpeg kopyasıdır; son `cs render` çıktısıyla aynı olduğu varsayılmamalı.
7. **Anlatım/görüntü uyumu:** ses, ekrandaki blok girişleriyle (ör. 17 000 etiketi, ≈2× kartı, "first", "access.", "another", "estimate,", "chosen") aynı anda mı.
8. **Anlatım sapmaları (G3'te kabul edildiği belirtildi):** `narration-deviations.md` dört satır (eksik 0, fazla 0, tekrar 1, değişik 3): "17 000" ×2 ve "white dial" onaylı kelimelerin yazım farkıdır; idx 70 "value" tekrarı düşük güvenli transkripsiyon halüsinasyonudur, üzerine bir şey işaretlenmemiş (edit-plan'da at_word 70 yok; en yakın X08 word 74). Kabul G3 kaydıdır; QC yeniden yorumlamaz.
9. **Altyazı:** `captions.srt` betik metninden üretildi (`cs captions --script`); videoya gömülü değil (kontak sayfasında altyazı görünmüyor). Yayında ayrı altyazı dosyası kullanılacaksa zamanlamasını bir kez izleyin.
10. **Görsel doğruluk:** plaka illüstrasyonu (saat, etiketler, vitrin, "hayalet Daytona") iddiayı abartmıyor mu; iki etiketin oranı gerçekten 1:2 (i12) mi.

## Manifest
`cs manifest validate` çıktısı istemde verilmedi: **doğrulanmadı**. Edit-plan tek sahne kullanıyor: `visual.type: own`, `motion/cc009-plates.mp4` (kendi üretimi illüstrasyon plakası). Klibin manifestte VERIFIED olup olmadığı bu raporda doğrulanmadı; `cs g4-ready` denetler.

## EP için kısa durum
- CRITICAL 0, HIGH 11 (önerilen yargı: 10 kabul edilebilir, 1 tanesi DataCard kullanıcı izlemesine bağlı), MEDIUM 1.
- G4'ü engelleyen: 11 kabulsüz görsel HIGH (`cs g4-ready` durdurur) ve doldurulması gereken `measurements_sha256`. HIGH'lar kullanıcı kabul etmeden geçmez; `accepted_high` yazılmadı.
