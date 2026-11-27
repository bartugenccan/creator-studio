# Windows kurulumu

## Makine ve araçlar
Etiketler: [çalıştırıldı] bu kurulumda komutla görüldü (2026-11-24) · [envanter] vault `envanter.md`.

| Öğe | Durum |
|---|---|
| Windows 11 Pro 10.0.26200, Ryzen 5 5600G, 16 GB RAM | [envanter] |
| GPU: GTX 1080 Ti 11 GB, sürücü 582.78 | [çalıştırıldı] |
| Node v24.16.0 / npm 11.13 | [çalıştırıldı] |
| Python 3.14.5 (sistem) · uv 0.13.2 · uv'ye kurulu CPython 3.12.15 | [çalıştırıldı] |
| FFmpeg / ffprobe 9.0.1 full build (gyan.dev) | [çalıştırıldı] |
| Git 2.54 · Claude Code 2.1.326 | [çalıştırıldı] |
| gh 2.98 · yt-dlp 2026.10.26 (makinede var; Creator Studio **kullanmaz**, bkz. [edit-plan.md](edit-plan.md) § Görüntü dosyası edinme) | [envanter] |
| D: 477 GB (~345 GB boş) | [envanter] |
| Audacity 4.0.2 (`C:\Program Files\Audacity 4\bin\Audacity4.exe`, winget `Audacity.Audacity`, 2026-11-25) | [çalıştırıldı] |
| faster-whisper 1.2.1 · ctranslate2 4.9.1 (`tools/transcribe/.venv`), model `small.en` HF önbelleğinde | [çalıştırıldı, 2026-11-25] |
| OBS | Kurulu değil [çalıştırıldı, 2026-11-27]; kendi oyun kaydı kullanılacak ilk videodan önce kullanıcı kurar |

## Yollar
- Repo: `C:\Users\bartu\Desktop\personal\creator-studio`
- `MEDIA_DIR=D:\creator-studio` — 2026-11-24 itibarıyla klasör yok [çalıştırıldı]. İlk medya yazan komut (`cs start`) oluşturur.
- `D:\creator-studio-media` yok [çalıştırıldı]; hiçbir komut bu yola erişmez.
- `.env` (gitignore) `MEDIA_DIR` ve gerekirse `ELEVENLABS_API_KEY` taşır; değerleri kullanıcı girer.

## Node / TypeScript (`cs` CLI)
Faz 2'de kurulur: `npm install`, sonra `npm run cs -- <komut>`.

## faster-whisper (Faz 4)
- `tools/transcribe/` altında uv projesi, Python 3.12 venv: `uv sync --frozen --project tools/transcribe`. Ayrıntı ve doğrulama: [edit-plan.md](edit-plan.md) § Transkripsiyon.
- Pilot: CPU, `compute_type=int8`, `word_timestamps=True`. Komut: `npm run cs -- transcribe <id>`.
- GPU isteğe bağlı: Pascal (GTX 1080 Ti) float16 desteklemez → `int8`; CUDA 12.x + cuDNN 9 gerekir, CUDA 13 Pascal'ı desteklemez [web]. Denenmedi.

## Remotion (Faz 4)
- Kuruldu: `remotion`, `@remotion/cli`, `@remotion/captions` 4.0.547 (exact pin), React 19.3.1, 2026-11-25 [çalıştırıldı]. Kurulum: `cd remotion && npm install`.
- İlk render Chrome Headless Shell 158.0.8127.2'yi indirir (~303 MB, `remotion/node_modules/.remotion/`).
- Duman testi: `npm run render:blank` (Windows'ta geçti [çalıştırıldı]).
- Remotion public dir yalnız ilgili prodüksiyonun alt klasörüdür; kök `.env` Remotion bundle'ına girmez (yalnız `remotion/.env*` ve `REMOTION_*` ortam değişkenleri okunur; `remotion/` içinde `.env` tutulmaz, `remotion.test.ts` denetler).

## Audacity — anlatım kaydı
Kuruldu: Audacity 4.0.2, 2026-11-25, kullanıcı onayıyla [çalıştırıldı]. Audacity 4'ün arayüzü 3.x'ten farklıdır; aşağıdaki ayarlar menü yolu vermez. Ayarların yeri ilk kayıtta kullanıcıyla birlikte doğrulanır [belirsiz].

Kayıt ayarları:
- Proje hızı **48000 Hz**, kayıt kanalı **mono**.
- Kayıt sırasında efekt uygulanmaz (gürültü azaltma, kompresör, normalize yok). Temizleme audio-post aşamasında ffmpeg ile yapılır.
- Kaydın başında **~5 sn sessiz oda sesi** bırakılır (gürültü profili için).
- Dışa aktarma: **WAV, 24-bit PCM, mono, 48 kHz**.
- Dosya adı: `narration-<id>-take<NN>.wav` (ör. `narration-gaming-gta6-living-world-001-take01.wav`).
- Kayıt doğrudan prodüksiyonun medya klasörüne: `D:\creator-studio\productions\<channel>\<id>\audio\raw\`.
- Senaryo dışına çıkılırsa sorun değil: farklar G3'te `narration-deviations.md`'ye yazılır, `script.vN.md` değişmez.

## OBS
İki kullanım: AI kanalının ekran kaydı ve Gaming'de kullanıcının kendi oyun kaydı (açık karar 18). Pilotta kullanılmadı. Kurulu değil; aşağıdaki ayar adları OBS'nin kendi arayüzünden ilk kayıtta kullanıcıyla doğrulanır [belirsiz].

**Oyun kaydı ayarları** (amaç: `cs footage` ve `cs render`'ın sorunsuz okuduğu, sabit kare hızlı, hızlı aranabilen dosya):
- Çözünürlük: taban ve çıkış **1920×1080**. Oyun 1080p'den yüksekse çıkış yine 1080p.
- Kare hızı: **30 fps sabit (CFR)**. Ağır çekim gerekecek oyunda 60 fps; o zaman tüm kayıt 60.
- Kodlayıcı: **H.264**. Tercih donanım kodlayıcı (NVIDIA NVENC H.264; makinedeki GTX 1080 Ti bunu destekler), yoksa x264. HEVC ve AV1 kullanılmaz: 1080 Ti AV1 çözemez, HEVC/AV1 kesimi yavaşlatır.
- Profil **High**, renk **NV12 / Rec. 709**, aralık **Limited (partial)**.
- Hız denetimi: kalite tabanlı (NVENC'te CQP/CQ, x264'te CRF) yaklaşık **18–20**. Hedef görsel kayıpsız; dosya boyutu ikinci önceliktir.
- **Anahtar kare aralığı: 1 sn** (0 = otomatik bırakılmaz). Pilotun YouTube kaydında ortalama ~4.4 sn idi; kısa aralık önizleme ve ince ayarı hızlandırır.
- B-kare: en çok 2.
- Kapsayıcı: **MKV** (çökmede dosya kurtulur), kayıttan sonra MP4'e **remux** (OBS'nin otomatik remux seçeneği). `cs asset add`'e MP4 verilir.
- Ses: oyun sesi tek iz, 48 kHz. Render klip sesini kullanmaz (`concat a=0`), ses yalnız referanstır. Mikrofon kayda alınmaz.
- Dosya adı: OBS'nin tarih-saat adı kalabilir; kayıt doğrudan repo, vault ve `MEDIA_DIR` dışına (ör. `D:\captures\`) yazılır, `cs asset add` kopyasını alır.

**Oyun içi ayar (kayıttan önce):** mümkünse HUD, mini harita, görev metni ve bildirimler kapatılır; fotoğraf modu ya da sinematik kamera tercih edilir. Temiz kare montajda birinci önceliktir; `cs footage` HUD'lu adayı cezalandırır.

**Manifest:** satır `source_type: user_provided`, edinme `cs asset add --method own-capture --evidence "oyun: <ad, platform> · kayıt: <tarih, araç ve ayar>"`. Hak durumu açık karar 21'e göre (VERIFIED, `verified_by: user`). Yayıncının video politikası kendi kayda da uygulanır; bu not değişmez. Uzun kayıttan klip çıkarma: `.claude/skills/footage-matching/SKILL.md`.

## Lisans notları
**Remotion Free License** [resmi, LICENSE.md, Copyright 2026; Türkçe özet]:
- Uygun olanlar: birey; en çok 3 çalışanlı kâr amaçlı kuruluş; kâr amacı gütmeyen kuruluş; ticari kullanmadan değerlendirme yapan.
- İzin verilen: video ve görsel oluşturmak için ticari ya da ticari olmayan kullanım.
- Yasak: Remotion türevini satmak, kiralamak ya da lisanslamak.
- Lisans Remotion 5.0'da biraz değişecek; sürüm yükseltmeden önce yeniden okunur.
- Toplu render ve otomatik video ürünleri için ayrı ücretli lisans (Automators) var. Creator Studio kişisel üretim hattıdır; ürünleştirilirse lisans yeniden değerlendirilir.
- Codec patentleri kapsanmaz [resmi, License FAQ, 2026-11-24]: H.264/AVC, HEVC, AAC gibi codec'lerin üçüncü taraf patentleri kullanıcının sorumluluğudur. Bireysel YouTube yüklemesi için ek lisans gerekip gerekmediği değerlendirilmedi ve varsayılmadı.

**Uygunluk teyidi:** kullanıcı kanalları **birey** olarak işletiyor (kullanıcı beyanı, 2026-11-25). Bu nedenle Free License kapsamında. Kuruluşa geçilirse yeniden değerlendirilir. Hukuki tavsiye değildir.

**ElevenLabs:** yalnız SFX ve Voice Isolator; kullanılırsa planın ticari hakları kontrol edilir.

**Müzik:** YouTube Audio Library (kullanıcı indirir, manifest'e girer).
