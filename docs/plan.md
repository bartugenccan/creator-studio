# Creator Studio — Uygulama Planı (v1, revizyon 4)

> **Güncel kapsam:** `ai-product-building`, `cost-culture` ve [`anime-in-bits`](../channels/anime-in-bits/CHANNEL.md) aktif. `gaming-entertainment` ve `beat-explainers` 2026-12-01’de repodan kaldırıldı ([açık karar 28](architecture.md#açık-kararlar)). Aşağıdaki Gaming / Short / GTA 6 bölümleri ve örnekleri tarihsel.

## Context
İki İngilizce YouTube kanalı (AI & Product Building, Gaming & Entertainment) için Claude Code ile yönetilen, çok ajanlı ve onay kapılı bir video üretim sistemi. Akış: fikir → araştırma → senaryo → eleştiri → yönetmenlik → kayıt → kurgu → QC → yayın. Son kararı her zaman kullanıcı verir. Plan neyin hazır olduğunu, neyin kurulacağını ve neyin geliştirileceğini ayırır, 60 sn'lik bir Gaming pilotuna kadar fazlar halinde ilerler.

**Kullanıcı kararları**
- (2026-11-24) Tamamen sıfırdan. Eski `youtube-automation`, `content-engine`, `ai-shorts` dahil hiçbir repo referans alınmaz.
- ElevenLabs üyeliği var: yalnız gerektiğinde SFX ve Voice Isolator. Anlatım kullanıcının kendi sesi; sentetik anlatım yok. Ücretli her ElevenLabs çağrısı önce açık kullanıcı onayı ister.
- Fikir kuyruğu vault'ta `icerik/fikirler/`; fikir durumunun tek kaynağı vault.
- Klasör `creator-stuido` → `creator-studio` (kullanıcı yeniden adlandırıp oturumu orada açar).
- Gaming görüntülerinin tamamı yasal dış kaynaklardan; kendi oyun kaydı yok. YouTube Creative Commons filtresi aktif bir kaynak bulma yöntemi (§2.9).
- Yayın modeli **onaylı otomatik yayın**: G5 açık, hash'e bağlı yayın onayıdır; sonrası otomatik.
- Fikir seçimi (G1) ile üretimi başlatma ayrı adımlar.
- Ajan/skill/bileşenler yalnızca onları kullanan fazda yazılır.
- Hermes (Telegram botu) ve Creator Studio ayrı projeler; Hermes'e dokunulmaz.
- (rev. 4) Araç rolleri: **Audacity** = kullanıcının anlatım kaydı · **OBS** = yalnız AI kanalında ekran kaydı · **faster-whisper** = transkripsiyon ve kelime zamanları · **ElevenLabs** = yalnız gerektiğinde SFX / Voice Isolator.
- (rev. 4) YouTube yüklemesinde `privacyStatus` hiçbir zaman varsayılana bırakılmaz; yükleme her zaman `private`; public yalnız geçerli G5 ile (§2.7).
- (2026-11-25, plan sonrası kullanıcı kararı) Gaming'de kendi oyun kaydı **bazı oyunlarda** kullanılacak. Yukarıdaki "kendi oyun kaydı yok" ve "OBS yalnız AI kanalında" maddelerinin yerine geçer. Ayrıntı ve açık kalanlar: `docs/architecture.md` açık karar 18.

### Talimat önceliği
Çelişki olursa sıra: (1) kullanıcının en son açık kararı → (2) kullanıcının onayladığı güncel uygulama planı → (3) proje `CLAUDE.md` kalıcı kuralları → (4) `PROMPT.md` (yalnızca başlangıç bağlamı). Claude çelişkide sessizce seçim yapmaz; raporlar ve karar ister. Bu sıra `CLAUDE.md`'nin başında yazılır.

## 1. Ortam envanteri (kanıt etiketli)
**[çalıştırıldı]** bu oturumda komutla görüldü · **[diskte]** dosya var · **[resmi]** bu oturumda resmi kaynaktan okundu, makinede test edilmedi · **[web]** ikincil kaynak.

| Durum | Öğe |
|---|---|
| **Hazır** | Node 24.16 / npm 11.13, Python 3.14.5, uv 0.13.2, FFmpeg/ffprobe 9.0.1 full build, Git 2.54, Claude Code 2.1.326, GTX 1080 Ti 11 GB (sürücü 582.78) [çalıştırıldı] · gh 2.98, yt-dlp [envanter] · Obsidian vault [diskte] · D: ~345 GB boş [envanter] |
| **Yapılandırma gerekir** | Vault `icerik/fikirler/` · `projeler/creator-studio.md` + `00-baslangic.md` satırı · ElevenLabs anahtarı `.env`'e (kullanıcı girer, gerekirse) · YouTube OAuth istemcisi ve consent screen (kullanıcı, Faz 6 kurulum maddeleri) · CUDA 12 DLL'leri (isteğe bağlı; pilot CPU) |
| **Kurulum gerekir** | Remotion + `@remotion/captions` · faster-whisper (uv, Python 3.12 venv) · Remotion resmi `remotion-best-practices` skill'i (denetim sonrası) · **Audacity** (anlatım kaydı; Faz 4 başında, kullanıcı kurar ya da onayıyla) · OBS yalnız AI kanalı için, pilotta yok |
| **Geliştirme gerekir** | 15 ajan, 13 skill, `cs` CLI, transkript↔senaryo farkı, kanal belgeleri, pilot Remotion bileşenleri, ffmpeg montaj/loudness/QC, manifest doğrulayıcı + atıf üretici, YouTube yükleyici |
| **Deneysel / belirsiz** | Bkz. §10 |

Yok: OBS, Audacity, DaVinci Resolve, Whisper. Global olarak Remotion/whisper/YouTube skill'i yok.

## 2. Mimari

### 2.1 Executive Producer = ana oturum
Alt ajanlar başka alt ajan çağıramaz; bu yüzden Executive Producer (EP) ana Claude Code oturumudur: proje `CLAUDE.md` + `/produce` skill'i (aşama makinesi, kapılar, devam etme). Alt ajanları EP çağırır, çıktıları kabul/ret eder, çatışmaları çözer, durumu günceller. `executive-producer.md` ajan dosyası oluşturulmaz.

### 2.2 Ajanlar (`.claude/agents/*.md`)
Durum dosyalarına ve vault'a yalnız EP yazar; her ajan yalnız kendi çıktı yollarına yazar.

| Ajan | Kanal | Çıktı | Model | Yazıldığı faz |
|---|---|---|---|---|
| research-agent | ortak | research.md, sources.csv, claim-ledger.md | inherit | 2 |
| idea-evaluator | ortak | `evaluations/<channel>/<id>.md` (ACCEPT/DEVELOP FURTHER/REFRAME/DEFER/REJECT — yalnız öneri) | inherit | 2 |
| scriptwriter | ortak | story-analysis.md, outline.md, script.vN.md | inherit | 2 |
| script-doctor | ortak | review-script-doctor.md (Gaming'de Story Editor) | inherit | 2 |
| viewer-critic | ortak | review-viewer.md (Gaming'de Target Viewer) | inherit | 2 |
| retention-critic | yalnız Gaming | review-retention.md | inherit | 2 |
| gaming-enthusiast | yalnız Gaming | review-enthusiast.md | inherit | 2 |
| skeptic | yalnız Gaming | review-skeptic.md | inherit | 2 |
| creative-director | ortak | director-notes.md, storyboard.md, shot-list.csv | inherit | 4 |
| gameplay-researcher | yalnız Gaming | footage-plan.md, asset-manifest satırları (CC adayları dahil), hak değerlendirmeleri | sonnet | 4 |
| sound-designer | ortak | sound-design-plan.md, audio-cue-sheet.csv | sonnet | 4 |
| motion-graphics | ortak | Remotion bileşen/sekans kodu | inherit | 4 |
| video-editor | ortak | edit-plan.json, audio-post, önizleme/final render | inherit | 4 |
| quality-control | ortak | qc-report.md (gerçek çıktıyı ölçer) | sonnet | 4 |
| screen-recording-agent | yalnız AI | recording-guide.md (OBS) | sonnet | AI pilotu |

**Dağılım: 10 ortak + 4 yalnız Gaming + 1 yalnız AI = 15.** Pilot 14'ünü kullanır (screen-recording-agent hariç): Faz 2'de 8, Faz 4'te 6.

**Sorumluluk sınırları:** Gaming'in 5 perspektifi = 5 ayrı ajan (script-doctor ve viewer-critic Gaming modunda Story Editor ve Target Viewer olur). AI kanalında yalnız script-doctor + viewer-critic. Ortak `script-review` skill'i yalnız format ve şiddet ölçeğini verir. Script Doctor öneri verir, onaylı senaryoyu asla kendisi düzeltmez. Idea challenge = idea-evaluator'ın Gaming modu. audio-post'u video-editor yürütür, sound-designer planlar. motion-graphics yalnız bileşen/sekans teslim eder; montaj ve son render'ın tek sahibi video-editor.

**İnceleme sırası ve bağımsızlık (ilk sürüm sıralı):** Gaming incelemeleri sırayla çalışır: 1) Target Viewer (viewer-critic) 2) Retention Critic 3) Story Editor (script-doctor) 4) Gaming Enthusiast 5) Skeptic. Her biri taze bağlamda, yalnız aynı `script.vN.md` (onaylanmamış taslak) + `claim-ledger.md` + kanal belgesini görür; diğer inceleme dosyaları ona verilmez. Her biri ayrı dosya üretir. EP sentezi (`script-review.md`) beşi de bitince yapar, anlaşmazlıkları silmez; sentezden önce hiçbir incelemenin diğerini alıntılamadığını kontrol eder. Paralel çalıştırma ilk sürümde yok; ileride izole çalışma alanlarıyla değerlendirilebilir.

### 2.3 Dosya denetimi: snapshot/audit (tespit, önleme değil)
Her ajanın yazabileceği yollar `tools/src/stages.ts`'te aşama başına listelenir. **Her ajan çalıştırmasının** öncesinde `cs snapshot`, sonrasında `cs audit` çalışır; ajanlar sıralı olduğu için her değişiklik tek bir çalıştırmaya atfedilir. Snapshot şunları kaydeder: `git status --porcelain=v1 --untracked-files=all` çıktısı; repodaki izlenen + izlenmeyen + gitignore'daki dosyaların sha256'sı (`node_modules` ve build çıktıları hariç); vault `icerik/fikirler/` ve MEDIA_DIR'deki ilgili prodüksiyon klasörünün listesi + hash'i. Yalnız `git diff --name-only` kullanılmaz.

**Bu mekanizma önleyici değildir; ihlali sonradan tespit eder.** İzinsiz yazmayı engellemez ve izlenen alanların dışındaki değişiklikleri görmez. İhlalde: teslim reddedilir, `state.json` günlüğüne yazılır, kullanıcıya gösterilir; geri alma otomatik değil, sorulur. Önleyici katman olarak PreToolUse hook'u yalnızca Faz 2 testi ajan kimliğinin hook girdisine geldiğini kanıtlarsa eklenir; kanıtlanmazsa yazılmaz ve hiçbir belgede "hook ile zorlanıyor" denmez.

### 2.4 Skill'ler (`.claude/skills/<ad>/SKILL.md`) — 13, her birinin tek sahibi var
| Skill | Sahip | Faz |
|---|---|---|
| produce (EP akışı, aşama makinesi, kapılar, devam; PUBLISHING aşaması `docs/publishing.md` kurallarına bağlı) | EP | 2 |
| story-research (kanıt hiyerarşisi, 5 etiket, claim-ledger) | research-agent | 2 |
| scriptwriting (konuşma İngilizcesi, merak döngüleri, ~150 wpm) | scriptwriter | 2 |
| script-review (format + CRITICAL/HIGH/MEDIUM/LOW; uydurma retention yüzdesi yasak) | tüm eleştirmenler | 2 |
| gaming-video-essay (format, 8–12 dk, G2 Gaming kriterleri; pilot 60 sn 2026-11-25'te kaldırıldı, açık karar 20) | scriptwriter + EP | 2 |
| creative-direction (+storyboard: görüntü/anlatım/kamera/grafik/ses/süre/geçiş) | creative-director | 4 |
| media-sourcing (+telif: kaynak yöntemleri **dahil YouTube CC filtresi**, aday klip alanları, uploader yetkisi + yayıncı politikası + ticari/monetizasyon değerlendirmesi, edinme yolu, 3 hak durumu, atıf) | gameplay-researcher | 4 |
| sound-design (+müzik: müdahale, sessizlik, lisans) | sound-designer | 4 |
| audio-post (ffmpeg temizleme/loudness/denge; ElevenLabs Voice Isolator/SFX yalnız onaylı seçenek) | video-editor | 4 |
| creator-motion-system (Remotion kuralları, token'lar) | motion-graphics | 4 |
| gaming-retro-cinematic (Gaming görsel sistemi, marka kararı sonrası) | creative-director + motion-graphics | 4 |
| video-quality-control (QC listesi + ölçüm komutları) | quality-control | 4 |
| ai-tool-tutorial (HOW TO + FACT OR HYPE?) | scriptwriter | AI pilotu |

Not: Planda ayrı bir `publishing` skill'i yok; yayın kuralları `docs/publishing.md` + `CLAUDE.md` + uploader kodunda. Bu, son talimattaki "`publishing` skill'ini güncelle" ifadesiyle çelişiyor → §11 açık karar 3, §12.

Dış skill denetimi `docs/skills-audit.md`'de: şimdilik yalnız Remotion resmi `remotion-best-practices` incelenip kurulur; diğerleri bir aşama gerektirdiğinde. EditAtlas (telemetri varsayılan açık) varsayılan kurulmaz.

### 2.5 Fikir durumu (vault) ve Hermes
**Vault `icerik/fikirler/<id>.md`** fikir durumunun tek sahibi: `inbox | evaluated | selected | in-production | published | deferred | rejected`. Şema (id, title, channel, format, status, priority, selected_at, source_report, series, episode, related_ideas + gövde) tek kaynak olarak repoda `docs/idea-schema.md`; vault'taki `icerik/fikirler/README.md` yalnız kısa özet + o dosyaya işaret. Dosya adları ASCII küçük harf.

**Durum geçişleri** (vault'a yalnız EP yazar, yalnız bu olaylarda; hiçbir alt ajan durum değiştirmez):

| Geçiş | Tetikleyen olay | Yazılan / koşul |
|---|---|---|
| (yok) → `inbox` | Kullanıcı notu kendisi açar ya da açıkça "bunu fikir olarak ekle" der (Hermes raporundan dahil) | `source_report`. EP'nin vault yazıcısı yeni notu `inbox` dışında bir durumla oluşturamaz |
| `inbox` → `evaluated` | Kullanıcı o fikir için değerlendirme ister; idea-evaluator raporu biter | rapor `evaluations/<channel>/<id>.md`; nota `## Değerlendirme` (hüküm, rapor yolu), `evaluated_at` |
| `evaluated` → `evaluated` | REFRAME/DEVELOP FURTHER sonrası yeniden değerlendirme | yeni rapor sürümü, eskisi silinmez |
| `evaluated` → `selected` | **G1** | yalnız `evaluated`'dan. Hüküm REJECT/DEFER ise kullanıcının gerekçeli feragati yazılır; `selected_at` |
| `selected` → `in-production` | **Üretim başlatma**: G1'den ayrı, kullanıcının açık `cs start <id>` komutu | ancak bu anda prodüksiyon klasörü + `state.json` oluşur, RESEARCH başlar; `production_path`, `production_started_at` |
| `in-production` → `published` | §2.7'deki yayın koşulu YouTube API ile doğrulandı | `published_at`, `youtube_url`, `video_id` |
| `inbox`/`evaluated`/`selected` → `deferred` | Kullanıcı kararı (evaluator'ın DEFER'i yalnız öneri) | gerekçe |
| `in-production` → `deferred` | Kullanıcı üretimi durdurur | `state.json` `paused`; klasör silinmez |
| `deferred` → `inbox` | Kullanıcı yeniden açar | yeniden değerlendirme gerekir |
| `inbox`/`evaluated`/`selected`/`deferred` → `rejected` | Kullanıcı kararı | gerekçe |

Yazmadan önce not okunur ve YAML doğrulanır; yazdıktan sonra yeniden okunup kontrol edilir. `evaluations/` kuyruk değildir; `/produce` sıradaki işi vault'tan okur.

**Hermes ↔ Creator Studio:**
- Hermes kendi raporlarında `suggested` durumunu ve kendi öneri geçmişini (ledger) tutar; Creator Studio vault kuyruğuna yazmaz.
- Creator Studio `hermes/raporlar/`'ı yalnız okur. Hermes raporu ve ledger, bir fikrin Creator Studio'daki durumunun kaynağı değildir.
- Aktarım yalnızca kullanıcının açık isteğiyle: yeni not `inbox` olarak oluşturulur, `source_report` ile rapora bağlanır. `suggested` hiçbir zaman otomatik `inbox`'a dönüşmez; içeri alınan fikir otomatik değerlendirilmez, seçilmez, üretime alınmaz.
- Alan eşleştirmesi (Hermes alanı → Creator Studio alanı) `docs/idea-schema.md`'de belgelenir.

### 2.6 Üretim durumu (repo) ve senaryo kuralları
- `productions/<channel>/<id>/state.json` üretimin tek sahibi: mevcut aşama, kapı kayıtları (kim/ne zaman/onaylanan dosyaların sha256'sı), olay günlüğü, `publish_status` (§2.7). Repoda `content/inbox|approved|…` gibi ikinci bir kuyruk klasörü yok.
- Onaylı senaryo `script.v<N>.md` olarak dondurulur; değişiklik = yeni sürüm + `CHANGELOG` satırı + yeniden onay.
- **Büyük revizyon:** incelemelerden sonra senaryo hash'i değişirse ya değişen bölümler yeniden incelenir ya da kullanıcının feragati `state.json`'a yazılır; ikisi olmadan G2 geçmez.
- **Anlatım sapması:** G3'te kabul edilen farklar `narration-deviations.md`'ye yazılır; `script.vN.md` değişmez. `edit-plan.json` zamanlamayı yalnız transkriptin kelime zaman damgalarından alır.
- Test fikirleri `fixtures/` altında; `/produce` orayı kuyruk olarak okumaz.

### 2.7 YouTube yükleme, gizlilik ve yayın durumu
**Gizlilik kuralı (zorunlu, güvenli taraf).** Aynı metin `CLAUDE.md`, `docs/publishing.md` ve uploader kodunun başında yer alır:
1. Her `videos.insert` isteğinde `status.privacyStatus` **açıkça** gönderilir ve değeri **her zaman `private`'tır** — gerçek prodüksiyon da test yüklemesi de. Gerekçe [resmi, videos.insert, 2026-11-23]: değer verilmezse varsayılan `public`'tir ve doğrulanmamış API projelerinin yüklemeleri artık private'a kısıtlı değildir. Uploader, istek gövdesinde `privacyStatus` yoksa ya da `private` değilse isteği **göndermeden** hata verir.
2. Hedef görünürlük (public / unlisted / zamanlı) ayrı bir **yayına alma adımında** `videos.update` ile uygulanır. Bu adım yalnız şu koşulların hepsi sağlanınca çalışır: (a) geçerli G5 kaydı var, hemen bu adımdan önce yeniden doğrulanır; (b) yüklenen dosyanın sha256'sı (journal) G5'tekiyle aynı; (c) `videos.list` ile yükleme ve işleme başarıyla tamamlanmış; (d) metadata ve thumbnail uygulanmış ve geri okunarak G5 paketiyle karşılaştırılmış.
3. `videos.update`, istekte bulunan bir part'ın gönderilmeyen mevcut değerlerini siler (`selfDeclaredMadeForKids`, `containsSyntheticMedia` hariç) [resmi, videos.update]. Bu yüzden yayına alma adımı önce mevcut `status`'u okur, yalnız gizlilik (ve varsa `publishAt`) değişmiş **tam** status nesnesini gönderir, sonra yeniden okuyup karşılaştırır.
4. Zamanlı yayın: `publishAt` yalnız video private iken ve hiç yayınlanmamışken ayarlanabilir; update ile ayarlanırken `privacyStatus=private` da gönderilmelidir; geçmiş bir zaman videoyu hemen yayınlar [resmi, videos kaynağı]. Saat dilimi her zaman `Europe/Istanbul` (kullanıcıya bu dilimde gösterilir, API'ye UTC ISO 8601 gider); geçmiş ya da 15 dakikadan yakın zaman reddedilir. Bu kontrol `--preview` anında ve yayına alma `videos.update` isteğinden hemen önce **yeniden** çalışır; yükleme ve işleme payı tüketmişse adım durur, video private kalır, yeni zaman için yeni G5 gerekir.
5. Her API çağrısından sonra yanıt **ve** `videos.list part=status,processingDetails` ile gerçek durum doğrulanır.
6. Herhangi bir hata, belirsizlik, G5 uyuşmazlığı, thumbnail/metadata uygulanamaması ya da işleme hatası → video `private` kalır, kullanıcıya bildirilir. Hiçbir hata yolu görünürlüğü artırmaz.
7. Insert sonrası okunan gizlilik `private` değilse: uploader videoyu `private`'a çekmeyi dener (görünürlüğü yalnız azaltan tek otomatik düzeltme), olayı günlüğe yazar ve durur.
8. G5 olmadan public / unlisted / zamanlı yayına giden kod yolu yoktur; `cs publish` G5'siz yalnız `--preview` çalışır. `fixtures/` prodüksiyonlarında yayına alma adımı kapalıdır.

**`state.json` → `publish_status`** (vault durumundan ayrı alan): `not_uploaded → uploading → uploaded_private → (yayına alma) uploaded_unlisted | scheduled | published`; hata: `upload_failed`. Her değer yalnız API ile doğrulandıktan sonra yazılır; doğrulanamayan sonuç `uploading` kalır ve uzlaştırma gerektirir. `scheduled` → `published`: `publishAt` geçtikten sonra `/produce` oturum başında `videos.list` ile kontrol eder; arka plan servisi yok.

**Vault `published` koşulu:** yalnız `publish_status = published` (API'de `privacyStatus = public` doğrulandı).
- Gerçek prodüksiyon private'ta: `uploaded_private`, vault `in-production` kalır.
- Faz 6 test klibi: `fixtures/` prodüksiyonu, vault notu yok, vault'a yazılmaz.
- Unlisted: varsayılan olarak `published` **sayılmaz** (`uploaded_unlisted` + vault `in-production`). Kullanıcı kararıdır (§11); karar `CLAUDE.md`'ye yazılır.

**Upload journal ve resumable upload.** Her deneme için `.cs-local/uploads/<upload_id>.json` (gitignore'da; oturum URI'si yükleme yetkisi taşır, git'e ve vault'a girmez; `state.json` yalnız `upload_id` tutar). Alanlar: `upload_id`, video sha256, başlangıç zamanı, resumable oturum URI'si, alınan byte aralığı, dönen `video_id`, son bilinen durum, son hata, deneme sayısı.
- **Durum sorgusu** [resmi, resumable upload rehberi, 2026-11-12]: oturum URI'sine boş gövdeli `PUT`, `Content-Range: bytes */<dosya boyutu>`.
  - **308 Resume Incomplete** → yükleme yarım. `Range` başlığı alınan byte aralığını verir (0 tabanlı); `Range` yoksa hiç byte alınmamıştır; `Retry-After` varsa ona uyulur. Aynı oturumdan kalan byte'larla devam edilir (yeni insert değil).
  - **Tamamlanmış yükleme** (başarılı ya da başarısız) → API ilk tamamlanmada verdiği yanıtın aynısını döner; başarılıysa video kaynağı gelir, `video_id` journal'a yazılır.
  - **404** → oturum süresi dolmuş. Resmi rehber bu durumda yeni yükleme başlatmayı söyler; Creator Studio bunu **otomatik yapmaz**, çünkü oturum, yükleme tamamlandıktan sonra da dolmuş olabilir → uzlaştırma.
- **Oturum ömrü:** rehber oturumun "sınırlı bir ömrü olduğunu ve sonunda sona erdiğini" söyler, süre vermez [resmi]. Hiçbir süre varsayılmaz.
- **Uzlaştırma:** kanalın son yüklemeleri listelenir (uploads playlist + `videos.list`); başlık, yükleme zaman aralığı, süre ve dosya adı/boyutu (owner için `fileDetails`) ile aday eşleşmeler kullanıcıya gösterilir. sha256'nın YouTube tarafında eşleştirme anahtarı olduğu varsayılmaz. Belirsizse kullanıcıya sorulur; yeni `videos.insert` yalnız kullanıcı "eşleşme yok" dedikten sonra.
- `videos.insert` hiçbir zaman otomatik tekrarlanmaz. Aynı sha256 için journal'da doğrulanmış bir `video_id` varsa yükleme reddedilir.

### 2.8 G1–G5 kapıları
| Kapı | Aşama | Onaylanan | Nasıl kaydedilir |
|---|---|---|---|
| G1 | 3 | fikir seçimi (vault → selected) | kullanıcının açık seçimi; `cs gate approve G1` (`ask`) |
| (başlatma) | 3→4 | üretimi başlatma (vault → in-production) | `cs start <id>` (`ask`); G1'den ayrı |
| G2 | 8 | `script.vN.md` sha256 (+ `gaming-video-essay` skill'indeki G2 Gaming kriterleri, büyük revizyon kuralı) | `cs gate approve G2` (`ask`) |
| G3 | 13 | kayıt + transkript farkı + `narration-deviations.md` | `cs gate approve G3` (`ask`) |
| G4 | 20 | önizleme render sha256; QC'de açık CRITICAL yok; manifest'te kullanılan her klip VERIFIED | `cs gate approve G4` (`ask`) |
| G5 | 22 | **yayın paketi** (aşağıda) | **kullanıcı komutu kendisi çalıştırır** |

**G5 yayın paketi:** `cs publish --preview` (dry-run) `publish-package.md` üretir ve EP bunu kullanıcıya gösterir: final video yolu + sha256; `publishing-metadata.md` + sha256 (başlık, açıklama + **atıf bloğu**, etiketler, kategori, dil, altyazı dosyası); thumbnail dosyası, boyutu, çözünürlüğü, sha256; hedef YouTube kanalı (OAuth token'ının `channels.list mine=true` ile doğrulanan kanal adı + ID'si; kanal yapılandırmasıyla eşleşmezse durur); hedef görünürlük (public/unlisted/private); yayın tarihi-saati (`Europe/Istanbul`, varsa); paket kodu (paketin hash'inin ilk 8 karakteri). Not: yükleme her durumda önce `private` yapılır; pakette yazan görünürlük yayına alma adımında uygulanır.
- G5 kaydını kullanıcı oluşturur: `cs gate approve G5 <paket-kodu>` komutunu **kendisi** çalıştırır (kendi terminali ya da Claude Code'da `!` öneki). Kod yalnız gösterilen pakete karşılık gelir; paket değişince kod değişir.
- G5 kaydı paketteki tüm hash'leri, kanal ID'sini, görünürlüğü ve zamanı saklar. Herhangi biri değişirse G5 geçersizdir; başka bir video/metadata/thumbnail sürümü yeni G5 ister.
- Ek katman (garanti değil): Claude'un `gate approve G5` çalıştırması `settings.json`'da `deny`. Claude Code izin penceresi kullanıcı onayının kanıtı olarak sunulmaz.
- G5 geçerliyse `cs publish` başka onay sormadan: private yükler → işlemeyi ve durumu doğrular → thumbnail ve metadata'yı uygular ve doğrular → G5'i yeniden doğrular → yayına alma adımını uygular → doğrular → `publish_status` ve (koşul sağlanınca) vault'u günceller. G5 yoksa ya da geçersizse yalnız dry-run.

### 2.9 Görüntü hakları (Gaming) ve YouTube Creative Commons
- Kendi oyun kaydı yok; Gaming için kayıt yolu ve kayıt rehberi yok.
- **Kaynak bulma yöntemleri:** resmi yayıncı medyası / basın kiti, yaratıcıdan yazılı izin, lisanslı stok ve **YouTube Creative Commons filtresi** (aktif arama yöntemi).
- **CC etiketi tek başına yetki değildir.** YouTube yardım sayfasına göre bir video ancak tümüyle yükleyenin CC BY altında lisanslayabileceği içerikten oluşuyorsa CC Attribution ile işaretlenebilir (örnek: kendi özgün içeriği, CC BY içerik, kamu malı); Content ID talebi olan videoya eklenemez [resmi]. Oyun görüntüsünde telif yayıncıdadır. Bu yüzden CC filtresiyle bulunan video **ne otomatik reddedilir ne otomatik kabul edilir**; varsayılan durumu `PENDING RIGHTS REVIEW`'dur.
- **Edinme yolu ayrı bir sorudur.** YouTube Hizmet Şartları'nın (yürürlük 15 Aralık 2023) özeti: içeriğe erişmek, onu çoğaltmak ya da indirmek yalnız Hizmetin açıkça izin verdiği ölçüde ya da YouTube'un (ve gerekiyorsa hak sahiplerinin) önceden yazılı izniyle serbest [resmi, Türkçe özet]. CC lisansı, dosyayı YouTube'dan yt-dlp ile indirme izni anlamına gelmez. Yükleyenin izni de tek başına YouTube'dan indirme yetkisi vermez; ToS metni YouTube'un iznini istiyor. Varsayılan edinme yolu YouTube dışındadır: yükleyenden orijinal dosyayı ve yazılı teyidi istemek ya da yayıncının resmi indirme sayfasını kullanmak. YouTube'dan doğrudan indirme varsayılan olarak yoktur; açık karar 4'e bağlıdır. Bu bir uyum kuralıdır, hukuki tavsiye değildir; son yorum kullanıcınındır.
- **`asset-manifest.csv` alanları** (her aday ve kullanılan klip için): `asset_id, file (MEDIA_DIR göreli), sha256, source_type (official_media|written_permission|licensed_stock|youtube_cc), source_title, source_url, uploader (kanal/yükleyen), rights_holder, license_type, game_title, game_publisher, publisher_policy_url, publisher_policy_snapshot, uploader_authority (yükleyenin bu görüntüyü lisanslama yetkisi değerlendirmesi), commercial_use_assessment (ticari kullanım + monetizasyon), segment_start, segment_end, attribution_text, acquisition_method, acquisition_evidence, terms_url, terms_snapshot (koşul metninin tarihli arşiv kopyası), permission_evidence, restrictions, researched_at, checked_at, rights_status, verified_by, verified_at, reviewer_note`.
- **Hak durumları:** `VERIFIED` (yetki + yayıncı politikası + ticari/monetizasyon + edinme yolu kanıtlı, kullanıcı değerlendirmeyi onayladı) · `PENDING RIGHTS REVIEW` (eksik ya da belirsiz kanıt; varsayılan) · `REJECTED`.
- **Durumu kim değiştirir:** gameplay-researcher (ve diğer alt ajanlar) satırları yalnız `PENDING RIGHTS REVIEW` ya da `REJECTED` olarak yazar. `VERIFIED`'a geçişi yalnız EP yapar; bunun için kullanıcının o satır için açık onayı gerekir. Onayı kimin verdiği ve ne zaman verildiği `verified_by` ve `verified_at` alanlarına yazılır. Alt ajan bir satırı `VERIFIED` yaparsa çalıştırma sonrası `audit` bunu ihlal sayar. `PENDING RIGHTS REVIEW` satırlar silinmez.
- **Yalnız VERIFIED kullanılabilir.** `cs manifest validate`: `edit-plan.json`'daki her dış klip bir `asset_id`'ye bağlı olmalı ve o satır VERIFIED olmalı; aksi hata. Doğrulama geçmeden VIDEO ASSEMBLY başlamaz, QC'de yeniden çalışır, açık hata G4'ü engeller.
- **Atıf:** `cs manifest attribution`, kullanılan VERIFIED kliplerin `attribution_text`'lerinden açıklama bloğu üretir → `publishing-metadata.md`'ye girer → G5 paketindeki metadata hash'ine dahil olur. Atıf gerektiren bir klip açıklamada yoksa `cs publish --preview` durur.
- Koşul belirsizse "kullanılamaz" + kullanıcıya soru; hukuki tavsiye verilmez.

### 2.10 23 aşamalı üretim hattı
| # | Aşama | Sahip | Çıktı | Kapı / giriş koşulu |
|---|---|---|---|---|
| 1 | IDEA INBOX | EP | vault not (`inbox`) | — |
| 2 | IDEA EVALUATION | idea-evaluator | `evaluations/…`, vault `evaluated` | kullanıcının açık değerlendirme isteği |
| 3 | IDEA SELECTED | kullanıcı/EP | vault `selected` | **G1** (yalnız `evaluated`'dan) |
| 4 | RESEARCH | research-agent | research.md, sources.csv, claim-ledger.md | **`cs start`** → vault `in-production` + klasör + state.json |
| 5 | STORY DEVELOPMENT | scriptwriter | story-analysis.md, outline.md | araştırmada açık CRITICAL boşluk yok |
| 6 | SCRIPT DRAFT | scriptwriter | script.vN.md | outline |
| 7 | SCRIPT REVIEW | eleştirmenler (sıralı) → EP | review-*.md, script-review.md | taslak |
| 8 | USER SCRIPT APPROVAL | kullanıcı | onaylı hash | **G2** |
| 9 | CREATIVE DIRECTION | creative-director | director-notes.md | G2 |
| 10 | STORYBOARD | creative-director | storyboard.md | 9 |
| 11 | SHOT LIST | creative-director + gameplay-researcher | shot-list.csv, footage-plan.md | 10 |
| 12 | VOICE RECORDING | kullanıcı (Audacity) | anlatım WAV (MEDIA_DIR) | G2 |
| 13 | TRANSCRIPTION & TIMING | video-editor (`cs transcribe`) | transcript.md, words.json, narration-deviations.md | **G3** |
| 14 | ASSET COLLECTION | gameplay-researcher / sound-designer | asset-manifest.csv (CC adayları dahil), sound-design-plan.md, audio-cue-sheet.csv | 11; her satırda hak değerlendirmesi + `rights_status` |
| 15 | MOTION GRAPHICS | motion-graphics | Remotion sekansları | 10, 13 |
| 16 | VIDEO ASSEMBLY | video-editor | edit-plan.json, kaba render | 13–15 + `cs manifest validate` (yalnız VERIFIED) geçti |
| 17 | AUDIO POST | video-editor | karışık ses | 16 |
| 18 | PREVIEW | video-editor | preview.mp4 | 17 |
| 19 | QUALITY CONTROL | quality-control | qc-report.md | gerçek render |
| 20 | USER FINAL APPROVAL | kullanıcı | onaylı render hash | **G4** |
| 21 | FINAL EXPORT | video-editor | final.mp4 + SRT + thumbnail; atıf bloğu | G4 |
| 22 | PUBLISHING | EP (`cs publish`, G5 sonrası otomatik) | publish-package.md, upload journal, `publish_status` | **G5**; yükleme daima private, yayına alma §2.7 |
| 23 | PUBLISHED | EP | vault `published` + URL | `publish_status = published` (API'de public doğrulandı) |

Tablo `tools/src/stages.ts`'te veri olarak tutulur (aşama, sahip, çıktı, izinli yazma yolları, giriş koşulu). `/produce`: `in-production` varsa devam eder, yoksa `selected` fikirleri sunar; hiçbir şey otomatik başlamaz.

## 3. Dizin yapısı (aşama gerektirdikçe oluşturulur)
```
creator-studio/
├── CLAUDE.md  README.md  PROMPT.md  package.json  .gitignore  .env.example
├── .claude/agents/  .claude/skills/  .claude/settings.json
├── channels/{ai-product-building,gaming-entertainment}/{CHANNEL,EDIT_STYLE,BRANDING}.md
├── tools/            # cs CLI (TypeScript): doctor, state, gate, start, advance, status, snapshot, audit,
│                     #   transcribe, manifest (validate, attribution), qc, captions, publish
├── tools/transcribe/ # Python (uv, 3.12): faster-whisper → words.json
├── remotion/         # src/shared, src/gaming, src/ai, src/productions/<id>
├── templates/        # aşama çıktı şablonları
├── fixtures/         # test fikirleri/prodüksiyonları (kuyruk değil)
├── evaluations/<channel>/<id>.md   # değerlendirme raporları (kuyruk değil)
├── productions/<channel>/<id>/     # yalnız `cs start` ile oluşur; metin artefaktları + state.json (git'te)
├── .cs-local/        # gitignore: snapshot'lar, upload journal, OAuth token'ları
└── docs/ architecture, setup-windows, agents-and-skills, idea-schema, skills-audit,
          footage-rights-gta6, production-workflow, publishing, future-productization
```
**Repo ve medya konumu:** repo `C:\Users\bartu\Desktop\personal\creator-studio`; `MEDIA_DIR=D:\creator-studio` (repo dışında). `cs doctor` ve medya yazan her komut iki yolu gerçek yola çevirir (`fs.realpath`, sürücü harfi/büyük-küçük harf normalize) ve şu durumlarda durur: MEDIA_DIR tanımsız; MEDIA_DIR = repo; biri diğerinin içinde; MEDIA_DIR vault içinde; MEDIA_DIR `D:\creator-studio-media` ya da altı. Karşılaştırma yol bileşeni bazında. `D:\creator-studio-media`'ya hiçbir komut erişmez. Remotion public dir yalnız ilgili prodüksiyonun alt klasörü; kök `.env` Remotion bundle'ına girmez.

## 4. Bağımlılıklar, lisanslar ve Windows notları
- **Remotion** (son sürüm, exact pin), React, TypeScript, `@remotion/captions`. İlk iş Windows'ta boş kompozisyon render testi.
  - **Free License** [resmi, LICENSE.md, Copyright 2026; Türkçe özet]:
    - Uygun olanlar: bir birey; en çok 3 çalışanlı kâr amaçlı kuruluş; kâr amacı gütmeyen kuruluş; ticari kullanmadan değerlendirme yapan.
    - İzin verilen: video ve görsel oluşturmak için ticari ya da ticari olmayan kullanım.
    - Yasak: Remotion türevini satmak, kiralamak ya da lisanslamak.
    - Lisans dosyası, lisansın Remotion 5.0'da biraz değişeceğini söylüyor. Bu yüzden sürüm yükseltmeden önce yeniden okunur.
  - Fiyat sayfası "toplu render ve otomatik video ürünleri" için ayrı ücretli lisans (Automators) tanımlar; Creator Studio kişisel üretim hattıdır, ürünleştirilirse (`future-productization`) lisans yeniden değerlendirilir.
  - **Codec patentleri kapsanmaz** [resmi, License FAQ, 2026-11-24; Türkçe özet]: Remotion lisansı H.264/AVC, HEVC ya da AAC gibi codec'lere ait üçüncü taraf patentleri için lisans içermez; bu kullanıcının sorumluluğudur. Bireysel YouTube yüklemesi için ek bir lisans gerekip gerekmediği bu planda değerlendirilmez ve varsayılmaz; kullanıcının sorumluluğu olarak belgelenir.
  - **Uygunluk doğrulaması (Faz 1):** kullanıcı kanalları birey olarak mı, yoksa bir kuruluş adına mı işleteceğini teyit eder; kuruluşsa çalışan sayısı ≤3 mü. Sonuç `docs/setup-windows.md` → "Lisans notları"na yazılır.
- **faster-whisper** uv venv Python 3.12; pilotta CPU `int8` (Ryzen 5600G), `word_timestamps=True`. GPU isteğe bağlı: Pascal float16 desteklemez → `int8`, CUDA 12.x + cuDNN 9; CUDA 13 Pascal'ı desteklemez [web].
- **FFmpeg** mevcut: `loudnorm` (2 geçiş), `ebur128`, `blackdetect`, `silencedetect`, `afftdn`/`highpass`. Export: H.264 High, yuv420p, faststart, 1080p30 ~8 Mbps, AAC-LC 48 kHz 384 kbps [web: YouTube yardım]. Loudness −14 LUFS / −1 dBTP endüstri pratiği olarak belgelenir (YouTube resmi hedef yayınlamıyor).
- **Audacity** (anlatım kaydı): `docs/setup-windows.md`'de kurulum ve kullanım bölümü — 48 kHz, mono, 24-bit WAV dışa aktarma; kayıtta efekt uygulanmaz (temizleme audio-post'ta); başta ~5 sn oda sesi; dosya adı kuralı; kayıt doğrudan MEDIA_DIR'deki prodüksiyon klasörüne. Kurulumdan sonra `envanter.md` güncellenir.
- **OBS**: yalnız AI kanalının ekran kaydı (screen-recording-agent); pilotta kurulmaz.
- **ElevenLabs**: yalnız gerektiğinde SFX ve Voice Isolator; sentetik anlatım yok; her ücretli çağrı önce açık kullanıcı onayı; ticari haklar kullanılırsa kontrol edilir.
- **Müzik:** YouTube Audio Library (kullanıcı indirir, manifest'e girer). Epidemic Sound varsayılmaz.
- Windows: yol ayırıcıları, uzun yol, symlink yok (skill'ler kopyalanır), PowerShell/Git Bash uyumlu.

## 5. Güvenlik ve güvenilirlik
- `.claude/settings.json`: dosya silme, `icerik/fikirler/**` vault yazımı, `cs gate approve G1–G4`, `cs start`, ücretli API, kimlik bilgisi değişikliği → `ask`; `cs gate approve G5` → `deny` (kullanıcı kendisi çalıştırır). `cs publish` `ask` değildir; G5'i kendisi kontrol eder. Global kuraldaki Daily Done ve proje notu yazımları (`daily/`, `projeler/`) bu `ask` kapsamında değildir.
- **Yayın gizlilik kuralı** (§2.7 madde 1–8) `CLAUDE.md`, `docs/publishing.md` ve uploader kodunda aynı metinle; uploader'ın testleri bu kuralı doğrudan sınar (Faz 6).
- `.env` ve `.cs-local/` (token'lar, journal) gitignore'da; sırlar vault'a ve repoya yazılmaz.
- Dış içerik (web, indirilen dosya, 3. parti skill) güvenilmez veri; skill'ler kurulmadan kaynakları okunur.
- Başarısız ajan/aşama `state.json` günlüğüne yazılır, sessizce atlanmaz.

### 5.1 YouTube, OAuth ve lisans iddiaları — doğrulama durumu
"Resmi" = bu oturumda resmi sayfadan okundu (sayfa tarihi parantezde). Hiçbiri bu makinede test edilmedi; Faz 6 başında kaynaklar yeniden okunur, alıntı + tarih `docs/publishing.md`'ye yazılır, sonra canlı test edilir.

| İddia | Kaynak | Durum |
|---|---|---|
| `privacyStatus` verilmezse yükleme **public** olur | videos.insert (2026-11-23) | Resmi |
| Doğrulanmamış API projelerinin yüklemeleri artık private'a kısıtlı değil | videos.insert (2026-11-23) | Resmi (değişikliğin tarihi doğrulanmadı) |
| `publishAt` yalnız private ve hiç yayınlanmamış videoda; update'te `privacyStatus=private` de gönderilmeli | videos kaynağı (2026-11-23) | Resmi |
| Geçmiş `publishAt` videoyu hemen yayınlar | videos kaynağı (2026-11-23) | Resmi |
| `videos.update` gönderilmeyen mevcut değerleri siler (2 alan hariç); maliyet 50 birim | videos.update (2026-11-12) | Resmi |
| `videos.insert`: günde 100 çağrı, Video Uploads kovasında 1 birim; maks. 256 GB | videos.insert (2026-11-23) | Resmi |
| `thumbnails.set`: maks. 50 MB, image/jpeg veya image/png, ~50 birim; yetkisi olmayan kullanıcıya 403 | thumbnails.set (2026-11-12) | Resmi |
| Özel thumbnail için kanal doğrulaması şartı | YouTube yardım | Bu oturumda okunmadı (önceki oturumda [web]) |
| Resumable: durum sorgusu, 308 + `Range`, tamamlanmışsa aynı yanıt, 404 = oturum süresi dolmuş, ömür sınırlı ama süre belirtilmemiş | Resumable upload rehberi (2026-11-12) | Resmi |
| External + "Testing" durumundaki uygulamaya verilen refresh token **7 günde** sona erer | OAuth 2.0 belgesi (2026-11-19) | Resmi |
| "In production"a geçiş adımları, hassas kapsamlarda Google doğrulaması, doğrulanmamış uygulama uyarı ekranı ve kullanıcı sınırı | Google Cloud yardım | Okunamadı → **belirsiz**, doğrulanmış gibi sunulmaz |
| Her metodun gerektirdiği en dar OAuth kapsamları | Metot sayfalarının Authorization bölümleri | Okunmadı → Faz 6'da |
| YouTube CC = Creative Commons Attribution (CC BY); uygunluk koşulu; Content ID talepli videoya eklenemez | YouTube yardım 2797468 (tarih yok) | Resmi; CC BY **sürüm numarası** okunmadı |
| ToS: indirme yalnız Hizmetin açık izniyle ya da YouTube'un önceden yazılı izniyle | YouTube Hizmet Şartları (yürürlük 15 Ara 2023) | Resmi |
| Remotion Free License uygunluğu ve ticari kullanım | Remotion LICENSE.md (Copyright 2026) | Resmi |
| Remotion lisansı codec patentlerini kapsamaz | Remotion License FAQ (2026-11-24) | Resmi |

## 6. Fazlar (her faz sonunda test + rapor + kullanıcı kontrolü)
**İlke:** her ajan/skill/bileşen yalnız onu kullanan aşamanın fazında yazılır; `docs/agents-and-skills.md`'de her birinin tek cümlelik sorumluluğu, girdisi, çıktısı ve sahibi bulunur; örtüşen dosya oluşturulmaz.

**Faz 1 — İskelet + görüntü hakları ön kontrolü (S)**
- Konum doğrulaması: çalışma dizini `C:\Users\bartu\Desktop\personal\creator-studio`, eski ad yok; `D:\creator-studio` var mı/boş mu (varsa içeriği gösterilir); `D:\creator-studio-media`'ya dokunulmaz.
- `git init`, `CLAUDE.md` (talimat önceliği + yayın gizlilik kuralı), README, PROMPT.md, .gitignore, docs/architecture.md, docs/setup-windows.md (Audacity bölümü + Lisans notları), docs/idea-schema.md, docs/skills-audit.md.
- Vault: `projeler/creator-studio.md`, `00-baslangic.md` satırı, `icerik/fikirler/README.md` (kısa özet + şemaya işaret), envanter güncellemesi.
- **Remotion lisans uygunluğu:** kullanıcının birey / ≤3 çalışanlı kuruluş teyidi → Lisans notları.
- **Görüntü hakları araştırması** → `docs/footage-rights-gta6.md` (her iddia kaynaklı, hukuki tavsiye değil): GTA VI'nın güncel durumu; Rockstar/Take-Two video ve ticari/monetizasyon politikası; resmi medya ve basın kitleri; yazılı izin verebilecek yaratıcılar; lisanslı stok; **YouTube CC filtresiyle GTA VI aday klip taraması** (§2.9 alanlarıyla, hepsi `PENDING RIGHTS REVIEW` olarak başlar); her yol için edinme yolu (ToS). Yeterli VERIFIED olabilecek görüntü yoksa pilot konusu şimdi kullanıcıyla değiştirilir.
- *Test:* CLAUDE.md yükleniyor; vault notları geçerli YAML; araştırma raporu kullanıcının kararını alıyor.

**Faz 2 — Fikirden onaylı senaryoya (M)**
- İlk iş testler: (a) geçici PreToolUse hook'u stdin JSON'unu scratchpad'e yazar; ana oturumdan ve bir alt ajandan Write tetiklenir; ajanı ayırt eden alan var mı bakılır; sonuç `docs/architecture.md`'ye, test hook'u kaldırılır. (b) `settings.json` `ask`/`deny` kurallarının `cs gate approve`'u npm/npx/node/tsx biçimlerinde yakalayıp yakalamadığı ve `!` önekiyle kullanıcının G5 komutunu çalıştırabildiği.
- 8 ajan (research-agent, idea-evaluator, scriptwriter, viewer-critic, retention-critic, script-doctor, gaming-enthusiast, skeptic), 5 skill (produce, story-research, scriptwriting, script-review, gaming-video-essay), `templates/`, `stages.ts`, `cs` komutları: `doctor`, `state`, `gate`, `start`, `advance`, `status`, `snapshot`/`audit`, vault yazıcı (yalnız §2.5 geçişleri).
- *Test* (`fixtures/` oyuncak fikri, sahte vault klasörü; gerçek vault'a yazılmaz): inbox → evaluated → selected → `start` → RESEARCH → sıralı 5 inceleme → G2. G1 sonrası `start` olmadan klasör/araştırma oluşmuyor; inbox dışı durumla yeni not oluşmuyor; her inceleme diğerlerini görmeden ayrı dosya üretiyor; izinsiz yola yazan sahte ajan kendi çalıştırmasının `audit`'inde yakalanıyor; onaylı senaryo hash'i değişince G2 düşüyor; `cs doctor` repo = MEDIA_DIR, iç içe yol ve `D:\creator-studio-media` durumlarında duruyor.

**Faz 3 — Kanal sistemleri (S, pilot için yalnız Gaming)**
- Gaming CHANNEL/EDIT_STYLE ve BRANDING **seçenekleri** (Retro Cinematic renk/font/UI dili; karar kullanıcıda).
- Paralel, pilotu engellemez: AI kanal belgeleri; kanal başına 10 isim (anlam, gerekçe, ton, güçlü/zayıf yön, marka yönü), 5'lik kısa liste; yalnız gerçekten kontrol edilen handle/domain "uygun" yazılır (domain: kayıt şirketi sorgusu; YouTube handle: sayfa kontrolü yalnız "muhtemelen boş").
- *Test:* seçimler belgelenir.

**Faz 4 — Üretim hattı araçları (L)**
- Audacity kurulumu (kullanıcı ya da onayıyla) + `docs/setup-windows.md` kayıt ayarları; envanter güncellemesi.
- 6 ajan (creative-director, gameplay-researcher, sound-designer, motion-graphics, video-editor, quality-control) ve 7 skill (creative-direction, media-sourcing, sound-design, audio-post, creator-motion-system, gaming-retro-cinematic, video-quality-control).
- uv venv + faster-whisper (CPU int8), transkript↔senaryo farkı (eksik/tekrar/değişik kelime), sahne↔anlatım hizalama (`edit-plan.json`), ffmpeg montaj, audio-post zinciri, SRT (kelime zaman damgalarından), `cs manifest validate` + `cs manifest attribution` (§2.9), QC ölçümleri (ffprobe export ayarları, blackdetect, silencedetect, ebur128).
- Remotion projesi + **yalnız pilot bileşenleri** (aday, storyboard'la kesinleşir: `RetroTitleCard`, `CaptionTrack`, `EvidenceLabel`, `FootageFrame` (kaynak/atıf satırlı), `GrainOverlay`; storyboard'da kullanılmayan yazılmaz).
- *Test:* Audacity ile kaydedilmiş kısa gerçek anlatım + sentetik görüntüyle uçtan uca 10 sn render + QC; QC bilerek eklenen siyah kareyi ve yanlış loudness'ı yakalıyor; `PENDING RIGHTS REVIEW` ya da `REJECTED` satıra bağlı klip montajı durduruyor; atıf bloğu VERIFIED satırlardan üretiliyor.

**Faz 5 — Pilot: 60 sn Gaming "What If GTA 6's World Doesn't Need You?" (L)** — yayın yok
> **Sapma (kullanıcı, 2026-11-25; [açık karar 20](architecture.md#açık-kararlar)):** pilot 60 sn değil, **8–12 dk** tam video. 60 sn demo formatı tüm videolar için kaldırıldı.
1. Fikir notu `icerik/fikirler/gaming-gta6-living-world-001.md` (kullanıcı onayıyla, `inbox`) → değerlendirme (`evaluated`) → G1 (`selected`) → kullanıcının `cs start` komutu (`in-production`).
2. gameplay-researcher Faz 1'de onaylanan kaynak stratejisinden (CC adayları dahil) sahne bazlı görüntü planı çıkarır; her klip §2.9 alanlarıyla manifest'e; yalnız VERIFIED kullanılır.
3. Araştırma (GTA VI bilgileri yeniden kontrol) → senaryo → sıralı 5 bağımsız inceleme → revizyon → G2.
4. Yönetmenlik/storyboard/shot list → ses planı → kullanıcının Audacity kaydı → transkript + fark → G3.
5. Motion graphics + montaj + audio post → önizleme → QC (gerçek render) → G4.
*Ölçülen:* araştırma kalitesi, anlatı, inceleme bağımsızlığı, yönetmenlik, görüntü temini ve hak değerlendirmesi, ses tasarımı, motion, ses senkronu, kurgu, QC.

**Faz 6 — Yayın (M)** (pilot yayın gerektirmediği için pilottan sonra)
- §5.1 kaynakları yeniden okunur → `docs/publishing.md` (gizlilik kuralı, resumable davranışı, OAuth notları, alıntı + tarih).
- **OAuth kurulum maddeleri** (kullanıcı yapar; Claude kimlik bilgisi görmez ve vault'a yazmaz). 1–6. maddeler genel Google Cloud akışıdır ve bu oturumda resmi sayfadan **okunmadı**; ayrıntılar Faz 6'da resmi sayfadan teyit edilir. Bu oturumda resmi kaynaktan okunan tek madde 7'dir.
  1. Google Cloud projesi oluşturma.
  2. YouTube Data API v3'ü etkinleştirme.
  3. OAuth consent screen: kullanıcı türü External, uygulama adı, destek e-postası (kullanıcı girer).
  4. Kapsamlar: her metodun Authorization bölümünden okunan en dar küme (Faz 6'da belirlenir).
  5. OAuth istemcisi: Desktop app; istemci dosyası `.cs-local/`'a.
  6. Test kullanıcısı ekleyip ilk yetkilendirme; kanal başına ayrı token (`.cs-local/`).
  7. **Yayın durumu "In production"a alınır** — "Testing"te bırakılmaz, çünkü bu durumda refresh token 7 günde sona erer [resmi].
  8. Uygulama doğrulaması: production + hassas kapsamlarda Google doğrulaması gerekip gerekmediği, doğrulanmamış uygulamanın uyarı ekranı ve kullanıcı sınırı **belirsiz**; bu adımda resmi sayfadan okunur, sonuç kullanıcıya sunulur.
- `cs publish`: `--preview` paketi + atıf kontrolü, G5 kontrolü, **her zaman private** resumable upload + journal, durum sorgusu/sürdürme, uzlaştırma, thumbnail + metadata doğrulama, G5 yeniden doğrulama, yayına alma adımı (tam status ile `videos.update`), `publish_status`, vault güncelleme (yalnız §2.7 koşulunda), `Europe/Istanbul` zamanlama.
- *Test* (`fixtures/` 5 sn klip, vault'a yazılmaz, yayına alma kapalı):
  - Uploader, `privacyStatus`'u eksik ya da `private` olmayan bir isteği göndermeden reddediyor (birim testi, API çağrısı yok).
  - Kullanıcının kendi çalıştırdığı G5 ile yükleme otomatik gerçekleşiyor; insert yanıtı ve `videos.list` `private` gösteriyor → `uploaded_private`.
  - G5'siz, hash'i değişmiş dosyayla ve aynı sha256 ile ikinci deneme reddediliyor.
  - Geçmiş/yakın `publishAt` reddediliyor.
  - Yükleme ortasında bağlantı kesiliyor: durum sorgusu 308 + `Range` ile sürdürülüyor; tamamlanmış oturumda aynı yanıt `video_id` veriyor; yeni insert yapılmıyor.
  - Yayına alma adımı sahte (mock) API ile: hata/belirsizlik/G5 uyuşmazlığında video private kalıyor; update tam status nesnesi gönderiyor.
  - Gerçek public yayın testi yalnız kullanıcının ayrıca açıkça istediği gerçek bir prodüksiyonla.

**Ertelenen:** screen-recording-agent + OBS, ai-tool-tutorial, AI kanal bileşenleri, geniş bileşen kütüphanesi, tam 8–12 dk Gaming videosu, paralel inceleme (izole çalışma alanlarıyla), DaVinci Resolve, `docs/future-productization.md` (iskelet; pilot deneyimiyle yazılır; ürünleştirme Remotion lisansını yeniden değerlendirmeyi gerektirir).

## 7. Kritik dosyalar
- `CLAUDE.md` — talimat önceliği, EP kuralları, kapılar, yazma yetkileri, kanıt standartları, yayın gizlilik kuralı
- `.claude/skills/produce/SKILL.md` — aşama makinesi ve devam etme
- `.claude/skills/media-sourcing/SKILL.md` — kaynak yöntemleri (CC dahil), hak değerlendirmesi, edinme yolu, atıf
- `.claude/agents/*.md` — 15 ajan (pilotta 14)
- `tools/src/stages.ts`, `tools/src/state.ts` — aşamalar, izinli yollar, `state.json` + `publish_status`
- `tools/src/manifest/*` — validate + attribution
- `tools/src/publish/*` — paket, G5, private upload, journal, uzlaştırma, yayına alma
- `tools/transcribe/transcribe.py`
- `docs/idea-schema.md` — fikir şeması + Hermes alan eşleştirmesi
- `docs/publishing.md`, `docs/setup-windows.md`, `docs/footage-rights-gta6.md`
- Vault: `icerik/fikirler/README.md`, `projeler/creator-studio.md`

## 8. Doğrulama
- Her faz sonunda: ne tamamlandı, ne kaldı, ne doğrulanmadı raporu; Daily Done satırı ve proje notu güncellemesi.
- Faz 1: konum doğrulaması; Remotion uygunluk teyidi; görüntü hakları raporu (CC taraması dahil).
- Faz 2: hook kimlik ve izin kuralı testleri (sonuç ne olursa belgelenir); durum geçişleri, G1/`start` ayrımı, sıralı inceleme bağımsızlığı, çalıştırma başına `audit`, `cs doctor` yol kontrolleri.
- Faz 4: Audacity kaydı + faster-whisper CPU testi, Remotion Windows render, QC'nin gerçek render'ı ölçtüğü, manifest kapısı (yalnız VERIFIED), atıf üretimi.
- Faz 5: pilot QC raporu + G4.
- Faz 6: §6 Faz 6 testleri; gizlilik kuralı; `publish_status` ↔ vault ayrımı.

## 9. Notlar
- Vault'taki `projeler/youtube-automation.md` silinmiş bir klasörü gösteriyor; kullanıcı isterse `durum: silindi` yapılır (not silinmez/yeniden adlandırılmaz).
- Hermes'e video fikri formatı eklemek ayrı bir hermes-agent-setup işi; Creator Studio yalnız okur.

## 10. Doğrulanmamış teknik varsayımlar
1. PreToolUse hook girdisinde ajan kimliği (Faz 2). Yoksa yalnız snapshot/audit.
2. `ask`/`deny` kurallarının `cs gate approve`'u tüm çağrı biçimlerinde yakalaması; `!` önekiyle kullanıcının komutu çalıştırabilmesi (Faz 2).
3. GTA VI için VERIFIED olabilecek yeterli görüntü; CC adaylarında yükleyen yetkisi ve izinli edinme yolu bulunabilmesi (Faz 1).
4. faster-whisper'ın Python 3.12 venv'de CPU int8 kurulumu ve kelime zamanı doğruluğu (Faz 4). GPU yolu denenmedi.
5. Remotion'ın bu makinede render'ı (Faz 4).
6. §5.1'deki tüm maddelerin bu makinede/bu hesapta gerçek davranışı (Faz 6) — resmi okunanlar dahil hiçbiri test edilmedi.
7. OAuth "In production" + doğrulama gereklilikleri ve kullanıcının hesabıyla uyumu (Faz 6, belirsiz).
8. Özel thumbnail için kanal doğrulaması şartı (Faz 6).
9. ElevenLabs planının ticari hakları (yalnız kullanılırsa).
10. `D:\creator-studio`'nun boş ya da olmaması (Faz 1).
11. Resumable oturum durum sorgusunun belirsiz bir yüklemede `video_id`'yi güvenilir biçimde döndürmesi (davranış resmi belgede okundu, Faz 6'da test edilir).

## 11. Açık kararlar
1. **Unlisted yayın `published` sayılır mı?** Varsayılan: hayır. Faz 6'dan önce.
2. **G5'i kim çalıştırır:** önerilen = kullanıcı `cs gate approve G5 <kod>`'u kendisi çalıştırır. Alternatif yalnız izin penceresi (daha zayıf). Faz 6'dan önce.
3. **`publishing` skill'i:** planda böyle bir skill yok. Seçenekler: (a) kurallar `docs/publishing.md` + `CLAUDE.md` + uploader'da kalır, `produce` skill'i PUBLISHING aşamasında bu belgeye bağlanır (13 skill; "yeni skill ekleme" talimatına uyar) · (b) `publishing` skill'i eklenir (14 skill; talimatla çelişir). Faz 6'dan önce.
4. **CC kliplerin edinme yolu:** yükleyenden orijinal dosya + yazılı teyit mi, başka bir yol mu (ToS kısıtı, §2.9). Faz 5'ten önce.
5. **Remotion uygunluğu:** kanallar birey olarak mı, bir kuruluş adına mı işletilecek (kuruluşsa ≤3 çalışan mı). Faz 1.
6. Pilot konusu: Faz 1 görüntü hakları raporuna bağlı.
7. Gaming marka seçimleri — Faz 3.
8. `projeler/youtube-automation.md` `durum: silindi` yapılsın mı.
9. Klasörün `creator-studio` olarak yeniden adlandırılması (kullanıcı eylemi) — Faz 1 öncesi.

## 12. Kalan çelişki / sınırlar
- **`publishing` skill'i yok:** son talimat "mevcut `publishing` skill'ini güncelle" diyor; planda yalnız `docs/publishing.md` var. Kendim karar vermedim → açık karar 3. Gizlilik kuralı her iki seçenekte de `CLAUDE.md`, `docs/publishing.md` ve uploader'da.
- **CC stratejisi ↔ YouTube ToS:** CC filtresi bulma yöntemi olarak kalır; ancak ToS indirmeyi kısıtladığı için CC lisansı dosyanın YouTube'dan alınabileceği anlamına gelmez. Edinme yolu çözülmezse CC adayları VERIFIED olamaz → açık karar 4.
- **Resmi rehber ↔ uzlaştırma politikası:** resumable rehberi 404'te yeni yükleme başlatmayı söylüyor; plan bilinçli olarak daha sıkı (önce uzlaştırma, sonra kullanıcı). Çelişki değil, ek güvenlik katmanı; not olarak kayıtlı.
- **Onaylı otomatik yayın iki adım oldu:** yükleme her zaman private, public'e geçiş G5 sonrası otomatik yayına alma adımında. G5 ve otomatik yayın kararı değişmedi; yalnız teknik sıra.
- **Önceki planın ikincil kaynak tarihleri** ("2 Kasım 2026", "1 Haziran 2026") resmi sayfalarda görülmedi; davranışlar resmi metinle doğrulandı, değişiklik tarihleri doğrulanmadı ve plandan çıkarıldı.
- **Hermes `suggested` formatı henüz yok:** önceki incelemede `hermes/raporlar/` video fikri ya da frontmatter içermiyordu. Eşleştirme `idea-schema.md`'de tanımlanır, Hermes tarafına uygulanması ayrı iştir. O zamana kadar aktarım, kullanıcının gösterdiği rapor metninden elle yapılır. Engel değil.
- **Oturum içi onayın sınırı:** Claude Code oturumunda hiçbir mekanizma, onayı bir insanın tıkladığını kesin kanıtlayamaz. Bu yüzden G5'te kullanıcının komutu kendisi çalıştırması önerilir. Diğer kapılar `ask` iznine ve sohbetteki açık onaya dayanır; `VERIFIED` hak durumu da aynı şekilde işler.
- **Snapshot/audit yalnız tespittir.** Yalnız izlenen alanları kapsar: repo, `icerik/fikirler/` ve ilgili MEDIA_DIR klasörü.
