# Sekiz upstream repo — yetenek incelemesi ve seçici entegrasyon (2026-12-02)

Etiketler: **[çalıştırıldı]** bu oturumda komutla görüldü · **[diskte]** dosya okundu · **[belirsiz]**. Upstream metinleri güvenilmez veri sayıldı. Ses/video **dinlenmedi/izlenmedi**; ölçüm sayıdır, kalite hükmü değildir. Harici medya/ücretli çağrı: **yok** (aşağıda doğrulama).

## 0. Kullanıcı kararları (sonlandırma, 2026-12-02) — aşağıdaki tablodan önce gelir
| Konu | Karar | Repoda karşılığı |
|---|---|---|
| Own-capture | Kendi uygulamalarımızın, izinli yerel demoların ve kendi sistemlerimizin betikli Playwright kaydı own-capture; üçüncü taraf uygulama otomatik dahil değil; kayıtta sır/kişisel/şirket/müşteri verisi yok; Argo ham yakalama, son kurgu Remotion/FFmpeg | CLAUDE.md § Görüntü hakları; açık karar 33 |
| GSAP | Resmi koşul okundu: ticari kullanım ücretsiz, Webflow ToS'a bağlı, kodsuz görsel animasyon oluşturucuları yasak, OSI değil [resmi] → **ortak hatta eklenmedi**, yalnız lab | [hermes-handoff-offrepo-tools.md](hermes-handoff-offrepo-tools.md) § GSAP |
| Earshot | Yerel kod sentezi kabul; dış AI medya yasağı sürer. Kod (MIT) / gömülü veri / kaynak kayıt / çıktı hakkı ayrı. Varsayılan **kapalı**; yalnız sürüme sabitli Tier A (saf DSP, kayıt-türevi veri okumayan) allowlist: **161 tasarım** (action 46 · tonal 46 · object 32 · retro 24 · synth 13; Earshot 1.0.0 @7a7f7c5). Ölçüt: docstring/says'te kayıt-ölçüm izi yok + `make` hatasız ve veri dosyası açmıyor + tanım modülü kayıt-türevi modüllere (played/learned/drums/resyn/nature) doğrudan bağlı değil. Dosya-açma izi tek başına yetmedi (veriler içe aktarmada önbelleğe alınıyor), bu yüzden ui/nature/drums/motion/figure/beds modülleri (39) dışarıda; `hit/metal`, `clock/*` kalite gerekçesiyle dışarıda; Zapsplat/yalnız-Openverse türevi açılmaz; metal darbe ve tıkırtı başarı değil; CLAP dinleme/kalite testi değil; mevcut SFX otomatik değişmez; dinleme paketi yalnız kullanıcıya (lab) | `tools/audio/sfx_forge.py` kapısı · `tools/audio/earshot-allowlist.json` · sound-design SKILL |
| Müzik | Beat analizi + anlatım-önce hizalama kabul; düşük güvende öneri yok; anlatım/anlam/sahne süresi bozulmaz; sentetik test gerçek müzik garantisi değil; ABC/sample, müzik üretimi, ek renderer kapsam dışı | `cs music align` |
| Hareket | Flow, sürekli hareket, doğal idle, overlap, follow-through, anticipation bağlamsal teknik; T1–T7 zorunlu değil; C&C sakin/kontrollü/premium/belgesel, AI kanalı dinamik olabilir; durgunluk ve es geçerli | Playbook R5.4 · R6.7 · R10.1 · R14.1; [öneri belgesi](motion-playbook-proposals-2026-12-02.md) |
| QC | Planlı sessizlik, dramatik es, durgunluk otomatik HIGH değil (plan dışı sessizlik HIGH kalır); flash/freeze/frame-0 ADVISORY | `cs qc` `silence-planned` INFO · `cs qc signals` |
| AI kanalı | "AI meets real life" + dört sütun onaylı (açık karar 32); ad/handle/logo/branding/klasör değişmedi; eski konsept tarihte | `channels/ai-product-building/CHANNEL.md` |
| Tercihler | `cs prefs` kabul; kapsam ve kaynak korunur; C&C V1/V2 reddi ve sinematiklik geri bildirimi birebir kayıtlı; global yasak değil; model önerisi kullanıcı onayı değil | `channels/creative-preferences.json` |
| Hermes | Edinme/kurtarma Hermes'te; eksik C&C materyali: otonom edinme/kurtarma → `blocked` → yalnız-kod yalnız açık tercih/brief ile; repo dışı araçlar için en küçük el devri önerisi | [adaptive-creative-direction.md](adaptive-creative-direction.md) · [hermes-handoff-offrepo-tools.md](hermes-handoff-offrepo-tools.md) |
| Advisor sapması | Proje alt ajanlarına `disallowedTools: advisor`; yerleşik ajanlar için produce SKILL kuralı | 5 ajan dosyası · produce SKILL § Üretim hızı |
| Kapsam dışı | `remotion/src/ai/rag-explainer` deneyi ve yalnız onun kullandığı `remotion/src/shared/cue.ts` repoya alınmadı (yeni AI videosu yok); `creator-studio-lab/stage`'de kalır | — |

## 1. Karar tablosu (mekanizma bazında özet)
| Repo (lisans) | ADOPT | ADAPT (uygulanan ✔) | ALREADY EXISTS | DEFER | REJECT |
|---|---|---|---|---|---|
| **earshot** (MIT) | model-free `sfx check` denetimi ✔ | yerel SFX üretimi (`make --sound`, bank) ✔ `sfx_forge.py` · `measure` · `timeline` (pilot) · kit.lock biçimi · describe/rank (yalnız danışman) · motion-sfx-study (skill girdisi) | mix/master/mux/credits | realness · build/recipe · fit · arrange | Gemini llm (bulut) · critique/profile · forge · MCP/plugin |
| **huashu-motion** (MIT; karakter istisnası) | — | `beats` müzik analizi ✔ (`cs music align`) · mesaj-şekli→dil seçici ✔ · slide testi ✔ · rhythm sheet/energy (taslak) · inbox şeması · finans grafiği kuralları · qa ölçümleri ✔ (`cs qc signals`) · teknik açıklayıcı tarifleri | kelime çapası (`words.json`) · punch-up/taze göz · hareket sözlüğü | arrange.js · ABC besteleme · sample ses · 3D stüdyo | enerjik varsayılan/launch eşikleri · müzik dünyaları · 11 AI müzik (kullanılamaz) · TTS · imza/`npx --yes` · UI'yı yeniden inşa · `grab <url>` |
| **reanimate** (MIT; bundled asset lisanssız) | — | frames+compare aktivite · easing aile uydurma · yan yana ✔ (`motion_ref.py`, kendi kodumuz) | frames/sheet | canlı-web `inspect/track` · Lottie ayrıştırıcı (upstream'de yok) | skill/klon workflow · `--assets` · `--gl` · site/ |
| **video-director** (MIT; demo medya lisanssız) | — | `flash-1f` · `freeze` · `frame0-weak` ✔ (`cs qc signals`, ADVISORY) · planlı sessizlik ölçümü (öneri) · hook sheet (öneri) | timeline doğrulama · loudness/TP · metin/kontrast (DOM) | loop seam · ASR doğrulama | pops · flat · silence-before-peak · cuts-vs-plan FAIL · hook 84px/7:1 |
| **argo** (MIT; **gsap koşulu belirsiz**) | sessiz demo · `validate` | Playwright kayıt ✔ (deney) · seed'li imleç · işaret/zoom JSON · `.scene-durations` | Whisper/transcribe · export zinciri (`cs render`) | `init --from` · variants | halka/spotlight/overlay (piksele pişer) · sahte UI blokları · hyperframes · shader · TTS (bulut) · preview/dashboard |
| **explainroo** (MIT; fontlar OFL) | `freezedetect` | metin→kelime ipucu ✔ (`shared/cue.ts`, yalnız lab) · id'li diyagram ✔ · kamera planlayıcı ✔ · aşamalı açıklama ✔ · kod yürüyüşü (fikir) · piksel-tabanlı küçük metin · deterministik SFX sentez | SpeedBlur/altyazı/seq | terminal (yalnız gerçek çıktı) · matematik · Kokoro | `s.ui` sahte arayüz · capture · ücretli bağlayıcılar · `formats add` |
| **take-one** (MIT; ad/logo hariç; Apache dosyalar alınmaz) | — | not→sahne eşleme ✔ (`cs review locate`) · taze göz ayrıntıları (≤3 tur, kilitli listesi, kör tur) · P/G·E/S etiketi · sözsüz test | roller · treatment · maliyet-önce-fiyat kapıları | aralık render (G4 sha bağı) · review-room uyarlaması (9:16 düzeltmeli) | Higgsfield/Suno/ElevenLabs rotası · affiliate yönlendirme · overnight-run |
| **rossark-motion-skill** (MIT) | — | T1–T7 kural taslakları ([öneri](motion-playbook-proposals-2026-12-02.md)) · `track_edges.py` fikri | örtüşme · takip (`lagged`) · seed (`hash01`/`mulberry32`) · eğri aileleri · pivot uygulaması | `flow()` (R10.1 çelişkisi) · ambient idle | bouncy/squash · karakter · RN/SwiftUI · SKILL yükleme |

## 2. Gerçekten yeni kazanılan yetenekler (kanıtla)
| Yetenek | Kanıt [çalıştırıldı] |
|---|---|
| Yerel, seed'li, ağsız SFX üretimi + CS kurallarına uyarlama | 7 istek, 5 s/ses; aynı seed → özdeş sha256, farklı seed → farklı; sarmalayıcı çıktısı CC-009'un mevcut SFX'iyle aynı ölçülerde (−3 dBFS, 33 ms, 48k/24-bit) |
| Model-free SFX kusur denetimi | CC-009'un 7 SFX'inden 2'sinde bulgu: `glass-slide` (433 ms'de 40 ms tam-sıfır boşluk; 33 ms ön boşluktan ayrı, doğrulandı), `tag-split` (kuyruk −31 dB'de kesik) — ölçüm, duyulur olup olmadığı bilinmiyor |
| Müzik beat/ölçü analizi + anlatıma kilitli hizalama | Yer-gerçeği 100 BPM / ilk vuruş 0,37 s: `bpm 100, güven 1.0, ilk vuruş 0,365 (5 ms), 40/40 vuruş, 10 downbeat`; CC-009'un sakin pad'i: `güven 0,215` → hizalama önerilmedi (ritim uydurulmadı); CC-009 10 sahne sınırı + varsayımsal 100 BPM parça: ort. sapma 217→77 ms, 6/10 kesim ≤80 ms |
| Referanstan hareket ilkesi çıkarma | Yer-gerçeği 5 animasyon (0,5 s başlangıç, 0,8 s): aile doğru 4/5 (linear/out/in-out/in), aşımlı back-out %11,6 aşım olarak işaretlendi; pencere başlangıcı ±1 kare; ad ayrımı belirsiz olabilir (aile güvenilir) |
| Yerel web uygulamasından demo kaydı | Argo 0.42.1 (kaynaktan derlendi, `--ignore-scripts`), Edge kanalı, tarayıcı indirmesi yok: 8,83 sn, 1920×1080 ve 1080×1920, 30 fps CFR; `.timing.json`, `camera-moves.json`, `cursor-telemetry.json` üretildi |
| Kısa teknik açıklayıcı sahne (yalnız lab; repoya alınmadı) | `remotion/src/ai/rag-explainer`: 15,1 sn 1920×1080, render 44 s; metinle kelime-ipucu, id'li diyagram, güvenli kutulu kamera; ilk renderda 2 kusur kare sayfasında görüldü ve düzeltildi (zoom başlıkla çakışma, altyazının başa dönmesi) |
| Mevcut QC'de olmayan kontrol | `cs qc signals`: sentetik klipte 1 kare parlama (1,5 s ±0,1) + 4 sn donma bulundu; CC-009 V1 önizleme: 0 bulgu; V2 önizleme: 2 `freeze` (19,1–22,8 sn; 26,5–29,5 sn) — V2'nin kendi incelemesindeki "boş/koyu kare" gözlemleriyle zamanca örtüşüyor, aynı şey olduğu doğrulanmadı |
| İki kanal ayrışması | [adaptive-creative-direction.md](adaptive-creative-direction.md) kâğıt testi (model yazımı) |
| Geri bildirimin yalnız uygun kapsamda aktarımı | `cs prefs` + 7 test: C&C V1 geri bildirimi AI kanalında yüklenmez; global/format/üretim kapsamı; model önerisi ve performans varsayılan dışı; kaynak koruması |
| Not → sahne/blok/kaynak eşleme | `cs review locate` + 5 test (block/ambiguous/scene/stale; pin bölgesi niyetle ayırır); pin→metin kutusu **yok** |

## 3. Dinleme modeli ölçümü (Earshot listen; yargıç, kapı değil)
| İstek | Seçilen tasarım | CLAP z / karar |
|---|---|---|
| keyboard typing | keyboard/laptop | +3.2 "spacebar press" — clear |
| interface click | click/cursor | +3.4 "soft key release click" — clear |
| low-frequency tension | drone/dark | +4.1 "sub bass drop" — clear |
| soft cinematic transition | whoosh/low (8 adaydan sıralı) | +2.67 plausible (swell/air ilk seçimi: "kettle whistling" — yanlış) |
| quiet indoor ambience | room_tone/quiet | "vacuum cleaner / computer fan hum" — belirsiz |
| restrained metallic impact | 8 aday | en iyi z 1.9 **no match** |
| subtle mechanical ticking | 6 aday | en iyi z 1.4 **no match** |
Sonuç: 4/7 kategoride ölçülebilir olumlu eşleşme; metal vuruş ve mekanik tik için Earshot **katkı sağlamadı** (CLAP bir vekil ölçüttür; kulak yargısı kullanıcıdadır). Mevcut CC-009 setinde olmayan kategoriler: klavye, UI tık, tansiyon dronu, oda tonu.

## 4. Donanım, runtime, süre/kaynak (ölçülen)
| Bileşen | Ölçüm |
|---|---|
| Earshot çekirdek | 351 MB venv, Py 3.12 (uv), ~5 s/ses (numba JIT dahil), GPU yok |
| Earshot dinleme | +1.1 GB venv, 776+346 MB model (Windows'ta symlink yok → 2.2 GB önbellek); ilk describe 137 s, tepe RAM 1,69 GB; sonrası 13–23 s; rank 6–8 dosya 16–18 s |
| Argo | derleme 109 s (`npm ci --ignore-scripts`), pipeline 24 s; Edge kanalı; export adımı Windows'ta hata verdi (chapters 8833<10739 ms) — ham kayıt yeterli |
| Sinyal analizi | 45 sn 1080×1920: 1,8–2,5 s |
| Remotion render | 15 sn 1080p: 44 s (concurrency 2) |
| WSL (Ubuntu) | python3 3.14 var; ffmpeg/numpy/node/bun **yok** → upstream reanimate (Bun+Playwright) WSL'de çalışmaz; bizim alt küme Windows'ta çalışır. WSL'e kurulum yapılmadı |
| Python 3.14 | numba/earshot için uygun değil → uv 3.12 venv |

Argo ham kaydı bulguları [çalıştırıldı]: video süresi 8,83 sn, son işaret 10,74 sn → **sondaki ≈1,9 sn statik bekleyiş kırpıldı** (son `mark('end')` buna rağmen); ham çıktı `yuvj420p` (CS QC için `yuv420p/bt709/tv`'ye çevrildi, doğrulandı); orta bölüm işaret–kare uyumu makul görünüyor ama ±kare ölçülmedi.

## 5. Lisans ve atıf (kod / gömülü veri / bağımlılık ayrı)
| Repo | Kod | Gömülü ses/font/medya | Bağımlılık/model |
|---|---|---|---|
| earshot | MIT © Leon Lin | 999 npz CC0-türev tablo, ses dosyası yok; **soru:** zapsplat yükleyicili 1 kayıt, yalnız-Openverse-kanıtlı 36 giriş, özel lisanslı filmlerden türetilmiş sayılar (launch_profile, realness_model, forge04 bank) | GPL/NC yok; LGPL soxr+libsndfile (dinamik); MPL-2.0 certifi/tqdm; CLAP Apache-2.0, AST BSD-3 **yalnız README iddiası** |
| huashu-motion | MIT © Huashu (**"豆子花叔" karakteri MIT dışı**) | repoda ses/sample yok; 11 AI müzik dosyasız + üretici adsız → **kullanılamaz**; 42 font OFL beyanı (CMU/NotoSC/LXGW doğrulanamadı); GIF/voice.wav/3 görsel kaynak belgesiz → kullanılamaz | GSAP "no charge" (rakip animasyon aracı yasağı); three.js MIT; Salamander/Wurlitzer CC-BY (atıf zorunlu), sample paketleri doğrulanana kadar kullanılamaz |
| reanimate | MIT © Niaz Morshed | **bundled örnekler üçüncü taraf (Stripe/WorkOS/Resend/Vercel/…) — hiçbiri alınmaz** | ffmpeg-static GPL olabilir [belirsiz] |
| video-director | MIT © win4r | 4 demo mp4/gif lisanssız | numpy/Pillow/pytest sürüm kilitsiz |
| argo | MIT © Shreyas Karnik | logo/showcase videoları lisanssız; 11 shader Apache-2.0 **NOTICE yok**; hyperframes bloklarında lisans yok | **gsap 3.15 "Standard 'no charge' license" zorunlu bağımlılık → koşul belirsiz = kullanıcıya soru** (Kademe 2: 4 dosyayı gsap'sız taşımak) |
| explainroo | MIT © Schmalbach | 10 font ailesi OFL 1.1 (dosya bazında liste upstream raporunda); örnek logo/demolar belirsiz | espeak-ng GPL-3.0 harici süreç; Kokoro/Whisper ONNX model lisansı belirsiz |
| take-one | MIT © Tal Siach (ad/logo hariç) | `LICENSES/`: Apache-2.0 (anidoodle: gate/music/sfx/audio-check/analyze-style) + MIT (ClaudeAnimationBase: timing.md) | THIRD_PARTY listesi eksik görünüyor |
| rossark-motion-skill | MIT © rossark0 | demo mp4/gif ayrı beyan yok; SKILL §7 (Kowalski/Taylor türevi, lisans belirsiz) taşınmadı | — |

Kodda alınan satır yok: bu çalışmadaki TypeScript/Python/TSX dosyaları algoritma/fikirden **yeniden yazıldı**; başlık yorumlarında kaynak ve lisans anılıdır. Upstream'den kod taşınırsa MIT bildirimi/Apache NOTICE korunur (emsal: `remotion/src/shared/fx/THIRD_PARTY_NOTICES.md`).

## 6. Ertelenen özellikler ve gerçek engeller
- **Kullanıcı kararı gerekenler:** §0'da çözüldü (2026-12-02). Açık kalan tek konu: SFX'lerin ve dinleme paketinin **kulakla dinlenmesi** (kullanıcı).
- **Engeller:** WSL'de ffmpeg/numpy/node yok (kurulum yapılmadı); Python 3.14 numba; Argo export Windows'ta kırık; Argo kayıt zamanlaması duvar saatinde (kare tekrarlanabilirliği yok); huashu beats doğruluğu gerçek müzikte kanıtlı değil (upstream testi sentetik); bu oturumda hiçbir ses dinlenmedi/video izlenmedi.
- **Ertelenen:** review-room uyarlaması (9:16 düzeltmeli), aralık render, ABC besteleme/sample, kod yürüyüşü bileşeni, `timeline` pilotu, planlı sessizlik ölçümü, hook sheet, Lottie ayrıştırıcı.
