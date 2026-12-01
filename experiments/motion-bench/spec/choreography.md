# Koreografi — "Fiyat donmuş, dünya akmış" (motordan bağımsız)

Tuval 1080×1920, 30 fps, 420 kare (14,0 sn), CFR. Kare numaraları ve eğriler **yalnız** [timing.json](timing.json) dosyasından okunur. Bu belge yerleşimi, katmanları ve niyeti tanımlar. Çelişki olursa `timing.json` kazanır.

Koordinatlar tuval pikselidir (sol üst 0,0). Shorts güvenli alanı (marka token'ı): üst 240, alt 420 (y ≤ 1500), sol 72, sağ 150 (x ≤ 930). Bütün metin ve veri etiketleri bu alanın içinde kalır.

## Marka kuralları (brand-tokens.json, değişmez)
- Palet: Ink `#141414`, Paper `#F4F1E8`, Lime `#C5F04A`, Ash `#91918D`. Kırmızı (`negative`) bu sekansta **yok**.
- Fontlar: Space Grotesk (sans, 600 display / 450 body), Instrument Serif (Italic dahil), IBM Plex Mono (500 data/label). Dosyalar `pack/fonts/`.
- Karede tek lime odak. Bu sekansta lime nesne **tek**: fiyat alt çizgisi → düz fiyat çizgisi. Künye sembolünün lime karosu istisnadır.
- Lime, Paper üzerinde yazı ya da çizgi olamaz. Bu yüzden C/D zemini **Ink**'tir. Plandaki "Paper zemin" bu kural gereği Ink'e çevrildi.
- Ash yazı yalnız Ink üzerinde.

## Katmanlar (arkadan öne)
1. `bg`: `pack/photo/v1-bg.jpg` (ürün silinmiş, bulanık plaka)
2. `fg`: `pack/photo/v1-fg.png` (alfa maskeli ürün). `bg` ile aynı boyut (2268×3024) ve aynı hizada.
3. `scrim`: üstte Ink gradyan, 700 px yükseklik, alfa 0,78 → 0
4. `card` + `card-shadow` (B2'den önce `fg`'nin **arkasında**, `B2_card_zswap` karesinden sonra **önünde**)
5. tipografi, veri, çizgi
6. `signature`: `pack/signature/element-%02d.png`, f0–47, tam kare alfa

Fotoğraf yerleşimi (`cover`): 3024 px yükseklik 1920'ye ölçeklenir (×0,63492), genişlik 1440 olur ve yatayda ortalanır (x −180). Ürün bu ölçekte yaklaşık x −29…1181, y 251…1865 aralığındadır.

## Sahne A · f0–105 — ürün açılışı
- f0: ilk kare ürün. Siyah ya da boş kare yok.
- Kamera (`camera_A`): `bg` ve `fg` birlikte 1,30 → 1,00 ölçeklenir, pivot (540, 1060). `fg` ölçeği tam eğriyi izler. `bg` ölçek **farkının** 0,6'sını izler (1 + 0,30·0,6 → 1). Fark parallaks üretir.
- `scrim` f0'dan C'deki dönüşüme kadar sabit.
- Kicker (`kicker`): IBM Plex Mono 500, 30 px, harf aralığı 0,08 em, Paper. "COSTCO · FOOD COURT", (72, 376). Metin Ink bir plaka üstünde durur (iç boşluk 10/14 px, köşe 4); scrim bu yükseklikte beyaz masa üstünde Paper yazıyı tek başına okutmaz. Maske plaka ile metni birlikte soldan sağa açılır, 8 kare, `out`. Künyenin (y 240–328) altında olduğu için çakışmaz.
- f80–105 bekleme. Yalnız kamera hareket eder.

## Sahne B · f105–195 — fiyat
- Kart son konumu: sol üst (220, 1150), 640×300. Gölge `card-shadow.png` (pad 60), kartın 0, +18 px altında.
- **B2** (`card`): başlangıçta kart `fg`'nin arkasında, x = 220 − 260 (ürünün altında görünmez).
  - 3 kare 6 px sola hazırlık.
  - 10 kare `snap` eğrisiyle son konuma.
  - %3 aşma (yatay) ve 6 karede oturma.
  - `B2_card_zswap` karesinde z-sırası `fg`'nin önüne geçer.
  - Gölge ikincil harekettir: hareket boyunca ofset +40 → +18 px, opaklık 0,4 → 1, bulanıklık algısı küçülür (gölge ölçeği 1,06 → 1,00).
- **B4** (`B4_card_land`): iniş karesi. Ses ka-chunk tam bu karede (mix.wav).
- **B3** (`digits`): kart içinde "$1.50", Space Grotesk 600, 168 px (`data`), Ink, harf aralığı −0,03 em, kart içinde dikey ve yatay ortalı.
  - Her karakter kendi maskeli yuvasında alttan yükselir: yuva yüksekliği kadar, 8 kare, `out`.
  - Karakterler arası 2 kare kaydırma.
  - Kartın üst kenarında IBM Plex Mono 500, 24 px, Ash yerine Ink %60: "HOT DOG + SODA". Kartla birlikte gelir, ayrı hareket yok.
- Kamera (`camera_B`): f112–165, 1,00 → 1,04, pivot (540, 1300). `bg` aynı sürede %15 kararır (Ink örtü 0 → 0,15).
- **Alt çizgi** (`underline`): Lime, 8 px, y = 1478, x 220 → 860. Soldan sağa çizilir, 10 kare, `out`.
- f165–195 bekleme.

## Sahne C · f195–270 — editoryal geçiş
- **B5** (`counter`): kartın üstünde, kart hizasında (x 220, y 1100 taban çizgisi) IBM Plex Mono 500, 44 px, Paper. Metin "SINCE " + yıl.
  - Yıl değeri `timing.json`'daki formülle hesaplanır (2026 → 1985, 24 kare). Bütün motorlarda aynı tamsayı dizisi çıkmalı.
  - Her değer değişiminde rakam yuvası 6 px aşağıdan gelir. Son değerde (1985) 3 karede +4 px aşma ve oturma.
  - Tıkırtı sesleri mix.wav'da, değer değişim karelerinde.
- **B6** (`transform`, 25 kare, `inOut`), aynı anda:
  1. Ink zemin, alt çizginin y'sinden (1478) yukarı ve aşağı maskeyle açılır. Fotoğrafın dışındaki her yer Ink olur.
  2. Fotoğraf grubu (`bg` + `fg`, kamera ölçeği dahil) 1,0 → 0,42 küçülür. Kanıt çerçevesine oturur: merkez (540, 643), görünür alan 454×806 (y 240–1046). Kenarı 2 px Paper, köşe 4. Çerçevenin içi kırpılır (`overflow` gizli).
  3. Scrim söner (0,78 → 0).
  4. Alt çizgi uzar: x 220…860 → 72…930. y 1478 → 1440. Artık grafiğin **düz fiyat çizgisi**dir.
  5. Kart ölçeği 1 → 0,36. Kart, çizginin sağ ucunun üstüne (sağ kenar 930, alt kenar 1426) kayar. "$1.50" kartın içinde okunur kalır. Sayaç metni kartla birlikte gider ve "1985 → TODAY" olur (yalnız metin değişir, kayma yok).
- f255–270 bekleme.

## Sahne D · f270–420 — ekonomik görselleştirme
- Grafik alanı: x 72…930, y 1130…1440. Yıl ekseni doğrusal 1985 → 2026.79 (cpi.json son nokta). Değer ekseni: y = 1440 − (usd − 1,50) / (4,71 − 1,50) · 310.
- **B7** (`cpi_line`): `cpi.json` `points[].equiv_usd` değerlerinden kırık çizgi, Paper, 5 px, yuvarlak birleşim. Düz çizginin sol ucundan (aynı başlangıç) 45 kare `inOut` ile çizilir. Çizim ilerlemesi path uzunluğu oranıdır.
- **B7 etiket** (`cpi_label`): son noktada "≈$4.70", Space Grotesk 600, 96 px, Paper. Sağ kenar 930, alt kenar 1110. `snap` eğrisiyle %3 ölçek aşması, 10 kare.
- Kaynak künyesi (`source_stamp`): IBM Plex Mono 500, 24 px, Ash (Ink üzerinde), sol alt (72, 1470 taban çizgisi). "SOURCE: BLS CPI-U · COSTCO". `B7_cpi_draw` ile 8 kare opaklık.
- **B8** (`area`): iki çizgi arası alan Ash, opaklık 0,35. Soldan sağa maskeyle açılır, 20 kare, `out`. Düz lime çizgi alanın **üstünde** kalır.
- **B9** (`question`): fotoğraf çerçevesi 8 karede Ink %60 ile kararır. Üstüne Instrument Serif Italic, 112 px, Paper, ortalı iki satır: "So how does it" / "never move?". Satır taban çizgileri y 600 ve 724.
  - Her satır opaklık + 12 px yükselme, 8 kare `out`. 2. satır 6 kare sonra gelir.
  - Bas vuruşu B9'da (mix.wav).
- Kamera (`camera_D`): f380–420 tüm sahne 1,00 → 1,02, pivot (540, 960), doğrusal.

## Geçişler
A→B kesmesiz (aynı uzay, odak kayması) · B→C kesmesiz (sayaç) · C→D eşleşen nesne (alt çizgi = grafik ekseni). Sekansta düz kesme yok.

## Serbest bırakılanlar
Motorun güçlü yanları kullanılabilir: hareket bulanıklığı, yay (spring), path morph, alt piksel hareket. Koşul: yukarıdaki vuruş kareleri ±1 kare, yerleşim ±8 px tutmalı. Her sapma teslimde `DEVIATIONS.md` dosyasına yazılır.
