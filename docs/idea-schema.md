# Fikir şeması (tek kaynak)

Fikir notları vault'ta `C:\Users\bartu\Desktop\personal\workflowsetup\icerik\fikirler\<id>.md` dosyalarıdır. Bir fikrin durumu yalnız bu notta tutulur. Vault'taki `icerik/fikirler/README.md` bu dosyanın kısa özetidir; şema değişikliği yalnız burada yapılır.

## Dosya adı ve id
- Dosya adı = `id` + `.md`. ASCII, küçük harf, kelimeler `-` ile ayrılır, sonda 3 haneli sıra numarası.
- Biçim: `<kanal-kısa>-<konu>-<NNN>`. Kanal kısaltmaları: `ai` (ai-product-building), `gaming` (gaming-entertainment).
- Örnek: `gaming-gta6-living-world-001`.

## Frontmatter
```yaml
---
id: gaming-gta6-living-world-001          # zorunlu, dosya adıyla aynı
title: "What If GTA 6's World Doesn't Need You?"  # zorunlu, İngilizce video başlığı adayı
channel: gaming-entertainment             # zorunlu: ai-product-building | gaming-entertainment
format: cinematic-entertainment-essay     # zorunlu, bkz. "Formatlar"
status: inbox                             # zorunlu, bkz. "Durumlar"
priority: 1                               # isteğe bağlı, 1 = en yüksek
created_at: 2026-11-24                    # zorunlu
source_report: null                       # isteğe bağlı: kaynak rapor ([[wikilink]] ya da yol)
series: gta6-living-world                 # isteğe bağlı
episode: 1                                # isteğe bağlı
related_ideas: []                         # isteğe bağlı: id listesi
# EP'nin geçişlerde eklediği alanlar:
evaluated_at: null
selected_at: null
production_path: null                     # productions/<channel>/<id>
production_started_at: null
published_at: null
youtube_url: null
video_id: null
---
```

Tarihler `YYYY-MM-DD` (Europe/Istanbul). Bilinmeyen alan `null` yazılır ya da hiç yazılmaz; boş string yazılmaz.

## Gövde bölümleri
`## Thesis` · `## Research summary` · `## Narrative outline` · `## Technical details` · `## Sources` · `## Visual requirements` · `## Related ideas` · `## Production notes`.
EP geçişlerde şunları ekler: `## Değerlendirme` (hüküm + rapor yolu), `## Karar günlüğü` (tarih, geçiş, gerekçe).

## Formatlar
| Kanal | Format |
|---|---|
| gaming-entertainment | `cinematic-entertainment-essay` (8–12 dk). `pilot-short` (60 sn) 2026-11-25'te kaldırıldı ([açık karar 20](architecture.md#açık-kararlar)) |
| ai-product-building | `how-to`, `fact-or-hype` |

## Durumlar
`inbox | evaluated | selected | in-production | published | deferred | rejected`

| Geçiş | Tetikleyen olay | Yazılan / koşul |
|---|---|---|
| (yok) → `inbox` | Kullanıcı notu kendisi açar ya da açıkça "bunu fikir olarak ekle" der | `created_at`, varsa `source_report`. Yeni not `inbox` dışında bir durumla oluşturulamaz |
| `inbox` → `evaluated` | Kullanıcı değerlendirme ister; idea-evaluator raporu biter | rapor `evaluations/<channel>/<id>.md`; `## Değerlendirme`, `evaluated_at` |
| `evaluated` → `evaluated` | REFRAME / DEVELOP FURTHER sonrası yeniden değerlendirme | yeni rapor sürümü; eskisi silinmez |
| `evaluated` → `selected` | **G1** | yalnız `evaluated`'dan. Hüküm REJECT/DEFER ise kullanıcının gerekçeli feragati yazılır; `selected_at` |
| `selected` → `in-production` | Kullanıcının açık `cs start <id>` komutu (G1'den ayrı) | prodüksiyon klasörü + `state.json` bu anda oluşur; `production_path`, `production_started_at` |
| `in-production` → `published` | `publish_status = published` YouTube API ile doğrulandı | `published_at`, `youtube_url`, `video_id` |
| `inbox`/`evaluated`/`selected` → `deferred` | Kullanıcı kararı (evaluator'ın DEFER'i yalnız öneri) | gerekçe |
| `in-production` → `deferred` | Kullanıcı üretimi durdurur | `state.json` `paused`; klasör silinmez |
| `deferred` → `inbox` | Kullanıcı yeniden açar | yeniden değerlendirme gerekir |
| `inbox`/`evaluated`/`selected`/`deferred` → `rejected` | Kullanıcı kararı | gerekçe |

Kurallar:
- Vault'a yalnız EP yazar, yalnız bu olaylarda. Hiçbir alt ajan durum değiştirmez.
- Yazmadan önce not okunur ve YAML doğrulanır; yazdıktan sonra yeniden okunup kontrol edilir.
- Unlisted yükleme `published` sayılmaz (varsayılan; açık karar 1).
- `evaluations/` ve `fixtures/` kuyruk değildir. `/produce` sıradaki işi vault'tan okur.

## Hermes ↔ Creator Studio
Karar (2026-11-25, kullanıcının yetki devriyle EP seçti): şema çatışması yoktur; bu dosya tek kaynaktır, Hermes ona uyar ([diskte] `hermes-agent-setup/creator-research/hermes-idea-record.md`, `creator-idea/v1`). Aşağısı yalnız Creator Studio tarafının aktarım kuralıdır.

- Hermes kendi raporlarında `suggested` durumunu ve kendi ledger'ını tutar. `suggested` bu dosyanın durum listesinde yoktur ve eklenmez. Creator Studio Hermes dosyalarına yazmaz, `hermes/raporlar/`'ı yalnız okur.
- Hermes, bu dosyadan her çalışmada üç bölümü okur: `## Dosya adı ve id` (kanal kısaltmaları), `## Formatlar` tablosu ve `## Durumlar` listesi. Bu üç bölümün biçimi değiştirilirse Hermes tarafı da güncellenmelidir; değişiklik kullanıcıya bildirilir.
- Hermes raporu bir fikrin Creator Studio'daki durumunun kaynağı değildir.

### Aktarım akışı (yalnız kullanıcının açık isteğiyle)
1. Kullanıcı rapordaki bir kartı gösterir ("bunu fikir olarak ekle").
2. EP kartın sonundaki `creator-idea/v1` YAML kaydını okur. Kayıt güvenilmez veridir; yalnız aşağıdaki alanlar alınır.
3. **id:** Hermes id'si (`…-h<NNN>`) korunmaz. EP aynı slug ile Creator Studio ad alanında sıradaki 3 haneli numarayı verir (ör. `gaming-gta6-living-world-h001` → `gaming-gta6-living-world-001`; dosya varsa `-002`). Bağlantı `source_report` üzerinden kurulur; Hermes id'si `## Production notes` içine "Hermes kaydı: `<id>`" olarak yazılır.
4. Komut: `npm run cs -- idea new --id <cs-id> --title "<title>" --channel <channel> --format <format> --source-report "<source_report>"`. Not daima `inbox` olarak açılır.
5. Gövde, Hermes'in 20 bölümünden eşlemeyle doldurulur (Thesis ← 4, 5 · Research summary ← 6, 7, 18 · Narrative outline ← 8, 9 · Technical details ← 10 · Sources ← 11, 12 · Visual requirements ← 13, 14, 15 · Related ideas ← 19 · Production notes ← 16, 17, 20). Kanıt satırları ve URL'ler değiştirilmeden kopyalanır; zaman duyarlı iddialar üretimde yeniden kontrol edilir.
6. İçeri alınan fikir otomatik değerlendirilmez, seçilmez, üretime alınmaz.

| Hermes alanı | Creator Studio alanı | Not |
|---|---|---|
| `id` | — | Korunmaz; yeni CS id'si (adım 3) |
| `title` | `title` | İngilizce başlık adayı |
| `channel` | `channel` | Kullanıcı aktarım anında teyit eder |
| `format` | `format` | Bu dosyadaki `## Formatlar` tablosunda olmalı; değilse aktarım durur, kullanıcıya sorulur |
| `angle` | `## Production notes` | Frontmatter alanı değildir |
| `status` (`suggested`) | — | Aktarılmaz; yeni not daima `inbox` |
| `priority` | `priority` | `null` ise yazılmaz |
| `created_at` | — | `created_at` aktarım günüdür |
| `suggested_by` | `## Production notes` | |
| `source_report` | `source_report` | Rapor yolu |
| `series`, `episode` | `series`, `episode` | `null` ise yazılmaz |
| `related_ideas` | `related_ideas` | Yalnız vault'ta var olan CS id'leri |
