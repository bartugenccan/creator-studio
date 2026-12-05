# CC-021 model kullanımı ve süre

| Aşama | Gerçek model | Süre (sn) | Yeni girdi | Cache okuma | Cache yazma | Çıktı |
|---|---|---:|---:|---:|---:|---:|
| Araştırma | claude-sonnet-5-5 | 73.5 | 4 | 13681 | 20288 | 10241 |
| Senaryo v1 | claude-opus-5-5 | 57.5 | 4 | 13327 | 18998 | 6294 |
| Script Doctor v1 | claude-opus-5-5 | 42.9 | 4 | 10683 | 20011 | 4498 |
| Viewer Critic v1 | claude-opus-5-5 | 27.5 | 4 | 11824 | 19050 | 2616 |
| Senaryo v2 | claude-opus-5-5 | 43.7 | 4 | 17912 | 12837 | 4934 |
| Script Doctor v2 | claude-opus-5-5 | 32.8 | 4 | 12548 | 18236 | 3509 |
| Viewer Critic v2 | claude-opus-5-5 | 30.6 | 4 | 12769 | 18239 | 3321 |

Kaynak: Claude CLI modelUsage ve duration_ms. Süreler çağrının toplam süresidir; snapshot, audit ve insan onayı bekleme süresi dahil değildir. Görsel yapım, teknik entegrasyon ve render henüz çalışmadı.

## G2 sonrası

| Aşama | Gerçek model | Süre (sn) | Yeni girdi | Cache okuma | Cache yazma | Çıktı |
|---|---|---:|---:|---:|---:|---:|
| Görsel yön, storyboard ve çekim listesi | claude-opus-5-5 | 42.5 | 2 | 0 | 13971 | 4501 |

İlk görsel yön çağrısı sonuç üretmeden sonlandırıldı. Bu ilk çağrının token kullanımı UNVERIFIED. Ücretli seslendirme henüz çalışmadı.

## Anlatım ve transkripsiyon

- ElevenLabs `eleven_multilingual_v2`, mevcut Bartu Cost & Culture sesi, G2 script.v2.md, 570 karakter, tek ücretli POST. Abonelik sayacı 17.262 → 17.490 (gözlenen fark 228 kredi, yanıt başlığından doğrulanmadı).
- İlk komut MP3 kaydından sonra Ubuntu FFmpeg yolu nedeniyle durdu. Aynı MP3 Windows FFmpeg ile PCM WAV'a dönüştürüldü. İkinci TTS çağrısı yapılmadı. ffprobe WAV süresi 41,749478 sn.
- Yerel faster-whisper small.en (CPU int8), 93 zamanlanmış sözcük. Üç sayısal transkripsiyon yazım farkı, 0 eksik/fazla/tekrar. Model token metriği raporlamadı.

## Hermes ilk izleme kopyası

Koşu: `p-20261203-015244-2926e8a7`. Kamera ve sahne kontrolünden geçmiş ilk kompozisyon, yaratıcı inceleme sürerken ayrı Remotion işinde kodlandı. Üretim G3 geçerli, G4/G5 açık.

| Aşama / deneme | Gerçek model | Süre sn | Girdi | Cache okuma | Cache yazma | Çıktı |
|---|---|---:|---:|---:|---:|---:|
| 02-plan/01-opus | claude-opus-5-5 | 287.7 | 20 | 352803 | 84127 | 30291 |
| 04-art/01-opus | claude-opus-5-5 | 407.3 | 20 | 556281 | 117629 | 39649 |
| 05-build/01-opus | claude-opus-5-5 | 756.3 | 52 | 2752609 | 171984 | 86934 |
| 06-integrate/01-codex | gpt-6.2-sol | 139.0 | 621342 | UNVERIFIED | UNVERIFIED | 5681 |
| 08-review/01-review-1 | claude-opus-5-5 | 174.0 | 32 | 925731 | 113187 | 16743 |
| preflight | Yerel araçlar | 1.7 | — | — | — | — |
| assets | Yerel araçlar | 0.2 | — | — | — | — |
| check | Yerel araçlar | 29.1 | — | — | — | — |

Önizleme: v2/render/first-preview.mp4, 43,776 sn, 1080×1920, 30 fps, H.264/AAC. FFprobe ve tüm akış FFmpeg decode kontrolü geçti. İlk iki geniş/dar edinme denemesi bu koşu içinde durduruldu. Wikimedia dosya sunucusunun 429 yanıtı üzerine yalnız bu sürümün materyal planı, mevcut harici görselsiz tipografik yedeğe geçirildi.
