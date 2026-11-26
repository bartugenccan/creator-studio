# Gaming & Entertainment — kurgu stili

İki bölümden oluşur:
- **Sabit:** PROMPT.md §3'ten gelir. Ajanlar bunları kural olarak uygular.
- **Geçici seçim (2026-11-25):** E1-b · E2-b · E3-b · E4-a. EP seçti, kullanıcının yetki devriyle ("stili şimdilik en uygununu seçelim"); kullanıcı 2026-11-25'te "Uygun" diyerek onayladı. Ajanlar bunları uygular; kullanıcı istediği an değiştirebilir. Diğer seçenekler kayıt içindir. **Güncel kullanıcı kararı (2026-11-26, GTA 6 pilotu G4 geri bildirimi):** letterbox kaldırıldı — bantlar oyun görüntüsünü gereksiz kesiyordu; altyazı ve atıf görüntünün içinde, sabit güvenli alanda durur. Tuval her yerde 16:9 tam kare. **Altyazı (2026-11-26, G4 rev. 3; kullanıcı önerdi, plan onayıyla):** E3-b yerine **E3-a** — görüntüye gömülü altyazı yok (overlay-plan `burn_captions: false`); `captions.srt` yine üretilir ve YouTube'a altyazı dosyası olarak yüklenir. Vurgu kelimeleri (BeatWords) ve kartlar kalır.

## Sabit (PROMPT.md §3, "Visual identity: RETRO CINEMATIC")

**Retro arayüz dili:**
- PS2 dönemi menü ve HUD *esintisi*;
- piksel ikonlar;
- 2D karakterler;
- retro UI geçişleri;
- oyunbaz bilgi kartları;
- stilize işaretlemeler (callout).

**Sinematik sunum:**
- gerçek oynanış görüntüsü (yalnız `VERIFIED`);
- atmosferik sahneler;
- geniş ekran çerçeveleme;
- film benzeri tempo;
- sinematik ışık;
- güçlü ses tasarımı;
- kontrollü geçişler.

**Kurallar:**
- Her video bir retro parodiye dönüştürülmez. Retro dil vurgu içindir, ana sahne sinematiktir.
- Tutarlı bir tasarım sistemi korunur, ama her video kendi görsel kimliğini taşıyabilir.
- Her sahnenin bir amacı vardır. Amacı olmayan görsel efekt eklenmez.
- Belirli bir oyunun, konsolun ya da yayıncının arayüzü **birebir kopyalanmaz**. Logolar, sistem menüsü düzenleri ve ikonik ses efektleri buna dahildir. "Esinti" genel dönem estetiğidir, belirli bir ürünün görünümü değildir.
- Görüntüde kaynak ya da atıf gerekiyorsa `FootageFrame` bileşenindeki atıf satırı kullanılır (Faz 4). Atıf metni manifest'teki `VERIFIED` satırlardan üretilir.

## Geçici seçim
| # | Seçim | Gerekçe |
|---|---|---|
| E1 | **E1-b, letterbox'sız** (kullanıcı, 2026-11-26): 16:9 tam kare her yerde. Önceki hâli: sinematik anlarda 2.39:1 letterbox, retro kartlarda tam kare | Sabit listedeki "geniş ekran çerçeveleme"yi karşılar ve sinematik ↔ retro geçişini görünür kılar. E1-c tüm videoda okunabilirliği düşürür |
| E2 | **E2-b** kanca ve kanıtta hızlı, sonuçta yavaş | Kancanın hızlı kurulması gerekir; 8–12 dk videoda sonuç ve bölüm geçişleri nefes alır. Süreler ölçülmüş veri değildir |
| E3 | **E3-b** sade alt yazı, kelime vurgusu yok | Sessiz izlemede metin verir, sinematik sahneyi bozmaz. E3-c sinematik tonla çatışır |
| E4 | **E4-a** çoğunlukla düz kesme; retro geçiş yalnız bölüm başlarında | "Kontrollü geçişler" ve "amacı olmayan efekt yok" kurallarına en yakın seçenek |

## Seçenekler (kayıt)

### E1 · Geniş ekran çerçeveleme
| Seçenek | Açıklama | Güçlü | Zayıf |
|---|---|---|---|
| E1-a | Tüm video 16:9 tam kare | Basit; mobilde en büyük görüntü | "Sinematik" hissi yalnız ışık ve tempoya kalır |
| E1-b | 16:9 tuval; sinematik anlarda 2.39:1 letterbox çubukları, retro kartlarda tam kare | Sinematik ↔ retro geçişini görsel olarak işaretler | Çubuklar görüntüyü küçültür; mobilde dar |
| E1-c | Tüm video 2.39:1 letterbox | Güçlü film hissi | Okunabilirlik ve mobil izleme zayıf |

### E2 · Kesme ritmi (seçim 60 sn pilot için yapıldı; 60 sn formatı 2026-11-25'te kaldırıldı, 8–12 dk için ilk storyboard'da yeniden bakılır)
| Seçenek | Açıklama |
|---|---|
| E2-a | Anlatım cümlesi başına bir görsel; sakin, ~4–6 sn çekim |
| E2-b | Kanca ve kanıt bölümünde hızlı (~1.5–3 sn), sonuçta yavaş (~5–8 sn) |

Not: süreler başlangıç önerisidir, ölçülmüş izleyici verisine dayanmaz.

### E3 · Altyazı (burned-in caption) stili
| Seçenek | Açıklama |
|---|---|
| E3-a | Yok. Yalnız YouTube SRT altyazısı |
| E3-b | Sade alt yazı: kelime vurgusu yok, sinematik sahneyi bozmaz |
| E3-c | Retro kutulu, kelime kelime vurgulu: daha "shorts" hissi, sinematik tonla çatışabilir |

### E4 · Geçiş dili
| Seçenek | Açıklama |
|---|---|
| E4-a | Çoğunlukla düz kesme; retro geçiş yalnız bölüm başlarında |
| E4-b | Bölüm başlarında retro "menü seçimi" geçişi, sahne içinde kararma (dip to black) |

## Faz 4'e bırakılanlar
Export ayarları, loudness hedefi ve QC eşikleri `video-quality-control` ve `audio-post` skill'lerinde (Faz 4) resmi kaynaklarla belirlenir. Burada sayı verilmez.
