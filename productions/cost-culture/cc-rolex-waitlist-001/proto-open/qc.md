PROTOTİP QC — 2026-12-02 · ölçümler [çalıştırıldı] (ffprobe / ffmpeg). Hareket yalnız örnek karelerden, ses yalnız ölçümle değerlendirildi.

# CC-009 sinematik açılış — teknik QC

## Üretim zinciri
- Remotion 4.0.547 render: h264, CRF 18.
- Ardından ffmpeg master:
  - Görüntü: full→tv range, bt709, `yuv420p`, libx264 CRF 16, High profil.
  - Ses: iki geçişli loudnorm (I −14, TP −1,5, LRA 11, linear), AAC 48 kHz 256k.
  - `+faststart`.
- İlk master `yuvj420p` (full range) çıktı; V3 standardına uymak için yeniden kodlandı.

## Ölçümler

| | A-luxury-documentary | B-editorial-film | C-economic-storytelling |
|---|---|---|---|
| Çözünürlük / fps | 1080×1920 / 30 | 1080×1920 / 30 | 1080×1920 / 30 |
| Kare / süre | 276 / 9,216 sn | 276 / 9,216 sn | 276 / 9,216 sn |
| Video | h264 High, yuv420p, tv, bt709 | aynı | aynı |
| Ses | AAC 48 kHz stereo | aynı | aynı |
| Entegre loudness | −13,8 LUFS | −13,9 LUFS | −13,9 LUFS |
| True peak | −2,5 dBTP | −2,7 dBTP | −2,1 dBTP |
| LRA | 2,2 LU | 2,2 LU | 2,2 LU |
| blackdetect (d ≥ 0,1, pix_th 0,10) | yok | yok | 3,27–3,50 sn (0,23 sn)* |
| silencedetect (−45 dB, ≥ 0,4 sn) | yok | yok | yok |
| faststart (moov mdat'tan önce) | evet | evet | evet |
| sha256 | 9b105858a763…b461 | ae53d09da939…53b5 | c9239abb161e…3173 |

\* C'de sütun sahnesi Ink zeminle açılıyor. Künye metni ("One watch, two prices.") ekranda, Dadeland karosu tabandan henüz yükselmeye başlıyor. İlk ölçümde bu boşluk 0,63 sn'ydi; karonun yükselişi "The first" kelimesine çekilince 0,23 sn'ye indi. Kasıtlı bir geçiş, ama telefonda boş an gibi okunabilir.

## Cue kontrolü (kareler 120, 122, 233, 236)
- **4,06 sn, "$17,000":** A ve B'de "$16,900" kare 122'de 8 karelik açılışa başlıyor. C'de sayaç kare 122'de "$0" gösteriyor ve 4,9 sn'de $16,900'e ulaşıyor.
- **7,82 sn, "double":** üç yönde de ≈2× ve lime odak kare 235–236'da giriyor. B'deki lime dolgu 5 karede açılıyor; C'de ikinci karo ve lime çip 5 karede oturuyor.
- **Sahne kesmeleri kelimelere bağlı:**
  - A: 1,86 "two", 2,54 "prices" sonu, 3,28 "The first", 6,58 "The second".
  - B: 1,38 "has" (bölünme), 2,54, 3,28, 6,58.
  - C: 3,28, 6,58.

## Gözle kontrol (sheet'ler)
- Metinler dikey güvenli alanda (y 240–1500, x 72–930/1008 arası).
- Her karede en fazla bir lime odak var.
- On Paper lime yalnız dolgu olarak kullanılıyor. Kaynak satırları mono 30 px.
- A'nın son planı bezel ve düğmelerde; kadran yarım ama kasıtlı yakın plan.

## Dosyalar
`MEDIA_DIR\productions\cost-culture\cc-rolex-waitlist-001\proto-open\qc\` altında:
- `<yön>-sheet.jpg`: 0,5 sn aralıklı 18 kare, 6×3.
- `<yön>-first-frame.jpg`
- `compare-ABC.jpg`: satır başına bir yön, 0,5–8,5 sn arası 1 sn aralıklı.
- `cue-frames-120-122-233-236.jpg`

## Doğrulanmayanlar
- **Ses dinlenmedi.** Müzik/SFX dengesi, sub-hit'in telefon hoparlöründe duyulup duyulmadığı ve 8,55 sn'deki anlatım kesiminin doğallığı yalnız ölçümle (loudness, peak, sessizlik) değerlendirildi.
- **Hareket gerçek zamanlı izlenmedi.** Push, kayma, bölünme ve yükselme hareketleri yalnız 0,5 sn aralıklı ve cue karelerinden görüldü. Hareket akıcılığı, titreme ve okuma süresi doğrulanmadı.
- Büyütülmüş kırpımların telefonda netliği yalnız küçültülmüş sheet'lerde görüldü. Tam çözünürlükte risk: A'nın kadran makrosu ve B'nin match cut duvar saati (yaklaşık 3,4×).

## Değişmeyenler
- V1, V2 ve V3 medyası: 13 dosya oturum başındaki sha256 listesiyle aynı.
- Repo'da `proto-open` dışında, CC-009 ve `remotion/src/cost-culture` altında, oturum başından sonra değişen dosya yok.
- `state.json` değişmedi.
