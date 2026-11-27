# Araştırma: uzun videoların yanına Shorts + "8bitengine" stil çözümlemesi

2026-11-27 · yalnız araştırma; kod, ajan, şablon yazılmadı. Referans dosya: kullanıcının masaüstündeki `8bitengine.mp4` (Instagram reels, hesap `@8bitengineering`). Bu dosya yalnız referanstır: görüntüsü ve müziği kullanılmaz, kopyalanmaz. Çıkarılan şey kurgu ve ritim mantığıdır.

## 1. Dosyanın teknik özeti [çalıştırıldı]
- 720×1280 (9:16), 30 fps, H.264 ~2.8 Mbps · AAC 44.1 kHz stereo · **35.8 sn**.
- Loudness −14.1 LUFS, true peak −0.4 dBFS, LRA 7.9 LU. 0.2 sn'yi aşan sessizlik yok (−40 dB).
- **Konuşma yok:** faster-whisper (small, VAD) konuşma bulmadı. Anlatımın tamamı ekrandaki yazıyla yapılıyor.
- Sert kesme neredeyse yok (scene > 0.25 yalnız 3.77 sn). Video tek bir sürekli 3D/pixel sahneden oluşuyor. Değişen şeyler hız, yazı ve kamera.

## 2. Görüntünün yapısı [diskte: 0.5 sn aralıklı kontakt sayfaları]
Sahne: kesit hâlinde bir Wankel (rotary) motor, low-poly 3D ve pixel-art doku, lacivert zemin, krem gövde. Rotor tepeleri yeşil, pembe ve mor noktalarla işaretli. Sabit HUD öğeleri:
- sol üstte **hız rozeti** (`▶REAL SPEED` / `‖SLOW-MO 1/32`),
- sağ altta **RPM göstergesi** (sayı canlı değişiyor),
- ortada marka plakası,
- sol altta **bölüm sayacı** ("1 THREE CHAMBERS", "2 FASTER", "3 REAL SPEED").

| sn (±0.5) | hız | ekrandaki yazı | olay |
|---|---|---|---|
| 0–3 | real speed, 9000 RPM | HOW DOES A ROTARY ENGINE WORK? · 9,000 RPM: 300 BANGS A SECOND | hook: yakın plan, tam gaz, egzoz alevi |
| 3–4 | "SLOWING…" | — | tek sert kesme, RPM 3500'e düşüyor |
| 4–13 | 1/32 | NO PISTONS… → FUEL + AIR IN → SQUEEZED → SPARK! → BURNS + PUSHES → EXHAUST OUT → 3 SEALED CHAMBERS, 3 JOBS AT ONCE → …AND REPEAT | her evrede yalnız o odacığın konturu ve etiketi yanıyor; her patlamada "BANG!" yazısı |
| 13 | **X2** → 1/16 | 2X FASTER… …THEN DOUBLE IT | |
| ~16.5 | **X2** → 1/8 | — | yazı kalkıyor, yalnız BANG! |
| ~20.5 | **X2** → 1/4 | THE BANGS BLUR INTO THE ROTARY'S BUZZ | |
| ~22.5 | **X2** → 1/2 | (aynı) | |
| ~24.5 | **X2** → real speed | IDLE: 33 BANGS A SECOND | kamera geri çekilip motoru 3/4 açıdan gösteriyor |
| ~30 | real speed | NOW… FLOOR IT | RPM 1000 → 8950, kamera hızla yaklaşıyor, açılıştaki kareye dönüyor (döngü) |

Yazı bir kerede değil daktilo gibi harf harf beliriyor ("2 FAS…", "THE BANGS BLU…"). Her ekranda tek fikir ve en fazla 6–8 kelime var.

## 3. Ses mantığı [çalıştırıldı: onset, otokorelasyon, bant ve stereo ölçümü]
İki katman var:
1. **Müzik altlığı, sabit ~128 BPM** (vuruş 0.47 sn, ölçü 0.94 sn). Açılıştan bitişe tempo hiç değişmiyor; 0.47 ve 0.94 sn periyodu 1/16, 1/8, 1/4, 1/2 ve "floor it" bölümlerinin hepsinde baskın.
2. **Motor SFX'i**: patlama sıklığı görüntüdeki hızla birlikte artıyor. 1/32'de onset aralıkları ~0.9–1.2 sn (yaklaşık saniyede bir BANG). Hız arttıkça sıklaşıyor, gerçek hızda (0.025–0.09 sn) vızıltıya dönüşüyor. Videonun tezi ("the bangs blur into the buzz") sesle de anlatılıyor.

**Gerilim nasıl kuruluyor:** 4–17 sn arasında genel seviye ~5 dB düşüyor. Aynı aralıkta 4 kHz üstü enerji 12–20 dB iniyor ve stereo neredeyse mono oluyor (yan/orta −15…−27 dB; açılışta −1…−4 dB). Yani slow-mo boyunca müzik **alçak geçiren filtreden geçiriliyor ve daraltılıyor**. Her X2'de filtre biraz daha açılıyor. ~17 sn'den sonra enerji geri geliyor, 28–35 sn'de müzik yeniden tam genişlikte. Bu, klasik "filter sweep build → drop" kalıbının görüntüdeki hız artışına bağlanmış hâli.

**Hız geçişleri ve beat:** X2 anları kabaca 2 ölçüde (≈8 vuruş) bir geliyor, sona doğru 1 ölçüye (≈4 vuruş) iniyor (13 → 16.5 → 20.5 → 22.5 → 24.5 sn). Bu sıklaşma bir build hissi veriyor. [belirsiz]: zamanlar 2 fps örneklemeden geldiği için ±0.5 sn. Kareye kadar hizalama ölçülmedi.

**Düzeltme (4. tur, 2026-11-27, kullanıcının yeniden izleme isteğiyle) [çalıştırıldı: spektrogram + onset]:** Yukarıdaki "müzik altlığı" okuması yanlış yönlendirdi. Referansta melodili bir şarkı yok; ses **ekran olayına bağlı darbelerden** oluşuyor:
- 0–3 sn perdeli motor sesi; ~3.1 sn'de sessizlik ("SLOWING" kesmesi).
- 4–13 sn yavaş çekimde düzenli beat yok: her darbe bir etiket belirişine ve aynı anda yanan bölge konturuna denk geliyor (aralık 0.7–1.2 sn).
- ~13 sn'den sonra darbeler 128 BPM ızgarasına oturuyor; her X2'de ızgara bölünüp vızıltıya dönüyor. Altta yalnız kick/hat kadar sade bir beat ve kapalıdan açığa filtre.
- 28–35 sn perdesi yükselen motor ve açılış karesine dönüş.
Sonuç: kural **"ses = olay"**. Ayrı şarkı yazılmaz; her ses ekrandaki bir şeye kilitlenir.

## 4. Uzun videonun yanına Shorts: kurallar
- 3 dakikaya kadar kare ya da dikey videolar Shorts sayılıyor; bu kural 15 Ekim 2024'ten beri geçerli [resmi, [three-minute Shorts](https://support.google.com/youtube/answer/15424877?hl=en)].
- **1 dakikadan uzun bir Short'ta etkin bir Content ID talebi varsa video dünya genelinde engellenir** (oynatılmaz, önerilmez, para kazanmaz) [resmi, aynı sayfa ve [Music eligibility for Shorts](https://support.google.com/youtube/answer/13486873?hl=en)]. Oyun görüntüsü (ör. GTA VI) ya da telifli müzik içeren Short'lar bu yüzden **≤60 sn** tutulmalı. Bu stilin ~36 sn'lik süresi zaten bu sınırın altında.
- **Related video:** Studio'da bir Short'a kanaldaki bir uzun video bağlanabiliyor. Bağlantı, kanal adının altında tıklanabilir olarak görünüyor; özellik "advanced features" erişimi istiyor. Shorts açıklamasındaki URL'ler tıklanamıyor [resmi, [Add a related video](https://support.google.com/youtube/answer/14075157?hl=en)]. Uzun videoya trafik taşımanın desteklenen yolu bu.
- Studio'daki "Clips and Shorts" aracıyla kesilen Short'lar, kaynak uzun videoyu otomatik olarak related video ekliyor [resmi, aynı sayfa].
- Repoda `tools/src/publish/analytics.ts` zaten `SHORTS` trafik kaynağını tanıyor. Ölçüm tarafında ek iş yok.

## 5. Bu stilin Press Start Theory versiyonu (öneri)
Neden uygun: Görüntü tamamen **kendi üretimimiz** (Remotion ya da pixel-art). Oyun görüntüsü kullanılmadığı için hak riski yok ve Content ID sınırına takılmıyor. Kanal adı (Press Start) ve F-1'deki Press Start 2P vurgu fontu bu estetikle doğrudan örtüşüyor.

Şablon (30–45 sn, 9:16, 1080×1920):
1. **0–3 sn hook:** sistemin tam hızda, anlaşılmaz derecede hızlı hâli. Soru başlığı ve büyük bir sayı ("300 BANGS A SECOND" yerine örn. "2,000 NPCs, 1 frame").
2. **Yavaşlat:** "SLOWING…" ve 1/32. Tek sistem evre evre gösterilir; her evrede tek kontur, tek etiket. Her olay bir vuruşa oturur.
3. **Katlanarak hızlan:** X2 adımları, 2 ölçüden 1 ölçüye sıklaşır. Müzik filtresi her adımda biraz açılır.
4. **Gerçek hız + son vuruş:** "NOW… FLOOR IT" tipi bir doruk. Son kare ilk kareye bağlanır (döngü izlenme), related video uzun bölüme gider.

Gaming'e taşınabilecek konu örnekleri (her biri uzun videodaki bir iddiadan kesilebilir): bir oyunun NPC günlük programı, LOD ve kare bütçesi, bir frame'in çizimi, ağ kodundaki tick rate, polis "wanted" seviyesi mantığı. İddialar yine claim-ledger'a bağlı kalır.

Marka çatışmaları (karar kullanıcının):
- Gaming yönü "retro vurgu, sinematik ana sahne" ve E3-a (gömülü yazı yok). Bu stilde ise **ana anlatım tamamen ekran yazısı** ve sahne baştan sona retro. Shorts için ayrı bir kurgu profili gerekir.
- Referans videoda anlatım sesi yok. Kanal kuralı "anlatım kullanıcının sesi" diyor; burada ya sessiz anlatım (yalnız yazı + müzik + SFX) seçilir ya da istisna yazılır.
- Hat bugün yalnız 16:9 1920×1080 üretiyor (`creator-motion-system`, E1-b). Zamanlama da `words.json`'a bağlı; konuşmasız bir Short için **beat ızgarası** (BPM → kare) zamanlaması gerekir.

## 6. Hatta neler eklenmeli (uygulanmadı, pilot yayından sonra)
- 9:16 Remotion kompozisyon profili ve beat ızgarası yardımcısı (`kare = round((ofset + n·60/BPM)·30)`).
- Müzik kütüphanesine BPM ve ölçü alanı (`library.json`), lisansı Shorts'a uygun parça.
- Short başına ayrı yayın paketi ve G5. Gizlilik kuralları aynen geçerli; related video alanı yayına alma adımında uygulanır.
- QC: 9:16 çözünürlük, ≤60 sn (dış içerik varsa), −14 LUFS.

## Kararlar (kullanıcı, 2026-11-27)
1. **Anlatım yalnız ekran yazısıyla.** Ses yok. "Anlatım = kullanıcının sesi" kuralına Shorts istisnası olarak yazılması öneriliyor; [architecture.md açık kararlar](architecture.md#açık-kararlar)'a madde ve CLAUDE.md değişikliği kullanıcı onayıyla girer.
2. **Görsel: low-poly 3D** (Remotion + Three.js). Fizibilite aşağıda.
3. **Konu: oyunların kendi saati + BPM.** Donanım fikri bunun içinde (ör. Atari 2600).

## 7. 3D fizibilite denemesi (2. tur) [çalıştırıldı]
Worktree `creator-studio-spike`, dal `arge/shorts-3d-spike` (main b9c804c'den). Birleştirilmedi.
- Bağımlılıklar: `@remotion/three` 4.0.547 (sabit), `three` ^0.187, `@react-three/fiber` ^9.8.2, `@types/three`.
- Kompozisyon `remotion/src/experiments/ShortsSpike.tsx`:
  - 1080×1920, 30 fps, 18 vuruş (128 BPM), 253 kare = 8.4 sn.
  - Sahne: low-poly kuyu ve düz gölgeli küpler.
  - Yerçekimi tick'leri vuruş ızgarasına bağlı: 1/32 → 1/16 → 1/8 → 1/4 → real speed.
  - HUD: hız rozeti, X2 pop'u, daktilo yazı, FRAMES/ROW sayacı. Press Start 2P fontu ve G-C token'ları.
- Sonuçlar:
  - `tsc` temiz.
  - `npx remotion render … --gl=angle` başarılı. Süre: soğuk 23 sn, önbellekli 13 sn, yani video saniyesi başına ~1.5–3 sn (GTX 1080 Ti). 40 sn'lik bir Short ≈ 1–2 dk.
  - ffprobe: 1080×1920, 30/1, 253 kare.
  - **Determinizm:** iki render'ın framemd5'i 253/253 kare aynı.
  - blackdetect boş; kontakt sayfasında boş canvas yok.
- Vuruş hizası kodda kurulu: tick karesi = `round(vuruş·60/128·30)`. Kare kare ölçülmedi, çünkü kamera salınımı her kareyi değiştiriyor [belirsiz].
- Bulunan sorunlar:
  - Font dosyaları git'te değil; worktree'ye elle kopyalandı. Prodüksiyonda `public/fonts` kurulum adımı gerekir.
  - Press Start 2P'de `‖` glifi yok (`ı` gibi görünüyor), duraklatma simgesi SVG olmalı.
  - Sahne seyrek. İzleyici tutma iddiası için gerçek içerik ve müzikle tam bir deneme gerekir.
- **Sonuç:** teknik engel yok. Referanstaki tutmayı sağlayan şey yapı (hook → 1/32 → X2 → doruk → döngü) ve ses tasarımı; 3D bunu taşıyabiliyor. Asıl iş sahne tasarımı ve müzik.

## 8. Kendi saati olan oyun konuları (2. tur)
Ortak hesap: 128 BPM'de 1 vuruş = 0.46875 sn = 30 fps'te 14.06 kare = NES saatinde 28.17 kare. 60 Hz bir olay 1/32 yavaşlatmada 533 ms'ye düşer (≈112.5 BPM). Tam 128 BPM için taban hız **1/28** olmalı (1/28 → 1/14 → 1/7 …) ya da müzik 112.5 BPM'e çekilmeli.

| Konu | Doğal saat | Kaynak | 128 BPM ile ilişki | Doğal X2? | IP notu |
|---|---|---|---|---|---|
| **Space Invaders** | Kesme başına bir uzaylı hareket ediyor; "heartbeat" sesi ayrı bir zamanlayıcı ve gecikme tablosundan okunuyor: 52…**28**…**14**…**7**…5 kare | [computerarcheology disassembly](https://www.computerarcheology.com/Arcade/SpaceInvaders/Code.html) [resmi-teknik]; kesmenin 60 Hz olması [belirsiz] | 28 kare ≈ 0.467 sn, **gerçek hızda ≈128.6 BPM** | **Evet: 28 → 14 → 7** | Sprite'lar kopyalanmaz, ad yalnız tanımlayıcı |
| **NES Tetris** | Satır başına kare: L0 48 · L4 **28** · L7 13 · L9 6 · L16 3 · L19 2 · L29 1 (60.0988 fps) | [tetris.wiki](https://tetris.wiki/Tetris_(NES,_Nintendo)) [web, disassembly'ye dayalı] | L4 = 0.466 sn ≈ 1 vuruş (%0.6 sapma) | Yaklaşık (28 → 13 → 6 → 3) | "Tetris" markası ve tetromino trade dress'i hassas: jenerik blok kullanılır |
| **Tick rate** | Valorant 128 tick (≈7.8 ms); CS2 64 tick + sub-tick | [Riot tech blog](https://technology.riotgames.com/node/112) [resmi]; [Valve wiki](https://developer.valvesoftware.com/wiki/Tickrate) | 1/60'ta her tick bir vuruşa düşer | Evet (64 → 128) | Harita ve ajan tasarımı kullanılmaz |
| Atari 2600 | 76 CPU cycle/satır, 262 satır; framebuffer yok | Stella Programmer's Guide [resmi-teknik, yeniden yazılmış kopya] | 1/8192'de 1 satır ≈ 0.52 sn | Teorik (13 katlama) | Düşük risk |
| Minecraft redstone | 20 TPS; repeater 2/4/6/8 game tick | [minecraft.wiki](https://minecraft.wiki/w/Tick) [web] | 100 ms × 4.69 ≈ 1 vuruş | Kısmen | Blok estetiği riskli |
| Doom game loop | `TICRATE 35` (28.57 ms) | doomdef.h kaynak kodu [resmi-teknik] | 1/16 → 131 BPM | Hayır | Düşük |
| osu! zamanlama pencereleri | OD10'da GREAT ±20 ms | [osu! wiki](https://osu.ppy.sh/wiki/en/Gameplay/Judgement/osu%21) [resmi] | Pencere görselleştirmesi | Hayır | Düşük |

Notlar:
- **Space Invaders düzeltmesi:** "çizim yükü azaldıkça hızlanır" anlatımı tam doğru değil. Uzaylı azaldıkça döngü kısalıyor; ses ise ayrı bir zamanlayıcıda çalışıyor ve adımlarla yalnız "almost in sync" [disassembly yorumu].
- Benzer bir Shorts serisi tek arama turunda bulunamadı. Bu, formatın gerçekten boş olduğunu kanıtlamaz [web].

**İlk 3 öneri**
1. **Space Invaders, "Not a bug. A shorter loop."** (~36 sn): 1/28 → 1/14 → 1/7 → 1×. Gerçek hızda adım tam vuruşa denk geliyor; ardından oyunun kendi X2'leri (14 → 7 kare).
2. **NES-era falling blocks, "The game doubles itself."** (~34 sn): X2'yi seviyeler yapıyor (L4 → L7 → L9 → L16 → L19 → L29). Spike sahnesi bu konunun iskeleti.
3. **Tick rate, "64 vs 128."** (~37.5 sn): 1/60'ta her tick bir vuruş; rekabetçi FPS izleyicisine hitap ediyor.

Her biri için beat-by-beat akış tablosu bu turun ajan raporunda var. Seçilen konuda üretim senaryosuna taşınacak.

## 9. 3. tur reddi ve 4. tur: jet motoru (2026-11-27)
- **Space Invaders denemesi reddedildi** (kullanıcı): "ne ritim güzel ne görüntü güzel; referansla alakası yok". Nedenler: siyah boş sahne, küçük nesneler, sabit düz kamera; ses ayrı bir chiptune şarkısıydı (olaya bağlı değildi).
- **Kullanıcı kararları:** konu jet motoru; Press Start Theory markası zorunlu değil; low-poly 3D renkli ekran şart; referanstaki sistem birebir, ama model, ses, yazı ve marka bizim.
- **Karşılık:** rotary'deki "BANG → vızıltı" yerine işaretli fan kanadının stator geçişi: yavaşta tek tık, her X2'de ızgara bölünür, gerçek hızda kanat geçiş ıslığına (BPF = kanat × dev/sn) döner. İddialar: [shorts/jet-engine-claims.md](shorts/jet-engine-claims.md).
- **Uygulama (spike, `arge/shorts-3d-spike`):** `remotion/src/experiments/shorts/jet/` (timeline.json tek kaynak; 360×640 çizim + 3× pixelated büyütme; HUD keskin; kamera vuruşun saf fonksiyonu, HUD okları aynı izdüşümle), ses `tools/shorts/jetsfx.py` (melodi yok; tık, ıslık, etiket darbeleri, sade beat, X2 riser'ları; hepsi kareye kilitli). Ölçümler ve yan yana karşılaştırma son raporda.
- Format kuralı [architecture.md açık karar 23](architecture.md#açık-kararlar)'e yazıldı.

## 10. 5. tur: her parça bir enstrüman (2026-11-27)
**Kullanıcı geri bildirimi (4. tur jet'e):**
- Sonda fan ıslığı kısılsın, beat öne çıksın; izleyicinin asıl görmek istediği güzel bir beat.
- Referansta tek bir öğe ses çıkarmaz. Fan dönüşü, sıkışma ve ateşleme gibi her parçanın kendi animasyonu vardır; beat bu animasyonların toplamından doğar.
- Sondaki ritim gerçek şarkılara yakın olsun: insanı hareket ettiren davul ve bas.
- Açıklama son hâline ulaştığı an beat de son hâline ulaşır; o an vurucu bir efekt olsun.

**Format kuralı (bundan sonraki her Short):**
1. **Anlatılan her parça groove'a bir enstrüman katar.** Etiket belirdiği karede o parçanın animasyonu ve sesi birlikte girer, sonra döngüde kalır. Animasyon önce gelir, ses onun sonucudur; ikisi `timeline.json`'daki aynı desenden okunur (`stems` + `sections`).
2. **Yavaş çekimde** her parça tek tek okunur ve filtrelidir. **Her X2'de** desen sıklaşır (hat 8'lik → 16'lık, bas senkopu, clap fill). **Gerçek hızda** bütün katmanlar groove'u çalar.
3. **Drop = açıklama tamam + beat tam.** Drop'tan önce yarım vuruş sessizlik olur. Drop karesinde sub boom, crash ve ilk kick birlikte vurur. Görüntüde aynı karede beyaz flaş, kısa sarsıntı ve motordan şok halkası çıkar, bütün bölge konturları ve MIX sütunları yanar.
4. Drop'tan sonra makine sesi yalnız dokudur: −15 dB'de kalır ve kick'e sidechain'lidir. Groove en az 6 ölçü sürer.
5. Seyirci eşlemeyi görsün diye ekranda **MIX** paneli (parça rengiyle sütunlar) ve etiket altında enstrüman adı bulunur.
6. Melodi ya da şarkı alıntısı yoktur. Akorlar 2 akorluk vamp'tır, bas ise 1 ölçülük kendi motifimiz.

**Jet'te eşleme:**

| Etiket | Parça | Enstrüman |
|---|---|---|
| AIR IN | fan girişi (hava halkası) | kick |
| SQUEEZED | kompresör kademesi (her vuruşta bir kademe sıkışır) | hats |
| FUEL + FIRE | yanma odası (yakıt damlası, sonra kıvılcım) | clap |
| SPINS THE FAN | türbin diskleri (zıplama) | bas |
| THRUST | nozul (şok halkası + puf) | akor stab |

- Süre 88 vuruş (41.3 sn), drop 58. vuruşta. 88 vuruş 22 ölçü ettiği için döngü dikişi ölçüye oturur.
- İddia defterine C12 eklendi: bir yapı satırı, iddia değil.
- Ölçümler son raporda.

## Açık sorular
1. ~~İlk Short hangisi~~ → jet motoru (kullanıcı, 2026-11-27).
2. Müzik kaynağı → kendi sentezimiz, melodi yok ("ses = olay", 4. tur). 128 BPM sabit olmalı; Content ID riski için ≤60 sn kuralı geçerli.
3. Shorts yazı-anlatım istisnası → onaylı 4. tur planıyla yazıldı (CLAUDE.md + açık karar 23).
4. Spike dalı (`arge/shorts-3d-spike`) main'e alınsın mı, yoksa pilot yayından sonraya mı kalsın?

## 11. Jet geri bildirimi (2026-11-28)
Jet Short'u yayımlandı. Kullanıcı onu referansla karşılaştırdı; 1 fps kontakt sayfaları yan yana incelendi [çalıştırıldı].
1. **Kaynağı görünmeyen beat.** 9–17. saniyelerde kamera yalnız fanda kalıyor. Kompresör, yanma, türbin ve nozul uzak çekimde etiketle geçiyor. İzleyici "fan dönüyor, üstüne beat konmuş" görüyor. Referansta her darbe kendi odacığında kontur + etiket + "BANG!" ile aynı karede.
2. **Ürün tanınmıyor.** Jet üst üste dizilmiş renkli disklerden oluşuyor. Referansta civatalı kesit gövde, dişliler, buji, borular ve taşıyıcı ayak var.
3. **Partiküller zayıf.** Bizdekiler rastgele yağan seyrek noktalar. Referansta partiküller odacığı dolduruyor, evreye göre renk alıyor (karışım beyaz-mavi, yanma turuncu, egzoz gri) ve akışı izliyor.

Sonuç: K1–K4 kuralları ([FORMAT_KIT.md](../channels/beat-explainers/FORMAT_KIT.md)).
Kullanıcı kararları:
- kamera yavaş çekimde kayarak yaklaşır, drop'ta vuruş karesinde keser;
- ilk konu dikiş makinesi;
- spike silindi, hat creator-studio içinde (`cs shorts`) sıfırdan kurulur.
