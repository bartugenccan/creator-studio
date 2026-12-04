# Model yönlendirme ve token optimizasyonu

Kullanıcı yalnız ne üretmek istediğini söyler. Hangi ajanın, modelin ve reasoning effort'un kullanılacağına EP (ana oturum) `cs route` ile karar verir. Onay kapıları (G1–G5), snapshot → audit döngüsü ve yayın kuralları değişmez.

- Tek kaynak: [config/model-routing.json](../config/model-routing.json) (sağlayıcıdan bağımsız tier'lar + sağlayıcı eşlemesi)
- Gerçek uygulama: [tools/src/routing.ts](../tools/src/routing.ts) (`cs route`), [tools/src/usage.ts](../tools/src/usage.ts) (`cs usage`)
- Native yapılandırma (üretilir, elle düzenlenmez): `.claude/agents/*.md` frontmatter `model`/`effort` · `.codex/agents/*.toml` · [.codex/config.toml](../.codex/config.toml)
- Orkestratör kuralları: [produce § Model yönlendirme](../.claude/skills/produce/SKILL.md)

## Tier'lar

| Tier | Ad | Claude Code | Codex | Örnek |
|---|---|---|---|---|
| 0 | deterministik | model yok | model yok | `cs`, ffmpeg, dönüştürme, loudnorm, süre, şema/manifest doğrulama, lint, typecheck, test, render, `cs qc` |
| 1 | utility | haiku / low | gpt-6-luna / low | asset sınıflandırma, metadata, dosya bulma, log/test/render çıktısı özeti, altyazı biçimi, manifest sonucu özeti |
| 2 | standart | sonnet / medium | gpt-6.1-sol / medium | onaylı formatta senaryo, Remotion uygulaması, motion bileşeni, hata düzeltme, marka sistemini uygulama, asset seçimi, normal QC |
| 3 | ileri | sonnet / high | gpt-6.1-sol / high | çok kaynaklı araştırma sentezi, yönetmenlik/storyboard, rutin yöntemle çözülemeyen hata |
| 4 | kritik | opus / high | gpt-6-astra / high | yeni kanal/format, özgün anlatı ve kritik hook, yeni motion dili, yeni marka kararı, karmaşık mimari |

Codex sütunu yalnız bu hesapta çalıştığı doğrulanan modelleri kullanır (§ Doğrulama).

## Ajan eşlemesi

| Ajan | Rutin (oturmuş format) | İlk video / yeni format | Not |
|---|---|---|---|
| utility-worker (yeni) | t1 haiku/low | t1 | salt okunur, yazma yolu yok (`AGENT_WRITES: []`) |
| idea-evaluator | t2 sonnet/medium | t4 opus/high | yeni kanal/format fikri kritik karardır |
| research-agent | t2 sonnet/medium | t3 sonnet/high | boşluk kalırsa eskalasyon |
| scriptwriter | t2 sonnet/medium | t4 opus/high | uzun 16:9: effort high |
| script-doctor, viewer-critic | t2 sonnet/medium | t3 sonnet/high | uzun 16:9: effort high |
| creative-director | t3 sonnet/high | t4 opus/high | |
| motion-graphics | t2 sonnet/medium | t3 sonnet/high | |
| video-editor, quality-control | t2 sonnet/medium | t2 | |
| sound-designer | t2 sonnet/low | t2 sonnet/medium | |
| EP (ana oturum) | kullanıcı ayarı (sonnet) | — | Codex: gpt-6.1-sol/medium |

Önceki durum: 7 ajan `model: inherit` idi; ana oturum Opus iken araştırma, senaryo, eleştiri, yönetmenlik, motion ve kurgu ajanlarının hepsi Opus'ta koşuyordu. Effort yalnız Short senaryo hattında çağrı anında elle veriliyordu.

## "Yeni format" nasıl belirlenir (deterministik)
Bir kanal+format çifti şu durumda **oturmuş** sayılır: politikadaki `established_formats` listesinde (şu an `anime-in-bits/anime-explainer`, `cost-culture/narrated-short`) ya da fixture olmayan başka bir prodüksiyonda G2 onaylı. Aksi hâlde ilk video sayılır ve ajan `new_format_tier` ile çalışır. Yeni kanal, yeni marka ya da yeni motion dili kararı için EP `--new-format` verir (zorunlu yüksek tier). Oturmuş formatta onaylı intro/outro, altyazı ve animasyon kuralları yeniden üretilmez ve güçlü yaratıcı model çağrılmaz.

## Eskalasyon
1. Rutin tier ile başla.
2. Başarıyı somut ölçütle doğrula: typecheck/test/render/manifest çıkışı, `cs qc` ölçümü, script-review CRITICAL/HIGH, `research.md` `open_critical_gaps`, `cs claims`.
3. Önce deterministik düzeltme (komutu yeniden çalıştır, girdiyi düzelt).
4. Tetikleyici: aynı deterministik hata 2 kez · revizyon sonrası açık CRITICAL · `open_critical_gaps > 0` · aynı kalite sorunu ikinci kez → `cs route <ajan> --production <id> --escalate "<somut neden>"` bir tier yükseltir.
5. Güçlü model çözümü/talimatı yazar; uygulama rutin ajana döner.
6. Tavan: ajan başına prodüksiyonda **1** eskalasyon (sağlayıcıdan bağımsız). Tavan doluysa `cs route` çıkış 3 döner, yükseltmez; EP durur ve kullanıcıya bildirir. Sonsuz retry/inceleme döngüsü yoktur.

Modelin kendi güven puanı tetikleyici değildir. Kararlar `.cs-local/routing.jsonl`'e yazılır (gitignore); `--dry-run` yazmaz.

## Context optimizasyonu
- CLAUDE.md kanal bölümü tek satırlık bağlantılara indirildi; marka ayrıntısı yalnız üzerinde çalışılan kanalın `CHANNEL.md`'sinden okunur. AGENTS.md'deki planlanan model tablosu politika işaretçisiyle değişti.
- Devir istemi: görev özeti + artefakt yolları + kapalı kararlar. Konuşma geçmişi, büyük log ve dosya içeriği isteme konmaz; büyük çıktıyı EP ya da utility-worker süzer.
- Codex ajan dosyaları içerik kopyalamaz; rol tanımı için `.claude/agents/<ad>.md`'ye işaret eder (tek kaynak, iki araçta aynı kural).
- Politika ve ajan dosyaları statiktir; değişken bilgi yalnız görev isteminde olur (prompt cache uyumu).
- Tek adımlı basit iş EP'de kalır; küçük iş için alt ajan açmak bağlamı çoğaltır.
- Graphify ya da kod indeksi repoda yok; eklenmedi.

## Ölçüm: `cs usage`
```
npm run cs -- usage                       # tüm geçmiş, ajan × model
npm run cs -- usage --since 2026-12-04    # bir tarihten beri
npm run cs -- usage --production <id>     # yalnız o prodüksiyonun alt ajanları
npm run cs -- usage --json
```
Kaynaklar yereldir: Claude Code transcript'leri (`~/.claude/projects/<repo>/…`, mesaj başına usage, `message.id` ile tekilleştirilir; aynı mesaj birden çok satırda tekrarlanır) ve Codex rollout'ları (`~/.codex/sessions/**`, `token_usage_record`, `session_meta.cwd` bu repo). Ölçülenler: sağlayıcı, ajan, model, çalıştırma, çağrı, input/output, cache okuma/yazma, duvar saati süresi, `cs route` karar/eskalasyon sayısı.

Ölçülmeyenler: dolar maliyeti (abonelik kullanımı API faturası değildir; plan limitine etkisi bu araçla görünmez), alt ajan çalıştırmasının kalite kapısı sonucu (state.json `runs` ve `cs timing`'de; token kaydıyla otomatik eşlenmez), EP oturumunun prodüksiyona bölünmesi.

Dikkat: Claude alt ajanının `meta.json` dosyasındaki `pickedEffortModel` alanı gerçek çalışma modeli **değildir** (doğrulamada Haiku'da koşan ajan için Opus yazdı). Gerçek model transcript'teki `message.model`'dir; `cs usage` onu okur.

## Kullanım örnekleri
```
npm run cs -- route scriptwriter --production cc-shrinkflation-001
# scriptwriter → tier 2 · claude sonnet · effort medium

npm run cs -- route creative-director --channel cost-culture --format carousel --new-format
# creative-director → tier 4 · claude opus · effort high

npm run cs -- route motion-graphics --production <id> --escalate "typecheck aynı hata 2x"
# tier 3 · sonnet · high (ikinci kez: çıkış 3, ESKALASYON ENGELLENDİ)

npm run cs -- route utility-worker --provider codex
npm run cs -- route table                 # tüm eşleme
npm run cs -- route sync                  # politika değişince native dosyaları üret
npm run cs -- route sync --check          # uyumsuzlukta çıkış 1 (testte de çalışır)
```
Kullanıcı tarafında: "CC için shrinkflation Short'unu sürdür" demek yeter; EP `cs route` ile modeli seçer.

## Doğrulama (2026-12-04)
Hepsi abonelik içinde, küçük salt okunur istemlerle; ücretli API, render ya da TTS çağrısı yok.

| Test | Sonuç | Kanıt |
|---|---|---|
| Claude: ana oturum **Opus**, Agent çağrısında model yok → utility-worker | **haiku** | [çalıştırıldı] alt ajan transcript'i `message.model = claude-haiku-5-5` |
| Claude: ana oturum **Opus** → script-doctor | **sonnet** | [çalıştırıldı] `claude-sonnet-5-5` |
| Claude: ana oturum Sonnet → utility-worker | haiku | [çalıştırıldı] |
| Codex: `codex exec` proje config'i | ana oturum **gpt-6.1-sol / medium** | [çalıştırıldı] rollout `turn_context` |
| Codex: adı verilen utility-worker spawn | **gpt-6-luna / low**, rol `utility-worker` | [çalıştırıldı] alt ajan rollout'u, tüm `token_usage_record` luna altında |
| Codex model erişimi, kurulu CLI 0.163.0 | çalışır: gpt-6.1-sol, gpt-6-astra, gpt-6-luna, gpt-6-sol · **reddedilir**: gpt-6.2-sol, gpt-6.2-astra (`model_not_in_accessible_catalog`; 2026-12-04'te iki kez) | [çalıştırıldı] |
| Codex model erişimi, VS Code Codex (gömülü 0.173.0-alpha) | gpt-6.2-sol alt ajanı bu repoda token tüketti | [diskte] rollout; o oturumu kullanıcı başlattı |
| `cs route sync --check`, `npm test` (routing/usage) | uyumlu, geçti | [çalıştırıldı] |

Not: gpt-6.2-* erişimi istemci sürümüne bağlı. Kurulu CLI 0.163.0 bu modelleri reddediyor, VS Code'daki daha yeni gömülü istemci kullanabiliyor. Politika her iki istemcide çalışan gpt-6.1-sol / gpt-6-astra / gpt-6-luna'yı kullanır; CLI güncellenip 6.2 doğrulanırsa yalnız `config/model-routing.json` değişir ve `cs route sync` çalıştırılır. Kullanıcının genel `~/.codex/config.toml` dosyası `model = "gpt-6.2-sol"` taşıyor; bu repo dışında Codex aynı hatayı verebilir. Genel ayar değiştirilmedi (kullanıcının kararı).

## Benchmark
Kaynak: `cs usage` ile bu repodaki tüm Claude Code transcript'leri (2026-11-23 → 2026-12-04, `message.id` ile tekilleştirilmiş) [çalıştırıldı].

**Önceki hat — proje ajanları (gerçek):**

| | Çalıştırma | Model çağrısı | Toplam token (input+output+cache) | Output |
|---|---|---|---|---|
| Opus'ta koşan proje ajanları | 40 | 1.206 | 105,4M | 1,90M |
| Sonnet'te koşan proje ajanları | 20 | 161 | 9,2M | 0,49M |

Opus çalıştırmalarının dağılımı: research-agent 9, motion-graphics 7, scriptwriter 7, video-editor 5, viewer-critic 5, script-doctor 4, creative-director 2, idea-evaluator 1 (+ kaldırılan Gaming ajanları).

**Yeni politikayla (projeksiyon, ölçüm değil):** oturmuş formatta bu ajanların hiçbiri Opus'a gitmez; Opus yalnız ilk video/yeni format için scriptwriter, creative-director ve idea-evaluator'da ve tier-4 eskalasyonda kalır. Aynı 40 çalıştırma rutin formatta olsaydı premium model çağrısı 1.206 → 0 olurdu. Token sayısı modele değil işe bağlıdır; azalma premium modelin payındadır, token hacminde değil. Toplam token azalması yalnız context kuralları (yol devri, kanal izolasyonu, utility-worker süzmesi) ile gelir ve gerçek bir prodüksiyon koşulmadan ölçülemez.

**Temsili görevler (`cs route --dry-run`, gerçek karar):**

| Görev | Claude | Codex |
|---|---|---|
| Anime in Bits Short (oturmuş `anime-explainer`) — scriptwriter | t2 sonnet/medium | t2 gpt-6.1-sol/medium |
| Cost & Culture senaryo (`cc-shrinkflation-001`) — scriptwriter | t2 sonnet/medium | t2 gpt-6.1-sol/medium |
| Remotion bileşen değişikliği — motion-graphics | t2 sonnet/medium | t2 gpt-6.1-sol/medium |
| Asset sınıflandırma — utility-worker | t1 haiku/low | t1 gpt-6-luna/low |
| Render hata analizi | t0 (`cs render` çıktısı) → EP; tekrarda motion-graphics t3 sonnet/high | t3 gpt-6.1-sol/high |
| Yeni yaratıcı konsept — creative-director `--new-format` | t4 opus/high | t4 gpt-6-astra/high |

Önceki hatta (ana oturum Opus) bu görevlerin ilk beşi de Opus'ta koşuyordu (`inherit`).

**Doğrulama çalıştırmalarının ölçülen kullanımı:** utility-worker (Haiku) 4 çalıştırma, 6 çağrı; Codex utility-worker (luna) 3 çağrı, 27,6k input.

## Kabul kontrolü (2026-12-04, merge öncesi)
Dinamik karar (`cs route --dry-run`) → aynı model/effort Agent çağrısına açıkça verildi → alt ajan transcript'indeki gerçek `message.model` ve satır `effort` alanı okundu [çalıştırıldı]:

| Senaryo | `cs route` | Gerçek |
|---|---|---|
| Rutin: scriptwriter, `cc-shrinkflation-001` | t2 sonnet/medium | claude-sonnet-5-5 · medium |
| Yeni format: creative-director `--new-format` | t4 opus/high | claude-opus-5-5 · high |
| Eskalasyon: creative-director (rutin t3 sonnet/high) `--escalate` | t4 opus/high | claude-opus-5-5 · high (Sonnet → Opus, ana oturum Sonnet) |
| Tier-1: utility-worker | t1 haiku/low | claude-haiku-5-5 · low |

## Ölçülemeyenler
- Çıktı kalitesi: gerçek prodüksiyon koşulmadan karşılaştırılamaz. Kalite kapıları (G2–G4, script-review, `cs qc`) değişmedi; kalite düşerse eskalasyon tetikleyicileri devreye girer.
- Gerçek uçtan uca token tasarrufu ve süre: yeni politikayla tam bir prodüksiyon koşulduğunda `cs usage --production <id>` ile ölçülür.
- Dolar maliyeti ve abonelik limitine etki.
- Tekrar sayısı (retry): alt ajan yeniden çalıştırmaları state.json `runs`'ta, eskalasyonlar `routing.jsonl`'de; birleşik retry sayacı yok.
