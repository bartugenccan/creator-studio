# CC-009 V2 — Paying $16,900 Is the Easy Part

## Hedef ve V1’den değişim

Beyaz kadranlı çelik Daytona üzerinden iki fiyatı ve ABD perakende fiyatından satın alma fırsatının ekonomik değerini anlatan dikey bir mikro-belgesel. İlk karede saat, ortada camın fiziksel mesafesi, finalde yeniden cam. G2’ye bağlı `script.v3.md` dosyasının SHA-256 değeri `state.json` ile eşleşiyor. Mevcut kayıt 0,00’da başlar. Kurgu sürelerini `words.json` belirler.

**karar: Codex / sahne planı.** V1’in hareketli etiketleri, gravür saatleri ve tam ekran metin blokları yerine tam ekran gerçek ürün ve vitrin çekimleri kullan. Ekonomik açıklamayı fotoğraf üzerindeki oran ve kısa bir fiyat karşılaştırması taşır. Kadran → ürün → mekân ölçekleri ve bezel → cam → bilezik kenarı eşleşmeleri, fiyat ile erişim arasındaki ilişkiyi gösterir. Görüntüyü söze göre kes, nefeslerde kareyi tut.

## Sahne ve çekim planı

[scenes.json](scenes.json) sıfır tabanlı, iki ucu dahil kelime indeksleri ve ilk/son kelimenin kaynak zamanlarını içerir. Konuşma boşlukları mevcut planın son karesiyle doldurulur. Kesme sonraki sahnenin ilk kelimesine yapılır. Ekran süreleri saniye, bitişler hariçtir. JSON’daki `on_screen_text` sahne yazılarını gösterir. Kanal açılış imzası 0,00–1,60 arasında ilk planın üstündedir.

| Sahne · kelime aralığı | Konuşma zamanı | Görsel senaryo | Ekran yazısı ve okuma süresi |
|---|---:|---|---|
| S01 · 0–6 | 0,00–2,54 | Beyaz kadranın ekstrem yakın planı. İlk karede çelik ve siyah bezel okunur. Yavaş yaklaşma. | Kanal imzası. |
| S02 · 7–14 | 3,28–6,00 | Kadran merkezi eşleşerek orta ürün planına açılır. Fiyat koyu boşluğa yerleşir. | 3,28–6,58 (3,30 sn) · **US retail · $16,900** / Luxury Bazaar · Sept 2026 (C1). |
| S03 · 15–30 | 6,58–12,12 | Aynı Daytona’nın beyaz kadranına ters açı. ‘Roughly’ ile sabit veri katmanı girer. | 7,46–12,60 (5,14 sn) · **≈2× retail** / Estimated resale value / White dial · 126500LN-0001 / Pre-owned · box & papers / WatchCharts · Nov 2026 (C2). |
| S04 · 31–39 | 12,60–14,94 | Bezel kenarından vitrin camına kes. Geniş çekimde yansımayı ve camın derinliğini tut. | — |
| S05 · 40–54 | 15,62–22,44 | Vitrin camının daha yakın, yumuşak odaklı çekimi üzerinde okunur alıntı. ‘Independently’ başladığında hafif vurgu. | 17,04–22,92 (5,88 sn) · **“…official retailers, who independently manage the allocation of watches to customers.”** / Rolex statement · Sept 2021 / via Time+Tide (C3). |
| S06 · 55–70 | 22,92–29,22 | Camın yanından yavaş kayış ve ‘access’ ile ön kenardan boş sergileme yüzeyine odak. Ekonomik değer cümlesinde hareket söner. | — |
| S07 · 71–87 | 29,54–34,82 | Camın çizgisinden bilezik çizgisine kes. Fotoğrafın boş kenarında ortak başlangıçlı 1 ve yaklaşık 2 uzunlukları. ‘Another’ ile uzun çizginin perakende düzeyini aşan bölümü vurgulanır. | 29,54–35,44 (5,90 sn) · **US retail** / **≈2× retail** / White-dial resale estimate / WatchCharts · Nov 2026 (C1/C2). |
| S08 · 88–94 | 35,44–37,40 | Ürün planı sürerken karşılaştırma çekilir ve kısa uyarı yerini alır. | 35,44–37,90 (2,46 sn) · **Estimate only** / No guaranteed profit (C2). |
| S09 · 95–111 | 37,90–42,56 | Orta ürün planında ilk fiyatı yeniden görürüz. 40,66’da cepheden vitrin camına dön. ‘Chosen’ söylenirken yansımada kal. | 37,90–40,66 (2,76 sn) · **US retail · $16,900** / Luxury Bazaar · Sept 2026 (C1). |

Son planı 43,46’ya kadar tut. Bu kuyruk 42,8176 sn uzunluğundaki anlatım dosyasının ses sonunu da kapsar. Ardından 2 sn kanal kapanışıyla hedef süre yaklaşık 45,46 sn. Kuyruk ve imzalar yeni kelime aralığı oluşturmaz.

## Görsel uygulama ve varlıklar

- **A · Beyaz kadranlı çelik Daytona 126500LN-0001** (S01–S03, S07–S09). Öncelik resmi doğrulanabilir bir fotoğrafta tam kadran, kasa ve bilezik görünümü ile ikinci bir açı. Tek uygun yüksek çözünürlüklü fotoğraf bulunursa kadran ve orta ürün planlarını aynı görüntüden al. Kimlik kontrolü için dosya açıklamasını ve ürün detaylarını birlikte incele, beyaz kadran ve tam referans belirsizse dosyayı ele. Kapak için de A’dan güvenli alana oturan orta kadraj ayır. Commons araştırması kategori düzeyinde; elde seçilmiş Daytona dosyası yok. [CC-009 V2 varlık araştırması](/inputs/CC-009-V2-asset-research.md)
- **B · Gerçek, tabelasız cam vitrin veya sergileme yüzeyi** (S04–S06, S09). Geniş, yan ve cephe kadrajı, cam yansıması ve boş sergileme yüzeyi ara. Tek yüksek çözünürlüklü kaydın farklı kadrajları yeterliyse onu kullan. Künye etiketi **temsili görüntü**. Satış, seçim anı, kuyruk, kilit veya müşteri canlandırması kullanma; çekim mekânını Rolex mağazası olarak tanımlama.
- **İsteğe bağlı gerçek doku.** A ve B planı karşılıyorsa arşiv gerekmiyor. Ek plan gerekirse yalnız S06 içinde kısa, sessiz bir **temsili görüntü** olarak 1949 mekanizma detayını dene. Rolex üretimi çağrışımı yapan kesimden kaçın. Pexels 12560234/12560255/6811913 yalnız S06 için markasız, modeli ayırt edilemeyen detay adayı. 6230464, altın saat, deri kayışlı saat ve Submariner bu planın ürün çekimlerinden çıkarıldı. [Prelinger arşivi](https://archive.org/details/HowaWatc1949) · [Pexels lisansı](https://www.pexels.com/license/)
- **Künye hazırlığı.** Aday seçildiğinde varlık sayfası, yazar, dosya adı, lisans ve sürümü, erişim tarihi, yapılan kadraj/renk düzeni ve sahne kodlarını kaydet. Commons CC BY ve BY-SA için atfı, lisans bağlantısını, değişiklik bildirimini ve geçerli paylaşım koşullarını dosya bazında karşıla. Marka yalnız ürünün editoryal teşhisinde görünsün. INA, The Watch Library Foundation, Rolex basın görselleri, üçüncü taraf marka paketleri ve YouTube belgeselleri bu seçim dışında. [Proje görüntü hakları](/studio/CLAUDE.md)
- **Görünüm.** 1080×1920, 30 fps. İçerik güvenli alanı x=72–930 ve y=240–1500. Soğuk çelik ve nötr gölgeler çekimleri birleştirir; metinde paper/ink paleti, Plex Mono fiyat ve kaynak, Instrument Serif alıntı. Lime yalnız S07’de makas vurgusunda. Noktasal karartmayla yazıyı ayır, satır sonlarını sabitle, fiyatları saydırma. Kaynak ve ana metni aynı anda mobil boyutta kontrol et. Gömülü anlatım altyazısı yerine kitteki harici altyazı akışını kullan. [Format kiti](/studio/channels/cost-culture/FORMAT_KIT.md) · [Sahne kiti](/studio/channels/cost-culture/SCENE_KIT.md)

## Ses

Mevcut `audio/post/narration.wav` 0,00’dan girer. Kayda ve kelime zamanına müdahale etme. Mevcut 48 sn `audio/music/ink-pad-dmin.wav` yatağını konuşmanın altında düşük ve sabit tut, S08’de daha da indir ve kapanış imzası boyunca bitişe sönümle. S04’te 12,60 cam eşleşmesinde çok düşük `audio/sfx/glass-slide.wav` denenebilir. ‘So’ maskeleniyorsa yalnız müzik ve anlatım kullan. Görüntülerin kendi sesi kapalı. Miks kontrolünde repliklerin anlaşılırlığını, kuyrukta ani kesilme olup olmadığını ve kanalın önceki −14 LUFS / −1 dBTP hedefini kontrol et. [/review/inventory.json](/review/inventory.json) · [V1 ses tasarımı](../sound-design-plan.md)

## Kanıt sınırları ve açık riskler

- **karar: Codex / kanıt kapsamı.** C1 için $16,900 ABD perakende etiketi, C2 için tarihli ve beyaz kadrana özgü yaklaşık oran, C3 için Eylül 2021 açıklamasından birebir kesit. Kesin ikinci el fiyatı güvenilir biçimde yeniden üretilemedi. Araştırma CSV’lerindeki $37,061, +119%, Pepsi geçmiş serisi, bekleme ve üretim sayıları bu anlatının ekran verisine girmez. Karşılaştırma grafiği defterdeki yaklaşık oranı gösterir. Güncel tahsis politikası, sıra kriteri veya garantili kâr ima eden görsel kullanılmaz. ABD perakende rakamının geçerliliği 1 Ocak 2027 sonrası yayında yeniden kontrol edilir. [İddia defteri](../claim-ledger.md) · [Kaynak listesi](../sources.csv)
- **Açık medya engeli.** /review envanterinde V1’in kod tabanlı görsel plakası ve önizleme kaydı listeleniyor. Gerçek ürün ve vitrin medyası listelenmiyor. A ve B’nin kullanılabilir fiziksel dosyaları ve dosya bazında hak bilgileri hazır olmadan tam V2 kurgu doğrulanamaz. Tek uygun A fotoğrafı ölçek çeşitliliğini karşılayabilir. Uygun A veya B bulunamazsa ilgili çekim engelini bildir ve grafik ağırlıklı ikameye dönme. V1 karşılaştırması storyboard ve yönetmen notlarına dayanır. [V1 storyboard](../storyboard.md) · [V1 yönetmen notları](../director-notes.md)
- **Önizleme kontrolü.** Gerçek çıktıdaki ilk kareyi, S03 tahmin etiketini, S05 alıntısını, S07 ortak başlangıç ve fark vurgusunu, S09 yansımasını telefon boyutunda incele. Tam hızda bir sesli izlemede kesme/vurgu eşleşmesini ve fiyat satırlarının okuma süresini kontrol et. Bu iş plan ve sahne zamanlarıyla sınırlı. Harici servis tüketimi bu çalışma için 0 USD / 0 kredi.

## Entegrasyon kontrolü

**karar: Codex / entegrasyon.** Görüntü, metin ve ses ipuçları aynı kare yuvarlama kuralını kullanır. S07 grafiğinin altı karelik çıkışı S08 sınırında tamamlanır. Böylece kaynak satırı illüstrasyon künyesiyle üst üste gelmez ve S08 uyarısı tam sahne süresini kullanır. 0,5 sn kapanış geçişi gövdenin sonuna bindirilir. Müzik son karede sıfıra iner.

[çalıştırıldı] 112 kelime için sahne sınırları, 1364 karelik kompozisyon, önizleme kareleri, yerel modül ve font yolları ile üç ses yolu kontrol edildi. Ses dosyaları envanterde mevcut. Metin ve kaynak satırlarının birlikte tam görünür kaldığı süre 1,80–5,23 sn. Windows hattında tip denetimi, render, mobil okunabilirlik ve ses seviyesi ölçümü bekliyor. Gerçek ürün ve vitrin görüntüsü eksikliği sürüyor.
