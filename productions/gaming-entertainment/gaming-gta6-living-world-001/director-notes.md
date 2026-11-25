---
script: script.v4.md
script_sha256: e1d9036ddf641606ba8925bc93c5dcfa5a0d7bff2bcc6d2a33bf5e2b5ea8797b
production: gaming-gta6-living-world-001
channel: gaming-entertainment
written_by: creative-director
written_at: 2026-11-25
stages: "9 (creative direction) · 10 (storyboard) · 11 (shot list)"
---

# Yönetmen notları — "What If GTA 6's World Doesn't Need You?"

Girdi: G2'de onaylı `script.v4.md` (sha256 yukarıda). Anlatım metni değişmez; storyboard'da aynen alıntılanır. Bu dosya senaryonun `[VISUAL: …]` notlarını görsel plana çevirir. Klip içeriği anlatıya bağlanmaz.

## Bölüm başlıkları
Her bölüm için bir öneri ve bir alternatif. Başlıklar konuya dönüktür. Aynı adlar bölüm kartında (`RetroTitleCard` + kısa SFX) ve YouTube bölümlerinde kullanılır. Cold open'ın kartı yok, YouTube bölüm adı var. **Seçimi kullanıcı yapar**; başlık değişikliği senaryo sürümünü değiştirmez.

| § | Bölüm (senaryo) | Öneri | Alternatif | YouTube damgası (tahmini) |
|---|---|---|---|---|
| 1 | Cold open (kart yok) | Through the Scope | Before Anyone Looked | 0:00 |
| 2 | Context | Welcome to Vice City | Vice City by the Numbers | ~0:33 |
| 3 | Thesis | Who Lives When You Look Away? | Two Leads and a Cast | ~1:29 |
| 4 | Two people | Jason and Lucia, Off-Screen | When You Switch Away | ~2:16 |
| 5 | A cast | The Cast Rockstar Built | Faces, Moves and Lines | ~3:49 |
| 6 | A world | From Red Dead to Vice City | Staged or Spontaneous? | ~5:29 |
| 7 | The case against | Open 24 Hours | The NPC at the Bar | ~7:26 |
| 8 | Conclusion | Built to Feel Alive | A City on Top of Red Dead | ~8:54 |

Notlar:
- Senaryodaki genel çalışma adları kullanılmadı: "The Question", "The Case Against", "The Verdict". "Believe It" de kullanılmadı, çünkü artık hiçbir anlatım satırını yansıtmıyor. "Cold Open" da bir yapı adıdır, onun yerine "Before Anyone Looked" yazıldı.
- Başlıklar ekran metnidir, bu yüzden ledger yasaklarına uyar: noticed, remember, memory, grudge, nemesis yok. Dünyanın sensiz yaşadığını ima eden ad da yok.
  - "Who Lives When You Look Away?" bir sorudur. Cevabı §8'de açık kalır (C15, C25).
  - "Jason and Lucia, Off-Screen" rutini olgu gibi kurmaz, konuyu adlandırır (C68).
  - "Built to Feel Alive" bir algı hedefidir, simülasyon iddiası değildir (C11 "feel believable", C7 "feel unique"). Kapanıştaki "feel" satırını karşılar.
- Damgalar 150 wpm anlatım tahminidir. Kart başına yaklaşık 2–3 sn kayar. Kesin zaman kayıttan sonra `words.json`'dan gelir.

## Ton ve tempo
Sinematik ve meraklı bir dedektif tonu. Sahneyi oyun görüntüsü taşır, retro dil yalnız kartlarda ve küçük etiketlerde vurgu olarak kalır. Ritim E2-b'ye uyar: kanca ve kanıt bölümlerinde (§1–§7) görüntü ya da kart değişimi yaklaşık 1.5–3 sn'de bir, sonuçta (§8, "Maybe 'doesn't need you'…" satırından sonra) 5–8 sn'lik sakin çekimler.

Elde az oyun görüntüsü var (aşağıdaki kapsama tablosu). Bu yüzden kanıt bölümlerinde ritmi görüntü kesmeleri değil, kaynak kartlarının girip çıkması taşır. Bu bir gözlemdir, E2 seçimini değiştirmez. Kullanıcı `EDIT_STYLE.md` §E2 notundaki "ilk storyboard'da yeniden bakılır" maddesi için bunu değerlendirebilir.

## Görsel dil
Kaynak: `EDIT_STYLE.md` "Sabit" bölümü ve "Geçici seçim" (E1-b, E2-b, E3-b, E4-a), `BRANDING.md` "Geçici seçim" (B1 G-C, B2 F-1, B3 U-3, B4 Press Start Theory), `brand-tokens.json` ve `gaming-retro-cinematic` skill'i. Hepsi seçildi ve kullanıcı onayladı. Bu dosya yeni marka kararı almaz.

- **Palet (G-C):** arka plan `#0A0A0A`, metin `#F2F0EB`, soluk `#8A8780`, sinyal `#E23D2E`. Sinyal rengi yalnız büyük öğede, çizgide ve ikonda kullanılır, küçük metinde kullanılmaz. Değerler kodda yazılmaz, `brand-tokens.json`'dan gelir.
- **Yazı (F-1):** başlık ve vuruş kelimeleri Bebas Neue, kaynak kartı ve gövde Inter, kısa HUD etiketleri Press Start 2P (ör. "NPC", "SAID"). Uzun metin piksel yazıyla yazılmaz.
  - Yazı tipi dosyaları repoda henüz yok. O zamana kadar render sistem yazı tipine düşer (`BRANDING.md`).
- **UI (U-3, Sinematik Minimal):** kartlar film jeneriği gibi sade ve bol boşluklu. Retro yalnız ikon ve küçük etiketlerde. Hiçbir oyunun, konsolun ya da yayıncının menüsü, HUD'u, logosu ya da ikonik sesi kopyalanmaz. Dürbün, nişangâh ya da GTA arayüzü taklidi yapılmaz.
- **Çerçeve (E1-b):** 16:9 tuval.
  - **Letterbox 2.39:1** (1920×1080'de üst ve alt 138 px) şuralarda: S40 B-roll'ü, iki resmi görsel, N1, N2.
  - **Tam kare** şuralarda: retro kartlar (bölüm kartları, üç yığın panosu, sayaç, zaman çizgisi, terim kartı, tam kare kaynak kartları, son kart).
  - **Letterbox yok** şuralarda: iki Reddit klibi. Kaynak satırı ve görüntü kırpılmasın diye tam görünür kalırlar. En-boy oranı bilinmiyor; bkz. Açık sorular.
- **Altyazı (E3-b):** `CaptionTrack`, sade, kelime vurgusu yok, bütün anlatım boyunca. Letterbox varken altyazı alt çubuğun içinde durur. Tek istisna: son satır metin kartı olarak verildiği anda altyazı gizlenir (S57), böylece aynı metin iki kez görünmez.
- **Geçiş (E4-a):** düz kesme varsayılandır. Retro geçiş yalnız bölüm kartlarının giriş ve çıkışında kullanılır. Gerekçeli iki istisna var:
  - S03'te başlık kartı resmi kapak görselinde yavaş push-in yapar (senaryo).
  - S48'de bar klibinin son karesi dondurulur ve siyaha kararır (senaryo: bölüm açık bir soruyla biter).
- **Grain:** `GrainOverlay` bütün videoda düşük yoğunlukta. Kartlarda ve durağan görsellerde düz yüzeyi kırar. Görüntüyü bozacak yoğunlukta olmaz.
- **Kaynak satırı:** her dış görüntünün atıf satırı `FootageFrame` bindirmesiyle verilir. Metni EP `cs manifest attribution` ile manifestten verir, kodda elle yazılmaz. Yerleşim:
  - letterbox varken üst çubuğun içinde, sol üstte;
  - letterbox yokken sol üstte, soluk metin ve hafif koyu zemin üzerinde.
  - Altyazıyla çakışmaz.
- **Kaynak kartları:** tırnak işareti yoktur. Tek kopya kuralı gereği (IGN ve NYT) ve WebFetch çıkarımı uyarısı gereği (LOVE, VICE, incelemeler) bir insan ilgili sayfayı açıp kontrol edene kadar ekranda hiçbir alıntı tırnak içinde gösterilmez. Kart metinleri ledger sınırlarını aşmaz:
  - C28 her yerde "whole game" ile verilir, "NPC animations" denmez;
  - C19 "one Kotaku reviewer's count" ile verilir.
- **Oyun görüntüsü:** hepsi sessiz B-roll (S40, N1, N2, iki Reddit klibi), oyun sesi kapalı. Storyboard klibin içeriğini anlatmaz. Klip hiçbir anlatım satırının kanıtı ya da örneği gibi sunulmaz. Vurgu (zoom, ağır çekim, işaretleme) yoktur.
- **Resmi görseller:** iki JPG "oyun içi" gibi sunulmaz. Atıf satırında resmi görsel olduğu yazar; istenen metin "Açık sorular" bölümünde.

### Grafik envanteri

**Pilot bileşenleri (`gaming-retro-cinematic`):**

| Bileşen | Kullanıldığı yer |
|---|---|
| `RetroTitleCard` | 7 bölüm kartı (S04, S13, S18, S25, S33, S43, S49). Tam kare, Bebas Neue başlık. Press Start 2P etiketi isteğe bağlı, ör. "PART 2"; karar EP'nin |
| `FootageFrame` | Her dış görüntünün atıf bindirmesi (saydam, video içermez) |
| `CaptionTrack` | Bütün anlatım |
| `GrainOverlay` | Bütün video, düşük yoğunluk |
| `EvidenceLabel` | **Kullanılmıyor.** Senaryonun ekran grameri ledger'ın beş etiketi değil, SAID · SEEN · CAN'T PROVE. Bu üçü `EvidenceLabel`'ın sabit etiket kümesine sığmaz. Kullanılmadığı için motion-graphics'in onu yazması gerekmez (plan §6: storyboard'da geçmeyen yazılmaz) |

**Pilot listesi dışında kalan grafik ihtiyaçları (karar bekliyor: EP).** Bunlar işlevle tarif edildi, bileşen adı verilmedi. Hangilerinin yeni bileşen olacağına, hangilerinin bir bileşenin varyantı olacağına EP karar verir. Hepsinde metin EP'den `inputProps` ile gelir; dış görüntü Remotion'a girmez.

| # | İhtiyaç | Kullanıldığı sahne |
|---|---|---|
| G1 | **Kaynak kartı:** ad · kuruluş · zaman etiketi ("before launch", "review copy, before release", "read via a republished copy"). Inter gövde, Bebas ad, isteğe bağlı kısa Press Start 2P etiketi. Tırnaksız. Bindirme (saydam) ve tam kare olmak üzere iki biçim. Daktilo açılışı da bir varyant (S29) | S05–S07, S09, S11, S20, S22–S23, S26–S30, S34–S37, S39, S41, S45–S46, S54–S55 |
| G2 | **Üç yığın panosu:** SAID · SEEN · CAN'T PROVE. Sütunlar adı söylendikçe yanar. Sütunlara tek satırlık metin eklenebilir. Tam kare | S17, S37–S38, S40, S50–S52 |
| G3 | **Başlık vuruşları:** tek kelime ya da kısa öbek, Bebas Neue, tam kare ya da görüntü üstünde. Örnekler: "TWO PEOPLE / A CAST / A WORLD", "FEEL". `RetroTitleCard`'ın etiketsiz varyantı olabilir | S16, S21, S31 |
| G4 | **Sayı sayacı:** "GTA V 55,000 · RDR2 300,000 · GTA VI 600,000+" yükselerek sayar. Dipnot: "animations across the whole game · Rockstar via The New York Times · read via a republished copy". Tam kare | S28 (S54'te kısa dönüş) |
| G5 | **Kaynak zaman çizgisi:** geliştirici kaynakları "published before launch" damgasıyla, "launch · Nov 19, 2026" işaretiyle. Sonra "reviews · from review copies, before release" bölmesi. Tam kare | S42, S45 (kısa), S55 |
| G6 | **Soy hattı:** "Red Dead Redemption 2 (2018) → GTA VI (2026)". İnce yatay bir "çıta" çizgisi sinyal renginde. Bindirme | S34–S36 |
| G7 | **24 saat halkası:** resmi rooftop görselinin üstünde ince halka. Etiket: "said · Rob Nelson via IGN · before launch". Saydam bindirme | S20–S21 |
| G8 | **Bölünmüş inceleme kartları:** sol "keeps living their life · But Why Tho?" ve "literal daily routine · Gfinity", sağ "never really in the middle of doing things · TheSixthAxis". Bindirme | S22–S23 |
| G9 | **Terim kartı:** küçük Press Start 2P "NPC" etiketi ve Inter "non-player character". Tam kare | S10 |
| G10 | **Video başlık kartı:** "What If GTA 6's World Doesn't Need You?" saydam zeminde. Resmi kapak görselinin üstüne montajda yerleşir. `RetroTitleCard`'ın saydam varyantı olabilir | S03 (S57'de soru kartı olarak dönüşü isteğe bağlı; bkz. Açık sorular) |
| G11 | **Kapanış satırı kartı:** son anlatım satırı, Bebas/Inter, saydam zeminde | S57 |
| G12 | **Son kart:** "Press Start Theory" düz metin (logo ve wordmark yok, skill'e göre başlık yazı tipiyle). Geri kalan içerik karar bekliyor | S58 |

Montaj niyeti (Remotion değil): durağan görsellerde push-in, arka plan defocus'u, N2'de altyazı kırpma ya da bulanıklaştırma, bar klibinde son kare dondurma ve kararma, döngü. Bunlar `cs render`/montaj adımında yapılır. Bu adımların bir kısmı henüz yazılmadı (bkz. Açık sorular).

## Açılış (ilk 10 sn)
- **0:00:** siyah giriş yok, doğrudan dürbün klibi [rdm0jctr1p2i1]. Sessiz, tam kare, letterbox yok. Klip aralığını EP seçer.
- **İlk kareden itibaren** sol üstte kaynak satırı: "u/newmaker--- · r/GTA6unmoderated · Nov 2026". Altta sade altyazı.
- **Anlatım:** "Right after GTA 6 came out, one player posted a clip of a pedestrian they'd been watching through a scope running straight at them. Not away from them. At them."
- **Ses:** müzik yok ya da çok alçak, gergin bir ambiyans; sound-designer ayrıntılandırır.
- **Yok:** zoom, ağır çekim, klibe eklenmiş işaret ya da yorum yazısı.
- **İlk kart:** ilk 30 sn'de kart yok. Video başlık kartı yaklaşık 0:27'de, "What if GTA 6's world doesn't need you at all?" satırında gelir.

## Kapsama tablosu (anlatım süresi ve eldeki görüntü)
Süreler 150 wpm tahminidir.

| Bölüm | Anlatım | Eldeki görüntü | Açığı ne kapatıyor |
|---|---|---|---|
| §1 | ~31 sn | dürbün klibi 61 sn + kapak görseli | açık yok |
| §2 | ~54 sn | S40 24:35–25:15 (40 sn) | S10 tam kare terim kartı (~5 sn). Kalan ~9 sn için S40 aralığı döngüye alınır (kullanıcı döngüye izin verdi) ya da 25:25'e kadar uzatılır (EP seçer) |
| §3 | ~44 sn | S40 31:00–31:24 (24 sn) + bar klibinden ~1 sn | S16 ve S17 tam kare kartlar (~11 sn). Kalan ~8 sn için 31:00–31:24 döngüsü |
| §4 | ~91 sn | rooftop görseli (durağan) + S40 8:20–8:30 (~4 sn) | uzun bölüm tek durağan görsele dayanıyor. Ritmi push-in, halka ve inceleme kartları taşır. Risk: görsel yorgunluk (Riskler) |
| §5 | ~97 sn | S40 25:15–25:55 (40 sn) + N1 0:00–0:15 (15 sn) | S28 sayaç (~17 sn) ve S30 tam kare bilgi kartı (~19 sn). Kalan ~6 sn döngü |
| §6 | ~118 sn | S40 25:55–26:40 (45 sn) + dürbün klibi ~4 sn + N2 0:00–0:10 (10 sn, isteğe bağlı) | S38–S40 ve S42 tam kare kartlar (pano, metin kartları, zaman çizgisi; ~50 sn). Kalan ~9 sn için S40 25:55–26:40 döngüsü |
| §7, bar öncesi | ~50 sn | S40 31:00–31:24 (24 sn) | S45'te zaman çizgisinin kısa dönüşü ve tam kare kartlar (~10 sn), S47'de ~2 sn siyah (`color`). Kalan ~14 sn için 31:00–31:24 döngüsü ya da S40 24:35–25:55'ten bir alt aralık (EP seçer) |
| §7, bar klibi | ~34 sn | bar klibi 21 sn | son karede dondurma ~13–14 sn (senaryo: son kare dondurulur, siyaha kararır) |
| §8 | ~106 sn | dürbün klibinden tek kare + S40 24:35–25:55 (80 sn) + kapak görseli | S50–S52 pano (~33 sn), S54–S55 hızlı kartlar. S40 aralığı yeterli |

## Riskler
**Dış görüntüye bağımlı sahneler ve yedekleri.** Bütün dosyalar kullanıcıda, `needs_external: yes` satırı yok. Yedek, dosya montaja giremezse kullanılacak biçimdir.

| Görüntü | Sahneler | Yedek (`own`/`color`) |
|---|---|---|
| Dürbün klibi [rdm0jctr1p2i1] | S01–S02, S38, S53 | `own`: tam kare kaynak kartı ("One player's clip" + birebir kaynak satırı) G-C zemin üzerinde. Nişangâh ya da dürbün grafiği çizilmez (oyun arayüzü taklidi olur) |
| Bar klibi [1ug0abawoe3i1] | S15 (~1 sn), S47–S48 | `own`: tam kare kaynak kartı ("One player's clip" + "u/Ember57 · r/GTA6 · Nov 23, 2026"). S48'in sonunda `color` siyaha kararma |
| Official_Cover_Art_landscape.jpg | S03, S57 | `color` `#0A0A0A` üstünde video başlık kartı (G10) ve kapanış satırı kartı (G11) |
| Jason_Lucia_Rooftop_With_Logos_landscape.jpg | S19–S24 | `own`: tam kare 24 saat halkası (G7) ve inceleme kartları (G8), `color` zemin |
| S40 24:35–26:40 | S05–S12, S26–S27, S29, S32, S34–S37, S54–S57 | `own`: aynı kaynak kartları tam kare, G-C zemin ve `GrainOverlay` ile |
| S40 31:00–31:24 | S14–S15, S44–S47 | aynı (`own` tam kare kartlar) |
| S40 8:20–8:30 | S24 (son ~4 sn) | rooftop görselinde kal ya da `color` |
| N1 0:00–0:15 | S29 | S40 25:15–25:55 ya da `own` daktilo kartı tam kare |
| N2 0:00–0:10 (isteğe bağlı) | S41 | `own` Hynd kartı tam kare, baştan sona |

**Diğer riskler:**
- **§4 tek durağan görsel (~91 sn):** izleyici yorgunluğu riski. Rooftop görseli tek başına anlatımın Jason ve Lucia'nın rutinini gösterdiği izlenimini vermemeli. Bu yüzden "official artwork" atıf satırı bölüm boyunca görünür kalır. Senaryo da bu bölümde oynanış görüntüsü kullanmıyor: hiçbir klip bir karakter değişimi ya da rutin göstermiyor.
- **N2'nin Hynd satırının altında kullanılması (S41, isteğe bağlı):** "blur the lines between the ambient world and scripted content" satırının altında bir NPC karşılaşması dönerse izleyici klibi bu satırın örneği sanabilir. Bunu azaltmak için N2 yalnız "Now for Hynd's one more line." ve Hynd kartının girişinde (~6–8 sn) döner. "So if you can't tell which of these moments was planned…" satırından önce tam kare karta kesilir. EP risk görürse N2 hiç kullanılmaz; yedeği hazır.
- **Bar klibinde uzun dondurma (S48, ~13–14 sn):** senaryonun tasarımı. EP uzun bulursa alternatif: dondurma ~6 sn, ardından son soru `color` siyah üstünde altyazıyla.
- **N2 altyazısı:** kullanıcı kararıyla küfürlü ekran altyazısı kırpılır ya da bulanıklaştırılır. 2.39:1 letterbox'ın alt çubuğu (138 px) altyazı alanını örtüyorsa ek işlem gerekmeyebilir. Bu, karede kontrol edilir.
- **S40'ta HUD:** 31:00–31:24 aralığında mini harita görünür; letterbox bir kısmını örtebilir. 24:35–25:55 aralığında mini harita yok. 8:20–8:30 aralığında ekranda altyazı ya da etkileşim istemi olup olmadığı karede kontrol edilmeli; varsa aralık daraltılır.
- **Montaj altyapısı:** atıf bindirmesini klibin üstüne yerleştiren `cs` adımı, durağan görsel push-in'i, defocus, dondurma ve bulanıklaştırma henüz yazılmadı (`architecture.md`: "Yazılmayanlar"). Storyboard bunları niyet olarak yazar.

## Açık sorular (kullanıcı ya da EP kararı)
1. **Bölüm başlıkları:** her bölüm için öneri mi alternatif mi? (kullanıcı)
2. **Pilot bileşen listesi:** G1–G12 ihtiyaçlarından hangileri yeni bileşen, hangileri var olan bir bileşenin varyantı? `EvidenceLabel` bu videoda kullanılmıyor, yazılmasın mı? (EP)
3. **S40, N1 ve N2 için atıf satırı:**
   - Gösterilsin mi, metni ne olsun?
   - S40'ın yükleyicisi kullanıcının beyanına göre "Fox - No Copyright Gameplay"; lisans metni atfı isteğe bağlı bırakıyor (`gameplay-observations.md`).
   - N2'nin ilk adı aynı dizi ("… No Commentary #6").
   - N1'in kaynağı kayıtlı değil.
   - Karar bekliyor (EP/kullanıcı); manifest üretir.
4. **Resmi görsellerin atıf satırı:** önerilen metin "Official artwork · Rockstar Games". Metni manifest üretir (EP).
5. **Reddit kliplerinin en-boy oranı:** bilinmiyor (dikey olabilir). Dikeyse yanlarda düz `#0A0A0A` çubuk (`color`) önerilir; bulanık dolgu efekti kullanılmaz. Dosyaya bakılınca karar verilir (EP).
6. **Dürbün klibinin aralıkları:** cold open (~31 sn), S38 (~3–4 sn) ve S53'teki tek kare için hangi aralıklar? (EP; senaryo da EP'ye bırakıyor.)
7. **Son kart (S58):** süre ve içerik karar bekliyor. YouTube son ekran öğeleri, abone çağrısı, sonraki video. Kanal adı "Press Start Theory"; logo yok.
8. **Bölüm kartında Press Start 2P etiketi:** "PART 2" gibi bir etiket olsun mu, yoksa yalnız başlık mı? (EP)
9. **Alıntı tırnakları:** bir insan ilgili sayfayı açıp kontrol edene kadar ekranda tırnak yok. Kontrol yapılırsa tırnak alabilecek kartlar:
   - C29 (LOVE);
   - C7 (VICE);
   - C65 ve C66 (incelemeler);
   - IGN ve NYT kartları (tek kopya).
   - Karar EP'nin; yapılmazsa kartlar tırnaksız kalır.
10. **S40 dosya yolu:** EP brifi dosyayı `gameplay-videos\GTA VI\` altında veriyor, `gameplay-observations.md` frontmatter'ı ise `gameplay-videos\` kökünde. Manifest gerçek yolu kesinleştirir. Dürbün ve bar kliplerinin tam dosya adları da elimde yok (yalnız kimlikleri [rdm0jctr1p2i1] ve [1ug0abawoe3i1] var); manifest doğrular.
11. **S57'de başlık sorusu kartı:** varsayılan olarak kullanılmıyor. S52 başlıktaki soruya evet ya da hayır verilemeyeceğini söylüyor. Soru kartı "So here's my verdict on the craft." satırında görünürse zanaat hükmü o sorunun cevabı gibi okunur. Eklensin mi? (EP/kullanıcı)
12. **Senaryodaki [VISUAL] notlarıyla fark:** storyboard'daki bölüm kartı başlıkları ve S09/S55 Kotaku kartı metni, senaryodaki [VISUAL] satırlarının yerine geçer. Bu bilinçli bir değişiklik (kullanıcı kuralı ve EP notu), anlatım metni değişmedi. EP aradaki farkı çelişki saymasın.
