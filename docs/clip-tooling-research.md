# Uzun gameplay videolarından senaryoya uygun klip bulma — araştırma

- Tarih: 2026-11-25
- Hazırlayan: EP'nin çağırdığı salt-okur araştırma alt ajanı; EP düzeltmeleri ve ölçümleri aşağıda.
- Durum: **yalnız araştırma.** Hiçbir şey kurulmadı, kod ya da skill yazılmadı. Bileşenler yalnız onları kullanan fazda (aşama 14) yazılır.
- Etiketler: [çalıştırıldı] [diskte] [resmi] [web] [belirsiz] [varsayım]. Puanların ve maliyetlerin tamamı **tahmindir**; gameplay üzerinde test yapılmadı.

## EP düzeltmeleri ve ölçümleri (rapordan önce okunmalı)

1. **AV1 çözme hızı ölçüldü** [çalıştırıldı, 2026-11-25, kaynak #3 ez-k5ZhOpx4]:
   - CPU (libdav1d, ffmpeg 9.0.1): 30 sn 1080p60 → 2,75 sn, yaklaşık **11× gerçek zaman**. 62 dakikalık dosyanın tamamı ≈ 6 dakika.
   - CPU, 1 fps + ölçekleme örneklemesi: 30 sn → 2,29 sn.
   - GPU: `-hwaccel cuda` "Decode error rate 1 exceeds maximum" ile düştü; `av1_cuvid` "Error while opening decoder: Invalid argument" verdi. **GTX 1080 Ti AV1 çözemez; analiz CPU'da yapılır.** Hız tek geçiş tasarımı için yeterli.
2. **Remotion ve AV1:** Remotion 4.0.547'nin paketlediği compositor ffmpeg'i (n7.1) libdav1d/av1, opus, h264 ve vp9 çözücülerini içeriyor [çalıştırıldı]. AV1 dosyayla gerçek bir `OffthreadVideo` render'ı **denenmedi** [belirsiz]. Bu yüzden öneri yine de klipleri H.264'e yeniden kodlamaktır.
3. **Kesim çıktısı:** rapor 60 fps'i korumayı öneriyor. Kompozisyon sözleşmesi 30 fps (`creator-motion-system`, [diskte]). EP önerisi: varsayılan **H.264 CFR 30 fps**; 60 fps yalnız ağır çekim gereken satırda. Karar aşama 14'te.
4. **Anahtar kare aralığı** ortalama 4,37 sn, en fazla 5,5 sn [çalıştırıldı]. Stream copy bu yüzden kesin kesim yapamaz; rapordaki "stream copy önerilmez" doğru.
5. **yt-dlp:** rapor "kurulu, hariç" diyor; `docs/setup-windows.md` de envantere dayanarak "makinede var" diyor. 2026-11-25 PATH kontrolünde **bulunamadı** [çalıştırıldı]. Her iki durumda da hiçbir adım indirme içermez.
6. **Deno** PATH'te yok [çalıştırıldı]; gerekmez.
7. **Manifest açıkları (rapor §8.9) gerçek** [diskte]:
   - `tools/src/assets.ts` → `ACQUISITION_METHODS` dört değer alıyor; türetilmiş klip için değer yok.
   - `segment_start`/`segment_end` zorunlu ve `cs manifest validate` (`tools/src/manifest.ts:151`) `in` değerini bu aralıkla karşılaştırıyor; zaman ekseni (klip mi kaynak mı) belgede tanımlı değil.
   - "Klibin hak durumu kaynağınkinden iyi olamaz" kuralı kodda **yok**.
   - Bunlar, pano kartındaki edinme yöntemi sorusuyla birlikte aşama 14'ten önce karara bağlanmalı. Şema değişikliği gerekir.
8. **Bulut seçenekleri** (Twelve Labs, Gemini, VideoDB) hakları `PENDING` olan görüntünün üçüncü tarafa yüklenmesi demektir. Varsayılan değildir; kullanıcı kararıdır. VideoDB MCP'nin URL/YouTube linki istemesi indirme yasağıyla çelişir → **kullanılamaz**.
9. **Fiyatlar** alt ajanın 2026-11-25'te resmi sayfalardan okuduğu değerlerdir; EP yeniden doğrulamadı.

## Sonuç (EP özeti)

**Hazır bir araç bu işi uçtan uca yapmıyor. Öneri: mevcut araçların birleşimi + küçük özel katman, tamamen yerel.**

- ffmpeg tek çözme geçişinde sahne skoru (`scdet`) ve 2 saniyede bir kare çıkarır; zaman damgaları `showinfo` PTS'inden gelir.
- Kareler zaman damgası yakılmış 3×3 kontakt sayfalarına dizilir.
- `footage-scout` alt ajanı (yalnız Read/Write) sayfaları gruplar hâlinde okur ve benzer kare dizileri için yapılandırılmış etiketler yazar (mekân, saat, hava, araç, eylem, kamera, HUD/UI). Saniyeyi model değil kod hesaplar. İndeks kaynağın sha256'sına bağlıdır, sonraki videolarda yeniden kullanılır.
- Shot-list satırı başına en fazla 5 gerekçeli aday; sonra aday çevresinde 4 fps ile giriş/çıkış karesi seçilir.
- Kesim: input seeking + H.264 yeniden kodlama, tutamaklı. Tekrar eleme: pHash + zaman örtüşmesi. Klip başına önizleme sayfası.
- Manifest'e `PENDING RIGHTS REVIEW`; mevcut shot-list → manifest → edit-plan → `cs manifest validate` akışı değişmez.
- Tahmini maliyet (1 saatlik kaynak): Sonnet 5.5 ile ≈ $1,1–1,9; Claude Code aboneliğinde plan limitinden düşer [belirsiz].
- **Yapmadan önce:** 5–10 dakikalık bir dilim ve 5–8 shot-list satırıyla küçük bir deneme (bake-off).

---

# Alt ajan raporu (tam metin)

Aşağıdaki metin alt ajanın raporudur. EP düzeltmeleri yukarıdadır; çelişkide yukarıdaki bölüm geçerlidir.

## 1. Yönetici özeti

1. **Hazır bir skill/repo bu işi uçtan uca çözmüyor.** "Uzun, anlatımsız oyun videosunda shot-list satırına uyan anı bul, sırala, gerekçelendir, kare-doğru kes, tekrarı ele" işini yerel ve Windows'ta yapan, bakımı süren bir araç bulunamadı. Var olanlar ya (a) yalnız kare çıkarıp özet yazan Claude Code skill'leri (fabriqaai, mugnimaestra), ya (b) yalnız düzenleme yapan ffmpeg MCP'leri (Kinocut, video-audio-mcp, Video_Editor_MCP), ya da (c) videoyu **buluta yükleyen** arama/anlama servisleri (Twelve Labs, VideoDB, Gemini).
2. **Transkript eşleme anlatımsız görüntüde neredeyse değersiz.** faster-whisper hattı yalnız anlatım için kalmalı.
3. **En güçlü öneri:** yerel ffmpeg + kontakt sayfası + Claude alt ajan indeksi + iki aşamalı eşleme + kare-doğru kesim + tekrar eleme + manifest'e `PENDING RIGHTS REVIEW`.
4. **Zaman damgası her zaman kare PTS'inden ya da dosya adından gelir, model metninden asla gelmez.**
5. **Bulut seçenekleri** hakları `PENDING` görüntünün yüklenmesini gerektirir; karar kullanıcınındır. Hukuki değerlendirme yapılmadı.
6. **Donanım:** GTX 1080 Ti (Pascal) AV1 çözemez [resmi; EP ölçümüyle doğrulandı]. PyTorch'un Pascal için son hazır wheel'i 2.14.x (cu126) [resmi]; GPU'lu yerel model yolları isteğe bağlı kalır.
7. Öneri 5–10 dakikalık bir dilimde bake-off ile doğrulanmalı (§9).

## 2. En iyi mevcut skill'ler ve repolar

Hiçbiri kurulmadı ya da çalıştırılmadı. GitHub "son push" = API `pushed_at`; aktif bakım kanıtı değildir.

### 2.1 Claude Code skill / plugin / MCP / CLI

| Ad / URL | Doğrulanan | Varsayım / risk | Yerel | CC entegrasyonu | Son push · Lisans |
|---|---|---|---|---|---|
| **Twelve Labs Claude Code plugin** — https://github.com/twelvelabs-io/twelve-labs-claude-code-plugin | README [resmi]: `/plugin marketplace add …`, `TWELVELABS_API_KEY`. Yerel dosya, URL ya da Drive indeksler; görüntü, eylem, ses ve ekran metninde doğal dil araması; sync-analyze Pegasus 1.5 | Yerel dosyayı indekslemek buluta yüklemek demek [varsayım]. Oyun sahnesinde zaman kesinliği [belirsiz] | Hayır | Resmi plugin | 2026-10-08 · MIT |
| Twelve Labs MCP | `twelvelabs-io/twelvelabs-mcp-server` GitHub API'de 404 [çalıştırıldı] | `mcp-alpic`, "Jockey MCP" yalnız arama özetinden [web/belirsiz] | Hayır | MCP | — |
| **fabriqaai/ffmpeg-analyse-video-skill** | README [resmi]: alt ajanlar kare gruplarını okuyup `batch_N_analysis.md` yazar, ana bağlama görüntü girmez. 30 dk üstünde 60 kare sınırı | 1 saatte 60 kare: klip bulmak için çok seyrek; eşleme yok. **Alınacak olan desen, kod değil** | Evet | Skill | 2026-02-15 · MIT |
| **mugnimaestra/video-frames-skill** | README [resmi]: Python + ffmpeg, `--max-frames`, sahne değişimi, zaman damgası yakma, token tahmini | Eşleme ve kesim yok | Evet | Skill | 2026-03-18 · [belirsiz] |
| **Kinocut** (eski mcp-video) — https://github.com/kyanitelabs/mcp-video | README [resmi]: yerel, korkuluklu FFmpeg düzenleme MCP'si; kontakt sayfası/storyboard; hesap ya da yükleme yok | Sahne anlama yok | Evet | MCP | 2026-11-25 · Apache-2.0 |
| misbahsy/video-audio-mcp · Kush36Agrawal/Video_Editor_MCP | Varlık ve meta [çalıştırıldı] | README okunmadı [belirsiz]; durgun | Evet | MCP | 2025 · MIT |
| **VideoDB skills / Director** | README [resmi]: sunucu tarafı; MCP yerel dosya almaz, URL/YouTube linki alır | MCP yolu **proje kuralıyla çelişir**; SDK yolu bulut yüklemesi | Hayır | Skill + MCP | MIT / Apache-2.0 |
| **WyattBlue/auto-editor** | README [resmi]: hareket/ses eşiğiyle kesim | Anlam bilmez; oyunda ayırt ediciliği düşük | Evet | Skill | 2026-11-25 · Unlicense |
| google-gemini/gemini-cli | Apache-2.0 [çalıştırıldı] | Video yükleme akışı okunmadı [belirsiz] | Hayır | Ayrı CLI | Apache-2.0 |
| remotion-dev/skills | Render skill'leri [resmi] | Görüntü analizi yapmaz | — | Skill | — |
| oaustegard/claude-skills · ItachiDevv/claude-video-analyzer · emdashcodes/claude-code-plugins · videoseek-mcp | Yalnız meta/arama [çalıştırıldı/web] | İçerik okunmadı [belirsiz] | ? | ? | — |

### 2.2 Yapı taşları

| Ad | Doğrulanan | Varsayım / risk | Sürüm · Lisans |
|---|---|---|---|
| **ffmpeg** 9.0.1 (kurulu) | `select='gt(scene,0.4)'` + `tile`; `scdet` için "iyi değerler [8.0, 14.0]"; input seeking transcode'da kare-doğru; `-c copy` yalnız I-frame'de böler [resmi] | Uzun kesintisiz planlarda sahne kesimi seyrek → sabit aralıklı örnekleme şart | — |
| **PySceneDetect** | `AdaptiveDetector` hızlı kamera hareketinde iyi [resmi] | Ayrı çözme geçişi | 0.7.3 · BSD-3 |
| OpenCV | win_amd64 wheel var [çalıştırıldı] | AV1'de seek davranışı [belirsiz]; ffmpeg CLI daha öngörülebilir | Apache-2.0 |
| OpenCLIP / SigLIP2 / PE-Core | Apache-2.0 modeller [çalıştırıldı] | Oyun kavramlarında doğruluk [belirsiz]; torch pini | MIT |
| Florence-2 · Moondream2 · Qwen3-VL-8B | Lisanslar [çalıştırıldı] | Pascal hızı/kalitesi [belirsiz]; Qwen 8B 11 GB VRAM'e nicemlemesiz sığmaz | — |
| ultralytics (YOLO) | **AGPL-3.0** [çalıştırıldı] | Nesne sayar, sahne anlamı vermez | — |
| **imagehash** | pHash/dHash | Eşik kalibre edilmeli | 4.3.2 · BSD-2 |
| LosslessCut | CLI/HTTP otomasyonu sınırlı; smart cut deneysel [resmi] | Elle inceleme aracı; çekirdek olmaz | GPL-2.0 |
| decord | 2021'den beri bakımsız [çalıştırıldı] | Kullanılmamalı | — |

## 3. Yaklaşımların karşılaştırması

| Yaklaşım | Anlatımsız GTA VI'ya uygunluk |
|---|---|
| A. Transkript eşleme | ~0: anlatım yok |
| B. ffmpeg sahne skoru / `scdet` | Sınır bulur, anlam vermez |
| C. PySceneDetect | B'den iyi sınır; anlam yok; ek geçiş |
| D. Sabit aralıklı örnekleme | ffmpeg `fps` filtresiyle |
| E. Kontakt sayfası + Claude görüş | Yüksek: mekân, saat, hava, araç, eylem, HUD tarifi [test edilmedi] |
| F. CLIP/SigLIP gömme | Orta: ön eleme |
| G. Yerel VLM | Orta-düşük |
| H. Gemini (bütün video) | Kapsam yüksek; 1 fps hızlı harekette ayrıntı kaçırabilir [resmi]; yükleme gerekir |
| I. Twelve Labs | Yüksek (iddia); yükleme gerekir |
| J. auto-editor eşiği | Yalnız menü/ölü an ayıklar |

**Bu PC için pratik birleşim: B + D + E** (gerekirse F ön filtre).

### Puanlar (1–10, hepsi tahmin)

Sütunlar: Sahne anlama · Senaryo eşleme · Zaman doğruluğu · Windows · Claude Code · Hız · Maliyet · Bakım.

| Çözüm | Sahne | Eşleme | Zaman | Win | CC | Hız | Maliyet | Bakım |
|---|---|---|---|---|---|---|---|---|
| **1. Önerilen: yerel ffmpeg + sayfa + alt ajan indeksi + iki aşamalı eşleme** | 8 | 8 | 9 | 9 | 9 | 6 | 8 | 8 |
| 2. #1 + SigLIP2/PE ön filtre | 8 | 8 | 9 | 6 | 7 | 7 | 8 | 5 |
| 3. Gemini Flash-Lite / 3.8 Flash | 7 | 7 | 5 | 9 | 6 | 8 | 9 | 7 |
| 4. Twelve Labs plugin | 8 | 8 | 7 | 8 | 9 | 8 | 5 | 7 |
| 5. VideoDB | 6 | 6 | 6 | 7 | 6 | 7 | 6 | 6 |
| 6. fabriqaai olduğu gibi | 5 | 3 | 4 | 7 | 8 | 7 | 8 | 6 |
| 7. Kinocut / ffmpeg MCP'leri | 1 | 1 | 8 | 7 | 8 | 7 | 10 | 6 |
| 8. Yerel VLM | 5 | 5 | 8 | 5 | 4 | 4 | 10 | 4 |
| 9. Transkript eşleme | 1 | 1 | — | 9 | 9 | 8 | 10 | 9 |
| 10. auto-editor | 2 | 1 | 7 | 8 | 6 | 7 | 10 | 7 |

## 4. Önerilen mimari

### İlkeler
- Kod ölçer ve keser; Claude bakar ve seçer; kullanıcı onaylar.
- Zaman damgasının tek kaynağı ffmpeg kare PTS'i ve dosya adındaki kare indeksi. Model yalnız kare kimliği (`f000123`) döndürür.
- İndeks kaynak dosyaya (sha256) bağlı, prodüksiyona değil.
- Mevcut hat değişmez: girdi storyboard.md + shot-list.csv; çıktı `PENDING RIGHTS REVIEW` manifest satırları ve klip dosyaları.

### Bileşenler (aşama 14'te yazılır)

| Bileşen | Ne yapar | Kim çalıştırır | Nerede |
|---|---|---|---|
| `tools/footage/footage.py` | `index` (tek geçiş: sahne skoru, örnek kare, sayfa) · `frames` (aday çevresi yoğun kare) · `extract` (kesim, pHash, önizleme) | EP, `uv run --frozen` | Repo |
| İsteğe bağlı `cs footage …` | Mevcut MEDIA_DIR yol denetimlerini yeniden kullanır | EP | `tools/src` |
| `footage-scout` alt ajanı (Read, Write) | indeks modu ve eşleme modu | EP; önce `cs snapshot`, sonra `cs audit` | `.claude/agents/` |
| `footage-matching` skill'i | İndeks şeması, etiket sözlüğü, puanlama, tutamak varsayılanı | footage-scout, EP | `.claude/skills/` |

ffmpeg komutlarını EP çalıştırır; Creator Studio alt ajanlarında Bash yoktur.

### Yerleşim
- `D:\creator-studio\research` ve `\scripts` **önerilmez**: betikler repoda (sürümlü, audit kapsamında), araştırma metni prodüksiyon klasöründe. D: yalnız medya.
- Kaynak düzeyi türev medya (kareler, sayfalar, `index.json`): `D:\creator-studio\library\gta-vi\<sha256-ilk12>\` [varsayım; `library/` bugün yok, EP kararı].
- Prodüksiyona özgü eşleme: `productions/gaming-entertainment/<id>/footage/{candidates.json,candidates.md}` [varsayım].
- Klipler önce MEDIA_DIR altında ara klasöre, sonra EP `cs asset add` ile `assets/` altına.

## 5. İş akışı (komutlar tarif amaçlı, çalıştırılmadı)

0. **Kaynağı kaydet:** ffprobe, sha256, kaynağın kendi `PENDING` manifest satırı.
1. **Tek çözme geçişi** (`split` ile iki dal): `scdet` → sahne kesim zamanları; `fps=1/2,scale=640:-2,showinfo` → 2 sn'de bir kare, gerçek `pts_time`. 62 dk ≈ 1.860 kare. Zincir test edilmedi [belirsiz].
2. **Kontakt sayfaları:** 3×3 (≈207 sayfa) ya da 4×4 (≈117 sayfa); hücreye kare kimliği ve `HH:MM:SS` yakılır (Windows'ta drawtext kaçışı [belirsiz]).
3. **İndeks:** footage-scout 15–20 sayfalık gruplarla okur; benzer kare dizisi başına kayıt: `{first_frame, last_frame, location_type, landmark?, time_of_day, weather, vehicles[], people, action, camera, hud_visible, minimap_visible, ui_overlay, motion, shot_quality, notable}`. Zaman alanını kod hesaplar; segment üst sınırı ör. 20 sn.
4. **Kaba eşleme:** shot-list satırı gereksinimlere ayrılır, etiketlerle eşlenir; satır başına ≤5 aday, 1–10 puan, gerekçe, riskler. Sıra: gereksinim > temizlik (HUD/UI yok) > hareket/kompozisyon > süre > tekrar cezası.
5. **İnce ayar:** aday ±6 sn, 4 fps kare; ajan kare kimliği seçer, kod seek ofsetini ekleyip 30 fps kareye yuvarlar [test edilmedi].
6. **Kesim:** `-ss (in − handle) -i kaynak -t (süre + 2·handle)` + yeniden kodlama; tutamak varsayılanı 1 sn [varsayım]. H.264, `yuv420p`, `+faststart`. fps için yukarıdaki EP notu 3'e bakın.
7. **Tekrar eleme:** zaman örtüşmesi > %50 → teke indir; 3–5 karenin pHash'i ile yakın tekrar uyarısı.
8. **Önizleme:** klip başına 6 karelik sayfa + düşük çözünürlüklü MP4; `candidates.md`.
9. **Manifest:** `PENDING` → `cs asset add` → kullanıcı onayı → EP `VERIFIED` + `verified_by`/`verified_at`. Klibin hak durumu kaynağınkinden iyi olamaz.

## 6. Bağımlılıklar (yalnız tarif)

| Bileşen | Durum |
|---|---|
| ffmpeg/ffprobe 9.0.1 | Kurulu [çalıştırıldı] |
| Python 3.12 (uv) | faster-whisper venv'i var; `footage.py` için ayrı lock önerilir |
| imagehash, pillow, numpy | PyPI'de [çalıştırıldı]; kurulmadı |
| scenedetect, opencv-python | İsteğe bağlı |
| torch 2.14.1+cu126, open-clip-torch | İsteğe bağlı; Pascal için pin şart [resmi]; torchvision eşleşmesi [belirsiz] |
| google-genai / twelvelabs | Yalnız bulut onayı verilirse; anahtarlar `.env`'de |
| Deno · yt-dlp | PATH'te yok [çalıştırıldı]; gerekmez / hariç |

## 7. Tahmini API maliyetleri (okuma 2026-11-25; EP yeniden doğrulamadı)

**Claude** [resmi, platform.claude.com pricing + vision]:

| Model | Giriş / çıkış ($/1M) | Batch |
|---|---|---|
| Opus 5.5 | 4 / 20 | 2 / 10 |
| Sonnet 5.5 | 2 / 10 | 1 / 5 |
| Haiku 5.5 | 0,10 / 0,50 (≤100k) | 0,05 / 0,25 |

Görüntü token'ı ⌈w/28⌉×⌈h/28⌉: 1920×1080 sayfa ≈ 2.691 token.

| Seçenek | Sayfa | Giriş | Çıktı [varsayım] | Haiku | Sonnet | Opus |
|---|---|---|---|---|---|---|
| 3×3, 1920×1080 | ~207 | ~557k | ~83k | ~$0,10 | ~$1,94 | ~$3,89 |
| 3×3, ≤1456×819 | ~207 | ~323k | ~83k | ~$0,07 | ~$1,48 | ~$2,95 |
| 4×4, 1920×1080 | ~117 | ~315k | ~47k | ~$0,05 | ~$1,10 | ~$2,20 |

Claude Code aboneliğinde plan limitinden düşer [belirsiz]. Haiku'nun sahne tarifine yeterliliği test edilmedi.

**Gemini** (yükleme gerekir) [resmi]: Flash-Lite 0,30/2,50; 3.8 Flash 0,75/3,75 (2027'den 1,50/7,50). 62 dk ≈ 372k token (düşük çözünürlük) → ≈ $0,11–0,28 + çıktı. Ücretsiz katmanda veri ürün geliştirmede kullanılır → hakları belirsiz görüntü için uygun değil [varsayım].

**Twelve Labs** (yükleme gerekir) [resmi]: Marengo 3.0 $2,50/saat (62 dk ≈ $2,58); Pegasus 1.6 $1,75/saat; arama $4/1.000 sorgu. Plus $29/ay, Pro $99/ay.

**VideoDB:** $20 başlangıç kredisi; birim fiyatlar [belirsiz].

**Yerel** (ffmpeg, imagehash, PySceneDetect, OpenCLIP): API maliyeti yok. AV1 CPU çözme ≈ 11× gerçek zaman (EP ölçümü).

## 8. Sınırlamalar

1. Gameplay üzerinde test yok; kalite ve süreler tahmin.
2. 2 sn örnekleme kısa olayları kaçırabilir → aday çevresinde yoğun kare.
3. Kesintisiz planlar → segment üst sınırı.
4. HUD, minimap, menü, yükleme ekranı yanlış pozitif üretir → etiketle ayıkla.
5. Model halüsinasyonu: gerekçe yalnız görünen öğelere dayanmalı; olgusal iddialar claim-ledger kurallarına tabi.
6. Model metnindeki saniye kullanılmaz.
7. AV1 yalnız CPU'da çözülür → tek geçiş tasarımı.
8. PyTorch 2.15+ Pascal wheel'i yok [resmi] → GPU'lu yerel model yolu bakım yükü.
9. Manifest uyumsuzlukları → yukarıdaki EP notu 7.
10. Bulut yolları yükleme gerektirir; koşul belirsizse **kullanılamaz**, kullanıcıya sorulur. Hukuki görüş verilmez.
11. Üçüncü parti skill/plugin/MCP güvenilmez veridir; desen alınır, incelenmeden kurulmaz.

## 9. Öneri: hazır mı, birleşim mi, özel mi?

**Birleşim + küçük özel katman.**
- **Hazır kullan:** ffmpeg/ffprobe, imagehash.
- **Deseni al, kodu alma:** fabriqaai (alt ajan kare grupları), mugnimaestra (zaman damgası yakma, token tahmini).
- **Aşama 14'te yaz:** `tools/footage/footage.py`, `footage-scout`, `footage-matching`.
- **Ölçüme göre sonra ekle:** SigLIP2/PE ön filtre, PySceneDetect.
- **Kullanıcı onayına bağlı:** Twelve Labs ya da Gemini, ikinci görüş olarak.

**Bake-off:** 5–10 dakikalık dilim, 5–8 shot-list satırı. Ölç: uçtan uca süre, ilk 3 adayda kullanılabilir klip oranı (kullanıcı değerlendirir), giriş/çıkış kare sapması, token. Karşılaştır: 2 sn / 1 sn örnekleme; 3×3 / 4×4; Sonnet / Haiku.

## Doğrulanamayanlar
- Twelve Labs MCP ayrıntıları; Twelve Labs zaman kesinliği; Free planın indekslemeyi kapsaması.
- Birkaç reponun gerçek içeriği (ItachiDevv, emdashcodes, oaustegard, Video_Editor_MCP, video-audio-mcp, videoseek-mcp, clifs, CLIPxGamePhysics).
- torchvision/torch 2.14.1 eşleşmesi, sm_61, onnxruntime-gpu Pascal, Florence-2 + transformers 5.x.
- Gemini MM:SS > 60 dk; token/sn ifadesi; Gemini 4 Hydrogen fiyatı.
- VideoDB fiyatları, Marengo 3.5 saatlik maliyeti.
- Claude Code aboneliğinde kare maliyeti; Read aracının görüntü küçültmesi.
- Remotion'da AV1 `OffthreadVideo` render'ı; OpenCV'nin AV1 seek'i.
- `scdet`+`split`+`showinfo` zinciri, PySceneDetect `-d`, Windows drawtext kaçışı.
- Claude/VLM/CLIP'in gameplay'i ne kadar doğru tarif ettiği.
