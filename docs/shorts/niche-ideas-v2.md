# Shorts konu önerileri v2: "her parça bir enstrüman"

Durum: 2026-11-27, araştırma alt ajanı (EP için). Kapsam: dikey, low-poly 3D + 8-bit/piksel görünüm, 35–45 sn, 128 BPM. Format kuralı: anlatılan nesnenin birkaç ayrı, döngüsel hareketli parçası olur ve her parçanın döngüsü bir enstrümanı tetikler (kick, hats/shaker, clap/snare, bass, stab). Video ağır çekimde başlar. Önce her parça ekran yazısıyla ve kendi tek vuruşuyla tanıtılır, sonra hız X2 adımlarla artar, gerçek hızda (ya da drop basamağında) bütün parçalar birlikte groove çalar. Bitmiş örnek: jet motoru (`jet-engine-claims.md`). v1 listesi: `niche-ideas.md`. Jet motoru (bitmiş) ve Space Invaders (reddedildi) ilk 5'e alınmadı.

EP kabulü (2026-11-27): kanıt standardına göre kontrol edildi; her sayının etiketi var, okunamayanlar [belirsiz]. Dikiş makinesinde "2 tur/ilmek" (patent) ile "1.100 ilmek/dk" (kılavuz) farklı makinelere ait; ekranda birlikte kullanılmadan önce aynı makine tipinde doğrulanmalı.

Zaman birimi: 128 BPM'de 1 vuruş = 0,469 sn, 1 ölçü (4 vuruş) = 1,875 sn. 20–24 ölçü = 37,5–45 sn. 16'lık nota = 8,53/sn (512/dk), 8'lik nota = 4,27/sn.

Bu dosyadaki sayıların hepsi bu oturumda okunan kaynaklardan gelir. Okunamayanlar [belirsiz] işaretlidir. Türetilen değerler "türetme" diye yazılır ve hesabı gösterilir.

## Puanlama (her ölçüt 1–5, toplam /25)
- **Aha**: Açıklama şaşırtıcı ya da tatmin edici mi?
- **Groove**: En az 4 ayrı döngüsel parça (4 enstrüman) var mı? 5 puan, 5 ve üzeri temiz döngüsel parça demektir. Tek seferlik vurgular (düdük, pilot girişi) parça sayılmaz. 4 ve üzeri puan yalnız dört ayrı döngüsel olay adlandırılabiliyorsa verilir. Parçaların hepsi aynı hızda dönüyorsa (yalnız faz farkı varsa) en fazla 3 verilir. Gerçek hız tempoya düşmüyorsa (drop gerçek hızda değil, ağır çekim basamağında kalıyorsa) 1 puan düşülür.
- **Çizim**: Basit primitiflerle low-poly olarak okunabilir mi?
- **Hook**: Tek satırlık bir soru ya da şok sayı var mı?
- **Kanıt**: Etikete mekanik olarak bağlıdır. Okunmuş [resmi] ya da [resmi-teknik] kaynak 5 ya da 4 alır. Yalnız [web] kaynak 3 alır. [belirsiz] ise 2 ya da daha az alır.

Eşitlik bozma: Σ eşitse önce gerçek hızı tempoya düşen konu, sonra Kanıt puanı yüksek olan öne geçer.

Etiketler: **[resmi]** resmi ya da birincil kaynak okundu · **[resmi-teknik]** teknik rapor, makale ya da patent okundu · **[web]** ikincil kaynak okundu · **[belirsiz]** doğrulanmadı ya da yalnız arama özetinde görüldü.

## Aday tablosu

| Niş | Video | Hook (EN) | Parçalar → enstrümanlar | Ana sayı + kanıt etiketi | Aha | Groove | Çizim | Hook | Kanıt | Σ |
|---|---|---|---|---|---|---|---|---|---|---|
| Mekanik | **Dikiş makinesi ilmeği** | HOW DOES A NEEDLE TIE A KNOT IT CAN'T REACH? | iğne → kick · döner kanca (ilmek başına 2 tur) → hats · iplik çekme kolu → clap · transport dişlisi → bass · ilmek kilitlenmesi → stab | Kanca her iğne döngüsünde 2 tur atar [resmi-teknik] patent US6047653A. Ev makinesinde en yüksek hız 1.100 ilmek/dk, yavaş modda 650 [resmi] üretici kılavuzu | 5 | 4 | 4 | 5 | 5 | **23** |
| Gündelik teknoloji / retro | **CRT tarama ışını** | YOUR OLD TV DREW 15,734 LINES A SECOND | satır taraması → hats · yatay geri dönüş (flyback) → shaker · dikey geri dönüş (her alan) → kick · tek/çift alan (her kare) → clap · ışın yoğunluğu → bass (sanatsal seçim) | 525 satır/kare, 2:1 geçmeli. Yatay frekans alt taşıyıcının 2/455'i. Türetme: 15.734,27 Hz ve 59,94 Hz [resmi] 47 CFR 73.682. Islığın flyback trafosundan gelmesi [web] | 5 | 3 | 4 | 5 | 5 | **22** |
| Mekanik | **Helikopter eğik plakası (swashplate)** | HOW DO SPINNING BLADES STEER? | pal geçişi → hats · pitch link alçalıp yükselir (turda 1) → kick · kuyruk rotoru → shaker · türbin → bass · pilotun cyclic girişi (plaka eğilir) → stab | Eğik plaka sabit kumandayı dönen girişe çevirir. Sabit ve dönen iki plakadan oluşur, pitch link'ler dönen plakayı pal kollarına bağlar [resmi] FAA HFH böl. 4. Rotor devri modele göre değişir. El kitabındaki 450 ve 300 rpm yalnız hesap örneğidir. Dört döngüsel parça; drop gerçek hızda değil (−1) | 5 | 3 | 4 | 4 | 5 | **21** |
| Biyoloji | **Kalp döngüsü** | AT 128 BPM, YOUR HEART IS THE KICK DRUM | SA düğümü kıvılcımı → hats · kulakçık sıkışması → shaker · AV kapakları kapanır "lub" → kick · karıncık sıkışması → bass · aort ve pulmoner kapaklar kapanır "dub" → clap | "Lub" AV kapaklarının, "dub" aort ve pulmoner kapakların kapanma sesidir. Döngü SA düğümünde yeniden başlar [resmi] NHLBI. Dinlenik nabız (10 yaş ve üstü, yetişkin) 60–100/dk [resmi] MedlinePlus | 4 | 3 | 4 | 5 | 5 | **21** |
| Uzay | **TRAPPIST-1 rezonans zinciri** | 7 PLANETS LOCKED IN ONE RHYTHM | 7 gezegen, her yörünge turu bir enstrüman | En dıştaki h'nin dönemi 18,77 gün. Yedi gezegenin hepsi üçlü rezonanslarla bağlı [resmi-teknik] Luger ve diğ. 2017. Komşu oranlar 8:5, 5:3, 3:2, 3:2, 4:3, 3:2 [web] Wikipedia. Gezegen başına dönemler (b–g) okunmadı [belirsiz]. Merdiven ters işler (gerçek hız günlerle ölçülür, hızlandırmak gerekir). Oranlar 4/4'e tam oturmaz | 5 | 3 | 5 | 4 | 4 | **21** |
| Mekanik | Buharlı lokomotif (2 silindir) (yedek) | WHY 4 CHUFFS PER WHEEL TURN? | çuf (turda 4) → hats · sol piston ön ölü nokta → kick · sol piston arka ölü nokta → clap · sağ piston ölü noktaları → bass · düdük (tek seferlik) → stab | Çift etkili iki silindirle turda dört itme [web] Wikipedia. Sağ krankın 90° kayık olduğu [belirsiz]. Walschaerts mekanizmasında eksantrik krank ana krankla 90° faz farklıdır [web]. Dört döngüsel parça, gerçek hızda tempoya oturur | 4 | 4 | 5 | 4 | 3 | 20 |
| Mekanik | Mekanik saat eşapmanı | YOUR WATCH TICKS 8 TIMES A SECOND | balans → kick · çatal (tik/tak) → hats/clap · eşapman çarkı → shaker · saniye çarkı → bass | 28.800 vph = 4 Hz [web] Quill & Pad (kaynakta bir yerde "28,000" yazım hatası var). Türetme: 28.800/3.600 = saniyede 8 vuruş. 128 BPM'de 16'lık 8,53/sn eder, gerçek hız tempoya %6,7 farkla oturur | 4 | 4 | 4 | 4 | 3 | 19 |
| Biyoloji | Sinekkuşu | 50 WINGBEATS A SECOND | kanat → hats · kalp → kick · nefes → bass · dil → clap | Süzülürken saniyede 50'den fazla kanat çırpar [web] Audubon (yakut boğazlı). Kalp ve nefes sayıları [belirsiz]. Sık geçen 1.260/dk değeri başka bir türe ait | 4 | 3 | 4 | 5 | 3 | 19 |
| Mekanik | Roket turbopompası | A PUMP THAT COULD DRAIN A POOL IN SECONDS | gaz jeneratörü → clap · türbin → bass · yakıt pompası → shaker · LOX pompası → hats · yanma odası → kick | Turbopompa dakikada 42.500 galon basar [resmi] Smithsonian NASM kaydı. Güç değeri [belirsiz]: kaynaklar arasında çelişki var. Hook'taki havuz kıyası türetilmedi. Konu jet motoruna çok benzer | 3 | 4 | 4 | 4 | 4 | 19 |
| Uzay | Mars helikopteri (koaksiyel) | SPINNING 2,400 RPM ON MARS | iki ters dönen rotor → hats/shaker · eğik plakalar → kick · gövde | ~2.400 rpm [belirsiz] (yalnız arama özetinde görüldü, JPL sayfası 403 verdi) | 4 | 3 | 4 | 5 | 2 | 18 |
| Oyun donanımı / 8-bit | NES ses çipi | THIS CONSOLE HAD ONLY 5 VOICES | 2 pulse → stab/lead · triangle → bass · noise → hats/snare · DPCM → kick | pulse, triangle, LFSR noise ve 1-bit DPCM kanalları. Oyunların çoğu yalnız dört programlı kanalı kullanır, sonraki oyunlar 5. kanal olan DPCM'i de kullanır [web] Wikipedia (Ricoh 2A03). Hareketli fiziksel parçası yok | 4 | 5 | 2 | 4 | 3 | 18 |
| Mekanik | Dokuma tezgâhı | THE MACHINE THAT TAUGHT COMPUTERS TO COUNT | ağızlık (çerçeveler) → kick · mekik atışı → hats · tarak vuruşu → clap · sarma → bass · çözgü salma → stab | Atkı/dk sayıları ve Jacquard–bilgisayar bağı [belirsiz] | 4 | 5 | 4 | 3 | 2 | 18 |
| Mekanik | Daktilo | WHY DOES A TYPEWRITER DING? | harf kolu → hats · şaryo eşapmanı → shaker · zil → stab · satır başı → kick · şerit → bass | Sayı yok [belirsiz] | 3 | 5 | 4 | 3 | 2 | 17 |
| Gündelik teknoloji | Mürekkep püskürtmeli yazıcı | THOUSANDS OF DROPS EVERY SECOND | kafa ateşlemesi → hats · kartuş arabası → kick · kâğıt besleme → bass | Ateşleme frekansı [belirsiz] | 4 | 3 | 4 | 4 | 2 | 17 |
| Ses | Leslie hoparlörü | WHY THIS SPEAKER SPINS | korna rotoru → hats · bas tamburu → bass · motor → kick | Rotor devirleri [belirsiz] | 4 | 4 | 4 | 3 | 2 | 17 |
| Mekanik | Stirling motoru | AN ENGINE THAT RUNS ON A CUP OF COFFEE | yer değiştirici → kick · güç pistonu → clap · volan → bass | [belirsiz] | 4 | 3 | 5 | 3 | 2 | 17 |
| Gündelik teknoloji | Lazer yazıcı | A MIRROR THAT SPINS FASTER THAN YOU CAN SEE | poligon ayna → hats · tambur → kick · şarj silindiri → shaker · toner → bass · fırın → clap | Ayna devri [belirsiz]. Ayna gerçek hızda tempoya düşmez (−1) | 4 | 4 | 3 | 3 | 2 | 16 |
| Gündelik teknoloji | Buzdolabı çevrimi | YOUR FRIDGE IS A HEAT PUMP | kompresör pistonu → kick · genleşme valfi → hats · fan → shaker · akış → bass | [belirsiz] | 4 | 3 | 4 | 3 | 2 | 16 |
| Ses | Müzik kutusu | THIS TINY FAN KEEPS THE TEMPO | silindir pimleri → stab · tarak dişleri → hats · hız regülatörü fanı → shaker · yay → bass | [belirsiz] | 3 | 4 | 4 | 3 | 2 | 16 |
| Ses | Hoparlör | WHAT DOES A SPEAKER ACTUALLY MOVE? | koni, bobin ve mıknatıs aynı hareketle çalışır (tek döngü) | [belirsiz] | 4 | 2 | 5 | 3 | 2 | 16 |
| Ses | Plak | THE MUSIC IS A WIGGLE | tabla → kick · iğne → hats | [belirsiz] | 4 | 2 | 4 | 4 | 2 | 16 |
| Biyoloji | Kedi mırlaması | HOW DOES A CAT PURR? | gırtlak kası, nefes alma, nefes verme | Mekanizma ve frekans [belirsiz] | 4 | 2 | 4 | 4 | 2 | 16 |
| Biyoloji | Ağaçkakan | HOW DOESN'T IT GET A HEADACHE? | gaga vuruşu → kick · baş geri çekme → hats | [belirsiz] | 4 | 2 | 4 | 4 | 2 | 16 |
| Ses | Pianola (player piano) | A PIANO READING PAPER | delikli rulo, körük, çekiçler | [belirsiz] | 3 | 4 | 3 | 3 | 2 | 15 |
| Gündelik teknoloji | Mikrodalga magnetronu | YOUR MICROWAVE IS A WHISTLE FOR RADIO | magnetron, döner tabla, karıştırıcı | 2,45 GHz [belirsiz] (bu oturumda okunmadı) | 4 | 2 | 3 | 4 | 2 | 15 |
| Mekanik | Silindirli kilit (pin tumbler) | — | Döngüsel değil (tek seferlik hizalama). Elendi | — | 4 | 1 | 5 | 3 | 2 | 15 |
| Uzay | Jiroskop / reaksiyon tekerleği | — | Tek dönen parça, groove zayıf | [belirsiz] | 3 | 2 | 4 | 3 | 2 | 14 |
| Mekanik | Fermuar | — | Tek parça, döngüsel değil. Elendi | — | 3 | 1 | 5 | 3 | 2 | 14 |
| Mekanik | Dört zamanlı motor | — | Referans videonun kendi konusu, sıranın sonunda | — | — | — | — | — | — | sonraya |

Dokuma tezgâhı ve daktilonun Groove 5 puanı, gerçek hızlarının tempoya oturduğu varsayımına dayanır [belirsiz]. Oturmuyorsa ikisi de 1 puan düşer.

Not: Groove'daki ana ayrım şu: dikiş makinesi, buharlı lokomotif ve kalp gerçek hızda 128 BPM'e oturuyor. CRT ve helikopter (jet motoru gibi) gerçek hızda ses tonuna dönüşüyor. Bu ikisinde drop bir ağır çekim basamağında çalar, gerçek hız son "reveal" olur.

## İlk 5, ayrıntılı

### 1. Dikiş makinesi ilmeği: Σ 23
**Hook:** HOW DOES A NEEDLE TIE A KNOT IT CAN'T REACH?

**Parça → enstrüman (ilmek = 1 vuruş, drop'ta 128 ilmek/dk):**
| Parça | Döngü oranı | Enstrüman | Kanıt |
|---|---|---|---|
| İğne kumaştan bobin bölgesine iner | ilmek başına 1 | kick (dört vuruş) | [web] Wikipedia, Lockstitch |
| Döner kanca üst ipliği yakalar, bobin kutusunun çevresinde dolaştırır | ilmek başına 2 tur (ikincisi boş tur) | hats (8'lik) | [resmi-teknik] US6047653A: "the rotary hook base makes two revolutions per each cycle of the needle bar"; ikinci tur "functionally an idle revolution" |
| İplik çekme kolu fazla ipliği yukarı çeker | ilmek başına 1, yukarı inişin iki katı hızlı çıkar | clap (2. ve 4. vuruşta; düzenleme kuralı) | [resmi-teknik] aynı patent: "moves in an arcuate path upwardly twice as fast as it moves in the downstroke"; çekme işlevi [web] Wikipedia |
| Transport dişlisi kumaşı ilerletir | ilmek başına 1 | bass (ara vuruş) | [belirsiz] faz zamanlaması okunmadı |
| İlmek kilitlenir | ilmek başına 1 | stab (ölçü başında) | [web] Wikipedia |

Not: Kancanın 2:1 oranı dışında bütün parçalar ilmek başına bir kez çalışır. Groove'u fazlar ve düzenleme kuralı (clap yalnız 2. ve 4. vuruşta) kurar, bu yüzden Groove 4 aldı. Ekranda faz açısı yazılmaz.

**Ölçü ölçü akış (22 ölçü ≈ 41 sn):**
- 1–2: Hook kartı. Gerçek hızda bulanık iğne.
- 3–6, **SLOW MO** (1 ilmek = 4 ölçü): tek ilmek dört ölçüye yayılır. Etiketler sırayla çıkar ve her biri tek vuruş alır: `NEEDLE DOWN` (kick) → `HOOK GRABS THE THREAD` (hats ×2, `IT SPINS TWICE`) → `TAKE-UP LEVER PULLS` (clap) → `FEED DOG MOVES THE FABRIC` (bass) → `LOCKED` (stab).
- 7–8, **X2** (2 ölçüde 1 ilmek): aynı sıra, etiketler kısalır.
- 9–10, **X2** (ölçüde 1 ilmek).
- 11–12, **X2** (ölçüde 2 ilmek), hats yoğunlaşır.
- 13–20, **REAL SPEED, DROP** (vuruşta 1 ilmek = 128/dk): kick dört vuruş, hats 8'lik, clap 2. ve 4. vuruşta, bass ara vuruşta. Kamera kancanın içine girer.
- 21–22: Kapanış kartı `HOME MACHINES GO UP TO 1,100 A MINUTE`, kısa bir hızlı parça, başa dönüş.

Hız merdiveni türetmesi: drop = 128 ilmek/dk. Basamaklar 128 → 64 → 32 → 16 ilmek/dk (her biri X2). İlk tanıtım 1 ilmek = 4 ölçü = 16 vuruş, yani 8 ilmek/dk.

**Ekran sayıları:**
- `THE HOOK SPINS TWICE PER STITCH`: [resmi-teknik] https://patents.google.com/patent/US6047653A/en (patentin önceki teknik tarifi, konvansiyonel döner kancalı makine). Bu cümle yalnız döner kancalı makineler için geçerlidir; ekranda ya da açıklamada "rotary hook" diye sınırlandırılmalı.
- `UP TO 1,100 STITCHES A MINUTE`: [resmi] https://manuals.bernette.com/b05_ACADEMY/en/1749411595.html ("The maximum sewing speed is 1100 stitches per minute", yavaş mod 650). Tek bir ev modeli içindir. Ekranda marka yazmaz. İki sayı farklı kaynaklardan gelir: bu modelin kanca tipi kılavuzda kontrol edilmedi [belirsiz], bu yüzden iki sayı aynı makineye ait gibi sunulmamalı.
- 128 ilmek/dk, bu modelin 650'lik yavaş modunun altında kalır, yani gerçekçi bir yavaş dikiş hızıdır (türetme).

### 2. CRT tarama ışını: Σ 22
**Hook:** YOUR OLD TV DREW 15,734 LINES A SECOND

**Parça → enstrüman:**
| Parça | Gerçek oran | Enstrüman | Kanıt |
|---|---|---|---|
| Dikey geri dönüş (her alan sonu) | 59,94/sn | kick | [resmi] 47 CFR 73.682 (türetme) |
| Kare tamamlanır (2 alan) | 29,97/sn | clap (2. ve 4. vuruş, gerçek 2:1 oran) | [resmi] "525, interlaced two to one in successive fields" |
| Satır taraması (soldan sağa) | alan başına 262,5 satır | hats (temsili: her 16'lık bir satır demeti) | [resmi] "scanned from left to right horizontally and from top to bottom vertically" |
| Yatay geri dönüş / flyback | satır başına 1 | shaker | [resmi] yatay frekans; flyback ilişkisi [web] |
| Işın yoğunluğu (piksel parlaklığı) | sürekli | bass/lead melodisi | sanatsal seçim, iddia yok |

**Ölçü ölçü akış (22 ölçü):**
- 1–2: Hook kartı. Siyah ekranda bir nokta soldan sağa çizgi çeker.
- 3–8, **SLOW MO**: ışın tek satır çizer (`ONE LINE`, hats), geri döner (`FLYBACK`, shaker), satırlar aşağı iner, alan biter (`BACK TO THE TOP`, kick), ikinci alan aradaki boşlukları doldurur (`INTERLACE`, clap). Etikette oran değil yalnız `SLOW MO` yazar.
- 9–14, **X2 ×3**: satırlar yoğunlaşır, 8-bit sprite belirmeye başlar.
- 15–20, **DROP** (1 alan = 1 vuruş): kick her alan, clap her kare, hats satır demetleri. Bu basamak gerçek hızın yaklaşık 1/28'idir (59,94 alan/sn ÷ 2,133 vuruş/sn ≈ 28,1), X2 zincirine tam oturmaz. Groove'dan 1 puan bu yüzden düştü.
- 21–22, **REAL SPEED**: görüntü durur, çizgiler görünmez olur. `15,734 LINES A SECOND`, `THAT WAS THE WHINE` (ses: düşük seviyeli ton ya da ton yerine dalga çizimi).

**Ekran sayıları ve hesap:**
- Alt taşıyıcı = 5 MHz × 63/88 = 3.579.545,45 Hz. Yatay = alt taşıyıcı × 2/455 = **15.734,27 Hz**. Dikey = yatay × 2/525 = **59,94 Hz**. Kare başına 525 satır, alan başına 262,5. [resmi] https://www.govinfo.gov/content/pkg/CFR-2023-title47-vol4/pdf/CFR-2023-title47-vol4-sec73-682.pdf (oranlar metinden okundu, sonuçlar türetmedir)
- `THAT WAS THE WHINE`: "vibrations from the transformer core caused by magnetostriction can often be heard as a high-pitched whine" [web] https://en.wikipedia.org/wiki/Flyback_transformer. Aynı sayfaya göre PAL'de 15.625 kHz'dir. Ekran yazısı "OLD TV" der, sayı NTSC'dir; Avrupa izleyicisi için dipnot gerekebilir.
- 15,7 kHz tonunun telefon hoparlöründe ve YouTube ses kodlamasında duyulup duyulmadığı [belirsiz]. Gerçek ton çalınmadan önce test edilmeli.
- Kanal notu: retro konu olduğu için Gaming (Press Start Theory) Shorts'una da uyar.

### 3. Kalp döngüsü: Σ 21 (eşitlikte öne geçer: gerçek hız tempoya düşer)
Ayrıntısı aşağıda, "Kalp döngüsü" başlığında.

### 4. Helikopter eğik plakası: Σ 21 (Kanıt 5)
**Hook:** HOW DO SPINNING BLADES STEER?

**Parça → enstrüman (drop'ta 1 rotor turu = 1 vuruş, 2 pallı çizim):**
| Parça | Döngü | Enstrüman | Kanıt |
|---|---|---|---|
| Pitch link en alt noktada (pal açısı en küçük) | turda 1 | kick | [resmi] FAA: "The rotating swash plate is connected to the pitch horns by the pitch links" |
| Pal geçişi (2 pal) | turda 2 | hats (8'lik) | pal sayısı çizim seçimi |
| Kuyruk rotoru | ana rotordan hızlı | shaker (16'lık) | [resmi] FAA: kuyruk rotoru torku dengeler; dişli kutusu çıkışı en uygun kuyruk rotoru devrine ayarlayabilir. Gerçek oran [belirsiz] |
| Türbin | ana rotordan çok hızlı | bass (sürekli) | [resmi] FAA: türbin devri modele göre 20.000–51.600 rpm |
| Pilot cyclic'i iter, plaka eğilir | tek seferlik giriş | stab (akor değişimi) | [resmi] FAA: "Both swash plates tilt and slide up and down as one unit" |

**Ölçü ölçü akış (22 ölçü):**
- 1–2: Hook kartı. Havada asılı low-poly helikopter.
- 3–8, **SLOW MO**: rotor yavaş döner. `STATIONARY PLATE`, sonra `ROTATING PLATE` (FAA: iki ana parça). `PITCH LINK` her turda inip kalkar (kick). `BLADE PASS` (hats). `TAIL ROTOR` (shaker). `TURBINE` (bass).
- 9–14, **X2 ×3**.
- 15–20, **DROP**: her 2 ölçüde bir cyclic girişi ve stab (`STICK FORWARD → DISC TILTS FORWARD`). Helikopter ritimle yön değiştirir.
- 21–22, **REAL SPEED**: paller bulanıklaşır, pal sesi, kapanış.

Not: Gerçek rotor devri modele bağlıdır. Drop basamağı gerçek hızın bir kesridir ve X2 zincirine tam oturmaz (FAA hesap örneğindeki 450 rpm ÷ 128 ≈ 3,5). Ekranda rpm yazılmaz, etiket yalnız `SLOW MO` / `REAL SPEED` olur. Darbeli pal sesinin en büyük kaynağının pal-girdap etkileşimi (BVI) olduğu ve bunun özellikle alçak hızlı alçalmada belirginleştiği [web] Wikipedia'dadır. Hook'ta bu iddia kullanılmaz.

**Ekran sayıları:**
- `ONE TILT. EVERY BLADE, EVERY TURN.` (mekanizma; "The purpose of the swash plate is to convert stationary control inputs from the pilot into rotating inputs"): [resmi] https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/helicopter_flying_handbook/hfh_ch04.pdf s. 4-6, 4-7 (Şekil 4-11)
- Sayı gösterilecekse yalnız `EXAMPLE: ENGINE 2,700 RPM → ROTOR 450 RPM (6:1)`: [resmi] aynı belge s. 4-11 ("As an example…"). Gerçek bir model değildir; ekranda "EXAMPLE" yazması zorunlu.

### 5. TRAPPIST-1 rezonans zinciri: Σ 21 (Kanıt 4)
**Hook:** 7 PLANETS LOCKED IN ONE RHYTHM

**Parça → enstrüman (her gezegenin bir yörünge turu = bir vuruş olayı):**
| Parça | Enstrüman | Kanıt |
|---|---|---|
| b (en içteki, en hızlı) | hats | sıralama [web] Wikipedia |
| c (b ile 8:5) | shaker | [web] |
| d (c ile 5:3) | clap | [web] |
| e (d ile 3:2) | kick | [web] |
| f (e ile 3:2) | bass | [web] |
| g (f ile 4:3), h (g ile 3:2; dönemi 18,77 gün) | stab / pad | 18,77 gün [resmi-teknik] arXiv 1703.04166; oranlar [web] |

Not: Oranlar tam sayılı ama 8:5 ve 5:3 4/4'e oturmaz; tempo ızgarası yerine polyritim olarak düzenlenir (Groove 3). Merdiven ters işler: video `REAL SPEED` ile başlar (her şey durur gibi), sonra `SPED UP` basamaklarıyla hızlanır. Basamak katsayıları gezegen dönemlerine bağlıdır ve b–g dönemleri okunmadığı için [belirsiz]; ekranda katsayı yazılmaz.

**Ölçü ölçü akış (22 ölçü):**
- 1–2: Hook kartı. Kırmızı cüce yıldız, 7 low-poly gezegen.
- 3–8, **REAL SPEED → SPED UP**: gezegenler sırayla etiketlenir, her biri yörüngesini tamamladığında tek vuruş çalar (`b`, `c`, … `h`).
- 9–14, **X2 ×3**: vuruşlar sıklaşır, desen tekrar etmeye başlar.
- 15–20, **DROP**: yedi katman birlikte çalar; ekranda `8:5 · 5:3 · 3:2 · 3:2 · 4:3 · 3:2`.
- 21–22: `EVERY PLANET LINKED TO ITS NEIGHBORS` ile kapanış.

**Ekran sayıları:**
- `OUTERMOST PLANET: 18.77 DAYS` ve `EVERY MEMBER LINKED` ("three-body resonances linking every member"): [resmi-teknik] https://arxiv.org/abs/1703.04166
- Komşu oranları: [web] https://en.wikipedia.org/wiki/TRAPPIST-1
- Gezegen başına dönemler (b–g) ekrana konacaksa önce birincil kaynaktan okunmalı [belirsiz].

### Yedek (6.): Buharlı lokomotif, Σ 20
**Hook:** WHY 4 CHUFFS PER WHEEL TURN?

**Parça → enstrüman (drop'ta 1 tekerlek turu = 2 vuruş):**
| Parça | Turda | Enstrüman | Konum | Kanıt |
|---|---|---|---|---|
| Sol piston ön ölü nokta | 1 | kick | vuruş 1 ve 3 | [web] çift etkili silindir |
| Sol piston arka ölü nokta | 1 | clap | vuruş 2 ve 4 | [web] |
| Sağ piston ölü noktaları (krank 90° kayık) | 2 | bass | ara vuruşlar | 90° krank aralığı [belirsiz] (okunan sayfalarda açıkça bulunmadı; "four impulses" ile tutarlı) |
| Egzoz çufu | 4 | hats (8'lik) | her yarım vuruş | [web] Wikipedia: "four impulses per revolution" |
| Düdük | tek seferlik | stab | drop girişi ve kapanış | — |

Gerçek hız türetmesi: 4 çuf = 8'lik nota ise 128 BPM'de saniyede 4,27 çuf ve 1,07 tekerlek turu eder. Bu, tekerlek çapına bağlı olarak yavaş bir kalkış hızıdır. Çap modele bağlı olduğu için ekranda km/s yazılmaz. Groove gerçek hızda doğal olarak oluşur.

**Ölçü ölçü akış (22 ölçü):**
- 1–2: Hook kartı. Duran lokomotif, buhar.
- 3–6, **SLOW MO** (1 tur = 4 ölçü, her ölçü çeyrek tur): `LEFT PISTON` (kick), `CHUFF` (hats), `RIGHT PISTON` (bass), `CHUFF`, `BACK STROKE` (clap), `CHUFF`... Sayaç `1 2 3 4 CHUFFS` gösterir.
- 7–8: `VALVE GEAR` kısa ara ekranı (Walschaerts; eksantrik krank ana krankla 90° faz farklı, [web]).
- 9–12, **X2, X2**.
- 13–20, **REAL SPEED, DROP**: düdük stab ile girer, kick/clap/bass/hats tam groove.
- 21–22: `2 CYLINDERS × 2 ENDS = 4 CHUFFS`, kapanış.

**Ekran sayıları:**
- `4 CHUFFS PER TURN`: [web] https://en.wikipedia.org/wiki/Cylinder_(locomotive) (iki silindirde "four impulses per revolution"; aynı sayfa 3 silindirde 6, 4 silindirde 8 diyor; takip videosu olabilir)
- Valf mekanizması 90° faz farkı: [web] https://en.wikipedia.org/wiki/Walschaerts_valve_gear ("90 degrees out of phase with the lead motion")
- "Çuf = egzoz buharı" ilişkisi bu oturumda birincil kaynakta okunmadı [belirsiz]. `EXHAUST` etiketi kullanılmadan önce doğrulanmalı. Kanıt 3 bu yüzden.

### Kalp döngüsü (3. sıra), ayrıntı
**Hook:** AT 128 BPM, YOUR HEART IS THE KICK DRUM

**Parça → enstrüman (1 kalp atımı = 1 vuruş):**
| Parça | Enstrüman | Kanıt |
|---|---|---|
| SA düğümü (döngü burada yeniden başlar) | hats (vuruştan hemen önce) | [resmi] NHLBI |
| Kulakçıklar kanı karıncıklara pompalar | shaker | [resmi] NHLBI |
| AV kapakları kapanır, "lub" | kick | [resmi] NHLBI |
| Karıncıklar kasılır | bass | [resmi] NHLBI |
| Aort ve pulmoner kapaklar kapanır, "dub" | clap (ara vuruş) | [resmi] NHLBI |

Not: Bütün parçalar atım başına bir kez çalışır, groove fazlardan kurulur (Groove 3). "Dub"un ara vuruşa denk gelmesi bir düzenleme seçimidir; gerçek sistol süresi [belirsiz] ve ekranda süre yazılmaz. 128, dinlenik aralığın (60–100) üstündedir; ekranda `AT REST` değil `WHEN YOU DANCE` yazılır. 128'in hangi efor düzeyine denk geldiği [belirsiz], sayı olarak verilmez.

**Ölçü ölçü akış (22 ölçü):**
- 1–2: Hook kartı. Low-poly kalp, kalp sesi.
- 3–8, **SLOW MO** (1 atım = 2 ölçü): `SPARK` (hats), `ATRIA PUMP` (shaker), `LUB = VALVES SHUT` (kick), `VENTRICLES SQUEEZE` (bass), `DUB = EXIT VALVES SHUT` (clap).
- 9–14, **X2, X2** (32 → 64 atım/dk, sonuncusu dinlenik banda girer: `RESTING: 60–100`).
- 15–20, **X2 = 128, DROP**: `WHEN YOU DANCE`.
- 21–22: `THE SOUND IS THE VALVES` ile kapanış.

**Ekran sayıları:**
- `LUB = AV VALVES · DUB = AORTIC + PULMONARY VALVES`: [resmi] https://www.nhlbi.nih.gov/health/heart/heart-beats
- `RESTING: 60–100 BEATS A MINUTE` (10 yaş ve üstü, yetişkin): [resmi] https://medlineplus.gov/ency/article/003399.htm
- Sağlık notu: ekranda tıbbi tavsiye ya da nabız ölçme talimatı yok.

## Kaynaklar
Bu oturumda metni okunanlar:
- [resmi-teknik] US6047653A (dikiş makinesi; önceki teknik tarifi): https://patents.google.com/patent/US6047653A/en
- [resmi] Ev dikiş makinesi kılavuzu, en yüksek dikiş hızı: https://manuals.bernette.com/b05_ACADEMY/en/1749411595.html
- [web] Lockstitch: https://en.wikipedia.org/wiki/Lockstitch
- [resmi] 47 CFR 73.682 (2023), TV iletim standartları: https://www.govinfo.gov/content/pkg/CFR-2023-title47-vol4/pdf/CFR-2023-title47-vol4-sec73-682.pdf
- [web] Flyback transformer: https://en.wikipedia.org/wiki/Flyback_transformer
- [resmi] FAA Helicopter Flying Handbook, Bölüm 4: https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/helicopter_flying_handbook/hfh_ch04.pdf
- [web] Blade-vortex interaction: https://en.wikipedia.org/wiki/Blade-vortex_interaction
- [web] Cylinder (locomotive): https://en.wikipedia.org/wiki/Cylinder_(locomotive)
- [web] Walschaerts valve gear: https://en.wikipedia.org/wiki/Walschaerts_valve_gear
- [resmi] NHLBI, How the Heart Beats: https://www.nhlbi.nih.gov/health/heart/heart-beats
- [resmi] MedlinePlus, Pulse: https://medlineplus.gov/ency/article/003399.htm
- [resmi-teknik] Luger ve diğ. 2017, A seven-planet resonant chain in TRAPPIST-1 (özet; Nature Astronomy 1, 0129): https://arxiv.org/abs/1703.04166
- [web] TRAPPIST-1: https://en.wikipedia.org/wiki/TRAPPIST-1
- [web] Quill & Pad, Hz ve vph: https://quillandpad.com/2020/03/25/fast-vs-slow-hertz-vs-vph-your-watchs-frequency-explained/
- [web] Audubon, Ruby-throated Hummingbird: https://www.audubon.org/field-guide/bird/ruby-throated-hummingbird
- [web] Ricoh 2A03: https://en.wikipedia.org/wiki/Ricoh_2A03
- [resmi] Smithsonian NASM, F-1 turbopump cutaway: https://airandspace.si.edu/collection-objects/rocket-engine-turbo-pump-cutaway-f-1/nasm_A19751580000

Okunamayanlar (403) ya da yalnız arama özetinde görülenler; bunlara dayanan sayılar [belirsiz]:
- JPL Ingenuity sayfası (403): ~2.400 rpm
- nesdev wiki APU (403): kanal ayrıntıları ve çerçeve sayacı frekansı
- F-1 turbopompa gücü (kaynaklar arasında çelişki: 55.000 hp ile ">20.000 hp")
- Sinekkuşu kalp atışı 1.260/dk (başka türe ait)
