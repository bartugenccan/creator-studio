PROTOTİP QC — 2026-12-02 · ölçümler [çalıştırıldı] (ffprobe / ffmpeg). Hareket yalnız kare şeritlerinden görüldü; ses **dinlenmedi**, yalnız ölçüldü. Teknik QC'nin geçmesi yaratıcı başarı anlamına gelmez.

# CC-009 proto-ref — teknik QC

## Ölçümler

| | `render/CC009-ref-open.mp4` |
|---|---|
| Çözünürlük / fps | 1080×1920 / 30 |
| Kare / süre | 276 / 9,216 sn |
| Video | h264 High, yuv420p, tv range, bt709 (Remotion CRF 18 → ffmpeg CRF 16) |
| Ses | AAC LC 48 kHz stereo 256k |
| Entegre loudness | −13,9 LUFS (hedef −14) |
| True peak | −2,3 dBTP (sınır −1,5) |
| LRA | 2,1 LU |
| blackdetect (d ≥ 0,1, pix_th 0,10) | yok |
| silencedetect (−45 dB, ≥ 0,4 sn) | yok |
| faststart | evet (moov, mdat'tan önce) |
| sha256 | `7f238f6cad52fd491aa8143b006110442dabd6b926c6fb2eea03934975d1528a` |
| Typecheck | `npx tsc -p tsconfig.json` temiz |

## Görsel kontrol (`qc/` dosyaları)
- `contact-sheet.jpg`: 0,5 sn aralıklı 18 kare. `first-frame.jpg`.
- `cue-frames.jpg`: kareler 31, 44, 56, 64, 122, 137, 235, 275.
- `strip-crash.jpg` (28–47), `strip-occluder.jpg` (92–111), `strip-whip.jpg` (180–199), `strip-double.jpg` (222–241): 1/30 sn kare şeritleri.
- `watch-cutout-check.jpg`: kesik, dama zemin üzerinde.

**Gözlenenler (kare düzeyinde):**
- Crash zoom-out: 31–40. kareler arasında bulanıklık azalarak kahraman kadraja iniyor. Arka plan ve başlık farklı oranda ölçekleniyor. "Daytona" ~34. kareden itibaren saatin arkasında; kordon ucu ve bezel harflerin altını örtüyor.
- Örtücü: ~100–102. karelerde pervaz kadrajı tamamen kaplıyor; sahne değişimi bu aralıkta (101). Siyah kare yok, blackdetect temiz.
- Whip: ~186–194. karelerde mağaza solda yön bulanıklığıyla çıkarken ink dünya sağdan giriyor; ikisi aynı karede. Saat ~197'de netleşip çapasına oturuyor.
- Cue'lar: etiket flip'i 119–132 ("$17" 122); kaynak satırı 137; lime çip 167; etiket II 224–236 arasında 2× boya ulaşıyor; "≈2×" 231–239 ("double" 235); künye 244. kareden başlıyor.
- Son karede etiket II'nin yüksekliği etiket I'in tam 2 katı (230 → 460 px, aynı ölçek). Son karede tek lime odak var. 224–232 arasında etiket I'in çipi sönerken etiket II dolmaya başlıyor; bu kısa çakışmada iki lime aynı anda görünüyor.
- Güvenli alan: metinler x 72–930, y 240–1500 içinde. Etiket II'nin alt kenarı son karede ~1470. Kaynak satırları 30 px IBM Plex Mono (marka `label` alt sınırı).

**Bu turda yapılan yaratıcı düzeltmeler** (2 tur, sonra durdum):
1. İlk render'da crash küçük ve yukarıda kalan bir saate iniyordu; başlık öznenin arkasında değil üstündeydi. Kahraman kadraja iniş (z 1,38) ve "two" ile geri çekilme eklendi.
2. Son karede künye kordon ucuyla çakışıyordu: C sahnesinde kordon söndürmesi kısaltıldı.
3. Parlama süpürmesi sisli görünüyordu: bant daraltıldı, yoğunluk 0,55 → 0,30.

## Doğrulanmayanlar
- **Ses dinlenmedi.** SFX yoğunluğu, whoosh'ların doğallığı ve müzik dengesi yalnız ölçümle değerlendirildi. 12 SFX olayı var; telefonda kalabalık gelebilir.
- **Hareket gerçek zamanlı izlenmedi.** Sarkaç salınımının doğallığı, dolly'nin titreme yapıp yapmadığı ve okuma süreleri doğrulanmadı.
- Makro (0–1 sn) kaynak görselden ~1,9× büyütülmüş. Tam çözünürlükte kabul edilebilir göründü, ama telefonda yakından bakınca yumuşak olabilir.

## Değişmeyenler
- Proto-open (A/B/C) render sha256'ları aynı: `9b105858a763…`, `ae53d09da939…`, `c9239abb161e…`.
- V1/V2/V3 kodu ve medyası, `proto-open/` kodu, `state.json` ve ana Root dosyaları bu oturumda değişmedi. (`remotion/src/cost-culture/Root.tsx` oturum başında zaten değişmiş görünüyordu; bu iş ona dokunmadı.)
- Yeni ElevenLabs, harici AI ya da ücretli çağrı yok. Earshot, Hermes, Fable ve advisor kullanılmadı. Commit yok.
