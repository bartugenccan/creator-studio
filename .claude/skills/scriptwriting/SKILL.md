---
name: scriptwriting
description: Creator Studio anlatım senaryosu yazımı — konuşma İngilizcesi, merkez tez, merak döngüleri, ~150 kelime/dakika süre hesabı, sürümleme (script.vN.md + CHANGELOG) ve iddia bağlama. scriptwriter kullanır.
---

# scriptwriting

Sahibi: **scriptwriter**. Kanala özgü format kuralları kanal belgelerindedir (`channels/<channel>/CHANNEL.md`; C&C ayrıca `FORMAT_KIT.md`).

## Sıra
1. **story-analysis.md** — merkez tez (tek cümle, savunulabilir, `claim-ledger`'a dayanır) · izleyicinin başlangıçtaki varsayımı · videonun onu nasıl değiştireceği · en güçlü 3 kanıt · en zayıf nokta ve nasıl dürüstçe ele alınacağı · 2 alternatif açı (neden seçilmedi).
2. **outline.md** — bölümler; her bölüm için: amaç, açılan/kapanan merak döngüsü, kullanılan iddia kimlikleri, tahmini saniye.
3. **script.vN.md** — anlatım metni.

## Short (≤60 sn; narrated-short)
Aynı kurallar, daha küçük ölçek. Kelime çerçevesi kanal belgesinden (`CHANNEL.md`) gelir.
- **story-analysis.md (≤10 satır):** tez (tek cümle) · izleyicinin varsayımı → yeni bakış · kullanılan iddia kimlikleri · en zayıf nokta ve dili. Alternatif açılar yazılmaz.
- **outline.md (≤10 satır):** bölüm başına tek satır — `§n · amaç · iddialar · ~sn`.
- **script.vN.md:** tek geçişte yazılır; her bölüm sonunda `<!-- claims: … -->`. Frontmatter aynı.
- Revizyon: yalnız istemdeki bulgular, yalnız ilgili bölümler; değişmeyen bölümler aynen kalır.

## Konuşma İngilizcesi
- Sesli okunmak için yazılır: kısa cümleler, aktif fiil, "you" ile doğrudan hitap, kısaltmalar doğal (it's, doesn't).
- Bir cümlede tek fikir. Parantez, dipnot, iç içe yan cümle yok.
- Rakamlar okunduğu gibi düşünülür; zor okunan isimlerin telaffuzu `<!-- say: … -->` notuyla verilir.
- Jargon ilk geçtiğinde tek cümleyle açıklanır; açıklama hikâyeyi ilerletmiyorsa çıkarılır.

## Merak döngüleri
- Açılış ilk cümlede bir soru ya da çelişki kurar; cevabı hemen vermez.
- Her bölüm bir soruyu kapatırken bir sonrakini açar. Kapanmayan döngü bırakılmaz.
- "Ama asıl ilginç olan…" gibi boş geçişler yerine somut yeni bilgiyle geçiş yapılır.
- Sonuç tezi geri çağırır ve izleyiciye yeni bir bakış bırakır; özet tekrarı değildir.

## Süre
- ~150 kelime/dakika. `estimated_seconds = word_count / 150 × 60` (yuvarla).
- Hedeften ±%10 sapma teslim notunda gerekçelendirilir.

## Biçim
```markdown
---
version: 1
target_seconds: 600
word_count: 1500
estimated_seconds: 600
thesis: "<tek cümle>"
---

## 1. Hook
<anlatım metni>
<!-- claims: C1 -->
[VISUAL: kısa not]

## 2. …
```
- Bölüm başlıkları numaralıdır; incelemeler bu numaralara referans verir. Başlık kısa bir çalışma adıdır; son bölüm kartı / YouTube bölüm adları senaryoda yazılmaz, yönetmenlikte (`director-notes.md`) yazılır.
- `<!-- claims: … -->` her olgusal bölümde zorunlu. Ledger'da olmayan olgu yazılmaz.
- INTERPRETATION/SPECULATION iddiaları anlatımda da öyle sunulur.

## Sürümleme
- Var olan `script.vN.md` asla düzenlenmez. Revizyon = `script.v(N+1).md` + `CHANGELOG.md` satırı: `- v2 · 2026-11-25 · <değişiklik ve neden; hangi inceleme maddesi>`.
- G2 sonrası değişiklik yeni G2 ister; incelemeler yeni hash için yeniden yapılır ya da kullanıcı feragati kaydedilir (`cs gate waive G2`).
- Revizyonda yalnız EP'nin istemde verdiği bulgular uygulanır; istemdeki kapalı kararlara dokunulmaz.
- Revizyonda her CRITICAL/HIGH inceleme maddesi için "uygulandı / uygulanmadı + neden" teslim notunda yazılır. Karar kullanıcınındır; anlaşmazlık silinmez.
