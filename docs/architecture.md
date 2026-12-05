# Mimari

Ayrıntılı gerekçeler ve tüm kurallar: [plan.md](plan.md) (v1, rev. 4). Bu belge çalışan sistemin özetidir ve fazlar ilerledikçe güncellenir.

> **2026-12-01 ([açık karar 28](#açık-kararlar)):** `gaming-entertainment` ve `beat-explainers` repodan kaldırıldı. Aşağıdaki faz kayıtlarında ve kapanmış kararlarda geçen Gaming/Short adları tarihseldir; güncel ajan ve skill listesi: [agents-and-skills.md](agents-and-skills.md).

> **2026-12-04:** [Anime in Bits](../channels/anime-in-bits/CHANNEL.md) üçüncü aktif kanaldır. `anime-explainer` dikey profili, aynı vault şemasını ve G1–G5 hattını kullanır. Ichigo V3, yayınlanmamış onaylı iç inceleme kopyası olarak kayıtlıdır. [Kanal üretim tarifi](../channels/anime-in-bits/WORKFLOW.md)

## Bileşenler
| Katman | Ne | Nerede |
|---|---|---|
| Executive Producer (EP) | Ana Claude Code oturumu: aşama makinesi, kapılar, kabul/ret | `CLAUDE.md` + `/produce` skill'i (Faz 2) |
| Alt ajanlar | 10 uzman | `.claude/agents/*.md` (Faz 2 ve 4) |
| Skill'ler | Ortak üretim skill’leri ve Anime in Bits kanal skill’i | `.claude/skills/<ad>/SKILL.md` |
| `cs` CLI | durum, kapılar, snapshot/audit, transkripsiyon, manifest, QC, yayın | `tools/` (TypeScript) + `tools/transcribe/` (Python 3.12 + faster-whisper, uv) |
| Remotion | motion graphics ve render | `remotion/` (Faz 4) |
| Fikir kuyruğu | fikir durumunun tek kaynağı | vault `icerik/fikirler/` ([idea-schema.md](idea-schema.md)) |
| Üretim durumu | üretimin tek kaynağı | `productions/<channel>/<id>/state.json` |
| Medya | ham kayıt, görüntü, render | `MEDIA_DIR=D:\creator-studio` |
| Yerel sırlar | OAuth token'ları, upload journal, snapshot'lar | `.cs-local/` (gitignore) |

Alt ajanlar başka alt ajan çağıramaz; bu yüzden EP ana oturumdur.

## Ajanlar
| Ajan | Kanal | Çıktı | Faz |
|---|---|---|---|
| research-agent | ortak | research.md, sources.csv, claim-ledger.md | 2 |
| idea-evaluator | ortak | `evaluations/<channel>/<id>.md` (yalnız öneri) | 2 |
| scriptwriter | ortak | story-analysis.md, outline.md, script.vN.md | 2 |
| script-doctor | ortak | review-script-doctor.md | 2 |
| viewer-critic | ortak | review-viewer.md | 2 |
| creative-director | ortak | director-notes.md, storyboard.md, shot-list.csv | 4 |
| sound-designer | ortak | sound-design-plan.md, audio-cue-sheet.csv | 4 |
| motion-graphics | ortak | Remotion bileşen/sekans kodu | 4 |
| video-editor | ortak | edit-plan.json (audio-post/render EP'nin `cs` komutları; açık karar 11) | 4 |
| quality-control | ortak | qc-report.md | 4 |
| screen-recording-agent | AI | recording-guide.md (OBS) | AI pilotu |

İncelemeler aktif kanallarda sıralı ve birbirinden bağımsızdır: Script Doctor → Viewer Critic (`stages.ts` → `REVIEWS`). Her biri yalnız aynı `script.vN.md` + `claim-ledger.md` + kanal belgesini görür. EP sentezi (`script-review.md`) ikisi bitince yapılır.

Faz 2'de yazılanlar [diskte]: 8 ajan (`.claude/agents/`), 5 skill (`produce`, `story-research`, `scriptwriting`, `script-review`, `gaming-video-essay`), `templates/`, `fixtures/gaming-toy-fixture-001/`. Sorumluluk, girdi, çıktı ve sahip tablosu: [agents-and-skills.md](agents-and-skills.md). Hiçbir alt ajanın Bash aracı yoktur.

Eleştirmenler sha256 hesaplayamadığı için EP `npm run cs -- review-info <id>` çalıştırır: güncel senaryo adı + sha256 (eleştirmen istemine) ve mevcut incelemelerin hash haritası (`script-review.md` frontmatter'ına). Komut hiçbir şey yazmaz.

Uçtan uca test [çalıştırıldı, 2026-11-25]: `tools/test/e2e-phase2.test.ts` fixture fikri sandbox vault'ta inbox → evaluated → selected → `cs start --fixture` → RESEARCH → STORY → SCRIPT → 5 sıralı inceleme (her biri snapshot → yazma → audit) → sentez → G2 → aşama 9'a götürür. Toplam 37/37 test geçiyor. Bu test gerçek alt ajan çalıştırmaz; ajanların içeriği yerine fixture dosyalarını yazar.

Faz 3'te yazılanlar [diskte, 2026-11-25]: `channels/{gaming-entertainment,ai-product-building}/` altında `CHANNEL.md`, `EDIT_STYLE.md` ve `BRANDING.md`.
- `CHANNEL.md` ile `EDIT_STYLE.md`'nin "Sabit" bölümü yalnız PROMPT.md §3'te sabitlenmiş bilgiyi taşır. Ajanlar bunları kanal belgesi olarak okur.
- `BRANDING.md` ve `EDIT_STYLE.md`'nin "Seçenekler" bölümü karar bekler. Ajanlar bunları kural olarak kullanmaz.
- Ad kontrolleri [çalıştırıldı]:
  - YouTube handle için `/@handle` sayfası istendi; 404 "muhtemelen boş" demektir.
  - `.com` için Verisign RDAP sorgulandı; 404 "kayıtlı değil" demektir.
- Yazı tipi lisansları `google/fonts` deposunun `ofl/` dizininden kontrol edildi.
- Renk kontrastları WCAG formülüyle hesaplandı.
- `components/` klasörleri plan gereği Faz 4'te, storyboard'da kullanılan bileşenlerle oluşur.

Faz 4'te yazılanlar [diskte, 2026-11-25] — **kısmi**:
- **Kod** (`tools/src/`):
  - `editplan.ts`: words/edit-plan sözleşmeleri, sahne zamanlaması.
  - `narration.ts`: `cs narration-diff`.
  - `manifest.ts`: `cs manifest validate|attribution`.
  - `audiopost.ts`: `cs audio-post`.
  - `render.ts`: `cs render`, `cs export-final`.
  - `qc.ts`: `cs qc`. `previewsheets.ts`: `cs qc` kare sayfaları (varsayılan, `--no-sheets` kapatır; G4'e bağlı değil).
  - `g4ready.ts`: `cs g4-ready` G4 paketi öncesi denetim (CRITICAL + kabul edilmemiş HIGH + eski ölçüm/sayfa; salt okunur). `claims.ts`: `cs claims` senaryonun kullandığı iddialar ↔ ledger, araştırma tur sınırı 3 (salt okunur). İkisi de G1–G5 sha bağlarını değiştirmez (iyileştirme turu madde 13).
  - `captions.ts`: `cs captions`.
  - `transcribe.ts`: `cs transcribe` (faster-whisper → `words.json`).
  - `assets.ts`: `cs asset add` (kullanıcının edindiği dosyayı manifest satırına hash'iyle bağlar).
  - G3 ve G4 kapıları `ops.ts`'te.
  - Sözleşmeler: [edit-plan.md](edit-plan.md).
- **Ajanlar** (6): creative-director, gameplay-researcher, sound-designer, video-editor, quality-control, motion-graphics.
- **Skill'ler** (7): creative-direction, media-sourcing, sound-design, audio-post, video-quality-control, creator-motion-system, gaming-retro-cinematic.
- **Remotion** [çalıştırıldı, 2026-11-25]: `remotion/` ayrı paket, 4.0.547 exact pin, Chrome Headless Shell 158.0.8127.2. Windows'ta `Blank` (mp4) ve `GamingTokensSmoke` (still) render edildi. Still, repo dışındaki `brand-tokens.json`'ın bundle'a girdiğini ve letterbox çubuklarını piksel örneğiyle doğruladı. Kök `.env` bundle'a girmez (yalnız `remotion/.env*` ve `REMOTION_*` okunur). Not: `--pixel-format yuv420p` verilse de ffprobe çıktıyı `yuvj420p` gösterdi; `cs render` ↔ Remotion bağlanırken QC (yuv420p bekler) için ele alınacak.
- **Testler** [çalıştırıldı, 2026-11-25]: 72 test; 70 geçiyor, 2 atlanıyor. `remotion.test.ts`: snapshot/audit `remotion/node_modules` ve `remotion/out`'u hash'lemez, `remotion/.env*` yok, Remotion paketleri tek ve tam sabit sürüm, video sözleşmesi, token dosyasında sabit renk yok. Atlananlar gerçek faster-whisper testleridir (kütüphane ve CLI). İkisi de `CS_TEST_WHISPER_WAV` verilince çalışır; verildiğinde ikisi de geçti. `cli.test.ts` ayrıca `cs transcribe` ve `cs asset add` için aşama alt sınırı ile başarılı yolu sınar. Yeni dosyalar: `assets.test.ts`, `transcribe.test.ts`. `cli.test.ts`, gerçek `cli.ts` sürecini sandbox'a karşı çalıştırır: aşama alt sınırları (çıkış 2), `--denoise`/`--file` ayrıştırma, narration-diff → `gate approve G3`, yanlış aşamada G4 reddi ve CRITICAL bulguda `cs qc` çıkış 1. Bunlardan `phase4-media.test.ts` gerçek ffmpeg ile şu zinciri çalıştırır: test tonu → narration-diff → G3 → audio-post → render → QC → G4 → export-final. Ayrıca kasıtlı bozuk bir dosyada QC'nin siyah kare, loudness, 25 fps ve faststart eksikliğini yakaladığını sınar.
- **Yazılmayanlar**:
  - Pilot Remotion bileşenleri (`RetroTitleCard`, `CaptionTrack`, `EvidenceLabel`, `FootageFrame`, `GrainOverlay`): storyboard'dan sonra yazılır.
  - Yazı tipi dosyaları ve `OFL.txt` (henüz repoda yok).
  - Render'da geçişler. (Müzik/SFX katmanı ve ipucu başına `duck_db` ducking 2026-11-27'de eklendi; Remotion çıktısını `motion/` altına alan adım da aynı gün `cs motion render` oldu.)
- **Doğrulanmayanlar** [belirsiz]:
  - Gerçek bir insan kaydıyla audio-post sonucu.
  - Gerçek klip ve grafiklerle render.
  - faster-whisper'ın gerçek insan sesindeki kelime zamanı doğruluğu. Sentetik test sesinde 0 sapma çıktı.

## Dosya denetimi
Her alt ajan çalıştırmasından önce `cs snapshot`, sonra `cs audit`. Snapshot: `git status --porcelain`, repo dosyalarının sha256'sı (`node_modules` ve build çıktıları hariç), vault `icerik/fikirler/` ve ilgili MEDIA_DIR prodüksiyon klasörü. İzinli yollar `tools/src/stages.ts`'te aşama başına tanımlıdır.

**Snapshot/audit tespit eder, önlemez.** İzlenen alanların dışını görmez. Bir anda tek açık snapshot olabilir; bu yüzden denetlenen ajanlar sırayla çalışır.

### Faz 2 testleri (2026-11-25, Claude Code 2.1.326, headless `claude -p --model haiku`, scratchpad'de yalıtılmış proje)
**(a) Hook girdisinde ajan kimliği — [çalıştırıldı] VAR.** Alt ajanın Write çağrısının PreToolUse girdisinde `agent_id` ve `agent_type` (ajan dosyasındaki `name`) alanları geldi; ana oturumun girdisinde bu iki alan yok. Test hook'u kaldırıldı.

Bu yüzden önleyici katman eklendi (`.claude/settings.json` → `tools/src/hook-guard.ts`, karar mantığı `tools/src/guard.ts`):
- **Dosya araçları** (Write, Edit, MultiEdit, NotebookEdit): ana oturum (EP) serbest. Proje ajanı (`AGENT_WRITES`'taki adlar) yalnız açık snapshot kendi adına alınmışsa ve hedef yol o snapshot'ın prodüksiyonu için izinli desenlerden biriyse yazabilir; yoksa deny. Proje ajanı olmayan alt ajanlar (yerleşik/eklenti) repo, vault `icerik/fikirler/` ve MEDIA_DIR'a yazamaz. `D:\creator-studio-media` herkese kapalı. Uçtan uca doğrulandı [çalıştırıldı]: research-agent'ın `outline.md` yazması hook'ça reddedildi, gerekçe ajana iletildi.
- **Komut araçları** (Bash, PowerShell): `gate approve G5` her biçimde (büyük-küçük harf, tırnak, fazla boşluk, `cd &&` zinciri) herkese deny. Alt ajanlar hiçbir `cs` komutu çalıştıramaz.
- Hata olursa: alt ajan ya da kimliği okunamayan çağrı → deny (kapalı başarısız); ana oturum → uyarıyla serbest (G5 yine deny).

Sınırlar (garanti değildir): Bash/PowerShell ile yapılan **dosya** yazmalarını bu katman görmez (proje ajanlarına Bash verilmez; yine de snapshot/audit son denetimdir). Komut başka bir betiğin içinden çağrılırsa görülmez. Hook `.claude/settings.json`'dan yüklenir; çalışma alanı güvenilir değilse proje ayarlarındaki `permissions` yok sayılır (test sırasında görüldü).

**(b) `ask`/`deny` kuralları — [çalıştırıldı]:**
| Biçim | Önek kuralı `Bash(node tools/src/cli.ts gate approve G1 *)` | Joker kural `Bash(*gate approve G2*)` / `Bash(*gate approve G5*)` |
|---|---|---|
| `npm run cs -- …`, `node tools/src/cli.ts …` | yakaladı | yakaladı |
| `node ./tools/src/cli.ts …` | **kaçırdı (komut çalıştı)** | yakaladı |
| `node "$PWD/tools/src/cli.ts" …`, `cd tools && node src/cli.ts …` | — | yakaladı |
| `npx --no-install node …`, `X=1 node …`, `echo ok && …` | — | yakaladı (G5 deny) |
| PowerShell aracı | — | yakaladı (`PowerShell(*…*)` kuralıyla) |
| küçük harf `gate approve g5` | — | **kaçırdı (komut çalıştı)** |

Sonuç: `settings.json`'da yalnız joker biçim kullanılır. Kurallar büyük-küçük harfe duyarlı olduğu için CLI kapı adını artık tam eşleşmeyle kabul eder (`g5` reddedilir) ve hook G5'i harf duyarsız reddeder. `tsx` projede kurulu değil; test edilmedi. `npx cs` biçimi yok (paket `bin` tanımlamıyor).

`.claude/settings.json` [diskte, 2026-11-25]:
- `deny`: `gate approve G5` (Bash ve PowerShell) ve `D:\creator-studio-media`.
- `ask`: `gate approve G1–G4`, `gate waive`, `start`, `idea new|evaluated|defer|reject|reopen`, vault `icerik/fikirler/**` dosya yazımı, dosya silme (`rm`, `rmdir`, `unlink`, `Remove-Item`, `del`), ElevenLabs API, `.env` / `.cs-local/` değişikliği.
- `start` için `*cs -- start *` biçimi gerekir: `npm run cs -- start` komutu `*cs start*` jokeriyle eşleşmez.
- Hook ana oturumda canlı doğrulandı [çalıştırıldı]: metninde G5 onay ifadesi geçen bir Bash komutu (bir `echo` içinde bile) reddedildi. EP yazması serbest; alt ajanın `cs` komutu ve snapshot'sız yazması reddedildi.

**Güncel (2026-12-01, açık karar 30): `!` yolu kapandı; G5 ve yayın yalnız kullanıcının etkileşimli terminalinde.** Aşağıdaki not tarihseldir. `!` önekiyle kullanıcının G5 çalıştırabilmesi: headless modda test edilemez — **[belirsiz]**. G5 komutu Faz 6'da yazılır; o zaman kullanıcı bir kez `! npm run cs -- gate approve G5 <kod>` dener. `!` önekli komutlar araç çağrısı olmadığı için izin kurallarının ve PreToolUse hook'unun dışında kalması beklenir; doğrulanana kadar alternatif kullanıcının kendi terminalidir.

## Üretim hattı (23 aşama)
| # | Aşama | Sahip | Kapı / giriş |
|---|---|---|---|
| 1 | IDEA INBOX | EP | — |
| 2 | IDEA EVALUATION | idea-evaluator | açık değerlendirme isteği |
| 3 | IDEA SELECTED | kullanıcı/EP | **G1** |
| 4 | RESEARCH | research-agent | **`cs start`** |
| 5 | STORY DEVELOPMENT | scriptwriter | araştırmada açık CRITICAL boşluk yok |
| 6 | SCRIPT DRAFT | scriptwriter | outline |
| 7 | SCRIPT REVIEW | eleştirmenler → EP | taslak |
| 8 | USER SCRIPT APPROVAL | kullanıcı | **G2** |
| 9 | CREATIVE DIRECTION | creative-director | G2 |
| 10 | STORYBOARD | creative-director | 9 |
| 11 | SHOT LIST | creative-director (dış görüntüyü kullanıcı verir; açık karar 21) | 10 |
| 12 | VOICE RECORDING | kullanıcı (Audacity); Cost & Culture: `cs voice generate` (ElevenLabs ses klonu, açık karar 29) | G2 |
| 13 | TRANSCRIPTION & TIMING | EP (`cs transcribe`, `cs narration-diff`) | **G3** |
| 14 | ASSET COLLECTION | sound-designer; dış görüntü dosyasını EP bağlar (`cs asset add`; kullanıcının dosyasında satırı açar ve VERIFIED `verified_by: user` yazar) | 11 |
| 15 | MOTION GRAPHICS | motion-graphics | 10, 13 |
| 16 | VIDEO ASSEMBLY | video-editor (`edit-plan.json`) | G3 (13–15) |
| 17 | AUDIO POST | EP (`cs audio-post`) | 16 |
| 18 | PREVIEW | EP (`cs render`) | 17 + `cs manifest validate` (açık karar 10) |
| 19 | QUALITY CONTROL | quality-control | gerçek render |
| 20 | USER FINAL APPROVAL | kullanıcı | **G4** |
| 21 | FINAL EXPORT | EP (`cs export-final`) | G4 |
| 22 | PUBLISHING | EP (paket) · kullanıcı (G5, `cs publish`) | **G5** |
| 23 | PUBLISHED | EP | `publish_status = published` |

Süre ölçümü: `cs timing <id>` (salt okunur) `state.json` olaylarından aşama başına duvar saati, ajan turları ve kapılarda bekleme süresini `productions/<kanal>/<id>/timing.md` dosyasına yazar. Aşama 1–3 vault'tadır, ölçülmez; duraklatma ve gerçek çalışma süresi olay olarak kaydedilmez.

## Yayın durumu
`state.json` → `publish_status`: `not_uploaded → uploading → uploaded_private → uploaded_unlisted | scheduled | published`; hata `upload_failed`. Her değer yalnız API ile doğrulandıktan sonra yazılır. Yükleme her zaman `private`'tır (CLAUDE.md → "Yayın gizlilik kuralı").

## Açık kararlar
| # | Karar | Durum | Ne zamana |
|---|---|---|---|
"Yetki devri" = kullanıcının 2026-11-25 yanıtı ("hangisi mantıklı geliyorsa", "nasıl uygunsa"); EP seçti, kullanıcı istediği an değiştirebilir.

| # | Karar | Durum | Ne zamana |
|---|---|---|---|
| 1 | Unlisted yayın `published` sayılır mı? | **Karar: hayır** (`uploaded_unlisted`, vault `in-production`). Yetki devri, 2026-11-25 · [publishing.md](publishing.md#kararlar-2026-11-25) | — |
| 2 | G5'i kim çalıştırır | **Karar: yalnız kullanıcı.** Yetki devri, 2026-11-25 | — |
| 3 | `publishing` skill'i olacak mı | **Karar: hayır**, kurallar [publishing.md](publishing.md)'de. Yetki devri, 2026-11-25 | — |
| 4 | CC kliplerin edinme yolu | **Karar (kullanıcının "indirmek" önerisinden sapma, onay bekliyor):** YouTube'dan indirme yok. YouTube Hizmet Şartları, YouTube'un açıkça izin verdiği yollar dışında indirmeyi yasaklar [resmi]. CC filtresi yalnız keşif yoludur. Dosyayı kullanıcı izinli bir yoldan edinir (yayıncı basın kiti, yükleyicinin yazılı izniyle gönderdiği dosya, lisanslı stok). EP dosyayı `cs asset add` ile satıra bağlar ([edit-plan.md](edit-plan.md#görüntü-dosyası-edinme-cs-asset-add)) 2026-11-25: kullanıcı GTA 6 için "No Copyright" YouTube listeleri ve klip kütüphanesi adları verdi; bu, indirmeme kararıyla çelişebilir ve kullanıcıya yeniden soruldu. Seçenekler A–D: [footage-rights-gta6.md §9](footage-rights-gta6.md). İkinci yanıtta kullanıcı "pratikte göz yumulur" tutumunu bildirdi (risk kararı kullanıcıda, §9); dosya kaynağı Rockstar resmi medya sayfası, satır satır kullanıcı onayı. Üçüncü yanıt: "Ben alırım videoları". Dosyaları kullanıcı edinir; Claude ve `cs` indirmez. Edinme yöntemi satır başına `cs asset add --method/--evidence` ile kaydedilir; YouTube indirmesi kabul edilen bir yöntem değildir | Satır başına, `cs asset add` sırasında |
| 5 | Remotion uygunluğu | **Karar: ücretsiz lisans.** Kullanıcı bireydir (kullanıcı beyanı, 2026-11-25). Hukuki tavsiye değildir | — |
| 6 | Pilot konusu | **Karar: GTA 6** ("What If GTA 6's World Doesn't Need You?", ~~60 sn~~ 8–12 dk, açık karar 20; kullanıcı, 2026-11-25). G1 2026-11-25 (hüküm DEVELOP FURTHER; para kazanılacak, koşullu DEFER için kullanıcının feragati), `cs start` aynı gün. Görüntü edinme yolu karar 4'e bağlı: seçenekler [footage-rights-gta6.md §9](footage-rights-gta6.md#9-ek-2026-11-25-pilot-konusu-gta-6-edinme-yolu-kullanıcının-seçimini-bekliyor) | Edinme yolu: shot list (11) öncesi |
| 7 | Gaming marka seçimleri (ve AI kanalınınki) | **Gaming: onaylandı** (EP seçti, kullanıcı "Uygun" dedi, 2026-11-25); kanal adı **Press Start Theory** (kullanıcı seçti). **AI: geçici** (kullanıcı "geçici yapalım yine"; AI-A, F-1 EP seçti). AI kanal adı **seçilmedi**: kullanıcı adayları beğenmedi, yeni ad sonra (öncelik değil). Seçim ve gerekçe `channels/<kanal>/BRANDING.md` ile `EDIT_STYLE.md`'de, değerler `brand-tokens.json`'da. `@pressstarttheory` handle'ını kullanıcı aldı (2026-11-25; kanal sayfası HTTP 200 döndü, 08:58Z'deki kontrolde 404'tü [çalıştırıldı]; sahiplik doğrulanmadı); marka tescili kontrol edilmedi [belirsiz] | Yayından önce kesinleşir |
| 8 | `projeler/youtube-automation.md` `durum: silindi` yapılsın mı | **Tamam** (vault notunda `durum: silindi`) | — |
| 9 | Klasörün `creator-studio` olarak yeniden adlandırılması | **Tamam** (2026-11-24, oturum yeni adla açıldı) | — |
| 10 | Aşama 16'daki `manifest-valid` döngüsü | **Tamam:** koşul aşama 18 (render) girişine taşındı (kullanıcı, 2026-11-25) | — |
| 11 | EP modeli: render/audio-post/QC ölçümü/transkript farkını EP `cs` ile çalıştırır | **Karar: kalır** (kullanıcı "kalsın", 2026-11-25) | — |
| 12 | QC şiddet eşikleri ve CLI aşama alt sınırları | **Karar: mevcut eşikler kalır** (kullanıcı "nasıl uygunsa", 2026-11-25). Gerçek pilot render'ında yeniden bakılır | — |
| 13 | faster-whisper ve Audacity kurulumu | **Tamam:** kullanıcı onayladı, 2026-11-25 kuruldu [çalıştırıldı] ([setup-windows.md](setup-windows.md)) | — |
| 14 | gameplay-researcher medya yazamaz; klip dosyasını EP bağlar | **Uygulandı:** `cs asset add`. Karar 4'e bağlı | — |
| 15 | İnceleme dili | **Karar: inceleme Türkçe**, senaryo alıntıları İngilizce ve birebir (kullanıcı, 2026-11-25) | — |
| 16 | Ücretli MCP'ler (ElevenLabs, Higgsfield) | **Karar: her çağrı onaya bağlı** (`.claude/settings.json` `ask`; kullanıcı, 2026-11-25) | — |
| 17 | Fikir şeması (Hermes ile ortak) | **Karar: çatışma yok.** [idea-schema.md](idea-schema.md) tek kaynak. Yetki devri, 2026-11-25 | — |
| 18 | Gaming'de kullanıcının kendi oyun kaydı | **Karar: bazı oyunlarda kullanılacak** (kullanıcı, 2026-11-25: "Bazı oyunlarda kullanacağız tabii ki"). Plan §0 ve rev. 4'teki "kendi oyun kaydı yok / OBS yalnız AI" kuralından sapma. CLAUDE.md, CHANNEL.md ve creative-director güncellendi. Yazıldı (iyileştirme turu madde 2, 2026-11-27): araç OBS; ayarlar `setup-windows.md` § OBS (H.264, 1080p, 30 fps CFR, anahtar kare 1 sn); edinme yöntemi `own-capture` (`cs asset add`, kanıtta `oyun:` + `kayıt:`, `source_type: user_provided`); media-sourcing eki. OBS kurulumu ve ayar adlarının doğrulanması ilk kendi kayıtta. Kendi kaydı da yayıncı politikasına tabidir ve `VERIFIED` kuralı ona da uygulanır. Pilotta yok | Kendi kaydı kullanılacak ilk videodan önce |
| 19 | Kullanıcının YouTube'dan indirdiği lisanslı (CC / "free to use") kayıt | **Karar: kabul edilir** (kullanıcı, 2026-11-25: "bu tür kaynakları kabul edebilirsin"). Plandan sapma: önceki kural (açık karar 14) YouTube indirmesini edinme yöntemi saymıyordu. Yeni yöntem `user-downloaded-youtube-cc`; kanıtta video URL'si + lisans metni zorunlu (`cs asset add` denetler). Claude ve `cs` indirmez; satır başına VERIFIED sürer; yayıncı politikası ayrıca değerlendirilir | — |
| 20 | Video süresi; 60 sn pilot/demo | **Karar: 60 sn format kaldırıldı; her Gaming videosu, pilot dahil, 8–12 dk** (kullanıcı, 2026-11-25: "asıl hedefimiz 8-12 dakika arasında bir çıktı almak… Diğer videolar için de 60 saniyelik demoları kaldıralım"). Plandan sapma: plan Faz 5 ve gaming-video-essay 60 sn pilot tanımlıyordu. `pilot-short` formatı `cs`'ten çıkarıldı; GTA 6 pilotunun formatı `cinematic-entertainment-essay`. Hak değerlendirmesinin 8–12 dk için yenilenmesi açık karar 21 ile kapandı. `fixtures/gaming-toy-fixture-001` test verisi olarak 60 sn kalır | — |
| 21 | Görüntü hakları sorumluluğu | **Karar: görüntüleri kullanıcı hazırlar, hak sorumluluğu kullanıcıdadır** (kullanıcı, 2026-11-25: "ben görüntüleri hazırlayacağım, haklarla alakalı bir şey daha duymak istemiyorum sorumluluğu ben alıyorum"). Plandan ve CLAUDE.md'den sapma: EP ve alt ajanlar hak uyarısı yapmaz, hak raporu yenilenmez, gameplay-researcher kullanıcının verdiği görüntü için kaynak/hak değerlendirmesi yazmaz. Kullanıcının verdiği klip manifestte bu karara dayanarak VERIFIED işaretlenir (`verified_by: user`, gerekçe açık karar 21); satır satır ayrıca sorulmaz. Değişmeyen: Claude ve `cs` YouTube'dan indirmez; montaj teknik olarak yine yalnız manifestte VERIFIED ve hash'i tutan klibi kullanır (`cs manifest validate`); senaryoda kanıt olarak yalnız gerçekten izlenmiş an anlatılır (bu kanıt kuralıdır, hak kuralı değil) Akışta uygulanışı (iyileştirme turu madde 3, 2026-11-27): `cs asset add --method user-provided` (ya da `own-capture`) satırı yoksa açar ve `VERIFIED`, `verified_by: user` yazar; gameplay-researcher ve creative-director bu görüntü için kaynak/hak işi yapmaz (`needs_external: no`); produce, media-sourcing, gameplay-researcher, creative-direction ve idea-evaluator metinleri buna göre düzeltildi. | — |
| 22 | Anlatım: kullanıcının ses klonu (ElevenLabs IVC) | **Karar: GTA 6 pilotunda şimdilik kullanılır** (kullanıcı, 2026-11-26: "bunu kullanalım şimdilik"). CLAUDE.md "Sentetik anlatım yoktur" kuralından sapma. Dosyaları kullanıcı ElevenLabs'te script.v4 metninden üretti; EP iki parçayı 0,6 sn araya sessizlik koyup `audio/raw/narration-v4-elevenlabs-ivc.wav` olarak birleştirdi. Claude ElevenLabs çağırmaz. Kullanıcı kendi kaydını yaparsa yerine geçer (yeni transkript farkı + G3). YouTube beyanı: kullanıcı 2026-11-26'da bildirdi — YouTube kendi sesini klonlayıp voice-over üretmeyi AI beyanı gerektirmeyen örnekler arasında sayıyor; tek başına para kazanma uygunluğunu etkilemiyor. Bu yüzden ses klonu için `containsSyntheticMedia` beyanı gerekmez (videoda başka gerçekçi sentetik içerik yoksa) | — |
| 23 | Shorts formatı (dikey beat-explainer) | **Karar: deneme olarak açık; uzun video kuralı #20'den ayrıdır** (kullanıcının onayladığı Shorts 4. tur planı, 2026-11-27). 1080×1920, 30 fps, ≤60 sn; anlatım sesi yok, bilgi ekran yazısıyla verilir; ses = olaya bağlı beat + SFX, kendi sentezimiz (`tools/shorts/jetsfx.py`) ya da lisanslı; melodi şart değil. Her ekran yazısı bir iddia defterine bağlanır (`docs/shorts/<konu>-claims.md`). Kod yalnız `arge/shorts-3d-spike` dalında; yükleme yok. Ayrı hesap açma ve yayın kararı kullanıcınındır | ilk Short kullanıcı onayı |
| 24 | Shorts için üçüncü kanal | **Karar: "her parça bir enstrüman" Short'ları ayrı kanalda yayınlanır** (kullanıcı, 2026-11-27). Kalıcı slug `beat-explainers` (addan bağımsız); ad **How Things Groove**, handle `@howthingsgroove` (kullanıcı alıyor; 2026-11-27T17:35Z kontrolünde sayfa 404, .com kayıtlı değil; marka tescili ve diğer platformlar kontrol edilmedi). Format açık karar 23. Belgeler `channels/beat-explainers/`. Üretim hattı creator-studio içinde (`cs shorts`, `remotion/src/shorts/`); spike dalı silindi, kurallar K1–K4 `FORMAT_KIT.md` (kullanıcı, 2026-11-28). **Not (kullanıcı, 2026-11-28):** referans 2 ve 3 sonrası niş değişebilir. Konu önce K0 merak testinden geçer; "her parça bir enstrüman" artık Y1 kalıbıdır, Y2/Y3 konuya göre seçilir. Ses sorusu ana format değildir. Kanal adı ve marka bu kararla değişmedi. |
| 25 | Uzun videodan türetilen dikey tanıtım Short'u (`promo-short`) | **Karar: açık** (kullanıcı, 2026-11-27: Ses = "Pilot anlatımı kullan", Kapılar = "Hafif kapı + cs publish"). Karar 23'ün "anlatım sesi yok" kuralı yalnız beat-explainer formatına uygulanır; bu formatta ebeveynin onaylı anlatım dilimi (GTA 6 pilotunda IVC, karar 22) ve gömülü altyazı kullanılır (kit kuralı E3-a yalnız uzun videoda). 1080×1920, 30 fps, ≤60 sn (`cs qc` CRITICAL `max-duration`); dikey çerçeve bulanık dolgu, kırpma/zoom yok. `cs derive <ebeveyn> --suffix --words a-b` ebeveynde G2–G5 kaydı ister; dilim, words.json, asset (VERIFIED korunur) ve müzik/SFX kopyalanır, sha'lar `derived.json`'da. G2/G3 `cs gate waive` ile feragat edilir (kullanıcının açık isteğiyle); feragat ebeveynin aynı kapısı geçerli ve değişmemişse geçerlidir. G4 önizleme sha'sına bağlıdır; G5'i kullanıcı çalıştırır; yükleme private. Ekran yazıları onaylı senaryodan birebir alınır; ebeveynin G4/G5'e bağlı dosyalarına dokunulmaz. Türetilmiş prodüksiyonun vault fikri yoktur (yayında vault güncellenmez). Açık: Shorts'ta ilgili video bağlantısı ve `thumbnails.set` [belirsiz] — yayın paketinden önce resmi belgeden doğrulanacak | Short01 yayın paketinden önce |
| 26 | Cost & Culture anlatımlı dikey Short (`cost-culture`, format `narrated-short`) | **Karar: açık** (kullanıcının onayladığı motion uygulama planı, 2026-11-30, C.3-1; kanal kimliği ve ilk portföy 2026-11-29). Anlatım **kullanıcının kendi sesidir** (Audacity; sentetik anlatım yok, karar 22 bu kanala uygulanmaz). Karar 23'ün "anlatım sesi yok" kuralı yalnız beat-explainer formatı içindir. 1080×1920, 30 fps, ≤60 sn; render Remotion'da (`SceneStack`), ffmpeg montajı (`cs render`) 16:9 hattı olarak kalır. `cs` kanal kaydı: önek `cc`, formatlar `narrated-short` · `long-explainer`, inceleme paneli script-doctor + viewer-critic, QC format profili `short-9x16` ([tools/src/formats.ts](../tools/src/formats.ts)). Kapılar G1–G5 diğer kanallarla aynı; yükleme her zaman `private`. Format kiti: [channels/cost-culture/FORMAT_KIT.md](../channels/cost-culture/FORMAT_KIT.md). Hareket çerçevesi uygulandı (2026-11-30; [motion-implementation-plan § Uygulama durumu](motion-implementation-plan.md#uygulama-durumu-2026-11-30)): render sessiz + ffmpeg ile anlatım bindirme; G4 öncesi `cs qc visual` (CRITICAL/HIGH durdurur, ADVISORY durdurmaz). |
| 27 | Marka portföyü: iki aktif marka | **Karar: kapandı** (kullanıcı, 2026-12-01, "Brand Portfolio Consolidation"). Aktif: `ai-product-building` (anlamlı teknik içerik: AI mühendisliği, ürün geliştirme, gerçek projeler, deneyler, mesleki uzmanlık; lansman hedefi tanımlanmadı) ve `cost-culture` (premium editoryal kimlik: Money · Culture · Luxury · Business; onaylı lansman hedefi 20 Short · 5 Carousel · 3 uzun video, [CHANNEL.md](../channels/cost-culture/CHANNEL.md)). **Arşiv:** `gaming-entertainment` ve `beat-explainers`. Hiçbir dosya/medya silinmedi; tarihsel prodüksiyonlar (`productions/gaming-entertainment/`, `productions/beat-explainers/`), `channels/<kanal>/`, `MEDIA_DIR\library\<kanal>\`, Remotion `gaming/` ve `shorts/` bileşenleri okunur ve çalışır. `gaming-entertainment` `CHANNELS` kaydında kalır (yayınlanmış GTA 6 pilotunun `state.json` doğrulaması); yeni iş açan girişler `requireActiveChannel` ile durur: `cs idea new`, `cs start`, `cs shorts new`, `cs publish` (`--preview` hariç). Karar 18, 20, 22, 23, 24, 25 arşiv kanallarına aittir; tarihsel kayıt olarak kalır. Yalnız Gaming'e özgü ajan/skill'ler (retention-critic, gaming-enthusiast, skeptic, gameplay-researcher, footage-scout, gaming-video-essay, gaming-retro-cinematic, media-sourcing, footage-matching) silinmedi, uykuda. Kapılar G1–G5 ve üretim hızı kuralları değişmedi. Hermes `creator-research` işi (AI + Gaming fikir araştırması) kullanıcının onayıyla duraklatıldı ve arşivlendi; CS'nin `idea-schema.md` biçimini Hermes için koruma zorunluluğu kaldırıldı | — |
| 28 | Gaming ve beat-explainers'ın repodan kaldırılması; C&C illüstrasyon yönü | **Karar: kapandı** (kullanıcı, 2026-12-01). Karar 27'deki arşiv düzeni kaldırıldı: iki kanalın belgeleri, prodüksiyonları, Remotion bileşenleri (`gaming/`, `shorts/`, three.js bağımlılıkları), yalnız bu kanallara özgü ajan ve skill'ler (retention-critic, gaming-enthusiast, skeptic, gameplay-researcher, footage-scout, gaming-video-essay, gaming-retro-cinematic, footage-matching), `cs footage` / `cs shorts`, türetilmiş klip satırı ve `requireActiveChannel` silindi; `CHANNELS` yalnız `ai-product-building` ve `cost-culture`. Geçmiş git tarihindedir. `MEDIA_DIR` altındaki eski medya kullanıcı kararıyla yerinde kaldı; repo ve `cs` ona dokunmaz. `media-sourcing` skill'i EP'ye geçti; `own-capture` artık kullanıcının ekran kaydıdır. Karar 6, 18, 20, 22, 23, 24, 25 ve 7'nin Gaming kısmı geçersizdir. Aynı gün Cost & Culture için Direction B "Refined Editorial" resmi illüstrasyon yönü olarak onaylandı ([BRANDING.md § İllüstrasyon yönü](../channels/cost-culture/BRANDING.md)); Direction A arşivlenmiş deneydir. AI & Product Building kendi kimliğini korur | — |
| 29 | Cost & Culture anlatımı: kullanıcının ElevenLabs kişisel ses klonu | **Karar: kapandı** (kullanıcı, 2026-12-01). Bütün Cost & Culture prodüksiyonlarında anlatım, kullanıcının ElevenLabs'teki mevcut kişisel ses klonuyla üretilir; elle Audacity kaydı yapılmaz. Karar 26'nın "kullanıcının kendi sesi (Audacity; sentetik anlatım yok)" hükmü ve CLAUDE.md'deki "Sentetik anlatım yoktur" kuralı bu kanal için geçersizdir; AI & Product Building'de anlatım kullanıcının kendi kaydıdır (değişmedi). Uygulama: minimal API entegrasyonu `cs voice check` (ücretsiz okuma: kredi, ses, modeller) ve `cs voice generate <id> --model <m> [--confirm]` (`tools/src/voice.ts`; yeni bağımlılık yok). Kurallar: `ELEVENLABS_API_KEY` ve `ELEVENLABS_VOICE_ID` yalnız `.env`'den okunur; anahtar kaynak koda, Git'e, vault'a ve raporlara yazılmaz. Voice ID API'de doğrulanmadan ses üretilmez, başka ses kullanılmaz. Model varsayılanı yoktur; model ve kredi çarpanı API'den okunur, çarpan yoksa üretim reddedilir. Ücretli üretim geçerli G2 ve kullanıcının o çalıştırma için açık onayını (`--confirm`) ister; gerçek tüketim çağrı öncesi/sonrası abonelik sayacından ölçülür. Çıktı `MEDIA_DIR/.../audio/raw/` altına .mp3 + .wav; hat `cs transcribe` → `narration-diff` → G3 → `cs audio-post` olarak aynen sürer (aşama 12 = ses üretimi). Açık soru [belirsiz]: Ses kategorisi engel değildir (remix edilmiş kişisel ses farklı kategoride görünebilir); yalnız API'nin .env'deki voice ID'yi aynen döndürmesi aranır (kullanıcı kararı 2026-12-01). YouTube beyanı: kullanıcı, kendi sesini klonlayarak yapılan anlatımın tek başına sentetik içerik beyanı gerektirmediğini resmi yardım sayfasından doğruladı (https://support.google.com/youtube/answer/14328491, 2026-12-01). Diğer görsel ve sentetik içerik kullanımları G5 öncesi ayrıca değerlendirilir; hukuki tavsiye verilmez | — |
| 30 | G5 ve yayında model-agnostik insan oturumu | **Karar: kapandı** (kullanıcı, 2026-12-01: "G5 korumasını model-agnostik hale getir"). G5 onayı ve `--preview` dışındaki `cs publish` yalnız kullanıcının etkileşimli terminalinde; denetim `cs` içinde (`publish/human.ts`), mevcut G5 kaydı aynen. EP uygulaması: `cs publish` artık kullanıcı komutudur, `!` öneki çalışmaz. Güvenlik sınırı değildir ([publishing.md](publishing.md#insan-oturumu-ve-gerçek-sınır)) | — |
| 31 | Short hook istisnası ve kanal bazlı hitap | **Karar: kapandı** (kullanıcı, 2026-12-01). Short'ta 3 tek satırlık hook adayı kalıcı istisna; model seçer, uzun analiz / rapor / ek onay yok. Cost & Culture'da "you" zorunlu değil, premium editoryal ve belgesel anlatım öncelikli; AI & Product Building'de doğrudan hitap bağlama göre | — |
| 32 | AI & Product Building konumlandırması | **Karar: kapandı** (kullanıcı, 2026-12-02). Tagline "AI meets real life. What happens when you actually try it?"; sütunlar AI in Real Life · I Built It · Hype vs Reality · Behind the Intelligence; gerçek deney, başarısızlık, maliyet, ölçülebilir sonuç. Klasör, handle, logo, marka **değişmedi**; "Applied Curiosity", "Life in Beta" yalnız aday. Eski kavram [CHANNEL.md § Geçmiş](../channels/ai-product-building/CHANNEL.md#geçmiş) | — |
| 33 | Upstream entegrasyonu (8 repo) sonuçları | **Karar: kapandı** (kullanıcı, 2026-12-02). Own-capture: kendi uygulama / izinli yerel demo / kendi sistem Playwright kaydı, sırsız; ham yakalama, kurgu Remotion/FFmpeg; GSAP resmi lisans doğrulanana kadar dışarıda. Earshot: yalnız yerel kod sentezi, hak zinciri doğrulanmış alt küme yoksa üretime kapalı; mevcut SFX otomatik değiştirilmez; CLAP dinleme testi değildir. Müzik: anlatım önce, düşük güvende öneri yok. Hareket T1–T7 bağlamsal (zorunlu değil). QC: beyanlı sessizlik HIGH değil (INFO). Eksik C&C materyali: önce Hermes özerk edinim/kurtarma, tükenince `blocked`; yalnız-kod yedeği yalnız açık tercih/brief ile. Ayrıntı: [upstream-capability-review-2026-12-02.md](upstream-capability-review-2026-12-02.md) | — |
| 34 | Anime in Bits karakter animasyonu: üç kademe | **Karar: kapandı** (kullanıcı, 2026-12-05). Kademe 1: onaylı master + idle + sinematik sahneleme. **Kademe 2 (varsayılan, aksiyon sahneleri): poz-öncelikli sınırlı animasyon**: onaylı master referansıyla üretilen tam vücut pozlar; parça üretimi, sahiplik maskesi, gizli anatomi ya da iskelet hazırlığı yok. Kademe 3: Rigby2D eklemli animasyon; yalnız sürekli hareket ya da karakterin tekrar tekrar kullanımı ek sanat yatırımını haklı çıkarınca. Rigby2D, hibrit kompozisyon ve Byakuya R1 isteğe bağlı arka uç olarak korunur; Byakuya rig hazırlığı R2–R5 durduruldu. İlk ölçüt: Byakuya bölümü r3. Ölçeklenebilirlik gerçek bölüm varlıklarıyla gösterilmeden iddia edilmez. Ayrıntı: [character-motion.md § Animation tiers](character-motion.md#animation-tiers) | — |
| 35 | Anime in Bits günlük yayın, Bleach takvimi ve dış IG/YT skill paketleri | **Karar: kapandı** (kullanıcı, 2026-12-05). Sezon 1 Bleach, Soul Society arc'ından kronolojik; takvim [channels/anime-in-bits/calendar.md](../channels/anime-in-bits/calendar.md) (fikir durumu yine vault'ta); hemen günlük tempo. Dış paketler kullanıcı düzeyinde plugin olarak kurulur, repoya kopyalanmaz: `Jakeschincariol/instagram-agent-skill` (incelenen `d03c56bb598b`, MIT) ve `jakeschincariol/youtube-agent-skill` (incelenen `a2feb2104981`, MIT); betikler yalnız standart kütüphane, ağ çağrısı yok, yayın yapmaz. Kullanılanlar: ig-viral, yt-viral, ig-reel/yt-script hook puanı (yalnız girdi; senaryo, eleştiri ve G2 aynen), ig-caption, ig-human, yt-package, yt-seo, yt-retention (yalnız gerçek Studio dışa aktarımıyla), ig-comment, ig-reply, ig-story, yt-comment. **yt-dlp istisnası:** yalnız viral araştırma için `--flat-playlist -J` metadata ve `--skip-download --write-auto-subs` otomatik altyazı izinli; video/ses indirme yasağı sürer; çıktılar yalnız `channels/anime-in-bits/research/` altında kalır, üretim medyasına girmez. Instagram okuması yalnız kullanıcının oturum açık tarayıcısında, insan hızında; Claude giriş yapmaz. |
| 36 | Anime in Bits karakter varlık kütüphanesi, artwork sağlayıcı sınırı ve yerel üretim değerlendirmesi | **Karar: kapandı** (kullanıcı, 2026-12-05). Kademe 2 varsayılan, Kademe 3 yalnız gerekçeli istisna; rig/katman ayrıştırma girişimi yeniden başlatılmaz; ComfyUI kurulmaz, karaktere özel LoRA eğitilmez; onaylı artwork ve teknikler korunur. Kütüphane ayrı bir sistem değil, `channels/anime-in-bits/library.json` genişletilir: karakter çizimlerinde `catalog` (form, kostüm, silah durumu, yön, poz kategorisi, hareket, aynalama); franchise, karakter, onay, master sürümü ve hash mevcut alanlardır. Formlar bağımsızdır (Ichigo Shikai ≠ Bankai). Talep odaklı: önceden poz paketi yok; istekten önce kütüphaneye bakılır; yalnız yaklaşan bölümün ihtiyacı istenir; onaylanan poz kaydedilir; aynalama yalnız asimetri incelenmiş çizimde (`mirror: allowed`). Sağlayıcı değiştirilebilir olmalı; sınır dosya düzeyindedir (istek paketi → `<poz>.png`), spekülatif soyutlama yazılmaz. 003–005 bölümleri ölçülür ([artwork-benchmark.md](../channels/anime-in-bits/artwork-benchmark.md)); birincil ölçüt daha az kullanıcı müdahalesi ve üretim süresi, kalite kaybı olmadan. Uydurma seed/model bilgisi yazılmaz. Kullanıcı ileride yalıtılmış bir PoC'de kullanıcı denetimli yerel üretim aracını değerlendirmeye izin verdi; bu izin sağlayıcı kısıtlarını aşmayı, ücretli API'yi ya da onaysız üretim entegrasyonunu kapsamaz; kurulum, model indirme ve yeni artwork ayrı onay ister. Ayrıntı: [character-motion.md § Character asset library](character-motion.md#character-asset-library-demand-driven). |
