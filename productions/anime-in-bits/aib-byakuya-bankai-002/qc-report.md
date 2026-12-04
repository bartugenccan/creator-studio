---
render_sha256: b8b7e2797c5fe749b35e115bb3925b188a77eeb375ccbdc733c035ea498c9278
measurements_sha256: c569cd064af38cbe411d3e13f3eda3b6c2ef4bdbc3a097ee8847dd83e4d09d26
open_critical: 0
---

# Önizleme kalite kontrolü

## Özet

Teknik QC geçti. CRITICAL 0 · HIGH 0 · MEDIUM 0 · INFO 0. Önizleme ve ölçüm dosyasının SHA-256 değerleri doğrulandı. Sahne ortalarını gösteren 6 kare, 18 bölüm kontrol karesi ve önizlemeden doğrudan alınan 42 kare incelendi. Doğrudan alınan kareler beş sahne sınırının ±3 karesini ve son tutma karesini içeriyor. Hareket karelerden incelendi. **Normal hızda izlenmedi. Ses dinlenmedi, yalnız ölçüldü.**

## Ölçülenler

| Kontrol | Sonuç |
| --- | --- |
| Görüntü | 1080 × 1920, 30 fps, H.264 High, yuv420p |
| Ses | AAC-LC, 48 kHz, stereo, 370774 bit/sn |
| Ses seviyesi | −14,8 LUFS integrated, LRA 3,3 LU, −4,5 dBTP |
| Süre | 61,633 sn, plan 61,624 sn |
| Faststart | Etkin |
| Siyah ve sessiz aralıklar | Eşik üstünde aralık bulunmadı |
| Anlatım | G2 ve G3 kayıtlı. `narration-deviations.md` sıfır sapma gösteriyor. Önizlemeyle aynı hash'i taşıyan `narration-timing-check.json` dört ayrı kaynak örneğinde planlanan ofsetleri doğruluyor (0 / 0,60 / 1,05 / 1,05 sn, korelasyon 1,0). Kurgu planı iki duraklama ekliyor ve müzik izi içermiyor. |

## Bulgular

`qc/measurements.json` bulgu listesi boş. İncelenen beş sahne sınırı çevresinde tek karelik bir sapma ya da boş kare görülmedi. Son tutma karesinde (1848) Byakuya ve çevresindeki parçalar görünür.

## Yaratıcı gözlem (ADVISORY)

- **Hook ve ritüel (1,42 / 13,167 / 14,30 / 17,65 / 18,75 / 20,25 sn)** — Byakuya'nın başı, çenesi ve yakası arasında kısa bir boyun okunuyor. `sheet-01.jpg` #2'de yakın planın gövdesi kayalık zeminin üstünde düz bir yatay çizgiyle sonlanıyor, bu da sprite katmanını belirginleştiriyor. Düşüşün zemin planında 17,65 sn'deki `GROUND.` altyazısı kabzanın ortasından geçiyor ve temas noktasının okunmasını zorlaştırıyor. 18,75 sn'de kabza yerini bir halkaya bırakmış. Daha koyu zeminde beyaz haori seçiliyor.
- **Kılıç sıraları ve parçalar (20,25 / 21,20–21,40 / 23,30 / 25,20 / 27,733 / 31,00 sn)** — İki sıra ortak bir kaçış noktasına doğru küçülüyor. En yakın gümüş ağızlar çerçevenin kenarından taşıyor ve arkadaki sıralarla üst üste geliyor. Kısa sınır şeridinde sıralar yükselirken farklı yüksekliklerde. 31,00 sn yakın planındaki açılı pembe-beyaz parça ve parlak kenarı metal kırığını destekliyor. Geniş plandaki küçük pembe çizgiler tek başına taç yaprak olarak da okunabilir. Bu ayrımı yakın plan taşıyor.
- **Savunma, takip ve el hareketi (40,467 / 44,60 / 48,50 / 51,70 / 55,60 sn)** — `sheet-01.jpg` #4'te kalkan ve iki karakter birbirinden seçiliyor. Erken Ichigo'nun açık renkli giysisi ve geniş kılıcı, sonraki siyah paltosu ve ince siyah kılıcından kolay ayrılıyor. `Later · Ichigo’s Bankai` ve `2× blade speed` üst etiketleri altyazıdan ayrı duruyor. Etiketlerin telefon genişliğinde okunabilirliği ve iki geçişin hız farkı oynatmada kontrol edilmeli.
- **Kapanış (58,10 / 59,133 sn ve kare 1848)** — Açılıştaki tutuşa boş el ile dönülüyor. Son geniş planda parçaların çevrelediği Byakuya koyu arka plandan ayrılıyor. Piksel çizimi ve altyazı biçimi sahneler boyunca tutarlı.

## Kullanıcının elle kontrol edeceği

- 1× hızda kılıcın elden çıkışı, ucu önde zemine girişi, halkanın oluşması, kararma, sıraların derinliğe göre kalkışı ve ilk kırılma arasındaki sırayı ve durakları kontrol et. 17,65 sn çevresinde altyazının kabzayı ne kadar süre örttüğüne bak.
- Telefonda yakın plandaki metal parıltısını, geniş plandaki parçaların siluetini, Ichigo'nun form değişimini ve küçük üst etiketleri kontrol et. Kalkan ve takip sekanslarının akışını, Ichigo'nun kaçışını ve el hareketinden sonraki hız artışını izle. Sahne geçişlerinin sözlerle ilişkisini ve altyazıdaki adların yazımını kontrol et.
- Anlatımın doğal ritmini, özel adların telaffuzunu, iki duraklamayı ve fonda müzik duyulmadığını dinle.

## Manifest

EP'nin `cs manifest validate` sonucu başarılı. Kurgu planındaki altı sahne aynı `own` görüntüyü kullanıyor. Doğrulamada dış klip sayısı 0.
