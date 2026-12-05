TEST RENDER — YAYINLANABİLİR DEĞİL: yaratıcı QC başarısız

# cc-shrinkflation-001 v3 — son not (kullanıcı için)

**Kısa hüküm:** Bu bir **test render**, yayınlanabilir bir sonuç değildir. Teknik render ve pipeline'ın yaratıcı QC'si geçti, gerekli materyal "ok" görünüyor. Ama `publishable: false`. İnsan incelemesi bekliyor, geçici materyal slotları (n5, n6, n7) kayıtlı ve kullanılan bütün görseller hâlâ PENDING RIGHTS REVIEW durumunda. Benim kare şeridine bakarak verdiğim karar **revise**. Anlatı kurgusu sağlam, oranlar dürüst. Yine de aşağıda zamanlarıyla yazdığım küçük ama görünür kusurlar duruyor. Ayrıca açılışın ~16 saniyesi aynı kilitli raf kompozisyonunda geçiyor ve onaylı referanslara göre daha düz bir "bulanık fotoğraf + grafik" hissi veriyor.

judged from frame strips, not watched at normal speed; audio not listened to

Not: `/review/sheet.jpg` 37,2 sn'den 20 eşit aralıklı kare içeriyor (~1,86 sn arayla). Aşağıdaki zamanlar bu örneklemeden çıkarıldı, ±1 sn kabul edin.

---

## 1. Ölçülen bulgular (qc.json, outcome.json, kontrol edilebilir veriler)

- **Teknik QC (`qc.json`):** `passed: true`, `failures: []`. Süre 37,2 sn, 1080×1920, 30 fps, h264 yuv420p bt709. Ses aac 48 kHz stereo. Loudness −14 LUFS, true peak −1,5 dBTP. Siyah kare yok.
- **Süre tutarlılığı:** `scenes.json`'a göre v3 anlatım 35,155 sn ve ardından 2 sn kapanış geliyor, toplam ≈37,16 sn. Bu, probe'daki 37,2 sn ile uyuşuyor. Bundle'da v2 ses dosyaları da var (`script.v2-elevenlabs`, `audio/post/narration.wav`). Render'da gerçekten v3 sesin kullanıldığını dinlemeden doğrulayamadım.
- **`outcome.json`:** technical_render `passed`, creative_qc `passed`, required_material `ok`, human_review `pending`, **publishable `false`**, temporary_material `["n5","n6","n7"]`.
- **Geçici materyal (açıkça):**
  - `n5` (raf kenarı / fiyat rayı): slotun `src`'si null, `temp: true`. Yerine gerçek n4 ray kırpımı kullanılıyor (S01–S04, S06, S09). Manifestte `procedural_placeholder`, used=yes, temp=yes.
  - `n6` (NIST birim fiyat rehberi): manifestte S04 için `procedural_placeholder` used=yes, temp=yes. `assets.md` ve `scenes.json` ise n6'nın 2. turda düşürüldüğünü ve kullanılmadığını söylüyor. **Bu bir kayıt çelişkisi.** Manifest satırı düzeltilmeli ya da S04'te placeholder'ın gerçekten ne olduğu kontrol edilmeli.
  - `n7` (hareketli market koridoru videosu): slotun `src`'si null, `temp: true`. S06 zemini olarak gerçek n3'ün yeniden kırpımı kullanılıyor. Alınan iki n7 videosu (Science Nation, American Thrift) reddedildi ve kullanılmadı. S06 bu yüzden hareketli video değil, durağan fotoğraf.
- **Hak doğrulaması bekleyen varlıklar (`asset-manifest.csv`, hepsi PENDING RIGHTS REVIEW, hiçbiri VERIFIED değil):**
  | Varlık | Kullanım | Lisans | Not |
  |---|---|---|---|
  | n1 ONS Newport (M J Roscoe) | S08 sağ yarı | CC BY-SA 2.0 | Atıf ve share-alike yükümlülüğü var |
  | n2 Postal Square Building (AgnosticPreachersKid) | S07 pan, S08 sol yarı | CC BY-SA 3.0 | Atıf ve share-alike var. Altyazı "2008" taşımalı, "current HQ" dememeli |
  | n3 Harris Teeter koridoru (Pokemonprime) | S01–S04, S06, S09 | CC BY 4.0 | Markaların okunmaz kalması gerekiyor |
  | n4 market dondurucu (Nielsoncaetanosalmeron) | S05 tam kadraj + ray kırpımı | CC BY 4.0 | "Representative photo" etiketli |
  | n5 / n6 / n7 dosyaları | kullanılmadı | CC BY-SA 4.0 / PD / CC0, PD | Slot doldurulursa ayrıca hak incelemesi gerekir |
- **Önceki inceleme (review-3) açık maddeleri:** S07'de taşıyıcılar küçük ve ince cetvel çizgisi G1'in üstüne düşüyor (orta). S03 odometrede yarım glif (düşük). Yazar adı "Çakir" mi "Çakır" mı, kaynaktan doğrulanmalı (düşük). S07'de kırmızı trafik ışığı ve turuncu tabela göz çekiyor (düşük). S08'de 2,6 sn'de çok fazla okunacak metin var (düşük). Sheet'te bunların hiçbirinin düzeltildiğine dair iz yok.

## 2. Yaratıcı gözlem (kriter numaralarıyla, kendi yargım)

Referans karşılaştırması: proto-ref ve CC-009 V4'te keskin, gerçek bir kahraman nesne var (saat) ve sahneden sahneye mekân değişiyor (siyah stüdyo → mağaza → kâğıt → beyaz masa). v3'te kahraman düz vektör bir ambalaj (P1). Bu, yanlış ürün kimliğinden kaçınmak için bilinçli bir seçim. Sonuç olarak 20 karenin ~14'ü aynı bulanık raf ve aynı alt şerit düzeninde.

- **Kriter 1 (slayt / Ken Burns / infografik), sınırda.** Fotoğraflar düz yerleştirilmemiş: ön plan rayı, taşıyıcılar ve odak geçişleri var. Ama ~0–16 sn (S01–S04) kilitli kamerada, bulanık bir koridor önünde vektör paket ve çubuk grafik olarak akıyor. Kullanıcının reddettiği "animasyonlu Instagram postu / infografik" hissine en yakın bölüm burası. Hareket esas olarak grafik olaylardan geliyor. S03'teki 40 px duvar kayması sheet'te neredeyse fark edilmiyor.
- **Kriter 2 (tek hareket dili):** vurulmuyor. #7, #26, #36f, #36b, #16, #18, sert kesmeler ve geri çekilme planlanmış. Ancak bunların çoğu örnek karelerin arasına düşüyor ve şeritte görünmüyor.
- **Kriter 3 (süs geçiş):** şeritten bakınca vurulmuyor. Geçişler nesne motivasyonlu planlanmış: G1 boşluğu dondurucuya açılıyor, etiket kâğıdı binaya dönüşüyor.
- **Kriter 4 (kavram yalnız metin kartında):** vurulmuyor. Kayıp, gram başı asimetri ve "aynı $4" rafta nesne olarak sahneleniyor.
- **Kriter 5 (senkron):** örnek karelerde geç kalan bir sayı ya da etiket yok. Ara karelerdeki kelime kilidini doğrulayamadım.
- **Kriter 6 (kompozisyon), vuruluyor (hafif-orta):**
  - **~3,7 sn:** koridor düzleminin üst kısmında sert kenarlı, daha keskin bir dikdörtgen görünüyor ve rayın altında içi boş siyah bir şerit var (#7 düşüşü / şerit yükselişi ortası). Durağan karede bu bir compositing dikişi gibi okunuyor.
  - **~9,3 sn:** odometrede "4⁹0 g" yazıyor, yarım glif kahraman rakamın taban çizgisinin altına taşıyor.
  - **~18,6 sn (S05 girişi):** kadrajın sol üçte birinde büyük, bulanık bej bir cam/çerçeve paneli var ve dondurucu tamamen yumuşak. "Representative photo" çipi bu bulanıklıkta tek başına yüzüyor. Bu kare bir an "odak kaçmış" gibi okunuyor.
  - **~27,9–29,8 sn (S07):** P1 ve T1 bina önünde çok küçük, sol alt çeyrekte duruyor. Cetvel çizgisi G1'i ikiye bölüyor ve G1 "+" gibi okunuyor. Bu, review-3'teki orta maddenin devamı.
- **Kriter 7 (dürüstlük):** vurulmuyor. Örnek rakamlar her karede ILLUSTRATIVE etiketli. 400→360 g = −%10 ve 4/3,6−1 ≈ +%11,1. Çubuk oranı review-3 ölçümüyle tutarlı. Çalışma kapsamı ve "Representative photo" yazıyor. Açık nokta yazar adının yazımı (Çakir/Çakır).
- **Kriter 8 (CC-009 şablon kopyası):** vurulmuyor. Nesneler ve sıra bu hikâyenin argümanını izliyor. S08'deki "damga" fikri CC-009'u hatırlatıyor ama burada anlatı gereği var (istatistik kurumunun hükmü).
- **Kriter 9 (sinematik = doku):** karanlık ya da grain yok, gündüz ve gerçek mekân kullanılmış, yani vurulmuyor. Ancak hareketli gerçek görüntü (n7) yok. Tek gerçek "olay" fotoğraflar arası geçişler. V4'teki zenginliğe göre en büyük fark bu.

## 3. Kalan görsel ve okuma süresi riskleri (zamanlı)

- ~3,7 sn: sert kenarlı düzlem dikişi ve boş siyah şerit (yukarıda).
- ~9,3 sn: odometre glif taşması.
- ~16,7 sn: "−10% in the pack" ve "≈ +11% per gram" iki satır olarak, iki çubukla birlikte S04'te ~3,8 sn ekranda kalıyor. Muhtemelen yeterli, ama gram başı satırı 14,76 sn'de geliyor ve okumaya ~2 sn kalıyor.
- ~18,6–22,7 sn (S05): beş metin öğesi var (Chicago kapsamı, çalışma, iki tepki çipi, temsilî fotoğraf ve kredi). Kredi satırları düşük kontrastlı ve küçük.
- ~27,9–29,8 sn (S07): küçük taşıyıcılar, G1 okunmuyor, kırmızı trafik ışığı göz çekiyor.
- ~30,5–33,2 sn (S08): ~2,6 sn'de başlık, iki yarı etiketi, damga, kaynak satırı ve iki kredi var. Okuma süresi için en riskli an bu.
- ~33,5 sn: "Same $4. Fewer bites." net ve tek odaklı. Güçlü kare.

## 4. Değerlendiremediklerim

- Videoyu normal hızda izlemedim. Hareket akıcılığını, easing'i, #7, #36f, #16, #18 ve #36b geçişlerinin gerçek görünümünü ve S01 yerleşmesini göremedim.
- Sesi dinlemedim. Seslendirmenin v3 kaydı olup olmadığını, kelime-kare senkronunu, müzik ducking'ini ve SFX'i değerlendiremedim.
- Telefonda gerçek boyuttaki okunurluğu ve hakların hukuki durumunu değerlendiremedim.

## 5. Sonraki adım önerisi

S07 taşıyıcı ölçeği ve G1 çizgisi düzeltilmeli, odometre hücresine maskeleme eklenmeli, ~3,7 sn'deki düzlem kenarı kontrol edilmeli ve S08 kredileri geciktirilmeli. Manifestteki n6 çelişkisi giderilmeli. Mümkünse S06 için hakları temiz, hareketli gerçek bir koridor çekimi (n7) bulunmalı. Hak doğrulaması ve yayın kararı kullanıcıya ait. Bu belge bir onay değildir.
