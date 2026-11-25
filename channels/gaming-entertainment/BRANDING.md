# Gaming & Entertainment — marka seçenekleri

> **Durum: SEÇİLDİ VE KULLANICI ONAYLADI (2026-11-25).** B1–B3'ü EP seçti (kullanıcı: "stili şimdilik en uygununu seçelim"), kullanıcı "Uygun" diyerek onayladı. **B4 = Press Start Theory** (kullanıcı: "Press Start Theory güzel geliyor kulağa"). Kullanıcı istediği an değiştirebilir; ilk pilot render'ından sonra yeniden gösterilir. Ajanlar yalnız aşağıdaki "Geçici seçim" bölümünü kural olarak uygular; diğer seçenekler kayıt içindir. Uygulama: `gaming-retro-cinematic` skill'i ve [brand-tokens.json](brand-tokens.json).
> Ölçüm ve kontroller 2026-11-24/25 gecesi yapıldı. Kanıt etiketleri CLAUDE.md'deki gibidir.

## Karar listesi
| # | Karar | Seçenekler |
|---|---|---|
| B1 | Renk paleti | G-A · G-B · G-C (ya da karışım) |
| B2 | Yazı tipi eşleşmesi | F-1 · F-2 · F-3 |
| B3 | Retro UI dili | U-1 · U-2 · U-3 |
| B4 | Kanal adı | 10 aday, 5'lik kısa liste (aşağıda) |
| E1–E4 | Kurgu seçenekleri | [EDIT_STYLE.md](EDIT_STYLE.md) |

## Geçici seçim (2026-11-25, EP, kullanıcının yetki devriyle; kullanıcı onayladı 2026-11-25)
Başlık "Geçici seçim" olarak kalır çünkü ajan dosyaları bu bölüme bu adla başvurur.
| # | Seçim | Gerekçe |
|---|---|---|
| B1 | **G-C · Sinema Grisi** | Sabit kural: "retro dil vurgu içindir, ana sahne sinematiktir". G-C dış görüntüyü en az bozar ve renkli oyun görüntüsüyle yarışmaz. Kırmızı vurgu (`#E23D2E`, 4.66) küçük metinde kullanılmaz; küçük etiketler metin rengiyle yazılır |
| B2 | **F-1 · Bebas Neue / Inter / Press Start 2P** | Sinematik başlık ve okunur gövde. Piksel yazı (Press Start 2P) yalnız kısa HUD/kart etiketinde kalır, retro vurgu kuralına uyar. F-2'nin serif başlığı "essay" tonunu güçlendirir ama retro tarafı zayıflar |
| B3 | **U-3 · Sinematik Minimal** | Retro yalnız ikon ve küçük HUD etiketlerinde. Bileşen sayısı en az olan seçenek olduğu için pilotta risk en düşüktür |
| B4 | **Press Start Theory** (`@pressstarttheory`), kullanıcı seçti | Kontrol [çalıştırıldı, 2026-11-25T08:58Z]: `youtube.com/@pressstarttheory` 404 (handle boş görünüyor), `pressstarttheory.com` ve `.net` RDAP 404 (kayıtlı değil). Marka tescili kontrol edilmedi [belirsiz]. Kullanıcı handle'ı aldı (2026-11-25, "aldım"); `youtube.com/@pressstarttheory` HTTP 200 döndü (önceki kontrolde 404) [çalıştırıldı]; sahiplik doğrulanmadı |

Gevşek eşleşme (U-3 ↔ G-C ↔ F-2) bilerek bozuldu: başlıkta F-1 tercih edildi. Bu seçim gerçek bir pilot render'ında görülmedi; ilk storyboard ve render'dan sonra kullanıcıya gösterilir [belirsiz].
Henüz yok: yazı tipi dosyaları ve her birinin `OFL.txt` metni repoya eklenmedi. İlk yazı kullanan bileşenle birlikte eklenir. O zamana kadar render sistem yazı tipine düşer.

## B1 · Renk paleti
Kontrast oranları WCAG 2.x formülüyle hesaplandı, ilgili arka plana karşı [çalıştırıldı]. 4.5 ve üzeri, normal metin için AA eşiğidir.

| Seçenek | Ruh hâli | Arka plan | Metin | Vurgu 1 | Vurgu 2 | Diğer |
|---|---|---|---|---|---|---|
| **G-A · Gece Menüsü** | 2000'ler konsol menüsü esintisi: koyu lacivert, yumuşak parıltı | `#0B1026` | `#E8ECF8` (15.93) | `#4FC3F7` cam göbeği (9.39) | `#FFB547` kehribar (10.71) | panel `#1B2A5C` (metin 11.61) · ikincil metin `#8C96B8` (6.42) |
| **G-B · CRT Kehribar** | Arcade / tüplü ekran: sıcak siyah, fosfor renkleri | `#0E0B08` | `#F3E6C8` (15.85) | `#FF8A1F` kehribar (8.32) | `#3DDC97` fosfor yeşili (11.10) | uyarı `#FF4D5E` (6.05) |
| **G-C · Sinema Grisi** | Neredeyse renksiz sinema; tek sinyal rengi. Retro yalnız ikon ve kartlarda | `#0A0A0A` | `#F2F0EB` (17.38) | `#E23D2E` sinyal kırmızısı (4.66) | — | soluk metin `#8A8780` (5.52) |

- **G-A:** "PS2 dönemi" hissine en yakın olanıdır. Oyun görüntüsü çoğu zaman renkli olduğu için lacivert paneller görüntüyle yarışabilir.
- **G-B:** retro tarafı güçlüdür. Sinematik sahnelerde sıcak ton baskın kalabilir.
- **G-C:** görüntüyü en az bozan seçenektir. Retro kimlik en zayıf kalır. Kırmızı vurgu AA eşiğinin hemen üstündedir; küçük metinde kullanılmamalı.

## B2 · Yazı tipi eşleşmesi
Lisans kontrolünde her yazı tipinin `google/fonts` deposunda `ofl/<ad>/OFL.txt` dosyası bulundu [resmi, github.com/google/fonts, 2026-11-24T22:22Z]. Bu dosya SIL Open Font License dizinidir. OFL ticari kullanıma ve videoya gömmeye genel olarak izin verir. Bu genel bir nottur, hukuki tavsiye değildir. Kullanılacak yazı tipinin OFL metni seçimden sonra Faz 4'te repoya eklenir.

| Seçenek | Başlık | Gövde / kart | Retro vurgu | Ton |
|---|---|---|---|---|
| **F-1** | Bebas Neue | Inter | Press Start 2P | Sinematik başlık + temiz gövde; piksel yazı yalnız HUD/kartta |
| **F-2** | Cormorant Garamond | IBM Plex Mono | VT323 | Film/edebi başlık + terminal hissi; daha "essay" |
| **F-3** | Orbitron | Space Grotesk | Silkscreen | 2000'ler fütüristik konsol; G-A ile uyumlu, sinematik tonu daha az |

- Press Start 2P, VT323 ve Silkscreen küçük boyutta ve uzun metinde okunması zor yazı tipleridir. Yalnız kısa etiketlerde kullanılmalı (öneri, ölçülmedi).
- Oswald yedek başlık olarak kontrol edildi (OFL dosyası var).

## B3 · Retro UI dili
Belirli bir konsolun ya da oyunun arayüzü birebir kopyalanmaz ([EDIT_STYLE.md](EDIT_STYLE.md), Sabit bölümü).

| Seçenek | Tarif | Aday bileşenler (Faz 4'te storyboard'la kesinleşir) |
|---|---|---|
| **U-1 · Hafıza Kartı** | Yarı saydam yuvarlak köşeli paneller, yumuşak dış parıltı, seçili öğede nabız animasyonu | `RetroTitleCard` menü paneli, `EvidenceLabel` menü satırı |
| **U-2 · Arcade CRT** | Tarama çizgisi (scanline), hafif kromatik sapma, keskin piksel kenarlı kutular, "INSERT COIN" ritminde yanıp sönme | `GrainOverlay` + scanline, kutulu `EvidenceLabel` |
| **U-3 · Sinematik Minimal** | Retro yalnız ikon ve küçük HUD etiketlerinde; başlıklar film jeneriği gibi | İnce `RetroTitleCard`, sade `CaptionTrack` |

Eşleşmeler sıkı bağ değildir: U-1 ↔ G-A ↔ F-3, U-2 ↔ G-B ↔ F-1, U-3 ↔ G-C ↔ F-2.

## B4 · Kanal adı
**Erişilebilirlik kontrolleri** [çalıştırıldı, 2026-11-24T21:39–21:41Z]:
- **YouTube handle:** `https://www.youtube.com/@<handle>` sayfası istendi. HTTP 404 dönerse **"muhtemelen boş"**, 200 dönerse **"alınmış"** yazıldı. 404, handle'ın alınabileceğini garanti etmez: rezerve ya da kapalı kanallar 404 verebilir.
- **.com domain:** Verisign RDAP (`rdap.verisign.com/com/v1/domain/<ad>.com`) sorgulandı. 404 dönerse **"kayıtlı değil"**, 200 dönerse **"kayıtlı"** yazıldı. Fiyat (premium domain olabilir) ve satın alınabilirlik kontrol edilmedi.
- **Kontrol edilmedi:** diğer uzantılar, X, Instagram, TikTok, Twitch handle'ları ve marka tescili (trademark) taraması.
- Karar öncesi aynı kontroller yeniden yapılmalı; sonuçlar zamanla değişir.

| # | Ad (handle) | Anlam / gerekçe | Ton | Güçlü | Zayıf | Marka yönü | YouTube | .com |
|---|---|---|---|---|---|---|---|---|
| 1 | **Attract Mode Cinema** (`@attractmodecinema`) | Arcade "attract mode": kimse oynamazken oyunun kendi kendini oynadığı demo döngüsü. Oyuncu olmadan da yaşayan dünyalar fikrine bağlanır | gizemli, sinematik | Retro + sinema ikisini birden taşır; pilot temasına uyar | Terim genç izleyicide tanıdık olmayabilir; uzun | CRT demo döngüsü açılışı (U-2) | muhtemelen boş | kayıtlı değil |
| 2 | **Save State Cinema** (`@savestatecinema`) | Emülatör "save state": anı dondurup incelemek. Videolar oyunda bir anı durdurup açar | analitik, sıcak | Format vaadini anlatır; akılda kalır | "Save Point" ile karıştırılabilir | Duraklatılmış kare + menü paneli (U-1) | muhtemelen boş | kayıtlı değil |
| 3 | **Press Start Theory** (`@pressstarttheory`) | "Press Start" ekranı + teori/analiz | oyunbaz, meraklı | Kısa, anlaşılır, "theory" analiz vaadi | "Theory" kanalları kalabalık bir tür | Yanıp sönen PRESS START kartı | muhtemelen boş | kayıtlı değil |
| 4 | **Memory Card Cinema** (`@memorycardcinema`) | PS2 dönemi hafıza kartı: kaydedilen anılar | nostaljik | Retro Cinematic kimliğe en doğrudan gönderme | Belirli bir konsol dönemine bağlı; jenerik terim ama çağrışımı güçlü | Hafıza kartı slotu ikonografisi (U-1) | muhtemelen boş | kayıtlı değil |
| 5 | **Menu & Myth** (`@menuandmyth`) | Menüler (arayüz, sistem) ve mitler (hikâye, kültür) | edebi | Kısa; iki konu eksenini kapsar; aliterasyon | "&" handle ve aramada sorun çıkarır ("and") | Menü satırları + jenerik tipografi (U-3) | muhtemelen boş | kayıtlı değil |
| 6 | Cinema Cartridge (`@cinemacartridge`) | Kartuş: oyunun taşıyıcısı; sinema: sunum | retro | Görsel bir nesne, logo çıkarmaya uygun | Kartuş dönemi PS2 estetiğinden eski | Kartuş silüeti logo | muhtemelen boş | kayıtlı değil |
| 7 | Retro Reel Theory (`@retroreeltheory`) | Retro + film makarası + teori | açıklayıcı | Kimliği tarif eder | Uzun ve jenerik; "retro" kanalın yalnız görsel dilidir, konusu değil | Makara + piksel | muhtemelen boş | kayıtlı değil |
| 8 | Save Point Cinema (`@savepointcinema`) | Kayıt noktası: durup düşünülen yer | sakin | Tanıdık terim | Handle alınmış | — | alınmış | kayıtlı değil |
| 9 | Low Poly Cinema (`@lowpolycinema`) | Düşük poligonlu dönem grafikleri | retro | Görsel olarak net | Handle alınmış; düşük kalite çağrışımı | — | alınmış | kayıtlı değil |
| 10 | Loading Screen Lore (`@loadingscreenlore`) | Yükleme ekranındaki ipuçları ve lore | meraklı | Aliterasyon; "gizli ayrıntı" vaadi | Handle alınmış; yalnız lore'a daraltır | — | alınmış | kayıtlı değil |

İlk turda kontrol edilip elenenler (handle ve/veya .com alınmış):
- Render Distance
- Idle Animation
- Hidden Frame
- Cutscene Club
- Draw Distance
- NPC Theory
- Lore & Lens
- Attract Mode (eki olmadan)
- Continue Screen
- Pixel & Projector

### Kısa liste (5) — öneri, karar değil
1. **Attract Mode Cinema:** pilot temasıyla ve Retro Cinematic kimlikle en güçlü kavramsal bağı kurar.
2. **Save State Cinema:** format vaadini en açık anlatan ad.
3. **Press Start Theory:** en kısa ve en anlaşılır ad.
4. **Memory Card Cinema:** retro kimliğe en doğrudan bağ.
5. **Menu & Myth:** konu yelpazesi en geniş ad; "&" sorununa dikkat.

Beşinin de YouTube handle'ı "muhtemelen boş", .com adı "kayıtlı değil". Trademark taraması yapılmadı [belirsiz]. Seçimden önce önerilir; hukuki tavsiye değildir.
