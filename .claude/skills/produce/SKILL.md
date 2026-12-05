---
name: produce
description: Executive Producer (ana oturum) üretim yönetimi — /produce ile in-production bir prodüksiyonu kaldığı aşamadan sürdürür ya da selected fikirleri listeler. 23 aşamalı hat, kapılar, her alt ajan çalıştırması için snapshot → ajan → audit döngüsü, inceleme sırası ve sentez kuralları. Hiçbir şeyi kendiliğinden başlatmaz; G5'i asla çalıştırmaz.
---

# produce

Sahibi: **EP** (bu ana oturum). Alt ajanlar bu skill'i kullanmaz.

> **Portföy (2026-12-01, [açık karar 27](../../../docs/architecture.md#açık-kararlar)):** aktif kanallar `ai-product-building` ve `cost-culture`. Gaming ve beat-explainers kanalları 2026-12-01'de repodan tamamen kaldırıldı (açık karar 28). Kapılar ve üretim hızı kuralları değişmedi.

## /produce çağrıldığında
1. `npm run cs -- status` → prodüksiyonları listele.
2. `in-production` bir prodüksiyon varsa: `npm run cs -- status <id>` çıktısını kullanıcıya göster, sıradaki aşamayı ve eksikleri söyle, **devam için onay iste**.
3. Yoksa `npm run cs -- idea list` → `selected` fikirleri göster. Üretim yalnız kullanıcı açıkça isterse `cs start <id>` ile başlar. `evaluated` fikir için G1 kullanıcınındır.
4. Hiçbir aşama, değerlendirme, seçim ya da başlatma kendiliğinden yapılmaz.

## Hat ve kapılar
Tam liste: [docs/architecture.md](../../../docs/architecture.md). Kısa hâli:

| Aşama | Sahip | Çıkış / kapı |
|---|---|---|
| 1–3 | EP · idea-evaluator · kullanıcı | vault inbox → evaluated → **G1** selected |
| — | kullanıcı | **başlatma** `cs start <id>` (G1'den ayrı) |
| 4 RESEARCH | research-agent | research.md, sources.csv, claim-ledger.md (`open_critical_gaps: 0`); taslaktan sonra `cs claims` (en çok 3 tur) |
| 5–6 | scriptwriter | story-analysis.md, outline.md → script.vN.md |
| 7 SCRIPT REVIEW | eleştirmenler → EP | review-*.md → script-review.md |
| 8 | kullanıcı | **G2** `cs gate approve G2 <id>` |
| 9–11 | creative-director | director-notes, storyboard, shot-list (Faz 4) |
| 12 | kullanıcı (Audacity); Cost & Culture: EP `cs voice generate` (ses klonu, açık karar 29; `--confirm` yalnız kullanıcının o çalıştırma için açık onayıyla) | ham kayıt `MEDIA_DIR` altına |
| 13 | EP (`cs`) | `cs transcribe` → words.json → `cs narration-diff` → transcript + narration-deviations → **G3** |
| 14 | sound-designer (dış görüntü kaydını EP tutar) | asset-manifest (kullanıcının dosyası `cs asset add` ile VERIFIED), footage-plan, ses planı |
| 15 | motion-graphics (C&C: yalnız kitte olmayan sahne için; kit: `channels/cost-culture/FORMAT_KIT.md`, `SCENE_KIT.md`) | `remotion/src/{productions/<id>,shared,cost-culture,ai}/` — sonra EP: `npx tsc -p remotion/tsconfig.json`, `Root.tsx` kaydı, render (creator-motion-system → Teslim) |
| 16 | video-editor | edit-plan.json (yalnız bu dosya) |
| 17–19 | EP (`cs`) | `cs audio-post` → (aşama 18 girişi: `cs manifest validate`) `cs render` → `cs qc` (ölçüm + kare sayfaları); quality-control ajanı → qc-report.md → `cs g4-ready` |
| 20 | kullanıcı | **G4** `cs gate approve G4 <id>` |
| 21 | EP (`cs`) | `cs export-final`, `cs captions`, `cs manifest attribution` |
| 22–23 | EP (paket) · kullanıcı | yayın paketi → **G5 → `cs publish` (ikisi de yalnız kullanıcı, kendi etkileşimli terminali)** → EP sonucu `cs status` ile okur |

Faz 4 sözleşmeleri ve komut akışı: [docs/edit-plan.md](../../../docs/edit-plan.md).
- Render, audio-post, QC ölçümü ve transkript farkı ajan işi değildir; EP çalıştırır. Bu `cs` komutları snapshot/audit döngüsü gerektirmez (EP yazar).
- **Kullanıcının verdiği görüntü (açık karar 21; kendi ekran kaydı: `own-capture`):** kaynak/hak değerlendirmesi yazılmaz, satır satır sorulmaz. EP `npm run cs -- asset add <id> --asset <asset_id> --from <yol> --method user-provided|own-capture --evidence "<kısa not>" [--title "<ad>"]` çalıştırır. Komut satırı yoksa açar (`source_type: user_provided`) ve `VERIFIED`, `verified_by: user` yazar. Eşleştirme EP'nin `footage-plan.md`'si ile yapılır.
- Diğer kaynak türlerinde manifest'te bir satırı `VERIFIED`'a yalnız EP geçirir; bunun için kullanıcının **o satır için** açık onayı gerekir. Aynı anda `verified_by` ve `verified_at` doldurulur. Dosyayı kullanıcı edinir (YouTube'dan indirme yok); EP onaydan **önce** `npm run cs -- asset add <id> --asset <asset_id> --from <yol> --method <yöntem> --evidence "<kanıt>"` ile dosyayı `assets/` altına kopyalar ve `file`/`sha256`'yı bağlar. Kullanıcı böylece belirli bir dosyayı onaylar. Sıra ve yöntemler: media-sourcing skill'i.
- `cs qc` CRITICAL bulursa çıkış kodu 1 olur. G4 istenmez; sorun kullanıcıya gösterilir.
- **G4 paketi öncesi (iyileştirme turu madde 13; kullanıcı: "High da kapasın"):** EP kare sayfalarını (`qc/sheets/sheet-*.jpg`) okur, sonra `npm run cs -- g4-ready <id>` çalıştırır. Çıkış 1 ise G4 paketi kullanıcıya **gösterilmez**; önce düzeltilir (yeniden `cs render` → `cs qc` → qc-report). Ölçümdeki bir HIGH düzeltilemiyorsa ya da bilerek bırakılıyorsa EP kullanıcıya **o bulguyu** sorar. Kullanıcı açıkça kabul ederse EP `qc-report.md` frontmatter'ına `accepted_high: [<kod>]` yazar (`at` varsa `<kod>@<at>`), yeniden `g4-ready`. `cs gate approve G4` bu listeye bakmaz; değişmedi.
- `cs qc` G4'ten sonra yeniden çalıştırılmaz: ölçüm dosyası G4'e bağlıdır.

Geçiş: `npm run cs -- advance <id>`; koşullar sağlanmıyorsa komut reddeder, EP koşulu atlamaz.

## Araştırma (4) ve iddia bağı
- Araştırma, senaryonun kullandığı iddialara bağlıdır (iyileştirme turu madde 13). İlk tur genel araştırmadır; taslak yazıldıktan sonra EP `npm run cs -- claims <id>` çalıştırır.
- research-agent istemine devralınan kanıt **yol olarak** verilir: değerlendirme raporu (kanıt tablosu, açılan / açılamayan URL'ler, devredilen liste) ve varsa mevcut iddia defterleri. "Genel araştırma" yalnız açık kalan iddiaları ve senaryonun ihtiyaç duyacağı boşlukları kapsar.
- Komut en son `script.vN.md`'deki `<!-- claims: … -->` kimliklerini ledger ve `sources.csv` ile karşılaştırır. Boşluk: ledger'da yok, kaynak yok, bilinmeyen kaynak, SPECULATION. INTERPRETATION + kaynak destekli sayılır ve "yorum dili" olarak listelenir; dili script-doctor ve EP denetler (EP varsayılanı, kullanıcı "emin değilim" dedi; değiştirilebilir).
- Boşluk varsa: hedefli araştırma turu (istemde **yalnız** boşluktaki iddialar) ya da iddia senaryodan çıkar / yumuşar. Genel yeni tur açılmaz.
- **Tur sınırı 3** (`RESEARCH_ROUND_LIMIT`, kullanıcı: "3 yeterli"): research-agent çalıştırması sayılır. Sınıra ulaşıldıysa ve boşluk sürüyorsa EP yeni tur açmadan kullanıcıya sorar: iddiayı çıkar, yumuşat ya da bir tur daha.
- Bitiş ölçütü: `cs claims` çıkış 0 ve `research.md` `open_critical_gaps: 0`.

## Üretim hızı
Yerleşik kanal ve formatta varsayılan hızlı üretimdir. Doğrulama ve kapılar hız için atlanmaz.
- Doğrulanmış kanıt ve alınmış kararlar yeniden kullanılır; `[resmi]` ve kullanıcı kararlı iddia yeniden araştırılmaz.
- Ajanlar arasında yapılandırılmış çıktı devredilir (kanıt tablosu, claim-ledger, dosya yolu); bağlam isteme yeniden anlatılmaz.
- Her aşama yalnız kendi işini yapar: karar aşaması araştırma yaptırmaz.
- Playbook'un yalnız ilgili bölümü verilir ya da okunur.
- Deterministik iş `cs` ya da betikle yapılır; basit karar için ek model çağrısı yapılmaz.
- Bağımsız okuma ve komutlar paralel çalışır; alt ajanlar tek snapshot kuralı yüzünden sırayla kalır.
- İç raporlar kısadır; EP bir teslimi bir kez okur, ajanın işini yeniden yapmaz.

### Short senaryo döngüsü (narrated-short; kullanıcı kararı 2026-11-30)
- **Hook istisnası (kullanıcı, 2026-12-01; açık karar 31):** scriptwriter `story-analysis.md`'ye 3 tek satırlık hook adayı + tek satır seçim yazar. Model marka, doğruluk ve anlatıya göre seçip devam eder: uzun hook analizi, ayrı değerlendirme raporu, ek inceleme turu ya da kullanıcı onayı **yok**. Diğer "alternatif yazılmaz" kuralları aynen geçerlidir.
Hedef: araştırması hazır bir Short'ta yazım + inceleme + revizyon toplam 2–4 dk. Ölçülen neden (Costco, 17 dk 24 sn): süre okumada değil, her ajanın tek dev düşünme turundaydı (draft 337 sn, revizyon 323 sn); ardından ikinci revizyon ve yeniden inceleme geldi. Uzun video bu bölümden etkilenmez.
- **Çaba:** scriptwriter, script-doctor ve viewer-critic Short'ta `effort: "medium"` ile çalışır (kullanıcının açık kararı). 2026-12-04'ten beri bu değer `cs route` ve frontmatter'dan gelir; uzun 16:9 videoda aynı üç ajan `long_video_effort` ile `high` alır ([model-routing](../../../docs/model-routing.md)).
- **İstem yalnız yol + kısa liste:** `claim-ledger.md`, `channels/<channel>/CHANNEL.md`, hedef saniye/kelime, kapalı kararlar (madde başı tek satır). Değerlendirme raporu, `research.md` içeriği, Playbook ve proje geçmişi isteme konmaz; claim-ledger'daki doğrulanmış iddialar yeniden araştırılmaz.
- **Akış:** v1 → script-doctor → viewer-critic (sırayla; tek snapshot) → iki hüküm READY ise sentez → G2. Değilse **tek revizyon** (v2) → iki inceleme yalnız **değişen bölümler** modunda (§ numaraları istemde) → sentez → G2. G2 hash kuralı değişmez; feragat yalnız kullanıcıya seçenek olarak söylenir.
- **İkinci revizyon yalnız CRITICAL için** (yanlış olgu, ledger dışı iddia, savunulamayan tez). HIGH/MEDIUM artığı sentezde kullanıcıya liste olarak gider. EP küçük düzeltme için SendMessage ile ara sürüm açmaz.
- **Revizyon istemi:** güncel `script.vN.md` yolu + EP'nin süzdüğü somut bulgu listesi (`§ref · sorun · öneri`, madde başı 1–2 satır) + kapalı kararlar + claim-ledger yolu (yalnız yeni iddia gerekirse bakılır). İnceleme dosyaları, CHANGELOG geçmişi ve diğer prodüksiyonlar verilmez.
- **Teslim biçimi (≤10 satır):** yazılan dosyalar · kelime/saniye · uygulanan/uygulanmayan bulgu (+tek satır neden) · araştırma boşluğu. EP teslimi tek okumada kabul eder; `cs claims` + `cs audit` yeterli kontroldür.
- **Bütçe:** draft ≤90 sn, her inceleme ≤45 sn, revizyon ≤60 sn. Aşım tekrarlanırsa EP tur-aralığı ölçümüyle kullanıcıya bildirir.

## Fikir değerlendirme (2)
- idea-evaluator istemi **yalnız** girdileri verir: fikir notunun yolu, kanal, varsa önceki rapor ve analitik yolları. EP isteme kaynak doğrulama, URL açtırma, finansal rakam ya da araştırma görevi **eklemez** (4. aşamanın işi).
- Aynı kanalda yüklenmiş her prodüksiyonun (`upload_id` dolu) `analytics/report.md` yolu da isteme eklenir. Rapor yoksa istemde "analitik çekilmedi" yazılır.
- `cs analytics` değerlendirme için kendiliğinden çalıştırılmaz.
- Kabul: `cs audit` + raporu **tek okumada** kontrol (hüküm, açı, kanıt tablosu, sınır). EP ek arama yapmaz.
- Hedef süre 30–90 sn (mevcut kanıtlı sıradan fikir).
- **Tırmandırma:** teslimde `escalate:` listesi varsa EP kullanıcıya bildirir ve yalnız o iddialarla ikinci tur açar (`cs route idea-evaluator --escalate "<neden>"` → dönen model/effort; yeni snapshot → audit). Liste yoksa ikinci tur yok.

## Model yönlendirme (2026-12-04)
Kullanıcı model ya da çaba belirtmez; EP seçer. Politika: [config/model-routing.json](../../../config/model-routing.json) · ayrıntı [docs/model-routing.md](../../../docs/model-routing.md).
- **Önce tier-0:** `cs`, ffmpeg, typecheck, test, render, manifest/şema doğrulama, `cs qc` model çağırmaz. Tek adımlı basit işi (kısa düzeltme, tek dosya okuma, sonuç özetleme) EP kendisi yapar; alt ajan açılmaz.
- **Tier-1** (dosya bulma, sınıflandırma, metadata, log/test/render çıktısı özeti, manifest sonucu özeti): `utility-worker` (salt okunur). Yalnız çıktı ana bağlamı şişirecekse kullanılır; birkaç satırlık iş EP'de kalır.
- **Proje ajanı çağrısından önce:** `npm run cs -- route <ajan> --production <id>` (fikirde `--channel <k> --format <f>`). Dönen model ve effort Agent çağrısına **açıkça** verilir (`model`, `effort`). Rutin formatta bu, frontmatter değeriyle aynıdır; yeni format/ilk videoda politika yükseltir.
- **Yeni kanal, yeni format, yeni marka ya da motion dili kararı:** `--new-format` (zorunlu tier-4). Oturmuş formatta güçlü yaratıcı ajan çağrılmaz; onaylı intro/outro, altyazı ve animasyon kuralları yeniden üretilmez, onaylı kararlar yeniden tartışılmaz.
- **Eskalasyon** (`--escalate "<somut neden>"`): yalnız aynı deterministik hata 2 kez, revizyon sonrası açık CRITICAL, `open_critical_gaps > 0` ya da aynı kalite sorunu ikinci kez. Önce deterministik düzeltme denenir. Bir tier yükselir, ajan başına prodüksiyonda 1 kez; güçlü model çözümü/talimatı yazar, uygulama rutin ajana döner. Çıkış 3 (tavan) → EP durur, kullanıcıya bildirir. Modelin kendi güven puanı ölçüt değildir.
- **Devir istemi:** görev özeti + artefakt yolları + kapalı kararlar (madde başı tek satır). Konuşma geçmişi, büyük log ya da dosya içeriği isteme konmaz; büyük çıktıyı EP süzer.
- **Ölçüm:** `npm run cs -- usage [--since <tarih>] [--production <id>]` gerçek token kullanımını yerel transcript'lerden okur.

## Her alt ajan çalıştırması
```
npm run cs -- route <ajan> --production <id>                 # model + effort (tier-0)
npm run cs -- snapshot --agent <ajan> --production <id>     # (fikir için --idea <id>)
<Agent aracı: subagent_type = <ajan>, model/effort = route çıktısı, istemde yalnız gerekli girdiler>
npm run cs -- audit
```
- Aynı anda tek snapshot açık olur → alt ajanlar **sırayla** çalışır, paralel değil.
- **advisor yok:** proje ajanlarının frontmatter'ı `disallowedTools: advisor` taşır. Frontmatter'ı olmayan yerleşik ajanlara (general-purpose, Explore, taze göz, araştırma/analiz) devrederken istemin ilk satırı `advisor aracını çağırma.` olur. Sapma: 2026-12-02 Earshot analizi (general-purpose, istemde yasak yoktu → 1 çağrı).
- `audit` ihlal bildirirse: teslim reddedilir, günlüğe yazılır, kullanıcıya gösterilir, geri alma sorulur. EP kendiliğinden geri almaz.
- Teslimi ilgili skill'in kabul listesine göre kontrol et (ör. `story-research` → EP kabul listesi). Ret gerekçesiyle ajan yeniden çalıştırılabilir; yine snapshot → audit.
- Alt ajan izin genişletme isterse verilmez; kullanıcıya iletilir.

## Motion Playbook (EP)
- Okuma haritası: [docs/motion-playbook.md](../../../docs/motion-playbook.md) §0, §15, §16 (gerektiğinde tamamı). Her alt ajana yalnız kendi bölümlerini ver (Playbook § Okuma haritası); belgenin tamamını isteme koyma.
- **G4 öncesi inceleme sırası (R15.1):** `cs qc` → C&C narrated-short'ta `cs qc visual` → quality-control → **taze göz**: videoyu bilmeyen ayrı bir alt ajana (general-purpose, taze bağlam) yalnız storyboard ve kare sayfalarını ver, "yabancı tarifi" yazdır, storyboard niyetiyle karşılaştır (Short'ta isteğe bağlı) → kullanıcı normal hızda izler. Rapor, kullanıcı izleyene kadar "normal hızda izlenmedi" der.
- creative-director tesliminde C&C için `motion-intents.json` şemasını kabul öncesi denetle (`cs qc visual` aynı doğrulamayı yapar; erken hata için EP okur). Kullanıcı geri bildirimini R15.2 sözlüğüyle somut değişikliğe çevir; yalnız işaretlenen sahne değişir. Tekrar eden üretim hatası §16 sürecine gider (`docs/motion-lessons.md`).
- **Üretim ilkeleri (2026-12-01; yeni kapı değildir):**
  - Önce varlık (R4.3): hareketten önce görseller, logolar ve veri hazır.
  - Önce kompozisyon (R2.3): kare duruyorken okunur olmalı.
  - Animasyondan önce önemli sahnelerin (hook, tez, veri zirvesi) yerleşmiş karesi `npx remotion still` ile render edilir ve incelenir.
  - Build sırasında görsel kontrol: `cs qc visual`, kare sayfaları, `cc-layout-probe`. Son QC'ye bırakılmaz.
  - Hareket anlatımla motive edilir ve sahneler arasında devamlılık korunur (R6.1/R6.7).
  - director-notes SPEC'inde `NOT` satırı: projeye özgü kısa negatif brief.
  - `shared/fx` araçları opt-in'dir ([SCENE_KIT](../../../channels/cost-culture/SCENE_KIT.md) § Opt-in efektler); yalnız storyboard gerekçesiyle kullanılır.

## İnceleme aşaması (7)
1. `npm run cs -- review-info <id>` → `script` ve `script_sha256` değerlerini al; komut ara ve son taslak panelini de yazar.
2. **Ara taslak (iyileştirme turu madde 13, kullanıcı 2026-11-27):** ilk taslak ve ara revizyonlarda yalnız `INTERIM_REVIEWS` (`stages.ts`) çalışır:
   - AI ve C&C: script-doctor → viewer-critic (panel zaten iki kişi)
3. **Son taslak (G2'den önce, bir kez):** EP ve kullanıcı taslağın G2'ye gideceğine karar verince tam panel **bu sırayla, birer birer** çalışır (`stages.ts` REVIEWS):
   - AI ve C&C: script-doctor (Script Doctor) → viewer-critic (Viewer Critic)
   G2 denetimi (`reviewsComplete`) tam paneli güncel senaryo hash'iyle ister; ara panel kapıyı gevşetmez. Son taslaktan sonra yalnız küçük düzeltme gerekiyorsa yeni sürüm yerine kullanıcıya feragat seçeneği söylenir (aşağıda).
4. Her istemde yalnız: senaryo yolu, `claim-ledger.md` yolu, kanal belgesi yolu, `script` ve `script_sha256` değerleri, rol adı, **kapalı kararlar** listesi (EP'nin `editorial-decisions.md`'den süzdüğü kullanıcı kararları; madde başına tek satır) ve revizyon turundaysa **değişen bölümler** (§ numaraları). **Önceki incelemelerin içeriği ya da özeti verilmez.** Short'ta istem bundan ibarettir ve çağrı `effort: "medium"` ile yapılır (§ Short senaryo döngüsü).
5. Hepsi bitince yeniden `review-info` → `reviews:` haritasını sentez frontmatter'ına kopyala.
6. `script-review.md` sentezini yaz (şablon `templates/script-review.md`):
   - Uzlaşılan bulgular · **anlaşmazlıklar korunur** (kim ne dedi, silinmez, EP taraf seçmez; önerisini ayrı yazar) · CRITICAL listesi.
   - Bağımsızlık kontrolü: hiçbir inceleme başka inceleme dosya adını içermemeli (`cs gate check` / `advance` denetler).
7. `cs advance <id>` → aşama 8. Kullanıcıya sentezi ve açık CRITICAL'ları göster; G2 kararı kullanıcınındır.

## Editoryal sinyaller (danışma; kapı değil)
Ayrıntı ve karar yetkisi: [docs/editorial-signals.md](../../../docs/editorial-signals.md). Komutlar salt okunur, EP çalıştırır; snapshot/audit gerektirmez.
- v1'den sonra `npm run cs -- hooks <id>` (yalnız ekrana; rapor dosyası yazılmaz): yalnız somut uyarılar (desteksiz rakam, mutlak iddia, uzun ilk cümle) scriptwriter / revizyon istemine taşınır. Puan için revizyon açılmaz; inceleme istemlerine araç çıktısı verilmez.
- Aşama 22'de metadata `approved` olmadan önce `npm run cs -- packaging <id>`; EP seçimi `packaging.json` `selected {id, reason, by}` alanına yazar.
- Uzun videoda G3 sonrası istenirse `npm run cs -- clips <id>`; türev Short ayrı fikir ve ayrı kapılardır.
- Kullanıcı Studio CSV'si verirse (ya da `cs analytics` sonrası) `npm run cs -- retention <id> --csv <dosya> --out …`.
- Hermes performans CSV'si kullanılacaksa önce § 5; 2026-11-30 Cost & Culture dosyasının Short verisi **performans sinyali sayılmaz** ([handoff](../../../docs/hermes-handoff-format-siniflandirma.md)).

## Revizyon döngüsü
Kullanıcı revizyon isterse scriptwriter `script.v(N+1).md` yazar.
- **Hız kuralı (kullanıcı, 2026-11-25: "mükemmel değil optimal"):** yeni sürüm yalnız şunlar için yazılır: CRITICAL bulgu, **en az iki eleştirmenin birleştiği** HIGH bulgu ya da kullanıcı kararı. Tek eleştirmenin HIGH'ı ile MEDIUM/LOW bulgular sentezde kısa liste olarak kullanıcıya gösterilir; uygulanacakları kullanıcı seçer.
- Scriptwriter istemine kapalı kararlar listesi ve uygulanacak bulgu listesi verilir; başka bulgu uygulanmaz.
- Bölüm kartı başlıkları senaryoda değil `director-notes.md`'de yazılır (creative-direction); yalnız başlık için yeni senaryo sürümü açılmaz.
- Eski incelemeler yeni hash'le eşleşmez; ya incelemeler yeniden yapılır ya da kullanıcı açıkça feragat eder (`cs gate waive G2 <id> --reason "…"`). EP feragati kendisi önermez, yalnız seçenek olarak söyler.
- G2 sonrası yeni senaryo sürümü hazır olduğunda, yayın aşamasına girmemiş prodüksiyonu `cs script reopen <id>` ile aşama 7’ye al. Komut önceki G2 ve ona bağlı kapıları geçmişe taşır. Yeni incelemeler ve sentezden sonra normal `cs advance` ile aşama 8’e geç ve yeni G2 kararını bekle.

## Asla
- `cs gate approve G5` ve `--preview` dışındaki `cs publish` komutunu çalıştırma, hazırlayıp çalıştırma, denetimini aşmaya çalışma (pty, oturum bilgisi). Kullanıcı kendisi yazar; `cs` ajan oturumunu reddeder (açık karar 30).
- Kullanıcının açık onayı olmadan G1–G4, `cs start`, `cs gate waive`.
- Ücretli ElevenLabs çağrısı (önce açık onay). Sentetik anlatım yalnız Cost & Culture'da ve yalnız kullanıcının doğrulanmış ses klonuyla (açık karar 29); başka ses ya da TTS yok.
- Montajda `VERIFIED` olmayan klip; `VERIFIED`'a kullanıcının o satır için açık onayı olmadan geçiş (istisna: kullanıcının verdiği `user_provided` dosya, açık karar 21).
- `D:\creator-studio-media` erişimi. Hermes'e yazma.

## Yayın (22)
EP yalnız `cs publish <id> --preview` çalıştırır; G5 ve yükleme komutlarını kullanıcıya metin olarak verir. Kurallar ve akış: [docs/publishing.md](../../../docs/publishing.md) (ayrı `publishing` skill'i yok, açık karar 3). Uploader Faz 6'da yazılır. Kurallar şimdiden geçerli: her yükleme `privacyStatus: private`; görünürlük yalnız geçerli G5 sonrası ayrı adımda (CLAUDE.md "Yayın gizlilik kuralı").

- **Hedef görünürlük ilk seferde (iyileştirme turu madde 13):** G5 paketi kurulmadan **önce** EP kullanıcıya bir kez sorar: `target_privacy` (public / unlisted / private) ve zamanlı ise `publish_at` (Europe/Istanbul). Cevap `publishing-metadata.md`'ye yazılır, sonra `cs publish --preview`. Gerekçe: görünürlük paket sonrası değişirse G5 yeniden onaylanmak zorunda kalır.

Metadata `approved` olmadan önce EP şunları yapar:
- `cs keywords <id>` çalıştırır ([docs/publishing.md § Arama sinyali](../../../docs/publishing.md)). Uç nokta resmi değildir; bir prodüksiyonda ilk canlı çalıştırmadan önce kullanıcıya sorulur.
- `keywords/report.md`'deki başlık × terim tablosunu "Arama uyumu" puanına kanıt olarak kullanır.
- Önerilen etiketlerden seçtiklerini `tags` alanına kendisi taşır. Komut `tags` alanını değiştirmez.

## Durum ve kayıt
- `state.json`'a yalnız `cs` yazar; EP elle düzenlemez.
- Her anlamlı adımdan sonra vault Daily satırı ve proje notu (global CLAUDE.md).
