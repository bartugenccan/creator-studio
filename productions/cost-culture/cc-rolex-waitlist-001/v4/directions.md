CC-009 V4 — yaratıcı inceleme kopyası. Yayın paketi değildir; G4 ve G5 kaydı yoktur. Bütün materyal PENDING RIGHTS REVIEW; geçici görseller `assets.md`'de işaretli.

# CC-009 V4 — yönetmenlik notu

**Çerçeve:** Onaylı proto-ref'in kalite çıtası (kullanıcı onayı 2026-12-02, `channels/creative-preferences.json` → `cc-proto-ref-quality-bar`). Efektler şablon olarak kopyalanmadı; her bölüm, anlatının o anki fikrine uyan farklı bir REA tekniğiyle kuruldu. Süreklilik taşıyıcıları üç tane: saat, etiket I ($16,900) ve etiket II (≈2×). İpler hep yukarıdan iner; geçişler bu nesnelerin üzerinden yapılır.

Anlatım: onaylı tam kayıt (42,82 sn) + 2,2 sn kuyruk = 45,0 sn, 1350 kare. Zamanlar `v3/words.json` kelime cue'larına kilitli.

## Bölüm 1 · 0–15,6 sn — açılış + kadran izolasyonu (`Act1.tsx`)
- **0–9,2 sn:** onaylı proto-ref açılışı korunmuştur (makro → crash zoom-out → ikiye ayrılan dünya → mağaza 2.5D → whip → etiket II'nin 2× büyümesi). Ayrıntı ve REA referansları `proto-ref/directions.md`'de.
- **Giderilen küçük kusurlar:**
  - Makro ölçeği 2,6'dan 2,45'e indi; kaynak büyütmesi ~1,9×'ten ~1,76×'e düştü.
  - 224–232. karelerdeki çift lime çakışması giderildi: etiket I'in çipi, etiket II dolmadan önce (roughly−12 → −3) söner. 236. karede tek lime var [diskte, f0236].
- **9,2–12,6 sn "based on… white dial":** künye satırları kademeli gelir (REA #23, M3 1,6–2,3). "white"da kamera kadrana iter. Kadran dışı radyal ink ile kararır, kadranın çevresine SVG halka çizilir (strokeDashoffset). Spot/izolasyon REA #36k (C2-b 885,9–887,8), #36l (C2-b 836–848).
- **12,6–15,6 sn "So… the first price?":** kamera kadrandan etiket I'e iner. Serif italik soru, etiketin altında belirir.

## Bölüm 2 · 15,6–27,1 sn — kural ve kapı (`Act2.tsx`)
- **Geçiş 1→2 (446–474) ip boyunca yukarı tilt:** etiket I'in ipi kadrajın üstüne, oradan Rolex açıklama kartına çıkar; dikey SpeedBlur var. Bu, motive dikey pan tekniğidir: REA #6 (M3 37,6–38,5), #36a tek tuval (M2-b 14:17,6–14:27,0).
- **"In 2021 Rolex said…":** asılı kâğıt kart. "2021" maskeden yükselir, "ROLEX / STATEMENT" gelir, cetvel çizilir.
  - Alıntı, senaryodaki SCREEN metniyle birebir aynıdır ve kelime kelime anlatımla gelir. Yazılan alıntı REA #36j (C2 140,3–144,0), kelime-chunk REA #27.
  - "independently manage the allocation" konuşulurken bu kelimelerin altından lime vurgulayıcı süpürülür. "customers"tan sonra diğer kelimeler 0,3'e söner: dim-mask, REA #28 (C1 288,0–290,0).
- **Geçiş (684–708) dikey pan aşağı:** kart yukarı çıkar, mağaza alttan gelir. Kartın alt ipi geçişi taşır.
- **"having enough money doesn't guarantee access":**
  - Mağazanın kendi kapı açıklığı izole edilir: çevre evenodd ink ile kararır. Karartılmış görüntü bilgi zemini olur (REA #11).
  - "Enough money" ve "≠ access." üstte yazılır. Etiket I ($16,900) solda asılıdır.
  - "access"te kapı açıklığına kırpılmış grafik bir ink panel soldan kayar (kepenk).
  - Bu bir grafik metafordur: fotoğrafın içeriği değiştirilmez ve mağazanın gerçekten kapandığı iddia edilmez.
- **Geçiş 2→3 (792–814) kapıdan içeri zoom-through:** kamera kararmış kapı açıklığının içine dalar ve karanlıktan bir sonraki sahne çıkar. REA #16 (M1 17:19,2), #36f (M2-a 00:01,3).

## Bölüm 3 · 27,1–37,5 sn — kâğıt üzerindeki fark (`Act3.tsx`)
- **"economic value":** karanlıktan çıkış (ölçek 1,25 → 1). Saat ve iki etiket yan yana. Etiket II'nin alt yarısı ayrı bir parçadır; boyu yine etiket I'in 2 katı (Bölüm 1 ile aynı dürüst oran).
- **"On paper":** sahne kelimenin kendisine dönüşür. Kâğıt yaprağı alttan yükselir, saat gri tonlu "baskı"ya döner (multiply), ipler mürekkep rengine geçer. REA #10 alttan yükselen katman, #19 sayfa / beyaz dip (C3 4,6 sn).
- **"the gap between the two prices":**
  - Etiket I'in alt kenarı hizasında perfore çizgi çizilir.
  - "between"de etiket II'nin fazlası (alt parça) koparılır: 26 px düşüş + 3° yay.
  - Parçanın üstünde "THE GAP / ≈ 1× retail" yazar. Bu dürüst orandır: 2× − 1× = 1× perakende; kesin dolar yazılmaz.
  - Yırtılan kâğıt dili REA #36c (M2-b 14:58,5–15:03,8).
- **"…roughly enough to buy another Daytona at retail":** kamera kopan parçaya iter, parça çevrilir ve arka yüzünde saatin baskısı görünür (parça = bir saat daha). Altında "≈ another Daytona / AT RETAIL · ON PAPER" yazar. Panel izolasyonu + zoom REA #36l.
- **"That's an estimate, not a guaranteed profit":** "ESTIMATE" damgası iner (ölçek 2,2 → 1, 5 kare sarsıntı). Altında "NOT A GUARANTEED PROFIT" yazar. Tek karelik değer değişimi / yay dili REA #36h (C2 40,4–52,4). Olay başına SFX REA #37.

## Bölüm 4 · 37,5–45 sn — seçilmek (`Act4.tsx`)
- **Geçiş 3→4 (1126–1152) sayfa kalkışı:** kâğıt dünya, sol alt köşeden hafif dönerek yukarı kalkar. Altındaki ink dünyada saat ve etiket I asılıdır, kamera 1,05 → 1 oturur. REA #19 sayfa çevirme.
- **"So paying $17,000 is the easy part.":** etiket I sallanır, "is the easy part." yazılır.
- **"The hard part is being chosen…":** kamera 1 → 0,45 geri çekilir. Saat söner ve aynı $16,900 etiketini taşıyan bir kalabalık ortaya çıkar (7×9 ızgara, merkezden uzaklaştıkça bulanık ve koyu).
  - Nokta ızgarası / pano dönüşümü REA #36i (C2-b 746,3–754,0). Tek nesneden kalabalığa geri çekilme, crash zoom-out'un (REA #1) yavaş ve anlatı ağırlıklı karşılığıdır.
- **"being chosen":** diğer etiketler söner, kahraman etiketin "US RETAIL" çipi lime dolar ve üstüne ışık düşer (REA #36k spot). Son 3 sn'de kahramana yavaş itme (0,45 → 0,74), müzik söner.

## Çeşitlilik özeti
Kamera hareketleri: crash out · ayrılan katmanlar · örtücü · whip · kadrana itme · ip boyunca tilt · dikey pan · izolasyon üstüne dolly · zoom-through · emergence · parçaya itme · damga sarsıntısı · sayfa kalkışı · kalabalığa geri çekilme · kapanış itmesi. Aynı geçiş iki kez kullanılmadı (whip pan yalnız Bölüm 1'de).

## Ses
Anlatım + `ink-pad-dmin` yatak müziği. Müzik konuşma bölgelerinde 0,15'ten 0,075'e iner (5 kare önce, 8 kare sonra). 26 SFX olayı var; her biri bir görsel olaya bağlı: whoosh'lar geçişlerde, paper-slide etiket/kâğıt hareketlerinde, deck-set-down kepenk ve damgada, glass-tone "double", "white" ve "chosen"da. Ses **dinlenmedi**, yalnız ölçüldü (`qc.md`).
