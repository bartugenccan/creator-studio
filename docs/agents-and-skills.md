# Ajanlar ve skill'ler

Her alt ajan yalnız kendi çıktı yollarına yazar (`tools/src/stages.ts` → `AGENT_WRITES`). PreToolUse hook'u (`tools/src/hook-guard.ts`) başka yazmaları reddeder; EP her çalıştırmadan sonra `cs audit` ile denetler. Hiçbir alt ajanın Bash aracı yoktur; `cs` yalnız EP'nindir.

## Ajanlar (Faz 2)

| Ajan | Sorumluluk (tek cümle) | Girdi | Çıktı | Skill |
|---|---|---|---|---|
| EP (ana oturum) | Hattı yürütür, alt ajanları çağırır, teslimi kabul/ret eder, state ve vault'a yazar. | Kullanıcı isteği, `cs status` | `state.json` (cs ile), vault, `script-review.md` | produce |
| idea-evaluator | Bir fikri kanıt, kanal uyumu, hak uygulanabilirliği ve maliyete göre değerlendirip öneri hükmü verir. | Vault fikir notu, kanal belgesi | `evaluations/<channel>/<id>.md` ya da `.vN.md` | — (şablon `templates/evaluation.md`) |
| research-agent | Kanıt hiyerarşisine göre kaynak toplar, her iddiayı etiketler, kanıt boşluklarını sayar. | Fikir notu, değerlendirme | `research.md`, `sources.csv`, `claim-ledger.md` | story-research |
| scriptwriter | Ledger'a dayalı tez, iskelet ve sürümlü anlatım senaryosu yazar. | Araştırma dosyaları, inceleme sentezi (revizyonda) | `story-analysis.md`, `outline.md`, `script.vN.md`, `CHANGELOG.md` | scriptwriting, gaming-video-essay |
| viewer-critic | Hedef izleyici gözünden anlaşılırlık ve ilgiyi inceler (Gaming: Target Viewer · AI: Viewer Critic). | `script.vN.md`, `claim-ledger.md`, kanal belgesi | `review-viewer.md` | script-review |
| retention-critic | Bırakma riskli anları ve tempo sorunlarını nitel olarak inceler (yalnız Gaming). | aynı | `review-retention.md` | script-review |
| script-doctor | Yapı, tez, ilerleme ve sonucu inceler (Gaming: Story Editor · AI: Script Doctor). | aynı | `review-script-doctor.md` | script-review |
| gaming-enthusiast | Oyun bilgisi doğruluğunu ve topluluğun nasıl karşılayacağını inceler (yalnız Gaming). | aynı | `review-enthusiast.md` | script-review |
| skeptic | Her olgusal iddiayı ledger etiketine karşı sınar; abartıyı ve kanıtsız çıkarımı işaretler (yalnız Gaming). | aynı | `review-skeptic.md` | script-review |

İnceleme sırası (`stages.ts` → `REVIEWS`): Gaming viewer-critic → retention-critic → script-doctor → gaming-enthusiast → skeptic; AI script-doctor → viewer-critic. Eleştirmenler birbirinin çıktısını görmez.

## Ajanlar (Faz 4)

| Ajan | Sorumluluk (tek cümle) | Girdi | Çıktı | Skill |
|---|---|---|---|---|
| creative-director | Onaylı senaryoyu sahne sahne görsel plana ve çekim listesine çevirir; her dış klip için yedek yazar. | `script.vN.md` (G2), kanal belgeleri | `director-notes.md`, `storyboard.md`, `shot-list.csv` | creative-direction |
| gameplay-researcher | Dış görüntü adaylarını bulur, hak değerlendirmesi yazar; manifest'e yalnız PENDING/REJECTED satır ekler (yalnız Gaming). | `shot-list.csv`, `storyboard.md` | `footage-plan.md`, `asset-manifest.csv`, `rights/**` | media-sourcing |
| sound-designer | Müzik/SFX/sessizlik planını ve kelime indeksine bağlı ses ipuçlarını yazar; ücretli öneriyi işaretler. | storyboard, `words.json` | `sound-design-plan.md`, `audio-cue-sheet.csv` | sound-design |
| footage-scout | Uzun oyun kaydının 3×3 kontakt sayfalarını okur, kareleri parçalara ayırıp etiketler, çekim satırlarına kare kimliğiyle aday önerir; saniye, kesim, manifest ve hak yazmaz (yalnız Gaming). | `cs footage index` sayfaları, çekim satırları | `footage/scout/<anahtar>.json` | footage-matching |
| video-editor | Kelime aralıklarına bağlı `edit-plan.json` yazar. | `words.json`, storyboard, shot-list, manifest | `edit-plan.json` | audio-post (okur) |
| quality-control | EP'nin ölçümlerini değerlendirir, G4'e bağlı QC raporunu yazar. | `qc/measurements.json`, edit-plan | `qc-report.md` | video-quality-control |
| motion-graphics | Storyboard'daki `own` grafik sahneleri için Remotion bileşen/kompozisyon kodu yazar; typecheck, `Root.tsx` kaydı ve render EP'nindir (Bash yok). | storyboard, director-notes, `words.json` | `remotion/src/{productions/<id>,shared,gaming,ai}/**` | creator-motion-system, gaming-retro-cinematic |

**EP modeli:** `transcript.md`, `narration-deviations.md`, `captions.srt`, `audio/post/*`, `render/*` ve `qc/measurements.json` yalnız EP'nin `cs` komutlarıyla üretilir. Komutlar: `narration-diff`, `captions`, `audio-post`, `render`, `qc`, `export-final`. video-editor ve quality-control bu dosyaları yazamaz (hook + `guard.test.ts`). Plan §1 video-editor çıktısına "audio-post, render" diyordu; bu sapma kullanıcı onayı bekliyor. Sözleşmeler: [edit-plan.md](edit-plan.md).

## Skill'ler (Faz 2 + Faz 4)

| Skill | Sorumluluk | Sahibi | Okuyan |
|---|---|---|---|
| produce | `/produce` akışı, hat, kapılar, snapshot → ajan → audit döngüsü, inceleme sırası, sentez kuralları. | EP | EP |
| story-research | Kanıt hiyerarşisi, 5 etiket, `sources.csv` / `claim-ledger.md` / `research.md` biçimi, EP kabul listesi. | research-agent | research-agent, EP, skeptic |
| scriptwriting | Konuşma İngilizcesi, merak döngüleri, ~150 wpm, senaryo biçimi, sürümleme. | scriptwriter | scriptwriter |
| script-review | İnceleme frontmatter'ı, şiddet ölçeği, bulgu biçimi, bağımsızlık, yasaklar. | eleştirmenler | tüm eleştirmenler |
| gaming-video-essay | Gaming formatı (8–12 dk), kanıt dili, görsel notlar, Gaming G2 ölçütleri. | scriptwriter (Gaming) | scriptwriter, Gaming eleştirmenleri, EP |
| creative-direction | director-notes / storyboard / shot-list biçimi, own·color·clip türleri, yedek kuralı. | creative-director | creative-director, EP |
| media-sourcing | 4 kaynak yolu, CC kontrolleri, manifest alanları, 3 hak durumu, atıf. | gameplay-researcher | gameplay-researcher, EP |
| sound-design | Müdahale düzeyi, lisans, ducking, `audio-cue-sheet.csv` biçimi, ücretli öneri işareti. | sound-designer | sound-designer, EP |
| footage-matching | `cs footage` akışı, kare kimliği kuralı, scout şeması, HUD önceliği, kesim ayarları, türetilmiş manifest satırı. | footage-scout | footage-scout, EP |
| audio-post | Audacity kayıt ayarları, `cs audio-post` zinciri, `narration.json` okuma. | EP | video-editor, EP |
| video-quality-control | Ölçümler, eşikler, `qc-report.md` frontmatter'ı, elle kontrol listesi. | quality-control | quality-control, EP |
| creator-motion-system | `remotion/` düzeni, klasör sahipliği, kompozisyon sözleşmesi (1920×1080, 30 fps, `round(t·30)`), deterministik render, EP kabul listesi. | motion-graphics | motion-graphics, EP |
| gaming-retro-cinematic | Gaming onaylı marka/kurgu seçimi, kanal adı Press Start Theory (G-C, F-1, U-3, E1-b/E2-b/E3-b/E4-a), pilot bileşen adları, yasaklar. | motion-graphics, creative-director | motion-graphics, creative-director, EP |

AI kanalının görsel sistem skill'i yok: AI markası geçici seçildi (AI-A, F-1; A1-a/A2-a/A3-b; kanal adı seçilmedi; `channels/ai-product-building/brand-tokens.json`), ama AI prodüksiyonu ertelendiği için skill ve Remotion token modülü yazılmadı.

## Şablonlar (`templates/`)

| Şablon | Kullanan |
|---|---|
| `evaluation.md` | idea-evaluator (`verdict` zorunlu) |
| `research.md`, `sources.csv`, `claim-ledger.md` | research-agent (`open_critical_gaps` zorunlu) |
| `story-analysis.md`, `outline.md`, `script.md` | scriptwriter |
| `review.md` | eleştirmenler (`reviewer`, `script`, `script_sha256` zorunlu) |
| `script-review.md` | EP (`script_sha256` + `reviews` haritası zorunlu) |

## EP yardımcı komutu
`npm run cs -- review-info <id>`: güncel `script.vN.md` adını ve sha256'sını (eleştirmen istemine), ardından mevcut incelemelerin hash haritasını (`script-review.md` frontmatter'ına) yazdırır. Hiçbir dosyaya yazmaz.

## Uçtan uca test
`tools/test/e2e-phase2.test.ts` + `fixtures/gaming-toy-fixture-001/`: kurgusal bir fikri inbox'tan G2'ye ve aşama 9'a, her ajan adımında snapshot → yazma → audit ile götürür. Geçici sandbox kullanır.
