# Motion benchmark brief (özet)

Kaynak: kullanıcının yapıştırdığı "Creator Studio — Motion Graphics Engine Benchmark" briefi ve onaylı plan (`C:\Users\bartu\.claude\plans\pasted-content-id-605c-creato-optimized-pnueli-of-39b55eb7-ca1a-4d0e-a4e5-936b6943558d.md`), 2026-11-29.

- **Soru:** P2b'nin zayıf görsel çıktısı yaratıcı yönetimden mi, uygulamadan mı, render motorundan mı kaynaklanıyor? En az karmaşıklıkla en iyi editoryal hareketi hangi yol veriyor?
- **Sekans:** Cost & Culture, Costco $1.50 hot dog. 1080×1920, 30 fps, 420 kare. Dört sahne: A ürün açılışı, B fiyat, C editoryal geçiş, D ekonomi görselleştirmesi.
- **Motorlar:** (A) Remotion 4.0.547 + resmi ekler, (B) HyperFrames 0.9.107 + GSAP 3.15.1, (C) Motion Canvas 3.17.2.
- **Sabitler:** aynı anlatım, ses, varlık, iddia, marka, koreografi ve istem.
- **Puan ağırlıkları:**

  | Ölçüt | Ağırlık |
  |---|---|
  | Görsel kalite | %25 |
  | Hareket akıcılığı | %25 |
  | Kompozisyon/geçiş | %20 |
  | Ajan etkinliği | %15 |
  | Otomasyon | %10 |
  | Render performansı | %5 |

  Hareket ve ses senkronu puanını kullanıcı normal hızda izleyerek verir; Claude video izleyemez.
- **Karar:** kalite çıtası (kullanıcı puanı ≥4/5 görsel/akıcılık/kompozisyon, hiçbir satır ≤2) geçilmezse kazanan yok. Remotion, çıtayı geçen en iyi motorla arasındaki fark <0,5 ise kalır. İki motor birden entegre edilmez.
- **Yasaklar:** ücretli servis, global kurulum, sistem yapılandırması değişikliği, commit/push/yayın, üretim kodunu değiştirme.
