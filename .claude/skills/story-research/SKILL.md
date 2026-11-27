---
name: story-research
description: Creator Studio araştırma standardı — kanıt hiyerarşisi, 5 kanıt etiketi, sources.csv ve claim-ledger.md biçimi, research.md'deki open_critical_gaps sayacı. research-agent kullanır; EP araştırma teslimini bu standarda göre kabul/ret eder.
---

# story-research

Sahibi: **research-agent**. Bir videonun her olgusal cümlesi bu standarda göre toplanmış bir iddiaya dayanır.

## Kanıt hiyerarşisi (güçlüden zayıfa)
1. Birincil geliştirici kaynakları (resmi blog, patch notları, geliştirici hesabı)
2. Resmi dokümantasyon (yayıncı/platform sayfaları, basın kitleri)
3. Geliştirici röportajları
4. Konferans konuşmaları (GDC vb.)
5. Teknik sunumlar ve makaleler
6. Güvenilir ikincil haberler (isimli editoryal kurumlar)
7. Topluluk tartışmaları (Reddit, forum, YouTube yorumu) — **yalnız keşif ipucu**, tek başına kanıt değildir

Daha yüksek bir kaynak bulunabiliyorsa düşük kaynakla yetinilmez. İkincil haber birincil kaynağı alıntılıyorsa birincil kaynak bulunup okunur.

## 5 kanıt etiketi
| Etiket | Ne zaman |
|---|---|
| CONFIRMED | Birincil/resmi kaynak doğrudan söylüyor |
| STRONGLY SUPPORTED | Birden çok bağımsız güvenilir kaynak tutarlı; birincil teyit yok |
| OBSERVED | Görüntüde/oynanışta görülen davranış; altındaki uygulama bilinmiyor |
| INTERPRETATION | Kanıta dayalı editoryal yorum |
| SPECULATION | Kanıtı olmayan ya da geleceğe dair tahmin |

Kurallar: patent kullanım kanıtı değildir · görünen davranış ≠ doğrulanmış teknoloji · geliştirici ifadesi ≠ editoryal yorum · geleneksel NPC davranışı kanıtsız "üretken AI" diye etiketlenmez · uydurma istatistik, alıntı, uygulama ayrıntısı yok.

## sources.csv
Başlık satırı (şablon: `templates/sources.csv`):
`source_id,title,url,publisher,author,published_at,accessed_at,source_type,tier,notes`
- `source_type`: developer | official_docs | interview | talk | technical | press | community
- `tier`: yukarıdaki hiyerarşideki numara (1–7)
- `published_at` bilinmiyorsa boş bırakılır; tahmin edilmez. `accessed_at` her zaman doldurulur (YYYY-MM-DD).
- Açılamayan sayfa kaynak olarak eklenmez.

## claim-ledger.md
Her iddia için bir blok (şablon: `templates/claim-ledger.md`):
```
### C<n> — <iddianın kısa adı>
- claim: <tek cümle, senaryoda kullanılacak hâliyle>
- label: CONFIRMED | STRONGLY SUPPORTED | OBSERVED | INTERPRETATION | SPECULATION
- sources: S1, S4
- supports: <kaynağın gerçekte desteklediği şey — iddiadan dar olabilir>
- confidence: high | medium | low
- limitations: <neyi kanıtlamaz, ne zaman eskir>
- checked_at: YYYY-MM-DD
```
`supports` alanı iddiadan dar ise iddia daraltılır ya da etiket düşürülür.

## research.md
Frontmatter zorunlu:
```yaml
---
production: <id>
channel: <channel>
researched_at: YYYY-MM-DD
open_critical_gaps: 0   # tam sayı; 0 değilse STORY DEVELOPMENT başlamaz (cs advance reddeder)
---
```
Bölümler: Özet (5 madde) · Merkez soru · Bilinenler (iddia kimlikleriyle) · Tartışmalı/bilinmeyenler · **Kanıt boşlukları** (her biri CRITICAL/HIGH/MEDIUM/LOW; CRITICAL = tez onsuz savunulamaz) · Zamana duyarlı bilgiler (kontrol tarihiyle) · Görsel kanıt notları (hak durumu atanmaz).

`open_critical_gaps` = "Kanıt boşlukları" altındaki CRITICAL sayısı. EP teslimde ikisini karşılaştırır; uyuşmazlık = ret.

## Senaryoya bağlı araştırma (iyileştirme turu madde 13)
- Bitiş ölçütü, senaryonun `<!-- claims: … -->` satırlarında kullandığı iddiaların **hepsinin** destekli olmasıdır; ledger'daki kullanılmayan iddialar için ek tur açılmaz.
- Destekli: CONFIRMED / STRONGLY SUPPORTED / OBSERVED / INTERPRETATION, `sources:` dolu ve her kaynak `sources.csv`'de. SPECULATION senaryoda olgu olarak kullanılamaz.
- EP taslaktan sonra `npm run cs -- claims <id>` çalıştırır. Hedefli turda istem yalnız boşluktaki iddiaları verir; ajan yalnız onları araştırır, diğer blokları değiştirmez (yeni kaynak eklenebilir).
- Tur sınırı 3 research-agent çalıştırması; sınırda boşluk sürerse EP kullanıcıya sorar.

## EP kabul listesi
- [ ] Üç dosya var; `open_critical_gaps` tam sayı ve boşluk listesiyle tutarlı
- [ ] Her iddianın en az bir `sources` girdisi var ve kaynak `sources.csv`'de
- [ ] Topluluk kaynağı (tier 7) tek başına CONFIRMED/STRONGLY SUPPORTED dayanağı değil
- [ ] Rastgele 3 URL kontrol edildi (EP açar; açılmayan kaynak = ret)
- [ ] `cs audit` temiz
