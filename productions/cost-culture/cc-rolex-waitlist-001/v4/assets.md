CC-009 V4 — tam video (45,0 sn). Yaratıcı inceleme kopyasıdır: yayın paketi değildir ve G4/G5 kaydı yoktur. Bütün materyal PENDING RIGHTS REVIEW. `temp: true` olan görseller geçicidir.

# CC-009 V4 — değiştirilebilir asset'ler

Bütün görseller ve kadraj/maske ayarları tek bir dosyada tutulur: `remotion/src/productions/cc-rolex-waitlist-001/v4/assets.json`. Bu dosya Composition `defaultProps`'udur. Animasyon kodu yalnız buradaki kaynak-piksel anchor'larını okur (kadran merkezi, kapı poligonu vb.). Görsel değişince kamera, zamanlama, geçişler ve tipografi aynı kalır. Medya dosyaları repoda değil, `D:\creator-studio\productions\cost-culture\cc-rolex-waitlist-001\v4\assets\` altında durur.

## Asset listesi

| ID | Sahne (sn) | Dosya (MEDIA …/v4/) | Durum | İdeal | İçerik gereksinimi | Odak / kırpım | Saydamlık / maske |
|---|---|---|---|---|---|---|---|
| `watch` | 0–3,4 makro + crash · 6,1–15,6 kadran izolasyonu · 27,1–37,9 baskı + kopan parçanın arka yüzü · 37,5–41,4 kapanış | `assets/watch-cutout.png` (1382×1712) | GEÇİCİ | ≥3000 px yükseklik, saydam PNG | Gerçek 126500LN, beyaz kadran, önden, kordon dikey. Replika, vintage ve başka referans kabul edilmez. | `dial {x,y,r}`: kadran merkezi ve yarıçapı (izolasyon halkası buna oturur). `macro {x,y}`: açılış makrosunun odağı. | Alfa kanalı zorunlu. `fade`: kordon uçlarının söndüğü bant (yükseklik oranı). |
| `store` | 1,9–6,6 (açılış, 2.5D vitrin) · 22,8–27,1 (kapı izolasyonu, kepenk, zoom-through) | `assets/n2-rolex-store-dadeland-mall-july.jpg` (3214×2410) | GEÇİCİ | ≥4000×3000 yatay, açık vitrin + açık kapı | Yetkili satıcı cephesi, içerisi görünür; okunur fiyat yok. | `frame {cx,cy,w}`: açılış kadrajı. `accessFrame {cx,cy,w}`: kapı sahnesi kadrajı. `focus`: açılış dolly odağı. | `openings`: vitrin ve kapı poligonları (kaynak px). `door`: kapı poligonunun sırası (izolasyon, kepenk ve zoom-through bu poligonu kullanır). `occluder {x,y,w,h}`: açılıştaki örtücü pervaz kırpımı. |
| `market` | 1,9–3,4 sağ yarı · 6,1–15,6 | `null` → prosedürel koyu showroom ışığı | GEÇİCİ yer tutucu | 9:16 ≥1440×2560 foto | Koyu ikinci el bayi vitrini ya da müzayede salonu; okunur fiyat yok | `w,h` | — |
| Rolex 2021 kartı | 15,6–23,1 | (kod) | own | — | Alıntı birebir script.v3 SCREEN satırıdır. Değişirse `Act2.tsx` → `QUOTE` | — | — |
| Ses | tümü | `audio/narration.wav`, `audio/music/`, `audio/sfx/`, `audio/sub-hit.wav` | own | — | Anlatım onaylı tam kayıttır (42,82 sn). Değişirse `cues.ts` içindeki `v3/words.json` kelime zamanları da güncellenmelidir. | — | — |

Sahne zamanları kelime cue'larına bağlıdır (`cues.ts` → `W`). Aynı anlatımla görsel değiştirmek zamanlamayı bozmaz.

## Görsel nasıl değiştirilir
1. Yeni dosyayı `D:\creator-studio\productions\cost-culture\cc-rolex-waitlist-001\v4\assets\` altına koy.
2. `assets.json`'da ilgili bloğun `src`, `w` ve `h` alanlarını güncelle. Anchor'ları yeni görselin **kaynak piksel** koordinatlarıyla gir:
   - **watch:** `dial` (kadran merkezi + yarıçap), `macro` (makro odağı), `fade` (kordon söndürme bantları). Yeşil zeminli bir fotoğraftan kesik üretmek için: `& <REA venv python> -I productions/cost-culture/cc-rolex-waitlist-001/proto-ref/prep_cutout.py <giriş.jpg> <çıkış.png> --check <kontrol.jpg>`. Başka zeminli görseli elle maskeleyip (PNG alfa) doğrudan vermek de olur.
   - **store:** `frame`, `accessFrame`, `openings` (vitrin ve kapı poligonları), `door` (kapı poligonunun sırası), `occluder`.
   - **market:** `src` verilirse prosedürel ışık yerine fotoğraf kullanılır.
3. Gerçek görsel geldiğinde `temp: false` yap ve `asset-manifest.csv`'ye satır ekle (durum PENDING RIGHTS REVIEW; VERIFIED'a yalnız kullanıcı onayıyla geçilir).
4. Önce kareleri kontrol et, sonra tam render al (aşağıda).

Repo dosyasını değiştirmeden denemek için: `assets.json`'un kopyasını düzenleyip `-Props` ile ver. `_doc` alanı zararsızdır.

## Render komutları (PowerShell 7, repo kökünden)
```powershell
# tam video + master → D:\creator-studio\productions\cost-culture\cc-rolex-waitlist-001\v4\render\CC009-V4.mp4
pwsh -File productions/cost-culture/cc-rolex-waitlist-001/v4/render.ps1

# başka görsel setiyle
pwsh -File productions/cost-culture/cc-rolex-waitlist-001/v4/render.ps1 -Props D:\...\my-assets.json

# yalnız kontrol kareleri (qc\stills\fNNNN.png)
pwsh -File productions/cost-culture/cc-rolex-waitlist-001/v4/render.ps1 -Stills "0,44,236,440,560,760,960,1040,1085,1300"

# render varsa yalnız master'ı yeniden al
pwsh -File productions/cost-culture/cc-rolex-waitlist-001/v4/render.ps1 -MasterOnly
```
Betik geçici bir public dizini kurar: yazı tipleri ile MEDIA `v4/assets` ve `v4/audio` buraya kopyalanır, repoya medya girmez. Sonra `CC009V4`'ü h264 CRF 18 ile render eder. Master: tv range, bt709, yuv420p, CRF 16, iki geçişli loudnorm −14 LUFS / −1,5 dBTP, AAC 48 kHz 256k, +faststart. Yeni medya üretmez, ücretli servis çağırmaz.

## Kaynak dosyalar
- Kod: `remotion/src/productions/cc-rolex-waitlist-001/v4/`
  - `index.ts`, `Root.tsx`: `CC009V4` kompozisyonu, 1350 kare
  - `V4.tsx`: bölüm geçişleri, grade ve ses
  - `Act1.tsx`: 0–15,6 sn; onaylı proto-ref açılışı + kadran izolasyonu
  - `Act2.tsx`: 15,6–27,1 sn; alıntı kartı → pan → kapı
  - `Act3.tsx`: 27,1–37,5 sn; etiketler, kâğıt dünya, fark, damga
  - `Act4.tsx`: 37,5–45 sn; kalabalık ve "being chosen"
  - `cards.tsx`, `motion.ts`, `cues.ts`, `audio.tsx`, `assets.json`
- Ortak katmanlar proto-ref'ten okunur ve değiştirilmez: `proto-ref/layers.tsx` (Watch, StorePlanes, SwingTag, TagText…).
- Prototip (`proto-ref/`), V1–V3 ve proto-open dosyaları değişmedi.
