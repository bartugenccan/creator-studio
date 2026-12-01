# Varlık paketi — motion benchmark

Kök: `D:\creator-studio\bench\motion-bench\assets\pack\` (medya dizini, repo dışı). sha256 listesi: `D:\creator-studio\bench\motion-bench\assets\pack.sha256`. Üç motor bu klasörün **aynı** kopyasını kullanır. Motorlar varlıkları kendi `public/` (ya da eşdeğeri) klasörüne kopyalar; kopya sonrası sha256 aynı olmalıdır.

Hak notu: Benchmark yayınlanmaz. Commons fotoğrafları CC BY-SA'dır; yayın olursa atıf ve aynı lisansla paylaşım koşulu gelir. Yayın kararı ve hak sorumluluğu kullanıcıdadır (açık karar 21). Sentetik ya da üretilmiş görüntü **yok**.

## Fotoğraflar (kaynak: Wikimedia Commons, lisans dosya sayfasından okundu [resmi Commons])
| ID | Dosya | Kaynak | Lisans / yazar | Çözünürlük | Değerlendirme | Rol |
|---|---|---|---|---|---|---|
| V1 | `src/v1a-queens-combo.jpg` → `pack/photo/v1-full.jpg` | Commons: *$1.5 hot-dog combo at Costco Wholesale Queens, Oct 21 2023, New York 3.jpg* | CC BY-SA 4.0 · Deans Charbal | 3024×4032 (EXIF döndürmeli; normalize 2268×3024) | **Seçildi.** Kadraj: dikey, ürün merkezde, kare genişliğinin ~%85'i. Işık: düz iç mekân, hafif soğuk; tepe ışığı. Doku: susamlı ekmek, parlak sosis, kraft kâğıt; iyi. Ayrım: beyaz masa üstünde yüksek doygunluk farkı, maske temiz. Hareket: durağan, parallaks için uygun. Eksik: bardak sağ kenarda kesik, logosu okunmuyor. | kahraman, A–C |
| V1-fg | `pack/photo/v1-fg.png` | V1'den, `shared/mask.py` (doygunluk eşiği + en büyük bileşen; model yok) | türetilmiş | 2268×3024 RGBA | Kenar temiz, bardak hariç | ön katman |
| V1-bg | `pack/photo/v1-bg.jpg` | V1'den, `shared/bgplate.py` (ürün bölgesi en yakın pikselle doldurulur, 28 px bulanıklık) | türetilmiş | 2268×3024 | Dolgu izleri bulanıklıkla gizleniyor; tam netlikte kullanılamaz | arka katman |
| V1b | `src/v1b-hot-dog-costco.jpg` | Commons: *Hot_dog_costco.jpg* | CC BY-SA 4.0 · Koffermejia (2022-01-15) | 3024×4032 | Reddedildi: alüminyum folyo yansımaları, el, karmaşık arka plan, maske zor | — |
| V2 | `src/v2-food-court.jpg` | Commons: *Food Court of Costco Wholesale (30503545035).jpg* | CC BY 2.0 · GoToVan | 5760×3840 | Kullanılmıyor: yatay, 9:16 kırpmada ürün sığmıyor. Işığı iyi, bardak markası belirgin. Kullanıcının kendi çekimi gelirse bu rol yeniden açılır. | yedek |

## Üretilmiş grafik ve ses (kendi üretimimiz, deterministik)
| ID | Dosya | Üretim | Not |
|---|---|---|---|
| V3 | `pack/card/card.png` (640×300), `pack/card/card-shadow.png` (760×420, pad 60) | `shared/card.py`, tohum 150 | Paper, lif + gren dokusu, ışık sol üstten (V1 ile uyumlu). Yazı yok. |
| V4 | `pack/fonts/*` | `remotion/public/fonts` kopyası | SpaceGrotesk-wght, InstrumentSerif (Regular/Italic), IBMPlexMono (Regular/Medium); OFL metinleri yanında |
| V5 | `shared/tokens.json` | `channels/cost-culture/brand-tokens.json` kopyası | salt okunur |
| V6 | `pack/cpi.json` | `shared/cpi.json`, BLS API v1 | C-004 |
| V7 | `pack/signature/element-00..47.png` | Remotion `CCShortOpen` (surface ink, backdrop yok), mevcut koddan render, kod değişmedi | 1080×1920 RGBA. Üç motora aynı dosya. Marka katmanı test dışıdır. |
| S2 | `pack/audio/sfx-*.wav` | `shared/mix.py`, tohum 1985 | ka-chunk, tick, bass-hit, room-tone. 48 kHz float. ElevenLabs yok. |
| S3 | `pack/audio/mix.wav` | `shared/mix.py` | **Şu an fikstür**: yalnız SFX + oda tonu. Anlatım kaydı gelince yeniden üretilir ve `timing.json` kilitlenir. |
| S1 | anlatım | kullanıcının scratch kaydı → `cs audio-post` | **bekleniyor** |
