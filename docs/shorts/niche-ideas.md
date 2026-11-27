# Shorts niş ve video önerileri (beat-explainer formatı)

> **Yerini aldı (2026-11-27):** 5. tur puanlaması (Aha · Groove · Çizim · Hook · Kanıt) için [niche-ideas-v2.md](niche-ideas-v2.md). Bu dosya 4. tur kaydı olarak kalır.

Durum: 2026-11-27, EP. Kapsam: "yavaştan gerçeğe hız merdiveni + beat ızgarası + ekran yazısı" formatının hangi nişlerde işlediği. Ayrı hesap kararı kullanıcınındır.

## Puanlama (her ölçüt 1–5, toplam /25)
- **Saat**: konuda doğal bir saat ya da ritim var mı (Hz, tick, kare)?
- **Hook**: "300 BANGS A SECOND" türü tek satırlık şok sayı var mı?
- **Merdiven**: 1/N → X2 → … → gerçek hız akışı doğal mı (yavaşta görülen, hızda bulanıklaşan)?
- **Çizim**: low-poly 3D ile birkaç nesneyle anlatılabiliyor mu?
- **Kanıt**: sayı birincil ya da güvenilir kaynakla doğrulanabiliyor mu?

## Tablo

| Niş | Video | Hook (taslak) | Ana olgu | Kanıt | Saat | Hook | Merd. | Çizim | Kanıt | Σ |
|---|---|---|---|---|---|---|---|---|---|---|
| Retro oyun | Space Invaders (deneme yapıldı, **reddedildi** 2026-11-27: ritim ve görüntü referansın gerisinde) | WHY DO THEY SPEED UP? | Karede tek uzaylı; 55 → 1 döngü | [resmi-teknik] disassembly | 5 | 5 | 5 | 5 | 5 | **25** |
| Retro oyun | NES sprite flicker | WHY DID NES GAMES FLICKER? | PPU satır başına en fazla 8 sprite; fazlası düşer, oyunlar sırayı her kare döndürür | [web] nesdev wiki (topluluk teknik referansı) | 5 | 4 | 4 | 4 | 4 | 21 |
| Retro oyun | Atari 2600 "racing the beam" | THIS CONSOLE HAD NO SCREEN MEMORY | Kare belleği yok; 128 bayt RAM; CPU her satırı ışınla yarışarak çizer | [web] Wikipedia + Montfort & Bogost (MIT Press) | 5 | 5 | 4 | 3 | 4 | 21 |
| Mekanik | Mekanik saat eşapmanı | YOUR WATCH TICKS 8 TIMES A SECOND | 28.800 vph = 4 Hz = saniyede 8 vuruş | [web] saat yayınları (tutarlı) | 5 | 4 | 5 | 4 | 4 | 22 |
| Mekanik | Dikiş makinesi ilmeği | HOW DOES A NEEDLE TIE A KNOT IT CAN'T REACH? | Mekik kancası ipliği her batışta yakalar | [belirsiz] — kaynak aranmadı | 4 | 5 | 4 | 3 | 3 | 19 |
| Mekanik | **Jet motoru** (deneme yapıldı, 4. tur) | WHAT IS THAT JET WHINE? | Islık = kanat geçiş frekansı (kanat × dev/sn); tam güçte ~2.000 Hz | [resmi] EASA TCDS + [resmi-teknik] NASA NTRS (`jet-engine-claims.md`) | 5 | 5 | 5 | 5 | 4 | **24** |
| Mekanik | Dört zamanlı motor / rotary | — | Referans reel'in kendi konuları; sistem aynı kalabilir ama konu tekrarı olur | — | — | — | — | — | — | sonraya |
| Biyoloji | Sinekkuşu kanadı | 53 FLAPS A SECOND | Yakut boğazlı sinekkuşu süzülürken ~50–55 Hz | [web] Audubon, NPS-yakını kaynaklar; değerler 42–80 arası değişir | 5 | 5 | 5 | 4 | 3 | 22 |
| Biyoloji | Kalp döngüsü | YOUR HEART IS A 4-STROKE PUMP | Kapakçık sırası; dakikada ~60–100 vuruş zaten BPM | [belirsiz] — tıbbi kaynakla doğrulanmalı | 5 | 3 | 3 | 3 | 4 | 18 |
| Biyoloji | Sivrisinek vızıltısı | THAT WHINE IS ITS WINGS | Kanat frekansı yüzlerce Hz; vızıltı = kanat | [belirsiz] — makaleyle doğrulanmalı | 5 | 4 | 5 | 3 | 3 | 20 |
| Donanım | CPU saat + pipeline | 4 BILLION TICKS. WHAT HAPPENS IN ONE? | Fetch/decode/execute akışı | [belirsiz] — genel bilgi, sayı modele göre | 5 | 4 | 5 | 4 | 3 | 21 |
| Donanım | Sabit disk kafası | A HEAD FLYING NANOMETERS ABOVE A DISK | 7200 rpm = 120 tur/sn | [belirsiz] | 5 | 4 | 4 | 4 | 3 | 20 |
| Donanım | Klavye matris taraması | YOUR KEYBOARD ASKS 1000 TIMES A SECOND | Satır/sütun tarama, polling rate | [belirsiz] | 5 | 3 | 4 | 4 | 3 | 19 |
| Uzay/fizik | Crab pulsarı | A DEAD STAR SPINNING 30 TIMES A SECOND | Periyot ~33 ms, yavaşlıyor | [web] Wikipedia + arXiv | 5 | 5 | 4 | 4 | 4 | 22 |
| Uzay/fizik | GPS ve görelilik | GPS CLOCKS RUN FAST. ON PURPOSE. | Uydu saatleri düzeltilir | [belirsiz] — resmi kaynak aranmalı | 3 | 5 | 2 | 3 | 4 | 17 |
| Uzay/fizik | Ses dalgası | — | Ritim var, "mekanizma" zayıf | — | 4 | 2 | 3 | 4 | 4 | 17 |

## Öneri
1. **Retro oyun = ana kanal (Press Start Theory Shorts).** Space Invaders → NES flicker → Atari 2600. Hepsinde sayı oyunun kendi kare saatinden geliyor; uzun videolarla aynı kitle.
2. **"Ticks" hesabı (bilim + mekanik + donanım, tek hesap).** Saat eşapmanı, sinekkuşu ve Crab pulsarı en yüksek puanlı üçlü. Ortak tema: "dünyadaki saatler". Tek hesap, üç nişin ortak kitlesini toplar; ayrı ayrı açmak erken.
3. Kullanıcı kararı (2026-11-27): referanstaki sistem birebir kurulur (low-poly 3D renkli sahne, ses = ekran olayı); motor konuları serbest. İlk deneme jet motoru. Dört zamanlı ve rotary referansın kendi konuları olduğu için sıranın sonunda.

[belirsiz] satırlar üretime girmeden önce Space Invaders'taki gibi iddia defteri ister.

## Kaynaklar
- https://www.nesdev.org/wiki/PPU_sprite_evaluation [web]
- https://en.wikipedia.org/wiki/Atari_2600_hardware · https://en.wikipedia.org/wiki/Racing_the_Beam [web]
- https://quillandpad.com/2020/03/25/fast-vs-slow-hertz-vs-vph-your-watchs-frequency-explained/ [web]
- https://www.audubon.org/field-guide/bird/ruby-throated-hummingbird [web]
- https://en.wikipedia.org/wiki/Crab_Pulsar [web]
