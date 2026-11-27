---
name: gaming-retro-cinematic
description: Gaming & Entertainment görsel sistemi (Retro Cinematic) — kanal Press Start Theory, onaylı marka seçimi (G-C Sinema Grisi, F-1 Bebas Neue/Inter/Press Start 2P, U-3 Sinematik Minimal), kurgu seçimi (E1-b 16:9 tam kare — letterbox kullanıcı kararıyla kalktı, E2-b ritim, E3-a gömülü altyazı yok, E4-a düz kesme), pilot bileşen adları ve "retro vurgu, sinematik ana sahne" kuralı. creative-director ve motion-graphics kullanır.
---

# gaming-retro-cinematic

Sahipleri: **creative-director** (storyboard'da görsel dil) · **motion-graphics** (Remotion bileşenleri).
Durum: **seçildi ve kullanıcı onayladı, 2026-11-25** (EP seçti, kullanıcının yetki devriyle; kullanıcı "Uygun" dedi; açık karar 7). Kullanıcı değiştirirse bu dosya ve `brand-tokens.json` birlikte güncellenir.

## Kaynaklar (bu sırayla)
1. `channels/gaming-entertainment/EDIT_STYLE.md`, Sabit bölümü. Kurallar her zaman geçerlidir.
2. `channels/gaming-entertainment/BRANDING.md`, "Geçici seçim" bölümü.
3. `channels/gaming-entertainment/brand-tokens.json`, tek değer kaynağı. Remotion'da `remotion/src/gaming/tokens.ts` üzerinden içe aktarılır. Kodda renk ya da yazı tipi adı elle yazılmaz.

## Seçim özeti
| Alan | Seçim | Uygulama |
|---|---|---|
| Palet | G-C · Sinema Grisi | Arka plan `#0A0A0A`, metin `#F2F0EB`, soluk `#8A8780`, sinyal `#E23D2E`. Sinyal rengi yalnız büyük öğe, çizgi ve ikonda kullanılır; küçük metinde kullanılmaz (kontrast 4.66) |
| Yazı | F-1 | Başlık Bebas Neue · gövde ve kart Inter · retro etiket Press Start 2P (yalnız kısa HUD/kart etiketi, uzun metin yok) |
| UI dili | U-3 · Sinematik Minimal | Retro yalnız ikon ve küçük HUD etiketlerinde. Başlıklar film jeneriği gibi: sade, bol boşluk |
| Çerçeve | E1-b → **letterbox yok** (kullanıcı, 2026-11-26) | 16:9 tam kare her yerde. Önceden sinematik anlarda 2.39:1 letterbox vardı; kullanıcı bantları kaldırdı (görüntüyü kesiyordu). Altyazı ve atıf görüntünün içinde, sabit güvenli alanda |
| Ritim | E2-b | Kanca ve kanıt bölümünde ~1.5–3 sn, sonuçta ~5–8 sn (öneri, ölçülmüş veri değil) |
| Altyazı | E3-b → **E3-a** (kullanıcı, 2026-11-26) | Görüntüye gömülü altyazı yok (overlay-plan `burn_captions: false`); `captions.srt` YouTube'a dosya olarak yüklenir. Vurgu kelimeleri (BeatWords) ve kartlar kalır |
| Geçiş | E4-a | Çoğunlukla düz kesme. Retro geçiş yalnız bölüm başlarında |
| Kanal adı | **Press Start Theory** (B4, kullanıcı seçti) | Ekranda yalnız bu yazım: "Press Start Theory". Handle `@pressstarttheory`. Logo/wordmark henüz yok; gerekirse başlık yazı tipiyle düz metin |

## Pilot bileşenleri (storyboard'dan sonra yazılır)
> **Güncel (madde 14, 2026-11-27):** pilottan sonraki Gaming videoları önce kanal format kitini kullanır: `channels/gaming-entertainment/FORMAT_KIT.md`. Kit, `GamingOverlay` ve `GamingThumbnail` kompozisyonları ile 15 kind'lık kataloğu içerir; storyboard ve director-notes kalıpları da oradadır. Aşağıdaki tablo plan §6'daki ilk ad listesidir ve tarihsel kayıttır.

Ad listesi plan §6'dan gelir. creative-director storyboard'da bu adları kullanır, motion-graphics yalnız storyboard'da geçenleri yazar.

| Bileşen | Klasör | Görev |
|---|---|---|
| `RetroTitleCard` | `remotion/src/gaming/` | Bölüm başı kartı: Bebas Neue başlık, isteğe bağlı Press Start 2P kısa etiket |
| `CaptionTrack` | `remotion/src/shared/` | Yalnız `burn_captions` açıksa çizilir (Gaming varsayılanı kapalı, E3-a). Kelime zamanları `words.json`'dan gelir (`@remotion/captions`) |
| `EvidenceLabel` | `remotion/src/gaming/` | Kanıt etiketi: story-research'teki 5 etiketten biri (CONFIRMED, STRONGLY SUPPORTED, OBSERVED, INTERPRETATION, SPECULATION). Etiket ve metin EP'den `inputProps` ile gelir (claim-ledger'dan); bileşen metni kendisi yazmaz |
| `FootageFrame` | `remotion/src/gaming/` | **Yalnız bindirme**: çerçeve + atıf satırı, saydam arka plan, video içermez. Dış klibin altına montajda `cs` adımı yerleştirir (henüz yazılmadı). Atıf metni EP'den `inputProps` ile gelir (`cs manifest attribution`, yalnız `VERIFIED` satırlar) |
| `GrainOverlay` | `remotion/src/shared/` | Hafif film greni. Görüntüyü bozacak yoğunlukta değil |

## Yasak
- Belirli bir oyunun, konsolun ya da yayıncının arayüzünü, logosunu, menü düzenini, ikonik sesini birebir kopyalamak.
- Her sahneyi retro parodiye çevirmek. Amaçsız efekt.
- Remotion içinde dış klip (video, ekran görüntüsü, logo) oynatmak ya da göstermek; dış klip yalnız `cs render` montajına girer ve yalnız `VERIFIED` ise.
- Atıf ya da kanıt metnini kodda elle yazmak (her zaman `inputProps`'tan gelir).
- Token değerlerini kodda tekrar etmek ya da `brand-tokens.json`'ı değiştirmek (ajanlar yazamaz; değişiklik kullanıcı kararıdır).
