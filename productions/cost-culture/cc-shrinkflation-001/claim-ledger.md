# Claim ledger — cc-shrinkflation-001

<!-- Etiketler: CONFIRMED | STRONGLY SUPPORTED | OBSERVED | INTERPRETATION | SPECULATION
     sources: sources.csv'deki source_id değerleri. Uydurma kaynak/alıntı/istatistik yok.
     S1/S2 içerikleri EP'nin 2026-12-03 okumasından; research-agent sayfaları kendisi açmadı. -->

### C1 — Size changes, price stays
- claim: In the UK statistics office's sample, when a product's size changed, its price typically stayed the same that month.
- label: CONFIRMED
- sources: S2
- supports: ONS, örneklemindeki ürünlerde boyut değişiminin olduğu ay fiyatın çoğunlukla değişmediğini söylüyor.
- confidence: medium
- limitations: Yalnız ONS örneklemi, Birleşik Krallık, 2015–2017. Bugünü ya da tüm piyasayı temsil etmez. "Always" denemez.
- checked_at: 2026-12-03

### C2 — BLS counts less product as a higher price
- claim: In the US CPI, data collectors record when a product's size changes, economists verify it, and the price is converted to price per unit of size, so less product at the same price counts as a price increase.
- label: CONFIRMED
- sources: S1
- supports: BLS: veri toplayıcılar boyut değişimini kaydeder, ekonomistler doğrular, bildirilen boyut için efektif fiyat = toplanan fiyat / boyut. Etki ürüne göre değişir (EP satırları 189–195).
- confidence: high
- limitations: Ayarlama, değişimin kaydedilmesine bağlı. Kaçırılan değişim oranı belirtilmiyor. ABD TÜFE'sine özgü.
- checked_at: 2026-12-03

### C3 — BLS worked example: 64 oz to 60 oz
- claim: BLS's own example: a $5.99 item that shrinks from 64 oz to 60 oz becomes about 6.7% more expensive per ounce.
- label: CONFIRMED
- sources: S1
- supports: BLS örneği: 5,99 $, 64 → 60 oz. Ons başına 0,09359375 $ → 0,09983333 $, (64/60 − 1) × 100 = %6,666…. Aritmetik research-agent tarafından yeniden hesaplandı. Miktar düşüşü %6,25.
- confidence: high
- limitations: BLS'in açıklayıcı örneği. Gerçek bir ürün ya da marka değil, yaygınlık göstermez.
- checked_at: 2026-12-03

### C4 — Illustrative: 10% less is more than 10% pricier
- claim: Illustrative: at a steady $4, a pack going from 400 g to 360 g moves from $1.00 to about $1.11 per 100 g, so 10% less product means about 11.1% more per gram, not 10%.
- label: INTERPRETATION
- sources: S1
- supports: S1'deki fiyat/boyut yöntemi. Rakamlar temsilî. 4/4 = 1,00; 4/3,6 = 1,111…; 400/360 − 1 = %11,1. Genel formül: s oranında miktar düşüşü → 1/(1−s) − 1 birim fiyat artışı.
- confidence: high
- limitations: Varsayımsal örnek. Ekranda "illustrative" etiketi zorunlu. Gerçek ürün, marka ya da fiyat ima edilmez.
- checked_at: 2026-12-03

### C5 — ONS adjusts for size in CPIH
- claim: The UK's Office for National Statistics adjusts its CPIH inflation measure for changes in a product's weight, volume or size.
- label: CONFIRMED
- sources: S2
- supports: ONS kalite ayarlaması ağırlık/hacim/boyut değişimini hesaba katıyor.
- confidence: high
- limitations: 2019 tarihli açıklama, yöntem sonradan değişmiş olabilir. Ayarlamanın büyüklüğünü söylemez.
- checked_at: 2026-12-03

### C6 — BLS: small overall effect, 2015–2019
- claim: When BLS re-ran its numbers for 2015–2019 without these size adjustments, the overall effect on inflation was small, though some food and drink categories showed bigger differences.
- label: CONFIRMED
- sources: S1
- supports: Oca 2015–Ara 2019 karşı-olgusal analiz. Küçülme ve büyüme değişimleri dışarıda tutulunca genel etki küçük, bazı gıda-içecek alt endekslerinde fark daha büyük (EP satırları 301–304).
- confidence: medium
- limitations: Sayısal büyüklük elde yok, rakam gösterilmez. Analiz küçülme ve büyümeyi birlikte kapsıyor. 2015–2019 dışına ve bugüne genellenemez. Evrensel iddia yok.
- checked_at: 2026-12-03

### C7 — Unit price ≠ headline inflation
- claim: One product getting 6–11% pricier per gram is not the same as inflation rising by that much; headline inflation averages thousands of prices.
- label: INTERPRETATION
- sources: S1
- supports: S1: efektif fiyat ürüne göre değişir ve genel endeks etkisi küçük (C6). Tek ürün birim fiyatı ile manşet endeks arasındaki ayrım bundan çıkarılan editoryal yorum.
- confidence: high
- limitations: "Thousands of prices" ifadesi S1'de sayıca doğrulanmadı. Gerekirse "many prices" kullanılmalı. Endeks ağırlıkları kaynakta incelenmedi.
- checked_at: 2026-12-03

### C8 — ONS sample: 206 shrank, 79 grew (optional)
- claim: In ONS's sample, 206 products shrank and 79 grew between September 2015 and June 2017.
- label: CONFIRMED
- sources: S2
- supports: ONS örnekleminde 206 küçülme, 79 büyüme.
- confidence: medium
- limitations: Pazar tahmini değil, yalnız örneklem. Dönem teyidi açık: istemde araştırma dönemi Tem 2015–Haz 2017, bu rakam için Eyl 2015–Haz 2017 (research.md LOW boşluk). İsteğe bağlı, senaryoya gerekmez.
- checked_at: 2026-12-03

### C9 — ONS 2016 food/drink: ~1–2% of tracked items (optional)
- claim: In ONS's 2016 food and drink data, 361 size reductions were recorded, roughly 1 to 2% of tracked items depending on the base used.
- label: CONFIRMED
- sources: S2
- supports: 361 küçülme. Paydaya göre 37.408 takip edilen kalemin yaklaşık %1,0'ı ya da boyutu kayıtlı yaklaşık 17.100 kalemin yaklaşık %2,1'i (research-agent yeniden hesapladı).
- confidence: medium
- limitations: Tekrar eden ürünleri içeriyor, yani 361 benzersiz ürün DEĞİL. Yalnız 2016, gıda-içecek, Birleşik Krallık. Pazar payı değil. İsteğe bağlı.
- checked_at: 2026-12-03

### C10 — Viewer tool: compare price per unit
- claim: The real price is price per gram or ounce: divide the price by the size to compare.
- label: INTERPRETATION
- sources: S1
- supports: S1'deki efektif fiyat = fiyat / boyut yöntemi, tüketici tavsiyesine çevrildi.
- confidence: high
- limitations: Raflarda birim fiyat etiketinin bulunduğunu ya da zorunlu olduğunu desteklemez (research.md MEDIUM boşluk). Ülke kuralı iddiası kurulmaz.
- checked_at: 2026-12-03

### C11 — Chicago ice cream purchases responded more to price
- claim: In a study of household purchases of bulk ice cream in Chicago from 1998 to 2007, estimated demand was more responsive to package price than to package size.
- label: CONFIRMED
- sources: S3
- supports: Yayımlanmış özette paket boyutu esnekliğinin mutlak değeri fiyat esnekliğinin yaklaşık dörtte biri. Anlatım yalnız tepkinin yönünü kıyaslıyor.
- confidence: high
- limitations: Tarama paneline dayalı talep modeli. Tüm alıcılara, dönemlere ya da kategorilere genellenmez. Tüketicilerin neyi fark ettiğini ölçmez. Temsilî 400 g → 360 g paket bu araştırmada gözlenmedi.
- checked_at: 2026-12-03

### C12 — A reason to keep the shelf price steady
- claim: A smaller package can be an easier sell than a higher shelf price when buyers are less responsive to the quantity change.
- label: INTERPRETATION
- sources: S3
- supports: C11'deki göreli talep tepkisinden ve makalenin yönetim çıkarımından türetilen olası teşvik.
- confidence: high
- limitations: Olasılık diliyle anlatılır. Belirli bir şirketin niyetini, gizleme davranışını, satış kaybını veya kârını kanıtlamaz.
- checked_at: 2026-12-03
