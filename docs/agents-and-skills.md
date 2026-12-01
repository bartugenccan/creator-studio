# Ajanlar ve skill'ler

Her alt ajan yalnız kendi çıktı yollarına yazar (`tools/src/stages.ts` → `AGENT_WRITES`). PreToolUse hook'u (`tools/src/hook-guard.ts`) başka yazmaları reddeder; EP her çalıştırmadan sonra `cs audit` ile denetler. Hiçbir alt ajanın Bash aracı yoktur; `cs` yalnız EP'nindir.

> **Portföy (2026-12-01, [açık karar 27](architecture.md#açık-kararlar)):** aktif kanallar `ai-product-building` ve `cost-culture`. Gaming ve beat-explainers kanalları, onlara özgü ajan ve skill'lerle birlikte 2026-12-01'de repodan kaldırıldı ([açık karar 28](architecture.md#açık-kararlar)). Kapılar ve üretim hızı kuralları değişmedi.

## Ajanlar (Faz 2)

| Ajan | Sorumluluk (tek cümle) | Girdi | Çıktı | Skill |
|---|---|---|---|---|
| EP (ana oturum) | Hattı yürütür, alt ajanları çağırır, teslimi kabul/ret eder, state ve vault'a yazar. | Kullanıcı isteği, `cs status` | `state.json` (cs ile), vault, `script-review.md` | produce |
| idea-evaluator | Bir fikri kanıt, kanal uyumu, hak uygulanabilirliği ve maliyete göre değerlendirip öneri hükmü verir. | Vault fikir notu, kanal belgesi | `evaluations/<channel>/<id>.md` ya da `.vN.md` | — (şablon `templates/evaluation.md`) |
| research-agent | Kanıt hiyerarşisine göre kaynak toplar, her iddiayı etiketler, kanıt boşluklarını sayar. | Fikir notu, değerlendirme | `research.md`, `sources.csv`, `claim-ledger.md` | story-research |
| scriptwriter | Ledger'a dayalı tez, iskelet ve sürümlü anlatım senaryosu yazar. | Araştırma dosyaları, inceleme sentezi (revizyonda) | `story-analysis.md`, `outline.md`, `script.vN.md`, `CHANGELOG.md` | scriptwriting |
| viewer-critic | Hedef izleyici gözünden anlaşılırlık ve ilgiyi inceler (AI ve C&C: Viewer Critic). | `script.vN.md`, `claim-ledger.md`, kanal belgesi | `review-viewer.md` | script-review |
| script-doctor | Yapı, tez, ilerleme ve sonucu inceler (AI ve C&C: Script Doctor). | aynı | `review-script-doctor.md` | script-review |

İnceleme sırası (`stages.ts` → `REVIEWS`): iki kanalda da script-doctor → viewer-critic. Eleştirmenler birbirinin çıktısını görmez.

## Ajanlar (Faz 4)

| Ajan | Sorumluluk (tek cümle) | Girdi | Çıktı | Skill |
|---|---|---|---|---|
| creative-director | Onaylı senaryoyu sahne sahne görsel plana ve çekim listesine çevirir; her dış klip için yedek yazar. | `script.vN.md` (G2), kanal belgeleri | `director-notes.md`, `storyboard.md`, `shot-list.csv` | creative-direction |
| sound-designer | Müzik/SFX/sessizlik planını ve kelime indeksine bağlı ses ipuçlarını yazar; ücretli öneriyi işaretler. | storyboard, `words.json` | `sound-design-plan.md`, `audio-cue-sheet.csv` | sound-design |
| video-editor | Kelime aralıklarına bağlı `edit-plan.json` yazar. | `words.json`, storyboard, shot-list, manifest | `edit-plan.json` | audio-post (okur) |
| quality-control | EP'nin ölçümlerini değerlendirir, G4'e bağlı QC raporunu yazar. | `qc/measurements.json`, edit-plan | `qc-report.md` | video-quality-control |
| motion-graphics | Storyboard'daki `own` grafik sahneleri için Remotion bileşen/kompozisyon kodu yazar; typecheck, `Root.tsx` kaydı ve render EP'nindir (Bash yok). | storyboard, director-notes, `words.json` | `remotion/src/{productions/<id>,shared,cost-culture,ai}/**` | creator-motion-system |

**EP modeli:** `transcript.md`, `narration-deviations.md`, `captions.srt`, `audio/post/*`, `render/*` ve `qc/measurements.json` yalnız EP'nin `cs` komutlarıyla üretilir. Komutlar: `narration-diff`, `captions`, `audio-post`, `render`, `qc`, `export-final`. video-editor ve quality-control bu dosyaları yazamaz (hook + `guard.test.ts`). Plan §1 video-editor çıktısına "audio-post, render" diyordu; bu sapma kullanıcı onayı bekliyor. Sözleşmeler: [edit-plan.md](edit-plan.md).

## Skill'ler (Faz 2 + Faz 4)

| Skill | Sorumluluk | Sahibi | Okuyan |
|---|---|---|---|
| produce | `/produce` akışı, hat, kapılar, snapshot → ajan → audit döngüsü, inceleme sırası, sentez kuralları; Short senaryo döngüsü (medium çaba, tek revizyon, yalın istem) § Üretim hızı'nda. | EP | EP |
| story-research | Kanıt hiyerarşisi, 5 etiket, `sources.csv` / `claim-ledger.md` / `research.md` biçimi, EP kabul listesi. | research-agent | research-agent, EP, script-doctor |
| scriptwriting | Konuşma İngilizcesi, merak döngüleri, ~150 wpm, senaryo biçimi, sürümleme. | scriptwriter | scriptwriter |
| script-review | İnceleme frontmatter'ı, şiddet ölçeği, bulgu biçimi, bağımsızlık, yasaklar. | eleştirmenler | tüm eleştirmenler |
| creative-direction | director-notes / storyboard / shot-list biçimi, own·color·clip türleri, yedek kuralı. | creative-director | creative-director, EP |
| media-sourcing | 4 kaynak yolu, CC kontrolleri, manifest alanları, 3 hak durumu, atıf. | EP | EP |
| sound-design | Müdahale düzeyi, lisans, ducking, `audio-cue-sheet.csv` biçimi, ücretli öneri işareti. | sound-designer | sound-designer, EP |
| audio-post | Audacity kayıt ayarları, `cs audio-post` zinciri, `narration.json` okuma. | EP | video-editor, EP |
| video-quality-control | Ölçümler, eşikler, `qc-report.md` frontmatter'ı, elle kontrol listesi. | quality-control | quality-control, EP |
| creator-motion-system | `remotion/` düzeni, klasör sahipliği, kompozisyon sözleşmesi (format boyutu/fps'i, süre saniyede, `toFrame(s, fps)`), deterministik render, EP kabul listesi. | motion-graphics | motion-graphics, EP |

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
`tools/test/e2e-phase2.test.ts` + `fixtures/ai-toy-fixture-001/`: kurgusal bir fikri inbox'tan G2'ye ve aşama 9'a, her ajan adımında snapshot → yazma → audit ile götürür. Geçici sandbox kullanır.
