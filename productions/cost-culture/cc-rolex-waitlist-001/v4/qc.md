V4 QC — 2026-12-02. Ölçümler [çalıştırıldı] (ffprobe / ffmpeg). Hareket yalnız kare şeritleri ve still'lerden görüldü; ses **dinlenmedi**, yalnız ölçüldü. Teknik QC'nin geçmesi yaratıcı başarı anlamına gelmez; yaratıcı karar kullanıcınındır. Bu, `cs qc` / G4 kaydı değildir.

**Kullanıcı yaratıcı kararı (2026-12-02):** V4 yaratıcı açıdan yayın kalitesinde bulundu, yeni görsel revizyon gerekmiyor. Bu bir hak, G4 ya da G5 onayı değildir; materyal PENDING RIGHTS REVIEW kalır. Kayıt: `channels/creative-preferences.json` → `cc-v4-publish-quality-reference`.

# CC-009 V4 — teknik QC

## Ölçümler

| | `D:\creator-studio\productions\cost-culture\cc-rolex-waitlist-001\v4\render\CC009-V4.mp4` |
|---|---|
| Çözünürlük / fps | 1080×1920 / 30 |
| Kare / süre | 1350 / 45,013 sn (anlatım 42,82 sn + kuyruk) |
| Video | h264 High, yuv420p, tv range, bt709 (Remotion CRF 18 → ffmpeg CRF 16), ~5,1 Mb/s |
| Ses | AAC LC 48 kHz stereo ~253k |
| Entegre loudness | −13,9 LUFS (hedef −14) |
| Peak (ebur128) | −1,7 dBFS (sınır −1,5 dBTP) |
| LRA | 2,3 LU |
| blackdetect (d ≥ 0,1, pix_th 0,10) | 1 aralık: 26,97–27,10 sn (4 kare). Kasıtlıdır: zoom-through'da kararmış kapının içi (ink #141414 eşiğin altında kalıyor), ardından Bölüm 3 karanlıktan çıkıyor. |
| silencedetect (−45 dB, ≥ 0,4 sn) | yok |
| faststart | evet (moov, mdat'tan önce) |
| sha256 | `3b1616136c155ee87d4c718ac807a6f91e32f8e731cff180ed1b767471ff96e9` |
| Typecheck | `npx tsc -p tsconfig.json` temiz |

## Görsel kontrol (`qc/` dosyaları)
- `contact-sheet.jpg`: 1,5 sn aralıklı 30 kare. `first-frame.jpg`.
- `stills/fNNNN.png`: kareler 0, 44, 236, 420–1349 arası 20 kare. `sheetA/B/C.jpg`: still panoları; C, düzeltme sonrası halidir.
- Geçiş şeritleri:
  - `strip-tilt.jpg` (444–478)
  - `strip-pan.jpg` (680–712)
  - `strip-zoomthrough.jpg` (788–830)
  - `strip-stamp.jpg` (1066–1094)
  - `strip-pagelift.jpg` (1122–1157)
  - `strip-pullback.jpg` (1213–1269)

**Gözlenenler (kare düzeyinde):**
- 0–276 kareler proto-ref açılışıyla aynı kurguda. 236. karede tek lime odak var (etiket I'in çipi sönmüş). Makro ölçeği düşürüldü.
- **Tilt:** 449–469 arasında etiket I ve saat yön bulanıklığıyla aşağı çıkıyor, ip kadrajda kesintisiz kalıyor. Kart 474'te "2021" ile oturuyor.
- **Alıntı:** kelimeler cue ile geliyor. Vurgu yalnız dört anahtar kelimede. "customers"tan sonra diğer kelimeler sönük, kaynak satırı kartın altında.
- **Kapı:** izolasyon ve kepenk kapı poligonuna oturuyor. "Enough money / ≠ access." üstte okunuyor. 794–800'de metin sönerken ROLEX tabelasının üstünden geçiyor (kısa çakışma).
- **Zoom-through:** ~806'da kapı açıklığı kadrajı dolduruyor. 809–812 ink, 818'den itibaren Bölüm 3 açılıyor.
- **Kâğıt / fark:** 925'te perfore çizgi ve kopma görünüyor. "≈ 1× retail" kartın içinde (ilk still'de taşıyordu, düzeltildi). Kopan parçanın arka yüzünde saat baskısı var. "≈ another Daytona" metni artık etiketle çakışmıyor (ilk still'de çakışıyordu, düzeltildi).
- **Damga:** 1073–1080'de iniyor. "NOT A GUARANTEED PROFIT" 1093'ten itibaren görünüyor.
- **Sayfa kalkışı:** 1127–1152 arasında kâğıt dönerek yukarı kalkıyor, altında ink dünya hazır.
- **Kapanış:** geri çekilme 1219–1262. Kalabalık bulanık ve koyu. "being chosen."da yalnız kahraman etiketin çipi lime, ışık da onun üstünde.
- **Güvenli alan:** metinler x 72–930, y 240–1500 içinde. Mono etiket satırları ≥30 px (kalabalıktaki küçük kopyalar hariç; onlar okunmak için değil).

**Bu turda yapılan düzeltmeler** (1 tur still incelemesi, sonra tam render):
1. Alıntı kartı alt yarısı boştu: yazı 70 → 84 px, kart 1000 → 900 px.
2. "≈1× retail" kartı taşıyordu: küçültüldü.
3. "≈ another Daytona" lime etiketle çakışıyordu: parçanın altına taşındı.
4. Kapanış zayıftı: son itme 0,53 → 0,74, kalabalığın derinlik bulanıklığı artırıldı.
5. Kapı sahnesinde üst karartma güçlendirildi.
6. Uydurma bir dolar tutarı ("≈ $18K") koddan çıkarıldı; yalnız oran (≈1×) kalıyor.

## Doğrulanmayanlar
- **Ses dinlenmedi.** 26 SFX olayının yoğunluğu, whoosh'ların doğallığı ve müzik dengesi yalnız ölçümle değerlendirildi. Telefonda kalabalık gelebilir.
- **Hareket gerçek zamanlı izlenmedi.** Sarkaç salınımının doğallığı, damga sarsıntısının rahatsız edip etmediği, alıntı ve metinlerin okuma süreleri doğrulanmadı.
- Kapı sahnesinde "Enough money" satırı ROLEX tabelasına yakın. Bu still'lerde okunur görünüyor, ama telefonda kontrol edilmeli.
- Zoom-through'daki 4 karelik koyu geçiş kasıtlı. Platform ya da izleyici bunu "siyah kare" olarak algılayabilir.
- Bölüm 3'teki saat baskısı (grayscale + multiply), ürünün renkli fotoğrafının işlenmiş halidir; ürün içeriği değişmez. Kopan parçanın arka yüzündeki saat aynı görselin küçük kopyasıdır ve ikinci bir ürün fotoğrafı değildir.

## Değişmeyenler
- proto-ref render sha256: `7f238f6cad52fd49…` (aynı). proto-ref kodu ve belgeleri bu işte değişmedi; ortak katmanlar oradan yalnız import edilir.
- V1/V2/V3, proto-open ve `state.json` değişmedi. Ana Root'lara kayıt yapılmadı.
- Yeni ElevenLabs, harici AI ya da ücretli çağrı yok. Earshot, Hermes, Fable ve advisor kullanılmadı. Commit, push ve yayın yok.
