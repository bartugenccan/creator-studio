---
script: script.v3.md
script_sha256: 27695ba6cec67aa65ea9d10af6150a4d07784107941f21da7620f576b0b7565f
---

# Yönetmen notları: cc-rolex-waitlist-001 "Paying $16,900 Is the Easy Part"

Format: `narrated-short` · 1080×1920 · 30 fps · İngilizce · Cost & Culture.
Hash kaynağı: EP isteminde sha256 yoktu. Değer `state.json` → `gates.G2.files["script.v3.md"]` kaydından alındı [diskte]. Dosyanın güncel hash'ini yeniden hesaplamadım (Bash yok); EP `cs audit` ile doğrular.

> **Zamanlama uyarısı (her yerde geçerli):** words.json yok. Anlatım sonradan kullanıcının ElevenLabs ses klonuyla üretilecek. Bu belgelerdeki bütün saniyeler ~150 kelime/dk (0,4 sn/kelime + bölüm arası ~0,3–0,4 sn) tahminidir. **Geçici, words.json sonrası kilitlenir.** Sahneler cümleye ve senaryo kelime sırasına (`w0`…`w110`, 0 tabanlı, senaryodan sayıldı) bağlıdır. Transkripsiyon "2021", "white-dial", "doesn't" gibi kelimeleri farklı bölebilir; indeksler kayıttan sonra words.json'a göre yeniden eşlenir.

## Bölüm başlıkları
Short'ta `ChapterCard` ve YouTube bölümü yoktur. Başlıklar belge içi adlardır; Carousel/uzun uyarlama gerekirse kullanılır. Seçimi kullanıcı yapar.

| Bölüm | Başlık | Alternatif |
|---|---|---|
| §1 Two prices | One Daytona, Two Price Tags | The $16,900 Tag and Its Twin |
| §2 Access | Retailers Decide Who Gets One | Behind the Boutique Glass |
| §3 The value of access | Roughly Another Daytona, On Paper | What the Gap Is Worth |
| §4 Payoff | Chosen to Pay $16,900 | Paying Is Easy, Being Chosen Isn't |

## Ton ve tempo
Sakin, kesin ve lüks bir dergi sayfası gibi. Hız sözden gelir, kurgudan gelmez: sahne başına tek bir fikir vardır, kesimler cümle sınırına oturur. Ortalama sahne ~4 sn (geçici). §3'teki uzun cümle (~7 sn) tek bir nesne yolculuğuyla taşınır: fark parçası kopar ve hayalet saate dönüşür. Ödül anları (≈2×, "access.", "chosen") en az 1 sn tam görünür tutulur.

## Görsel dil
- **Kimlik:** BRANDING § Görsel yön + § İllüstrasyon yönü **Direction B "Refined Editorial"** (onaylı). Bütün nesneler Remotion içinde SVG/vektör illüstrasyondur: değişken çizgi kalınlığı, seçici kontur, çelik ve cam için malzemeye özgü tarama, gravür dokusu, kontrollü gölge. Referans: `channels/cost-culture/brand/illustration/reference/02-wristwatch.svg` (genel saat; Daytona'ya uyarlanır, kopyalanmaz) ve `05-coin-stack.svg`.
- **Zemin:** ink (`#141414`). Tek istisna S05 alıntı sayfası (paper). Lime her karede tek odaktır (açılış imzasındaki sembol hariç).
- **Tipografi:** Space Grotesk başlık, Instrument Serif Italic tek vurgu kelimesi, IBM Plex Mono fiyat, künye ve etiket.
- **Asset-first:** önce her sahnenin ana görseli ve kompozisyonu belirlendi (storyboard'da "Görüntü" alanı), hareket sonra geldi.
- **Kahraman nesne (bütün video):** tek bir çelik Rolex Cosmograph Daytona, beyaz kadran, ref. 126500LN, 3/4 önden. Kadranda taç logosu ve yazı çizilmez; saat siluetiyle tanınır: üç alt kadran, takimetre bezeli, Oyster bilezik. Bu yaratıcı bir soyutlamadır (Direction B "yerinde soyutlama"). Hukuki değerlendirme değildir. Siyah kadran hiçbir karede yoktur.
- **Metafor zinciri:** her sahne bir öncekinden bir nesne ya da biçim devralır.
  1. **S01 saat + boş etiket** → etiket ikiye ayrılır (iki fiyat).
  2. **S02 sol etiket** öne gelir, üstüne `$16,900` iner (retail).
  3. **S03 iki etiket** aynı askıdan sarkar. İkincinin gövdesi aynı üst kenardan (sıfır) aşağı doğru 2,0 katına uzar: etiketin kendisi şematik çubuk olur.
  4. **S04 retail etiketi** butik vitrininin camının arkasına geçer (erişim = cam).
  5. **S05 cam levha** aynı dikdörtgenle alıntı sayfasına dönüşür (eşleşme kesmesi): kuralı yazan sayfa.
  6. **S06 sayfa** yeniden cama döner. Önünde para destesi durur, cam kapalı kalır.
  7. **S07 cam kapak** yana kayar, arkasından S03'ün iki etiketi çıkar. İkinci etiketin uzayan kısmı (fark) lime dolar: erişimin değeri.
  8. **S08 lime fark parçası** kopar ve retail etiketin yanına gelir; boyu retail etiketiyle aynıdır (≈1×). Sonra yalnız konturla çizilmiş ikinci bir Daytona'nın etiketi olur ("on paper").
  9. **S09 hayalet saat** hiç dolmaz (tahmin, kâr değil).
  10. **S10 aynı saat + aynı `$16,900` etiketi**, S02 kompozisyonuna bilinçli dönüş.
  11. **S11 saat ve etiket** S04'ün vitrin camının arkasına döner: fiyat görünür, erişim seçime bağlı.
- **Opt-in efektler:** varsayılan olarak hiçbiri kullanılmaz. Yalnız S04'te `PlaneStack` paralaksı **isteğe bağlıdır**: cam ile saat arasındaki derinliği, yani erişim engelini anlatır. Kullanılmazsa `MediaFill` itmesi yeter. Baskı dokusu ve ink-bleed kullanılmaz; doku illüstrasyonların içindedir.
- **AxisRescale kullanılmadı.** Gerekçesi: (1) Bu Short'un mesajı sabit bir 1 : ≈2 ilişkisidir. Eksenin yeniden ölçeklenmesi ilk çubuğu küçültür, ölçüm ve dram izlenimi verir. Bu, kullanıcının "yanıltıcı ölçek yok" kararına ters düşer. (2) Bileşen kitte uygulanmış değil (motion-pattern-catalog: "yalnız CC-009 grafik ihtiyacı doğarsa"). Etiket-çubuk metaforu ihtiyacı yeni bir eksen olmadan karşılıyor.

### SPEC — §1 Two prices (S01–S03)
- **LOOK:** Ink zeminde, gravür taramalı tek çelik Daytona. Bileziğinden ince iple kağıt etiketler sarkar; lüks katalog sayfası sessizliği.
- **Sıfat → sayı:**
  | Sıfat | Sayı |
  |---|---|
  | sakin | giriş 0,333 sn (token varsayılanı) · aynı anda en fazla 1 hareketli grup + kamera |
  | kesin | fiyat inişi sayaçsız; nihai değer anlam kelimesinde oturur, ≥1,5 sn sabit |
  | şematik | etiket oranı tam 1 : 2,0 · ortak üst kenar (sıfır) · tik/ızgara/rakam yok |
- **SHOTS (geçici, words.json sonrası kilitlenir):**
  - `0,0–2,8 sn · S01 · kahraman: saat + boş etiket · "two" kelimesinde etiket ikiye ayrılır · okuma penceresi 1,2 sn`
  - `2,8–6,4 sn · S02 · kahraman: retail etiketi $16,900 · "seventeen"de iner ve kilitlenir · okuma 2,5 sn`
  - `6,4–12,7 sn · S03 · kahraman: ikinci etiket · "double"da 2,0× uzar, "≈2×" lime · okuma ≥3 sn`
- **BANNED:** B-02, B-04, B-06, B-07, CC-01, CC-04, CC-05, CC-06, CC-08.
- **NOT:**
  - Borsa grafiği, yeşil ok, yükselen çizgi, uçuşan dolar işareti olmayacak.
  - İkinci etiket hiçbir karede `$` rakamı taşımayacak.
  - $34,866, $37,061, $17,966 ve model geneli rakamlar ekranda yok.
  - Siyah kadran yok.
  - Etiket boyu hem genişlik hem yükseklik olarak büyütülmez (alan 4× görünür). Yalnız yükseklik 2,0×, genişlik sabit.

### SPEC — §2 Access (S04–S06)
- **LOOK:** Yetkili satıcı vitrini: pirinç çerçeve, kalın cam, kadife yastık. Retail etiketi camın arkasında; alıntı sayfası aynı camın dikdörtgeninden doğar.
- **Sıfat → sayı:**
  | Sıfat | Sayı |
  |---|---|
  | ölçülü | tek kamera hareketi: yavaş itme %4–6, ease-in-out (`camera`) |
  | belgesel | alıntı birebir; fosforlu kalem "independently"de 0,6–0,8 sn'de çizilir; sayfa ≥4 sn ekranda |
  | kapalı | S06'da cam hiç açılmaz; para destesi camın önünde sabit |
- **SHOTS (geçici):**
  - `13,1–16,7 sn · S04 · kahraman: vitrin camı arkasındaki retail etiketi · itme · okuma 2 sn`
  - `16,7–23,0 sn · S05 · kahraman: alıntı sayfası · vurgu "independently manage the allocation" · okuma ≥4 sn`
  - `23,0–26,9 sn · S06 · kahraman: "access." vurgusu + kapalı cam önünde para · okuma ≥1,5 sn`
- **BANNED:** B-01, B-03, B-05, B-06, CC-01, CC-03, CC-04, CC-07, CC-08.
- **NOT:**
  - Gerçek bir mağaza, tabela, yeşil Rolex plaketi ya da logo yok. Kişi, el, yüz, kuyruk ya da "bekleme listesi" defteri yok (X2: resmi liste iddiası kullanılamaz).
  - Alıntı kısaltılmaz ve yeniden yazılmaz. "authorized dealers" tırnağa girmez.
  - Kilit/zincir gibi "kasıtlı kısıtlama" çağrıştıran sembol yok (X1).

### SPEC — §3 The value of access (S07–S09)
- **LOOK:** S03'ün iki etiketi geri döner. Fark kısmı lime dolgudur, kopup kontur çizgili ikinci bir saate dönüşür: değer yalnız "kağıt üstünde".
- **Sıfat → sayı:**
  | Sıfat | Sayı |
  |---|---|
  | nedensel | sıra: cam açılır → fark dolar → fark kopar → hayalet saat çizilir (R6.1), adımlar arası ≥0,5 sn |
  | ihtiyatlı | hayalet saat yalnız kontur (ash/paper çizgi, dolgu yok), hiçbir karede katılaşmaz |
  | ≈ | fark parçasının boyu retail etiketiyle aynı (1,0×). Yanında yalnız "≈" işareti, rakam yok |
- **SHOTS (geçici):**
  - `26,9–29,7 sn · S07 · kahraman: lime fark parçası · cam yana kayar, fark dolar · okuma 1,5 sn`
  - `29,7–36,8 sn · S08 · kahraman: fark parçası → hayalet Daytona · kopar, kayar, saat çizilir · okuma 2 sn (son)`
  - `36,8–39,9 sn · S09 · kahraman: "estimate," vurgusu + hayalet saat makro · itme · okuma ≥1,5 sn`
- **BANNED:** B-02, B-03, B-06, B-07, CC-01, CC-02, CC-06, CC-07, CC-08.
- **NOT:**
  - "Profit", "you'd pocket", "sells for" ekrana yazılmaz.
  - Cebe giren para, kasa, nakit yağmuru, artı işareti yok.
  - Hayalet saat gerçek saat gibi parlatılmaz. "That's an estimate…" ayrı, anlatımsız bir kart değildir; S09 §3'ün içindedir ve anlatımla oynar.

### SPEC — §4 Payoff (S10–S11)
- **LOOK:** Açılıştaki saat ve `$16,900` etiketi aynen döner, sonra yeniden vitrin camının arkasına yerleşir. Döngü kapanır.
- **Sıfat → sayı:**
  | Sıfat | Sayı |
  |---|---|
  | geri dönüş | S10 kompozisyonu S02 ile aynı yerleşim (±0 px); fark yalnız sayaç ve iniş olmaması (`hold`) |
  | son söz | "chosen" ≥1,5 sn tam görünür; ardından ~0,9 sn kuyruk + `CCShortClose` 2 sn |
- **SHOTS (geçici):**
  - `39,9–43,5 sn · S10 · kahraman: aynı saat + $16,900 · hold, alt bindirme metni · okuma 2 sn`
  - `43,5–48,3 sn · S11 · kahraman: "chosen" + camın arkasındaki saat · okuma ≥1,5 sn` → kapanış imzası 2 sn
- **BANNED:** B-04, B-06, CC-01 (S10 dönüşü gerekçeli istisna, R4.1), CC-04, CC-05, CC-08.
- **NOT:**
  - Yeni nesne yok. Kapanışta yalnız bilinen saat, etiket ve cam vardır.
  - Konfeti, parıltı, "seçildin" rozeti ya da onay işareti yok. Seçim tek bir lime serif kelimeyle anlatılır.

## Açılış (ilk 10 sn, geçici)
- **0,0 sn:** Ink zemin, kadrajın orta üçte birinde büyük, gravür taramalı çelik Daytona. Bileziğinden tek boş kağıt etiket sarkar. Sol üstte `CCShortOpen` imzası (1,6 sn) bindirme olarak çalışır; hook gecikmez.
- **~2,0 sn ("two"):** Etiket ikiye ayrılır. "Two prices." başlığı orta bölgede kilitlenir; saat kesiti `DepthHeadline` nesnesi olarak "prices." kelimesinin ucuna biner.
- **~2,8 sn:** Kesme. Sol etiket öne gelir, saat yanında kalır. "seventeen"de `$16,900` iner, üstteki künye şeridi görünür.
- **~6,4 sn:** "The second?" İki etiket aynı askıda yan yana durur, ikinci etiket öne döner.
- **~7,6 sn ("double"):** İkinci etiket aynı üst kenardan aşağı 2,0 katına uzar ve "≈2×" lime yanar.
- **~10 sn:** "Estimated resale value · white dial · pre-owned" etiketi ve "WatchCharts, Nov 2026 · estimate, not a sale price" kaynak satırı okunur durumdadır.

## Riskler
1. **Süre (anlatım <45 sn olabilir):** Metin 111 kelime. 150 kelime/dk'da saf okuma ~44,4 sn, bölüm aralarıyla ~47 sn (geçici). Ses klonu daha hızlı okursa (ör. 165 kelime/dk ≈ 40 sn) anlatım 45 sn tabanının altına düşer. Kuyruk (~0,9 sn) ve `CCShortClose` (2 sn) ile toplam video tahmini ~47–50 sn, ≤60 sınırının içinde. Senaryo değiştirilmez, dolgu önerilmez. Yalnız risk olarak not edildi. Süre words.json ile kesinleşir.
2. **Dış görüntü yok:** bütün çekimler `own`. Hiçbir sahne dış klibe bağlı değil, yedek gerektiren `clip` yok. Kullanıcıdan zorunlu varlık istenmiyor. İsteğe bağlı iki varlık var, ikisi de ekrana girmeyebilir (shot-list notları):
   - (a) 126500LN beyaz kadranın yalnız çizim referansı için fotoğrafı;
   - (b) Time+Tide sayfasının kullanıcı ekran görüntüsü (S05'te `DocumentHighlight scan`). Varsayılan, metin satırlı kendi alıntı kartıdır.
3. **YENİ BİLEŞEN, `RatioTags` (SceneStack bloğu değil, kendi illüstrasyon animasyonu, `media[]` katmanı):** S01, S03, S07 ve S08'deki etiket ayrılması, 2,0× uzama, fark parçasının kopması ve hayalet saatin çizilmesi. Mevcut bloklar yetmez:
   - `PriceTag` tek etiket ve sayısal değer gösterir.
   - `SideBySide` iki değeri ve `ratio`/`diff`'i rakamla yazar; $34,866 ya da ×2,06 ekrana çıkardı, yasak.
   - `PartOfWhole` yüzde yazar.
   - `DataCard` serisi zaman ekseni çağrıştırır.

   Hiçbiri rakamsız, şematik bir 1 : ≈2 oranı çizmez. Yedek (kit-only): aynı kompozisyonların **statik** kendi PNG plakaları `media[]` ile (itme), üstlerinde mevcut bloklar. Sayı ve uyarı metinleri her iki yolda da kit bloklarında kalır (`DataCard`/`PriceTag`/`SourceStamp`; claimId doğrulaması korunur). Animasyon plakası words.json'dan sonra "two" (w5), "double" (w19), "gap" (w73) ve "another" (w83) kelimelerine kare olarak bağlanmalı.
4. **Ekran metni ile senaryo [SCREEN] notu arasındaki fark (karar bekliyor, EP/kullanıcı):** Kullanıcının bu turdaki metni "≈2× retail — estimated resale value, white dial, pre-owned (WatchCharts, Nov 2026)". Senaryonun [SCREEN] notunda ayrıca "126500LN" ve "w/ box & papers" var. Kullanıcı metnini esas aldım. "126500LN"yi S01 künyesine koydum (X6: beyaz kadran rakamı referansla anılır). "box & papers"ı eklemedim. Eklenmesi istenirse DataCard etiketine sığdırma denenir; sığmazsa render "içerik azalt" hatası verir.
5. **C1 birincil kaynak:** `$16,900` rolex.com'dan okunmadı (403). İki bağımsız basın sayfası var. Künye önerim "US retail, 2026 · via Luxury Bazaar"; metni EP seçer. Yayın 1 Oca 2027'den sonraya kalırsa fiyat yeniden kontrol edilir (ledger C1).
6. **Oran çizimi:** 2,0× seçildi. Kaynaklar 2,06× (S8) ve ~2,2× (S2) gösteriyor; 2,0 her ikisinin altında, ihtiyatlı yuvarlamadır ve "≈2×" etiketiyle tutarlıdır. Fark parçası 1,0× çizilir (gerçek ≈1,06×). Bu "roughly enough" ile uyumlu.
7. **Marka benzerliği:** Daytona siluet olarak tanınır. Kadranda Rolex taç logosu ya da yazısı çizilmez. Bu yaratıcı bir tercihtir, hak ya da hukuk değerlendirmesi değildir. Kullanıcı farklı isterse karar onundur.
8. **Lime bütçesi:** S07'de lime fark dolgusunda olduğu için başlık lime'sız (`DepthHeadline` stack). S10'da lime `PriceTag`'in son hanesinde olduğu için alt bindirmede odak kelime yok. Uygulamada ikinci lime çıkarsa birini kaldırın.
9. **motion-intents.json'da `at_word` yok:** words.json olmadığından kelime indeksi bilerek yazılmadı. Tahmini indeksler QC'de sahte HIGH üretirdi. Ölçülebilir alanlar şimdilik `region`, `hold_s`, `stable` ve `emphasis`. words.json sonrası `at_word` eklenir.
10. **Ses:** `library.json`'da müzik ya da SFX yok. Sahnelerdeki ses notları yalnız niyettir, sound-designer ayrıntılandırır. Ücretli ElevenLabs SFX gerekirse kullanıcının açık onayı gerekir.

## Kullanıcı kararları (2026-12-01, EP işledi)
Aşağıdakiler yukarıdaki açık soruları kapatır ve Riskler 2(a), 3, 4 ve 5'in önüne geçer.
- **Ekran metni:** "w/ box & papers" ve "126500LN" ana ekran metninde yok. Ekranda yalnız "≈2× retail — estimated resale value, white dial, pre-owned (WatchCharts, Nov 2026)" ve "estimate, not a sale price" bulunur (S03, storyboard ile aynı). "Pre-owned, with box & papers" koşulu kaynak notunda kalır: ledger C2, sources.csv ve yayın açıklamasının kaynak listesi. `script.v3.md` [SCREEN] notu G2 hash'i yüzünden değiştirilmedi; ekran metninde bu bölüm geçerlidir.
- **C1 künyesi:** "US retail · Sept 2026 · via Luxury Bazaar" (S02 ve S10). Kaynak S2 (Luxury Bazaar, 2026-09-30, "As of September 2026"). Rolex sitesinden doğrulanmış gibi gösterilmez.
- **`RatioTags`:** statik plaka değil, C&C kit içinde küçük, parametrik ve tekrar kullanılabilir bir bileşen olarak yazılır (motion graphics, aşama 15). Rakamsız oran, sıfırdan, tiksiz. Statik PNG yedeği yalnız bileşen render'da başarısız olursa kullanılır.
- **AxisRescale:** kullanılmaz.
- **Çizim referansı:** resmi Rolex 126500LN-0001 ürün fotoğrafları yalnız çizim doğruluğu için referanstır (kasa, bezel ölçeği, alt kadranlar, bilezik). Ekrana girmez, `media[]` içine konmaz. Nihai görsel kendi Refined Editorial illüstrasyonumuzdur (A01).
- **Süre:** 45 sn'nin altı kabul. Dolgu yok, anlatım yapay olarak yavaşlatılmaz. Risk 1 kapandı. Zamanlar words.json gelince kilitlenir.
