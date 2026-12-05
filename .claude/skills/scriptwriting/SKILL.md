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
- **story-analysis.md (≤10 satır):** tez (tek cümle) · izleyicinin varsayımı → yeni bakış · kullanılan iddia kimlikleri · en zayıf nokta ve dili. Alternatif açılar yazılmaz. **Tek kalıcı istisna:** 3 tek satırlık hook adayı (§ Hook adayları; açık karar 31).
  Tezin altına iki satır daha (10 satıra dahil): `Zincir: A, ama B; bu yüzden C …` (§ Hikâye kontrolü) · `Retell: "<izleyicinin arkadaşına yazacağı tek İngilizce cümle>"`.
- **outline.md (≤10 satır):** bölüm başına tek satır — `§n · amaç · iddialar · ~sn`.
- **script.vN.md:** tek geçişte yazılır; her bölüm sonunda `<!-- claims: … -->`. Frontmatter aynı.
- Revizyon: yalnız istemdeki bulgular, yalnız ilgili bölümler; değişmeyen bölümler aynen kalır.

## Hook adayları ve vaat
- `story-analysis.md` sonuna `## Hook adayları` bloğu: uzun videoda 5, Short'ta 3 **tek satırlık** aday, en az 3 farklı mekanikten; son satır seçim, gerekçe ve `karar: scriptwriter`. Short'ta bu blok 10 satır sınırına ek ve tam alternatif taslak sayılmaz.
- Seçim ölçütü: marka uyumu, doğruluk (claim-ledger) ve anlatı; araç puanı değil. Uzun hook analizi ya da ayrı rapor yazılmaz.
- Biçim: `- H1 · <kalıp-id> · "<İngilizce cümle>"` · `- Seçim: H1 · <neden; hangi payoff> · karar: scriptwriter`
- Seçimi kendin yap; kullanıcıya alternatif sunup bekleme. Bu seçim kullanıcı onayı değildir.
- Pencere formata göre: uzun videoda ilk 15–30 sn (başlık vaadini doğrula · soruyu aç · payoff'un varlığını göster); Short'ta ilk cümle ≤ ~14 kelime + ilk kare.
- Marka: **Cost & Culture** çelişki, beklenmedik olgu, gizli mekanizma; sakin ve kanıtlı; "you/kayıp" baskısı ve süperlatif yok. **AI & Product Building** gerçek teknik problem, ölçülen sonuç, öğrenilecek çıkarım.
- Son bölüm açılışta açılan soruyu açıkça kapatır; `outline.md`'de payoff satırı bunu adlandırır.
- Kalıp listesi ve ayrıntı: [docs/editorial-signals.md](../../../docs/editorial-signals.md) § 1 (Short'ta okunmaz; bu bölüm yeter). `cs hooks` sinyalini EP çalıştırır; hedef puan yoktur.

## Konuşma İngilizcesi
- Sesli okunmak için yazılır: kısa cümleler, aktif fiil, kısaltmalar doğal (it's, doesn't). **Hitap (açık karar 31):** Cost & Culture'da "you" zorunlu değildir, premium editoryal ve belgesel anlatım önceliklidir; AI & Product Building'de doğrudan hitap bağlama göre kullanılabilir.
- Bir cümlede tek fikir. Parantez, dipnot, iç içe yan cümle yok.
- Rakamlar okunduğu gibi düşünülür; zor okunan isimlerin telaffuzu `<!-- say: … -->` notuyla verilir.
- Jargon ilk geçtiğinde tek cümleyle açıklanır; açıklama hikâyeyi ilerletmiyorsa çıkarılır.

## Merak döngüleri
- Açılış ilk cümlede bir soru ya da çelişki kurar; cevabı hemen vermez.
- Her bölüm bir soruyu kapatırken bir sonrakini açar. Kapanmayan döngü bırakılmaz.
- "Ama asıl ilginç olan…" gibi boş geçişler yerine somut yeni bilgiyle geçiş yapılır.
- Sonuç tezi geri çağırır ve izleyiciye yeni bir bakış bırakır; özet tekrarı değildir.

## Hikâye kontrolü (Stop · Stay · Feel · Finish · Send)
Ortak kaynak: [docs/story-method.md](../../../docs/story-method.md) (uzun videoda §1–§5 okunur; Short'ta bu özet yeter). Şablon değil; hikâyenin ihtiyacına göre uygulanır. Kanalın merceği `CHANNEL.md`'dedir (C&C: § Editoryal mercek).
- **Stop:** tanıdık bir kurulum + kırılan bir beklenti; açılış kavramın/ürünün adıyla değil, çelişki ya da gündelik bir sahneyle başlar.
- **Stay:** ilk cümle soruyu açar ama **cevabını vermez**; ana payoff son bölüme kadar tutulur. İlk cümle + ilk kare "neredeyiz, neden güvenelim" sorusunu cevaplar; otorite sinyali yalnız gerçek ve kaynaklıdır.
- **Feel:** dinleyicinin zihninde görebileceği sözcükler (nesne, yer, eylem); soyut terim somut karşılığına çevrilir. Hikâye kavram hakkında değil, onun insanın gündelik hayatındaki karşılığı hakkındadır.
- **Finish:** vuruşlar "ama / bu yüzden" ile bağlanır, "ve sonra" ile değil; açılışta kurulan her ayrıntı karşılık bulur; yeni bilgi taşımayan cümle çıkar.
- **Send:** video tek cümlede yeniden anlatılabilir ve paylaşan kişiye söyleyecek bir şey verir (şaşkınlık, içgörü, mizah). Doğruluk her zaman önce gelir: merak için kanıtsız nedensellik kurulmaz.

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
