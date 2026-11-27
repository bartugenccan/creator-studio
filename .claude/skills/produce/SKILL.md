---
name: produce
description: Executive Producer (ana oturum) üretim yönetimi — /produce ile in-production bir prodüksiyonu kaldığı aşamadan sürdürür ya da selected fikirleri listeler. 23 aşamalı hat, kapılar, her alt ajan çalıştırması için snapshot → ajan → audit döngüsü, inceleme sırası ve sentez kuralları. Hiçbir şeyi kendiliğinden başlatmaz; G5'i asla çalıştırmaz.
---

# produce

Sahibi: **EP** (bu ana oturum). Alt ajanlar bu skill'i kullanmaz.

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
| 4 RESEARCH | research-agent | research.md, sources.csv, claim-ledger.md (`open_critical_gaps: 0`) |
| 5–6 | scriptwriter | story-analysis.md, outline.md → script.vN.md |
| 7 SCRIPT REVIEW | eleştirmenler → EP | review-*.md → script-review.md |
| 8 | kullanıcı | **G2** `cs gate approve G2 <id>` |
| 9–11 | creative-director (+ gameplay-researcher; görüntüyü kullanıcı veriyorsa yok) | director-notes, storyboard, shot-list (Faz 4) |
| 12 | kullanıcı (Audacity) | ham kayıt `MEDIA_DIR` altına |
| 13 | EP (`cs`) | `cs transcribe` → words.json → `cs narration-diff` → transcript + narration-deviations → **G3** |
| 14 | gameplay-researcher (yalnız dış kaynak) · sound-designer · footage-scout | asset-manifest (ajan yalnız PENDING/REJECTED; kullanıcının dosyası `cs asset add` ile VERIFIED), footage-plan, ses planı; uzun kayıttan klip: `footage/scout/<anahtar>.json` |
| 15 | motion-graphics | `remotion/src/{productions/<id>,shared,gaming,ai}/` — sonra EP: `npx tsc -p remotion/tsconfig.json`, `Root.tsx` kaydı, render (creator-motion-system → Teslim) |
| 16 | video-editor | edit-plan.json (yalnız bu dosya) |
| 17–19 | EP (`cs`) | `cs audio-post` → (aşama 18 girişi: `cs manifest validate`) `cs render` → `cs qc --sheets`; quality-control ajanı → qc-report.md |
| 20 | kullanıcı | **G4** `cs gate approve G4 <id>` |
| 21 | EP (`cs`) | `cs export-final`, `cs captions`, `cs manifest attribution` |
| 22–23 | EP | yayın paketi → **G5 (yalnız kullanıcı)** → yayın |

Faz 4 sözleşmeleri ve komut akışı: [docs/edit-plan.md](../../../docs/edit-plan.md).
- Render, audio-post, QC ölçümü ve transkript farkı ajan işi değildir; EP çalıştırır. Bu `cs` komutları snapshot/audit döngüsü gerektirmez (EP yazar).
- **Kullanıcının verdiği görüntü (açık karar 21; kendi kaydı: açık karar 18):** gameplay-researcher çağrılmaz, kaynak/hak değerlendirmesi yazılmaz, satır satır sorulmaz. EP `npm run cs -- asset add <id> --asset <asset_id> --from <yol> --method user-provided|own-capture --evidence "<kısa not>" [--title "<ad>"]` çalıştırır. Komut satırı yoksa açar (`source_type: user_provided`) ve `VERIFIED`, `verified_by: user` yazar. Shot-list'teki bütün dış görüntüyü kullanıcı veriyorsa 11 ve 14'te gameplay-researcher hiç çalışmaz; eşleştirme EP'nin `footage-plan.md`'si ya da uzun kayıtta `cs footage` ile yapılır.
- Diğer kaynak türlerinde manifest'te bir satırı `VERIFIED`'a yalnız EP geçirir; bunun için kullanıcının **o satır için** açık onayı gerekir. Aynı anda `verified_by` ve `verified_at` doldurulur. Dosyayı kullanıcı edinir (YouTube'dan indirme yok); EP onaydan **önce** `npm run cs -- asset add <id> --asset <asset_id> --from <yol> --method <yöntem> --evidence "<kanıt>"` ile dosyayı `assets/` altına kopyalar ve `file`/`sha256`'yı bağlar. Kullanıcı böylece belirli bir dosyayı onaylar. Sıra ve yöntemler: media-sourcing skill'i.
- Uzun oyun kaydı (kullanıcının verdiği tek dosya, ör. 1 saatlik çekim) varsa klipler `cs footage index → footage-scout → match → cut` ile çıkarılır (footage-matching skill'i). Kesilen klip türetilmiş satır olarak manifeste kod tarafından yazılır; hak durumu kaynağınınkini aşamaz.
- `cs qc` CRITICAL bulursa çıkış kodu 1 olur. G4 istenmez; sorun kullanıcıya gösterilir.

Geçiş: `npm run cs -- advance <id>`; koşullar sağlanmıyorsa komut reddeder, EP koşulu atlamaz.

## Fikir değerlendirme (2)
- idea-evaluator isteminde fikir notunun yolu ve kanal bulunur.
- Aynı kanalda yüklenmiş her prodüksiyonun (`upload_id` dolu) `analytics/report.md` yolu da isteme eklenir. Rapor yoksa istemde "analitik çekilmedi" yazılır.
- `cs analytics` değerlendirme için kendiliğinden çalıştırılmaz.

## Her alt ajan çalıştırması
```
npm run cs -- snapshot --agent <ajan> --production <id>     # (fikir için --idea <id>)
<Agent aracı: subagent_type = <ajan>, istemde yalnız gerekli girdiler>
npm run cs -- audit
```
- Aynı anda tek snapshot açık olur → alt ajanlar **sırayla** çalışır, paralel değil.
- `audit` ihlal bildirirse: teslim reddedilir, günlüğe yazılır, kullanıcıya gösterilir, geri alma sorulur. EP kendiliğinden geri almaz.
- Teslimi ilgili skill'in kabul listesine göre kontrol et (ör. `story-research` → EP kabul listesi). Ret gerekçesiyle ajan yeniden çalıştırılabilir; yine snapshot → audit.
- Alt ajan izin genişletme isterse verilmez; kullanıcıya iletilir.

## İnceleme aşaması (7)
1. `npm run cs -- review-info <id>` → `script` ve `script_sha256` değerlerini al.
2. Eleştirmenleri **bu sırayla, birer birer** çalıştır (`stages.ts` REVIEWS):
   - Gaming: viewer-critic (Target Viewer) → retention-critic → script-doctor (Story Editor) → gaming-enthusiast → skeptic
   - AI: script-doctor (Script Doctor) → viewer-critic (Viewer Critic)
3. Her istemde yalnız: senaryo yolu, `claim-ledger.md` yolu, kanal belgesi yolu, `script` ve `script_sha256` değerleri, rol adı, **kapalı kararlar** listesi (EP'nin `editorial-decisions.md`'den süzdüğü kullanıcı kararları; madde başına tek satır) ve revizyon turundaysa **değişen bölümler** (§ numaraları). **Önceki incelemelerin içeriği ya da özeti verilmez.**
4. Hepsi bitince yeniden `review-info` → `reviews:` haritasını sentez frontmatter'ına kopyala.
5. `script-review.md` sentezini yaz (şablon `templates/script-review.md`):
   - Uzlaşılan bulgular · **anlaşmazlıklar korunur** (kim ne dedi, silinmez, EP taraf seçmez; önerisini ayrı yazar) · CRITICAL listesi · Gaming için G2 ölçütlerinin dördü (`gaming-video-essay`).
   - Bağımsızlık kontrolü: hiçbir inceleme başka inceleme dosya adını içermemeli (`cs gate check` / `advance` denetler).
6. `cs advance <id>` → aşama 8. Kullanıcıya sentezi ve açık CRITICAL'ları göster; G2 kararı kullanıcınındır.

## Revizyon döngüsü
Kullanıcı revizyon isterse scriptwriter `script.v(N+1).md` yazar.
- **Hız kuralı (kullanıcı, 2026-11-25: "mükemmel değil optimal"):** yeni sürüm yalnız şunlar için yazılır: CRITICAL bulgu, **en az iki eleştirmenin birleştiği** HIGH bulgu ya da kullanıcı kararı. Tek eleştirmenin HIGH'ı ile MEDIUM/LOW bulgular sentezde kısa liste olarak kullanıcıya gösterilir; uygulanacakları kullanıcı seçer.
- Scriptwriter istemine kapalı kararlar listesi ve uygulanacak bulgu listesi verilir; başka bulgu uygulanmaz.
- Bölüm kartı başlıkları senaryoda değil `director-notes.md`'de yazılır (creative-direction); yalnız başlık için yeni senaryo sürümü açılmaz.
- Eski incelemeler yeni hash'le eşleşmez; ya incelemeler yeniden yapılır ya da kullanıcı açıkça feragat eder (`cs gate waive G2 <id> --reason "…"`). EP feragati kendisi önermez, yalnız seçenek olarak söyler.

## Asla
- `cs gate approve G5` çalıştırma, önerme, komut olarak hazırlayıp çalıştırma. Kullanıcı kendisi yazar.
- Kullanıcının açık onayı olmadan G1–G4, `cs start`, `cs gate waive`.
- Ücretli ElevenLabs çağrısı (önce açık onay), sentetik anlatım.
- Montajda `VERIFIED` olmayan klip; `VERIFIED`'a kullanıcının o satır için açık onayı olmadan geçiş (istisna: kullanıcının verdiği `user_provided` dosya, açık karar 21).
- `D:\creator-studio-media` erişimi. Hermes'e yazma.

## Yayın (22)
Kurallar ve akış: [docs/publishing.md](../../../docs/publishing.md) (ayrı `publishing` skill'i yok, açık karar 3). Uploader Faz 6'da yazılır. Kurallar şimdiden geçerli: her yükleme `privacyStatus: private`; görünürlük yalnız geçerli G5 sonrası ayrı adımda (CLAUDE.md "Yayın gizlilik kuralı").

Metadata `approved` olmadan önce EP şunları yapar:
- `cs keywords <id>` çalıştırır ([docs/publishing.md § Arama sinyali](../../../docs/publishing.md)). Uç nokta resmi değildir; bir prodüksiyonda ilk canlı çalıştırmadan önce kullanıcıya sorulur.
- `keywords/report.md`'deki başlık × terim tablosunu "Arama uyumu" puanına kanıt olarak kullanır.
- Önerilen etiketlerden seçtiklerini `tags` alanına kendisi taşır. Komut `tags` alanını değiştirmez.

## Durum ve kayıt
- `state.json`'a yalnız `cs` yazar; EP elle düzenlemez.
- Her anlamlı adımdan sonra vault Daily satırı ve proje notu (global CLAUDE.md).
