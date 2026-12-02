# Ses tasarım planı: cc-rolex-waitlist-001 "Paying $16,900 Is the Easy Part"

Format: `narrated-short` · 1080×1920 · 30 fps · Cost & Culture. Girdiler: `storyboard.md`, `director-notes.md`, `motion-intents.json`, `words.json` (sha256 `13cb167e…4983`, faster-whisper small.en), `FORMAT_KIT.md`, Motion Playbook §9 (R9.4, R9.5), `docs/edit-plan.md` § Müzik.

Anlatıma dokunulmaz (ElevenLabs klonu, G3 onaylı). Bu plan yalnız onun altındaki yatağı ve 7 küçük SFX'i tanımlar. Hiçbir ücretli servis çağrılmadı.

## Zaman çerçevesi (words.json'dan)
- Son kelime idx 111 `it.` 42.38–42.56 sn. Kuyruk ~0.9 sn → `CCShortClose` ≈43.46 sn'de başlar, 2 sn sürer → video ≈45.46 sn (`tail_seconds` değişirse yalnız bitiş kayar; müzik "video sonuna kadar" olduğundan ipucu değişmez).
- **İndeks eşlemesi (doğrulandı, 112 token, idx 0–111):** storyboard `wN` ile words.json idx aynıdır w0–w10 arasında. `$17` (idx 11) ve `,000` (idx 12) iki token olduğundan `seventeen thousand dollars` (3 kelime) 2 token'a düşer (−1); `white` + `dial` iki token (`white-dial` tek kelime sayılmıştı, +1) olduğundan idx 31 `So` yine storyboard w31'dir. **idx 70 `value.` (29.14–29.22, p 0.061) halüsinasyondur: hiçbir ipucu 70'e bağlı değildir.** idx 71 `On` (29.54) ve sonrası storyboard w'ye göre +1 kayar (`gap` idx 74, `another` idx 84, `That's` idx 88, `retail.` idx 87, `profit.` idx 94, `So` idx 95, `chosen` idx 108). `$17`/`,000` ikinci kez idx 97/98.
- Dikkat: idx 64 `and` (26.44–27.1) p 0.233 (düşük güven). Görsel (b07 `And`, `at_word` 64) aynı indekse bağlı olduğundan ses de aynı indekste; ses ve görüntü birlikte kayar. EP kareyi kayıtla doğrular.

## Yaklaşım
Müzik yatağı sürekli, çok alçak, sıcak bir pad'dir (R9.5): sahne kesimlerinde kopmaz, ritmi cümleler taşır. SFX yalnız görünür bir eylemin ≈1 kare ardından, 7 ayrı ses/9 yerleşim; "ding/whoosh" yok. Üç bilinçli boşluk: S01 sessiz açılış (yatak 2.5 sn'de açılır), S09 "estimate, not a guaranteed profit" (ses alanı daralır: SFX yok, yatak ~−20 dB iner; ihtiyat mesajı), S11 son söz SFX'siz. Kapanışta pad anlatım sonrası hafifçe yükselir (+3 dB), `CCShortClose` boyunca sürer ve video sonunda 1.5 sn'de çözülür; sessiz kuyruk `cs qc` sessizlik HIGH'ı (−50 dB, ≥1 sn) vermez.

## Ortak sentez kuralları (EP, yerelde; numpy + ffmpeg)
- Biçim: 48 kHz, stereo, 24-bit PCM WAV. Sabit rastgele tohum (`numpy.random.default_rng(seed)`; tohum dosya adı başına aşağıda). Aynı komut aynı baytları üretir.
- Müzik: −23 LUFS integrated (ebur128), tepe ≤ −6 dBFS. SFX: tepe −3 dBFS'e normalize, uçlarda 5 ms fade (tık yok). Seviyeyi cue'nun `gain_db`'si belirler.
- **Ön boşluk:** SFX dosyalarının başında 33 ms (≈1 kare) sessizlik bulunur; ses görsel olaydan 1 kare sonra başlar (R9.4). Tek istisna `deck-set-down.wav` (0 ms; `anchor: end` ile zaten temas anının ≈1 kare ardı).
- Lisans (hepsi): `own production — EP synthesized, no third-party samples`; kaynak sayfası yok (yerel sentez, tarif bu belgede); ticari kullanım: evet (kendi üretimimiz); atıf: yok. Üçüncü taraf örnek, kütüphane sesi, oyun/film/şarkı sesi kullanılmaz.
- Dosya yolları (MEDIA_DIR altında, `productions/cost-culture/cc-rolex-waitlist-001/`): `audio/music/…` ve `audio/sfx/…`. Kanal kütüphanesine (`library.json`) eklemek EP kararıdır; eklenirse sha256 aynı olmalı.

## Müzik

### M01 `audio/music/ink-pad-dmin.wav` (48.0 s; seed 7)
- **Karakter:** sıcak, çok düşük tempolu editoryal pad; ritim ve melodi yok (tempo yok; hareketi akor geçişleri taşır). D minör eksenli, ölçülü, "lüks dergi sayfası" sessizliği.
- **Tarif:**
  1. **Pedal (sürekli):** D2 73.42 Hz sinüs (gen. 0.8) + 2. harmonik 146.84 Hz (−12 dB), bütün dosya boyunca. Ortak ton: akor değişse de kopmaz.
  2. **Üst sesler (üçgen dalga, her nota L/R'de karşılıklı ±4 cent detune iki osilatör):**
     | Blok | Akor | Notalar (Hz, göreli genlik) | Süre |
     |---|---|---|---|
     | A | Dm add9 | A2 110.00 (0.7), F3 174.61 (0.5), A3 220.00 (0.4), E4 329.63 (0.15) | 0–12.5 s ve 37.6–48 s |
     | B | B♭maj7 | B♭2 116.54 (0.7), F3 174.61 (0.5), A3 220.00 (0.4), D4 293.66 (0.25) | 12.5–22.8 s |
     | C | Gm7 | G2 98.00 (0.7), D3 146.83 (0.5), F3 174.61 (0.4), B♭3 233.08 (0.25) | 22.8–29.3 s |
     | D | açık beşli (seyrek) | A2 110.00 (0.6), E3 164.81 (0.45), A3 220.00 (0.3) | 29.3–37.6 s |
     Bloklar arası 2 sn eşit güç çapraz geçişi (sınırın ±1 sn'si). Gerekçe: B S04 "access" sorusuyla ışığı değiştirir; C S06 "para erişim değildir" ağırlığı; D S08–S09'da bilerek incelir (hayalet saat, tahmin); A'ya dönüş S10–S11 döngü kapanışıdır.
  3. **Filtre:** toplamı 12 dB/oct alçak geçiren, kesim 900 Hz, kesim LFO'su ±350 Hz, 0.045 Hz sinüs ("yavaş filtre"). Genlik LFO'su 0.08 Hz, ±1.5 dB.
  4. **Hava:** pembe gürültü, 2–6 kHz bant, ana seviyenin −48 dB altında (yalnız tekdüzeliği kırar).
  5. Dosya başında fade yok (cue `fade_in_ms` yapar); son 30 ms fade (tık yok). −23 LUFS'a normalize.
- **Lisans/kaynak/ticari/atıf:** yukarıdaki ortak kural (`own production`, kaynak sayfa yok, ticari evet, atıf yok).
- **Cue M01 (edit-plan `music[]` eşlemesi):**
  ```json
  { "id": "M01", "file": "audio/music/ink-pad-dmin.wav", "at_word": 0, "anchor": "start", "in": 0,
    "gain_db": -6, "fade_in_ms": 2500, "fade_out_ms": 1500, "duck_db": 14,
    "gain_ramps": [
      { "at_word": 87, "anchor": "end", "gain_db": -26, "ms": 500 },
      { "at_word": 94, "anchor": "end", "gain_db": -6,  "ms": 900 },
      { "at_word": 111, "anchor": "end", "gain_db": -3, "ms": 900 } ] }
  ```
  `duration` verilmez (video sonuna kadar; dosya 48 s ≥ 45.46 s).
- **Kelime ↔ saniye (başvuru):** rampa 1 idx 87 `retail.` sonu 34.82 → 35.32 (S08 sonu, S09 öncesi boşluk 34.82–35.44); rampa 2 idx 94 `profit.` sonu 37.40 → 38.30; rampa 3 idx 111 `it.` sonu 42.56 → 43.46 (kuyruk ve kapanışa girerken +3 dB). Seviyeler: yatak boşlukta ≈ −29 LUFS (−23 + (−6)), kuyrukta ≈ −26 LUFS, S09'da ≈ −49 LUFS (ducking dahil neredeyse yok).
- Gerekçe (çünkü): yatak anlatımın altında algı değil his taşır; tek net müzik olayı kapanışa doğru yükselen tonik (A bloğu) ve çözülmedir.

## SFX
Seviye hedefi: SFX tepe ≈ −15…−25 dBFS (anlatımdan ≥ 15 dB aşağı, ducking'li yatağın üstünde; R9.4 hedefi 3–6 dB yatağın boşluk seviyesinin üstü). Yedekte EP kulakla ve `ebur128` ile ±2 dB ayarlar. SFX'e `duck_db` verilmez (kısa, kendi başına alçak).

| Cue | Dosya | beat · kelime (idx) | Anchor | Saniye (türetilmiş) | Süre | gain_db |
|---|---|---|---|---|---|---|
| X01 | `audio/sfx/tag-split.wav` | b01 · `two` (5) | start | 1.86 → duyulur 1.893 | 0.30 s | −17 |
| X02 | `audio/sfx/tick.wav` | b02 · `$17` (11) | start | 4.06 → 4.093 | 0.25 s | −15 |
| X03 | `audio/sfx/paper-slide.wav` | b03 · `double` (18) | start | 7.82 → 7.853 | 1.0 s | −18 |
| X04 | `audio/sfx/glass-tone.wav` | b04 · `So` (31) | start | 12.60 → 12.633 | 2.0 s | −22 |
| X05 | `audio/sfx/page-settle.wav` | b05 · `In` (40) | start | 15.62 → 15.653 | 0.9 s | −17 |
| X06 | `audio/sfx/deck-set-down.wav` | b06 · `money` (60) | **end** | 24.82 (temas 24.46+0.333) | 0.7 s | −12 |
| X07 | `audio/sfx/glass-slide.wav` | b07 · `and` (64) | start | 26.44 → 26.473 | 0.7 s | −18 |
| X08 | `audio/sfx/paper-slide.wav` (yeniden) | b08 · `gap` (74) | start | 30.50 → 30.533 | `duration` 0.6, fade_out 200 ms | −21 |
| X09 | `audio/sfx/tick.wav` (yeniden) | b10 · `So` (95) | start | 37.90 → 37.933 | `duration` 0.2, fade_out 120 ms | −21 |

Tüm SFX dosyaları: 48 kHz stereo 24-bit, tepe −3 dBFS, ön boşluk 33 ms (X06 hariç 0 ms). Lisans: ortak kural. `fade_in_ms` 0.

### Sentez tarifleri
1. **tag-split.wav** (0.30 s; seed 101/102, L/R ayrı gürültü): beyaz gürültü → 2. derece bant geçiren 1.8–7 kHz → zarf: 12 ms atak, üssel sönüm τ = 70 ms (ilk 180 ms); 95 ms sonra ikinci "fiskeleme" aynı bantta −6 dB, τ = 45 ms; 9 kHz üstü yumuşak alçak geçiren. Ek: 500 Hz altı gürültü, −20 dB, aynı zarf ("hava"). Niyet: iki kağıdın ince ayrılması. Neden: S01 tek görsel olay "two"; sessiz açılışta tek ince doku.
2. **tick.wav** (0.25 s; seed 103): 6 ms 3–6 kHz bant gürültü patlaması (atak 1 ms) + 2.4 kHz sinüs, τ = 18 ms + 320 Hz sinüs, τ = 25 ms (−14 dB, "tahta gövde"); merkez; ardına 120 ms üssel sönümlü gürültü konvolüsyonu (oda), −25 dB. Niyet: yumuşak tek tık (sıcak, klik değil). S10'da aynı dosya −6 dB.
3. **paper-slide.wav** (1.0 s; seed 104/105): kahverengi (integre) gürültü → bant geçiren, merkez 400 → 1400 Hz, Q 0.9, merkez zarfı 0.8 sn sin² (ease-in-out); genlik zarfı sin(πt/0.8)^1.5 × 0.9, ardından 150 ms kuyruk; lif dokusu: genlik × (1 + 0.35 × 40–90 Hz bant sınırlı gürültü); 3.2 kHz alçak geçiren; stereo kayması L→R %20. Niyet: düşük, "yırtılma değil kayma" (S03 uzama, S08 kopma).
4. **glass-tone.wav** (2.0 s; seed 106): taban f0 = 1174.66 Hz (D6; pad ile aynı tonaliteye oturur); kısmiler oran [1, 2.32, 4.25, 6.63], genlik [1, 0.45, 0.20, 0.08], zarf τ = [0.55, 0.32, 0.18, 0.10] sn, atak 4 ms; sağ kanalda +0.8 Hz detune kopya (0.5) → hafif vurma; atakta 8 ms hava gürültüsü −30 dB; 9 kHz alçak geçiren. Niyet: boş butikte camda tek yansıma. Çok alçak seviye (−22).
5. **page-settle.wav** (0.9 s; seed 107): gürültü 0.9–5 kHz bant; zarf 40 ms'de yükselir, sonra exp(−t/0.12) × (0.6 + 0.4 × 25 Hz bant sınırlı gürültü) ≈0.45 sn "hışırtı"; 0.34 sn'de yumuşak oturma: 140 Hz sinüs τ = 40 ms (−12 dB) + 2 kHz gürültü tıkı (−18 dB). Niyet: yeni sayfa masaya konar. Fosforlu kalem sürtünmesi bilerek yapılmadı: S05 anlatımı yoğun, ses ek yük olurdu.
6. **deck-set-down.wav** (0.7 s; seed 108): sinüs 95 Hz → 62 Hz üssel perde düşüşü (80 ms), genlik τ = 95 ms, atak 3 ms; + 200–900 Hz bant gürültü τ = 30 ms (−10 dB, keçe/banknot gövdesi); + 14 ms gecikmeli 2–5 kHz gürültü τ = 25 ms (−22 dB, banknot kağıdı); toplam 1.2 kHz alçak geçiren (kağıt katmanı hariç); merkez. Niyet: ağırlık/landing; ardından sessizlik (storyboard). Telefon hoparlöründe 100 Hz zayıf: bant gürültü bileşeni bu yüzden gerekli.
7. **glass-slide.wav** (0.7 s; seed 109/110): gürültü → 1.6 kHz alçak geçiren + bant merkezi 700 → 450 Hz (Q 1.2); genlik sin² 0.4 sn + 150 ms kuyruk; 190 Hz sinüs (cam levha rezonansı) −22 dB zarfı izler; 0.44 sn'de yumuşak duruş: 110 Hz sinüs τ = 35 ms (−14 dB); L→R %20 kayma. Niyet: yumuşak, metalik değil (S07 cam yana kayar). Dolgu anında (lime, idx 68 `economic` 28.08) bilerek ses yok.

### Eklenmedi (neden)
Fosforlu kalem sürtünmesi (S05, idx 47), kalem/kontur çizimi (S08, idx 84), vitrin ortamı. Üçü de anlatım yoğunken ve S08–S09'da "ses alanı daralır" niyetinde ek yük olurdu. İstenirse sentez recetesi aynı ailede (bant geçiren gürültü, düşük genlik) yeni cue olarak eklenir.

## Ducking
| İpucu | `duck_db` | Gerekçe |
|---|---|---|
| M01 müzik yatağı | **14** | Önerilen 18'in altında bilinçli: yatak zaten −29 LUFS (anlatımdan ≈15 dB alçak, boşlukta); konuşmada ≈ −43…−45 LUFS'a iner (anlatımdan ≈29 dB aşağı, anlaşılırlığı korur) ama boşluklarda 18+ dB'lik salınma ("pompalama") sakin, premium tona uymaz. Sidechain ölçümü 18 → ≈19–20 dB kısma verdiği için 14 ≈ 15 dB. Fazla "yok" gelirse EP 18'e çıkarır. |
| SFX (X01–X09) | yok | Kısa ve alçak; anlatımla kelime üstü örtüşür ama ≥15 dB altındadır |

Müzik seviyeleri `gain_db`/`gain_ramps` ile elle ayrıca ayarlanır (S09 dip, kapanış yükselişi); `duck_db` bunlardan sonra uygulanır.

## Ücretli öneriler (ÖNERİLDİ, ÇALIŞTIRILMADI, kullanıcı onayı gerekir)
Varsayılan plan yukarıdaki sentezdir; ücretli çağrı yapılmadı ve cue sheet'te `paid` sütunu boştur. Yalnız sentez sonucu yapay duyulursa:
| Ses | `paid` | Neden | Prompt önerisi (ElevenLabs SFX) | Ücretsiz/alternatif |
|---|---|---|---|---|
| X04 glass-tone | elevenlabs | Kısmi sentezi "cam" yerine çan gibi çıkabilir | "single soft glass resonance, quiet boutique, 2 seconds, no reverb tail" | sentez parametrelerini (oran/τ) değiştir; yoksa sessiz bırak |
| X05 page-settle | elevenlabs | Gerçek kağıt dokusu sentezde zor | "single sheet of heavy paper placed on a wooden table, soft, 1 second" | lisanslı CC0 kayıt (kullanıcı seçer, lisans satır satır doğrulanır) ya da kaldır |
| X03/X08 paper-slide | elevenlabs | Aynı | "heavy paper sliding slowly over paper, low, 1 second, no click" | aynı |
Tahmini kullanım: 3 üretim (~3 çağrı); kredi çarpanı API'den okunmadı `[belirsiz]`. Her çağrı kullanıcının açık onayını ister.

## Lisans durumu
| Öğe | Durum |
|---|---|
| M01, X01–X09 (8 dosya adı: 1 müzik + 7 SFX) | `own production`, ticari evet, atıf yok. Sentez EP tarafından yapılınca dosya sha256'sı bu belgeye ve (isterse) `library.json`'a işlenir |
| Belirsiz öğe | **yok** (üçüncü taraf ses kullanılmıyor) |

## Kullanıcıya sorular
1. **Kapanışta ses imzası:** `CCShortClose` (≈43.46 sn) için tek bir `glass-tone` (D6, −26 dB) kanal sesi olarak eklensin mi? Kanal kimliği kararıdır; varsayılan: eklenmedi (kapanışta yalnız yatak çözülür).
2. **Sentez kalitesi:** EP sentezi bitirince 7 SFX + yatak dinlenip onaylanmalı. Yapay duyulan ses kaldırılır ya da ücretli öneri (yukarıda) için ayrıca onay istenir.
3. **Ducking:** 14 dB ile mi (öneri) yoksa varsayılan 18 ile mi başlansın? Karar EP'de, kullanıcı dinleyip ayarlatabilir.

## EP için doğrulama listesi (QC öncesi)
- `edit-plan.json` `music[]`: M01, X01–X09 (idx'ler yukarıdaki cue sheet'ten; idx 70 hiçbir yerde yok).
- Tüm ipuçları `audio/music|sfx/` altında; M01 dosyası ≥ video süresi (48 s ≥ 45.46 s).
- Son karışım: anlatım −14 LUFS, TP −1.0; kuyruk ve kapanışta sessizlik HIGH çıkmamalı (yatak ≈ −26 LUFS; son ~0.12 sn <−50 dB, <1 sn).
- X06 temasının video karesi 24.79 sn civarı; ses 24.82 sn. Sapma >2 kare ise `at_word` anchor start + `in` yerine `at_seconds` ile elle ayarla.
- idx 64 (`and`, p 0.233): görsel ve X07 aynı indekste; render karesine bakarak doğrula.
