# Storyboard: cc-rolex-waitlist-001 "Paying $16,900 Is the Easy Part"

Senaryo: `script.v3.md` (G2, sha256 `27695ba6…565f`). 1080×1920 · 30 fps · ink zemin (S05 paper) · Direction B "Refined Editorial".

> **Bütün süreler ve saniyeler geçicidir, words.json sonrası kilitlenir.** Tahmin ~150 kelime/dk. Sahneler cümleye bağlıdır. `wN` = senaryodan sayılmış 0 tabanlı kelime sırası (geçici; transkripsiyon bölmesine göre yeniden eşlenir). `at_word` kayıttan sonra words.json indeksine çevrilir.

**Varlık listesi (R4.3; hepsi `own`, motion-graphics çizer, hak sorunu yok):**

| Varlık | Ne | Biçim | Kullanıldığı sahneler |
|---|---|---|---|
| A01 | Çelik Daytona 126500LN, beyaz kadran, 3/4 önden, Oyster bilezik. Direction B gravür taraması; taç logosu ve kadran yazısı yok | saydam PNG/SVG kesit | S01, S02, S03 (üstte kırpık), S04, S08, S10, S11 |
| A02 | Kağıt fiyat etiketi + ip (boş). Retail etiketi ve 2,0× uzun ikiz | SVG | S01–S03, S07–S08 |
| A03 | Yetkili satıcı vitrini: pirinç çerçeve, cam levha, kadife yastık. Tabela/logo yok | tam kare plaka (katmanlı: arka duvar / saat / cam) | S04, S06, S11 |
| A04 | Para destesi (banknot bandı + bozuk para). `05-coin-stack.svg` ailesinden | saydam kesit | S06 |
| A05 | Hayalet Daytona: A01'in yalnız kontur sürümü (ash/paper çizgi, dolgu yok) | SVG | S08, S09 |
| A06 | `RatioTags` animasyon plakası (**YENİ BİLEŞEN**, director-notes Risk 3) | kendi render'ımız, `media[]` video | S01, S03, S07, S08 |
| — | Alıntı kartı | `DocumentHighlight` metin satırları (varlık gerekmez) | S05 |

---

## S01 · §1 Two prices · hook
| Alan | İçerik |
|---|---|
| Anlatım | "This steel Rolex Daytona has two prices." |
| Görüntü | `own`. Ink zemin. A01 Daytona kadrajın orta üçte birinde, kare alanının ≥%40'ı. Bilezik tokasından ince iple tek boş A02 etiketi sarkar. "two"da etiket ikiye ayrılır: aynı etiketin kopyası sağa kayar, iki boş etiket yan yana sallanmadan durur |
| Kamera/hareket | Saatte yavaş itme %4 (`camera`, ease-in-out). Etiket ayrılması 0,333 sn, ease-out, yay yok. Plaka adı: **P-HOOK** |
| Grafik | `DepthHeadline` "Two" / *"prices."* (serif). Nesne: A01 + iki etiket kesiti, anahtar kelimenin `end` ucuna biner. Kicker (Plex Mono): `ROLEX DAYTONA · 126500LN · STEEL`. `CCShortOpen` imzası sol üstte 0. karede, 1,6 sn |
| Ses | Sessiz başlangıç. "two"da kağıt etiketin hafif ayrılma sesi (niyet) |
| Süre | ~2,8 sn (geçici, words.json sonrası kilitlenir) · w0–w6 |
| Geçiş | Sert kesme → S02 (sol etiket devralınır) |
| Yedek | Gerekmez (`own`). `RatioTags` yoksa: P-HOOK'un iki etiketli statik PNG'si, "two"da kesme |

| Koreografi | |
|---|---|
| `beat_id` | b01 |
| `layers[]` | medya (P-HOOK / A06) · başlık (DepthHeadline) · künye (imza) |
| `hero` | Daytona + etiket |
| `enter` | `{role: saat, at_word: w0 "This", dur_s: 0.333}` · `{role: etiket ayrılması, at_word: w5 "two", dur_s: 0.333}` · `{role: başlık, at_word: w5, dur_s: 0.333}` |
| `hold_s` | 1.2 |
| `exit` | kesme |
| `intent` | i01: başlık orta bölgede iner, iniş sonrası kıpırdamaz (stable) |

## S02 · §1 · retail fiyatı
| Alan | İçerik |
|---|---|
| Anlatım | "The first is around seventeen thousand dollars at retail." |
| Görüntü | `own`. S01'in sol etiketi öne gelir ve büyür; A01 saat yanında, etiketin ipine bağlı kalır. Rakam etiketin üstünde doğar (R3.2) |
| Kamera/hareket | Etiket iner (`PriceTag` inişi), sayaç yok. Fiyat "seventeen"de oturur. Saat 0,2 sn gecikmeli takip eder (neden-sonuç: etiket → rakam) |
| Grafik | `PriceTag` value 16900, decimals 0, currency "$", caption **"US retail"**, product = A01, claimId C1 → ekranda "US retail · $16,900". `SourceStamp` strip, claimId C1, metin **"US retail · Sept 2026 · via Luxury Bazaar"** (kullanıcı kararı 2026-12-01; kaynak S2, "As of September 2026"; rolex.com'dan okunmuş gibi gösterilmez) |
| Ses | Fiyat oturduğunda yumuşak tek "tık" (niyet) |
| Süre | ~3,6 sn (geçici, words.json sonrası kilitlenir) · w7–w15 |
| Geçiş | Sert kesme → S03 (etiket devralınır) |
| Yedek | Gerekmez |

| Koreografi | |
|---|---|
| `beat_id` | b02 |
| `layers[]` | veri (PriceTag + A01) · künye (SourceStamp strip) |
| `hero` | `$16,900` etiketi |
| `enter` | `{role: PriceTag, at_word: w7 "The", dur_s: 0.333}` · `landAtWord: w11 "seventeen"` · `{role: SourceStamp, at_word: w11, dur_s: 0.267}` |
| `hold_s` | 2.0 |
| `exit` | kesme |
| `intent` | i02: PriceTag orta bölgede, iniş sonrası sabit, ≥2 sn · i14: künye şeridi sessiz ve okunur (feel; S02, S08–S10 şeritleri için ortak) |

## S03 · §1 · ikinci fiyat (≈2×)
| Alan | İçerik |
|---|---|
| Anlatım | "The second? Roughly double that, based on the estimated resale value of the white-dial version." |
| Görüntü | `own`. Kadrajın üst-orta kısmında iki A02 etiketi aynı yatay askıdan sarkar (A01 bilezik tokası kadrajın üst kenarında kırpık görünür). Sol: retail etiketi, üstünde küçük Plex Mono "$16,900". Sağ: boş ikiz etiket. "The second?"de ikiz etiket 8°'lik dönüşle öne döner. "double"da ikiz etiketin gövdesi **aynı üst kenardan (sıfır) aşağı doğru tam 2,0× boya** uzar; genişlik sabit, tik/ızgara/rakam yok. Plaka: **P-TAGS** |
| Kamera/hareket | Uzama 0,8 sn, ease-in-out (değişimin kendisi anlatılıyor, R6.6 istisnası). Kamera sabit; tek hareketli grup ikiz etiket |
| Grafik | `DataCard` value 2, prefix "≈", suffix "×", unit "retail", label **"Estimated resale value · white dial · pre-owned"**, source **"WatchCharts, Nov 2026 · estimate, not a sale price"**, claimId C2, `hold: true` (sayaç yok). Ekranda: "≈2× retail — estimated resale value, white dial, pre-owned (WatchCharts, Nov 2026)" + "estimate, not a sale price". Lime yalnız "≈2×". $34,866 / $37,061 / $17,966 / model geneli **yok** |
| Ses | "double"da uzamaya eşlik eden kısa, düşük kağıt kayma sesi (niyet) |
| Süre | ~6,3 sn (geçici, words.json sonrası kilitlenir) · w16–w30 |
| Geçiş | Sert kesme → S04 (retail etiketi devralınır) |
| Yedek | `RatioTags` yoksa: P-TAGS'in iki durumlu statik PNG'si (eşit boy → 2,0× boy), "double"da kesme. DataCard aynı kalır |

| Koreografi | |
|---|---|
| `beat_id` | b03 |
| `layers[]` | medya (P-TAGS / A06) · veri (DataCard) |
| `hero` | ikiz etiket + "≈2×" |
| `enter` | `{role: ikiz etiket dönüşü, at_word: w16 "The", dur_s: 0.333}` · `{role: uzama, at_word: w19 "double", dur_s: 0.8}` · `{role: DataCard değeri, at_word: w19, dur_s: 0.333}` · `{role: label + source, at_word: w24 "estimated", dur_s: 0.333}` |
| `hold_s` | 3.0 (ödül anı ≥1 sn tam görünür, R6.8) |
| `exit` | kesme |
| `intent` | i03: DataCard alt bölgede, ≥3 sn sabit · i12: iki etiket oranı 1 : 2,0, sıfırdan, tiksiz (feel) |

## S04 · §2 Access · soru
| Alan | İçerik |
|---|---|
| Anlatım | "So why doesn't everyone just pay the first price?" |
| Görüntü | `own`. A03 vitrin, kadrajın orta-alt kısmı. Kadife yastıkta A01 saat, ipinde S02/S03'ün retail etiketi ("$16,900" küçük Plex Mono). Hepsi kalın camın **arkasında**. Cam yüzeyde gravür yansıma taraması. Plaka: **P-VITRINE (geniş)** |
| Kamera/hareket | Cam arkasındaki etikete yavaş itme %5 (`camera`). İsteğe bağlı: `PlaneStack` 3 katman (arka duvar / saat / cam), aynı yön farklı hız. Anlam: cam ile fiyat arasındaki mesafe = erişim |
| Grafik | `SerifEmphasis` lead "So why doesn't everyone\njust pay the", word **"first"**, tail " price?" · align center · üst bölge. Lime çizgi "first" altında |
| Ses | Ortam: boş butik sessizliği; camda tek hafif yansıma tınısı (niyet) |
| Süre | ~3,6 sn (geçici, words.json sonrası kilitlenir) · w31–w39 |
| Geçiş | Eşleşme kesmesi → S05: cam levhanın dikdörtgeni alıntı sayfasının dikdörtgenine oturur |
| Yedek | Gerekmez. PlaneStack yoksa MediaFill push 0.05 |

| Koreografi | |
|---|---|
| `beat_id` | b04 |
| `layers[]` | medya (P-VITRINE) · başlık (SerifEmphasis) |
| `hero` | camın arkasındaki retail etiketi |
| `enter` | `{role: SerifEmphasis lead, at_word: w31 "So", dur_s: 0.333}` · `{role: vurgu, at_word: w38 "first", dur_s: 0.267}` |
| `hold_s` | 1.0 |
| `exit` | kesme (eşleşme) |
| `intent` | i04: "first" vurgusu kelimesinde görünür, başlık üst bölgede sabit |

## S05 · §2 · Rolex alıntı kartı
| Alan | İçerik |
|---|---|
| Anlatım | "In 2021, Rolex said its official retailers independently manage the allocation of watches to customers." |
| Görüntü | `own` (paper yüzey). Vitrin camının dikdörtgeni krem kağıt bir sayfaya dönüşür: pirinç çerçeve sayfanın ince kenar çizgisi olur. Sayfada birebir alıntı. Plaka yok; blok kendi zeminini boyar |
| Kamera/hareket | DocumentHighlight'ın yavaş yaklaşması. Fosforlu kalem "independently"de 0,6–0,8 sn'de çizilir |
| Grafik | `DocumentHighlight` docTitle **"Rolex statement · Sept 2021 · via Time+Tide"**, lines (birebir, tırnaklı): `"…official retailers, who` / `independently manage the allocation` / `of watches to customers."` · highlight `{line: 1, phrase: "independently manage the allocation"}` · source "Rolex statement, Sept 2021 (via Time+Tide)" · claimId C3. Lime: paper'da yalnız dolgu bandı (CC-07) |
| Ses | Kağıt sayfa sesi (niyet), fosforlu kalem çiziminde çok hafif sürtünme |
| Süre | ~6,3 sn (geçici, words.json sonrası kilitlenir) · w40–w54 |
| Geçiş | Eşleşme kesmesi → S06: sayfa yeniden cam levhaya döner |
| Yedek | Gerekmez. İsteğe bağlı kullanıcı varlığı: Time+Tide sayfasının kullanıcı ekran görüntüsü (`scan`). Verilmezse metin satırlı kart (varsayılan) |

| Koreografi | |
|---|---|
| `beat_id` | b05 |
| `layers[]` | veri (DocumentHighlight) · künye (docTitle/source içinde) |
| `hero` | vurgulanan ifade |
| `enter` | `{role: sayfa, at_word: w40 "In", dur_s: 0.333}` · `{role: fosforlu kalem, at_word: w47 "independently", dur_s: 0.7}` |
| `hold_s` | 4.0 |
| `exit` | kesme (eşleşme) |
| `intent` | i05: DocumentHighlight orta bölgede, ≥4 sn, sabit |

Not: "independently manage the allocation" satırı (35 karakter) dikey ölçekte tek satıra sığmazsa satır bölünmesi değiştirilir. Vurgu ifadesi tek satırda kalmalı (kit kuralı: ifade satırda birebir). Bu durumda vurgu "manage the allocation" olarak kısaltılabilir; metin değişmez.

## S06 · §2 · para erişim değildir
| Alan | İçerik |
|---|---|
| Anlatım | "In other words, having enough money doesn't guarantee access." |
| Görüntü | `own`. P-VITRINE'e dönüş, **daha yakın ve tezgâh seviyesinde**: ölçek ve açı değişir (R4.1). Camın arkasında saat ve retail etiketi. Camın **önünde**, tezgâhta A04 para destesi. Cam kapalı kalır. Plaka: **P-VITRINE (yakın)** |
| Kamera/hareket | Para destesi "money"de tezgâha oturur (0,333 sn, ease-out). Kamera sabit, tek hareketli grup |
| Grafik | `SerifEmphasis` lead "Having enough money\ndoesn't guarantee", word **"access."**, lime çizgi · orta-alt bölge |
| Ses | Destenin tezgâha konma sesi (yumuşak), ardından sessizlik (niyet) |
| Süre | ~3,9 sn (geçici, words.json sonrası kilitlenir) · w55–w63 |
| Geçiş | Sert kesme → S07 (cam levha devralınır) |
| Yedek | Gerekmez |

| Koreografi | |
|---|---|
| `beat_id` | b06 |
| `layers[]` | medya (P-VITRINE yakın + A04) · başlık (SerifEmphasis) |
| `hero` | "access." vurgusu |
| `enter` | `{role: lead, at_word: w55 "In", dur_s: 0.333}` · `{role: para destesi, at_word: w60 "money", dur_s: 0.333}` · `{role: vurgu, at_word: w63 "access", dur_s: 0.267}` |
| `hold_s` | 1.5 |
| `exit` | kesme |
| `intent` | i06: "access" vurgusu kelimesinde, başlık sabit |

## S07 · §3 The value of access · fark = değer
| Alan | İçerik |
|---|---|
| Anlatım | "And that access has economic value." |
| Görüntü | `own`. S06'nın cam levhası yatay olarak yana kayar (kapı açılır gibi). Arkasından S03'ün iki etiketi çıkar (retail 1,0 · ikiz 2,0). İkiz etiketin retail boyunu aşan alt yarısı **lime dolguyla** dolar: erişimin değeri. Plaka: **P-TAGS (fark)** |
| Kamera/hareket | Cam kayması 0,4 sn (ease-in-out) → 0,5 sn bekleme → lime dolgu 0,4 sn yukarıdan aşağı. Sıra: cam → fark (R6.1) |
| Grafik | `DepthHeadline` layout `stack`: "And that access has" / *"economic value."* (serif, lime'sız; lime fark dolgusunda) · üst bölge |
| Ses | Cam kayma sesi (yumuşak, metalik değil), dolguda sessiz (niyet) |
| Süre | ~2,8 sn (geçici, words.json sonrası kilitlenir) · w64–w69 |
| Geçiş | Sert kesme yok: S08 aynı plakadan devam eder (fark parçası sürekli hareketle kopar) |
| Yedek | `RatioTags` yoksa: P-TAGS'in fark hatch'li statik PNG'si (lime dolgu statik), cam kayması yerine sert kesme |

| Koreografi | |
|---|---|
| `beat_id` | b07 |
| `layers[]` | medya (P-TAGS fark / A06) · başlık (DepthHeadline stack) |
| `hero` | lime fark parçası |
| `enter` | `{role: cam kayması, at_word: w64 "And", dur_s: 0.4}` · `{role: başlık, at_word: w64, dur_s: 0.333}` · `{role: lime dolgu, at_word: w68 "economic", dur_s: 0.4}` |
| `hold_s` | 1.5 |
| `exit` | `persist` değil; aynı medya plakası S08'e süreklilikle devam eder (blok kesilir) |
| `intent` | i07: başlık üst bölgede, iniş sonrası sabit |

## S08 · §3 · fark ≈ bir Daytona daha (kağıt üstünde)
| Alan | İçerik |
|---|---|
| Anlatım | "On paper, the gap between those two prices is roughly enough to buy another Daytona at retail." |
| Görüntü | `own`. "gap"te lime fark parçası ikiz etiketten kopar. Retail etiketinin yanına kayar; boyu retail etiketiyle aynıdır (1,0×), yanında yalnız "≈" işareti var. "another"da parçanın lime'ı söner, ash/paper kontur çizgiye döner. Parça, yanında **yalnız konturla** çizilen ikinci bir Daytona'nın (A05) etiketi olur. Kompozisyon: solda dolu A01 + retail etiketi, sağda kontur A05 + kontur etiket. Plaka: **P-GHOST (geniş)** |
| Kamera/hareket | Parça hareketi 0,6 sn ease-in-out. A05 kontur çizimi 1,0 sn (çizgi açılışı, `camera` değil) "another Daytona"ya oturur. Kamera sabit; aynı anda ≤2 grup |
| Grafik | `SerifEmphasis` lead "On paper, the gap is roughly\nenough to buy", word **"another"**, tail " Daytona." · alt bölge. Lime "another"da; fark parçası o anda lime'ını bırakır. `SourceStamp` strip claimId C2: "Estimate · WatchCharts, Nov 2026" |
| Ses | Parçanın kopmasında kısa kağıt yırtılması değil, "kayma" (niyet). Kontur çiziminde çok hafif kalem sesi |
| Süre | ~7,1 sn (geçici, words.json sonrası kilitlenir) · w70–w86 |
| Geçiş | Sürekli: aynı plaka S09'da makro ölçeğe iter (bilinçli tekrar, ölçek değişimi R4.1/R4.2) |
| Yedek | `RatioTags` yoksa: P-GHOST statik PNG (dolu + kontur saat, iki eşit etiket), "gap"te ve "another"da sert kesme |

Not: SerifEmphasis lead'i anlatımı kısaltır ("between those two prices" ve "at retail" ekranda yok). Ekran metni anlatımın birebir kopyası değildir. Sığarsa tam cümle tercih edilir; sığmazsa bu kısaltma kullanılır (anlam değişmez).

| Koreografi | |
|---|---|
| `beat_id` | b08 |
| `layers[]` | medya (P-GHOST / A06) · başlık (SerifEmphasis) · künye (strip) |
| `hero` | fark parçası → hayalet Daytona |
| `enter` | `{role: lead, at_word: w70 "On", dur_s: 0.333}` · `{role: parça kopar, at_word: w73 "gap", dur_s: 0.6}` · `{role: vurgu, at_word: w83 "another", dur_s: 0.267}` · `{role: A05 kontur, at_word: w83, dur_s: 1.0}` |
| `hold_s` | 2.0 (cümle sonu, hayalet saat tamamlanmış) |
| `exit` | kesme (plaka sürer) |
| `intent` | i08: "another" vurgusu kelimesinde, başlık alt bölgede sabit |

## S09 · §3 · tahmin, kâr değil (anlatımlı, §3 içinde)
| Alan | İçerik |
|---|---|
| Anlatım | "That's an estimate, not a guaranteed profit." |
| Görüntü | `own`. P-GHOST'a **makro** itme: kontur A05 ve kontur etiketi kadrajı doldurur. Saat hiç dolmaz, gölge almaz. Dolu A01 kadrajın solundan çıkar |
| Kamera/hareket | Makro itme %8, ease-in-out (`camera`) — tek kamera hareketi, anlam: tahmine yaklaşmak |
| Grafik | `SerifEmphasis` lead "That's an", word **"estimate,"**, tail "\nnot a guaranteed profit." · orta-alt bölge. `SourceStamp` strip (S08'den süren) claimId C2 |
| Ses | Ses alanı daralır; anlatım tek başına (niyet) |
| Süre | ~3,1 sn (geçici, words.json sonrası kilitlenir) · w87–w93 |
| Geçiş | Sert kesme → S10 (saat ve etikete dönüş) |
| Yedek | Gerekmez |

| Koreografi | |
|---|---|
| `beat_id` | b09 |
| `layers[]` | medya (P-GHOST makro) · başlık (SerifEmphasis) · künye (strip) |
| `hero` | "estimate," vurgusu + kontur saat |
| `enter` | `{role: lead, at_word: w87 "That's", dur_s: 0.333}` · `{role: vurgu, at_word: w89 "estimate", dur_s: 0.267}` |
| `hold_s` | 1.5 |
| `exit` | kesme |
| `intent` | i09: "estimate" vurgusu kelimesinde, başlık sabit |

## S10 · §4 Payoff · kolay kısım
| Alan | İçerik |
|---|---|
| Anlatım | "So paying seventeen thousand is the easy part." |
| Görüntü | `own`. **S02'ye bilinçli dönüş** (R4.1 istisnası, gerekçe: döngüyü kapatmak): aynı A01 saat, aynı retail etiketi, aynı yerleşim. Hayalet saat yok |
| Kamera/hareket | `PriceTag` `hold: true`: iniş ve sayaç yok, fiyat ilk görünür karede nihai. Saatte çok yavaş itme %3 |
| Grafik | `PriceTag` value 16900, caption "US retail", product A01, claimId C1, hold. `KineticCaption` position `lower`, w94–w101, odak yok (lime PriceTag'in son hanesinde). `SourceStamp` strip C1, S02 ile aynı metin |
| Ses | S02'deki "tık"ın daha sessiz yankısı (niyet) |
| Süre | ~3,6 sn (geçici, words.json sonrası kilitlenir) · w94–w101 |
| Geçiş | Sert kesme → S11 (saat ve etiket vitrine döner) |
| Yedek | Gerekmez |

| Koreografi | |
|---|---|
| `beat_id` | b10 |
| `layers[]` | veri (PriceTag + A01) · başlık (KineticCaption lower) · künye (strip) |
| `hero` | `$16,900` etiketi |
| `enter` | `{role: PriceTag, at_word: w94 "So", dur_s: 0}` (hold) · `{role: KineticCaption, at_word: w94, dur_s: 0.267}` |
| `hold_s` | 2.0 |
| `exit` | kesme |
| `intent` | i10: PriceTag orta bölgede, S02 ile aynı yerleşim, sabit · i11: KineticCaption alt bölgede |

## S11 · §4 · seçilmek
| Alan | İçerik |
|---|---|
| Anlatım | "The hard part is being chosen to pay it." |
| Görüntü | `own`. P-VITRINE'e son dönüş, **S04'ten farklı açı (cepheden, simetrik)**: aynı saat ve `$16,900` etiketi camın arkasında, kadrajın ortasında. Fiyat okunur, cam kapalıdır. Döngü: saat + etiket + erişim |
| Kamera/hareket | Kamera sabit (bilinçli tutma, son söz). Tek hareket: vurgu kelimesinin maskeli açılışı |
| Grafik | `SerifEmphasis` lead "The hard part is being", word **"chosen"**, tail "\nto pay it." · üst-orta bölge. Lime "chosen"da |
| Ses | Son kelimeden sonra ~0,9 sn sessiz kuyruk, ardından `CCShortClose` (niyet) |
| Süre | ~3,9 sn + ~0,9 sn kuyruk (geçici, words.json sonrası kilitlenir) · w102–w110 |
| Geçiş | Sert kesme → `CCShortClose` (2 sn, kanal imzası) |
| Yedek | Gerekmez |

| Koreografi | |
|---|---|
| `beat_id` | b11 |
| `layers[]` | medya (P-VITRINE cephe) · başlık (SerifEmphasis) |
| `hero` | "chosen" vurgusu |
| `enter` | `{role: lead, at_word: w102 "The", dur_s: 0.333}` · `{role: vurgu, at_word: w107 "chosen", dur_s: 0.267}` |
| `hold_s` | 1.5 (bilinçli tutma; CC-02 istisnası: son söz) |
| `exit` | kesme → kapanış imzası |
| `intent` | i13: "chosen" vurgusu kelimesinde, başlık orta bölgede sabit |

---

**Plaka sırası (CC-01 kontrolü):** P-HOOK → PriceTag(A01) → P-TAGS → P-VITRINE geniş → sayfa (paper) → P-VITRINE yakın → P-TAGS fark → P-GHOST geniş → P-GHOST makro → PriceTag(A01, dönüş) → P-VITRINE cephe.
- Ardışık aynı plaka yalnız S08 → S09'dadır. Bu bilinçli bir ölçek değişimidir (geniş → makro).
- S02 ile S10 ve S04, S06, S11 tekrarları ardışık değildir; açı ve ölçek değişir.

**Lime bütçesi (karede tek odak):**
| Sahne | Lime odak |
|---|---|
| S01 | yok (imza sayılmaz) |
| S02 | son hane |
| S03 | ≈2× |
| S04 | "first" |
| S05 | dolgu bandı |
| S06 | "access." |
| S07 | fark dolgusu |
| S08 | "another" (fark lime'ını bırakır) |
| S09 | "estimate," |
| S10 | son hane |
| S11 | "chosen" |
