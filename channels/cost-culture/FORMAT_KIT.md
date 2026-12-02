# cost-culture — format kiti (anlatımlı Short, 9:16)

Kapsam: Cost & Culture'ın **anlatımlı dikey Short**'u (`format: narrated-short`). Anlatım kullanıcının ElevenLabs ses klonu ([açık karar 29](../../docs/architecture.md#açık-kararlar)); karar 23'ün "anlatım yok" kuralı bu formata uygulanmaz ([açık karar 26](../../docs/architecture.md#açık-kararlar)). Uzun video ve Carousel kitleri ayrı yazılacak (pilot sonrası).

Bu dosya **kanal değerlerini** verir. Kuralların kendisi [motion-playbook.md](../../docs/motion-playbook.md)'dedir; burada tekrar edilmez. Sahne blokları ve prop'ları: [SCENE_KIT.md](SCENE_KIT.md). Marka: [BRANDING.md](BRANDING.md), [brand-tokens.json](brand-tokens.json).

## Teknik profil
| Alan | Değer | Kaynak |
|---|---|---|
| Boyut | 1080×1920 | `tools/src/formats.ts` `short-9x16` |
| fps | 30 (kompozisyon fps'i; süreler saniyede, kare = `toFrame(s, fps)`) | Playbook §11 |
| Süre | ≤60 sn (anlatım sonu + kuyruk + kapanış imzası) | `cs scene-props` denetler; `cs qc` ölçer |
| Anlatım | kullanıcının ElevenLabs ses klonu, `cs voice generate` → `audio/raw/*.wav` → `cs audio-post` → `audio/post/narration.wav` | CLAUDE.md "Ses", açık karar 29 |
| Altyazı | gömülü anlatım altyazısı yok; ekran yazısı = sahne blokları (KineticCaption kelime zamanlı) | Playbook R1.1 |
| Kompozisyon | `CCNarratedShort` (`remotion/src/cost-culture/index.ts`) | bu kit |

## Yapı
1. **Açılış imzası:** `signature: true` → `CCShortOpen` imzası ilk içerik sahnesinin **üstünde** (1,6 sn). Bağımsız intro yok; ilk kare zaten konudur (hook).
2. **Gövde:** `scene-list.json` blokları; her blok bir kelime aralığına (`span`) bağlı. Bir cümle = bir görsel fikir (Playbook R3.1).
3. **Kapanış:** `close: true` (varsayılan) → anlatım + kuyruktan sonra `CCShortClose` (2 sn). Süre hesabına dahildir.

## Güvenli kutu (9:16)
Kanal değeri, Playbook R5.2'nin genel değerinden önce gelir: `brand-tokens.json` `safe_area.vertical` = üst 240 · alt 420 · sol 72 · sağ 150 px (sağda platform düğmeleri, altta başlık/açıklama). Metin ve kahraman öğe bu kutunun içinde kalır; `cs qc visual` dışına taşmayı CRITICAL sayar. Dikey dengeyi kullan (R5.3): kutunun alt yarısı boş kalmaz.

## Tipografi tabanı
- Rol boyutları `type_scale.vertical`; sığdırma yalnız rolün marka minimumuna kadar küçültür (`type_min_px.vertical`), altında sahne render'dan önce "içerik azalt" hatası verir (Playbook R7.2). Minimumlar `[öneri-denenmemiş]`: pilot sonrası `docs/motion-lessons.md` üzerinden ayarlanır.
- Okuma tabanı ve kontrast: Playbook R7.1, R7.4.

## Akış (pilot giriş noktası)
| # | Adım | Kim | Çıktı |
|---|---|---|---|
| 1 | Storyboard (koreografi alanları dahil: `layers[]`, `hero`, `enter`, `hold_s`, `exit`, `beat_id`, `intent`) | creative-director | `storyboard.md`, `motion-intents.json` |
| 2 | Ses üretimi (ElevenLabs ses klonu, `cs voice check` → `cs voice generate --confirm`; ilk kelime ≤0,5 sn) | EP, kullanıcının açık onayıyla | `MEDIA_DIR/.../audio/raw/<ad>.wav` |
| 3 | `cs transcribe` → `cs narration-diff` → **G3** → `cs audio-post` (zaman kaydırmaz) | EP | `words.json`, `narration-deviations.md`, `audio/post/narration.wav` |
| 4 | Sahne listesi | video-editor | `scene-list.json` (şema: SCENE_KIT.md; `words`/`durationInFrames` taşımaz) |
| 5 | `cs scene-props <id> --out <props.json>` | EP | doğrulanmış props (süre words.json'dan) |
| 6 | Render (aşağıda) | EP | `render/preview.mp4` |
| 7 | `cs qc <id>` + `cs qc visual <id>` | EP → quality-control | ölçümler, `qc-report.md` |
| 8 | G4 → yayın paketi → kullanıcının G5'i | kullanıcı | — |

Render (EP; `remotion/` içinde). **Sessiz render + ffmpeg bindirme** — kompozisyon ses çalmaz, props'ta `audio` alanı yoktur:

1. Geçici public klasörü hazırla: `remotion/public/fonts` + props'un andığı medya (`src` yolları `MEDIA_DIR/productions/cost-culture/<id>/` altına görelidir, `..` yasak). `--public-dir=<MEDIA_DIR>` doğrudan **verilmez** (yazı tipleri `staticFile('fonts/…')` ile yüklenir). `cs qc visual` aynı hazırlığı `stageCcPublic` ile kendisi yapar.
2. `npx remotion render src/cost-culture/index.ts CCNarratedShort <tmp>/silent.mp4 --props=<props.json> --public-dir=<geçici-public> --muted --codec=h264 --crf=16 --pixel-format=yuv420p`
3. `ffmpeg -i <tmp>/silent.mp4 -i <MEDIA_DIR>/productions/cost-culture/<id>/audio/post/narration.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -profile:a aac_low -b:a 384k -ar 48000 -ac 2 -movflags +faststart <MEDIA_DIR>/productions/cost-culture/<id>/render/preview.mp4` — `-shortest` yok: görüntü anlatımdan kapanış imzası kadar uzundur, sesin bitişi görüntüyü kesmez.
   `-ac 2` zorunlu: kayıt mono, `cs qc` 2 kanal ister (yoksa CRITICAL); 384k/48 kHz 16:9 hattıyla (`render.ts`) aynı.
4. **Baştaki sessizlik kırpılmaz:** videonun 0. saniyesi kaydın 0. saniyesidir (`cs scene-props` kaydırma yapmaz). Short kaydında ilk kelime ≤0,5 sn'de başlar; oda sesi ayrı dosyaya alınır ya da G3'ten önce Audacity'de baştan kesilir.

**Uçtan uca denenmedi (2026-11-30):** render → bindirme → `cs qc` → `cs qc visual` → `g4-ready` zinciri gerçek kayıtla hiç çalışmadı; ilk pilot render'ında doğrulanır. Kapanıştaki ~2,6 sn sessiz kuyruk `cs qc` sessizlik HIGH'ı verebilir (müzik/SFX yoksa); kasıtlıysa kullanıcı kabul eder.

- **Kapanış (`close`):** dikeyde varsayılan açık; sahne süresine +2 sn (`SHORT_CLOSE_SECONDS`) imza eklenir. Toplam ≤60 sn `cs scene-props`'ta denetlenir; aşarsa hata. `close: false` kapatır.
- **Künye:** dikeyde `SourceStamp variant:'strip'` önerilir (`label` minimumunda ~40 karakter sığar; açılış imzası süresince gizli). Köşe varyantı dikey güvenli alanın dışına düşer → `cs qc visual` CRITICAL.
- **G4:** `cs qc` + `cs qc visual` (ölçüm `qc/visual.json`, önizleme sha256'sına bağlı) → quality-control → `cs g4-ready` çıkış 0. `motion-intents.json` (creative-director) varsa ölçülür; pilot kabulü ≥5 ölçülebilir niyet. ADVISORY G4'ü durdurmaz.

## Kanal kuralları (kısa)
- Her ekran rakamı `claimId` taşır (SCENE_KIT); claimId'siz veri bloğu render'dan önce reddedilir.
- C&C'de yay/elastik hareket yok (Playbook R10.1); easing rolleri token'dan (R11.3).
- Kanala özgü yasaklar: Playbook §12 + [creative-direction](../../.claude/skills/creative-direction/SKILL.md) C&C bölümü.
