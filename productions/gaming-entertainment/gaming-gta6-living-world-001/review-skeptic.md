---
reviewer: skeptic
role: Skeptic
script: script.v3.md
script_sha256: 85565ffc1af244829463495cd0edfcdd89e25c36ed5afdf2ec346d96fec60cf1
reviewed_at: 2026-11-25
verdict: REVISE
counts: { critical: 0, high: 1, medium: 3, low: 3 }
---

# Skeptic incelemesi

## Genel hüküm
v3 kanıt dilinde büyük ölçüde temiz: tek kopyalı söyleşi iddiaları §2–§6'da kaynak adıyla ve dolaylı anlatımla veriliyor, patent, "AI" ya da hafıza iddiası yok, oyuncu anları INTERPRETATION tavanını aşmıyor (C70, C75, C84). CRITICAL yok. Tek HIGH §8'de: zanaat hükmüne giden özet, tek kopyalı geliştirici iddialarını (C27, C12) kaynak etiketi olmadan söylüyor ve videonun kendi "üç yığın" sözleşmesini tam sonuç anında bozuyor. Küçük bir atıf düzeltmesiyle READY olur; kapanış cümlesine dokunmak gerekmiyor.

## En güçlü unsurlar
- §4'te kahraman rutini doğru katmanlanıyor: Nelson'ın sözü (C10, C11) atıflı, destekleyen iki inceleme (C21, C65), adıyla verilen karşı ses (C66) ve "review copies, before release" (C68) aynı bölümde. "Whether that day is really running in the background, or set up the moment you switch, nobody outside Rockstar can tell." cümlesi C10/C21'in sınırını tam karşılıyor.
- §5'te "That's how they look, not how they behave." ve "That's across the whole game, not just the people." cümleleri, C27 ve C28'in en kolay yanlış okunacak yerlerini (görünüm ≠ davranış; tüm oyun ≠ NPC animasyonu) önceden kapatıyor.
- §6'daki "A clip is what the world looks like when someone's there to film it." cümlesi C84'ün seçim etkisi sınırını izleyiciye açıkça veriyor. Örüntü "Here's the pattern I see" ile anlatıcıya bağlanıyor ve "players keep finding" türü bir genellemeye kaymıyor.
- §7'de bar anı koşullu kuruluyor ("If that's what it looks like…") ve C75'in kendi sınırıyla ("The NPC still turned up right where the player was.") dengeleniyor. Hafıza ya da sistem iddiası yok.
- C18 kapsamı doğru tutulmuş: "He just doesn't say what."

## En zayıf unsurlar
- §8'deki zanaat hükmünün bütün girdileri "said" yığınından geliyor ve özetin iki satırı atıfsız (F1).
- Olumsuz bulgular ("we found no…", C15/C25/C38) §8'de evrensel bir imkânsızlığa dönüşüyor (F2).
- Bir evrensel zaman iddiası ledger'da karşılıksız; ledger aynı konuda "çoğu" diyor (F3).

## Bulgular

### F1 · HIGH · §8 özeti tek kopyalı geliştirici iddialarını kaynak etiketi olmadan söylüyor
- ref: §8 — "NPCs art-directed one by one." ve "A world built to act on you." (C27, C12)
- problem: İki iddia da ledger'da STRONGLY SUPPORTED ve "tek kopya" notlu. Limitations alanları açık: "Senaryoda kaynak adıyla söylenir ('…told IGN', '…told the New York Times'), olgu gibi değil." §5 ve §6'da bu kurala uyuluyor ("Rockstar North's Aaron Garbut told the Times…", "And Nelson's pitch for the result…"). §8'de bu satırlardan hemen önce "Maybe it's a craft goal." geliyor; "built to" da bir amaç ifadesi. Yani ikinci satır bir hedef olarak okunabilir. Asıl eksik, iki satırda da sözün kime ait olduğunun söylenmemesi. En açık örnek "NPCs art-directed one by one.": bu, Garbut'un çıkış öncesi, tek kopyadan okunan sözünün tamamlanmış bir olgu olarak tekrarı. §8 görsel notunda bu satırlar için kaynak kartı da yok; kart yalnız sonraki köprü rakamları için var. Ortadaki parça ("A team writing lines for people you'll walk straight past.", C17) CONFIRMED olduğu için bu bulgunun kapsamı dışında.
- why it matters: İzleyici Garbut'un (ve Nelson'ın) çıkış öncesi sözlerini videonun son dakikasında doğrulanmış olgu olarak duyar. Oysa video §6'nın sonunda bu sözlerin hepsini "But there's a catch." ile işaretlemişti. Hemen arkadan gelen "So here's my verdict on the craft." hükmünün girdileri tümüyle "said" yığınından geliyor. Bu girdilerin atıfsız sunulması, videonun "I'll keep three piles apart the whole way" sözünü tam sonuçta bozuyor. Kapanış cümlesi (kapalı karar) bu bulgunun konusu değil ve değişmeden kalır.
- suggestion: Bu iki satıra bir kaynak etiketi ekleyin. Etiket ya konuşulur (ör. "Rockstar says: NPCs art-directed one by one…") ya da §8'deki köprü kartına benzer bir kartla ekranda verilir ("Aaron Garbut via The New York Times · Rob Nelson via IGN · before launch"). Tek bir yol yeterli.
- expected benefit: Sonuç aynı ritimle akar ve videonun kanıt dilini bozmaz. Ledger kuralı karşılanır, izleyici zanaat hükmünü Rockstar'ın sözlerine dayanan bir görüş olarak duyar. Kapanış cümlesi olduğu gibi kalır.

### F2 · MEDIUM · "nobody can prove" olumsuz bulguyu imkânsızlığa çeviriyor
- ref: §8 — "And what nobody can prove: whether anyone else keeps living once you're gone." (C15, C25, C38)
- problem: Ledger bu bulguyu kapsamı sınırlı bir olumsuz bulgu olarak kaydediyor. C38: "what we cannot prove from public sources"; C15: "'Rockstar bunu hiç söylemedi' anlamında kullanılmaz"; C25: "IGN ve NYT asılları, Edge, Bloomberg, Digital Foundry, GDC ya da teknik sunumlar okunmadı… Yeni bir geliştirici kaynağı bu yorumu değiştirebilir." Senaryodaki cümle ise bunu "hiç kimse kanıtlayamaz" düzeyine taşıyor. Frontmatter'daki tez daha doğru: "nothing on the record says whether…".
- why it matters: Videonun son hükmü, okunmamış kaynakların ve ileride yapılabilecek teknik analizin ihtimalini kapatan bir kesinlikle duyuluyor. Bu, INTERPRETATION etiketli ve "medium" güvenli bir bulgu için fazla güçlü.
- suggestion: Yığın adını (§3 ve kartla paralel olduğu için) koruyun; iki noktadan sonraki kısma kapsam ekleyin, ör. "…whether anyone else keeps living once you're gone, at least from anything public so far."
- expected benefit: Hüküm ledger'daki güvenle örtüşür. Sonraki bir geliştirici açıklaması ya da teknik analiz videoyu yalanlamaz, yalnız günceller.

### F3 · MEDIUM · "Everything… before the game came out" ledger'dan denetlenemiyor
- ref: §6 — "Everything Rockstar's developers say in this video was published before the game came out." (ledger kimliği yok)
- problem: Bu evrensel cümlenin claim ledger'da bir karşılığı yok. Ledger aynı konuda daha temkinli: başlık notu "Geliştirici sözlerinin çoğu çıkıştan önceki röportajlardan geliyor", C38 limitations "Geliştirici ifadelerinin çoğu çıkış öncesi (M4)". Senaryo yorumu dayanağı sources.csv tarihleri olarak gösteriyor. sources.csv bu incelemenin girdileri arasında değil. Ledger'da IGN (S7, söyleşi Temmuz 2026) ve NYT (S24, 2026-08-27 URL) için tarih izi var. LOVE (S25) ve Kotaku'daki Chambers açıklaması (S10) için yok. Cümlenin yanlış olduğunu söylemiyorum; ledger'dan doğrulanamıyor.
- why it matters: Bu cümle §6'nın "catch"ini ve §7'deki zaman çizelgesi kartını taşıyor. Kaynaklardan biri çıkış sonrası çıkarsa, video kendi metodolojisi hakkında yanlış bir olgu söylemiş olur.
- suggestion: EP, S3, S7, S10, S24 ve S25'in yayın tarihlerini tek bir ledger satırına bağlasın (yeni bir C kimliği ya da C38'e not). Biri denetlenemezse cümle o kaynağı dışarıda bırakacak biçimde daraltılsın; örnek olarak, yalnız tarihi kayıtlı söyleşilere işaret eden bir kalıp.
- expected benefit: G2'de cümle izlenebilir olur ve videonun en metodolojik cümlesi denetlenmiş bir olguya dayanır.

### F4 · MEDIUM · C29 sesli alıntı olarak okunuyor; kayıt öncesi sayfa kontrolü yalnız ekran için koşullanmış
- ref: §5 — "About all that street chatter, he said, "none of us see it as background."" (C29)
- problem: Ledger başlığındaki alıntı yöntemi notu her tırnaklı kullanım için kayıttan önce insan kontrolü istiyor: "Senaryoda tırnakla kullanılacak her ifade, kayıttan önce bir insan tarafından sayfada açılıp kontrol edilmeli (bkz. research.md, boşluk H1)." C29 iki tutarlı WebFetch çıkarımına dayanıyor ve ham sayfa görülmedi. Senaryo bu alıntıyı birebir sesli okutuyor. Görsel notu ise kontrolü yalnız ekrandaki tırnak için şart koşuyor ("C29 line may appear in quote marks after a human checks the LOVE page").
- why it matters: Sesli birebir alıntı da bir alıntıdır. Kayıttan sonra ifade sayfada farklı çıkarsa düzeltme yeniden kayıt gerektirir.
- suggestion: LOVE sayfası G3 kaydından önce bir insanca açılıp ifade kontrol edilsin. Kontrol yapılamazsa satır dolaylı anlatıma çevrilsin (ör. "he said none of them see it as background").
- expected benefit: Videodaki tek sesli alıntı kayıttan önce doğrulanmış olur ve yeniden kayıt riski kalkar.

### F5 · LOW · "as much as" Nelson'ın sözüne bir eşitlik derecesi ekliyor
- ref: §6 — "And Nelson's pitch for the result: the world will act on you, as much as you act on it." (C12)
- problem: C12'deki ifade "The world will act upon you as well as you acting upon the world." "As well as" bir ekleme bildiriyor. Senaryodaki "as much as" ise iki yönün eşit olduğunu söylüyor. Bu, dolaylı anlatımda Nelson'ın söylemediği bir derece.
- why it matters: Küçük bir kayma, ama tez tam bu cümlenin üzerine kuruluyor.
- suggestion: "as well as" kullanılsın (ör. "the world will act on you, as well as you acting on it").
- expected benefit: Dolaylı anlatım kaynağa sadık kalır.

### F6 · LOW · §3'teki tanıtım, bar klibine taşıyabileceğinden fazla yük yüklüyor
- ref: §3 — "and the one clip that pushes back on everything I just said." (C75)
- problem: C75'e göre an yine oyuncunun bulunduğu yerde oluyor. Bu yüzden tezin "sen oradayken sana göre oynuyorlar" kısmıyla çelişmiyor; yalnız "sen yokken yaşadıklarına dair kayıtta bir şey yok" kısmını zorluyor (bu cümle C75 limitations'ın özetidir). §7 bunu doğru veriyor ("But look where it happened."). §3 ise "everything I just said" diyor.
- why it matters: Tanıtım, kanıtın sonradan karşılayamayacağı bir beklenti kuruyor. Dikkatli bir izleyici §7'de bu farkı fark eder.
- suggestion: Kapsamı daraltın, ör. "the one clip that pushes back on me".
- expected benefit: Tanıtım ile §7'deki karşılığı aynı ağırlıkta olur.

### F7 · LOW · "'doesn't need you' was never a simulation claim" kimsenin yapmadığı bir iddiayı varsayıyor
- ref: §8 — "Maybe "doesn't need you" was never a simulation claim. Maybe it's a craft goal." (ledger kimliği yok; ilgili: C5b, C36)
- problem: "Doesn't need you" videonun kendi başlık sorusu. Ledger'da bunu ya da benzerini öne süren bir Rockstar veya pazarlama ifadesi yok. C5b ve C36'ya göre okunan resmi metinlerde "living / simulated" dili bile bulunamadı. Cümle, izleyiciye birinin (Rockstar'ın) bunu bir simülasyon iddiası olarak ortaya attığı izlenimini verebilir.
- why it matters: Küçük bir sahiplik belirsizliği, ama "what Rockstar said" yığınına yanlış bir öğe ekleme riski taşıyor.
- suggestion: İfadenin sahibini belli edin, ör. "Maybe my title question was never a simulation question."
- expected benefit: "Said" yığını yalnız gerçekten söylenenlerden oluşur.

## Önerilen kesintiler / eklemeler
- **Ledger'da karşılığı olmayan olgusal cümleler** (anlatım satırları tek tek tarandı):
  - §6 "Everything Rockstar's developers say in this video was published before the game came out.": kimlik yok, ledger "çoğu" diyor (F3).
  - §4 "GTA 6 has two leads, Jason and Lucia, and you can switch between them.": claim kimliği yok, ama C65 ve C66'nın supports alanlarındaki inceleme metinleri karşılıyor. Sorun değil; isteğe bağlı olarak C68'e bağlanabilir.
  - §2 "NPCs are the non-player characters: everyone in the world you don't control.": tanım, ledger gerekmez.
  - §6 "And it makes Red Dead 2 the bar Rockstar set for itself." ve §8 "And Rockstar picked the yardstick itself: Red Dead 2.": kendi kimlikleri yok; C28 ve C31'den çıkan anlatıcı okumaları. "And it makes…" ile bir çıkarım olarak kuruluyorlar; bulgu yapmadım.
  - Bunların dışında ledger'a bağlanmamış başka bir olgusal cümle bulmadım.
- **Etiket–ifade uyumu, kontrol edilen ve sorun bulunmayanlar:** C1, C5a (CONFIRMED, düz olgu); C10, C11, C13, C14, C31, C27 (§5), C28 (STRONGLY SUPPORTED, kaynak adıyla ve dolaylı); C63 (STRONGLY SUPPORTED, "reviewers wrote" ile, yayın adı kartta); C19, C20, C22, C66 (OBSERVED, yayın adı sesli); C21, C65 (OBSERVED, sesli "One reviewer" / "Another", yayın adı kartta); C7, C8, C17, C18 (CONFIRMED, kişi ve yayın adıyla); C64, C68, C70, C75, C84 (INTERPRETATION, anlatıcıya ya da koşula bağlı). SPECULATION etiketli blokların hiçbiri (C24, C37, C76–C82) anlatımda kullanılmamış.

## Alternatif anlatı açıları
- Bu açıdan sorun yok; ayrı bir açı önermiyorum.
