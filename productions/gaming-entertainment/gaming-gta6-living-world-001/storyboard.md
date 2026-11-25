---
script: script.v4.md
script_sha256: e1d9036ddf641606ba8925bc93c5dcfa5a0d7bff2bcc6d2a33bf5e2b5ea8797b
production: gaming-gta6-living-world-001
written_by: creative-director
written_at: 2026-11-25
scenes: 58
---

# Storyboard — "What If GTA 6's World Doesn't Need You?"

## Okuma notları
- **Anlatım:** `script.v4.md`'den aynen alınır (119 satır, sırayla). `say:` yorumları anlatım değildir, buraya alınmadı. Bölüm kartı, başlık kartı ve son kart sahnelerinde anlatım yok.
- **Görüntü türü:** `clip` (dış görüntü: kullanıcının hazırladığı dosyalar), `own` (kendi grafik/motion), `color` (düz renk).
  - Dış dosyanın üstündeki başlık, halka ve atıf satırı ayrı `own` bindirmelerdir (saydam zemin). Remotion dış görüntü göstermez; bindirmeler klibin üstüne montajda yerleşir.
- **Süre:** 150 wpm tahmini. Kesin zaman kayıttan sonra `words.json`'dan gelir.
- **Görüntü alanı yalnız şunları söyler:** dosya, aralık ve "sessiz B-roll". Klibin içeriği anlatılmaz, anlatım satırına bağlanmaz.
- **Her sahnede geçerli** (aşağıda tekrar yazılmaz):
  - `CaptionTrack` (E3-b, sade);
  - `GrainOverlay` (düşük yoğunluk);
  - oyun sesi kapalı;
  - geçiş düz kesme (E4-a).
- **Dosya kısaltmaları:**
  - **S40** = `GTA VI\Gta 6 Free To Use Gameplay … #3 [ez-k5ZhOpx4].mp4`
  - **N1** = `GTA VI\random-npc-interaction.mp4`
  - **N2** = `GTA VI\random-npc-interaction-2.mp4`
  - **SCOPE** = dürbün klibi `[rdm0jctr1p2i1]` (tam dosya adını EP manifestte doğrular)
  - **BAR** = bar klibi `[1ug0abawoe3i1]`, 21 sn (tam dosya adını EP manifestte doğrular)
  - **COVER** = `Official_Cover_Art_landscape.jpg`
  - **ROOFTOP** = `Jason_Lucia_Rooftop_With_Logos_landscape.jpg`
  - Hepsi `MEDIA_DIR\gameplay-videos\` altında. S40'ın yolu `gameplay-observations.md`'de alt klasörsüz yazıyor; hangisinin doğru olduğu açık (director-notes açık soru 10).
- **Kaynak satırları birebir:**
  - SCOPE → "u/newmaker--- · r/GTA6unmoderated · Nov 2026"
  - BAR → "u/Ember57 · r/GTA6 · Nov 23, 2026"
  - Metni EP manifestten (`cs manifest attribution`) `FootageFrame`'e verir.
- **Bölüm kartı başlıkları:** `director-notes.md` tablosundan. Burada "öneri / alternatif" olarak yazılır; seçimi kullanıcı yapar.

---

# §1 · Cold open (kart yok · YouTube bölümü: "Through the Scope" / "Before Anyone Looked")

## S01
**Anlatım**
> Right after GTA 6 came out, one player posted a clip of a pedestrian they'd been watching through a scope running straight at them.
> Not away from them. At them.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — SCOPE, sessiz B-roll, tam kare, letterbox yok. Aralığı EP seçer. Videonun ilk karesi bu klip; öncesinde siyah yok |
| Kamera/hareket | Sabit. Zoom yok, ağır çekim yok, işaretleme yok |
| Grafik | `FootageFrame` atıf satırı ilk kareden itibaren ve klip sürdükçe sol üstte: "u/newmaker--- · r/GTA6unmoderated · Nov 2026" |
| Ses | Müzik yok ya da çok alçak, gergin bir ambiyans. Klip sesi kapalı |
| Süre | ~12 sn |
| Geçiş | — (video başı) |
| Yedek | `own`: tam kare kaynak kartı, "One player's clip" + birebir kaynak satırı, G-C zemin. Nişangâh ya da dürbün grafiği çizilmez |

## S02
**Anlatım**
> Here's the question that clip leaves me with.
> Before anyone looked through that scope, what was that pedestrian doing?
> Heading somewhere? Living their day?
> And in a city this big, when nobody's looking, is anyone doing anything?

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — SCOPE devam ediyor, S01'den kesmesiz. Sessiz B-roll |
| Kamera/hareket | Sabit. Hook ritmi (E2-b) burada görüntü kesmesiyle kurulmaz: tek oyuncu klibini parçalamak anı yeniden kurgulamak olur. Ritmi anlatım taşır |
| Grafik | Atıf satırı sürüyor. Başka metin yok |
| Ses | Ambiyans yavaşça yükselir. "is anyone doing anything?" sonrası kısa bir boşluk |
| Süre | ~15 sn |
| Geçiş | Kesme yok (devam) |
| Yedek | S01 ile aynı `own` kart |

## S03
**Anlatım**
> What if GTA 6's world doesn't need you at all?

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — COVER (resmi görsel, 3840×2160), letterbox 2.39:1 · `own` — video başlık kartı (G10), saydam zemin: "What If GTA 6's World Doesn't Need You?" |
| Kamera/hareket | Satırın başında sert kesme. COVER'da yavaş push-in, kart boyunca sürer. Başlık metni satır bitince belirir |
| Grafik | Başlık Bebas Neue, metin renginde. `FootageFrame` atıf satırı: resmi görsel olduğunu söyleyen metin (öneri "Official artwork · Rockstar Games"; karar EP) |
| Ses | Başlık stingi: kısa ve gizemli (alçak vuruş + havadar yükselen, ~2 sn). Kaynağı sound design'da belirlenir; ücretli ElevenLabs ancak kullanıcı onayıyla |
| Süre | ~4 sn anlatım + ~3 sn kart = ~7 sn |
| Geçiş | Sert kesme (senaryo) |
| Yedek | `color` `#0A0A0A` + aynı başlık kartı |

---

# §2 · Context (kart: "Welcome to Vice City" / "Vice City by the Numbers")

## S04
**Anlatım:** — (bölüm kartı)

| Alan | İçerik |
|---|---|
| Görüntü | `own` — `RetroTitleCard`, tam kare, G-C zemin. Başlık: öneri "Welcome to Vice City" / alternatif "Vice City by the Numbers" (kullanıcı seçer) |
| Kamera/hareket | Kart girişi ve çıkışında retro geçiş (bölüm başı, E4-a izni) |
| Grafik | Bebas Neue başlık. Press Start 2P etiketi isteğe bağlı (karar: EP) |
| Ses | Bölüm stingi: kısa ve gizemli (~1–2 sn), başlık stingiyle aynı aileden |
| Süre | ~2.5 sn |
| Geçiş | Retro geçiş (yalnız bölüm başı) |
| Yedek | — |

## S05
**Anlatım**
> The game launched on November 19th, 2026.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 24:35'ten başlayarak, sessiz B-roll, letterbox 2.39:1. Aralık S05–S12 boyunca kesmesiz akar; S10'da tam kare karta kesilip geri döner · `own` — kaynak kartı bindirmesi (G1) |
| Kamera/hareket | Kaynak görüntünün kendi hareketi; ek hareket yok |
| Grafik | Kart: "Nov 19, 2026 · PS5 · Xbox Series X\|S" (C1) |
| Ses | Müzik girer: sinematik, orta tempo (sound-designer) |
| Süre | ~3 sn |
| Geçiş | Kesme |
| Yedek | `own`: aynı kart tam kare, G-C zemin |

## S06
**Anlatım**
> Rockstar sells it as Vice City, USA: the darkest side of the sunniest place in America.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 (24:35–25:15 içinde devam), sessiz B-roll, letterbox · `own` — kart |
| Kamera/hareket | — |
| Grafik | Kart: "Vice City, USA" (C5a), Bebas Neue, büyük. Tırnak yok |
| Ses | Müzik sürüyor |
| Süre | ~6 sn |
| Geçiş | Kart değişimi kesmeyle |
| Yedek | `own` tam kare kart |

## S07
**Anlatım**
> Before launch, Rockstar's Rob Nelson told IGN it's the largest, deepest, most densely populated and complex world the studio has ever built.
> Keep his name handy. Nelson's going to come up a lot.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 devam, sessiz B-roll, letterbox · `own` — ad kartı (G1) |
| Kamera/hareket | — |
| Grafik | Ad kartı, tırnaksız: "Rob Nelson, Rockstar North · via IGN · before launch · read via a republished copy" (C14). "Keep his name handy" satırında kart bir an daha kalır, sonra çıkar |
| Ses | — |
| Süre | ~13 sn |
| Geçiş | Kesme |
| Yedek | `own` tam kare kart |

## S08
**Anlatım**
> And honestly? I don't think anything else out there is built at this scale.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 devam, sessiz B-roll, letterbox. Kart yok (anlatıcının görüşü; olgu kartı verilmez) |
| Kamera/hareket | — |
| Grafik | Yok |
| Ses | Müzik kısa bir an açılır |
| Süre | ~6 sn |
| Geçiş | — |
| Yedek | `color` `#0A0A0A`, altyazı yalnız |

## S09
**Anlatım**
> Then the reviews landed.
> At a single tram station, Kotaku's reviewer counted over a hundred different NPCs.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 devam, sessiz B-roll, letterbox · `own` — kart |
| Kamera/hareket | — |
| Grafik | Kart: "100+ different NPCs at one tram station · one Kotaku reviewer's count · review copy, before release" (C19). "100+" büyük, Bebas; geri kalanı Inter, metin renginde. Aynı kart §8'de (S55) geri gelir |
| Ses | — |
| Süre | ~7 sn |
| Geçiş | Kesme |
| Yedek | `own` tam kare kart |

## S10
**Anlatım**
> NPCs are the non-player characters: everyone in the world you don't control.

| Alan | İçerik |
|---|---|
| Görüntü | `own` — terim kartı (G9), tam kare, G-C zemin |
| Kamera/hareket | Kısa retro "etiket" açılışı (küçük piksel ikon isteğe bağlı; ikon seti kararı yok) |
| Grafik | Press Start 2P "NPC" etiketi, altında Inter "non-player character" |
| Ses | Küçük, kuru bir UI tıkı (birebir bir konsol sesi değil) |
| Süre | ~5 sn |
| Geçiş | Kesme |
| Yedek | — |

## S11
**Anlatım**
> The same review describes buses and trains running on actual schedules, with passengers.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 devam (24:35–25:15 içinde), sessiz B-roll, letterbox · `own` — kart |
| Kamera/hareket | — |
| Grafik | Kart: "buses and trains · schedules · passengers · Kotaku review" (C20) |
| Ses | — |
| Süre | ~5 sn |
| Geçiş | Kesme |
| Yedek | `own` tam kare kart |

## S12
**Anlatım**
> And all of it is happening around you.
> The real question is whether any of it happens when you're not there.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 devam. 24:35–25:15 burada biter; kalan süre için döngü ya da 25:25'e uzatma (EP seçer). Sessiz B-roll, letterbox |
| Kamera/hareket | — |
| Grafik | Yok |
| Ses | Son satırda müzik kesilir, kısa sessizlik, ardından bölüm stingi |
| Süre | ~9 sn |
| Geçiş | Kesme → S13 kartı |
| Yedek | `color` `#0A0A0A` |

---

# §3 · Thesis (kart: "Who Lives When You Look Away?" / "Two Leads and a Cast")

## S13
**Anlatım:** — (bölüm kartı)

| Alan | İçerik |
|---|---|
| Görüntü | `own` — `RetroTitleCard`, tam kare. Başlık: öneri "Who Lives When You Look Away?" / alternatif "Two Leads and a Cast" |
| Kamera/hareket | Retro geçiş (bölüm başı) |
| Grafik | Bebas Neue başlık |
| Ses | Bölüm stingi |
| Süre | ~2.5 sn |
| Geçiş | Retro geçiş |
| Yedek | — |

## S14
**Anlatım**
> So here's my read, up front.
> By Rockstar's own account, two people in this world keep a life going when you look away.
> Everyone else was crafted like a cast, built to act on you while you're there.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 31:00–31:24, sessiz B-roll, defocus (arka plan), letterbox |
| Kamera/hareket | Defocus montajda; ek hareket yok |
| Grafik | Yok. Vuruşlar S16'da |
| Ses | Alçak, düşünceli müzik yatağı |
| Süre | ~15 sn |
| Geçiş | Kesme |
| Yedek | `color` `#0A0A0A` + `GrainOverlay` |

## S15
**Anlatım**
> And whether they keep living once you're gone is the question I'm taking to the evidence.
> What I can show you is how Rockstar built this cast, what players have posted since launch, and the one clip that pushes back on everything I just said.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 31:00–31:24 devam (gerekirse döngü), defocus, letterbox. "the one clip that pushes back" öbeğinde `clip` — BAR'dan ~1 sn sessiz flaş, tam kare, letterbox yok, sonra S40 31:00–31:24'e geri |
| Kamera/hareket | Flaş sert kesmeyle girip çıkar; klipte vurgu yok |
| Grafik | Flaş boyunca `FootageFrame` atıf satırı: "u/Ember57 · r/GTA6 · Nov 23, 2026" |
| Ses | Flaşta müzik bir an düşer (sound-designer) |
| Süre | ~18 sn |
| Geçiş | Kesme |
| Yedek | Flaş için `own`: ~1 sn kaynak kartı ("One player's clip" + birebir satır). Zemin için `color` |

## S16
**Anlatım**
> Two people. A cast. A world.

| Alan | İçerik |
|---|---|
| Görüntü | `own` — başlık vuruşları (G3), tam kare, G-C zemin |
| Kamera/hareket | Her öbek kendi kelimesiyle gelir: "TWO PEOPLE" / "A CAST" / "A WORLD" |
| Grafik | Bebas Neue, büyük, bol boşluk |
| Ses | Her vuruşta alçak, kısa bir darbe |
| Süre | ~3 sn |
| Geçiş | Kesme |
| Yedek | — |

## S17
**Anlatım**
> And I'll keep three piles apart the whole way: what Rockstar said, what's been seen, and what nobody can prove.

| Alan | İçerik |
|---|---|
| Görüntü | `own` — üç yığın panosu (G2), tam kare |
| Kamera/hareket | Sütunlar adı söylendikçe yanar: SAID → SEEN → CAN'T PROVE |
| Grafik | Sütun başlıkları Press Start 2P (kısa etiket). İnce sütun çizgileri; yanan sütunun çizgisi sinyal renginde (çizgi, metin değil) |
| Ses | Her sütunda küçük bir UI tıkı |
| Süre | ~8 sn |
| Geçiş | Kesme → S18 kartı |
| Yedek | — |

---

# §4 · Two people (kart: "Jason and Lucia, Off-Screen" / "When You Switch Away")

## S18
**Anlatım:** — (bölüm kartı)

| Alan | İçerik |
|---|---|
| Görüntü | `own` — `RetroTitleCard`, tam kare. Başlık: öneri "Jason and Lucia, Off-Screen" / alternatif "When You Switch Away" |
| Kamera/hareket | Retro geçiş |
| Grafik | Bebas Neue başlık |
| Ses | Bölüm stingi |
| Süre | ~2.5 sn |
| Geçiş | Retro geçiş |
| Yedek | — |

## S19
**Anlatım**
> Start with the two people.
> GTA 6 has two leads, Jason and Lucia, and you can switch between them.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — ROOFTOP (resmi görsel, 3840×2160), letterbox, geniş kadraj |
| Kamera/hareket | Geniş kadrajdan çok yavaş push-in başlar, S20–S21 boyunca sürer |
| Grafik | `FootageFrame` atıf satırı bölüm boyunca: resmi görsel olduğunu söyleyen metin (öneri "Official artwork · Rockstar Games"; karar EP). Görsel "oyun içi" gibi sunulmaz |
| Ses | Sıcak ama gizemli müzik yatağı |
| Süre | ~8 sn |
| Geçiş | Kesme |
| Yedek | `own`: tam kare G7 halkası, `color` zemin |

## S20
**Anlatım**
> By Rockstar's account, the one you're not playing doesn't just sit there waiting.
> Nelson told IGN that when you're not playing Jason, he has his own routine.
> Sometimes at the safehouse, he said, sometimes out doing various things.
> He described the challenge as putting Jason and Lucia on schedules that feel believable.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — ROOFTOP, push-in sürüyor · `own` — 24 saat halkası bindirmesi (G7) + kaynak kartı (G1) |
| Kamera/hareket | Push-in iki karaktere doğru. Halka yavaşça tur atar (dekoratif, saat göstermez) |
| Grafik | Halka etiketi: "said · Rob Nelson via IGN · before launch". Kart, tırnaksız: "Rob Nelson, Rockstar North · via IGN · before launch · read via a republished copy" (C10, C11) |
| Ses | — |
| Süre | ~21 sn |
| Geçiş | — |
| Yedek | `own`: tam kare halka ve kart |

## S21
**Anlatım**
> Hold on to that word. Feel.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — ROOFTOP, push-in durur (sabit kare) · `own` — vuruş kelimesi (G3) |
| Kamera/hareket | Hareket durur. "Feel." kelimesinde tek kelime belirir |
| Grafik | "FEEL" Bebas Neue, halkanın ortasında. Altyazıda vurgu yok (E3-b); bu ayrı bir başlık vuruşu |
| Ses | Müzik bir an düşer |
| Süre | ~3 sn |
| Geçiş | Kesme |
| Yedek | `own` tam kare "FEEL" |

## S22
**Anlatım**
> Then the reviews came in, and they don't agree.
> One reviewer describes the other lead following a literal daily routine: waking up, making coffee, heading out.
> Another says whoever you leave behind keeps living their life, so a switch might drop you into Jason's gym set, or catch Lucia mid-stroll down the beach.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — ROOFTOP, defocus, letterbox · `own` — bölünmüş inceleme kartları (G8), sol taraf |
| Kamera/hareket | "they don't agree" satırında ekran ikiye bölünür. Sol kartlar sırayla girer |
| Grafik | Sol: "literal daily routine · Gfinity" (C21), sonra "keeps living their life · But Why Tho?" (C65). Etiket: "review copy · before release". Tırnak yok |
| Ses | Tempo hafifçe artar |
| Süre | ~22 sn |
| Geçiş | Kart değişimleri kesmeyle |
| Yedek | `own`: aynı kartlar `color` zemin üzerinde |

## S23
**Anlatım**
> Then there's TheSixthAxis.
> Their reviewer wrote that when you switch, the other character never really seems to be in the middle of doing things, the way Michael, Franklin and Trevor were in GTA 5.
> Same game. Opposite reads. And all of them written from review copies, before release.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — ROOFTOP, defocus · `own` — bölünmüş kartlar, sağ taraf |
| Kamera/hareket | Sağ kart girer. "Opposite reads" öbeğinde iki taraf yan yana kalır |
| Grafik | Sağ: "never really in the middle of doing things · TheSixthAxis" (C66). "review copies, before release" satırında iki tarafın altına ortak etiket: "all from review copies · before release" (C68). Tırnak yok |
| Ses | — |
| Süre | ~20 sn |
| Geçiş | — |
| Yedek | `own` |

## S24
**Anlatım**
> Whether that day is really running in the background, or set up the moment you switch, nobody outside Rockstar can tell.
> Still, that's the closest thing to a yes on the record. And it's about two people.
> So what about everyone else? Are they just set dressing?

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — ROOFTOP, kartlar kalkar, görsel geniş kadraja döner (letterbox). "So what about everyone else?" satırında sert kesme → `clip` — S40 8:20–8:30, sessiz B-roll, letterbox (~4 sn) |
| Kamera/hareket | Rooftop'ta yavaş pull-back (push-in'in tersi). S40'ta ek hareket yok |
| Grafik | Yok. S40 aralığında ekranda altyazı ya da etkileşim istemi varsa aralık daraltılır (karede kontrol) |
| Ses | Son soruda müzik açılır, ardından bölüm stingi |
| Süre | ~19 sn |
| Geçiş | Kesme → S25 kartı |
| Yedek | S40 aralığı için: ROOFTOP geniş kadrajda kal ya da `color` |

---

# §5 · A cast (kart: "The Cast Rockstar Built" / "Faces, Moves and Lines")

## S25
**Anlatım:** — (bölüm kartı)

| Alan | İçerik |
|---|---|
| Görüntü | `own` — `RetroTitleCard`, tam kare. Başlık: öneri "The Cast Rockstar Built" / alternatif "Faces, Moves and Lines" |
| Kamera/hareket | Retro geçiş |
| Grafik | Bebas Neue başlık |
| Ses | Bölüm stingi |
| Süre | ~2.5 sn |
| Geçiş | Retro geçiş |
| Yedek | — |

## S26
**Anlatım**
> Here's where the craft gets a little ridiculous.
> Start with The New York Times.
> The paper reported that instead of using procedural generation to mix and match body parts and clothes, Rockstar went for a bespoke approach.
> Rockstar North's Aaron Garbut told the Times they art-directed each one of the game's NPCs individually.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 25:15–25:55, sessiz B-roll, letterbox · `own` — kaynak kartları |
| Kamera/hareket | — |
| Grafik | "Start with The New York Times" satırında: "The New York Times · before launch · read via a republished copy". Garbut satırında ad kartı, tırnaksız: "Aaron Garbut, Rockstar North · via The New York Times · before launch" (C27) |
| Ses | Müzik daha oyunbaz bir tona geçer (sound-designer) |
| Süre | ~22 sn |
| Geçiş | Kart değişimleri kesmeyle |
| Yedek | `own` tam kare kartlar |

## S27
**Anlatım**
> That's how they look, not how they behave.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 devam, sessiz B-roll · `own` — Garbut kartına ek satır |
| Kamera/hareket | — |
| Grafik | Garbut kartının altına küçük Inter satır: "appearance · not behaviour" (C27 sınırı) |
| Ses | — |
| Süre | ~3 sn |
| Geçiş | — |
| Yedek | `own` |

## S28
**Anlatım**
> Rockstar also gave the Times a number: well over six hundred thousand animations.
> GTA 5 had fifty-five thousand. Red Dead 2 had three hundred thousand.
> That's across the whole game, not just the people. But still: more than double Red Dead 2.

| Alan | İçerik |
|---|---|
| Görüntü | `own` — sayı sayacı (G4), tam kare, G-C zemin |
| Kamera/hareket | Sayaç yükselerek sayar: önce "GTA VI 600,000+", sonra "GTA V 55,000" ve "RDR2 300,000" çubukları. "more than double" öbeğinde RDR2 çubuğunun iki katı işaretlenir |
| Grafik | Sayılar Bebas Neue. Dipnot her an görünür: "animations across the whole game · Rockstar via The New York Times · read via a republished copy" (C28). Hiçbir yerde "NPC animations" yazmaz |
| Ses | Sayacın her basamağında hafif bir tık; "more than double" öbeğinde kısa bir vuruş |
| Süre | ~17 sn |
| Geçiş | Kesme |
| Yedek | — |

## S29
**Anlatım**
> Then there's what they say.
> Rockstar's Rupert Humphries told LOVE magazine the studio has a specific team of pedestrian dialogue writers in LA.
> A whole team, writing for the people you walk past.
> About all that street chatter, he said, "none of us see it as background."

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 (25:15–25:55'in kalanı ya da döngü), sessiz B-roll, letterbox · `own` — daktilo kartı. "A whole team, writing…" satırında `clip` — N1 0:00–0:15, sessiz B-roll, letterbox. N1 yalnız bu 15 sn'den kullanılır |
| Kamera/hareket | Daktilo kartı harf harf açılır |
| Grafik | Kart: "pedestrian dialogue writers · Los Angeles · Rupert Humphries, LOVE" (C17). C29 satırı ekranda tırnaksız; tırnak ancak bir insan LOVE sayfasını kontrol ettikten sonra. N1 için atıf satırı karar bekliyor (EP) |
| Ses | Daktilo sesi çok hafif (birebir bir oyun sesi değil) |
| Süre | ~18 sn |
| Geçiş | Kesme |
| Yedek | N1 için: S40 25:15–25:55 ya da `own` daktilo kartı tam kare |

## S30
**Anlatım**
> And then there's David Hynd, also from Rockstar.
> He told VICE they roughly tripled or quadrupled the dialogue lines per NPC.
> They added groups, like joggers and dog walkers.
> And they wrote lines for after you interact with someone, so people don't feel like they just switch off.

| Alan | İçerik |
|---|---|
| Görüntü | `own` — tam kare bilgi kartı (G1 tam kare biçimi), G-C zemin |
| Kamera/hareket | Maddeler satır satır girer |
| Grafik | Başlık: "David Hynd, Rockstar · VICE" (C8). Maddeler (Inter): "dialogue lines per NPC · roughly ×3–4" · "new groups · joggers, dog walkers" · "lines for after an interaction". Küçük piksel ikonlar isteğe bağlı (retro vurgu) |
| Ses | Her maddede küçük bir UI tıkı |
| Süre | ~19 sn |
| Geçiş | Kesme |
| Yedek | — |

## S31
**Anlatım**
> Hynd's got one more line in this story, by the way.
> So no, I don't think these are extras. They're a cast.

| Alan | İçerik |
|---|---|
| Görüntü | `own` — Hynd kartı küçülerek köşeye çekilir ("one more line" çağrısı). "They're a cast." öbeğinde başlık vuruşu (G3) "A CAST", tam kare |
| Kamera/hareket | — |
| Grafik | "A CAST", Bebas Neue (§3'teki vuruşun dönüşü) |
| Ses | Vuruşta alçak bir darbe |
| Süre | ~8 sn |
| Geçiş | Kesme |
| Yedek | — |

## S32
**Anlatım**
> But a cast with great costumes and good lines is still waiting for its cue.
> So what happens when you walk on stage?

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 25:15–25:55'ten bir alt aralık (döngü), sessiz B-roll, letterbox |
| Kamera/hareket | — |
| Grafik | Yok |
| Ses | Son soruda müzik kesilir, ardından bölüm stingi |
| Süre | ~9 sn |
| Geçiş | Kesme → S33 kartı |
| Yedek | `color` `#0A0A0A` |

---

# §6 · A world (kart: "From Red Dead to Vice City" / "Staged or Spontaneous?")

## S33
**Anlatım:** — (bölüm kartı)

| Alan | İçerik |
|---|---|
| Görüntü | `own` — `RetroTitleCard`, tam kare. Başlık: öneri "From Red Dead to Vice City" / alternatif "Staged or Spontaneous?" |
| Kamera/hareket | Retro geçiş |
| Grafik | Bebas Neue başlık |
| Ses | Bölüm stingi |
| Süre | ~2.5 sn |
| Geçiş | Retro geçiş |
| Yedek | — |

## S34
**Anlatım**
> According to Rockstar, they react to you.
> Nelson told IGN the NPC interaction system is returning from Red Dead Redemption 2, evolved.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 25:55–26:40, sessiz B-roll, letterbox; çıkış 26:40'tan önce · `own` — soy hattı (G6) + Nelson kartı (G1) |
| Kamera/hareket | Soy hattı soldan sağa çizilir |
| Grafik | Soy hattı: "Red Dead Redemption 2 (2018) → GTA VI (2026)" (C62, C1). Ok üstünde küçük etiket "returning · evolved". Kart, tırnaksız: "Rob Nelson · via IGN · before launch" (C13) |
| Ses | Müzik "said" ritmine girer: düzenli, ölçülü |
| Süre | ~9 sn |
| Geçiş | Kesme |
| Yedek | `own` tam kare soy hattı ve kart |

## S35
**Anlatım**
> Back in 2018, reviewers wrote that in Red Dead 2, walking up to a stranger usually meant a choice: be friendly, or start trouble.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 devam, sessiz B-roll · `own` — RDR2 kartı |
| Kamera/hareket | — |
| Grafik | Kart: "be friendly / start trouble · 2018 reviews: Kotaku, Hypebeast" (C63). Menü görseli yok, yan yana karşılaştırma yok, oyun içi seçenek etiketi yok (C64) |
| Ses | — |
| Süre | ~10 sn |
| Geçiş | Kesme |
| Yedek | `own` tam kare |

## S36
**Anlatım**
> Nelson said they pushed that kind of interaction as far as they could in Red Dead 2, and that GTA 6 takes it much further.
> That's a family line, not a carbon copy.
> And it makes Red Dead 2 the bar Rockstar set for itself.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 devam (25:55–26:40), sessiz B-roll · `own` — soy hattı geri gelir |
| Kamera/hareket | "much further" öbeğinde ok uzar. "the bar Rockstar set for itself" öbeğinde RDR2 noktasından yatay, ince bir sinyal rengi çizgi çekilir ("çıta"). Bu çizgi S57'de geri gelir |
| Grafik | Kart, tırnaksız: "Rob Nelson · via IGN · before launch" (C31). "family line, not a carbon copy" öbeğinde soy hattının altına küçük etiket: "lineage · not the same system" (C64) |
| Ses | — |
| Süre | ~18 sn |
| Geçiş | — |
| Yedek | `own` tam kare |

## S37
**Anlatım**
> And Nelson's pitch for the result: the world will act on you, as well as you acting on it.
> That's what Rockstar said. Here's what players have posted.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 devam (gerekirse 25:55'ten döngü), sessiz B-roll · `own` — Nelson kartı. "That's what Rockstar said." öbeğinde tam kare üç yığın panosu (G2) kısa dönüş: SAID sütunu yanar |
| Kamera/hareket | "Here's what players have posted." öbeğinde sert kesme (S38'e) |
| Grafik | Kart, tırnaksız: "the world will act on you · Rob Nelson via IGN · before launch" (C12) |
| Ses | Kesmede müzik değişir: "said" ritminden "posted" ritmine |
| Süre | ~12 sn |
| Geçiş | Sert kesme |
| Yedek | `own` |

## S38
**Anlatım**
> Back to that pedestrian at the other end of the scope.
> Whether Rockstar planned that exact moment, nobody outside the studio has said.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — SCOPE, ~3–4 sn, sessiz B-roll, tam kare (aralık EP) · ardından `own` — üç yığın panosu, tam kare |
| Kamera/hareket | Klipte vurgu yok. "nobody outside the studio has said" öbeğinde panoya kesme; CAN'T PROVE sütunu yanar |
| Grafik | Klip boyunca `FootageFrame`: "u/newmaker--- · r/GTA6unmoderated · Nov 2026". Pano satırı (CAN'T PROVE): "planned or not · no statement" (C70) |
| Ses | — |
| Süre | ~9 sn |
| Geçiş | Kesme |
| Yedek | SCOPE için `own` kaynak kartı (S01 ile aynı) |

## S39
**Anlatım**
> Separately, two outlets have written up completely different player clips.
> ShiftDelete describes carjacking victims who fight back.
> And indy100 says there's a dog on a jet ski that can give players a lift.
> Yes. Really.

| Alan | İçerik |
|---|---|
| Görüntü | `own` — yalnız metin kartları, tam kare, G-C zemin. Görüntü yok. Bu blok dürbün ya da bar klibinin üstüne ya da yanına konmaz |
| Kamera/hareket | İki kart sırayla girer. "Yes. Really." öbeğinde ikinci kart bir an tutulur |
| Grafik | "drivers fighting back · player clips on X · reported by ShiftDelete" (C73) · "dog on a jet ski · player clips on X · reported by indy100" (C72). **Ayrılabilir blok:** senaryodan çıkarılırsa bu kartlar da çıkar |
| Ses | "Yes. Really." öbeğinde müzik bir an durur |
| Süre | ~15 sn |
| Geçiş | Kesme |
| Yedek | — |

## S40
**Anlatım**
> Here's the pattern I see. Every one of these happens with a player right there.
> Of course it does. A clip is what the world looks like when someone's there to film it.
> Which is exactly when a cast does its best work.

| Alan | İçerik |
|---|---|
| Görüntü | `own` — üç yığın panosu (G2), tam kare |
| Kamera/hareket | "Here's the pattern I see" öbeğinde SEEN sütunu yanar ve satır eklenir |
| Grafik | SEEN sütunu: "with the player right there" (C84, anlatıcının okuması) |
| Ses | — |
| Süre | ~17 sn |
| Geçiş | Kesme |
| Yedek | — |

## S41
**Anlatım**
> Now for Hynd's one more line.
> He told VICE the goal was to make every NPC feel unique, and to blur the lines between the ambient world and scripted content.
> So if you can't tell which of these moments was planned, maybe that's the whole point.

| Alan | İçerik |
|---|---|
| Görüntü | **İsteğe bağlı** `clip` — N2 0:00–0:10, sessiz B-roll, letterbox, yalnız "Now for Hynd's one more line." ve kartın girişi boyunca (~6–8 sn). Ekrandaki küfürlü altyazı kırpılır ya da bulanıklaştırılır (kullanıcı kararı). Ardından `own` — Hynd kartı tam kare, satırın geri kalanı ve "So if you can't tell…" boyunca |
| Kamera/hareket | N2'de ek hareket yok. Tam kare karta kesme "blur the lines" öbeğinden önce yapılır; satır bir klip örneği gibi görünmesin diye |
| Grafik | Kart: "David Hynd, Rockstar · VICE" (C7), altında tırnaksız Inter: "every NPC feel unique · blur ambient and scripted". N2 atıf satırı karar bekliyor (EP) |
| Ses | — |
| Süre | ~18 sn |
| Geçiş | Kesme |
| Yedek | N2 kullanılmazsa ya da montaja giremezse: baştan sona `own` Hynd kartı tam kare |

## S42
**Anlatım**
> But there's a catch.
> Everything Rockstar's developers say in this video was published before the game came out.
> Keep that in mind for the verdict.

| Alan | İçerik |
|---|---|
| Görüntü | `own` — kaynak zaman çizgisi (G5), tam kare |
| Kamera/hareket | Geliştirici kaynakları tek tek "published before launch" damgası alır. Sağda "launch · Nov 19, 2026" işareti. "Keep that in mind for the verdict." öbeğinde çizgi bir an tutulur, sonra kesilir |
| Grafik | Kaynak adları: VICE · IGN · Kotaku (Marc Chambers) · The New York Times · LOVE. Damga Press Start 2P kısa etiket. Tarih metni metin renginde |
| Ses | Her damgada kuru bir vuruş; son öbekte sessizlik |
| Süre | ~10 sn |
| Geçiş | Kesme → S43 kartı |
| Yedek | — |

---

# §7 · The case against (kart: "Open 24 Hours" / "The NPC at the Bar")

## S43
**Anlatım:** — (bölüm kartı)

| Alan | İçerik |
|---|---|
| Görüntü | `own` — `RetroTitleCard`, tam kare. Başlık: öneri "Open 24 Hours" / alternatif "The NPC at the Bar" |
| Kamera/hareket | Retro geçiş |
| Grafik | Bebas Neue başlık |
| Ses | Bölüm stingi |
| Süre | ~2.5 sn |
| Geçiş | Retro geçiş |
| Yedek | — |

## S44
**Anlatım**
> So here's the strongest case against all of this.
> This world might need you completely. Everything you see could be staged for you.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 31:00–31:24, sessiz B-roll, letterbox |
| Kamera/hareket | — |
| Grafik | Yok |
| Ses | Daha karanlık bir müzik yatağı |
| Süre | ~9 sn |
| Geçiş | Kesme |
| Yedek | `color` `#0A0A0A` |

## S45
**Anlatım**
> And even admiring reviews flag limits.
> Kotaku points out that every store in the game is open twenty-four hours a day.
> Bits of video game-ness, it calls them.
> Gfinity says the world does have its limits.
> A world that truly didn't need you would close at night.

| Alan | İçerik |
|---|---|
| Görüntü | "And even admiring reviews flag limits." öbeğinde `own` — G5 zaman çizgisinin kısa dönüşü, tam kare (~3 sn). Ardından `clip` — S40 31:00–31:24 devam (gerekirse döngü), sessiz B-roll, letterbox · `own` — kartlar |
| Kamera/hareket | Zaman çizgisinde "reviews · from review copies, before release" bölmesi yanar; IGN ve NYT etiketlerinde "read via a republished copy" |
| Grafik | Kartlar, tırnaksız: "open 24 hours · Kotaku" (C22) · "does have its limits · Gfinity" (C22). Son satırda kart yok (anlatıcının görüşü) |
| Ses | — |
| Süre | ~19 sn |
| Geçiş | Kesme |
| Yedek | `own` tam kare kartlar |

## S46
**Anlatım**
> One more clue, and it cuts both ways.
> Rockstar's Marc Chambers told Kotaku the PS5 Pro isn't powerful enough to run the game's complex simulation at higher frame rates.
> So something heavy is running under the hood. He just doesn't say what.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 31:00–31:24 döngüsü ya da S40 24:35–25:55'ten bir alt aralık (EP seçer), sessiz B-roll, letterbox · `own` — Chambers kartı |
| Kamera/hareket | — |
| Grafik | Kart: "Marc Chambers, Rockstar · Kotaku" (C18). Altında tırnaksız Inter: "complex simulation · what is simulated: not stated" |
| Ses | — |
| Süre | ~17 sn |
| Geçiş | Kesme |
| Yedek | `own` tam kare kart |

## S47
**Anlatım**
> And then there's the clip I promised you. The one that pushes back on me.
> One player posted that the same NPC they'd beaten up earlier in the day found them at a bar.

| Alan | İçerik |
|---|---|
| Görüntü | "And then there's the clip I promised you." öbeğinde S40 sürer. "The one that pushes back on me." öbeğinde `color` `#0A0A0A` (~2 sn). "One player posted…" satırında `clip` — BAR, 21 sn, başından itibaren, sessiz, tam kare, letterbox yok |
| Kamera/hareket | Siyahtan sonra sert kesme. Klipte vurgu yok, hiçbir şey işaretlenmez |
| Grafik | BAR boyunca `FootageFrame`: "u/Ember57 · r/GTA6 · Nov 23, 2026" (birebir), klibin bütün süresi ve donmuş kare boyunca |
| Ses | Siyahta müzik kesilir; klipte alçak bir gerilim yatağı (klip sesi kapalı) |
| Süre | ~14 sn |
| Geçiş | Kesme |
| Yedek | `own`: tam kare kaynak kartı, "One player's clip" + "u/Ember57 · r/GTA6 · Nov 23, 2026" |

## S48
**Anlatım**
> If that's what it looks like, then something from that fight was kept while the player was off somewhere else.
> We can't tell how it happened, and Rockstar hasn't said.
> But look where it happened. The NPC still turned up right where the player was.
> So is that a world that kept living without you, or a scene that waited for you to walk back in?

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — BAR devam ediyor. Klip yaklaşık "Rockstar hasn't said" civarında biter. Son karesi dondurulur ve satırların geri kalanı boyunca tutulur (~13–14 sn). Son sorunun sonunda siyaha kararır (`color` `#0A0A0A`) |
| Kamera/hareket | Dondurmada zoom yok, işaretleme yok |
| Grafik | Atıf satırı dondurulmuş karede de sürer. Başka metin yok |
| Ses | Son soruda müzik çözülür; kararmadan sonra ~1 sn sessizlik, ardından bölüm stingi |
| Süre | ~26 sn |
| Geçiş | Siyaha kararma (gerekçe: senaryo bölümü açık bir soruyla kapatıyor) |
| Yedek | `own` kaynak kartı + `color` siyah. EP uzun bulursa: dondurma ~6 sn, ardından son soru `color` siyah üstünde |

---

# §8 · Conclusion (kart: "Built to Feel Alive" / "A City on Top of Red Dead")

## S49
**Anlatım:** — (bölüm kartı)

| Alan | İçerik |
|---|---|
| Görüntü | `own` — `RetroTitleCard`, tam kare. Başlık: öneri "Built to Feel Alive" / alternatif "A City on Top of Red Dead" |
| Kamera/hareket | Retro geçiş |
| Grafik | Bebas Neue başlık |
| Ses | Bölüm stingi |
| Süre | ~2.5 sn |
| Geçiş | Retro geçiş |
| Yedek | — |

## S50
**Anlatım**
> So. Does GTA 6's world need you?

| Alan | İçerik |
|---|---|
| Görüntü | `own` — üç yığın panosu (G2), tam kare, sütunlar boş |
| Kamera/hareket | Pano sakin girer |
| Grafik | Sütun başlıkları: SAID · SEEN · CAN'T PROVE |
| Ses | Yavaş, sıcak bir müzik yatağı başlar (sonuç temposu) |
| Süre | ~3 sn |
| Geçiş | Kesme |
| Yedek | — |

## S51
**Anlatım**
> What Rockstar said: two people carry on without you, on schedules built to feel believable.
> What's been seen: reviewers who can't agree on even that, and player clips, every one filmed with the player right there.
> And what nobody can prove: whether anyone else keeps living once you're gone.

| Alan | İçerik |
|---|---|
| Görüntü | `own` — pano devam |
| Kamera/hareket | Her sütun kendi satırı söylenirken dolar |
| Grafik | SAID: "two leads · own routine · before launch" (C10, C11). SEEN: "reviewers disagree · clips with the player there" (C68, C84). CAN'T PROVE: "everyone else, when you're gone" (C15, C25) |
| Ses | — |
| Süre | ~20 sn |
| Geçiş | — |
| Yedek | — |

## S52
**Anlatım**
> So on the question in the title, I can't give you a yes. Or a no.
> On the craft, though? That I can call.

| Alan | İçerik |
|---|---|
| Görüntü | `own` — dolu pano tutulur |
| Kamera/hareket | "On the craft, though?" öbeğinde pano çok yavaş geri çekilir |
| Grafik | Yeni metin yok |
| Ses | "Or a no." sonrasında kısa bir boşluk |
| Süre | ~10 sn |
| Geçiş | Kesme |
| Yedek | — |

## S53
**Anlatım**
> Think back to that pedestrian at the start. Whatever made them run, it happened while somebody was watching.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — SCOPE'tan tek bir dondurulmuş kare (EP seçer), sessiz, tam kare, letterbox yok |
| Kamera/hareket | Sabit, zoom yok |
| Grafik | `FootageFrame`: "u/newmaker--- · r/GTA6unmoderated · Nov 2026" |
| Ses | — |
| Süre | ~7 sn |
| Geçiş | Kesme |
| Yedek | `own` kaynak kartı (S01 ile aynı) |

## S54
**Anlatım**
> Maybe "doesn't need you" was never a simulation claim. Maybe it's a craft goal.
> Rockstar told the Times its NPCs were art-directed one by one.
> Humphries told LOVE a team writes lines for people you'll walk straight past.
> Nelson told IGN the world will act on you.
> And by the number Rockstar gave the Times, the game has more than double Red Dead 2's animations.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 24:35–25:55 baştan başlar (sonuç bölümü boyunca akar), sessiz B-roll, letterbox; çıkış 26:15'ten önce · `own` — hızlı kaynak kartları |
| Kamera/hareket | Sonuç temposu: görüntü kesmesi az (5–8 sn). Kartlar satırla gelir |
| Grafik | Tırnaksız kartlar: "art-directed one by one · Aaron Garbut via The New York Times" (C27) · "pedestrian dialogue writers · Rupert Humphries, LOVE" (C17) · "the world will act on you · Rob Nelson via IGN" (C12) · "RDR2 300,000 → GTA VI 600,000+ animations · whole game · Rockstar via The New York Times" (C28) |
| Ses | Müzik yavaşça büyür |
| Süre | ~26 sn |
| Geçiş | Kart değişimleri kesmeyle |
| Yedek | `own` tam kare kartlar |

## S55
**Anlatım**
> But remember the catch. That's all Rockstar, and all before launch.
> A Kotaku reviewer counted over a hundred different NPCs at a single tram station.
> That's what they saw, not how it works. And those were review copies, before release too.

| Alan | İçerik |
|---|---|
| Görüntü | "But remember the catch." öbeğinde `own` — G5 zaman çizgisi, tam kare (~5 sn). Ardından `clip` — S40 devam, sessiz B-roll, letterbox · `own` — Kotaku kartı |
| Kamera/hareket | Zaman çizgisinde S54'teki dört kart "before launch" damgası alır |
| Grafik | Kotaku kartı (S09'un dönüşü): "100+ different NPCs at one tram station · one Kotaku reviewer's count · review copy, before release" (C19). "dense, varied, reactive crowds" kartı **kullanılmaz** |
| Ses | Damgalarda kuru vuruşlar, sonra müzik geri gelir |
| Süre | ~16 sn |
| Geçiş | Kesme |
| Yedek | `own` tam kare |

## S56
**Anlatım**
> My call rests on two things: Rockstar's word, and what reviewers saw.
> This world doesn't need to prove it lives without you. It needs you to feel that it does.

| Alan | İçerik |
|---|---|
| Görüntü | `clip` — S40 devam (24:35–25:55 içinde), sessiz B-roll, letterbox |
| Kamera/hareket | Uzun, sakin çekim (5–8 sn) |
| Grafik | Yok |
| Ses | Müzik açılır |
| Süre | ~12 sn |
| Geçiş | — |
| Yedek | `color` `#0A0A0A` |

## S57
**Anlatım**
> So here's my verdict on the craft.
> Red Dead 2 set the bar for a decade. GTA 6 didn't just clear it — it built an entire city on top of it.

| Alan | İçerik |
|---|---|
| Görüntü | "So here's my verdict on the craft." öbeğinde `clip` — S40 sürer (S54'ten devam), sessiz B-roll, letterbox. Video başlık sorusu kartı (G10) burada **kullanılmaz** (varsayılan): S52 başlıktaki soruya evet/hayır verilemeyeceğini söylüyor; soru kartı hükümden hemen önce görünürse zanaat hükmü o sorunun cevabı gibi okunur. İsteğe bağlı, EP/kullanıcı kararı. Son satırda `clip` — COVER, letterbox, yavaş push-in · `own` — kapanış satırı kartı (G11) ve "çıta" çizgisi |
| Kamera/hareket | "Red Dead 2 set the bar" öbeğinde S36'daki ince sinyal çizgisi kadrajın alt üçte birinde belirir. "an entire city on top of it" öbeğinde COVER çizginin üstünde kalacak şekilde push-in tamamlanır. Bu son satır videodaki son anlatımdır |
| Grafik | Kapanış satırı kartı: anlatımın kendisi, Bebas/Inter, tırnaksız. Bu kart sürerken `CaptionTrack` gizlenir (aynı metin iki kez görünmesin). `FootageFrame` resmi görsel atıf satırı |
| Ses | Müzik doruğa çıkar, son kelimeden sonra çözülür |
| Süre | ~12 sn |
| Geçiş | Kesme |
| Yedek | COVER için `color` `#0A0A0A` + aynı kart ve çizgi |

## S58
**Anlatım:** — (son kart, son anlatım satırından sonra)

| Alan | İçerik |
|---|---|
| Görüntü | `own` — son kart (G12), tam kare, G-C zemin |
| Kamera/hareket | Sabit |
| Grafik | "Press Start Theory", Bebas Neue düz metin (logo ve wordmark yok). Diğer içerik karar bekliyor (son ekran öğeleri, abone çağrısı, sonraki video) |
| Ses | Müzik kuyruğu |
| Süre | ~10 sn (karar bekliyor) |
| Geçiş | Kesme |
| Yedek | — |
