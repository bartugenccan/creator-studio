# Handoff (Hermes araştırma): Cost & Culture performans verisinde Long / Short sınıflandırma hatası

Tarih: 2026-12-01 · Durum: **açık**, düzeltme Hermes tarafında yapılacak. Creator Studio kaynak dosyalara ve Hermes reposuna dokunmadı.

## Dosya
`workflowsetup/hermes/raporlar/cost-culture-market-intelligence/cost-culture-content-performance.csv`
sha256 `15ac5e468d902d5bf2d0eea39938dcf7acd8a4e7b36a1a93e9dca372c260e0b4` · `observed` 2026-11-30 · 1.355 satır (Long 921, Short 434)

## Sorun
`format=Short` satırlarının **434'ünden yalnız 9'u** süre olarak Short olabilir (Shorts en çok 3 dakikadır).

| Short satırı | Adet |
|---|---|
| Süresi 3 dakikadan uzun (en kısası 216 sn) | 414 |
| Süresiz; `video_id` `PL…` (oynatma listesi), `views` boş | 11 |
| ≤180 sn (hepsi Ordinary Folk, 0:05–0:59; Short olup olmadığı doğrulanmadı) | 9 |

## Etkilenen kanallar

| Kanal | Short satırı | >180 sn | Playlist | `video_id`'si Long'da da olan Short satırı | Short satırında yazan medyan |
|---|---|---|---|---|---|
| Company Man | 136 | 136 | 0 | 12 | 255.000 |
| Modern MBA | 93 | 93 | 0 | 26 | boş (hiç `views` yok) |
| Wendover Productions | 46 | 46 | 0 | 12 | 5.500.000 |
| Bright Sun Films | 32 | 24 | 8 | 12 | 703.000 |
| Benn | 30 | 30 | 0 | 30 | 337 |
| Mr. Finance | 30 | 30 | 0 | 30 | 1.350 |
| Business Casual | 27 | 27 | 0 | 18 | 2.650.000 |
| fern | 16 | 16 | 0 | 0 | 5.000.000 |
| Grey Finances | 15 | 12 | 3 | 12 | 390 |

Aynı kanalda hem Long hem Short geçen kayıt: **146 benzersiz `video_id`**, bunlar **152 Short satırı** (tablodaki sütun satır sayar). Ayrıca Short içinde tekrar var: 434 satırda 403 benzersiz kimlik (ör. Modern MBA 93 satır / 74 kimlik, Business Casual 27 / 22, Company Man 136 / 131, Wendover 46 / 44).

## Örnekler
| Kanal | `video_id` | Süre | Not |
|---|---|---|---|
| Grey Finances | `a6dKA5793Rc` | 11:54 | Long (kat 8,36) **ve** Short (kat 20,26); aynı 7.900 izlenme |
| Benn | `oJhx2_7PhrA` | 16:35 | Long ve Short; aynı 1.300 izlenme |
| Wendover Productions | `c0pS3Zx7Fc8` | 11:54 | Short olarak 14.000.000 |
| fern | `WOOwVvYoq5I` | 20:49 | Short olarak 11.000.000 |

Ayrıca: `cost-culture-channels.csv`'de Benn ve Mr. Finance için Long ve Short satırları aynı `n`, medyan, maks ve min değerlerini taşıyor. Bright Sun Films ve Wendover'ın abone sayısı Long ve Short satırlarında farklı (1,66M / 357K; 4,92M / 155K) [belirsiz].

## Etkilenen sonuçlar
- `cost-culture-market-intelligence.md` satır 13: "Format sırası Shorts'tan uzun videoya doğru kurulmalı" gerekçesi Wendover, fern ve Business Casual Short medyanlarına dayanıyor. **Bu veriyle desteklenmiyor.**
- Aynı belgenin "Shorts medyanları" tablosu (satır 66–78): Ordinary Folk dışındaki satırlar geçersiz.
- Türetilen `ratio`: `a6dKA5793Rc` için "Short 20,3×". `evaluations/cost-culture/launch-portfolio-proposal.md` bu değere atıf yapıyor.
- `.json` içindeki hesap medyanları aynı kaynaktan geliyor; Short kayıtları kullanılmadan önce yeniden hesaplanmalı.

## Creator Studio'nun şimdiki kuralı
- Bu dosyadaki **hiçbir Short medyanı, katı ya da format kıyaslaması performans sinyali sayılmaz** (Ordinary Folk'un 9 satırı da doğrulanana kadar).
- Long satırları yaş uyarısıyla okunabilir; ≤180 sn olan 26 Long satırı ayrıca kontrol edilmeli.

## Önerilen düzeltme (Hermes)
1. Short verisini yalnız kanalın Shorts sekmesinden topla; sekme yoksa ya da boşsa uzun videolara düşme, "Short yok" yaz. Olası neden budur [belirsiz; toplama kodu incelenmedi].
2. Kayıt kabul koşulu: video kimliği (playlist değil), süre dolu, Short için ≤180 sn; aynı `video_id` tek formatta.
3. Format belirsizse satırı ayrı işaretle; medyana katma. Boş `views` medyana girmez; kanal+formatta <4 dolu satırda `ratio` üretme.
4. `channel_median`, `ratio`, `channels.csv`, `.json` ve rapor metnindeki Short sonuçlarını yeniden üret.
5. Kabul testi: `format=Short` içinde süre >180 sn, boş süre, `PL…` kimliği, Long ile ortak `video_id` ve kanal içinde tekrarlanan `video_id` sayısı **0**.
