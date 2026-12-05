---
reviewer: script-doctor
role: Script Doctor
script: script.v3.md
script_sha256: c2fea31c831e019475bf571a1bab92ca2f7081c9889d46c3f1b84170dfd2fcce
reviewed_at: 2026-12-03
verdict: READY
counts: { critical: 0, high: 0, medium: 2, low: 0 }
---

## 1. Genel hüküm

**READY.** Dört dolarlık paket, %10 daha az ürün ile gram başına yaklaşık %11 artış arasındaki farkı somutlaştırıyor. Asıl cevap §3’te geliyor: Chicago çalışmasındaki talep tepkisi, bir markanın raf fiyatını koruması için olası bir gerekçe veriyor. ABD’deki ölçüm cümlesi bu sonucu tek ürün düzeyinde destekliyor ve “Same four dollars. Fewer bites.” hesabı yeniden gündelik deneyime bağlıyor.

## 4. Bulgular

### F1 · MEDIUM · İlk cümlede şirket kararını aç

- ref: §1 — “Say a brand wants to charge more. Why leave the price tag alone?”
- problem: Mevcut giriş başlığın “neden” sorusunu koruyor, ancak ilk cümle tek başına sıradan bir zam varsayımı. “What if a brand could raise its prices without changing the price tag?” çelişkiyi tek cümlede duyuruyor. “Its prices” raf fiyatı gibi de duyuluyor ve soru ağırlığı “nasıl”a kayıyor.
- why it matters: “Nasıl” sorusunu paket aritmetiği §2’de yanıtlıyor. Şirketin bu yolu seçme gerekçesi §3’e kadar açık kalmalı.
- suggestion: “Why would a brand shrink the pack and leave the price tag alone?”
- expected benefit: Açılış rafta görülebilen iki ayrıntıyı bir araya getirir ve cevabı Chicago bulgusuna bırakır.

### F2 · MEDIUM · Çalışmanın ürün kapsamını seslendir

- ref: §3 — “In one study, Chicago ice cream buyers reacted more to higher prices than to smaller tubs.”
- problem: Ekran etiketi C11’in ürün ve dönem kapsamını veriyor. Sesli cümledeki “ice cream buyers” ifadesi daha geniş bir ürün grubunu çağrıştırıyor.
- why it matters: Bu bulgu şirket teşvikinin dayanağı. Sesli anlatımda “bulk” ayrıntısı, çıkarımın hangi alışverişlere dayandığını duyurur.
- suggestion: “A study of bulk ice cream purchases in Chicago found that demand was more sensitive to price than to tub size.”
- expected benefit: Ürün kapsamı sesli anlatımda da anlaşılır. Dönem mevcut kaynak etiketinde görünür.
