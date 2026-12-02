# Motion Design Playbook (v1)

> **Not (2026-12-01, [açık karar 28](architecture.md#açık-kararlar)):** `gaming-entertainment` ve `beat-explainers` kanalları repodan kaldırıldı. Bu belgede geçen Gaming / Short / GTA 6 bölümleri ve örnekleri tarihseldir, uygulanmaz. Aktif kanallar: `ai-product-building`, `cost-culture`.

**Durum:** v1.1, 2026-12-01. v1 (2026-11-30) kullanıcının onayladığı plan üzerine yazıldı. v1.1, Costco pilotu V1–V3 test render'larından sonra kullanıcının görsel yön, varlık düzeyinde kimlik ve hareket kalitesi kararlarını ekler: R4.4, R4.5, R6.5 (yeniden yazıldı), R6.7, R6.8, R7.5, CC-08, R13.2. Kuralların çoğu henüz G4'e giden bir üretimde denenmedi. v1.2 (2026-12-02): kullanıcının onayladığı proto-ref ve CC-009 V4 yöntemi eklendi: R2.4; R4.4, R6.3 ve R10.1'de notlar; REA teknik seçimi için [rea-technique-index.md](rea-technique-index.md).
**Motor:** üretim motoru Remotion. HyperFrames'e geçilmez, GSAP eklenmez (kullanıcı kararı, 2026-11-30). HyperFrames'ten yalnız motordan bağımsız tasarım ve doğrulama ilkeleri alındı.
**Nasıl okunur:** bu belge hiçbir ajana bütünüyle yüklenmez. Her ajan yalnız kendi bölümlerini okur (§ Okuma haritası).

## Okuma haritası

| Ajan / skill | Okuyacağı bölümler |
|---|---|
| creative-director + `creative-direction` | §0, §1 (yalnız kendi kanalı), §2, §3, §4, §5, §6, §12 |
| motion-graphics + `creator-motion-system` | §1 (kendi kanalı), §5, §6, §7, §8, §10, §11, §12 |
| video-editor | §6, §8, §9 |
| sound-designer + `sound-design` | §9 |
| quality-control + `video-quality-control` | §13, §14, §15 |
| scriptwriter | §3 (yalnız R3.1) |
| EP (`produce`) | §0, §15, §16 (gerektiğinde tamamı) |

Bu eşlemenin bağlantısı ajan ve skill dosyalarına eklendi (2026-11-30; [motion-implementation-plan.md](motion-implementation-plan.md) C.3-10).

## Kural biçimi ve kanıt etiketleri

Her kural dört alan taşır: **Amaç** (neyi çözer), **Ne zaman** (uygulanacağı yer), **İstisna** (uygulanmayacağı yer), **Kanıt** (aşağıdaki etiketlerden biri ve kaynak).

| Etiket | Anlamı |
|---|---|
| `[ölçüldü-bizde]` | Kendi ölçümümüz: framemd5, FFmpeg, kare sayımı ya da kod testi |
| `[ölçüldü-referans]` | Referans videodan FFmpeg ölçümü. L11/L13'te yalnız ses parçası sınırları bu sınıftadır |
| `[gözlem-örneklem]` | Örneklenmiş karelerden gözlem: Gemini kare modu ya da 1 kare/sn sayfası. Easing, akıcılık ve süre bu kanıtla bilinemez |
| `[kaynak-kodu]` | AutoClip ya da HyperFrames kaynak kodundan okunan değer |
| `[sezgisel-HF]` | HyperFrames skill metnindeki eşik. Kalibre edilmedi, bizde denenmedi |
| `[marka-kararı]` | Kullanıcının kanal kararı (BRANDING, EDIT_STYLE, FORMAT_KIT, vault Kararlar) |
| `[öneri-denenmemiş]` | Bizim önerimiz; henüz bir videoda denenmedi |

Eşik sayıları başlangıç değeridir. Pilot sonucu bu sayıları değiştirebilir (§16).

---

## §0 Kanıt notu ve sınırlar

**Neye dayanıyor:**
- **Motor benchmark'ı** ([motion-bench-decision.md](motion-bench-decision.md)). Tek sekans (14 sn, 420 kare), tek değerlendirici, örneklenmiş kare. Pass 3 puanları: Motion Canvas ve HyperFrames 3,5/3,5/3, Remotion 3/3/3. Hiçbir motor ≥4 çıtasını geçemedi.
  - Üç motorda aynı kusurların görülmesi "sorun motorda değil, yaratıcı yönetimde" hipotezini **destekler, kanıtlamaz**.
  - Akıcılık ve ses senkronu normal hızda izlenmeden puanlandı `[belirsiz]`.
  - HyperFrames skill'leri yüklenmeden çalıştırıldı (`HYPERFRAMES_SKIP_SKILLS=1`). Bu yüzden iki ekosistemin yaratıcı denkliği **kanıtlanmış değildir**.
- **Desen kataloğu** ([motion-pattern-catalog.md](motion-pattern-catalog.md)): AutoClip A-serisi, 3 sn ve 360×640 sessiz önizlemeler. Değerler `[kaynak-kodu]` ya da önizlemeden ±1 kare ölçümdür. "Etkili" yargısı hipotezdir.
- **HyperFrames ajan zekâsı** ([hyperframes-agent-intelligence.md](hyperframes-agent-intelligence.md)): eşiklerin hepsi `[sezgisel-HF]`. Pazarlama iddiaları ("tenth of the views" vb.) kanıt sayılmaz.
- **Cost & Culture yaratıcı denetimi** ([cost-culture-creative-audit.md](cost-culture-creative-audit.md)): P2b demosunun 2 kare/sn sayfaları ve L12/L13'ün ilk 60 sn'sinin 1 kare/sn sayfaları. Normal hızda izlenmedi. Denetim kusurlara şiddet derecesi vermez; bu belge de vermez.
- **L11/L13 Gemini destekli analiz** (Hermes raporu, `workflowsetup/hermes/raporlar/2026-11-30 1635 creator-studio - L11 L13 referans analizi.md`): 7 hedefli pencere, `gemini-3.5-flash-lite`, $0,045.
  - Yalnız FFmpeg ses parçaları ölçümdür.
  - Kare sayıları, süreler ve "Remotion mekanikleri" satırları model önerisidir.
  - Pencereler birer sondadır, "en güçlü an" olduğu doğrulanmadı. Tam video taranmadı.
- **Marka belgeleri:** `channels/*/BRANDING.md`, `EDIT_STYLE.md`, `FORMAT_KIT.md`, `brand-tokens.json`.

**Neye dayanmıyor:**
- Dört profesyonel referans (Vox, Johnny Harris, MagnatesMedia, Ordinary Folk) **beklemede**. Bu kanallar hakkında hiçbir gözlem yazılmaz. Denetimin §3.2'si genel bilgidir ve bu belgeye alınmadı.
- [Shortlist](motion-reference-shortlist.md) videoları (SL01–SL08) indirilmedi, izlenmedi. Yalnız kimlik olarak geçerler. Analizleri bu iyileştirme aşamasını bloke etmez.
- Retention, izlenme ya da "bu kural videoyu iyileştirir" türünden ölçülmüş bir sonuç yoktur.

---

## §1 Kanal görsel dili

Bu bölüm marka belgelerini kopyalamaz. Kaynak her zaman kanal klasörüdür. Çelişki olursa kanal belgesi geçerlidir ve EP çelişkiyi raporlar.

| Kanal | Kaynak | Özet (yalnız hatırlatma) |
|---|---|---|
| Cost & Culture | [BRANDING.md](../channels/cost-culture/BRANDING.md), [SCENE_KIT.md](../channels/cost-culture/SCENE_KIT.md), `brand-tokens.json` | **Varsayılan 2D/2.5D vektör editoryal hareket** (Blender istisna, fotoğraf isteğe bağlı; BRANDING § Görsel yön, R4.4). Ink/Paper zemin, Lime tek odak (kağıt üstünde metin/çizgi yasak), Negative yalnız zarar ve düşüş için. Space Grotesk, Instrument Serif Italic (yalnız editoryal vurgu), IBM Plex Mono (rakam, künye). 30 fps. Sıçrama ve elastik hareket yok |
| Gaming — Press Start Theory | [EDIT_STYLE.md](../channels/gaming-entertainment/EDIT_STYLE.md), [FORMAT_KIT.md](../channels/gaming-entertainment/FORMAT_KIT.md), `gaming-retro-cinematic` skill | Retro Cinematic: sinematik ana sahne, retro vurgu. E1-b tam kare, E2-b ritim, **E3-a gömülü anlatım altyazısı yok**, E4-a düz kesme. 30 fps |
| How Things Groove (beat-explainers) | [FORMAT_KIT.md](../channels/beat-explainers/FORMAT_KIT.md) | Dikey, "her parça bir enstrüman". K1 görünür tetik, K2 yakın çekim, K3 ürün okunabilirliği, K4 low-poly partikül. Anlatım yok (karar 23). Vuruş tabanlı zaman |
| AI & Product Building | `channels/ai-product-building/` | Marka geçici (`provisional`). Bu belge AI kanalına özel kural koymaz |

#### R1.1 E3-a: varsayılan gömülü anlatım altyazısı yok
- **Kural:** Press Start Theory'de anlatım altyazısı görüntüye gömülmez; `captions.srt` YouTube'a ayrı yüklenir. Editoryal tipografi (başlık, alıntı, tarih, vurgu kelimesi) serbesttir.
- **Amaç:** Sinematik kareyi korumak; altyazı erişilebilirliğini platform katmanına bırakmak.
- **Ne zaman:** Bütün Gaming uzun videoları. Kod varsayılanı da "kapalı" olmalıdır (bkz. uygulama planı C.1-1).
- **İstisna:** `promo-short` (karar 25), açık `burn_captions: true` ile. E3-b ve E3-c yürürlükte değildir.
- **Kanıt:** `[marka-kararı]` kullanıcı, 2026-11-26, teyit 2026-11-30.

---

## §2 Yaratıcı yönetim ilkeleri

#### R2.1 Görsel dünya seçenekleri yalnız kimlik kararlarında
- **Kural:** Creative Director, yeni kanal kimliği, yeni format ya da önemli bir pilot prodüksiyon için 2–3 görsel dünya seçeneği sunar. Her seçenekte bir LOOK satırı, 3 anahtar kare tarifi ve BANNED farkı bulunur. Kullanıcı birini seçer. Rutin bölümlerde onaylı marka kimliği içinde ajan özerk karar verir; seçenek sunulmaz.
- **Amaç:** Kimlik kararlarını kullanıcıya bırakmak, rutin bölümlerde gereksiz bir onay durağı yaratmamak.
- **Ne zaman:** Yeni kanal, yeni format, kullanıcının "önemli pilot" dediği prodüksiyon. Cost & Culture Costco pilotu bu sınıftadır.
- **İstisna:** Rutin bölümler. Kullanıcı açıkça seçenek isterse rutin bölümde de sunulur.
- **Kanıt:** `[marka-kararı]` kullanıcı, 2026-11-30 (karar 4).

#### R2.2 Sayısal SPEC şablonu
- **Kural:** `director-notes.md` her sahne grubu için dört başlık taşır:
  - **LOOK:** tek cümlelik görsel dünya.
  - **Sıfat → sayı tablosu:** "sakin" → giriş 0,4 sn, en fazla 1 hareketli grup; "gergin" → kesim kadansı 1,5–2 sn.
  - **SHOTS:** zaman aralığı · kahraman öğe · kahramanın hareketi · okuma penceresi.
  - **BANNED:** §12'den o sahneye uygulanan maddeler.
- **Amaç:** Benchmark'ta üç motorda görülen ortak kusurlar spesifikasyondan geliyordu. Sıfatlar uygulayana sayı olarak ulaşmalı.
- **Ne zaman:** Bütün kanallar, bütün storyboard'lar.
- **İstisna:** Shorts'ta (beat-explainers) zaman vuruşla verilir; sıfat → vuruş sayısı eşlemesi kullanılır.
- **Kanıt:** `[sezgisel-HF]` (HF `spec.md`) + `[öneri-denenmemiş]`; hipotez kaynağı [motion-bench-decision.md](motion-bench-decision.md) §5.

#### R2.3 Önce sahne, sonra kit
- **Kural:** Storyboard önce sahnenin ne anlattığını ve izleyicinin gözünün nereye gideceğini yazar, sonra bileşen seçer. Hiçbir sahne "kitte bu bileşen var" diye kurulmaz.
- **Amaç:** Denetimin 1. kök nedeni: kit önce kuruldu, sahne sonra geldi ve koreografi kavramı yoktu.
- **Ne zaman:** Her storyboard sahnesi.
- **İstisna:** Kanal imzası olan sabit bloklar (`CCShortOpen`, `CCEndCard`, Gaming `EndCard`).
- **Kanıt:** `[gözlem-örneklem]` denetim §2 (P2b, 2 kare/sn).

#### R2.4 Onaylı referans yöntemi (C&C: proto-ref + CC-009 V4)
- **Kural:** C&C yaratıcı yönetimi, kullanıcının onayladığı iki referansın **yöntemini** uygular; sahnelerini kopyalamaz. Referanslar: `cc-proto-ref-quality-bar` ve `cc-v4-publish-quality-reference` (`channels/creative-preferences.json`). Uygulama:
  - **Sanat yönetimi:** önce anlatının her vuruşundaki fikir yazılır ("on paper", "the gap", "being chosen"), sonra o fikri sahneye çeviren nesne ya da dünya seçilir. Kavram sahne olur, slayt başlığı olmaz.
  - **Süreklilik taşıyıcısı:** 1–3 nesne bütün video boyunca yaşar (CC-009'da saat, iki fiyat etiketi). Sayı ve kanıt bu nesnelerin üstünde doğar (R3.2). Taşıyıcı her videoda başka bir şeydir: hikâyenin kendi nesnesi.
  - **Kompozisyon:** ön plan / özne / arka plan ayrı düzlemlerdir. Başlık öznenin arkasında olabilir. Kahraman orta üçte birde durur, metin üst (y 240–420) ya da alt (y 1220–1500) bantta. Her karede tek lime odak vardır.
  - **Kamera:** bölüm başına bir baskın hareket karakteri seçilir ve bölümler arasında değişir (CC-009: crash/multiplane → itme/izolasyon → tilt/pan/dolly → push/damga → geri çekilme). Video tek kamera hareketine ya da tek geçiş türüne bağlanmaz. Aynı geçiş ikinci kez kullanılacaksa storyboard'da gerekçesi yazılır.
  - **Geçişler:** bir nesne ya da mekân üzerinden motive edilir (ip boyunca tilt, kapıdan zoom-through, sayfa kalkışı, örtücü pervaz). Sert kesme geçerli bir seçimdir; süs geçişi yasaktır (R6.3).
  - **Medya işleme:** gerçek materyal yerleştirilip zoom'lanmaz. Kesik, düzlem ayrımı (≤%3 ölçek farkı), izolasyon karartması, gri baskı ve grafik metafor (kepenk) gibi dürüst işlemler uygulanır. Ürün ve mekân içeriği değiştirilmez; yapay derinlik yanıltıcı kanıt üretmez.
  - **Koreografi:** olaylar kelime karesine kilitlidir (`words.json` cue, R9.1). Etiket kelimeden 2–4 kare önce iner. Büyük harekette hazırlık → hareket → oturma olur. Bilinçli tutma vardır.
  - **Kurgu ve dürüstlük:** oranlar dürüst gösterilir (≈2× = iki kat boy; fark ≈1×). Kesin olmayan tutar ekrana yazılmaz. Alıntı birebir ve kaynak satırlı olur. Olay başına tek SFX; müzik konuşmada ducking yapar.
  - **Değiştirilebilir asset:** her dış görsel `assets.json` (Composition `defaultProps`, `--props` ile değiştirilebilir) içinde kaynak-piksel anchor'larıyla tanımlanır (odak, kadran, açıklık poligonu, kırpım). Kod yalnız anchor okur. Geçici görsel `temp: true` taşır (`cc-temp-material-ok-for-prototype`). Görsel değişince kamera, zamanlama ve tipografi aynı kalır.
  - **Teknik seçimi:** REA teknikleri [rea-technique-index.md](rea-technique-index.md) üzerinden hikâye ihtiyacına göre seçilir. Short başına 3–6 esnek bir öneridir, kota değildir; anlatı ve yaratıcı kalite önce gelir (kullanıcı 2026-12-02). Raporun tamamı yüklenmez.
- **Amaç:** V1–V3 ve A/B/C'yi reddettiren "slayt / Ken Burns / infografik" hissini yöntemle önlemek. Rolex videosunun evrensel şablona dönüşmesini de önlemek.
- **Ne zaman:** C&C bütün narrated-short ve uzun videolar; prototip ve test render dahil.
- **İstisna:** Kanal imzası sabit bloklar. AI & Product Building bu kuralı izlemez (`ai-no-cc-visual-language`).
- **Kanıt:** `[marka-kararı]` kullanıcı, 2026-12-02 (proto-ref onayı; V4 "yaratıcı açıdan yayın kalitesinde"). Yöntemin ayrıntısı ve zaman kodları: `productions/cost-culture/cc-rolex-waitlist-001/v4/directions.md`. Videolar normal hızda yalnız kullanıcı tarafından izlendi; model incelemesi kare şeritleriyle sınırlıydı.

---

## §3 Görsel metafor ve anlatım

#### R3.1 Bir cümle, bir görsel fikir
- **Kural:** Anlatımın her cümlesi en fazla bir görsel metafor ya da kanıt taşır. Senarist, görsel karşılığı olmayan soyut bir cümleyi işaretler (`[görsel?]`).
- **Amaç:** Görüntü ile söz arasında tek bir bağ kurmak, aynı anda iki fikirle izleyiciyi yormamak.
- **Ne zaman:** Senaryo taslağı ve storyboard.
- **İstisna:** Sayı veya liste cümleleri (§8 kanıt katmanı kullanılır).
- **Kanıt:** `[gözlem-örneklem]` L12, 1 kare/sn (denetim §3.1: "her cümle tek metafor, her görsel 2–3 sn").

#### R3.2 Sayı kanıtın üstünde doğar
- **Kural:** Fiyat, maliyet ya da yüzde mümkünse ait olduğu nesnenin üstünde belirir (fatura, etiket, ekran, ürün). Ayrı bir kart açılması son çaredir.
- **Amaç:** Soyut sayıyı somut kanıta bağlamak; ek bir kart geçişinin dikkat maliyetinden kaçınmak.
- **Ne zaman:** C&C'de bütün veri anları; Gaming'de kaynak alıntıları.
- **İstisna:** Kanıt nesnesi yoksa ya da hakkı alınamıyorsa `DataCard` kullanılır.
- **Kanıt:** `[gözlem-örneklem]` L11 kart 5 (409,6–410,6 sn, 10 kare/sn: etiket belge üstünde ve sabit), L13 ilk 60 sn (denetim §3.1: nesneye iliştirilmiş fiyat etiketi).

#### R3.3 Cihaz ya da belge ekranı sahne içinde kanıttır
- **Kural:** Satın alma, onay veya fatura gibi bir iddia sahnedeki bir cihaz veya belge yüzeyinde gösterilir.
- **Amaç:** İddiayı ayrı bir grafik açmadan sahnenin içinde görünür kılmak.
- **Ne zaman:** Süreç veya işlem anlatan cümleler.
- **İstisna:** Görsel kaynağı yoksa.
- **Kanıt:** `[gözlem-örneklem]` L11 kart 4 (~306 sn, 1 kare/sn).

---

## §4 Varlık seçimi ve görsel çeşitlilik

#### R4.1 Tek plaka tekrarı yok
- **Kural:** Aynı arka plan plakası ya da görseli ardışık üç sahnede kullanılmaz. Kullanılırsa ölçek, açı veya katman belirgin biçimde değişir.
- **Amaç:** P2b demosunda üç sahne boyunca aynı bokeh plakası kullanıldı; görsel durgunluk yarattı.
- **Ne zaman:** Bütün kanallar.
- **İstisna:** Bilinçli tekrar (geri dönüş, karşılaştırma). Storyboard'da gerekçesiyle yazılır.
- **Kanıt:** `[gözlem-örneklem]` denetim §1.

#### R4.2 Ölçekle dikkat yenileme ve makro doku vuruşu
- **Kural:** Yeni grafik eklemeden önce ölçeği değiştirin (geniş → yakın → makro). İki ürün veya konuşma sahnesi arasına 1–1,5 sn makro doku çekimi konabilir.
- **Amaç:** Tempoyu yeni bir öğe eklemeden tazelemek.
- **Ne zaman:** C&C ve Gaming uzun video; uygunsa Short.
- **İstisna:** Doku görseli yoksa ya da hakkı alınamıyorsa.
- **Kanıt:** `[gözlem-örneklem]` L13 kart 8 (300–312 sn, 1 kare/sn; süreler ±1 sn); L13 kart 7 (kesimle aynı anda mekân, ölçek ve odak değişiyor, 6 kare/sn).

#### R4.3 Varlık listesi storyboard'la birlikte yazılır
- **Kural:** Storyboard her sahne için gereken görsel varlığı (ne, nereden, hak durumu ve yoksa yedeği) listeler. Varlık, sahne yazılırken seçilir.
- **Amaç:** Denetimin 3. kök nedeni: görsel varlık sorumluluğu hiçbir ajanda yoktu.
- **Ne zaman:** Bütün prodüksiyonlar.
- **İstisna:** Yok. Hak kuralları [CLAUDE.md](../CLAUDE.md) § Görüntü hakları'ndadır; burada tekrarlanmaz.
- **Kanıt:** `[gözlem-örneklem]` denetim §2 + `[öneri-denenmemiş]`.

#### R4.4 C&C varsayılan malzemesi vektör ve tipografidir
- **Kural:** Bir sahne önce Remotion içinde SVG/vektör, tipografi ve animasyonlu veriyle kurulur. Blender ya da prosedürel 3D yalnız storyboard'da yazılı açık bir yaratıcı üstünlük varsa ve sonuç kalite çıtasını geçiyorsa kullanılır. Fotoğraf, kaynaklı görüntü ve AI medyası zenginleştirmedir; yoksa sahne yine eksiksiz çalışır.
- **Amaç:** V2'nin Cycles kesikleri oyuncak gibi görünüyordu ve kenarları tırtıklıydı. V3'ün saf vektörü temiz kenar verdi ve dış varlık bağımlılığını kaldırdı.
- **Ne zaman:** Cost & Culture.
- **İstisna:** Gaming ve How Things Groove kendi kitlerini izler.
- **Kanıt:** `[marka-kararı]` kullanıcı, 2026-12-01 (V3 onayı) + `[gözlem-örneklem]` V2/V3 kontrol kareleri.
- **Güncelleme (2026-12-02):** `cc-real-material-first` ve onaylı CC-009 V4 ile ağırlık değişti. Gerçek fotoğraf ve kesik, uygun olduğunda katmanlı ana malzemedir; vektör ve tipografi yapıyı ve kanıtı taşır (R2.4). Gerçek materyal yoksa sahne yine vektörle eksiksiz çalışır; geçici materyal `temp` işaretiyle kullanılabilir.

#### R4.5 Kimlik varlık düzeyindedir
- **Kural:** Her varlık, tekniği ne olursa olsun, aynı editoryal yayının ailesinden görünür: biçim dili, çizgi, oran, doku, gölge, detay yoğunluğu, perspektif ve hareket karakteri BRANDING § Görsel yön'e göre seçilir. Renk boyamak yetmez. Varlıkların birebir aynı olması gerekmez. Tanınma sorusu: logo, altyazı ve düzen kaldırılsa varlık yine C&C'ye ait görünür mü? Belgesel kanıtın içeriği değişmez, yalnız çerçevesi uyarlanır.
- **Amaç:** Stok vektör, çocuksu ya da oyuncak görünüm ve sahneden sahneye stil kopukluğu.
- **Ne zaman:** C&C. creative-director storyboard'daki varlık listesinde (R4.3) ve motion-graphics çizerken uygular. QC'de ADVISORY gözlemdir; kapı ya da puan değildir.
- **İstisna:** Yok.
- **Kanıt:** `[marka-kararı]` kullanıcı, 2026-12-01.

---

## §5 Sahne kompozisyonu ve görsel hiyerarşi

#### R5.1 Kahraman öğe kareye hâkim olur
- **Kural:** Her sahnenin bir kahraman öğesi vardır ve bu öğe kare alanının yaklaşık ≥%40'ını kaplar.
- **Amaç:** "Ortada küçük nesne" kusurunu önlemek; gözün nereye bakacağını belirsiz bırakmamak.
- **Ne zaman:** Bütün kanallar.
- **İstisna:** Bilinçli geniş çekim (yer duygusu), veri tabloları. QC'de yalnız ADVISORY olarak raporlanır.
- **Kanıt:** `[sezgisel-HF]` (`spec.md:43`); Costco tretmanında "ürün ≥%60" hedefi `[öneri-denenmemiş]` (denetim §5.7).

#### R5.2 Güvenli alan
- **Kural:** Metin ve kritik öğe 16:9'da kenardan %5 içeride (alanın %90'ı), 9:16'da %10 içeride (alanın %80'i) kalır. 9:16'da metin, platform arayüzünün kapatmadığı dikey bölgede durur.
- **Amaç:** Platform arayüzü ve kırpma yüzünden metin kaybını önlemek.
- **Ne zaman:** Bütün kanallar. QC'de CRITICAL'dir (§13).
- **İstisna:** Tam kare arka plan ve dekoratif öğeler.
- **Kanıt:** `[sezgisel-HF]` (HF `SKILL.md`; `types/vertical.md:7` 288–1248 px dikey kutu). Kanal FORMAT_KIT'i kendi değerini yazarsa o geçerlidir.

#### R5.3 9:16'da dikey dengeyi kullan
- **Kural:** Dikey kompozisyon üst bölgeye sıkışmaz. Kahraman ile metin dikey eksende dağılır; alt %70 boş kalmaz.
- **Amaç:** P2b'de kompozisyon üst %30'da toplandı, alt %70 boştu.
- **Ne zaman:** Bütün 9:16 içerik.
- **İstisna:** Bilinçli negatif alan (tek kelimelik vurgu kartı).
- **Kanıt:** `[gözlem-örneklem]` denetim §1.

#### R5.4 Aynı anda en fazla iki hareketli grup
- **Kural:** Bir anda en fazla iki öğe grubu hareket eder. Diğer her şey durur. Doğal idle/ambient creep ve follow-through ile geriden gelen bağlı öğe de hareketli grup sayılır (kullanıcı 2026-12-02).
- **Amaç:** Göz takibini korumak.
- **Ne zaman:** Bütün kanallar.
- **İstisna:** Shorts'ta parçacık efekti (K4) ve vuruşta senkron grup hareketi.
- **Kanıt:** `[öneri-denenmemiş]` (denetim §5.7 Costco kabul ölçütü).

#### R5.5 Başlık yerinden sıçramaz
- **Kural:** Başlık ilk konumundan farklı bir yere sıçramaz. Konum değişecekse sürekli bir hareketle (§11 `camera` rolü) değişir ya da kesimle yeni sahnede başlar.
- **Amaç:** P2b'de ~8:30'da başlık ortaya sıçradı ve göz takibi koptu.
- **Ne zaman:** Bütün kanallar.
- **İstisna:** Yok.
- **Kanıt:** `[gözlem-örneklem]` denetim §1.

---

## §6 Hareket koreografisi

#### R6.1 Hareket neden-sonuç sırasıyla gelir
- **Kural:** Bir öğe ancak onu doğuran şey göründükten sonra hareket eder: nesne → etiketi → etiketin rakamı. Storyboard her öğe için `after` ve gecikmeyi (`offset`) yazar (§11 `seq()`).
- **Amaç:** Hareketin anlam sırasını göstermesi; "her şey aynı anda fade" kusurunu önlemek.
- **Ne zaman:** Çok öğeli her sahne.
- **İstisna:** Tek öğeli sahne.
- **Kanıt:** `[öneri-denenmemiş]`; denetim §2 kök neden 1–2.

#### R6.2 Varıştan sonra bekleme
- **Kural:** Bir öğe yerine indikten sonra bir sonraki hareketten önce ≥0,5 sn (30 fps'te 15 kare) durur. Ödül anından önce 0,3–0,75 sn bekleme bırakılabilir.
- **Amaç:** Okuma ve kavrama penceresi bırakmak.
- **Ne zaman:** Bütün kanallar.
- **İstisna:** Shorts'ta drop anı ve vuruş dizileri; bekleme vuruşla belirlenir.
- **Kanıt:** `[öneri-denenmemiş]` (Costco tretmanı ≥15 kare) + `[sezgisel-HF]` (ödül öncesi bekleme, `motion.md`).

#### R6.3 Kesim türleri: varsayılan sert kesme
- **Kural:** Geçişlerin çoğu sert kesmedir. Kısa çapraz geçiş yalnız aynı sahne ailesinde kullanılır. Özel geçiş (zoom-through) bölüm başına en çok bir kez kullanılır ve storyboard'da nedeni yazılır.
- **Amaç:** Geçişin anlam taşıması; süs olarak kullanılmaması.
- **Ne zaman:** C&C, Gaming (E4-a zaten düz kesme).
- **İstisna:** Shorts'ta vuruşa bağlı geçiş (Drop). C&C'de (R2.4, kullanıcı 2026-12-02) sahnenin kendi nesnesi ya da mekânı üzerinden motive geçiş, süs sayılmaz ve sert kesmenin yerini alabilir. Her özel geçiş türü videoda bir kez kullanılır; nedeni storyboard'da yazılır. CC-009 V4'te hiç sert kesme yoktur ve her geçiş farklıdır.
- **Kanıt:** `[gözlem-örneklem]` L11 kart 1 (~305,7 sn kısa çapraz geçiş, 6 kare/sn; süre tahmin), L13 kart 7 (sert kesme), denetim §3.1 (L13 zoom-through). Oran eşiği (`≤⅓ özel geçiş`) `[sezgisel-HF]`.

#### R6.4 Dikişte ease aynası
- **Kural:** Bir sahnenin çıkış eğrisi sonraki sahnenin giriş eğrisinin aynasıdır: `exit` ile `arrive` aynı hızda buluşur.
- **Amaç:** Geçişte hız sıçramasını önlemek.
- **Ne zaman:** Sert kesme dışındaki bütün geçişler.
- **İstisna:** Sert kesme.
- **Kanıt:** `[sezgisel-HF]` (`motion.md:30`).

#### R6.5 Amaçlı kamera ve derinlik
- **Kural:** Simüle kamera (itme, pan) ve katman parallax'ı yalnız bir anlam taşıyınca kullanılır: odağı daraltmak, ölçeği göstermek, sonraki sahneye bağlamak. Bir sahnede tek kamera hareketi olur (`camera` rolü). Parallax'ta katmanlar aynı yönde, farklı hızda gider. Kamera hareketi R5.4'ün iki grup sınırına sayılır.
- **Amaç:** Düz kartta derinlik yaratmak; ama kameranın dikkati nesneden çalmasını önlemek.
- **Ne zaman:** C&C grafik ve illüstrasyon sahneleri.
- **İstisna:** Gaming'de oyun kaydı (kamera oyunun kamerasıdır).
- **Kanıt:** `[marka-kararı]` kullanıcı, 2026-12-01 (parallax ve simüle kamera öncelikli; eski "sabit kamera" kuralı bununla değişti) + `[gözlem-örneklem]` L11 kart 3. `spring()` ile katman kaydırma C&C markasına aykırıdır (yay yok).

#### R6.6 Tutulan grafik, saymayan sayı
- **Kural:** Veri etiketi kısa bir girişle (≈4 kare, `arrive`) belirir, sonra sabit kalır. Sayaç animasyonu yalnız değişimin kendisi anlatılıyorsa kullanılır (1,2–1,6 sn).
- **Amaç:** Hareket bütçesini geçişlere bırakmak; rakamın okunmasını kolaylaştırmak.
- **Ne zaman:** C&C `DataCard`, `PriceTag`; Gaming `BarCounter`.
- **İstisna:** "Fiyat 40 yılda değişmedi" gibi değişimin ya da değişmemenin anlatıldığı an.
- **Kanıt:** `[gözlem-örneklem]` L11 kart 5 (etiket 10 kare/sn dizide sabit); sayaç süresi `[sezgisel-HF]` (`types/data.md:5-6`); 4 kare giriş, model önerisi `[öneri-denenmemiş]`.

#### R6.7 Koreografi, giriş-çıkış değil
- **Kural:** Sahne bir dizi olarak yönetilir, yalnız öğe giriş ve çıkışı olarak değil:
  - Öğeler göreli zamanlama ve örtüşmeyle gelir.
  - Büyük hareketten önce hazırlık (kısa ters hareket ya da duraklama) olur; hareketin ardından devam ve oturma gelir. C&C'de bu yay olmadan, ease ile yapılır.
  - Sahne içinde kompozisyon en az bir kez anlamla değişir: ölçek, odak, maske ya da düzen.
  - Geçişin bir nedeni vardır: nesne, şekil ya da tipografi bir sahneden diğerine dönüşür veya taşınır.
  - Bilinçli durgunluk ritmin parçasıdır; bekleme ölü süre sayılmaz. Hareket anlatıma hizmet eder; durgunluk ve es geçerli seçimdir.
- **Amaç:** Slayt gösterisi, genel açıklama videosu ve pano görünümünü önlemek.
- **Ne zaman:** C&C bütün sahneler. Sayısal kota yoktur; storyboard her sahnenin koreografisini tek cümleyle yazar.
- **İstisna:** Tek kelimelik vurgu kartı (yalnız tutma).
- **Kanıt:** `[marka-kararı]` kullanıcı, 2026-12-01 + `[gözlem-örneklem]` V1 "slayt gösterisi" geri bildirimi (4/10).

#### R6.8 Zamansal kesinlik
- **Kural:**
  - Her önemli öğe amaçlı bir girişle gelir, okunacak kadar tutulur (R7.1) ve nedenli bir çıkışla gider.
  - Gelen sahne hazır olmadan giden içerik kalkmaz. Geçişte kare kısa bile olsa boşalmaz.
  - Anlatım bir metnin anlamını hâlâ taşıyorsa metin ekrandan kalkmaz.
  - Ödül anı (fiyat, rakam, punchline) tam görünür halde ≥1 sn tutulur.
  - Altyazı grubu tam bir anlam birimidir ("has", "So where" gibi yarım parça yoktur).
  - Zamanlama gerçek `words.json` ile bağlanır. Anlatımsız testte süreler "tahmini" diye yazılır.
- **Amaç:** V3'te sahne sonlarının erken bitmesi, geçişte içeriğin fazla erken kalkması ve yarım altyazı grupları.
- **Ne zaman:** Bütün C&C; QC'de sahne sınırı ±3 kare ve son tutma kareleri ayrıca okunur (R13.2).
- **İstisna:** Bilinçli sert kesme ile boş "nefes" karesi; storyboard'da yazılıysa.
- **Kanıt:** `[gözlem-örneklem]` V3 kontrol kareleri + kullanıcı gözlemi (2026-12-01). Ödül ≥1 sn `[öneri-denenmemiş]`.

---

## §7 Tipografi ve okunabilirlik

#### R7.1 Okuma tabanı
- **Kural:** Ekran yazısı en az `0,5 sn + 0,3 sn × kelime` görünür kalır. Bir bölümün son satırı ≥2 sn kalır.
- **Amaç:** Okunamadan kaybolan metni önlemek.
- **Ne zaman:** Bütün ekran yazıları. QC'de HIGH'tır (§13).
- **İstisna:** Kelime kelime açılan kinetik altyazıda taban grup için hesaplanır. Shorts drop yazısı vuruşla kalır, ama yine raporlanır.
- **Kanıt:** `[sezgisel-HF]` (`motion.md:22`).

#### R7.2 Marka minimum boyutları ve otomatik sığdırma
- **Kural:** Metin kutusuna sığmıyorsa sığdırma fontu küçültebilir, ama yalnız o rolün marka minimumuna kadar. Minimuma inince metin küçültülmez; sistem "içerik azalt" gereği döndürür ve sahne render'dan önce reddedilir.
- **Amaç:** Okunabilirliği korurken uzun metni sessizce minicik yazıya çevirmemek.
- **Ne zaman:** C&C (minimumlar `brand-tokens.json` `type.min_px`; örnek dikey body 46, caption 64, display 132 px). Diğer kanallar minimum yazınca onlar da kapsanır.
- **İstisna:** Logo ve sembol (kendi minimumları vardır). Künye şeridi `label` rolünü kullanır.
- **Kanıt:** `[marka-kararı]` kullanıcı, 2026-11-30 (karar 2). HF'nin "tabanda hata ver, küçültme" önerisi bu kararla kısmen değişti. Ölçüm `@remotion/layout-utils` ile yapılacak (kullanıcı seçimi).

#### R7.3 StackHeadline: anlamı bölme
- **Kural:** Karma boy istif başlık en çok üç kat olur. Kat sınırı anlam sınırına oturur ("ten / times" gibi bölünme yapılmaz). Büyük kat bir ifadeyi taşır, kelimenin yarısını taşımaz. Başlık indikten sonra "ölü durgun" kalır, kıpırdamaz.
- **Amaç:** Boy farkının vurgu yaratması, anlamın kırılmaması.
- **Ne zaman:** C&C başlık anları (`DepthHeadline` stack varyantı).
- **İstisna:** Yok.
- **Kanıt:** `[gözlem-örneklem]` MP-07 (A-serisi önizleme ±1 kare); boy oranı ≈2,5× `[kaynak-kodu]`; başlık boyu %4–9 `[sezgisel-HF]`.

#### R7.4 Kontrast
- **Kural:** Metin ile zemin arasında ≥4,5:1 kontrast. C&C'de Lime kağıt üstünde metin olarak kullanılmaz; Ash yalnız ink üstünde kullanılır.
- **Amaç:** Telefonda okunabilirlik.
- **Ne zaman:** Bütün kanallar. QC'de HIGH'tır.
- **İstisna:** ≥48 px dekoratif metin (C&C kuralı).
- **Kanıt:** `[sezgisel-HF]` (WCAG 4,5:1, `lint-validate-inspect.md:48`) + `[marka-kararı]` (`brand-tokens.json` `rules`).

#### R7.5 Görünen glif kırpılmaz
- **Kural:** Kırpılma kapsayıcı kutusuna göre değil, render edilmiş glife göre kontrol edilir. Kontrol edilecekler:
  - Alt uzantı (descender: g, y, p) ve italik taşması.
  - `lineHeight` ile font metriği.
  - Üst öğenin `overflow: hidden` ayarı ve maske ya da clip sınırı.
  - Ölçek ve `transform-origin`.
  - Güvenli alan ve diğer öğelerle çakışma.

  Maske kullanılan satıra alt uzantı payı eklenir (≥ font boyunun %25'i). Bilinçli kırpma storyboard'da ve kodda `// intentional crop` notuyla işaretlenir; işaretsiz kırpma kusurdur.
- **Amaç:** V3 "Why?" başlığında `y`'nin alt uzantısı, `overflow: hidden` maske ile `lineHeight: 1` yüzünden kesildi.
- **Ne zaman:** Bütün kanallar. QC'de CRITICAL "metin kırpılması" (§13) kapsamındadır.
- **İstisna:** İşaretli bilinçli kırpma.
- **Kanıt:** `[gözlem-örneklem]` kullanıcı gözlemi + kod incelemesi (V3 `CostcoOpenV3.tsx` sahne C), 2026-12-01. %25 payı `[öneri-denenmemiş]`.

---

## §8 Katmanlama ve kanıt sunumu

#### R8.1 Varsayılan iki katman
- **Kural:** Varsayılan sahnede iki katman vardır: görsel yatak ve tek metin/veri katmanı. Üçüncü katman (künye, kaynak) yalnız kalıcı ve küçük olur.
- **Amaç:** Bilişsel yükü sınırlamak.
- **Ne zaman:** C&C ve Gaming.
- **İstisna:** Karşılaştırma sahneleri (`SideBySide`), EvidenceBoard.
- **Kanıt:** `[gözlem-örneklem]` L11 kart 2 (300–312 sn, 1 kare/sn).

#### R8.2 Kalıcı veri ve kanıt bindirmesi
- **Kural:** Bir sahne boyunca geçerli olan rakam veya kaynak, sahne içindeki kesimlerde kaybolup yeniden belirmez; kalıcı bindirme olarak durur.
- **Amaç:** Aynı rakamın tekrar tekrar girişini önlemek; izleyicinin referans noktasını korumak.
- **Ne zaman:** Bir rakamın birden fazla çekim boyunca geçerli olduğu yerler.
- **İstisna:** Rakam değişiyorsa.
- **Kanıt:** `[öneri-denenmemiş]` (katalog P3, kullanıcı onaylı öncelik; uygulanmadı).

#### R8.3 Her veri bloğu kaynağa bağlıdır
- **Kural:** Ekranda görünen her sayı ve iddia `source` ve `claimId` taşır. claimId, iddia defterinde bir satıra karşılık gelir. Kaynak künyesi (`SourceStamp` ya da künye şeridi) görünür.
- **Amaç:** Kanıt standardı; uydurma rakamı önlemek.
- **Ne zaman:** Bütün kanallar. SceneStack doğrulaması bunu zorunlu kılar.
- **İstisna:** Yok.
- **Kanıt:** `[marka-kararı]` (`SCENE_KIT.md`; CLAUDE.md kanıt standartları).

#### R8.4 Editoryal künye şeridi
- **Kural:** Uzun anlatımlı C&C videosunda üstte kalıcı, ince bir künye şeridi bulunur: konu, bölüm, kaynak. Gövde metniyle yarışmaz (`label` rolü, Plex Mono).
- **Amaç:** Dergi hissi ve sürekli bağlam.
- **Ne zaman:** C&C uzun video ve anlatımlı Short.
- **İstisna:** Açılış imzası (`CCShortOpen`) ve son kart sırasında gizlenir.
- **Kanıt:** `[kaynak-kodu]` MP-05 (`magazine_issue`, AutoClip) + `[öneri-denenmemiş]` (katalog P6).

---

## §9 Anlatım ve ses senkronu

#### R9.1 Zaman yalnız words.json'dan gelir
- **Kural:** Anlatıma bağlı her görsel olay (vurgu, giriş, kesim) gerçek kelime zaman damgasına (`words.json`) bağlanır. Eşit bölme ya da kelime uzunluğundan tahmin yasaktır.
- **Amaç:** A09 şablonunda "konuşmayla senkron" denen vurgu eşit bölme kullandığı için sesle kayıyordu.
- **Ne zaman:** Anlatımlı bütün içerik.
- **İstisna:** Demo ve galeri kompozisyonları (`sampleWords`); bunlar üretime girmez.
- **Kanıt:** `[kaynak-kodu]` MP-06 (A09 eşit bölme, kelime başına 15–17 kare).

#### R9.2 Etkin kelime vurgusu
- **Kural:** Kinetik altyazıda etkin kelime, kelimenin kendi başlangıç karesinde vurgulanır (C&C: Lime). Grup boyu dikeyde 2–3, yatayda 3–5 kelimedir.
- **Amaç:** Gözü sese senkron tutmak.
- **Ne zaman:** C&C anlatımlı içerik, `promo-short`.
- **İstisna:** Gaming uzun video (E3-a; gömülü altyazı yok).
- **Kanıt:** `[gözlem-örneklem]` L11 kart 2 (kelime vurgusu var, 1 kare/sn); grup boyu `[sezgisel-HF]` (`captions.md:18`); onset ±1 kare hedefi `[ölçüldü-bizde]` Shorts QC kuralından uyarlandı.

#### R9.3 Kesim cümle sınırına oturur
- **Kural:** Görsel kesim mümkünse cümle veya söz öbeği sınırında, kelime ortasında değil, yapılır.
- **Amaç:** Görüntü ile anlatımı aynı ritimde tutmak.
- **Ne zaman:** Anlatımlı bütün içerik.
- **İstisna:** Vurgu kelimesine bilinçli kesim (storyboard'da yazılı).
- **Kanıt:** `[ölçüldü-referans]` L11 FFmpeg: 300–312 sn'de 16 konuşma parçası (ortalama ~0,68 sn). Kesimlerin bu sınırlara oturduğu çıkarımı `[gözlem-örneklem]`.

#### R9.4 Ses, görünür eylemin hemen ardından gelir
- **Kural:** Görünür bir eyleme bağlı SFX, görsel olaydan ≈1 kare sonra başlar ve müzik yatağının 3–6 dB üstünde durur. Her ipucu `beat_id` ile storyboard olayına bağlanır.
- **Amaç:** Sesin görüntüyü "doğrulaması"; denetimin 6. kök nedeni (ses yalnız kelimeye bağlıydı).
- **Ne zaman:** SFX kullanılan her sahne.
- **İstisna:** Müzik yatağı ve ambiyans. Anlatım ducking'i `sound-design` skill'indedir.
- **Kanıt:** `[sezgisel-HF]` (`sound.md:35-39`); Shorts'ta onset ↔ tetik ±1 kare ölçümü `[ölçüldü-bizde]` (vault kararı 2026-11-28).

#### R9.5 Sürekli ses yatağı
- **Kural:** C&C'de müzik yatağı sahne kesimlerinde kopmaz. Ritmi anlatım cümleleri taşır.
- **Amaç:** Kesimlerin sessizlik değil görüntü üzerinden kurulması.
- **Ne zaman:** C&C.
- **İstisna:** Bilinçli sessizlik vuruşu (storyboard'da yazılı).
- **Kanıt:** `[ölçüldü-referans]` L13 FFmpeg: üç pencerede de eşik üstü sessizlik yok. Müzik yorumu `[gözlem-örneklem]`.

---

## §10 Yeniden kullanılabilir hareket desenleri

Ayrıntı ve destek matrisi: [motion-pattern-catalog.md](motion-pattern-catalog.md). Burada yalnız C&C eşlemesi ve kurallar var.

| Desen | C&C karşılığı | Not |
|---|---|---|
| MP-01 Serif vurgu | `SerifEmphasis` | Lead ve tail kelimeleri words.json'a bağlanacak (R9.1) |
| MP-02 Giriş (opaklık + 14–18 px yükselme, 0,20–0,34 sn) | `arrive` rolü | Quint ease-out ailesi `[kaynak-kodu]` |
| MP-03 Kart çizimi (≈0,8 sn) | `DataCard` | |
| MP-05 Künye | `SourceStamp` strip varyantı | R8.4 |
| MP-06 Etkin kelime | `KineticCaption` focus | Eşit bölme alınmadı (R9.1) |
| MP-07 Karma boy istif | `DepthHeadline` stack | R7.3 |
| MP-08 Zamanlı bulanıklık → netlik | — | Ertelendi |

#### R10.1 C&C'de yay ve elastik hareket yok
- **Kural:** C&C'de `spring()`, sönümlü yay ve aşmalı elastik eğri kullanılmaz. Hareket yalnız kanal bezier'leriyle yapılır. Küçük bir aşma (%3) yalnız storyboard'da açıkça yazıldıysa ve bezier ile yapılıyorsa kullanılabilir.
- **Fiziksel asılı nesne istisnası (kullanıcı onayı, 2026-12-02):** ipe asılı ya da düşen fiziksel bir nesnenin (fiyat etiketi, kart, belge) sönümlü sarkaç salınımı ve iniş oturması kullanılabilir: küçük açı (≤3°), hızlı sönüm, nesneye ait fizik. Metin, UI, sayı ve kamera hareketinde yay ve aşma yasağı aynen sürer. Hareket sınırlı ve doğal kalır. Kullanıcı bu istisnayı CC-009 V4'ten sonra açıkça onayladı.
- **Flow ve bağlamsal teknikler (kullanıcı 2026-12-02):** sürekli hareket/flow (aşmasız, monoton anahtar-poz izi), doğal idle, overlap, follow-through ve anticipation C&C'de bu kurala uyduğu sürece kullanılabilir: aşma ve geri sekme yok, sakin ve kontrollü. Teknikler bağlamsaldır, zorunlu değildir ([T1–T7](motion-playbook-proposals-2026-12-02.md)).
- **Amaç:** Marka tonu: editoryal ve sakin.
- **Ne zaman:** C&C.
- **İstisna:** Diğer kanallar kendi kuralını izler. AI & Product Building'de hareket dinamik olabilir (UI animasyonu, deneysel, teknik açıklayıcı). Shorts `smootherstep` ve kamera eğrilerini kullanır.
- **Kanıt:** `[marka-kararı]` (`BRANDING.md`; katalog: "yay C&C'de bilinçli olarak dışarıda").

#### R10.2 Süreleri referanstan değil token'dan al
- **Kural:** Bir referanstan desen alınırken süre ve eğri referans videodan kopyalanmaz; kanal token'ından ve §11 rollerinden alınır.
- **Amaç:** Referans önizlemeler ile kaynak kodu uyuşmuyordu (A01, A09, A11); ölçülen süreler güvenilir değil.
- **Ne zaman:** Her referans uyarlaması.
- **İstisna:** Yok.
- **Kanıt:** `[kaynak-kodu]` + `[gözlem-örneklem]` (katalog, kaynak–önizleme uyuşmazlıkları).

---

## §11 FPS'den bağımsız zamanlama

#### R11.1 Süreler saniyeyle yazılır
- **Kural:** Bütün hareket süreleri, gecikmeler ve beklemeler saniye (ya da ms) ile tanımlanır. Kareye tek bir dönüştürücüyle çevrilir: `toFrame(s, fps)` ([remotion/src/shared/timing.ts](../remotion/src/shared/timing.ts)). Kodda ve token'da kare sayısı sabiti yazılmaz. Formatların mevcut fps'i korunur.
- **Amaç:** Fps değişse bile hareketin aynı süreyi koruması; iki ayrı dönüştürücünün yarattığı tutarsızlığı önlemek.
- **Ne zaman:** Bütün kanallar ve formatlar (Gaming, Shorts, C&C).
- **İstisna:** Shorts'ta vuruş tabanlı zaman: vuruş karesi `fps × 60 / BPM` ile hesaplanır ve yalnız bir kez yuvarlanır. Kare-kesin teknik sınırlar (ör. ±1 kare QC toleransı) kare cinsinden kalır.
- **Kanıt:** `[marka-kararı]` kullanıcı, 2026-11-30 (karar 1); vuruş yuvarlaması `[sezgisel-HF]` (`motion.md:13`), Shorts `timeline.ts` bunu zaten yapıyor `[ölçüldü-bizde]`.

#### R11.2 `seq()` ile göreli sıralama
- **Kural:** Çok öğeli koreografi `seq()` yardımcısıyla yazılır: `seq([{id:'tag', at:0.2, dur:0.4, ease:'arrive'}, {id:'price', after:'tag', offset:0.1, dur:0.3, ease:'arrive'}])`. Kelimeye bağlı başlangıç `at_word` ile verilir.
- **Amaç:** Storyboard'daki `after`/`offset` dilinin koda doğrudan geçmesi. GSAP'ın tek gerçek avantajı olan sıralama ergonomisini bağımlılık eklemeden sağlamak.
- **Ne zaman:** İkiden fazla öğenin sıralı girdiği bütün sahneler.
- **İstisna:** Tek öğeli basit giriş (`prog()` yeterli).
- **Kanıt:** `[öneri-denenmemiş]` ([hyperframes-agent-intelligence.md](hyperframes-agent-intelligence.md) §10.3).

#### R11.3 Adlandırılmış easing rolleri
- **Kural:** Eğri doğrudan yazılmaz, rolle seçilir:
  - `arrive`: öğe girişi.
  - `exit`: öğe çıkışı.
  - `camera`: yavaş kamera ve ölçek.
  - `color`: renk ve opaklık geçişi.
  - `counter`: sayaç.

  Her kanal bu rolleri kendi bezier'ine eşler (C&C: `easing_out`, `easing_in_out` token'ları).
- **Amaç:** Tek bir küresel ease kullanılmasını önlemek (denetim kök neden 1). Kanal tonunu tek yerde tutmak.
- **Ne zaman:** Bütün kanallar.
- **İstisna:** Shorts kamera eğrileri (sinüs, smootherstep) kendi modülünde kalır.
- **Kanıt:** `[sezgisel-HF]` (`motion.md:10`) + `[marka-kararı]` (C&C token'ları).

#### R11.4 Stagger aralıkları
- **Kural:** Harf 1 kare (≈0,033 sn @30 fps), kelime 0,06–0,12 sn, liste öğesi 0,04–0,08 sn. Hepsi saniyeyle yazılır.
- **Amaç:** Kademenin okunur ama yavaş olmaması.
- **Ne zaman:** Kademeli girişler.
- **İstisna:** Kelime zamanlı açılışlarda stagger yerine words.json kullanılır (R9.1).
- **Kanıt:** `[sezgisel-HF]` (`motion.md:11`); A01 0,065 sn `[gözlem-örneklem]` (katalog).

---

## §12 Anti-pattern'ler (BANNED)

Storyboard'un BANNED satırı bu listeden seçer. Listeye yeni madde yalnız §16 süreciyle eklenir.

**Ortak (bütün kanallar)** — kaynak `[sezgisel-HF]` (`spec.md:50-64`) + benchmark ortak kusurları `[gözlem-örneklem]`:
- B-01 Karanlık boşlukta yüzen küçük öğeler.
- B-02 Her öğenin aynı fade-in ile girmesi; her başlıkta fade + slide-up.
- B-03 Glow ve parlama süsü.
- B-04 Ortada küçük nesne, çevresi boş.
- B-05 Madde işaretli ya da üç kartlı "açıklama slaytı".
- B-06 Bir öğenin başka bir öğenin üstüne binmesi (sayaç örtüşmesi; benchmark pass 2 f201–214).
- B-07 Kanıtı olmayan rakam ya da kaynaksız iddia.

**Cost & Culture** — kaynak denetim §1 `[gözlem-örneklem]`:
- CC-01 Aynı plakanın ardışık sahnelerde tekrarı (R4.1).
- CC-02 3 sn'den uzun süre hiçbir şeyin hareket etmediği tablo (bilinçli "tut" anı hariç; R6.6).
- CC-03 Görsel kanıtı olmayan, yalnız metinden oluşan bölüm.
- CC-04 Yerinden sıçrayan başlık (R5.5).
- CC-05 9:16'da üstte toplanmış kompozisyon (R5.3).
- CC-06 Yay ve elastik hareket (R10.1; fiziksel asılı nesne istisnası orada).
- CC-07 Kağıt üstünde Lime metin.
- CC-08 Yalnız giriş/çıkıştan oluşan hareket; slayt, genel açıklama videosu ya da pano görünümü (R6.7). Kaynak `[marka-kararı]` 2026-12-01.

(Gaming ve How Things Groove maddeleri G-01–G-04, S-01–S-03 kanallarla birlikte kaldırıldı; açık karar 28, git tarihinde.)

---

## §13 Nesnel görsel QC

Ayrıntılı ölçüm uygulaması: [motion-implementation-plan.md](motion-implementation-plan.md) C.3-8. Teknik ölçümler (codec, loudness, siyah kare) [video-quality-control](../.claude/skills/video-quality-control/SKILL.md) ve [docs/edit-plan.md § QC](edit-plan.md)'de kalır.

| Sınıf | Kontrol | G4 etkisi |
|---|---|---|
| CRITICAL | Metin taşması veya kırpılma · güvenli alan ya da 9:16 platform kutusu ihlali · marka minimumunun altında metin · iki metin kutusunun çakışması · claimId'siz veri bloğu | G4'ü durdurur |
| HIGH | Okuma tabanının altında görünen metin (R7.1) · kontrast <4,5:1 (R7.4) · hareket niyeti uyuşmazlığı (konum veya zaman, §14) · vurgu onset farkı >1 kare (R9.2) | G4'ü durdurur; kullanıcı `accepted_high` ile kabul edebilir (mevcut kural) |
| ADVISORY | Ölü süre >3 sn · kahraman <%40 · tekrar eden plaka · model ve ajan gözlemleri · rubrik puanları · "his" iddiaları | **Hiçbir zaman** G4'ü durdurmaz; `open_critical` ya da HIGH sayımına girmez |

#### R13.1 G4'ü yalnız doğrulanabilir kusur durdurur
- **Kural:** Bir bulgunun CRITICAL ya da HIGH olabilmesi için deterministik bir ölçümle (kutu koordinatı, kare numarası, piksel, kontrast hesabı) tekrar üretilebilmesi gerekir. Tasarım tercihi, belirsiz model gözlemi ve rubrik puanı ADVISORY'dir.
- **Amaç:** Öznel yargının kapıyı kilitlemesini önlemek; gerçek kusurun da kaçmamasını sağlamak.
- **Ne zaman:** Bütün kanallar, G4 öncesi.
- **İstisna:** Yok. Denetim rubriğindeki "tek bir 2 puan = RED" kuralı ADVISORY'ye çekildi; kullanıcı yine de G4'ü reddedebilir.
- **Kanıt:** `[marka-kararı]` kullanıcı, 2026-11-30 (karar 3).

#### R13.2 Teknik geçiş kalite değildir
- **Kural:** QC raporu iki bölüm taşır:
  - **Ölçülen kusurlar:** kare numarası ya da koordinatla tekrar üretilebilir.
  - **Öznel gözlemler:** ADVISORY.

  Yaratıcı bakış şu boyutlara tek satırla değinir: anlatı, hareket, kompozisyon, tipografi, okunabilirlik, geçiş sürekliliği, sahne süresi, istenmeyen kırpma, marka, hiyerarşi, varlık kalitesi ve aile uyumu (R4.5). Eşit aralıklı sayfaya ek olarak her sahne sınırının ±3 karesi ve son tutma karesi okunur (R6.8). Rapor, nasıl bakıldığını söyler ("N kontrol karesi; normal hızda izlenmedi").
- **Amaç:** Teknik olarak geçen ama zayıf görünen videonun kalite onayı almasını önlemek. Bunu yeni bir inceleme turu eklemeden, mevcut QC adımında yapmak.
- **Ne zaman:** Bütün G4'ler ve test render'ları.
- **İstisna:** Yok. Sayısal animasyon kotası ya da katı sahne süresi bu kuralla gelmez.
- **Kanıt:** `[marka-kararı]` kullanıcı, 2026-12-01.

---

## §14 Hareket niyeti doğrulama

#### R14.1 Storyboard niyeti doğrulanabilir cümleyle yazılır
- **Kural:** Storyboard'daki her önemli hareket bir `intent` satırı taşır. Satır, ölçülebilir bir biçimde yazılır:
  - "fiyat etiketi S2 boyunca x,y ±4 px sabit"
  - "başlık w12 kelimesinde iner, ±1 kare"
  - "S3'te en fazla 2 hareketli grup"
  - "S4'te plaka tek yönlü creep ≤%4 ölçek; metin ±4 px sabit" (idle niyeti açıkça yazılır; yazılmayan kayma kusurdur)

  Bu satırlar `motion-intents.json`'a çıkarılır. `cs qc` ilgili kareleri layout probe verisiyle karşılaştırır.
- **Amaç:** Koreografinin uygulamaya doğru geçtiğini kare kare kanıtlamak. Benchmark ve denetim sorunu: 1 kare/sn sayfa easing ve geçişi göstermiyor.
- **Ne zaman:** Pilot ve sonraki C&C prodüksiyonları. Gaming'e ayrı kararla taşınır.
- **İstisna:** "Akıcı hissettirmeli" gibi ölçülemeyen niyetler; bunlar ADVISORY olarak kalır ve kullanıcı izlemesiyle değerlendirilir.
- **Kanıt:** `[öneri-denenmemiş]` (HF §11 #5).

---

## §15 Şiddete dayalı inceleme protokolü

#### R15.1 İnceleme sırası
- **Kural:** G4 öncesinde inceleme şu sırayla yapılır:
  1. `cs qc` (teknik + görsel ölçüm).
  2. `quality-control` ajanı (yalnız ölçümleri ve sayfaları okur; ölçüm uydurmaz).
  3. Taze göz incelemesi: yalnız storyboard ile kesim şeridi ve telefon genişliği sayfalarını gören ayrı bir alt ajan "yabancı tarifi" yazar, yani videoyu hiç bilmeyen birine ne gördüğünü anlatır. Tarif storyboard'un niyetiyle karşılaştırılır.
  4. Kullanıcı normal hızda izler.

  Her rapor "normal hızda izlenmedi" beyanını taşır, ta ki kullanıcı izleyene kadar.
- **Amaç:** Örneklenmiş kare ile akıcılık yargısını karıştırmamak; ajanın kendi işini onaylamasını önlemek.
- **Ne zaman:** Bütün G4'ler.
- **İstisna:** Shorts için 3. adım isteğe bağlıdır.
- **Kanıt:** `[sezgisel-HF]` (`review.md`) + `[öneri-denenmemiş]`.

#### R15.2 Geri bildirim sözlüğü
- **Kural:** Kullanıcının serbest geri bildirimi somut bir değişikliğe çevrilir ve yalnız işaretlenen sahne değişir. Başlangıç eşlemeleri:

| Geri bildirim | İlk denenecek değişiklik |
|---|---|
| "çok hızlı" | `hold_s` +0,3 sn; stagger üst sınıra çekilir |
| "slayt gibi" | R6.1 neden-sonuç sırası; R4.2 ölçek değişimi; B-02 kontrolü |
| "başlık kıpırdıyor" | R7.3 "ölü durgun" kuralı; layout probe ile konum farkı |
| "boş görünüyor" | R5.1 ve R5.3 |
| "ses kopuk" | R9.4 ve beat_id eşlemesi |

- **Amaç:** Tur sayısını azaltmak; geri bildirimin bütün videoyu yeniden yazdırmasını önlemek.
- **Ne zaman:** G4 revizyonları.
- **İstisna:** Kullanıcı genel bir değişiklik isterse.
- **Kanıt:** `[sezgisel-HF]` (HF `motion.md` geri bildirim tablosu) + `[öneri-denenmemiş]`.

---

## §16 Üretim hatalarından kontrollü öğrenme

#### R16.1 Ders kaydı ve kural değişikliği
- **Kural:** Bir prodüksiyonda tekrar eden ya da G4'ü durduran bir kusur `docs/motion-lessons.md`'ye tek satır olarak yazılır: tarih · prodüksiyon · kusur · kanıt (kare, ölçüm) · önerilen kural veya eşik değişikliği · etkilenen § bölümü. Playbook ancak kullanıcı onayıyla değişir. Tek bir gözlem kural olmaz; aynı kusur iki prodüksiyonda görülürse ya da kullanıcı açıkça isterse kural önerilir. Eşik değiştiğinde kuralın kanıt etiketi güncellenir (örnek: `[sezgisel-HF]` → `[ölçüldü-bizde]` + tarih).
- **Amaç:** Playbook'un kanıtla büyümesi; ajanların sessizce kural eklemesini ve şişmeyi önlemek.
- **Ne zaman:** Her G4 sonrası ve pilot değerlendirmesi.
- **İstisna:** Yasal veya hak kaynaklı acil düzeltme; EP hemen uygular ve sonra raporlar.
- **Kanıt:** `[öneri-denenmemiş]`.

**Boyut sınırı:** Bu belge yaklaşık 600 satırı geçmez. Yeni kural eklenirken, artık geçerli olmayan bir kural kaldırılır ya da birleştirilir.
