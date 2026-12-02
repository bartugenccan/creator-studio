# CC-009 plaka ↔ kit blokları sözleşmesi (video-editor için)

Kompozisyon: `CC009Plates` (`CC009Plates.tsx`), 1080×1920, 30 fps. Props `{ words: Word[]; tailSeconds: number }`, varsayılan tail `CC009_DEFAULT_TAIL = 0.9`.
Süre `totalFrames(words, tail, fps)` → tail 0.9'da **1304 kare** (42.56 + 0.9 sn). SHORT_CLOSE eklenmez.
EP çıktısı: `motion/cc009-plates.mp4` → CCNarratedShort'ta tam boy MediaFill (`scrim: 'none'`, `push: 0`). Sahne `texture` **verilmez**: plaka kendi gren/vinyetini taşır (ink: grain 0.05, vignette 0.3; S05 paper: 0.06 / 0.18).

Kurallar:
- Plakada başlık/anlatım metni ve rakam yoktur. Tek metin S08–S09'daki "≈" (RatioTags `labels.between`, `data-cc-tok`).
- Kelime **70** ("value.", 29.14–29.22) halüsinasyondur. Plaka ona bağlanmaz (`cueL` 70'te hata fırlatır). Bloklar da bağlanmamalı.
- Kesmeler her sahnenin ilk kelimesinin başındadır (`cueFrame`).
- S05 dışındaki tüm içerik bloklarında `backdrop: 'none'` kullanılır. Plaka, blokların düşeceği bandı boş bırakır.
- Kit blokları SafeBox'ta **dikey ortalanır**. Aşağıdaki metin bantları 132 px display / 1.02 satır yüksekliği varsayımıyla yapılmış **tahminlerdir**. Ölçüm `cc-layout-probe` ile yapılmalı.
- Plakadaki tek lime: S07–S08'deki RatioTags fark parçası (kare 842 → ~1002). Bu pencerede üstteki bloklarda lime olmamalı: S07 DepthHeadline'da lime vurgu yok, S08 "another" altı çizgisi ~1009'da başlar.

| Sahne | Kelimeler | Kareler | Plaka hareket fikri |
|---|---|---|---|
| S01 | 0–6 | 0–98 | bölünme: tek etiket "two"da ikiye ayrılır |
| S02 | 7–14 | 98–197 | ağırlık: düşen PriceTag ipi saati çeker |
| S03 | 15–30 | 197–378 | 2× büyüme, sonra üst banda çekilme |
| S04 | 31–39 | 378–469 | vitrin camı: katmanlı paralaks + %5 itme |
| S05 | 40–54 | 469–688 | belge (plaka yalnız kâğıt) |
| S06 | 55–63 | 688–793 | ağırlıklı para inişi, cam kapalı |
| S07 | 64–69 (70 yok) | 793–886 | cam kayar, fark lime dolar |
| S08 | 71–87 | 886–1063 | kopma + taşıyıcı kayması, "≈", kontur saat çizilir |
| S09 | 88–94 | 1063–1137 | A01 çıkar, kontur saate %8 makro itme |
| S10 | 95–102 | 1137–1220 | S02 yerleşimine dönüş, delik etrafında %3 itme |
| S11 | 103–END | 1220–1304 | simetrik, durağan, kapalı vitrin |

S07–S09 tek bir `Sequence`'tır (793–1137). Sınırlar 71 ve 88 kelimelerinde, içten bağlanır.

---

## S01 · 0–98

**Plaka bölgeleri.** Saat (A01) sağ üsttedir: merkez (620, 480), R 150, 12 solda, kurma kolu y≈294'te. Kordon y ~417–543 bandında yatay uzanır, kilit x≈845–950'dedir. Etiketler (A02, W 140) kilitten iple asılıdır: üst kenar y 880, alt ~1055. Önce tek etiket x 780'de durur. "two" (5, kare 56) karesinde enter boyunca A x 700'e, B x 860'a ayrılır (SpeedBlur). Etiketler ipin doğrultusuna yarı yarıya yatar. Sahne boyunca saat merkezli %4 itme vardır.
**Boş bölgeler.** İmza (CCShortOpen) x 72–450, y 240–328. Sol alt metin bandı x 72–~730, y 680–1030. İpler kicker bandını yalnız x ≥ ~790'da keser.
**Bloklar.** Storyboard'daki S01 `DepthHeadline`: `layout: 'stack'`, span {0, 6}, `backdrop: 'none'`. Metin sola yaslı ve x ≤ ~730'da kalmalı.
**Anahtar kareler.** 1.0 sn / **30** (tek etiket). 2.4 sn / **72** (ayrılmış, ipler gergin).

## S02 · 98–197

**Plaka bölgeleri.** Saat yataydır: merkez (600, 440), R 100, kurma kolu tepesi y≈314. Kordon kadrajı iki yandan keser. Sol kordonun alt kenarından (~(379, 476)) inen ip, kit PriceTag'in deliğine bağlanır. İpin ucu `geom.priceTagHole(drop)` ile PriceTag düşüş formülünü kare kare izler. Etiket düşerken saat 3 kare gecikmeyle sağ üstten (26, −12 px) yerine oturur (SpeedBlur): ağırlık çekişi. Düşüş 98–112 arasıdır, saat 115'te durur.
**Boş bölgeler.** Üst şerit y 240–300. PriceTag kolonu x 91–911, y ~576–1165. Alt şerit y 1400–1500.
**Bloklar.**
- `PriceTag` value 16900, decimals 0, currency "$", caption "US retail", claimId C1, **`landAtWord: 11`**, span {7, 14}, `backdrop: 'none'`.
- **`product` VERİLMEZ.** Storyboard "product = A01" diyor, ama saati plaka çiziyor. Ürün verilirse kolon düzeni değişir (gap 32 + Cutout) ve ip deliği kaçırır.
- `SourceStamp` strip C1: "US retail · Sept 2026 · via Luxury Bazaar".
**Anahtar kareler.** 4.2 sn / **126** (etiket inmiş, ip gergin). 6.2 sn / **186**.

## S03 · 197–378

**Plaka bölgeleri.** Kit `RatioTags` plakanın içinde çizilir: slotsuz, ratio 2, showSplit false, exitFade false. Ortak askı (rail) dünya y 542'de, etiketler y 595–895'tedir. B, "double" (18, kare 235) karesinde 0.8 sn'de 1195'e uzar. Askının ortası dikey bir iple saatin kordon kilidine bağlıdır. Saat kasası kadraj dışında, üsttedir.
- Giriş (197–207): taşıyıcı 90 px aşağı iner (arrive + SpeedBlur).
- 273 (= "estimated" (23) − 0.25 sn) → 288: taşıyıcı 0.44 ölçeğe küçülür, askı y 292'ye çıkar. Etiketler x ~366–636, y ~315–579 arasına girer. Sonra 6 px yavaş kayma sürer.
**Boş bölgeler.** 197–273 arasında yalnız üst şerit boştur (etiketler ortadadır; bu aralıkta içerik bloğu koyma). 288'den sonra y 600–1500 boştur.
**Bloklar.**
- `DataCard`: value 2, prefix "≈", suffix "×", unit "retail", label "Estimated resale value · white dial · pre-owned", source "WatchCharts, Nov 2026 · estimate, not a sale price", claimId C2, `hold: true`, `backdrop: 'none'`.
- Zaman: **{ start: 281, end: 378 }** kare (= span {23, 30}). Tahmini bant ~616–1124.
- S03'te strip önerilmez: askı y 292, strip bandının (240–290) hemen altındadır. Strip gerekirse ip x 501'de bandı keser.
**Anahtar kareler.** 7.5 sn / **225** (iki eşit etiket). 10.5 sn / **315** (küçük taşıyıcı + DataCard).

## S04 · 378–469

**Plaka bölgeleri.** Katmanlı vitrin (PlaneStack y, drive 0 → −24 px):
- duvar + spot (derinlik 0.35);
- kadife yastık, dik saat (merkez (400, 1330), R 56) ve ipe bağlı yaslanmış etiket (W 80, delik (515, 1340)) (derinlik 0.7);
- cam + dikmeler + kaide + tezgâh (derinlik 1.4, SpeedBlur).

(501, 1390) etrafında %5 itme uygulanır. Cam kenarı sahne sonunda x **98 / 904**'e oturur: S05 kâğıt kenarıyla eşleşen kesme.
**Boş bölgeler.** Orta bant y 520–1215. Saat üstü ≥ 1246. Yansımalar yalnız cam kenarlarında (x < ~170, x > ~830).
**Bloklar.** `SerifEmphasis`:
- lead "So why doesn't everyone\njust pay the", word "first", tail " price?";
- align center, `leadAt: 31`, `wordAt: 38`, `tailAt: 39`;
- span {31, 39}, `backdrop: 'none'`.
**Anahtar kareler.** 14.6 sn / **438**. 15.5 sn / **465** (cam kenarı ~98/904).

## S05 · 469–688

**Plaka.** Yalnız paper zemin + paper baskı dokusu, çizim yok.
**Bloklar.** `DocumentHighlight` (storyboard satırı birebir: docTitle "Rolex statement · Sept 2021 · via Time+Tide", 3 satır, highlight line 1, claimId C3) **kendi kâğıt zeminiyle plakayı tümüyle örter**. `backdrop: 'none'` verilmez; varsayılan zemin kullanılır. Highlight kelimesi 47 ("independently", kare 569).
- Kâğıt kenarının x 98–904 olması S04/S06 cam kenarıyla eşleşmeyi sağlar. Farklıysa kesme yine çalışır, yalnız eşleşme zayıflar.
**Anahtar kare.** 20.0 sn / **600**.

## S06 · 688–793

**Plaka bölgeleri.** Tezgâh hizasında kapalı vitrin: cam x **98–904** (S05'ten geri eşleşme), y 260–1440, yan dikmeler. Tezgâh y 1440'tan aşağıdadır.
- Camın arkasında, sol altta: yastık, dik saat (merkez (255, 1330), R 62, üstü y≈1237) ve küçük etiket.
- Camın **önünde** para destesi (A04) iner: x 560–906, taban 1468. 735'ten 745'e 120 px iner (arrive + dikey SpeedBlur), opaklık ilk %40'ta açılır.
- **Temas karesi 745** = "money" (60) kelimesinin BİTİŞİ (24.82 sn).
- Temas gölgesi tezgâhta sabittir, deste yaklaştıkça koyulaşır.
- Kamera sabit, cam hiç açılmaz.
**Boş bölgeler.** Orta bant y 520–1215. Deste en üstte y ~1204'e kadar çıkar, yalnız iniş başında ve bulanık.
**Bloklar.** `SerifEmphasis`:
- lead "Having enough money\ndoesn't guarantee", word "access.";
- **`leadAt: 58`** ("Having"; anlatım 55–57'de "In other words," diye başlar), `wordAt: 63`;
- span {55, 63} (lead 58'de görünür), `backdrop: 'none'`.
**Anahtar kareler.** 24.3 sn / **729** (deste yok). 25.2 sn / **756** (inmiş, gölge tam).

## S07 · 793–886 (S07–S09 aynı plaka)

**Plaka bölgeleri.**
- İlk karede S06 camı aynı konumdadır (x 98–904). 796–808 arasında sola 1000 px kayıp çekilir (camera + SpeedBlur).
- Arkada 0.6 ölçekli RatioTags vardır (slotsuz, ratio 2, showDetach): askı y 1090, etiketler y ~1122–1302, B ~1482'ye kadar uzanır.
- A01 solda A etiketinin yanındadır: merkez (170, 1203), R 80, 12 solda.
- "economic" (68, kare **842**): fark parçası 0.4 sn'de lime dolar (kit gap).
**Boş bölgeler.** y 690–1075 (DepthHeadline). Saat kurma kolu y ≥ 1104.
**Bloklar.** `DepthHeadline` `layout: 'stack'`: "And that access has" / "economic value.". Serif, **lime vurgu yok** (plaka lime'ı 842'den itibaren ekranda). Span {64, 69}; **70'e bağlanmaz**, blok en geç kare 886'da biter. `backdrop: 'none'`.
**Anahtar kareler.** 26.67 sn / **800** (cam kayarken). 28.8 sn / **864** (lime dolmuş).

## S08 · 886–1063

**Plaka bölgeleri.**
- "gap" (74, kare **915**): parça kopar ve A'nın yanına asılır (kit detach, 0.6 sn). Aynı karede taşıyıcı 0.6 sn'de askı y 1090 → **1282**'ye kayar. Parça ekranda neredeyse aynı yükseklikte kalır, B kadrajdan çıkar.
- Son yerleşim: A x 317–461, parça x 541–685, y ~1314–1494. "≈" A ile parça arasındadır (~72 px, ash değil paper, `data-cc-tok`), detach'in son %40'ında açılır.
- A01 merkezi (170, 1395).
- 990–1002: parça kontura döner (kit outline, `"another"(84) − 0.4 sn − 1 kare`). Lime, "another" altı çizgisi başlamadan biter.
- "another" (84, kare **1003**): kontur Daytona (A05) 1.0 sn'de kasa → çerçeve → alt kadranlar → kordon sırasıyla çizilir. Merkez (830, 1395), R 80, ash çizgi.
**Boş bölgeler.** y 455–1285 (SerifEmphasis, tahmini 6 satır). Alt nesneler y ≥ 1296.
**Bloklar.**
- `SerifEmphasis`: lead "On paper, the gap is roughly\nenough to buy", word "another", tail " Daytona.", `wordAt: 84`, `tailAt: 85`, `backdrop: 'none'`.
- **`leadAt` verilmemeli**: lead, anlatımdaki 75–78'i ("between those two prices") atlıyor; `leadAt` k→leadAt+k ardışık eşler ve kayar. Ya `leadAt`'sız bırakılır (yedek zamanlama) ya da lead metni EP kararıyla anlatıma eşitlenir.
- Span {71, 87}.
- `SourceStamp` strip C2: "Estimate · WatchCharts, Nov 2026".
**Anahtar kareler.** 31.2 sn / **936** (kopmuş, "≈" görünür). 34.6 sn / **1038** (kontur saat çizilmiş).

## S09 · 1063–1137

**Plaka bölgeleri.** "That's" (88, kare 1063): A01 0.5 sn'de 360 px sola, kadraj dışına çıkar (SpeedBlur). Aynı anda kontur saat merkezli (830, 1395) %8 makro itme sahne sonuna kadar sürer. A etiketi, "≈" ve kontur parça kalır.
**Boş bölgeler.** y 520–1215.
**Bloklar.**
- `SerifEmphasis`: lead "That's an", word "estimate,", tail "\nnot a guaranteed profit.", `leadAt: 88`, `wordAt: 90`, `tailAt: 91`, span {88, 94}, `backdrop: 'none'`.
- Strip C2 S08'den sürer.
**Anahtar kare.** 37.0 sn / **1110**.

## S10 · 1137–1220

**Plaka bölgeleri.** S02 yerleşiminin aynısıdır. Saat durgundur (çekiş yok). İp yine PriceTag deliğine bağlıdır. Delik etrafında (≈(256, 802)) %3 itme yapılır: ip ucu kit etiketinde sabit kalır.
**Boş bölgeler.** S02 ile aynı. Alt şerit y 1400–1500 KineticCaption içindir.
**Bloklar.**
- `PriceTag`: value 16900, decimals 0, "$", caption "US retail", C1, `hold: true`, span {95, 102}, `backdrop: 'none'`.
- **`product`, `landAtWord` ve `revealSeconds` VERİLMEZ.** Kit `hold`'da da düşüş animasyonunu oynatır, iniş varsayılan 0.8 sn'dir. Plaka ipi bu varsayımla hesaplar; başka değer verilirse ip kopar.
- `KineticCaption` position `lower`, span {95, 102}, odak yok.
- Strip C1, S02 ile aynı metin.
**Anahtar kare.** 39.8 sn / **1194**.

## S11 · 1220–1304

**Plaka bölgeleri.** Önden, x 501'e simetrik kapalı vitrin:
- dikmeler x 96–124 / 878–906;
- korniş y 250–286, cam x 124–878 × 286–1470, kaide 1470–1510, tezgâh altta;
- yastıkta yatay saat: merkez (501, 1300), R 64, kurma kolu tepesi y≈1221;
- saatin altında ipte etiket: W 72, y ~1377–1467.

Tamamen durağandır (84 kare < 3 sn).
**Boş bölgeler.** y 590–1150.
**Bloklar.** `SerifEmphasis`: lead "The hard part is being", word "chosen", tail "\nto pay it.", `leadAt: 103`, `wordAt: 108`, `tailAt: 109`, span {103, 'END'}, `backdrop: 'none'`.
**Anahtar kare.** 42.0 sn / **1260**.

---

## Kit geometrisine bağımlılık

`scenes/geom.ts` iki kit bloğunun geometrisini kopyalar:
- **PriceTag:** vertical, w 820, h 0.56w, delik, köken '12% 50%', düşüş formülü, kolon = etiket + 56 + tek satır h2 caption.
- **RatioTags:** W = round(858 · 0.28), G, pah, askı, SafeBox ortalaması.

Kit bu bloklarda geometri ya da zamanlama değiştirirse S02/S10 ipi ve S03/S07 hizası kayar, plaka yeniden işlenmelidir. PriceTag caption iki satıra düşerse delik ~37 px yukarı kayar.
