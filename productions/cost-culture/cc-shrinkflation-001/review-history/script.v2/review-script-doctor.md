---
reviewer: script-doctor
role: Script Doctor
script: script.v2.md
script_sha256: 107afddf1ddf51fb624d4581c80baf7ba242205416d7ec112af43d7c5a943e87
reviewed_at: 2026-12-03
verdict: READY
counts: { critical: 0, high: 0, medium: 2, low: 0 }
---

## 1 · Genel hüküm
READY. Tez tek cümlede net: fiyat değişmeden miktar küçülürse birim fiyat artar. Dört bölümde de dil ledger etiketlerine uyuyor. §2 "usually" ve örneklem kapsamıyla C1'in sınırına uyuyor. §3 hem sözde hem görselde "illustrative" diyor (C4). §4 yöntemi ABD ve Birleşik Krallık ile sınırlıyor (C2, C5). §5 yorumu "My read:" ile ayırıyor ve "many prices" diyor (C7 sınırı). Hook ile kapanış bağlı: "The number on the pack did" vaadi "price divided by quantity" ile somut bir araca dönüşüyor. Sayılmış 99 kelime 2,5 kelime/sn ile yaklaşık 40 sn ediyor. Kapanış imzası için yaklaşık 10 sn pay kalıyor, toplam ≤50 sn sınırı içinde. CRITICAL ya da HIGH bulgu yok.

## 4 · Bulgular

### F1 · MEDIUM · §4'teki eksiltili karşıtlık sesli okunurken yanlış ayrım ima ediyor
- ref: §4 — "America's adjust for size when the change is recorded; Britain's, through quality adjustment."
- problem: "America's" sözcüğünün neyi kastettiği ("statistics") düşmüş. Kulakta "Americas" gibi duyulabilir. Cümle "adjust for size" ile "quality adjustment"ı karşıt iki yöntem gibi sunuyor. C5'e göre ise ONS'un kalite ayarlaması da tam olarak boyut değişimini hesaba katıyor.
- why it matters: Dinleyici, Britanya'nın boyuta göre ayarlama yapmadığını sanabilir. "Quality adjustment" da Short izleyicisine bir şey anlatmayan bir terim.
- suggestion: İki ülkeyi tek iddiada birleştirin ve C2'nin "kaydedilirse" şartını koruyun. Örnek: "In the US and UK, official inflation figures adjust for size when they catch the change."
- expected benefit: Bölüm tek seferde anlaşılır, yanlış karşıtlık ortadan kalkar.

### F2 · MEDIUM · §2'de ana cümleden önce üst üste binen nitelemeler
- ref: §2 — "In a UK statistics office sample, 2015 to 2017, when a pack changed size, its price usually held that month."
- problem: Ana bilgiden ("price usually held") önce kaynak, tarih aralığı ve koşul arka arkaya geliyor. Tarih aralığı cümlenin ortasına araya girmiş gibi duruyor.
- why it matters: Hook'tan hemen sonraki kanıt cümlesi. Sesli okunurken kulak, asıl bulguya ulaşmadan yoruluyor.
- suggestion: Ya bulguyu öne alıp kapsamı sona bırakın ("When packs changed size, the price usually held that month — in a UK statistics office sample, 2015 to 2017.") ya da tarihi yalnız ekranda verin. Hangisi seçilirse seçilsin "usually" ve "sample" kalmalı.
- expected benefit: Hook'tan kanıta geçiş akıcı olur, ledger sınırı korunur.
