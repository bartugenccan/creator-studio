# Cost & Culture — marka

Durum: **onaylı** (P2a kapandı, kullanıcı görsel onayı 2026-11-29). `brand-tokens.json` → `status: "approved"`.
**Görsel onay hukuki marka tescil onayı değildir**; tescil ve çakışma kontrolü kullanıcıdadır.
Kararlar: kullanıcı, 2026-11-29 (P2 onayı §1–§2). Tek kaynak: [brand-tokens.json](brand-tokens.json). Geometri: [brand/geometry.json](brand/geometry.json) (`build_brand.py` üretir).

## Kimlik
- Ad: **Cost & Culture** · kalıcı slug `cost-culture` · tercih edilen tutamaç `@costandculture` (uygunluğu kullanıcı kontrol etti; marka tescil kontrolü **kesin değil**).
- Slogan: **There’s more to the price.** — kilit: "There’s more" Space Grotesk + "to the price." Instrument Serif Italic; lime vurgu serif parçada (karede tek lime odak kuralıyla; lime `&`'li logotype yanında slogan lime'sız).
  Kısa mevcut kullanım kontrolü (2026-11-29, tam ifade, 3 web araması): belirgin çakışma bulunmadı [web]. Hukuki kontrol değildir.
  Kullanılmayanlar: "Money shapes everything." (kullanıcı kararı) · "Look beyond the price." (aynı nişte mevcut kullanım) · "Read between the prices." (tercih edilmedi).
- Editoryal konumlandırma: *The hidden economics of everyday life.*
- Tanımlayıcı: **Business. Money. Culture.**
- Ton: editoryal, sakin, kesin. Sayı önce gelir, sıfat sonra. Abartı yok, "shocking" yok. Bir kare = bir fikir.

## Sembol
- **Georgia Italic** `&` glifinin **vektör çizgisi** + altında düz çizgi (kullanıcının referans SVG yerleşimi; çizgi 4 → 3). Metin olarak çizilmez; font yüklenmese de aynıdır. Onay: kullanıcı 2026-11-29.
- **Lisans belirsizliği (açık, kayıtlı):** Georgia, Windows ile gelen Microsoft fontudur. Font dosyası (`georgiai.ttf`) repoya, `MEDIA_DIR`'e, render paketlerine ya da yayın dosyalarına **kopyalanmaz/dağıtılmaz**; yalnız `build_brand.py` yerelde okur, çıktılarda tek glifin çizgisi bulunur. Microsoft font SSS'si Windows fontlarıyla logo yapımını kısıtlamadığını söyler; glif çizgisinin vektöre çevrilip marka olarak kullanılması ve tescili ayrıca anılmaz [belirsiz]. Tescil başvurusundan önce kullanıcı değerlendirir. Hukuki tavsiye değildir. Ayrıntı: `brand-tokens.json` → `symbol.license_uncertainty`.
- Varyantlar: `primary` (lime zemin, ink glif) · `inverse` (ink zemin, lime glif) · `mono-ink` · `mono-paper` · `small` (≤48 px: büyük glif, kalın çizgi; otomatik seçilir).
- En küçük boyut: birincil 48 px, küçük varyant 16 px. 16 px okunur ama zayıftır; favicon dışında kullanılmaz.
- Daire kırpmada (profil) glif ve çizgi güvenli dairenin içindedir (`CCProfile-circle-guide.png`).
- Yapma: sembolü döndürme, eğme, gölge/parıltı ekleme, çizgiyi kaldırma, glifi başka fontla yeniden yazma, lime zemini başka renge boyama.

## Logotype
- Space Grotesk 600 "Cost" + "Culture", ortada altı çizili **Georgia Italic `&` vektörü** — sembolle aynı glif (büyük harf yüksekliğinin 1,12 katı). Instrument Serif logotype'ta kullanılmaz.
- Yatay ve yığılmış ("Cost" / "& Culture") biçim. Koyu zeminde `&` lime olabilir; o karede başka lime vurgu olmaz.

## Renk
| Ad | Hex | Kullanım |
|---|---|---|
| Ink Black | `#141414` | ana metin, koyu zemin |
| Warm Paper | `#F4F1E8` | açık zemin, koyu üstünde metin |
| Electric Lime | `#C5F04A` | tek odak: vurgu kelimesi, veri vurgusu, sembol zemini |
| Ash Grey | `#91918D` | ikincil etiket — **yalnız ink üstünde** |
| White | `#FFFFFF` | nadiren, fotoğraf üstü |
| Negative (semantik) | `#E5484D` | yalnız zarar, düşüş, olumsuz finansal veri |

Kontrast (WCAG 2.x, `build_brand.py --check` paletten yeniden hesaplar): ink/paper 16,31 · ink/lime 13,98 · ash/ink 5,82 · ash/paper 2,80 · negative/ink 4,71 · negative/paper 3,47 · negative/lime 2,97.

Kurallar:
1. Lime paper üstünde **asla** metin ya da ince çizgi değildir (1,17); paper'da yalnız dolgu, üstünde ink metin.
2. Bir karede en fazla **bir** lime odak. Sembol/logo bu sayıma girmez.
3. Ash metin yalnız ink üstünde.
4. Negative ana paletin parçası değildir; kodda yalnız `tone="negative"` ile açılır. Paper üstünde yalnız ≥48 px; lime üstünde yasak (`toneColor` hata verir). Kullanıldığı her yüzeyde kontrast yeniden doğrulanır.

## Yazı
- **Space Grotesk** — başlık (600) ve gövde (450). İzleme: başlık −0,03 em, gövde −0,01 em.
- **Instrument Serif Italic** — yalnız editoryal tipografi: vurgu kelimesi (cümlede bir tane) ve sloganın serif parçası. Sembol ve logotype `&`'si değildir.
- **IBM Plex Mono** — rakam, künye, kaynak, etiket (BÜYÜK HARF, +0,08 em).
- Lisans OFL-1.1. Dosyalar repoda değil (`remotion/public/fonts/`, gitignore); sha256'ları token dosyasında sabit, `build_brand.py` doğrular.
- Ölçek: [brand-tokens.json](brand-tokens.json) `type_scale` (dikey ve yatay ayrı).

## Hareket
Süreler saniyede (FPS'den bağımsız; kare = `toFrame(s, fps)`, [motion-playbook §11](../../docs/motion-playbook.md)): giriş 0.267–0.4 sn (varsayılan 0.333) · çıkış 0.2 · kelime açılışı 0.067 sn arayla · alt çizgi 0.267 sn'de çizilir — 30 fps'te 8–12 (10) / 6 / 2 / 8 kare, önceki değerlerin aynısı. Varsayılan kompozisyon 30 fps. Easing rolleri: arrive/exit = ease-out `cubic-bezier(0.22, 1, 0.36, 1)`; camera/color/counter = ease-in-out `cubic-bezier(0.65, 0, 0.35, 1)`. Sıçrama, elastik, dönen 3D yok.

## Görsel yön (varsayılan, kullanıcı kararı 2026-12-01)
Costco pilotu V1–V3 karşılaştırması üzerine kullanıcı V3'ün 2D editoryal yönünü onayladı.
- **Varsayılan:** Remotion içinde 2D/2.5D editoryal motion design. Öncelikler:
  - SVG/vektör illüstrasyon: onaylı yön **Refined Editorial** (aşağıda).
  - Kalın editoryal ve kinetik tipografi.
  - Animasyonlu veri.
  - Katmanlı kompozisyon, maske ve kırpma.
  - Parallax ve simüle kamera.
  - Anlamlı görsel metafor.
- **Blender ve prosedürel 3D varsayılan değildir.** Yalnız açık bir yaratıcı üstünlük sağlıyorsa ve kalite çıtasını geçiyorsa kullanılır. Gerekçe: V2'deki Cycles kesikleri oyuncak gibi görünüyordu ve kenarları tırtıklıydı.
- **Fotoğraf, kaynaklı görüntü ve AI medyası isteğe bağlı zenginleştirmedir;** üretim bunlara bağımlı olmaz.
- **Varlık düzeyinde kimlik (kullanıcı kararı 2026-12-01):** marka yalnız kompozisyonda değil, her tekil varlıkta görünür. Bu, üretim tekniğinden bağımsızdır: SVG, prosedürel 2D, 2.5D, ikon, veri grafiği, doku, fotoğraf kesiği, AI varlığı, geçiş ya da süs öğesi olabilir.
  - **Varlığa işleyen boyutlar:** biçim dili, çizgi kalınlığı ve karakteri, geometri ve oran, doku, renk ilişkileri, gölgeleme, detay yoğunluğu, perspektif, katman ve derinlik, hareket karakteri, ton.
  - **Ortak ekip testi:** hot dog, lüks saat, fabrika, çanta ve bozuk para aynı editoryal ekibin elinden çıkmış gibi görünmeli.
  - **Renk tek başına yetmez:** genel bir illüstrasyona marka renklerini uygulamak yeterli değildir.
  - **His:** premium ama gösterişsiz; entelektüel ama akademik değil; modern ama kurumsal değil; tanıtım değil editoryal; kendinden emin; gereksiz karmaşa olmadan sofistike.
  - **Kaçınılanlar:** genel stok vektör, çocuk çizgi filmi, oyuncak 3D, kurumsal açıklama grafiği, pano estetiği, tutarsız çizim stilleri.
  - **Kullanılanlar:** kontrollü editoryal doku, ifadeli tipografi, bilinçli negatif alan, ayırt edici siluet, yerinde soyutlama.
  - **Aile, kopya değil:** her varlık aynı biçimi, dokuyu ya da rengi taşımaz. Tanınır bir görsel aile içinde yaratıcı çeşitlilik serbesttir.
  - **Tanınma sorusu** (yaratıcı yargı; sayısal ölçüt ya da kapı değildir): logo, altyazı ve çevre düzen kaldırılsa bu varlık hâlâ Cost & Culture dünyasına ait olabilir mi?
  - **Belgesel kanıt özgün kalır:** markaya yalnız çerçevesi ve sunumu uyarlanır, olgusal içeriği değiştirilmez.
- Hareket zanaatı ve zamanlama kuralları: [motion-playbook](../../docs/motion-playbook.md) R4.4, R6.5, R6.7, R6.8, R7.5, R13.2.

## İllüstrasyon yönü — Direction B "Refined Editorial" (onaylı, kullanıcı kararı 2026-12-01)
Tüm Cost & Culture görsellerinde (uzun video, Short, Carousel, thumbnail ve diğer materyaller) resmi illüstrasyon yönüdür. Yalnız bu markaya aittir; AI & Product Building kendi bağımsız kimliğini korur.
- **Görsel referanslar (yazılı tarifle birlikte kullanılır, yerine değil):** 5 SVG [brand/illustration/reference/](brand/illustration/reference/) (hot dog, saat, çanta, fabrika, bozuk para; üreteç `build_b.py`) · karşılaştırma sayfaları `MEDIA_DIR\library\cost-culture\brand\illustration\` (`direction-b-light-dark.png`, `compare-a-b.png`; [library.json](library.json)).
- **Korunur:** değişken ve incelikli çizgi kalınlığı · seçici kontur · malzemeye özgü zanaat · gravür ve hafif baskı dokusu · sofistike geometri ve perspektif · kontrollü derinlik ve gölgeleme · seçici lime vurgu · premium editoryal karakter.
- **Kontrast:** açık (paper) ve koyu (ink) zeminde yeterli; özellikle ince detay, kıl çizgi ve tarama iki zeminde de okunur.
- **Ölçek:** karmaşıklık ekran boyutuna ve anlatı amacına göre ayarlanır (thumbnail/Short'ta sade siluet, uzun videonun yakın planında tam detay).
- **Aile, kopya değil:** aynı işlem her nesneye mekanik uygulanmaz; tanınır aile korunur, her konunun karakteri korunur.
- Direction A "Retro Editorial" arşivlenmiş deneydir: [brand/illustration/archive/direction-a/](brand/illustration/archive/direction-a/). Üretimde kullanılmaz.

## Varlıklar (P2a)
Vektör: [brand/svg/](brand/svg/) · Raster ve hareket: `MEDIA_DIR\library\cost-culture\brand\` — dizin [library.json](library.json).
Remotion: `remotion/src/cost-culture/` (ayrı giriş `src/cost-culture/index.ts`; mevcut `Root.tsx`'e dokunulmaz).

| Varlık | Kompozisyon | Boyut |
|---|---|---|
| Marka panosu | `CCBrandBoard` | 2400×3900 |
| Sembol + slogan onay sayfası (arşiv) | `CCSymbolReview` | 2400×4560 |
| Profil | `CCProfile` | 800×800 |
| Kanal kapağı | `CCBanner` | 2560×1440 (güvenli alan kodda 1544×423; YouTube'un belirttiği 1546×423'ten 2 px dar, yani daha güvenli tarafta) |
| Filigran | `CCWatermark` | 150×150 [belirsiz: YouTube önerisi ayrıca doğrulanmadı] |
| Bitiş ekranı | `CCEndCard` | 1920×1080, 20 sn |
| Short açılış imzası / kapanış | `CCShortOpen` (`surface: ink\|paper`, alfa) / `CCShortClose` | 1080×1920, 1,6 sn / 2 sn |

Raster/hareket üretimi: `uv run --script channels/cost-culture/brand/render_assets.py` (library.json sha256'larını yeniler).

## Short açılışı
Bağımsız intro **yoktur** (kullanıcı kararı 2026-11-29). İlk içerik sahnesi (hook) 0. karede başlar; `OpenSignature` onun üstünde güvenli alanın sol üstünde çalışır: sembol karesi 10 karede açılır, alt çizgi çizilir, künye kayar, 48. karede 6 karelik çıkışla kalkar. Hook'u geciktirmez, metnin üstüne binmez. Sahne kiti bunu `SceneStack`'in `signature` katmanı olarak ekler.
