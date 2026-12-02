# cc-rolex-waitlist-001 · V2 — Son inceleme notları

Tarih: 2026-12-01
Dayanak: `/review/sheet.jpg` (bitmiş renderdan eşit aralıklı 20 kare), `/review/qc.json`, `/review/inventory.json`, `v2/asset-manifest.csv`, `v2/assets.result.json`, `v2/review-3.json`.
Kare zamanları yaklaşıktır. 45,48 s süre 20 eşit aralığa bölündü ve her kare kendi aralığının ortasından alındı (≈ (n−0,5) × 2,27 s). Değerler review-3'teki kare numaralarıyla uyumlu ama ±1 s sapabilir.

## Kısa hüküm

**Teknik olarak geçer, yaratıcı brief'i karşılamaz. Bu haliyle yayına önermiyorum.**

- Teknik QC temiz: 1080×1920, 30 fps, H.264/AAC 48 kHz, −14 LUFS, true peak −2,2 dBTP. Siyah kare tespit edilmedi. `passed: true`.
- Ekrandaki rakamlar ve kaynak satırları (US retail $16,900 · Luxury Bazaar Sept 2026; ≈2× retail · WatchCharts Nov 2026; Rolex 2021 alıntısı · Time+Tide) tutarlı görünüyor. "Estimate only / No guaranteed profit" uyarısı mevcut.
- **Ana sorun:** Kontakt sayfasındaki 20 karenin hiçbirinde gerçek fotoğraf, video ya da arşiv materyali yok. Bütün hikâye kareleri kodla üretilmiş ışık plakalarından oluşuyor: bulanık disk, siyah halka, fırçalanmış metal dokusu, cam yansıması. Hepsi "ILLUSTRATION" etiketli. Brief'e göre gerçek materyal baskın katman olmalı ve jenerik grafik ağırlıklı yaklaşıma dönülmemeli. Bu render tam olarak o yaklaşım. V1'den daha sakin ve daha "premium" duruyor ama hâlâ grafik merkezli.
- Saat de hiçbir karede okunmuyor. Açılıştaki parlak disk ve kara yay telefonda bir Rolex/Daytona gibi değil, soyut bir ışık lekesi gibi algılanıyor. 126500LN referansı yalnız metinde geçiyor.
- Bu engel review-1, 2 ve 3'te "high / BLOCKER" olarak raporlanmış ve hâlâ açık. Kodla kapatılamaz. Kullanıcının iki seçeneği var: (a) hakları kontrol edilmiş gerçek materyal sağlamak (ör. Wikimedia Commons'tan beyaz kadran 126500LN fotoğrafı, Pexels'ten nötr vitrin/cam çekimi; `asset-manifest.csv`'ye işlenir), ya da (b) bu "Layer K" görünümünü açıkça kabul etmek.

## Kalan görsel ve okuma süresi riskleri

| Zaman (≈) | Kare | Risk |
|---|---|---|
| 0–2 s | 1 | Açılış kancası soyut. Bulanık disk ve halka bir saat olarak okunmuyor. Marka rozeti küçük ama temiz. |
| ~12,5 s | 6 | "≈2× retail" geçişi: alt satırlar (WHITE DIAL · 126500LN-0001 / PRE-OWNED · BOX & PAPERS) çok düşük kontrastta. Geçiş anı olabilir, hareketli izlenmeli. Tam opaklıktaki halinde de (~8–10 s) bu küçük mono satırlar telefonda zor okunur. |
| ~14–18 s | 7–8 | Neredeyse boş, koyu kareler. Metin ve özne yok. Parlak 2× sahnesinin ardından "boş ekran" hissi verebilir (review-3: S04). |
| ~19–22 s | 9–10 | Rolex alıntısı 4 satır, serif. Okunur ama küçük. Kaynak satırı (ROLEX STATEMENT · SEPT 2021 / VIA TIME+TIDE) çok küçük ve soluk. Alıntının ekranda kalma süresi anlatımın okuma hızına yetiyor mu, hareketli kontrol edilmeli. |
| ~23–29 s | 11–13 | Üst üste üç koyu, metinsiz kare (≈6–7 s). Videonun en zayıf bölümü. İzleyici kaybı riski yüksek. |
| ~30–35 s | 14–16 | Fiyat makası çubukları ince ve sönük. "RESALE ESTIMATE ≈2×" / "US RETAIL" etiketleri küçük. Oranı çubuk uzunluğu değil yalnız etiket anlatıyor. Üstteki halka kenarı "ILLUSTRATION" etiketinin üzerinden geçiyor (review-3, medium). Etiket okunaksız kalıyor. |
| ~37,5 s | 17 | "Estimate only / No guaranteed profit" uyarısı 20 karenin yalnız birinde görünüyor. Ekranda kısa kalıyor olabilir. Hukuki açıdan önemli bir satır, en az ~2 s net okunmalı. Hareketli doğrulanmalı. |
| ~40 s | 18 | $16,900 kartı tekrar ediyor (≈3–6 s'deki kartla aynı). Kasıtlı geri dönüş olabilir ama yeni bilgi taşımıyor. |
| ~42 s | 19 | Kapanış öncesi neredeyse boş koyu kare. Alt yarı düz siyah (review-3: S09b). |
| ~44–45 s | 20 | Kanal kapanış kartı temiz. Sorun yok. |

Genel: "ILLUSTRATION" künyesi tüm hikâye karelerinde çok küçük ve soluk. Etiketin temsili görüntü uyarısı olarak işlevini telefonda yerine getirip getirmediği şüpheli.

## Hak doğrulaması gereken varlıklar

- `v2/asset-manifest.csv` **yalnız başlık satırından oluşuyor, kayıt yok.** `assets.result.json` → `imported: []`. Doğrulanacak harici görsel/video bu yüzden **yok**, ama bu durum yukarıdaki yaratıcı engelin kendisi.
- Manifest dışında renderda kullanılan ya da envanterde görünen ve kökeni bu dosyalardan teyit edemediğim varlıklar:
  - `motion/cc009-plates.mp4` (43,5 s, 1080×1920). Hikâye karelerinin plakası gibi görünüyor. Yerel olarak kodla üretildiği varsayılıyor. Kaynağının harici bir üretim servisi olmadığı kullanıcı tarafından teyit edilmeli ve manifestte kayıt altına alınmalı.
  - `audio/music/ink-pad-dmin.wav` ve `audio/sfx/*.wav` (tick, glass-tone, glass-slide, paper-slide, page-settle, deck-set-down, tag-split). Lisans ya da kaynak bilgisi manifestte yok.
  - Seslendirme (`audio/post/narration.wav`, ElevenLabs, script v3). Brief'e göre mevcut ve onaylı. Yeni çağrı yapılmadı.
  - Fontlar (IBM Plex Mono, Instrument Serif, Inter vb.). Klasörlerde OFL lisans dosyaları mevcut.
- Hiçbir hakkı VERIFIED olarak işaretlemedim. Doğrulama kullanıcıya ait.
- Rolex markası: Ekranda logo ya da ürün görseli yok, yalnız metinde nominatif kullanım var. Marka/endorsement riski düşük görünüyor.

## Değerlendiremediğim şeyler

- **Videoyu hareket halinde izlemedim, sesini duymadım.** Yalnız 20 durağan kareye ve QC JSON'una baktım. Şunları bu yüzden yargılayamıyorum:
  - geçişlerin (match cut, ışık geçişi, push-in, parallax) kalitesi ve ritmi;
  - metinlerin ekranda gerçek kalma süreleri ve kareler arasında kalan ~2,3 s'lik boşluklarda ne olduğu (örneğin uyarı ya da alıntı kartlarının tam süresi);
  - seslendirme ile ekrandaki rakamların senkronu (anlatım 42,8 s, video 45,5 s);
  - müzik/SFX dengesi, seslendirmenin anlaşılırlığı, ses kalitesi (yalnız ölçülen LUFS ve true peak değerlerini biliyorum);
  - kapak görseli (incelemedim).
- Ekrandaki iddiaların kaynaklarla yeniden doğrulamasını yapmadım. Önceki review dosyalarının ledger uyumu tespitine dayandım.

## Sonuç

Teknik olarak teslim edilebilir bir dosya var. Ancak brief'in temel şartı (gerçek materyal baskın katman) karşılanmıyor ve bu engel üç revizyon turunda da açık kaldı. Yayın kararı öncesinde kullanıcının ya gerçek, hakları temiz materyal sağlaması ya da bu soyut ışık plakası görünümünü bilinçli olarak kabul etmesi gerekiyor. Kabul edilirse en az şu düzeltmeler önerilir: ~23–29 s ve ~14–18 s'deki boş koyu bölümler, ~37,5 s'deki uyarının okunma süresi, ~30–35 s'de künye üzerindeki halka çakışması.
