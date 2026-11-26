---
production: gaming-gta6-living-world-001
channel: gaming-entertainment
written_by: sound-designer
written_at: 2026-11-26
stage: 14 (ses tarafı)
narration: audio/raw/narration-v4-elevenlabs-ivc-0.9x.wav (10:10, 1561 kelime; words.json)
cue_sheet: audio-cue-sheet.csv (29 ipucu)
---

# Ses planı — "What If GTA 6's World Doesn't Need You?"

## Yaklaşım
Anlatım öndedir; müzik yalnızca zemin ve bölüm sınırı işaretidir. Altı bölüm geçişinin hepsi aynı kuralla ayrılır: yatak kısa süre iner (sessizlik), kart boşluğunda tek bir kısa sting çalar, yatak aynı parçanın başından geri döner. Parça değiştirilmez. En güçlü anlar müzikle değil müziğin çekilmesiyle verilir: "anything?", "when you're not there", "Feel", "the one that pushes back on me", "Or a no."

Oyun görüntüleri sessiz B-roll'dür; oyun sesi, oyuncu tepkisi ya da konsol/oyun UI sesi kullanılmaz. Anlatım dosyasına dokunulmaz (kesme, boşluk uzatma, efekt yok); sessizlik satırları yalnız müziği kapatır.

## Kelime indeksi kuralları
- Satırlar `words.json` indeksine bağlıdır (0 tabanlı). Saniye yazılmaz; render zamanı `words.json`'dan hesaplar.
- `music`: `word_start` başında fade-in başlar, `word_end` bitişinde fade-out tamamlanır.
- `silence`: `word_start` başından `word_end` bitişine kadar müzik yatakları kapalıdır. Yatak `word_start` başında `fade_out_ms` ile iner, aralık bitince `fade_in_ms` ile döner (bu iki sütun silence satırında yatağın iniş ve dönüş süresidir). Ayrı yazılmış `sfx` satırları çalmaya devam eder.
- `sfx` stingleri: `word_start` bölümün ilk kelimesidir; sting o kelimeden hemen önce, kart boşluğunda çalar. Kart boşluğunun uzunluğunu kurgu belirler (storyboard ~2.5 sn).
- `gain_db`: anlatımın hedef seviyesine (−14 LUFS) göre dB. Müzik için `-18` = anlatımın 18 dB altı (~ −32 LUFS).

## Müzik
Tek müzik kaynağı kanal imza müziği ve kullanıcının seçeceği üç yatak yer tutucusudur. Yatak parçası önerilmedi; lisans kullanıcı seçince doldurulur.

| Varlık | Rol | Yer (kelime indeksi) | Düzey | Kaynak / lisans |
|---|---|---|---|---|
| BED_A | Gerilim / ambiyans, neredeyse duyulmaz | §1, 0–65 (C01). Opsiyonel geri dönüş: BAR klibi, 1212–1296 (C22) | −24 → −16 dB yükselir; C22: −20 | kullanıcı seçecek |
| BED_B | Soruşturma yatağı, döngü | §2–§7, 77–1204 (C04) | −18 dB | kullanıcı seçecek |
| BED_C | Çözülme, sıcak ve sakin | §8, 1297–1560 (C25, C27, C28) | −18 → −16 → −14 dB | kullanıcı seçecek |
| press-start-theory-theme.wav | Kanal imza müziği | S58 son kart, 1560 sonrası (C29) | −2 dB (anlatım yok) | kullanıcı üretimi (ElevenLabs); `media:audio/music/press-start-theory-theme.wav`; ticari kullanım kullanıcı sorumluluğunda (açık karar 21); atıf yok |

Yatak seçerken gereken özellikler (parça önerisi değildir):
- BED_A: en az 30 sn, düşük enerji, belirgin melodi ve vurgu yok.
- BED_B: en az 2 dk, ritmi sabit, melodisi geri planda. Her bölüm sonrası parça baştan başlar; en uzun aralık ~2 dk (§6), bu yüzden 2 dk'dan kısa parça döngüyle idare eder ama dikiş duyulursa kullanıcı yeni parça seçer.
- BED_C: en az 2 dk (§8 yaklaşık 1:50), yavaş ve sıcak; sonuna doğru büyümeye uygun.
- Hepsi kullanıcı seçtikten sonra aynı referans seviyeye normalize edilir (audio-post).

Kanal imza müziğinin yeri: yalnız son kart (S58), ~10 sn. Gerekçe: anlatım bittiğinde müziğin öne çıktığı tek an burası; imza müzik hem bitişin hem kanal kimliğinin işareti olur, §8'in yatağından ayrışır (BED_C son kelimede 2,5 sn'de çözülür, tema çapraz girer). Açılışta kullanılmaz: cold open sessiz ve çıplak kalmalı, kanca tema ile sulandırılmaz. Kesit: dosyanın doğal bir bitişi varsa son ~10 sn, yoksa ilk ~10 sn + 1,5 sn fade-out; kullanıcı dinleyip seçer (soru 1). 3:00'lik parçanın kalanı bu videoda kullanılmaz; döngü gerekmez.

Müzik hiç çalmayan yerler (bilinçli):
- 66 ("anything?") ve sonrasındaki boşluk (§1 sonu).
- 210–211: §2 sonu ("...when you're not there").
- 396–397: "Hold on to that word. Feel."
- 1205–1211 ve siyah: "the one that pushes back on me".
- 1296–1297 + ~1 sn: S48 sonu, §8 stingi öncesi.
- 1365–1367: "or a no."
- Altı bölüm geçişinin her birinde kısa dip (400 ms iniş, kart süresi kadar kapalı, 1500 ms dönüş).

Tasarım gereği yapılmayanlar (storyboard'daki bazı önerilerden bilinçli ayrılma): bölüm içinde müzik tonu/ritim değişimi (§5 oyunbaz, §6 "said"/"posted" ritmi, §7 karanlık yatak) yok, çünkü kullanıcı kararı parça değiştirmemek; küçük UI tıkları (S10, S17, S28, S29, S30), S39 ve S55 dipleri yok, çünkü iş görmüyor ya da ekrandaki animasyon zaten taşıyor; BAR flaşında müzik dipi (S15) yok, çünkü ~1 sn'lik flaş yatağı rahatsız etmez.

## SFX
Üç varlık, hepsi kısa. Hepsi için önce ücretsiz seçenek aranır; kaynak sayfası, lisans ve ticari kullanım kullanıcı seçince cue-sheet'e yazılır. Şu an lisans alanları "kullanıcı seçecek"tir.

| Varlık | Süre | Kullanım | Satırlar |
|---|---|---|---|
| STING_TITLE | ~2 sn | S03 başlık kartı (alçak vuruş + havadar yükselen) | C03 |
| STING_SECTION | ~1,5 sn, aynı aileden | §3–§8 bölüm kartları (6 kart). §2 kartı ayrı sting almaz; STING_TITLE kuyruğu karta taşar | C06, C11, C14, C17, C20, C24 |
| HIT_LOW | ~0,3 sn | S16 üç vuruş, S31 "A CAST" dönüşü, S42 kaynak damgaları (5, −14 dB) | C07, C08, C09, C15, C18 |

Ücretsiz alternatifler: kanal temasından kısa kesit (kullanıcının kendi üretimi; sting ailesini marka sesiyle aynı yapar), ticari kullanıma açık CC0 kütüphane vuruşları. Oyundan, konsoldan ya da yayıncıdan alınmış ses kullanılmaz; "birebir konsol sesi" taklidi de yapılmaz.

## Ducking
- Yataklar anlatım altında statik −18 dB'dedir (varsayılan). Ek sidechain gerekmez; sabit seviye yeterlidir. Sidechain uygulanırsa: anlatım başlayınca 80 ms attack, bitince 600 ms release, hedef −18 dB.
- Tek istisna: BED_C S54'ten itibaren −16, S56–S57'de −14 dB'e çıkar. Gerekçe: sonuç bölümü yavaşça büyüsün. Müzik yine anlatımın 14 dB altındadır.
- Stingler ve vuruşlar kendi `gain_db` değerleriyle çalar; kuyrukları anlatım üstüne taşarsa −18 dB'e iner.
- Anlatım −14 LUFS (audio-post). Yataklar −18 dB'de olduğu için toplam seviyeyi ihmal edilebilir artırır; son kartta tema anlatım yokken −2 dB'de, yani anlatımdan yüksek olmayacak biçimde çalar.

## Ücretli öneriler
Hiçbir servis çağrılmadı. İsteğe bağlı, kullanıcı onayı gerektirir: ElevenLabs SFX ile üç istem (her biri en fazla 2 varyant, yaklaşık 6 üretim; kredi maliyeti [belirsiz], planın tarifesine bağlı):
1. STING_TITLE: "low cinematic impact with an airy rising swell, 2 seconds, mysterious, no melody, no vocals"
2. STING_SECTION: "short low impact with a soft airy tail, 1.5 seconds, same family as the title sting, no melody"
3. HIT_LOW: "single dry low thud, 0.3 seconds, no reverb tail"

Ücretsiz alternatif hepsi için: temadan kesit ya da CC0 kütüphane (cue-sheet notlarında). Seçilmezse bu videoda SFX'siz de çalışır (yalnız yatak dipleri ve sessizlik kalır); kayıp küçüktür.
cue-sheet'te `paid=elevenlabs` yalnız bu üç varlığın satırlarındadır (12 satır).

## Teslim notları
- Render şu an müzik/SFX katmanını uygulamıyor (`docs/edit-plan.md`). Bu plan kayda geçer; uygulaması ayrı iş olarak bekliyor. Yatak parçaları seçilmeden de uygulanabilirliği: C29 (tema) ve sting satırları ancak dosya olunca.
- Yer tutucu satırlar (C01, C03, C04, C06–C09, C11, C14, C15, C17, C18, C20, C22, C24, C25, C27, C28) dosya seçilene kadar `cs` doğrulamasında "dosya yok" verir; beklenen durum.
- Bölüm kartı başlıklarının seçimi bu planı etkilemez; word_start indeksleri kart başlığına değil bölümün ilk kelimesine bağlıdır.

## Kullanıcıya sorular
1. **Tema kesiti (S58):** parçanın son ~10 sn'si mi (doğal bitiş varsa), ilk ~10 sn'si mi? Dinleyip seçer misin?
2. **SFX kaynağı:** üç sting/vuruş için ElevenLabs'te üç istem mi üretirsin, yoksa tema kesiti ve CC0 kütüphane mi?
3. **BED_A'nın dönüşü (C22):** BAR klibi ve dondurma sırasında §1 gerilim yatağı geri gelsin mi (açılışla bağ), yoksa klip tamamen sessiz mi kalsın? Cevap "sessiz" ise C22 silinir.

## EP notu · G4 revizyon 3 (2026-11-26)
- **Lisans:** kullanıcı: "Müziklerin hepsi free ve atıfsız" (2026-11-26). Kullanılan müzik dosyaları ücretsizdir ve atıf gerektirmez; cue-sheet'teki "kullanıcı seçecek" lisans alanlarının yerine bu kayıt geçer. Açık karar 21 gereği hak sorumluluğu kullanıcıdadır.
- **Kapanış (kullanıcı madde 10):** tema (C29) artık son kelimeden sonra değil, "Red Dead 2 set the bar…" (1537 start) ile kısık girer: `in 162`, −22 dB, fade-in 1500 ms. İkinci cümlede (1546 start) 2 sn'de −14 dB'e, anlatım bitince (1560 end) 1.5 sn'de −2 dB'e çıkar (`gain_ramps`). Dosyanın ana gövdesi logo kartı girerken doruğa ulaşır, sönüşü kartın altında kalır. C27 yatağı tema girişinde fade ile biter (süre 71.12 sn). Render için güncel değerler `edit-plan.json`'dadır; cue-sheet'teki C29 satırı (1560 end, −2 dB, 600 ms) eskidir.
