---
reviewer: script-doctor
role: Script Doctor
script: script.v2.md
script_sha256: 86fd253e98f4c20c9bbc80f6acb6a054205a96f29dab908365bbba9b411c6c80
reviewed_at: 2026-12-01
verdict: READY
counts: { critical: 0, high: 0, medium: 2, low: 0 }
---

## 1. Genel hüküm
Değişen bölümler (§2, §4, §5, §6) incelendi. v1 bulgularının dördü de kapandı:
- F1 kapandı: §6 "The hard part is being chosen to pay it." artık ek harcama ima etmiyor (C5'e yaslanmıyor), §3'teki "The retailer decides who gets one" cümlesine dayanıyor ve başlıkla simetrik.
- F2 kapandı: §4 anlatımında rakam yok ("roughly the price of the watch again"); kesin rakam yalnız ekranda ve G-A koşuluna bağlı.
- F3 kapandı: §5 yalnız ekran/açıklama notu, "To be fair" yok, anlatım akışını kesmiyor.
- F4 kapandı: §2'deki soru, C3 alıntısıyla tek adımda cevaplanıyor ve §3'e doğal köprü kuruyor.
Değişmeyen §1 ve §3'te CRITICAL ya da yeni HIGH yok. Kalan iki MEDIUM'un ikisi de §4'te.

## 4. Bulgular

### F5 · MEDIUM · §4 hem §1'i tekrarlıyor hem akışı geriye çeviriyor
- ref: §4 — "Now the gap. On paper, roughly the price of the watch again."
- problem: §1 zaten "The second is roughly double" dedi; §4 aynı bilgiyi yeni bir şey eklemeden yeniden söylüyor. Üstelik §2–§3 sorunun cevabını (perakendeci seçer) verdikten sonra anlatım yeniden paraya dönüyor, kapanış §6 ise yine erişime bağlanıyor. "The black dial is valued lower." de cevapsız bir yan soru açıyor (ne kadar düşük?).
- why it matters: 50 saniyelik Short'ta tekrar eden bir bölüm tempoyu düşürür ve §3'ten §6'ya giden en güçlü geçişi araya giren bir rakam bölümüyle böler.
- suggestion: Ya §4'ü kısaltıp §1'e taşı (ör. §1 sonuna: "An estimate, not a sale price.") ve §3'ten doğrudan §6'ya geç; ya da §4'ü bırakıyorsan yalnız yeni bilgiyi (kadran farkı uyarısı) ekranda ver, anlatımı tek cümleye indir. Siyah kadran uyarısı gerekiyorsa ekran notu olarak kalabilir.
- expected benefit: Erişim argümanı kesintisiz kapanışa bağlanır, süre birkaç saniye kısalır.

### F6 · MEDIUM · "guaranteed profit" ifadesi olumsuzlanmış da olsa seste geçiyor
- ref: §4 — "An estimate, not a guaranteed profit."
- problem: Defter X5 "guaranteed profit" ifadesini yasaklı listeye alıyor; burada olumsuzlanarak kullanılıyor. Olumsuzlama bile izleyicinin aklına "kâr" çerçevesini yerleştiriyor; C2'nin asıl sınırı "kâr değil" değil "işlem fiyatı değil, ikinci el tahmini".
- why it matters: Sesli okumada "guaranteed profit" kalıbı cümlenin vurgulu kısmı olarak duyulur; ekran notundaki "not a sale price" ile de aynı şeyi söylemiyor.
- suggestion: "An estimate, not a sale price." (ekran kartıyla birebir uyumlu).
- expected benefit: Dil C2 etiketine ve X5 sınırına tam uyar, ses ile ekran aynı uyarıyı verir.
