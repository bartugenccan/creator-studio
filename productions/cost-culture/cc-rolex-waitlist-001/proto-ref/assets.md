PROTOTİP — V4 değildir, yayın adayı değildir. Bütün materyal PENDING RIGHTS REVIEW.

# CC-009 proto-ref — değiştirilebilir asset'ler ve yeniden render

## Nerede ne var
- **Görsel ayarları (tek dosya):** `remotion/src/productions/cc-rolex-waitlist-001/proto-ref/assets.json`. Composition `defaultProps` buradan gelir. Koordinatlar **kaynak piksel** cinsindendir.
- **Medya:** `D:\creator-studio\productions\cost-culture\cc-rolex-waitlist-001\proto-ref\assets\`. Render bu klasörü geçici public dizinine kopyalar; `assets.json` içindeki `src` değerleri bu klasöre göreli yazılır.
- **Kod:** `RefOpen.tsx` (kamera, zamanlama, tipografi) ve `layers.tsx` (çizim). Animasyon yalnız anchor'lara bağlıdır: kadran merkezi, makro odağı, açıklık poligonları. Görsel değişince kurgu, kamera, geçiş, tipografi ve zamanlama aynı kalır.

## Asset listesi

| ID | Sahne (sn) | Dosya | Durum | İdeal çözünürlük | İçerik gereksinimi | Focal / anchor | Crop / oran | Maske |
|---|---|---|---|---|---|---|---|---|
| `watch` | 0–3,4 ve 6,1–9,2 (açılış makrosu, crash zoom-out, iki fiyat, son kompozisyon) | `assets/watch-cutout.png` (kaynak: `n1-rolex-cosmograph-daytona-panda.jpg`, `prep_cutout.py` ile) | **GEÇİCİ.** 1382×1712. Makroda ~1,9× büyütme, yumuşaklık riski var | ≥3000 px yükseklik, saydam PNG | Çelik 126500LN, **beyaz kadran**, siyah seramik bezel, önden ya da hafif üstten, kordon dikey. Replika ve vintage kabul edilmez | `dial {x,y,r}`: kadran merkezi ve bezel dış yarıçapı. `macro {x,y}`: açılış makrosunun merkezi (DAYTONA yazısı) | Dikey; saat kafası görselin ortasında. Kordon uçları `fade` ile söner, crop gerekmez | **Alpha zorunlu.** Yeşil/düz zemin: `prep_cutout.py`. Diğer zeminler: elle maskelenmiş PNG. `fade.top0/top1/bottom1/bottom0`: kordon söndürme oranları |
| `store` | 3,4–6,6 (mağaza 2.5D dolly, fiyat) + 1,9–3,4 (sol yarıda bulanık "perakende dünyası") + örtücü geçiş | `assets/n2-rolex-store-dadeland-mall-july.jpg` | **GEÇİCİ.** 3214×2410, yatay; dikey kadrajda ~1340 px genişlik kullanılıyor | ≥4000×3000 yatay ya da ≥2160×3840 dikey | Gerçek Rolex butiği / yetkili satıcı cephesi; okunur tabela, açık vitrin ve kapı | `frame {cx,cy,w}`: 9:16 kadraj merkezi ve genişliği (`w ≤ h×0,5625`). `focus {x,y}`: dolly odağı (vitrin) | 9:16 kadraj `frame` ile seçilir | `openings`: vitrin ve kapı açıklıklarının **kaynak px poligonları** (iç düzlem bunların arkasından görünür). `occluder {x,y,w,h}`: koyu kapı pervazı kırpımı (örtücü geçiş dokusu) |
| `market` | 1,9–3,4 (sağ yarı) + 6,1–9,2 (ikinci el dünyası arka planı) | `null` → prosedürel koyu showroom ışığı | **GEÇİCİ YER TUTUCU** | 9:16, ≥1440×2560 foto ya da ≥4 sn döngü video (≥1080×1920, 30 fps, yavaş ya da statik kamera, kesim yok) | Koyu, odak dışı ikinci el bayi vitrini / müzayede salonu. **Okunur fiyat, logo ya da kişi yok:** bu arka plan kanıt değil, atmosferdir | Merkez | `objectFit: cover`; otomatik karartma (`brightness .55`, `saturate .6`) | Gerekmez. `kind`: `"image"` ya da `"video"` |
| ses | tümü | `audio/narration-0-855.wav`, `audio/music/ink-pad-dmin.wav`, `audio/sub-hit.wav`, `audio/sfx/*.wav` | own (mevcut CC-009 sesleri + 2 yerel ffmpeg whoosh) | — | — | — | — | — |

## Görseli değiştirme (kısa talimat)
1. **Saat:** Yeni fotoğrafı `assets\` klasörüne koy. Düz yeşil zemin üzerindeyse kesiği üret:
   ```powershell
   & C:\Users\bartu\Desktop\personal\rea-video\.venv\Scripts\python.exe -I productions\cost-culture\cc-rolex-waitlist-001\proto-ref\prep_cutout.py <MEDIA>\proto-ref\assets\yeni.jpg <MEDIA>\proto-ref\assets\watch-cutout.png --check <MEDIA>\proto-ref\qc\watch-cutout-check.jpg
   ```
   Başka zemin için saydam PNG'yi elle hazırla. Ardından `assets.json` içinde `watch.w/h`, `dial` ve `macro` değerlerini yeni görselin piksel koordinatlarına göre güncelle. Kadran merkezini ve bezel yarıçapını bir görüntü düzenleyicide ölçmek yeterli.
2. **Mağaza:** Dosyayı koy. `store.src/w/h` ile `frame`, `focus`, `openings` (vitrin ve kapının 4 köşesi) ve `occluder` (koyu bir pervaz şeridi) değerlerini güncelle.
3. **İkinci el arka planı:** `market.src` değerine `"assets/<dosya>"` yaz, video ise `"kind": "video"` ver.
4. Kontrol için `-Stills` ile birkaç kare al; ardından tam render.

Alternatif: `assets.json`'u kopyala, düzenle ve `-Props <yol>` ile ver. Kaynak koddaki varsayılan değişmez.

## Yeniden render
```powershell
pwsh -File productions\cost-culture\cc-rolex-waitlist-001\proto-ref\render.ps1                        # tam render + master
pwsh -File productions\cost-culture\cc-rolex-waitlist-001\proto-ref\render.ps1 -Props D:\...\assets.alt.json
pwsh -File productions\cost-culture\cc-rolex-waitlist-001\proto-ref\render.ps1 -Stills 0,44,130,240     # yalnız PNG kareler → qc\stills
pwsh -File productions\cost-culture\cc-rolex-waitlist-001\proto-ref\render.ps1 -MasterOnly              # yalnız ffmpeg master (raw mevcutsa)
```
- Çıktı: `D:\creator-studio\...\proto-ref\render\CC009-ref-open.mp4`
- Studio önizleme: `cd remotion; npx remotion studio src/productions/cc-rolex-waitlist-001/proto-ref/index.ts --public-dir <fonts+assets+audio içeren klasör>`
- Kompozisyon: `CC009RefOpen`, 1080×1920, 30 fps, 276 kare.
