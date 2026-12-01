# Motion dersleri

[motion-playbook.md](motion-playbook.md) §16 R16.1'e göre. Satır biçimi: tarih · prodüksiyon · kusur · kanıt · önerilen kural ya da eşik · etkilenen bölüm.

- 2026-12-01 · cc-costco-hot-dog-001 V3 (test) · "Why?" başlığında `y` alt uzantısı kırpıldı · kullanıcı gözlemi; kod: sahne C'de `overflow: hidden` kapsayıcı + `lineHeight: 1`, serif 340 italik · maskeli satıra alt uzantı payı; glif kontrolü · R7.5 (eklendi)
- 2026-12-01 · cc-costco-hot-dog-001 V3 (test) · bazı sahneler amaçlanandan erken bitiyor · kullanıcı gözlemi; kelime zamanlaması tahmini (`words.json` yok) · giriş → tutma → nedenli çıkış; ödül ≥1 sn · R6.8 (eklendi)
- 2026-12-01 · cc-costco-hot-dog-001 V3 (test) · geçişte içerik fazla erken kalkıyor; kare geçici olarak boşalıyor · 14 kontrol karesi `[gözlem-örneklem]`; sınır kareleri ayrıca okunmadı · gelen hazır olmadan giden kalkmaz; sınır ±3 kare okunur · R6.8, R13.2 (eklendi)
- 2026-12-01 · cc-costco-hot-dog-001 V3 (test) · fazla negatif alan; öğeler daha büyük olabilir · 14 kontrol karesi `[gözlem-örneklem]` · mevcut R5.1/R5.3 yeterli; kural değişmedi · §5
- 2026-12-01 · cc-costco-hot-dog-001 V2/V3 (test) · altyazı yarım anlam parçası gösteriyor ("has", "The company even", "So where") · kontrol kareleri `[gözlem-örneklem]`; V2 visual_check'te 5 hızlı grup HIGH · altyazı grubu tam anlam birimi · R6.8 (eklendi)
