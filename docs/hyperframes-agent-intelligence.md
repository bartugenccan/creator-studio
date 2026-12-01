# HyperFrames ajan zekâsı — referans araştırması

> **Not (2026-12-01, [açık karar 28](architecture.md#açık-kararlar)):** `gaming-entertainment` ve `beat-explainers` kanalları repodan kaldırıldı. Bu belgede geçen Gaming / Short / GTA 6 bölümleri ve örnekleri tarihseldir, uygulanmaz. Aktif kanallar: `ai-product-building`, `cost-culture`.

Tarih: 2026-11-30 · Durum: araştırma (uygulama yok) · Yazan: EP (ana oturum)
İlgili: [motion-pattern-catalog.md](motion-pattern-catalog.md), [motion-bench-decision.md](motion-bench-decision.md), [motion-reference-shortlist.md](motion-reference-shortlist.md), [cost-culture-creative-audit.md](cost-culture-creative-audit.md)

> **Kapsam sınırı.** Bu belge HyperFrames'in ajanlara **ne söylediğini** bizim ajan/skill/bileşenlerimizle karşılaştırır. HyperFrames skill'lerinin **daha iyi yaratıcı karar ürettiğine dair elimizde kanıt yok**. Motor benchmark'ında HyperFrames skill'leri yüklenmemişti (§1.3). Bu yüzden aşağıdaki her "aktarılabilir" madde bir **sezgisel kural** önerisidir, ölçülmüş bir kazanım değildir.

Kurulum, entegrasyon, motor geçişi, yeni benchmark, bağımlılık, render, ücretli çağrı, commit ve push yapılmadı. HyperFrames CLI çalıştırılmadı: CLI varsayılan olarak telemetri gönderir ve ağa çıkar.

## 0. Özet

1. **En değerli fark motor değil süreç.** HyperFrames skill'leri sıfatları sayıya çeviriyor (`SPEC.md`). Modelin varsayılan görünümlerini adıyla yasaklıyor (`BANNED`). Hareket niyetini makinece doğrulanabilir iddialara bağlıyor (`*.motion.json`). Okunabilirlik ve ölü süre için sayısal zanaat uyarıları veriyor. İncelemeyi "yabancı gözüyle" P0/P1/P2 olarak yaptırıyor. Bizde bunların karşılığı ya yok ya da serbest metin.
2. **Teknik çekirdekte bizim önümüzde değil.** Deterministik seek, kare-saf zaman, çift render karşılaştırması ve paralel render bizde de var. Hak, ses ve ücretli servis kurallarında bizim kurallarımız daha sıkı. HyperFrames'in medya katmanı bizim kurallarımızla birkaç yerde çatışıyor (§5.2).
3. **GSAP önerilmiyor.** İhtiyacımız saniye tabanlı bir sıralama yardımcısı (`interpolate` üzerinde). Bu zaten bekleyen FPS bağımsızlığı işiyle aynı iş. Gerekçe §10'da.
4. **Bekleyen dört sorun** kanıtlarıyla §12'de. Hiçbiri uygulanmadı.

## 1. Kaynak envanteri

### 1.1 İncelenen kaynak ve sürümler [diskte]

| Kaynak | Sürüm / kimlik | Yer |
|---|---|---|
| `hyperframes` npm paketi (Apache-2.0) | 0.9.107 · `sha512-gNAD6BJKe0ogyJddN7dblM+aFPKGLZGTqnv2pE6461VJ/8F+Yffrv+UcxrfBsJHy+8vWnXni/UkRGYBY/pxCsA==` | `C:\Users\bartu\motion-bench-engines\hyperframes\node_modules\hyperframes\` |
| `gsap` npm paketi | 3.15.1 · `sha512-63yjWRFWj3QRP1UOuD8kcidCcy3nxb1mMRpwHr/xJRvPfm9GtWOXFAYUiL0ro1fgPq2nY53LR+98pAgy9BumBg==` · lisans: "Standard 'no charge' license" (`package.json:66`) | aynı klasör, `node_modules\gsap\` |
| Benchmark notlarımız | — | `motion-bench-engines\hyperframes\ENGINE_NOTES.md`, `DEVIATIONS.md`, `bench\AGENTS.md` |

- **Kaynak türü.** İncelenen kaynak upstream git deposu değil, npm'e paketlenmiş `dist/` klasörü. `dist/chunk-*.js` satır numaraları yalnız 0.9.107 için geçerli.
- **Upstream'e bakılmadı.** Yerel kopya vardı ve görev bunu öncelikli kılıyordu. Upstream daha yeni olabilir. Paket içi beyan: `homepage: https://hyperframes.heygen.com`, `repository: github.com/heygen-com/hyperframes` (`packages/cli`).
- **GSAP sürüm kayması.** Çalışma zamanı CDN sabiti `GSAP_CDN_VERSION = "3.15.0"` (`dist/chunk-K6VBVFSU.js:169`); yerel paket 3.15.1. Render'ın hangi derlemeyi yüklediği doğrulanmadı [belirsiz].

### 1.2 Okunan dosyalar

Yollar `…/hyperframes/dist/skills/` altındadır. Kısaltmalar: **HF** = `hyperframes/`, **HC** = `hyperframes-cli/`, **MU** = `media-use/`.

| Skill | Satır | İçerik |
|---|---|---|
| HF `SKILL.md` + 22 referans + `types/` (7) | 1.392 | Yönlendirici. 12 maddelik render sözleşmesi, iş döngüsü, story, spec, motion, review, sound, captions, overlays, look, format, runtimes |
| HC `SKILL.md` + 13 referans | 1.381 | CLI işleri: lint/check/snapshot/keyframes, render, cloud/lambda, history, telemetri |
| MU `SKILL.md` + 26 referans | 3.341 | Medya çözme, BGM, SFX, TTS, altyazı, karıştırma, grading/LUT, treatment tarifleri, arka plan silme, bellek, telemetri |
| `dist/docs/*.md` (9) | 312 | gsap, rendering, compositions, data-attributes, motion-blur, audio, transcribe, troubleshooting, examples |
| `assets/frame-presets/` (13 tane; 2'si okundu) | 265–275 / tane | blockframe, editorial-forest preset spesifikasyonları |
| Çalışma zamanı kaynağı (grep) | — | `hyperframe.runtime.iife.js`, `chunk-Q4HL3D65.js`, `chunk-IK4UABL6.js`, `chunk-K6VBVFSU.js`, `motionShot-P5T6QEOH.js` |

**İncelenmeyenler.** Şu skill'lere atıf var ama yerel pakette yoklar: `/hyperframes-registry`, `/reverse-any-video`, `/style-sampling`, `/remotion-to-hyperframes`, `/slideshow`, `/figma`. Yalnız üç skill klasörü var: `hyperframes`, `hyperframes-cli`, `media-use`. Kayıt defteri (registry) bileşenleri bu yüzden değerlendirilmedi. Kalan 11 frame preset'i ve `media-use/scripts/lib/` içindeki ≈50 modül okunmadı.

### 1.3 Benchmark'ın bu soruya ne söyleyebildiği

- **HyperFrames skill'leri yüklenmedi** [diskte].
  - `ENGINE_NOTES.md:7` `HYPERFRAMES_SKIP_SKILLS=1` ayarlar.
  - `:14` proje `init … --skip-skills` ile kuruldu.
  - Ajan yalnız proje `AGENTS.md`'sini (116 satır) ve `npx hyperframes docs <konu>` belgelerini okuyabildi.
- **Ortak spesifikasyon yaratıcı kararı sabitledi** ([motion-bench-decision.md](motion-bench-decision.md) §5). Benchmark motor uygulamasını ölçtü; HyperFrames'in ajan zekâsını ölçmedi. Bu, görev metnindeki tespiti doğruluyor.
- **Uygulama eforu kanıtı zayıf.** `bench-log.csv` ajan araç kullanımını ve süreyi kaydediyor. HyperFrames geçiş 1: 47+ araç / 1386+ sn, kullanım sınırıyla kesildi. Geçiş 2: 45 araç / 484 sn. Kesintiler ve sıra etkisi karşılaştırmayı bozuyor. Bu veriden "GSAP ile ajan daha verimli" sonucu çıkmaz [çalıştırıldı: günlük okundu].

## 2. Etiketler

Projenin kanıt etiketleri: **[çalıştırıldı]** · **[diskte]** · **[resmi]** · **[web]** · **[belirsiz]**. Bu belgede ayrıca:

- **[metin]**: HyperFrames dosyasında harfiyen yazan talimat. Kanıttır, ama talimatın **iyi** olduğunun kanıtı değildir.
- **[kod]**: Çalışma zamanı kaynağında grep ile doğrulandı.
- **[çıkarım]**: Bizim yorumumuz.
- **[pazarlama]**: Pakette mekanizması ya da verisi olmayan iddia.

Satır numaralarının çoğu `grep -n` ile yeniden doğrulandı. Alt ajan raporlarından gelen birkaç satır numarası ±1 sapabilir. Bulunamayan alıntı belgeye alınmadı.

## 3. Bulgular — HyperFrames ajanlara ne söylüyor

Sınıflar: **1** zaten var · **2** var ama daha zayıf · **3** yok, aktarılabilir · **4** HyperFrames'e özgü · **5** üretim sistemimizle ilgisiz.

### 3.1 Yaratıcı yön ve görsel anlatı

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| ~15 sn'den uzun film için önce **üç farklı hikâye hattı**, yalnız sözle: "Write three. They are three different films, not three titles on one film". Kullanıcı seçer; seçilmeden hiçbir şey kurulmaz | HF `story.md:17`, `:25`; `SKILL.md:48` | Senaryo tek hat. creative-director tek yönetmen notu yazar. Gaming'de idea challenge var, ama görsel dünya ya da düzenek seçeneği yok | 3 |
| Her hattın kendi **dünyası** (nerede, nasıl görünür) ve **düzeneği** var | HF `story.md:17` | director-notes serbest metin | 2 |
| Kanca: ilk 2 sn en yoğun; "frame 0 is the thumbnail: never black, never a logo alone" | HF `story.md:61` | Gaming pilotunda 6 sn intro var; kare 0 kuralı yok | 3 |
| Bölüm payları: kanca ~%8, gerilim ~%12, açılış ~%8, kanıt ~%40, ödül ~%20, iddia ~%8, kapanış kartı ~%8 | HF `story.md:63-77` | Tür bazında. Lansman/ürün filmi için yazılmış; bizim video-essay yapımız ayrı ([gaming-video-essay]) | 5 (oran) / 1 (yapı fikri) |
| Sözler tek başına okununca hikâyeyi anlatmalı; görüntüler tek başına izlenince de | HF `story.md:88` | Yok | 3 |
| İstenmeyeni ekleme: istenmedikçe anlatım, altyazı ya da yeni en-boy yok | HF `SKILL.md:16` | Kanal kararları zaten bağlayıcı (E3-a, karar 23) | 1 |

### 3.2 Spesifikasyon: sıfat → sayı, varsayılanları yasaklama

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| `SPEC.md`: her sıfat sayıya çevrilir. Model "premium, modern, clean" görünce hep aynı varsayılanlara düşer: karanlık boşluk, parıltı, ortada küçük yazı, her şey fade-in | HF `spec.md` giriş; `SKILL.md:48` | storyboard alanları serbest metin (`creative-direction/SKILL.md:24–36`). Denetim kök nedeni: "koreografi tablosu yok" ([cost-culture-creative-audit.md](cost-culture-creative-audit.md)) | 3 (**en yüksek değer**) |
| `SHOTS:` her çekim için kare aralığı, **tek kahraman hareket**, izleyicinin okuduğu şey ve okuma penceresi | HF `spec.md:24`, `:37` | Benchmark'ın `choreography.md`'si bunu elle yaptı ve motorlar yakınsadı | 2 |
| `BANNED by default` listesi. İlk render'dan sonra kullanılan her varsayılan adıyla filmin BANNED satırına eklenir: "The list grows with every film." | HF `spec.md:50`, `:64`; `story.md:97`, `:103` | Yok. Kanal yasakları skill'de sabit ve kısa | 3 |
| Kahraman karenin yüksekliğinin ya da genişliğinin ≥%40'ını doldurur; boş karede ortada küçük nesne "never a shot" | HF `spec.md:43` | Yok | 3 |

### 3.3 Hareket koreografisi, easing, geçişler

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| **Role göre easing:** varış uzun kuyruk (`expo.out`, `power4.out`), kamera/renk iki yönlü (`power2.inOut`), çıkış `power3.in` | HF `motion.md:10` | Kanal başına 1–2 bezier (`cost-culture/kit/motion.ts:6–9`, `gaming/types.ts:15–16`); rol tablosu yok | 2 |
| "Arrive slow, leave clean": varış ayrılıştan uzun sürer; çıkış tek hareket | HF `motion.md:9` | Yok (bileşen bazında) | 3 |
| Yaylar sönüm oranına göre; opaklık ve renk asla zıplamaz | HF `motion.md` "Springs" | Bilinçli olarak yay yok ("Sıçrama/elastik yok", `motion.ts:1`) | 1 (bilinçli ret) |
| **Bekleme:** okunacak satır ≈ 0,5 sn + 0,3 sn/kelime; son satır ≥2 sn | HF `motion.md:22`; `spec.md:48` | Yok. Gaming kartları kelime zamanına bağlı, okuma tabanı yok | 3 |
| Stagger: harfler 1 kare, kelimeler 60–120 ms, liste 40–80 ms | HF `motion.md:11` | Bileşen içi sabit kareler (§12.3) | 2 |
| **Vuruş ızgarası:** kare/vuruş = fps × 60 / BPM; her vuruş indeksinden hesaplanıp yuvarlanır, yuvarlanmış vuruş tekrar tekrar toplanmaz | HF `motion.md:13` | Shorts `timeline.ts` bunu zaten yapıyor (`floor(sec*fps+0.5)`, `:8`, `:182`) | 1 |
| **Nedenli geçiş:** filmde 3–5 tür, her biri ekrandaki bir şeyle tetiklenir; dikişlerin en çok ⅓'ü sert kesme; dünyalar birbirine crossfade olmaz | HF `motion.md:30` | Gaming E4-a: düz kesme. Gaming'de bilinçli tercih | 1 (Gaming) / 3 (Cost & Culture) |
| Geçiş tablosu süreleriyle (ör. dip cut: 3 kare %40 kararma) | HF `motion.md:31-41` | Yok | 3 (sezgisel) |
| Geri bildirim → değişiklik tablosu ("too fast" → yalnız zoom/pan 0,7×; "feels like slides" → sonraki sahneye ekrandaki nesneden gir) | HF `motion.md` "The person says" tablosu | Yok. Geri bildirim serbest yorumlanıyor | 3 |
| Dikişte hız eşleşmesi: çıkışta `power3.in`, girişte `power3.out` aynası | HF `motion.md` "Common faults" | Yok | 3 |

### 3.4 Kompozisyon, hiyerarşi, tipografi

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| İçerik %90 action-safe, metin %80 title-safe | HF `SKILL.md` "Keep it editable" | Gaming layout sabitleri var; denetim yok | 2 |
| Okunacak metin ≥28 px @1080 (kısa kenarın %2,6'sı); sığmıyorsa "cut words, never shrink type" | HF `spec.md:48` | Otomatik sığdırma onaylı öncelik P2. HF'nin kuralı küçültmeye karşı: **çatışma**, bkz. §5.3 | 2 |
| Başlık boyu karenin %4–9'u; kahraman kelime genişliğin %60–90'ı | HF `motion.md:22` | Yok | 3 |
| Başlık satırı ≤6 kelime, ekranda tek satır, sonda nokta yok (explainer ≈10) | HF `story.md:85` | Yok | 3 (Shorts/Cost & Culture) |
| Dikey 9:16 platform kutusu: 288–1248 px aşağı, 120–888 px yatay | HF `types/vertical.md:7` | Shorts Hud yerleşimi elle | 2 |
| Kart bölgeleri: alt üçte bir = alt %30; yan panel = sağ %42 | HF `overlays.md:22` | Gaming InfoCard köşe/küçülme | 1–2 |
| Yazı tipi: yalnız paketli aileler, diğeri `@font-face` | HF `format.md:105` | Font kurulum notu ve lisans kayıtları | 1 |

### 3.5 Katmanlama ve maskeleme

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| Boyama sırası `z-index`; şerit indeksi yalnız editör içindir | HF `SKILL.md:22` | React ağaç sırası | 4 |
| GSAP'ın dönüştürdüğü öğede CSS `transform` yok; `.clip` üzerinde `display/visibility` tween'i yok | HF `SKILL.md:26-27` | GSAP'a özgü | 4 |
| Kırpma/maske iç sarmalayıcıda `clip-path` ile; kaynak zamanı değişmez | HF `motion.md` "right mechanism" | Benchmark B6 maskesi; bizde bileşen bazında | 1 |
| Arka plan silme `u2net_human_seg` (yalnız insan); "hole-cut" plaka inpaint değildir | MU `remove-background.md:3`, `:95`, `:104` | Video matte ertelendi (onaylı) | 5 (şimdilik) |
| Kasıtlı taşma ya da örtüşme için dar kapsamlı muafiyet öznitelikleri | HF `format.md:140-149` | Yok; çünkü taşma/örtüşme denetimi yok | 3 (denetimle birlikte) |

### 3.6 Veri görselleştirme

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| "A number is earned by the scene before it"; sayaç 1,2–1,6 sn sayar, sonra bekler | HF `types/data.md:5-6` | DataCard/BarCounter var; kazanılmış sayı kuralı yok | 2 |
| Grafikler GSAP `onUpdate` ile sürülür, kütüphane geçişiyle değil | HF `runtimes.md:25` | Bizde kare-saf `interpolate` (eşdeğer ilke) | 1 |
| Benchmark'ın ortak kusurları: sayaç basamak yuvarlanması (f201–214), örtüşen sayaç metni (f242–243), CPI etiketi kanıt karesi üstünde (f321–419) | `feedback-pass-2.md:25–39` | Üç motorda ortak. Motorla değil, yerleşim denetimi eksikliğiyle ilgili [çıkarım] | — |

### 3.7 Varlık seçimi

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| "Show real things from their source"; yalnız kaynağı olmayanı çiz | HF `SKILL.md:16` | Kanıt standardı ve VERIFIED kuralı daha sıkı | 1 |
| Gerçek arayüz, asla mockup; eksik ekran → etiketli yer tutucu | HF `types/launch.md:8-9` | AI kanalı için uygun | 3 (AI kanalı) |
| Önce yeniden kullan; marka varlığı gevşek eşleşmeyle projeler arası kullanılmaz; logo elle çizilmez | MU `resolve.md:43`, `:78`, `:94` | Kanal kütüphanesi + sha256 eşleşmesi | 1 |
| El yazımından önce kayıt defterinde ara | HF `SKILL.md:16` | Gaming FORMAT_KIT "önce kit" kuralı | 1 |
| Hak doğrulama akışı yok; Openverse `cc0,by` yeterli sayılıyor | MU `sfx.md:12`, `:36` | Bizde CC etiketi tek başına yetki değil | 5 (çatışma, §5.2) |

### 3.8 Müzik ve ses efektleri

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| ~15 sn'den uzun film: müzik yatağı + **görünür eylemlere** ses | HF `sound.md:6` | sound-designer ipuçları kelime indeksine bağlı; görsel olaya (beat_id) bağ yok ([denetim](cost-culture-creative-audit.md) önerisi) | 2 |
| Ses tepe noktası resimden ~1 kare sonra; vuruşlar yatağın 3–6 dB üstünde | HF `sound.md:35-39` | Shorts QC onset ↔ tetik ±1 kare ölçüyor (bizde daha sıkı ve ölçülü) | 1 (Shorts) / 2 (uzun video) |
| "No synthesised tones, chimes or dings" | HF `sound.md:40` | Shorts kendi sentezimiz (beatengine), bilinçli tercih | 5 |
| Müzik kaynağı yoksa sessiz teslim et ve bunu tek satırla söyle | HF `sound.md:22` | Yok; dürüst teslim notu olarak uygun | 3 |
| Seviye: TP ≤ −1 dBTP; sosyal −16…−14 LUFS; anlatım altında müzik ≈0,14 hacim | HF `sound.md:44`; MU `operations.md:193-203` | audio-post −14 LUFS / −1,5 dBTP, `duck_db` ölçülü | 1 |
| Ducking: konuşma varken yatak 0,3–0,4; sese oyma uygulanmaz | MU `mixing.md:68` | `duck_db` sidechain | 1 |
| BGM otomatik: kimlik varsa HeyGen katalog, yoksa Lyria/MusicGen üretimi | MU `bgm.md:14`, `:44-46` | Müzik kendi üretimimiz ya da lisanslı | 5 (çatışma) |

### 3.9 Anlatım senkronu ve altyazı

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| Whisper `.en` modeli İngilizce olmayan sesi çevirir; `--model` her zaman verilir | HF `captions.md:5`; MU `transcribe.md:3`, `:15` | faster-whisper, İngilizce anlatım | 1 |
| Halüsinasyon süzgeci: sessizlikteki kelimeler düşer; girdilerin >%20'si müzik simgesiyse transkript başarısızdır | HF `captions.md:7`, `:9`; MU `transcript-handling.md:35-38` | G3 transkript farkı var; müzik simgesi oranı denetimi yok | 2 |
| Kelimeler klibe eşit dağıtılmaz | MU `tts.md:167` | words.json gerçek zaman | 1 |
| Grup boyu: 2–3 kelime yüksek enerji, 3–5 sohbet, 4–6 sakin | HF `captions.md:18`; MU `authoring.md:56-58` | Gaming E3-a altyazı yok; promo-short ve Cost & Culture KineticCaption için geçerli | 2 |
| Görüntü üstünde parlaklığa göre karışım modu: <60 `screen`, 60–180 `overlay`, >180 `normal` | HF `captions.md:38` | Yok | 3 (sezgisel) |
| TTS zinciri HeyGen → ElevenLabs → Kokoro; varsayılan anlatıcı ElevenLabs sesi | MU `audio/scripts/audio.mjs:11`; `tts.md:16` | Anlatım kullanıcının kendi sesi | 5 (çatışma) |

### 3.10 Görsel inceleme ve QA

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| **`*.motion.json` hareket iddiaları:** `check`, zaman çizelgesini seek ederek `appearsBy` (opaklık ≥0,5), `before`, `staysInFrame`, `keepsMoving` iddialarını doğrular; hata kodları `motion_appears_late`, `motion_out_of_order`, `motion_off_frame`, `motion_frozen` | HF `motion.md:78`; HC `lint-validate-inspect.md:102-116` | Yok. `cc-layout-probe` yalnız yerleşim kaymasını ölçer | 3 (**yüksek değer**) |
| **Zanaat uyarıları (sayısal):** `line_unread` (1–2 kelime 0,4 sn; aksi ¾×(0,5 + 0,3/kelime)), `dead_stretch` (>3 sn değişim yok), `text_below_floor` (<%2,6 kısa kenar, ≥0,5 sn), `film_silent` (>15 sn sessiz), `blank_span` | HC `lint-validate-inspect.md:51-55` | `cs qc` yalnız teknik ölçüm yapar (`qc.ts:94–127`); görsel ölçüm yok | 3 (**yüksek değer**) |
| Kontrast: kare içinden 5 noktada örneklenen WCAG AA, 4,5:1 / büyük metin 3:1 | HC `lint-validate-inspect.md:48`, `:90` | Yalnız palet düzeyinde (`build_brand.py:250–281`) | 2 |
| `data-hold`: bilinçli durgunluk işareti; ölü süre sayılmaz | HC `lint-validate-inspect.md:78` | Yok | 3 (denetimle birlikte) |
| `snapshot --review` üç sayfa üretir: sahne başı + ortası + her beat; her kesimde −0,2…+0,2 sn şeridi; beat kareleri telefon genişliğinde (360 px) | HF `review.md` adım 2 | `cs qc --sheets`: sahne başına orta kare; kesim şeridi ve telefon genişliği yok | 2 |
| İnceleme: önce her beat karesini **yabancı gözüyle** tek cümleyle tarif et; açıklanması gereken nesne P0 | HF `review.md:16` | quality-control görsel puan vermez | 3 |
| "Trust numbers over eye": kırpılmış etiket ya da 0,6 sn'lik satır kontakt sayfasında iyi görünür | HF `review.md:11` | Bizim QC felsefesiyle aynı | 1 |
| P0/P1/P2; "Never score the film out of 10"; düzeltme sırası metin → zamanlama → detay; ikinci geçiş yalnız açık P0 varsa | HF `review.md:34-38` | Senaryo incelemesinde CRITICAL/HIGH/MEDIUM var, görsel incelemede yok | 2 |
| Taze göz alt ajanı: yalnız `STORYBOARD.md` + üç sayfa verilir | HF `review.md:40` | Senaryo eleştirmenleri taze bağlamda; görsel için yok | 3 |
| Tek hareketin yolunu çizen keyframe görüntüsü (9 örnek) | HF `motion.md` "Seeing motion" | Yok | 3 (araç) |
| "Sesi duyamazsın; bunu söyle" | HF `review.md` adım 4 | QC "kullanıcı kontrol etmeli" listesi | 1 |

### 3.11 Render doğrulama

| HF talimatı [metin] / kod | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| Son düzenlemeden sonra `check --json`; her hata düzeltilir, her uyarı tartılır | HF `SKILL.md:49` | `cs check`, `cs g4-ready` | 1 |
| Render yalnız kullanıcı önizlemeyi onaylayınca ya da dosyayı isteyince; "Passing checks alone is not a reason to render" | HF `SKILL.md:50`; HC `SKILL.md:40` | G4 kapısı daha sıkı | 1 |
| Determinizm: sanal zaman katmanı `Date`, `performance.now`, `rAF`, zamanlayıcıları ve seek zamanından tohumlanan `Math.random`'ı değiştirir | [kod] `chunk-IK4UABL6.js:956-1165` | Remotion kare-saf; çift render karşılaştırması (`render_kit.py:103–122`) | 1 |
| ffprobe ile süre/boyut doğrulama elle yapılır | HC `SKILL.md:41` | `cs qc` otomatik | 1 (bizde daha güçlü) |
| "every render is identical" | HF `SKILL.md:12` | Kendi ölçümümüz: `force3D:"auto"` determinizmi bozdu, `false` ile düzeldi (`DEVIATIONS.md:21`). Belgenin kendisi de "font ve Chrome sürümüne göre farklı olabilir" diyor (`docs/troubleshooting.md:29`) | — [pazarlama/çelişki] |

### 3.12 Yinelemeli iyileştirme

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| `REVIEW.md` teslim notu; sonraki tur önce onu okur | HF `review.md:44-51`; `spec.md` "The next turn reads it" | state.json + vault notu (EP düzeyinde) | 2 |
| Değişiklikten önce kullanıcının son turdan beri ne değiştirdiğine bakılır (`history --since mine`) | HF `SKILL.md` "Work loop" | Yok; kullanıcı Remotion kodunu nadiren düzenliyor | 4 |
| Storyboard'da yalnız kullanıcının işaret ettiği kareler değişir | HF `storyboard.md:14` | Yok (kapsam kayması riski) | 3 |
| Ücretli parça yalnız adlandırılabilir bir kusur için yeniden üretilir, "never to chase a motion or look score" | MU `heygen.md:19` | Ücretli üretim yok | 5 |
| Tercih iki projede onaylanınca kişisel katmana yükselir | MU `memory.md:5` | Kanal belgeleri + vault | 2 |

### 3.13 Bağlam ve token verimliliği

| HF talimatı [metin] | Kaynak | Bizde | Sınıf |
|---|---|---|---|
| Kademeli yükleme: 79 satırlık yönlendirici + "What to read" tablosu, istek türüne göre tek referans | HF `SKILL.md:60-79` | Skill'ler küçük (25–51 satır), ajan başına önceden atanmış | 1 |
| Her dosyayı açmak yerine `timeline --json` | HF `format.md:119` | `cs overlay-props`, `cs review-info` benzer | 1 |
| Tek istek için tüm tarif kitabı yüklenmez | MU `media-treatments.md:102`, `:120-121` | — | 1 |
| Tek bağlamda ≈6 kısa sahne, ötesinde işçi ajanlar ("≈9 dk vs ≈21 dk") | HF `film.md:9` | Yöntem yok | [pazarlama] |

**Yorum [çıkarım].** HyperFrames'in toplam skill metni ≈6.100 satır, ama tek bir iş ≈300–600 satır yükler. Bizim motion'la ilgili skill'lerimiz toplam ≈300 satır. Darboğazımız bağlam maliyeti değil, **skill'lerde sayısal karar kuralının olmaması**.

## 4. Creator Studio yetenek karşılaştırması (özet)

| Alanımız | Güçlü | Zayıf / eksik (HF'ye göre) |
|---|---|---|
| Ajanlar (creative-director, motion-graphics, sound-designer, quality-control) | Rol ayrımı, kapılar, snapshot/audit, taze bağlam eleştirmenleri | Tipografi, easing, katman, veri görselleştirme ve koreografi hiçbir ajanda yok (`creative-director.md`, `motion-graphics.md`) |
| Skill'ler | Kısa, kanal kararlarına bağlı | `creative-direction` storyboard alanları serbest metin; sayısal ölçüt yok |
| Motion Pattern Catalog | MP-01…08, destek matrisi, onaylı P1–P6 | Hareket **kuralları** değil, desen envanteri. Playbook henüz yazılmadı (yalnız `motion-pattern-catalog.md:9`, `:148` adını anıyor) |
| Storyboard iş akışı | Kelime aralığına bağlı sahneler, own/color/clip | Çekim başına kare aralığı, kahraman hareket ve okuma penceresi yok |
| Yaratıcı yön | Gaming kanal kiti ve kararları (E1–E4) | Alternatif hat yok; "varsayılan yasakları" yok |
| Remotion bileşenleri | Deterministik; kelime zamanlı; kit kataloğu | Süreler kare sabitleri (§12.3); rol tabanlı easing yok; text-fit yok |
| Ses hattı | Ölçülü loudness, sidechain ducking, Shorts'ta onset ±1 kare QC | Uzun videoda sesler görsel olaya bağlı değil |
| Marka yapılandırması | Cost & Culture `motion` bloğu (bezier); kontrast tablosu | Gaming/AI'da motion bloğu yok; Cost & Culture süreleri karede |
| QA | Teknik QC, çift render, yerleşim kayması probu, g4-ready | Görsel zanaat ölçümü, hareket iddiası, taşma/çakışma, kare içi kontrast yok |

## 5. Çelişkili, gereksiz ya da gereksiz kalan talimatlar

### 5.1 HyperFrames'in kendi içinde [metin]

1. **Determinizm.** "every render is identical" (`SKILL.md:12`) ile "Local renders may differ due to font availability and Chrome version" (`docs/troubleshooting.md:29`) çelişiyor.
2. **Güncelleme yetkisi.** "Kurulum ve güncelleme kişinin işidir" (`skill-lifecycle.md:2`; `plugin-installation.md:75`) ile "proje gerideyse yükseltmeyi uygula" (`skill-lifecycle.md:56`) çelişiyor.
3. **Sürüm sabitleme.** Başlatıcı `hyperframes@>=0.9.80` çalıştırıyor (`scripts/plugin-cli.mjs:25-26`, `:153`). Bu, "pin never advances on its own" (`skill-lifecycle.md:50`) ve "never a floating install" (HC `unattended.md:12-16`) ile çelişiyor.
4. **Lint ile check.** Lint hatasında tarayıcı denetimleri "don't run" (HC `SKILL.md:38`) ile "still run" (HC `lint-validate-inspect.md:44`) çelişiyor.
5. **Yerel ile ücretli.** "Yerel araçlar yalnız istenirse, yedek olarak değil" (MU `SKILL.md:34`) diyor. Öte yandan BGM kimlik yoksa otomatik yerel üretime geçiyor (`bgm.md:14`) ve `bgm.md:8` "STOP" diyor.
6. **"Free" etiketi.** MU `SKILL.md:22-24` girişe bağlı HeyGen türlerini "Free" diye işaretliyor.
7. **Preset'ler.** `look.md:26` preset'lerin "slide-deck looks, never as the fallback for a film" olduğunu söylüyor; FRAME.md başlıkları ise "Video-first companion" diyor.
8. **Tekrar.** "Date.now/Math.random yok" kuralı dört dosyada tekrar ediyor, oysa çalışma zamanı katmanı ikisini de zaten sanallaştırıyor ([kod]). "Madde işareti / üç kart yok" kuralı da dört dosyada var.
9. **Ürün tanıtımı skill içinde.** "Masaüstü uygulamasını daha iyi düzenleme yolu olarak öner" (`SKILL.md:52-58`) bir yaratıcı talimat değil.

### 5.2 Bizim kurallarımızla çatışanlar (aktarılmamalı) [çıkarım + metin]

| HF talimatı | Kaynak | Çatıştığı kural |
|---|---|---|
| TTS zinciri, varsayılan ElevenLabs anlatıcısı, Kokoro yedeği | MU `audio.mjs:11`, `tts.md:16` | Anlatım kullanıcının kendi sesi (CLAUDE.md) |
| "Fiyat söylemeden, bütçe sormadan üret" | MU `heygen.md:19` | Her ücretli çağrı önce açık onay |
| Openverse CC0/BY yeterli; üretilmiş BGM/avatar için hak sorusu yok | MU `sfx.md:12`; `bgm.md:44-46` | CC etiketi tek başına yetki değil; VERIFIED kuralı |
| `.media/`, `assets/` ve `~/.media` içine yazma; otomatik küresel önbellek | MU `resolve.md:28`, `:150` | Medya yalnız `MEDIA_DIR`; kanal kütüphanesi + sha |
| Kullanım işaretçisi (telemetri), giriş yapınca hesaba bağlanır; render sonrası herkese açık kanala geri bildirim | HF `SKILL.md:8`; MU `meta.md:37-60`; HC `feedback.md:5` | Sırlar ve gizlilik; dış servise veri gönderilmez |
| Bulut render / HeyGen yükleme | HC `cloud.md:40-46` | Yerel render; dış servise proje dosyası gitmez |

### 5.3 HF içi iyi ama bizim onaylı önceliğimizle gerilimli

- **"Cut words, never shrink type"** (`spec.md:48`) ile **onaylı P2 "otomatik metin sığdırma"** arasında gerilim var. Öneri: sığdırma, kanal tabanının (ör. 28 px @1080 / kısa kenarın %2,6'sı) altına inmesin. Taban altında küçültme yerine **hata** versin ve kelime azaltmayı istesin. Bu, iki kuralı birleştirir. **Karar kullanıcıda.**

## 6. Pazarlama iddiaları (kanıt sayılmaz)

- "Measured frame by frame from the official HyperFrames launch films" (`motion.md:4`): pakette veri yok.
- "Effects-heavy pieces drew about a tenth of the views" (`types/launch.md:2`): veri yok. Bu bir retention iddiası; proje kuralı gereği **kullanılmaz**.
- "≈9 dk vs ≈21 dk" (`film.md:9`), path-tracing süreleri (`path-tracing.md:11`), "30 s film renders in a minute or two" (HC `SKILL.md:72`): yöntem yok.
- "Left alone, the same brief comes out with the same look run after run" (`look.md:1-2`): görüş. Bizim benchmark gözlemimizle uyumlu, ama kanıt değil.
- "75k+" varlık araması, Parakeet WER, "VERIFIED on 24GB", `--docker` ile "byte-identical": doğrulanmadı.

**Sonuç [çıkarım].** HF'nin sayısal kuralları (süreler, paylar, eşikler) **kalibre edilmemiş sezgisel kurallar** olarak alınmalı. Her biri kendi QC ölçümümüzle ayarlanacak bir varsayılan olur.

## 7. Aktarılabilir tasarım ilkeleri

1. **Sıfat yasak, sayı zorunlu.** Storyboard ve director-notes'ta "dinamik, premium, sinematik" gibi bir sıfat ancak sayısal karşılığıyla geçer: süre, easing rolü, kahraman boyu, kesim sıklığı.
2. **Varsayılanları adıyla yasakla ve listeyi büyüt.** Kanal başına bir `BANNED` listesi tutulur. Her G4 geri bildiriminde görülen varsayılan listeye eklenir (Cost & Culture denetimindeki "kit-önce" kusurları burada toplanır).
3. **Çekim başına tek kahraman hareket.** İkincil hareketler kahramanın mesafesinin %50–70'i kadar olur ve 100–200 ms geç başlar (`spec.md:44`; sezgisel).
4. **Varış yavaş, çıkış temiz; easing role göre.** Kanal token'ı tek bir eğri değil, rol → eğri eşlemesi olur.
5. **Okuma tabanı.** 0,5 sn + 0,3 sn/kelime; son satır ≥2 sn. Ölçülebilir ve QC'ye bağlanabilir.
6. **Niyet = iddia.** Storyboard'daki "X, Y'den önce ve en geç t sn'de görünür" cümlesi makinece doğrulanabilir bir iddiaya çevrilir.
7. **Sayılara güven, göze ikinci sırada.** Kontakt sayfası tek başına yeterli değil; kesim şeridi, telefon genişliği ve ölçümler gerekir.
8. **Yabancı gözüyle P0.** Açıklanması gereken her nesne P0'dır. Görsel inceleme taze bağlamda yapılır; puan verilmez, P0/P1/P2 sıralanır.
9. **Nedenli geçiş.** Geçiş ekrandaki bir şeyden doğar (Cost & Culture için; Gaming E4-a düz kesme kalır).
10. **Dürüst teslim.** Eksik olan (müzik yok, ses duyulamadı) teslim notunda tek satırla söylenir.

## 8. Fayda görecek mevcut ajan ve skill'ler

| Hedef | Ne eklenir (öneri) | Dayandığı HF kaynağı |
|---|---|---|
| `creative-direction` skill + `creative-director` ajanı | Storyboard'a sayısal alanlar: kare/saniye aralığı, kahraman hareket, okuma penceresi, easing rolü, geçiş nedeni. Kanal `BANNED` listesine uyum. İsteğe bağlı 2–3 görsel dünya/düzenek seçeneği (yalnız sözle; kullanıcı seçer) | `spec.md`, `story.md:17-25` |
| `creator-motion-system` skill + `motion-graphics` ajanı | Rol tabanlı easing tablosu, okuma tabanı, stagger aralıkları, saniye tabanlı süre kuralı. `Math.round(t*30)` notunun `toFrame(s, fps)` olarak düzeltilmesi (`creator-motion-system/SKILL.md:29`) | `motion.md:9-22` |
| `video-quality-control` skill + `quality-control` ajanı | Görsel zanaat ölçümleri (okuma tabanı, ölü süre, metin tabanı, kare içi kontrast, güvenli alan, taşma/çakışma) ve hareket iddiaları. Görsel incelemede P0/P1/P2 ve "yabancı tarifi". Kesim şeridi + telefon genişliği sayfası | HC `lint-validate-inspect.md:48-116`; `review.md` |
| `sound-design` skill + `sound-designer` ajanı | Görsel olaya bağlı ipucu (beat_id) ve "ses resimden ~1 kare sonra" kuralı. Uzun videoya Shorts'taki onset ölçümünün taşınması | `sound.md:6`, `:35-39` |
| `gaming-retro-cinematic` skill | Gaming `BANNED` listesi; başlık boyu ve okuma tabanı | `spec.md:50-64`, `motion.md:22` |
| Cost & Culture `SCENE_KIT.md` | Nedenli geçiş türleri (3–5), dikişte ease aynası, kazanılmış sayı kuralı | `motion.md:30-41`, `types/data.md:5-6` |
| `produce` skill (EP) | Görsel inceleme için taze göz alt ajanı adımı (yalnız storyboard + sayfalar). Geri bildirim → değişiklik tablosu | `review.md:40`; `motion.md` geri bildirim tablosu |

Bu tablo öneridir. Hiçbir ajan veya skill bu turda değiştirilmedi. Onaylı sıra şöyle: önce Playbook, sonra bileşen ve ajanlar birlikte (karar 2026-11-30).

## 9. Motion Design Playbook'a önerilen eklemeler

Playbook dosyası henüz yok. Aşağıdakiler, yazıldığında eklenecek bölümlerin önerisidir.

1. **§ Sayısal spesifikasyon (SPEC) şablonu.** LOOK satırı, sıfat → sayı tablosu, SHOTS (aralık · kahraman hareket · okuma penceresi), BANNED.
2. **§ Kanal BANNED listeleri.** Başlangıç maddeleri: karanlık boşlukta yüzen küçük öğeler, her şeyin fade-in olması, her başlıkta fade + slide-up, glow, ortada küçük nesne, madde işaretli/üç kartlı açıklama. Her G4'te büyür.
3. **§ Easing rolleri.** varış / çıkış / kamera / renk / veri sayacı → kanal bezier'leri. Yay yok kuralı korunur.
4. **§ Zamanlama tabanları.** Okuma (0,5 + 0,3/kelime), son satır ≥2 sn, ödül öncesi 0,3–0,75 sn bekleme, stagger aralıkları, sayaç 1,2–1,6 sn. **Hepsi saniye cinsinden**, kareye `toFrame(s, fps)` ile çevrilir.
5. **§ Kompozisyon.** Kahraman ≥%40, güvenli alanlar (%90 / %80; dikeyde platform kutusu), başlık boyu %4–9, metin tabanı (kısa kenarın %2,6'sı) ve sığdırma ile kelime kesme ilişkisi (§5.3, kullanıcı kararı).
6. **§ Geçiş dili.** Kanal başına izinli türler ve nedenleri; dikişte ease aynası; sert kesme oranı.
7. **§ Ses–görüntü bağı.** Görünür eyleme ses, ~1 kare gecikme, yatağın 3–6 dB üstü, beat_id.
8. **§ Görsel QA ve inceleme protokolü.** Ölçülebilir eşikler, hareket iddiaları, yabancı tarifi, P0/P1/P2, taze göz.
9. **§ Geri bildirim sözlüğü.** "Çok hızlı / slayt gibi / başlık kıpırdıyor" → somut değişiklik.
10. **§ Kanıt notu.** Her sayının kaynağı (HF sezgisel kuralı mı, kendi ölçümümüz mü) ve ayarlandığı tarih.

## 10. GSAP değerlendirmesi

### 10.1 HyperFrames'te GSAP nasıl deterministik kalıyor [kod]

- **Kareler oynatılmaz, seek edilir.** Kare i'nin zamanı `i * fps.den / fps.num`'dır (`chunk-IK4UABL6.js:5554-5556`). Kare indeksi `Math.floor(time * fps + 1e-9)` ile bulunur (`chunk-Q4HL3D65.js:11387`). Zaman kuantize edilir (`:11321`) ve sayfada `window.__hf.seek(t)` çağrılır (`:10203-10208`).
- **Zaman çizelgelerinin sürülmesi.** Her yönetilen zaman çizelgesine ve `gsap.globalTimeline`'a `totalTime(t, suppressEvents)` uygulanır (`hyperframe.runtime.iife.js:1138`, `:1141`).
- **Paralellik.** Ardışık kare aralıklarına bölünmüş ayrı Chrome süreçleri çalışır: varsayılan 6–16 işçi, işçi başına en az 30 kare (`chunk-Q4HL3D65.js:20887-20890`, `:21021-21037`). Parçalar GOP kilidiyle kodlanıp birleştirilir.
- **Determinizm katmanı.** Sanal saat, rAF kuyruğu, zamanlayıcılar ve seek zamanından tohumlanan `Math.random` (`chunk-IK4UABL6.js:956-1165`).
- **Bizim ölçümümüz.** `force3D:"auto"` determinizmi bozdu; `false` ile 3 render framemd5 özdeş çıktı (`DEVIATIONS.md:21`, `:24`). Bu sonuç belgelerde yok.

### 10.2 Remotion içinde GSAP

**Teknik olarak mümkün [çıkarım].** Bileşen içinde duraklatılmış bir zaman çizelgesi kurulur ve her karede `tl.seek(frame / fps)` çağrılır. Remotion kareleri sırasız ve paralel sekmelerde render ettiği için zaman çizelgesi **saf** olmalı: yalnız tween'ler olmalı; `onUpdate` ile DOM ölçümü, `repeat:-1` ve `force3D` olmamalı. Remotion'un üçüncü parti animasyon kütüphaneleri hakkındaki resmi belgesi bu turda okunmadı [belirsiz].

| Ölçüt | GSAP'ın getirdiği | Bizim mevcut durumumuz / maliyet |
|---|---|---|
| Deterministik kare render | Seek ile mümkün, ama ek kural gerekir (`force3D`, saf tween, React ile DOM sahipliği çakışması) | `interpolate` doğası gereği kare-saf; ek kural yok |
| Zaman çizelgesi seek | `totalTime` / `seek` güçlü | `useCurrentFrame` zaten her kareyi doğrudan hesaplıyor; seek ihtiyacı yok |
| Paralel render | Her sekme zaman çizelgesini yeniden kurup seek etmeli; kurulum maliyeti × kare [çıkarım] | Ek maliyet yok |
| Bakım | Yeni bağımlılık ve sürüm sabitleme (HF'de bile CDN 3.15.0 ≠ yerel 3.15.1). İki zaman modeli: React render + imperatif tween. Lisans metni ayrıca okunmalı (bu turda okunmadı; hukuki değerlendirme yok) [belirsiz] | Tek model |
| Ajan uygulama verimi | Konum sözdizimi (`"<"`, `"-=0.2"`), etiketler, `stagger` ve isimli ease'ler ajanın koreografiyi saniyeyle yazmasını kolaylaştırır. **Asıl değer bu** [çıkarım] | Aynı ergonomi küçük bir yardımcıyla sağlanabilir (aşağıda) |
| Kalite kanıtı | Benchmark'ta HF + GSAP, Remotion'u yaratıcı kalitede geçemedi; üç motor ortak spesifikasyonda yakınsadı ([motion-bench-decision.md](motion-bench-decision.md)) | — |

### 10.3 Öneri

**GSAP benimsenmesin.**

- GSAP'ın ajan açısından tek gerçek avantajı **saniye tabanlı, göreli konumlu sıralama ergonomisi**. Bu, `interpolate` + `Easing.bezier` üzerinde ≈100 satırlık bir saf yardımcıyla sağlanır. Örnek: `seq([{id:'title', at:0.2, dur:0.6, ease:'arrive'}, {id:'sub', after:'title', offset:-0.1, …}])`. Yardımcı her kare için saniyeyi `toFrame(s, fps)` ile çevirir.
- Bu yardımcı, bekleyen **FPS bağımsız süre** işiyle (§12.3) aynı iş. Birlikte yapılırsa iki sorun tek değişiklikle çözülür.
- Rol tabanlı easing adları (`arrive`, `exit`, `camera`) GSAP'ın isimli ease'lerinin karşılığı olur ve kanal token'ına bağlanır.
- **Yeniden değerlendirme ölçütü.** Ancak şu üçü birlikte gözlenirse GSAP tekrar değerlendirilir: (a) yardımcı yazıldıktan sonra ajanların koreografi uygulama hatası bileşen başına anlamlı biçimde sürüyor; (b) SVG yol morph'u ya da motion path gibi GSAP eklentisine özgü bir ihtiyaç doğuyor; (c) kullanıcı yeni bağımlılığı onaylıyor.

## 11. Öncelikli iyileştirmeler

Hepsi öneridir; uygulama kullanıcı onayı bekler. Sıra, onaylı karara göre: önce Playbook, sonra bileşen ve ajan birlikte.

| # | İyileştirme | Etki | Maliyet | Not |
|---|---|---|---|---|
| 1 | **Playbook'u yaz** (§9) | Yüksek | Düşük (belge) | Onaylı sıranın ilk adımı; tüm referans bulgularını birleştirir |
| 2 | **Storyboard'a SPEC alanları + kanal BANNED listeleri** (creative-direction skill, creative-director) | Yüksek | Düşük | Benchmark'ın kök neden hipotezini doğrudan hedefler |
| 3 | **Saniye tabanlı `seq()` yardımcısı + rol tabanlı easing token'ları** | Yüksek | Orta | §12.3 FPS işi ile birleşir; GSAP'a alternatif |
| 4 | **Görsel zanaat QC'si**: okuma tabanı, ölü süre, metin tabanı, güvenli alan, taşma/çakışma, kare içi kontrast (yalnız raporlar; G4'e bağlanması ayrı karar) | Yüksek | Orta–yüksek | Benchmark'ın üç ortak kusuru (sayaç örtüşmesi, etiket kanıt üstünde) bu sınıfta |
| 5 | **Hareket iddiaları** (storyboard → iddia dosyası → kare örneklemesiyle doğrulama) | Orta–yüksek | Orta | #4'ün altyapısını kullanır |
| 6 | **Görsel inceleme protokolü**: kesim şeridi + telefon genişliği sayfası, yabancı tarifi, P0/P1/P2, taze göz alt ajanı | Orta | Düşük–orta | `cs qc --sheets` genişletmesi |
| 7 | **Sesi görsel olaya bağlama** (beat_id) — uzun video | Orta | Orta | Cost & Culture denetim önerisiyle örtüşür (henüz onaysız) |
| 8 | Geri bildirim sözlüğü + "yalnız işaretlenen kare değişir" kuralı | Düşük–orta | Düşük | produce / creative-director |

Aktarılmayacaklar: TTS/HeyGen/Lyria/Openverse akışı, telemetri, bulut render, `.media` önbelleği, editör/masaüstü uygulaması akışları, Studio şerit öznitelikleri (sınıf 4–5).

## 12. Bekleyen uygulama sorunları (kayıt; uygulanmadı)

### 12.1 Press Start Theory E3-a çalışma zamanı varsayılanı [diskte]

- **Kod varsayılanı gömülü altyazı.** [tools/src/overlayprops.ts:72](../tools/src/overlayprops.ts#L72): `ov.burn_captions === false ? [] : cap.captions…`. Anahtar yazılmazsa altyazı gömülür.
- **Overlay her zaman CaptionTrack bağlar.** [GamingOverlay.tsx:214–215](../remotion/src/gaming/overlay/GamingOverlay.tsx#L214). Örnek props altyazı içerir ([sample-props.ts:64–78](../remotion/src/gaming/overlay/sample-props.ts#L64)).
- **Belgeler "kapalı" diyor.** [docs/edit-plan.md:217](edit-plan.md), `gaming-retro-cinematic/SKILL.md:36`, [FORMAT_KIT.md:74](../channels/gaming-entertainment/FORMAT_KIT.md#L74) şablonu `false` yazıyor. Kod ve belge uyuşmuyor; [motion-pattern-catalog.md:244](motion-pattern-catalog.md) zaten not etmiş.
- **Pilot güvende.** `gaming-gta6-living-world-001/overlay-plan.json:5` `false` yazıyor.
- **Promo-short güvende.** `feat/promo-short` dalında `…-short01/overlay-plan.json:5` `burn_captions: true` yazıyor (git grep). Karar 25 gereği bilinçli ve açık; varsayılanın `false`'a çevrilmesi onu bozmaz.
- **Önerilen biçim.** `burn_captions ?? false` ya da overlay-plan doğrulamasında anahtarı zorunlu kılmak. Örnek props'ta altyazının görünür bir test bayrağına bağlanması.

### 12.2 Eskimiş E3-b belgeleri [diskte]

- [remotion/src/shared/CaptionTrack.tsx:2](../remotion/src/shared/CaptionTrack.tsx#L2): "Sade altyazı (E3-b)".
- [docs/agents-and-skills.md:51](agents-and-skills.md): "E1-b/E2-b/E3-b/E4-a".
- `channels/gaming-entertainment/brand-tokens.json:47`: letterbox 2.39 değeri, letterbox kaldırıldığı halde duruyor (E1-b ile ilgili; eskimiş olabilir) [çıkarım].
- **Tarihsel kayıt, düzeltilmez.** Pilot `director-notes.md:43`, `:53`; `storyboard.md:19`, `:353`; `shot-list.csv:2`; `editorial-decisions.md:151` (değişiklik `:208`'de kayıtlı).
- **Düzeltilmiş olanlar.** `EDIT_STYLE.md:5`, `:38`; `gaming-retro-cinematic/SKILL.md:24`, `:36`; `brand-tokens.json:44`.

### 12.3 FPS bağımsız hareket süreleri [diskte]

- **Karar kapsamı.** Karar (2026-11-30) [motion-pattern-catalog.md:28](motion-pattern-catalog.md)'de **yalnız Cost & Culture** için yazılı. Gaming ve Shorts'un kapsamda olup olmadığı **açık soru, karar kullanıcıda**.
- **Cost & Culture borcu.** `channels/cost-culture/brand-tokens.json:152–161` (`enter_frames`, `exit_frames`, `word_reveal_frames`, `underline_draw_frames`), `BRANDING.md:54` ("8–12 kare"). Ayrıca `ChapterNumeral.tsx:22–24`, `DataCard.tsx:26`, `MoneyFlow.tsx:55`, `PartOfWhole.tsx:28`, `DocumentHighlight.tsx:30`, `ChannelArt.tsx:136–137`, `gallery.tsx:18` (`BLOCK_FRAMES = 105`), `SCENE_KIT.md:44` (PriceTag 24 kare).
- **Gaming (kapsam belirsiz).** `IntroTitles.tsx:29–31`, `BarCounter.tsx:23`, `:54`, `BarLine.tsx:17`, `ClosingLine.tsx:24`, `EndCard.tsx:19`, `SourceTimeline.tsx:23`, `:56`, `SplitReviewCards.tsx:26`, `InfoCard.tsx:207`, `:212`, `TermCard.tsx:20`.
- **Araçlarda sabit 30 fps.** `tools/src/render.ts:22`, `overlayprops.ts:90`, `cli.ts:420`, `previewsheets.ts:23`, `shorts.ts:156`. `remotion/src/shorts/timeline.ts:400` 30 dışını hata sayar (Shorts için bilinçli olabilir).
- **Belge.** `creator-motion-system/SKILL.md:29` `Math.round(t * 30)` diyor; kod `toFrame(s, fps)` kullanıyor ([shared/timing.ts:27](../remotion/src/shared/timing.ts#L27)).
- **İlişki.** §10.3'teki `seq()` yardımcısıyla birlikte yapılması öneriliyor.

### 12.4 Daha önce onaylanan motion bileşen iyileştirmeleri

Kaynak: [motion-pattern-catalog.md:7–22](motion-pattern-catalog.md). Durum alt ajanın kod taramasına dayanıyor [diskte; bir kısmı katalogun kendi satır atıflarından].

| Öncelik | Durum | Kanıt | HF'den ek öneri |
|---|---|---|---|
| P1 StackHeadline (DepthHeadline/BeatWords genişletmesi) | Yok | Dosya yok; katalog `:177`, `:209` | Başlık boyu %4–9, satır ≤6 kelime, inince "dead still" |
| P2 Otomatik metin sığdırma | Yok (`StableText` yalnız yer ayırır, `Frame.tsx:28–41`) | katalog `:218` | Taban altında küçültme yok, hata ver (§5.3, karar kullanıcıda) |
| P3 Kalıcı veri/kanıt bindirmeleri | Kısmi (`SceneStack.tsx:29–32`; `InfoCard.tsx:211–213`) | katalog `:211`, `:213` | `data-hold` benzeri "bilinçli durgunluk" işareti (ölü süre QC'si için) |
| P4 Gerçek kelime zamanlı etkin kelime vurgusu | Kısmi (açılış kelime zamanlı, odak statik: `KineticCaption.tsx:43`, `:72–73`, `:83–86`) | katalog `:207–208` | Grup boyu 2–6 kelime, görüntü üstünde parlaklığa göre karışım |
| P5 SerifEmphasis genişletmesi | Yok (yalnız `SerifEmphasis.tsx`) | katalog `:207` | — |
| P6 Kalıcı editoryal künye şeridi | Kısmi (SourceStamp köşe) | katalog `:215` | Güvenli alan %90 / %80 |
| Ertelenen: video matte, gelişmiş hareket bulanıklığı, ek bölüm numarası, yeni motor | Yapılmadı (onaylı erteleme) | katalog `:22` | HF arka plan silme yalnız insan için ve hole-cut; ertelemeyi değiştirmez |

**Ayrım.** [cost-culture-creative-audit.md](cost-culture-creative-audit.md) önerileri (koreografi tablosu, asset-brief, beat_id, görsel QC rubriği) **onaylı değildir**, kullanıcı onayı bekler. Bu tablodaki P1–P6'dan ayrı tutulmalıdır. Bu belgenin §11 önerileri o önerilerle örtüşür ve onları sayısallaştırır.

## 13. Açık sorular (kullanıcı)

1. FPS bağımsız süre kararı Gaming ve Shorts'u da kapsıyor mu?
2. Otomatik metin sığdırma kanal tabanının altına inebilir mi, yoksa taban altında hata mı vermeli (§5.3)?
3. Görsel zanaat QC'si yalnız rapor mu olsun, yoksa `g4-ready`'yi durdurabilsin mi?
4. creative-director'a 2–3 görsel dünya/düzenek seçeneği sunma adımı eklensin mi (kullanıcıya ek bir seçim durağı)?
