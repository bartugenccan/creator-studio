---
name: script-review
description: Creator Studio senaryo incelemesi ortak biçimi — frontmatter (reviewer, script, script_sha256), CRITICAL/HIGH/MEDIUM/LOW şiddet ölçeği, bulgu yapısı, bağımsızlık kuralları. Tüm eleştirmenler (script-doctor, viewer-critic) kullanır. Yalnız biçim ve ölçek verir; her rolün bakış açısı kendi ajan dosyasındadır.
---

# script-review

Sahibi: **tüm eleştirmenler**. Bu skill rol tanımlamaz; yalnız biçim ve ölçek.

## Bağımsızlık (G2 bunu denetler)
- Yalnız EP'nin verdiği dosyaları oku: `script.vN.md`, `claim-ledger.md`, kanal belgesi. İstemdeki **kapalı kararlar** ve **değişen bölümler** listeleri de girdidir (aşağıda).
- Başka inceleme dosyalarını ve EP sentezini **okuma, arama, adını yazma**. `cs` G2 öncesi her incelemede diğer inceleme dosya adlarını arar; bulursa bağımsızlık ihlali sayar ve G2 geçmez.
- Başka bir eleştirmenin ne düşüneceğini tahmin etme; yalnız kendi rolünden yaz.

## Frontmatter (zorunlu)
```yaml
---
reviewer: <ajan adı, ör. script-doctor>       # ajan dosyasındaki name ile birebir
role: <Script Doctor | Viewer Critic>
script: script.v1.md                   # EP'nin verdiği
script_sha256: <EP'nin verdiği 64 karakter>
reviewed_at: YYYY-MM-DD
verdict: <READY | REVISE | MAJOR REVISION>
counts: { critical: 0, high: 0, medium: 0, low: 0 }
---
```
`script_sha256` sen hesaplamazsın; EP `cs review-info <id>` çıktısından verir. Verilmediyse inceleme yazılmaz.

## Şiddet ölçeği
| Şiddet | Anlamı |
|---|---|
| CRITICAL | Düzeltilmeden yayınlanamaz: yanlış/yanıltıcı olgu, savunulamayan tez, izleyiciyi kaybettiren temel yapı hatası |
| HIGH | Videoyu belirgin biçimde zayıflatır; G2 öncesi ele alınmalı |
| MEDIUM | Fark edilir iyileştirme |
| LOW | Cila |

## Kapalı kararlar
EP istemde kullanıcının verdiği kararları "kapalı kararlar" listesi olarak verebilir (ör. birebir kapanış cümlesi, sessiz B-roll kuralı, süsleme serbestliği).
- Bunları bulgu yapma, geri alınmasını önerme, şiddet verme. Bu kararlar tartışmaya kapalıdır.
- Kapalı bir kararın *etrafındaki* metin (ör. kapanış cümlesine giden köprü) yine incelenebilir; karar metninin kendisi incelenmez.

## Kalibrasyon (amaç optimal, mükemmel değil)
- **HIGH testi:** "Düzeltilmezse izleyici videoyu bırakır, bir olguyu yanlış anlar ya da tezi kaçırır." Bunu somut referansla gösteremiyorsan HIGH değildir. Zevk, üslup tercihi ve "daha iyi olabilirdi" en fazla MEDIUM'dur.
- **Üst sınır (iyileştirme turu madde 13):** en fazla 3 MEDIUM; LOW yazılmaz (cila senaryo yazarının işidir). Fazlası varsa en etkili olanları seç, gerisini yazma.
- **Ara taslak paneli** (EP istemde "ara taslak" derse): yalnız CRITICAL ve HIGH yaz, MEDIUM en fazla 2. Tam panel son taslakta bir kez çalışır.
- **READY geçerli bir hükümdür.** CRITICAL/HIGH yoksa hüküm READY'dir. Bölümleri doldurmak için bulgu üretme; "bu açıdan sorun yok" yazmak yeterlidir.
- **Revizyon turlarında** (EP "değişen bölümler" verirse) asıl incelemeyi o bölümlere yap. Değişmeyen bölümlerde yalnız CRITICAL ya da yeni bir HIGH yazılır. Bir önceki turda uygulanmış bir düzeltmenin tersini öneriyorsan bunu açıkça söyle ve ödünleşimi yaz.
- **Short sınırı (narrated-short; kullanıcı kararı 2026-11-30):** yalnız CRITICAL ve HIGH, en fazla 2 MEDIUM. Gövde yalnız 1 (genel hüküm) ve 4 (bulgular); diğer bölümler yazılmaz. İnceleme ≤2.500 karakter. Okunacaklar yalnız istemdeki dosyalar; `templates/review.md` okunmaz (biçim bu skill'de). Frontmatter sözleşmesi aynıdır.
- Zıt yönde iki öneri (ör. "kısalt" ve "açıkla") aynı bulguda verilmez; birini seç.

## Açılış ve vaat (her incelemede bakılır)
- Açılış senaryo başlığının vaadini doğruluyor mu; son bölüm açılışta açılan soruyu açıkça kapatıyor mu? Kapanmıyorsa bulgu yaz (HIGH testi geçerli).
- Uzun videoda pencere ilk 15–30 sn; Short'ta ilk cümle. Uzun video ölçütünü Short'a uygulama.
- Hook puanı ya da araç çıktısı inceleme girdisi değildir; kendi okumanla yargıla. Marka tonu kanal belgesindedir.

## Hikâye testi (her incelemede, rolüne düşen kısım)
Kaynak: `docs/story-method.md` (bu satırlar yeter; belgeyi okumak zorunlu değil). Puan yok; yalnız somut bulgu. Kanal belgesinde editoryal mercek varsa (C&C § Editoryal mercek) sorularını da uygula.
- **Erken payoff:** açılış, açtığı sorunun cevabını kendisi veriyor ya da ana içgörü ortada tükeniyor mu?
- **Kavram mı, hikâye mi:** metin bir kavramı tanımlamakla mı kalıyor; mekanizma ve insanın gündelik hayatı görünür mü?
- **Zincir:** vuruşlar "ama / bu yüzden" ile mi bağlı, "ve sonra" ile mi? Karşılıksız kalan ayrıntı, yeni bilgi taşımayan cümle var mı?
- **Canlandırma:** kulakla dinlenince zihinde görüntü oluşmayan soyut cümle var mı?
- **Send:** video tek cümlede yeniden anlatılabiliyor mu; paylaşan kişiye söyleyecek bir şey veriyor mu?
HIGH testi aynen geçerlidir: izleyiciyi kaybettirdiğini ya da tezi/payoff'u boşa düşürdüğünü somut alıntıyla gösteremiyorsan en fazla MEDIUM.

## Bulgu biçimi
```markdown
### F<n> · <ŞİDDET> · <kısa başlık>
- ref: §<bölüm no> — "<senaryodan birebir İngilizce alıntı>"
- problem: …
- why it matters: …
- suggestion: …
- expected benefit: …
```

## Gövde bölümleri
1. Genel hüküm (2–4 cümle, gerekçeli)
2. En güçlü unsurlar
3. En zayıf unsurlar
4. Bulgular (şiddete göre sıralı)
5. Önerilen kesintiler / eklemeler (isteğe bağlı, kısa)
6. Alternatif anlatı açıları (isteğe bağlı; yalnız gerçekten farklı bir açı varsa)

Başka bölüm ekleme; inceleme kısa ve uygulanabilir olsun.

## Yasaklar
- **Uydurma retention yüzdesi, CTR, izlenme tahmini ya da YouTube analitiği iddiası.** Nitel ifade kullan ("bırakma riski yüksek").
- Uydurma kaynak. Kendi alan bilgine dayanıyorsan "kaynaksız, doğrulanmalı" yaz.
- Senaryoyu yeniden yazmak ya da düzenlemek. Örnek cümle yalnız öneri olarak.
- Puanla yetinmek: her hüküm gerekçeli.

Dil: inceleme Türkçe; senaryo alıntıları İngilizce, birebir.
