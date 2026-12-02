TEST RENDER — teknik ve yaratıcı QC geçti; insan incelemesi (G4/G5, hak onayı) bekliyor

# cc-rolex-waitlist-001 v3 — son notlar

## Kısa karar

Bu bir **test render**. Yayınlanabilir sonuç değil. `outcome.json` kaydında `publishable: false`, `human_review: pending` yazıyor. Teknik render (`passed`) ve yaratıcı QC (`passed`) geçmiş, gerekli materyal de `ok`. Yine de iki şey yapılmadan yayına çıkamaz: G4/G5 kararları ve kullanılan görsellerin hak onayı. Manifestteki tüm görseller hâlâ `PENDING RIGHTS REVIEW` durumunda.

V2'deki temel sorun bu sürümde giderilmiş. Gerçek fotoğraflar baskın katman olarak kullanılıyor: hook'ta gerçek bir Daytona görünüyor, sonra gerçek mağaza cepheleri geliyor. Kodla çizilen plakalar yalnız fiyat ve alıntı için destek katmanı olarak duruyor. Ancak görsel çeşitlilik düşük. Videonun neredeyse tamamı **yalnız iki fotoğrafla** kurulmuş: Shuntfield'ın Daytona fotoğrafı ve Phillip Pessar'ın Dadeland mağaza fotoğrafı. Araştırma raporunda listelenen mekanizma, saatçi tornası videosu, arşiv filmleri ve Hine fotoğrafları kullanılmamış.

Teknik ölçümler (`/review/qc.json`):
- Süre 44,84 sn; 1080×1920, 30 fps, h264/yuv420p, bt709.
- Ses AAC 48 kHz stereo.
- −13,9 LUFS, true peak −2,2 dBTP.
- Siyah kare tespit edilmedi.

## Görsel ve okuma süresi riskleri

Zamanlar yaklaşık. Kontak sayfasındaki 20 karenin sırasından tahmin edildi (yaklaşık 2,36 sn aralık).

- **≈0:02 ve ≈0:16 — boş paneller.** Alt yarıdaki koyu panel (0:02) ve krem panel (0:16) metin gelmeden boş görünüyor. Hareket hâlinde kısa bir geçişse sorun olmayabilir. Durağan kalıyorsa ölü alan gibi okunur.
- **≈0:05–0:12 ve ≈0:31–0:38 — çok küçük kaynak satırları.** Mono kaynak satırları sayfada çok küçük: "Sept 2026 · via Luxury Bazaar", "WatchCharts · Nov 2026" ve "Photo: … CC BY-SA 4.0". Telefonda okunabilirliği şüpheli. Kaynak gösterimi açısından önemli, boyut kontrol edilmeli.
- **≈0:31–0:38 — çubuk grafik.** Grafikte rakam yok, yalnız beyaz/yeşil çubuklar var. Statik karede "sansürlenmiş metin" gibi görünebilir. Karşılaştırmanın 0:05–0:12'deki $16,900 / ≈2× ile bağlantısı hareket hâlinde kurulmalı.
- **≈0:28–0:31 — kesik logo.** ROLEX tabelası üst kenardan kesik ("RO…"). Vitrine güçlü dijital zoom yapılmış. Yatay kaynak (3214×2410) dikeye kırpıldığı için netlik kaybı olabilir. Ayrıca kesik logo kazara kadraj izlenimi veriyor.
- **≈0:42 — sağdan kesik mağaza.** Mağaza karesi sağdan kesik. Tabela kadrajın sol kenarında yarım kalıyor.
- **≈0:21–0:24 — alıntı kartı.** Rolex alıntısı dört satırlık dar serif bir blok. Okuma süresinin yeterli olup olmadığı karelerden anlaşılmıyor; 2 karede görünüyor, yani kabaca 3–5 sn.
- **Tekrar.** Aynı Daytona fotoğrafı 20 karenin yaklaşık 11'inde, aynı kompozisyonla duruyor. Bu, "premium mikro belgesel" hissini zayıflatıyor.
- **Güvenli alanlar.** Örnek karelerde metinler üst 0–220 ve alt 1600–1920 bölgelerinin dışında görünüyor. Sağ aksiyon rayı ile ≈0:28–0:31'deki tabela/vitrin çakışması cihazda kontrol edilmeli.

## Hak doğrulaması gereken görseller (`asset-manifest.csv`)

Videoda kullanılan görseller (`used=yes`):
1. `n1-rolex-cosmograph-daytona-panda.jpg` — Shuntfield, CC BY-SA 4.0 — `PENDING RIGHTS REVIEW`.
   - ShareAlike koşulu türev esere ne getiriyor, kontrol edilmeli.
   - Saatin gerçek (replica olmayan) ve 126500LN olduğu doğrulanmalı. Görüntüde beyaz kadran ve siyah seramik bezel var, bu tutarlı; ama orijinallik karelerden kanıtlanamaz.
2. `n2-rolex-store-dadeland-mall-july.jpg` — Phillip Pessar, CC BY 2.0 — `PENDING RIGHTS REVIEW`.
   - Atıf yalnız alıntı kartında (≈0:21–0:24) görünüyor. Mağazanın görüldüğü diğer anlarda (≈0:14, 0:26–0:31, 0:42) atıf yok. Atıfın yeterli olup olmadığına (örneğin açıklama metninde verilmesine) karar verilmeli.

Kullanılmayan ama manifestte `PENDING` olanlar:
- `n1-cosmo.jpg`
- `n2-rolex-store-helsinki-12-2018.jpg`
- `n2-hk-cwb-causeway-bay-hysan-aven.jpg`
- `n1-rolex-daytona-126500ln-panda-r.jpg` — dosya adı ve sayfası "Replica" diyor. Videoda kullanılmamış olması doğru; kullanılmamaya devam etmeli.

Ek not: Rolex logosu ve tabelası belirgin şekilde ekranda. Marka/trademark kullanımı hak incelemesinde ayrıca değerlendirilmeli.

## Değerlendiremediklerim

- Videoyu **hareket hâlinde izlemedim**. Yalnız 20 durağan kareye baktım. Şunlar doğrulanmadı: geçişler, kamera hareketleri, zoom netliği, metin animasyonları, metinlerin ekranda kalma süresi, kurgu ritmi.
- **Sesi duymadım.** Seslendirmenin words.json ile senkronu, müzik/SFX dengesi ve anlatım–görüntü eşleşmesi doğrulanmadı. Yalnız ölçülen LUFS ve peak değerlerini aktardım.
- Kapak/thumbnail ve ekrandaki fiyat ve kaynak iddiaları senaryoyla tek tek karşılaştırılmadı.
