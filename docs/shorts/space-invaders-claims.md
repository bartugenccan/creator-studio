# Space Invaders Short — iddia defteri

Durum: 2026-11-27, EP. Kapsam: `SI_Short` denemesindeki (spike worktree) her ekran yazısı.
Kural: ekrana yalnız bu tabloda **kullanılabilir** işaretli iddia girer.

Birincil teknik kaynak: computerarcheology.com Space Invaders disassembly (Code.html) ve donanım sayfası (Hardware.html, MAME sürücüsünden alıntı). Etiket **[resmi-teknik]**: oyunun kendi kodunun açıklamalı dökümü. Bu, yayıncı belgesi değil, kodun kendisidir.

| # | İddia | Kanıt | Etiket | Ekran |
|---|---|---|---|---|
| a | Her ekran karesinde **tek uzaylı** hareket eder / çizilir | Code.html: "The aliens are move/drawn one per interrupt which means it takes 55 interrupts." İmleç ekran-ortası kesmesinde (RST 8, satır 96) ilerler, çizim ekran-sonu kesmesinde (RST 10, satır 224, VBLANK) yapılır. Hardware.html: "256x224 at 60Hz". İki kesme/kare var ama uzaylı başına bir çift → kare başına bir uzaylı | [resmi-teknik] + çıkarım | **kullanılabilir**: "ONE ALIEN MOVES PER FRAME" |
| b | 55 uzaylı = 5 sıra × 11 | Code.html `InitAliens`: "Count to 55 (that's five rows of 11 aliens)" | [resmi-teknik] | **kullanılabilir**: "55 ALIENS = 55 FRAMES" |
| c | Filonun "kalp atışı" sesi ayrı bir zamanlayıcıdır; gecikmesi uzaylı sayısına göre tablodan seçilir | Code.html `FleetDelayExShip` / `TimeFleetSound`, tablo 1A11. Eşikler 50,43,36,28,22,17,13,10,8,7,6,5,4,3,2,1 → gecikmeler 52,46,39,34,28,24,21,19,16,14,13,12,11,9,7,5; "first num-aliens-value that is lower or the same as the actual". Örnek: 22–27 uzaylı → 28, 7 → 14, 2 → 7, 1 → 5 | [resmi-teknik] | **kullanılabilir**: "THE HEARTBEAT HAS ITS OWN TIMER". Sayaçta 28 → 14 gösterilebilir; birim "tick" yazılır (kare olduğu [belirsiz]) |
| c2 | Ses ve adımlar tam senkron değildir | Code.html: "The first delay value is 52 ... almost in sync with the number of aliens. It is a tad faster and you can observe the sound and steps getting out of sync." | [resmi-teknik] | kullanılabilir ama Short'ta gerek yok |
| d | Hızlanmanın nedeni **kısalan döngü**dür (55 karede bir tur → 1 karede bir tur) | (a) + (b)'nin sonucu: her uzaylı, tüm canlı uzaylılar sırayla birer kez hareket edince tekrar hareket eder; ölü uzaylı atlanır | [resmi-teknik] + çıkarım | **kullanılabilir**: "FEWER ALIENS · SHORTER LOOP", "NOT A BUG. A SHORTER LOOP." |
| d2 | Son uzaylı sağa giderken 2 yerine **3 piksel** adım atar (kodlanmış küçük bonus) | Code.html 00C2: "If there is one alien it will move right at 3"; 15BE: "Get moving-right delta X value of 2 (3 if just one alien left)" | [resmi-teknik] | **kullanılabilir** (isteğe bağlı doruk yazısı: "LAST ONE GETS +1 PIXEL") |
| d3 | 9'dan az uzaylıda uzaylı mermileri hızlanır (−4 → −5) | Code.html `SpeedShots`: "With less than 9 aliens on the screen the alien shots get a tad bit faster" | [resmi-teknik] | Short'ta yok |
| e | Nishikado hızlanmayı planlamadı; donanımın sonucu olarak keşfetti ve oyunda bıraktı | Röportajlara atıf yapan ikincil kaynaklar: Time Extension (2025), Wikipedia, Red Hot Cyber, Wired'a atıfla Gaming Retro. Birincil röportaj metni okunmadı | [web] | **yumuşak dille / ekranda yok**. "NOBODY PROGRAMMED IT" **kullanılmaz** (bkz. not) |

## Notlar
- **"NOBODY PROGRAMMED IT" çıkarıldı.** Yürüyüş hızı kodda bir hız değişkeni değil, döngü uzunluğunun sonucu. Ama kod hızlanmayı bilerek *destekliyor*: ses tablosu uzaylı sayısına göre hızlanıyor (c), son uzaylı +1 piksel alıyor (d2), mermiler hızlanıyor (d3). "Kimse programlamadı" demek bu yüzden yanlış olur.
  Yeni hook: **"WHY DO THEY SPEED UP?" → "THERE IS NO SPEED SETTING."** Yürüyüş adımı için hız ayarı yoktur; adım boyu 2 px sabittir, son uzaylı istisnadır. Bu (a)+(d) ile tutarlı.
- Yaygın anlatım "işlemci az uzaylıyı daha hızlı çiziyordu" (Wikipedia) mekanizmayı bulanık anlatır. Kod düzeyinde açıklama: her karede bir uzaylı; canlı uzaylı azaldıkça her uzaylının sırası daha sık gelir. Short bu ayrımı kullanır.
- Orijinal sprite, renk ve ses kullanılmaz. Görseller kendi low-poly tasarımımız; "Space Invaders" adı yalnız konuyu tanımlar.

## Kaynaklar
- https://www.computerarcheology.com/Arcade/SpaceInvaders/Code.html [resmi-teknik]
- https://www.computerarcheology.com/Arcade/SpaceInvaders/Hardware.html [resmi-teknik]
- https://www.timeextension.com/features/tomohiro-nishikado-on-making-space-invaders-and-what-makes-games-fun [web]
- https://en.wikipedia.org/wiki/Space_Invaders [web]
- https://www.redhotcyber.com/en/post/the-secret-behind-space-invaders-speed-a-technical-limitation-of-the-hardware [web]
