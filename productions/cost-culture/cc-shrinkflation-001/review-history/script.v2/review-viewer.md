---
reviewer: viewer-critic
role: Viewer Critic
script: script.v2.md
script_sha256: 107afddf1ddf51fb624d4581c80baf7ba242205416d7ec112af43d7c5a943e87
reviewed_at: 2026-12-03
verdict: READY
counts: { critical: 0, high: 0, medium: 2, low: 0 }
---

## 1 · Genel hüküm
Bu bir simülasyondur, gerçek izleyici ölçümü değildir. Hook ("The number on the pack did.") ilk cümlede merak kuruyor. Kapanış ("price divided by quantity") hook'u doğrudan kapatıyor. Asıl "aha" §3'te geliyor: on percent less, eleven percent more. Bu, tek dinleyişte akılda kalıyor. 99 sözcük yaklaşık 40 sn ediyor ve imza payıyla birlikte ≤50 sn sınırının içinde kalıyor. §2–5'te izleyiciyi kaybettiren ya da bir olguyu yanlış anlatan bir sorun görmedim. Kalan iki madde sesli dinlemede anlaşılırlıkla ilgili, ikisi de MEDIUM.

## 4 · Bulgular

### F1 · MEDIUM · §4 eksiltili cümle kulakla zor takip ediliyor
- ref: §4: "America's adjust for size when the change is recorded; Britain's, through quality adjustment."
- problem: "America's" ve "Britain's" sözcüklerinin bir önceki cümledeki "Official statistics"e bağlandığını dinleyici kendisi kurmak zorunda kalıyor. "quality adjustment" da genel izleyici için jargon; bu ayarlamanın boyutu kapsadığı duyulmuyor. Ekrandaki "US · BLS / UK · ONS" etiketleri yardımcı oluyor ama terimi açıklamıyor.
- why it matters: Videonun en yoğun cümlesi bu. Takılan izleyici, iki ülkenin de bunu fiyat artışı saydığı ana mesajı kaçırabilir.
- suggestion: İki ülkeyi ayrı ayrı özne yapmak ya da "quality adjustment" yerine sade bir ifade kullanmak (ör. "Britain's adjust for it too") düşünülebilir. C5 sınırları içinde kalınmalı.
- expected benefit: Tek dinleyişte anlaşılır olur, §5'e geçiş netleşir.

### F2 · MEDIUM · §2 kaynak ve tarih bilgisi cümlenin önünü tıkıyor
- ref: §2: "In a UK statistics office sample, 2015 to 2017, when a pack changed size, its price usually held that month."
- problem: Asıl bulgu ("price usually held") cümlenin sonuna kalmış. Önünde kaynak, örneklem ve tarih aralığı arka arkaya geliyor. Hook'tan hemen sonra gelen bu ilk kanıt cümlesi hızını kaybediyor.
- why it matters: Hook'un kurduğu ivme en çok bu noktada düşebilir. Yine de bırakma riski orta düzeyde; C1'in sınırları ("usually", tarih aralığı) doğru korunmuş.
- suggestion: Sözcükleri ve uyarıları aynen koruyup yalnız sırayı değiştirmek düşünülebilir: önce bulgu, sonra kaynak ve tarih. Tarihler ekran etiketine de taşınabilir.
- expected benefit: Kanıt hook'a daha hızlı bağlanır ve doğruluk sınırı korunur.

§3 ve §5 açısından sorun yok: "ILLUSTRATIVE" etiketi ve "My read" ifadesi C4 ve C7'nin sınırlarına uyuyor.
