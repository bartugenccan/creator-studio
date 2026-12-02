# CC-009 V2 — Sanat yönetimi: "Çelik, cam, ışık"

Rol: art director (otomatik hat, 2026-12-01). Kaynaklar: `v2/plan.md`, `v2/scenes.json`, `/inputs/*`, `channels/cost-culture/{FORMAT_KIT,SCENE_KIT}.md`, `brand-tokens.json`, `remotion/src/productions/cc-rolex-waitlist-001/v2/words.json`.
Senaryo, ses, kelime zamanları ve iddialar değişmez. Bu belge yalnız görünümü tanımlar.

---

## 0. Durum ve engel (önce bunu oku)

- **Gerçek medya yok.** `/review/inventory.json` yalnız ses dosyalarını ve V1 çıktılarını (`motion/cc009-plates.mp4`, `render/preview.mp4`) listeliyor. A (126500LN-0001 fotoğrafı) ve B (tabelasız vitrin camı) için elde dosya yok.
- **`assets.request.json` boş.** Araştırmada yalnız sayfa adresleri var: `archive.org/details/HowaWatc1949`, Pexels kimlikleri ve Commons kategorileri. Doğrudan dosya adresi yok, kuralımız da adres tahminini yasaklıyor. Ayrıca araştırmada beyaz kadranlı 126500LN-0001 olarak doğrulanmış tek bir dosya bile yok. Pexels'teki jenerik saatler Daytona olarak gösterilemez (brief: temsili görüntü ürün kanıtı gibi sunulmaz).
- **Sonuç:** Kurgu iki katmanlı kurulur.
  - **Katman M (medya):** Kullanıcı A/B dosyalarını hak kontrolünden geçirip manifestte VERIFIED yaparsa her sahne aşağıdaki "M" tarifiyle kurulur.
  - **Katman K (kod ışık plakaları):** M gelmezse render yine tamamlanır. Bunu V1'e dönüş olarak kurmuyoruz. K plakaları ikon, illüstrasyon ya da infografik değildir. Tam ekran, odak dışı, fotoğraf hissi veren **malzeme ve ışık çalışmalarıdır**: fırçalanmış çelik üzerinde gezen parlama, siyah bir kenarın odak dışı kavisi, cam levhanın kenar kırılması. Ekranda tanınabilir bir saat, logo, rakam, kronograf alt kadranı ya da bezel yazısı **çizilmez**. Böylece Rolex ürün ya da marka görünümü taklit edilmez ve hiçbir kare "gerçek ürün" gibi okunmaz. K kullanılan her sahnede künye şeridinde `Illustration` yazar.
- **Açık risk (kullanıcıya):** Brief, A/B bulunamazsa bunun engel olarak raporlanmasını istiyor. K katmanı render'ı mümkün kılan bir geçicidir, brief'in "gerçek materyal baskın" hedefini karşılamaz. Yayın öncesi kullanıcı ya A/B sağlamalı ya da K'yı açıkça kabul etmelidir.

---

## 1. Görsel fikir

Gece kapanmış bir vitrinin önünde üç malzeme var: **çelik** (fiyat), **cam** (erişim), **ışık** (seçilmek). Kamera neredeyse hiç kıpırdamaz. Anlam kesmelerden doğar: kadrandaki parlak kenar camın kenarına, camın ışık çizgisi bileziğin çizgisine bağlanır. Grafik yalnız fiyat makasını anlatır. İnce, tipografik ve fotoğrafa gömülüdür, ekranı hiçbir zaman doldurmaz.

Ton: understated luxury, finans gazetesinin ürün fotoğrafçılığı. Parlak beyaz, doygun renk ve hareketli etiket yok. V1'in kaplar, kartlar, gravür saatleri, tam ekran metin blokları ve sayaçları kullanılmaz.

---

## 2. Palet ve renk düzeni

| Rol | Değer | Kullanım |
|---|---|---|
| Ink | `#141414` | taban, noktasal karartma, kapanış zemini |
| Deep steel | `#1C2024` | K plakalarında gölge tonu (ink'e soğuk kayma) |
| Steel mid | `#5E666D` | K plakalarında çelik orta ton |
| Steel highlight | `#D9DEE2` | parlama çekirdeği (yalnız ışık, metin değil) |
| Glass edge | `#A9C2C9` · opaklık ≤0.35 | cam kenarı kırılması (K) |
| Paper | `#F4F1E8` | tüm ana metin, grafik çizgileri |
| Ash | `#91918D` | künye ve ikincil satırlar (yalnız koyu zemin üstünde) |
| Lime | `#C5F04A` | **yalnız S07**, fark bölümünde. Karede tek odak. |

Medya renk düzeni (M, Remotion'da CSS filtre, sahne başına sabit):
`filter: saturate(0.78) contrast(1.06) brightness(0.94)` + üstte `#1C2024` `mix-blend-mode: soft-light` opaklık 0.25. Beyaz kadran nötr kalır, sarıya kaçarsa saturate 0.7'ye iner. Siyahlar `#141414`'ün altına düşmez: en üstte `#141414` opaklık 0.06 düz katman.
Doku: tüm kare `texture: { grain: 0.12, vignette: 0.35 }`. Grain statiktir. Metin ve grafik bindirmelerinde doku yok.

Kontrast: metin her zaman paper ya da ash'tir ve altında noktasal ink karartması bulunur (bkz. §4). Lime metin değildir, yalnız 4 px çizgidir.

---

## 3. Tipografi

| Rol | Font | Boyut (px) | Ağırlık · iz | Kullanım |
|---|---|---|---|---|
| data | IBM Plex Mono Medium | 168 | 500 · −0.03em | `$16,900`, `≈2×` |
| body-mono | IBM Plex Mono Regular | 46 | 400 · −0.01em | birim (`retail`), `Estimate only` |
| label | IBM Plex Mono Regular, BÜYÜK HARF | 30 | 400 · +0.08em | `US RETAIL`, niteleyiciler, künye |
| quote | Instrument Serif Regular | 64 (caption rolü) | — · −0.01em, satır 1.08 | S05 alıntısı |

- Space Grotesk bu videoda yalnız kanal açılış ve kapanış imzalarında kullanılır. Hikâye metninde sans yok. Yazının sesi "kayıt ve belge"dir.
- Satır kırılmaları aşağıda sabittir (`\n` ile verilir, `nowrap`). Font, boyut ve stil ilk görünür kareden son kareye kadar değişmez.
- Hiçbir rakam saymaz. Fiyat ilk görünür karede son hâlindedir (`StableText`).

---

## 4. Yerleşim ızgarası (1080×1920)

```
x:  0    72                                   930  1080
y:  0  ┌────────────────────────────────────────────┐
       │ platform üst bandı (metin yok)              │
  240  ├────┬───────────────────────────────┬───────┤
       │    │ ÜST BÖLGE  y 240–700          │ sağ   │
       │    │ (alıntı, S03 oranı)           │ 150px │
  700  │    ├───────────────────────────────┤ düğme │
       │    │ KAHRAMAN BÖLGE y 700–1060     │ alanı │
       │    │ (kadran merkezi P, ışık hattı)│ metin │
 1060  │    ├───────────────────────────────┤ yok   │
       │    │ VERİ BÖLGESİ y 1060–1420      │       │
       │    │ (fiyat, oran, makas)          │       │
 1420  │    ├───────────────────────────────┤       │
       │    │ KÜNYE ŞERİDİ y 1420–1500      │       │
 1500  ├────┴───────────────────────────────┴───────┤
       │ başlık/açıklama alanı: metin yok            │
 1920  └────────────────────────────────────────────┘
```

- Güvenli kutu: x 72–930, y 240–1500 (token: üst 240, alt 420, sol 72, sağ 150). Metin ve grafik bunun dışına çıkmaz. Görüntü tam ekran taşar.
- Kolonlar: 6 kolon × 128 px, oluk 18 px (72 + 6·128 + 5·18 = 930). Metin her zaman x=72'den sola hizalanır. Ortalanmış metin yok.
- Taban ızgarası 8 px. Bütün y değerleri 8'in katıdır.
- **Sabit eşleşme noktaları** (kesmeler bunlara dayanır):
  - **P = (540, 880)**: kadran merkezi. S01'in son karesinde ve S02'nin ilk karesinde ekranın bu noktasındadır.
  - **L = x 744 dikey hattı**: S03'teki bezel parlaması ile S04'teki cam kenarı bu x'te buluşur.
  - **H = y 1176 yatay hattı**: S06'daki camın ışık çizgisi ile S07'deki bilezik çizgisi bu y'de buluşur.
- **Noktasal karartma:** metnin arkasına metin kutusunu 96 px taşan bir radyal gradyan konur: `radial-gradient(ellipse at <metin merkezi>, rgba(20,20,20,0.72) 0%, rgba(20,20,20,0) 70%)`. Tam ekran scrim kullanılmaz. Sınır: alttaki görüntü en az %60 görünür kalır.
- **Künye şeridi:** `SourceStamp variant:'strip'`, x=72, taban çizgisi y=1468, label 30 px, ash. En çok 40 karakter, gerekirse iki şerit (y 1428 ve 1468). Açılış imzası (0–1.60) süresince gizli.

---

## 5. Hareket dili

- **Kamera:** yalnız yavaş push-in, ölçek her sahnede en çok %6 (1.00→1.06, `easing_in_out`, sahne boyunca doğrusal hissi). Yanal kayma ≤ 32 px. Döndürme yok. Push-in'in merkezi daima o sahnenin eşleşme noktasıdır (P, L ya da H), bu yüzden kesmede nokta yerinden oynamaz.
- **Rack focus hissi:** aynı plakanın iki kopyası, keskin ve `blur(10px)`, opaklıkla 0.8 sn'de el değiştirir (`easing_in_out`). Ölçek ya da kadraj değişmez.
- **Kesmeler:** hepsi sert kesmedir, bir sonraki sahnenin ilk kelimesinin karesinde yapılır. Cross-dissolve yalnız bir yerde kullanılır: kapanış imzasına geçişte (0.5 sn), gerekçesi müziğin sönümlenmesidir.
- **Metin:** giriş 0.333 sn, opaklık 0→1 ve y +12→0 px, `easing_out`. Çıkış 0.2 sn, yalnız opaklık. Satırlar tek tek değil, blok hâlinde girer (en çok 2 adım: ana satır ve 0.133 sn sonra künye). Yay ya da elastik hareket yok. Sayaç yok.
- **Çizgiler (S07):** soldan sağa çizim, `underline_draw_s` 0.267 sn × 2 (0.533 sn), `easing_out`.
- **Işık süpürmesi (K plakaları):** parlama bandı sahne boyunca tek yönde, en çok 160 px yol alır. Asla geri dönmez, asla tekrarlamaz.
- **Ses eşleşmesi:** `glass-slide.wav` (varsa) yalnız 12.60 kesmesinde, −30 dB civarında. Müzik ve ses kararları `plan.md` §Ses'tedir, burada değişmez.

---

## 6. Kod ışık plakaları (Katman K) — yapı taşları

Hepsi `remotion/src/productions/cc-rolex-waitlist-001/v2/plates/` altında saf CSS gradyan ve SVG filtreleriyle yapılır. Deterministiktir: `Math.random` yok, gürültü gerekiyorsa sabit tohumlu `feTurbulence` kullanılır. Tam ekran 1080×1920'dir ve kenarlardan 6 %'lık push-in payı için 1.08 ölçekli çizilir.

| Plaka | Tarif |
|---|---|
| **K-Steel** (fırçalanmış çelik) | Taban `#1C2024`. Üstüne 0° ince çizgili doku: `repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 3px)` ile `feTurbulence baseFrequency="0.002 0.6"` (yatay fırça). Parlama: 38° açılı `linear-gradient` bandı, merkez `#D9DEE2` opaklık 0.55, 180 px genişlik, kenarlara 0. Bütün katman `blur(1.5px)`. |
| **K-Edge** (odak dışı siyah kenar) | Merkezi kadraj dışında olan, yarıçapı 1400 px'lik bir halka parçası: 120 px kalınlık, `#0C0C0C`. İç kenarında 3 px `#D9DEE2` parlak kenar, `blur(2px)`. Dışında K-Steel. Halkanın üstünde yazı, çentik ya da rakam yoktur. Bezel *hissidir*, bezel değildir. |
| **K-White** (açık yüzey) | P çevresinde 720 px çaplı, yumuşak kenarlı daire: `radial-gradient(circle at P, #E9E7E1 0%, #CFCCC4 55%, rgba(207,204,196,0) 72%)`, `blur(18px)`. Gerçekten odak dışıdır, kadran detayı, alt kadran ya da index yoktur. "Beyaz yüzey" sözünü ışıkla taşır. |
| **K-Glass** (cam levha) | Zemin ink'ten `#1C2024`'e dikey gradyan. Cam: ekranı bölen kalın bir levhanın kesiti. L hattında 2 px `#A9C2C9` opaklık 0.35 kenar, yanında 24 px kırılma bandı: arka planın `backdrop`'u yok, bunun yerine aynı gradyanın 8 px kaydırılmış ve `brightness(1.25)` kopyası `clip-path` ile. Yansıma: 30° eğik, çok soluk (`rgba(255,255,255,0.06)`) iki geniş bant. |
| **K-Surface** (boş sergileme yüzeyi) | Alt üçte birde yatay düzlem. Ufuk çizgisi H'de (y 1176), üstü K-Glass, altı `#16191C`'den `#0F1113`'e. Düzlem üzerinde tek bir yumuşak ışık havuzu: `radial-gradient(ellipse 420px 120px at 540px 1260px, rgba(217,222,226,0.18), transparent)`. Üzerinde nesne yok: "boş". |

Bunlar tek başına illüstrasyon gibi durmasın diye her plakaya ortak doku (grain 0.12, vignette 0.35) ve hafif kromatik kayma uygulanır: kırmızı kanal +1 px. Plakalar fotoğrafın yerini tutmaz. Amaçları gerçek medya gelene kadar ışık ve kesme dilini korumaktır.

---

## 7. Sahne sahne yönetim

Zamanlar saniyedir. Kare = `toFrame(s, 30)`. Görüntü sahnesi bir sonraki sahnenin ilk kelimesinde biter, aradaki boşluklarda son kare tutulur. Metin zamanları `plan.md`'deki okuma süreleridir.

### S01 · 0.00–3.28 · "This steel Rolex Daytona has two prices."
- **M:** A fotoğrafının ekstrem yakın kadrajı. Siyah bezelin iç kenarı ile beyaz kadranın birleştiği yer ekranın üst yarısında durur. Kadran merkezi P'de değil, P'nin 220 px yukarısındadır. Push-in P'ye doğru 1.00→1.06 yapılır, böylece kadran merkezi 3.28'de P'ye iner.
- **K:** K-White (P merkezli) + üst sol köşeden giren K-Edge kavisi. Parlak kenar 0.0–2.54 arasında kavis boyunca 160 px yürür, 2.54'te durur.
- **Metin:** yok. Kanal açılış imzası 0–1.60 (kit varsayılanı). Künye şeridi 1.60'ta girer: M'de `Photo: <yazar> · <lisans>`, K'de `Illustration`.

### S02 · 3.28–6.58 · "The first is around $17,000 at retail."
- **Kesme:** P eşleşmeli sert kesme. Kadran merkezi aynı noktadan orta plana açılır.
- **M:** Aynı saatin üç çeyrek ürün planı. Kasa ve bilezik kadrajın üst-sağında. Saat merkezi P'de, sol-alt çeyrek karanlık negatif alan. Push-in 1.00→1.03.
- **K:** K-Steel tam ekran. P'de 420 px'lik soluk K-White (opaklık 0.6). K-Edge'in kavisi bu kez kadrajın sağında, daha küçük ölçekte görünür, böylece ölçek değişimi okunur.
- **Metin (3.28–6.58), veri bölgesi:**
  - `US RETAIL` label, x 72, taban y 1112
  - `$16,900` data 168, x 72, taban y 1288
  - künye şeridi: `Luxury Bazaar · Sept 2026` (claimId C1)
- Fiyat ilk karede tamdır. 4.06'da (`$17`) hiçbir şey olmaz: fiyat zaten ekrandadır, sesle yarışmaz.

### S03 · 6.58–12.60 · "The second? Roughly double that, … white-dial version."
- **Kesme:** ters açı. Aynı kadran, aynası alınmış yönden.
- **M:** A'nın kadrana yakın ikinci kadrajı (tek fotoğraf varsa aynı görüntüden ayrı, yatay ters çevrilmemiş kırpım. Saatin aynası alınmaz, yazılar ters okunur). Bezelin sağ kenarındaki parlama 12.60'ta L hattında (x 744) durmalıdır.
- **K:** K-White sol üstte (merkez 320, 760), K-Edge sağda. Edge'in parlak kenarı ince bir ışık çizgisi olarak 6.58–12.12 arasında aşağı doğru yürür ve 12.12'de x 744'te dikey hâle gelir.
- **Metin (7.46–12.60):** "roughly" ile tek blok girer, üst bölge yerine veri bölgesine yerleşir (görüntünün üst yarısı kadranındır):
  - `≈2×` data 168 + aynı taban çizgisinde `retail` body-mono 46, x 72, taban y 1176
  - `ESTIMATED RESALE VALUE` label paper, taban y 1240
  - `WHITE DIAL · 126500LN-0001` label ash, taban y 1288
  - `PRE-OWNED · BOX & PAPERS` label ash, taban y 1328
  - künye şeridi: `WatchCharts · Nov 2026` (C2)
- Burada lime yok. `≈` işareti kesinlikle kalır.

### S04 · 12.60–15.62 · "So why doesn't everyone just pay the first price?"
- **Kesme:** L eşleşmesi. Bezel parlaması aynı x'te vitrin camının dikey kenarına dönüşür. Varsa `glass-slide.wav` çok düşük.
- **M:** B'nin geniş planı. Cam kalınlığı ve yansıma görünür, kadraj sabittir. Push-in yok, en çok 16 px yanal kayma. Künye: `Representative image`.
- **K:** K-Glass. Kenar L'de. Yansıma bantları 12.60'ta en soluk, 15.62'de 0.06'ya ulaşır.
- **Metin:** yok. Soru sesle taşınır, kare nefes alır.

### S05 · 15.62–22.92 · "In 2021, Rolex said its official retailers independently manage the allocation of watches to customers."
- **Kesme:** camın üst kenarını takip eder. Önceki karedeki yatay cam kenarı (y 520) yeni planda da y 520'de.
- **M:** B'nin daha yakın, karanlık, yumuşak odaklı açısı. Üst yarıda geniş negatif alan. Rack focus hissi 15.62–16.42 arasında keskinden bulanığa gider ve alıntı süresince bulanık kalır.
- **K:** K-Glass yakın ölçekte (kenar artık x 248'de, 2.2× ölçek). Arka plan `blur(10px)` sürümü.
- **Metin (17.04–22.92), üst bölge, quote 64, x 72, satır aralığı 1.08 (69 px), ilk taban y 424:**
  ```
  “…official retailers,
  who independently manage
  the allocation of watches
  to customers.”
  ```
  - Künye iki satır, label ash: `ROLEX STATEMENT · SEPT 2021` (taban y 760), `VIA TIME+TIDE` (taban y 800). claimId C3. Bu iki satır alıntıya bağlıdır, alt şerit kullanılmaz.
  - **Vurgu 18.98:** `independently` altında 2 px paper çizgi 0.267 sn'de soldan sağa çizilir. Satırlar yer değiştirmez, font değişmez, lime yok.
  - **Not:** `scenes.json` üç satır diyor. 64 px'te (caption rolü minimumu) 858 px genişliğe üç satır sığmıyor. Font küçültmek yerine dört satır seçildi. Metin birebir aynıdır.

### S06 · 22.92–29.54 · "In other words, having enough money doesn't guarantee access. And that access has economic value."
- **Kesme:** alıntı 22.92'de 0.2 sn'de çıkar. Görüntü aynı anda camın yan açısına kesilir.
- **M:** B'nin geniş yan planı. Ön cam kenarı keskin, arka sergileme yüzeyi bulanık. 25.86'da (`access`) rack focus: ön kenar bulanıklaşır, boş sergileme yüzeyi keskinleşir (0.8 sn). 27.26'dan sonra hareket söner, kare donuk kalır. Künye: `Representative image`.
- **İsteğe bağlı:** Prelinger 1949 mekanizma detayı ya da Pexels 12560234/12560255/6811913 yalnız bu sahnede, 23.92–25.86 arasında, markasız ve modeli ayırt edilemeyen kısa bir ara plan olarak kullanılabilir. Doğrudan dosya ve hak onayı gelmeden kullanılmaz. Gelmezse sahne tek plan kalır. Ben tek planı öneriyorum, ara plan sahnenin sakinliğini bozar.
- **K:** K-Surface. Ön planda sol kenarda K-Glass dikey kenarı (x 160) keskin, yüzey `blur(10px)`. 25.86'da rack focus. Işık havuzu 27.26'dan sonra sabit kalır. H hattı (y 1176) camın üst ışık çizgisidir ve 29.22'de en parlak hâlindedir (opaklık 0.5).
- **Metin:** yok.

### S07 · 29.54–35.44 · "On paper, the gap between those two prices is roughly enough to buy another Daytona at retail."
- **Kesme:** H eşleşmesi. Camın yatay ışık çizgisi aynı y'de çelik bileziğin parlak çizgisi olur.
- **M:** A'nın bilezik ve yan profil kırpımı. Bilezik parlaması H'de, saat kadrajın üst yarısında, alt yarı karanlık. Push-in 1.00→1.04.
- **K:** K-Steel; parlama bandı yataya çevrilir, merkezi H'dedir. Üst yarıda soluk K-Edge kavisi.
- **Grafik (29.54–35.44), veri bölgesi, ortak sıfır x 72:**
  - `RESALE ESTIMATE ≈2×` label paper, taban y 1232; altında y 1256'da çizgi: x 72→852 (780 px), 3 px paper.
  - `US RETAIL` label paper, taban y 1320; altında y 1344'te çizgi: x 72→462 (390 px), 3 px paper.
  - x 72'de y 1240–1352 arası 1 px paper ortak başlangıç çentiği. x 462'de y 1240–1352 arası 1 px ash kesik dikey çizgi (perakende düzeyi).
  - Çizim sırası: 29.54'te etiketler, 29.76'da (`paper,`) iki çizgi aynı anda 0.533 sn'de çizilir.
  - **33.42 (`another`):** üst çizginin x 462→852 bölümü üzerine 4 px **lime** çizgi 0.267 sn'de çizilir. Karedeki tek lime budur. Ek yazı yok: `scenes.json`'da olmayan metin eklenmez, fark çizginin kendisiyle okunur.
  - Künye iki şerittir, çünkü tek satırda 40 karakteri aşıyor: şerit 1 (y 1428) `White-dial resale estimate`, şerit 2 (y 1468) `WatchCharts · Nov 2026`. claimId (C1, C2) ekranda gösterilmez, bileşen prop'unda taşınır.
- Oran tam 2.0 çizilir ve etiket `≈` taşır. Defter yaklaşık oran verir. Çizginin tam ikiye bölünmesi okunabilirlik içindir, kesin değer iddiası değildir.

### S08 · 35.44–37.90 · "That's an estimate, not a guaranteed profit."
- **Kesme yok:** S07 planı sürer. Push-in durur (son ölçek tutulur), parlama bandı söner (opaklık 0.55→0.3, 1 sn).
- **Metin:** 35.44'te S07 grafiği 0.2 sn'de çıkar. Aynı veri bölgesine girer:
  - `Estimate only` body-mono 46 paper, x 72, taban y 1232
  - `No guaranteed profit` body-mono 46 ash, x 72, taban y 1296
  - künye şeridi: `WatchCharts · Nov 2026` (C2)
- Lime yok. Uyarı sakin, vurgusuz.

### S09 · 37.90–43.46 · "So paying $17,000 is the easy part. The hard part is being chosen to pay it."
- **37.90–40.66, M:** S02'nin orta ürün planına dönüş. Aynı kadraj, aynı P. Görsel kafiye budur: yeni bir kare değil, ilk fiyatın geri dönüşü. **K:** S02 plakasının aynısı.
- **Metin (37.90–40.66):** S02'nin aynı konumda, aynı boyutta birebir tekrarı: `US RETAIL` / `$16,900` / şerit `Luxury Bazaar · Sept 2026` (C1). 40.46'da 0.2 sn'de çıkar.
- **40.66 kesme (`The`):** S04 camına **cepheden** sert kesme. **M:** B'nin cephe kadrajı, yansıma ekranın ortasında. **K:** K-Glass cephe: kenar yok, levha bütün kareyi kaplar. Üzerinde tek bir yatay yansıma bandı y 880'de (P'nin yüksekliği) belirir ve 41.66'da (`chosen`) en parlak hâline ulaşır (opaklık 0.06→0.14, 0.8 sn). Sonra sabittir.
- 42.56'dan 43.46'ya kare tutulur. Hareket yok.
- Künye: `Representative image` (M) ya da `Illustration` (K).
- **43.46:** 0.5 sn cross-dissolve ile `CCShortClose` (2 sn, ink zemin). Toplam ≈45.46 sn.

---

## 8. Kapak

S02 kompozisyonu: orta ürün planı (M) ya da K-Steel ile K-White (K). `$16,900` data 168, x 72, taban y 1288, üstünde `US RETAIL`. Kapakta lime yok, sembol sağ altta değil, kanal standardı neyse o. Güvenli alan dışında metin yok.

## 9. Implementer kontrol listesi

1. Tüm metinler tek blok, satır kırılmaları bu belgeden, `nowrap`.
2. Karede en çok bir lime, yalnız S07'de 33.42 sonrası.
3. Her veri satırı claimId taşır: S02/S09 C1, S03/S08 C2, S05 C3, S07 C1+C2.
4. P, L, H eşleşme noktalarını ilk ve son karelerde ekran görüntüsüyle karşılaştır.
5. Ortalanmış metin, sayaç, yay, tam ekran scrim, ikon ya da çizilmiş saat yok.
6. M dosyaları yalnız manifestte VERIFIED ise kullanılır. Aksi hâlde K plakaları kullanılır, künyede `Illustration` yazar.
