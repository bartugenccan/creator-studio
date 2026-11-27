# Gaming format kiti (Press Start Theory)

Pilottan (`gaming-gta6-living-world-001`, G4/G5 onaylı) çıkarılan, yeniden kullanılabilir video kalıbı. İyileştirme turu madde 14 (kullanıcı, 2026-11-27).

**Amaç:** yeni Gaming videosu grafik kodu yazmadan çıksın.
- creative-director storyboard'u bu kalıpla yazar.
- motion-graphics önce bu kataloğa bakar.
- EP `overlay-plan.json`, `edit-plan.json` ve `thumbnail.json` dosyalarını aşağıdaki şemalarla doldurur.

Görsel kurallar `.claude/skills/gaming-retro-cinematic/SKILL.md`, `BRANDING.md` ve `EDIT_STYLE.md`'dedir. Bu belge onları tekrar etmez; uygulamayı anlatır.

**Pilot dosyaları değişmez.** `remotion/src/productions/gaming-gta6-living-world-001/**` ve pilotun prodüksiyon dosyaları G4/G5'e bağlı render'ın kaynağıdır. Kit bileşenleri bunların kanal düzeyi kopyasıdır.

## Bileşenler (kod `remotion/src/gaming/`)

| Kompozisyon | Dosya | Ne için |
|---|---|---|
| `GamingOverlay` | `overlay/GamingOverlay.tsx` (+ `types.ts`, `registry.tsx`, `sample-props.ts`) | Videonun tam uzunlukta saydam bindirmesi: tüm kartlar ve grafikler tek kompozisyonda |
| `GamingOverlayPreview` | aynı | Aynı içerik düz soluk zemin üstünde (göz kontrolü) |
| `GamingThumbnail` | `thumbnail/GamingThumbnail.tsx` | Küçük resim saydam metin bindirmesi (Still, 1280×720) |
| `GamingThumbnailPreview` | aynı | Aynı bindirme orta gri zemin üstünde |

- Kayıt yeri `remotion/src/gaming/compositions.tsx`. Bu dosyayı `Root.tsx` içe aktarır.
- Bileşenler tek tek `remotion/src/gaming/*.tsx` dosyalarındadır. Veri şekli her dosyanın başındaki yorumdadır.

### Yeni kod ne zaman yazılır
- Storyboard'daki her grafik aşağıdaki kataloğa eşlenir. Eşlenen grafik için kod yazılmaz.
- Katalogda karşılığı olmayan grafik gerekiyorsa creative-director bunu storyboard'da **"YENİ BİLEŞEN"** diye işaretler ve gerekçesini yazar. motion-graphics yalnız bunu yazar:
  - `remotion/src/gaming/<Ad>.tsx` dosyası, `CardProps` sözleşmesiyle;
  - `overlay/registry.tsx` ve `overlay/types.ts` içinde yeni `kind`;
  - teslim notunda katalog satırı önerisi. Satırı bu belgeye EP ekler.
- Katalogda olmayan `kind` için tools testi kırmızı olur. Prodüksiyona özel kompozisyon (`productions/<id>/`) yalnız overlay'e sığmayan bir iş için yazılır.

## Kind kataloğu (overlay-plan `elements[].kind`)

Biçim sütunu:
- **tam kare:** opak G-C zemin üstünde; footage ve atıf satırı gizlenir.
- **saydam:** görüntünün üstünde.

Öğede `fullFrame` verilirse varsayılan ezilir.

| kind | Biçim (varsayılan) | data | Pilotta |
|---|---|---|---|
| `IntroTitles` | saydam | `{channel, channelAt:[s,s], title, titleAt:[s,s], tag?}`. Zamanlar **mutlak saniye**; öğe `fromSeconds`/`toSeconds` ile çapalanır | 1 (0–6 sn) |
| `VideoTitleCard` | saydam | `{title, revealAt?, revealAfter?}` | 1 (kancanın sonunda video başlığı) |
| `RetroTitleCard` | tam kare | `{title}`. Bölüm kartı; `leadIn: "pause"` ile es'in içinde açılır | 7 |
| `InfoCard` | saydam | Ortak alanlar: `variant`, `lines`, `tag?`, `holdNote?` (metin ya da `{text, at?}`), `shrinkAt?`. Varyant alanları: `big` → `big`; `typewriter` → `typeAt?`, `charsPerFrame?`; `bullets` → `title`, `items:[{text,at?}]`. Varyantlar: `source`, `name`, `statement`, `big`, `typewriter`, `bullets`, `corner` | 25 (source 13, name 5, big 3, bullets 2, typewriter 1, corner 1) |
| `TermCard` | tam kare | `{label, text}`. Terim tanımı | 1 |
| `BeatWords` | saydam | `{beats:[{text,at?}], stack?}`. Vurgu kelimeleri; gömülü altyazının yerine geçmez | 3 (2'si `fullFrame: true`) |
| `EvidenceBoard` | tam kare | `{columns, highlights?:[{column,at}], entries?:[{column,text,at?}], caption?, pullBackAt?}` | 4 |
| `HourRing` | saydam | `{label?, centerBeat?:{text,at?}}` | 1 |
| `SplitReviewCards` | saydam | `{heading?, left?:[{lines,at?}], right?, footer?}` | 1 |
| `BarCounter` | tam kare | `{bars:[{label,value,display?,at?}], markOf?, markAt?, markLabel?, footnote?}` | 1 |
| `LineageLine` | saydam | `{nodes:[{label,sub?}], arrowLabels?, extendAt?, tags?, barLine?:{label?,at?}}` | 1 |
| `BarLine` | saydam | `{label?, at?}` | 0 |
| `SourceTimeline` | tam kare | `{sources:[{name,sub?,stamp,at?}], launch?:{label}, highlight?, notes?:[{source,text}]}` | 3 |
| `ClosingLine` | saydam | `{lines, lineAt?, barAt?, barLabel?}`. Kapanış cümlesi; aynı aralık `hide_captions`'a girer | 1 |
| `EndCard` | tam kare (20 kare giriş fade'i) | `{title}`. `from` = kelime sayısı, `to: "END"`, `leadIn: "pause"` | 1 |

**Kelime indeksli ipucu anahtarları (`data`'nın her derinliğinde):**
- `at`, `revealAt`, `shrinkAt`, `extendAt`, `markAt`, `pullBackAt`, `barAt`, `typeAt` kelimenin başını alır.
- `revealAfter` kelimenin sonunu alır.
- `lineAt` bir listedir.
- Bu anahtarlar `cs overlay-props` ile kendiliğinden video zamanına kayar. `IntroTitles`'ın `channelAt`/`titleAt` alanları saniyedir.

## Dosya kalıpları

### overlay-plan.json (`creator-studio/overlay-plan@1`)
Örnek:
```json
{
  "schema": "creator-studio/overlay-plan@1",
  "tail_seconds": 10,
  "burn_captions": false,
  "hide_captions": [{ "from": 1537, "to": 1560, "reason": "ClosingLine anlatımın kendisi" }],
  "attributions": { "<asset_id>": "<cs manifest attribution çıktısı>" },
  "elements": [
    { "id": "INTRO", "kind": "IntroTitles", "fromSeconds": 0, "toSeconds": 6,
      "data": { "channel": "Press Start Theory", "channelAt": [0.3, 2.2], "title": "<video başlığı>", "titleAt": [2.5, 5.6] } },
    { "id": "SEC1", "kind": "RetroTitleCard", "from": 77, "to": 79, "leadIn": "pause", "data": { "title": "<bölüm adı>" } },
    { "id": "END", "kind": "EndCard", "from": 1561, "to": "END", "leadIn": "pause", "data": { "title": "Press Start Theory" } }
  ]
}
```
- `from`/`to` alanları `words.json` kelime indeksidir. Video zamanına `cs overlay-props` çevirir; elle saniye yazılmaz.
- `id` benzersizdir. Ya kelime çapası (`from`/`to`) ya saniye çapası (`fromSeconds`/`toSeconds`) kullanılır, ikisi birden değil.
- `burn_captions: false` kanal kararıdır (E3-a). `captions.srt` YouTube'a ayrı yüklenir.
- Atıf metni yalnız `cs manifest attribution` çıktısından gelir (VERIFIED satırlar).

### edit-plan.json (kit ile ilgili alanlar)
- `intro_seconds: 6`. Intro, ilk sahnenin görüntüsü üstünde `IntroTitles` ve müzik yatağıdır.
- `pauses`: her bölüm kartından önce `{ "before_word": <kartın from'u>, "seconds": 1.5 }`. `cut_at` alanını `cs` hesaplar. Pilotta 7 es vardı.
- `tail_seconds: 10`. Bu süre EndCard içindir.
- `overlay`:
  ```json
  { "file": "motion/overlay/element-%05d.png", "composition": "GamingOverlay" }
  ```
  `cs motion render <id>` bunu PNG dizisi olarak render eder. Pilotta `composition` alanı yoktu; pilot `GTA6Overlay` ile render edildi ve öyle kalır.
- Müzik (pilot):
  - intro boyunca yatak −6 dB, anlatım altında −18 dB;
  - bölüm kartında kısa sting;
  - kapanışta tema önce kısık, EndCard'a doğru yükselir.
  - Ducking ve ses kararları `sound-design` skill'inde ve madde 4 ölçümlerindedir.

### thumbnail.json
Örnek:
```json
{
  "status": "draft",
  "background": { "asset_id": "<VERIFIED klip>", "time_seconds": 6, "ffmpeg_filter": "crop=…,scale=1280:720:flags=lanczos" },
  "size": { "width": 1280, "height": 720 },
  "candidates": [
    { "variant": "A", "composition": "GamingThumbnail",
      "props": { "lines": [[{ "text": "ALIVE" }, { "text": "?", "accent": true }]], "fontSizeOfH": 0.4, "tag": "EVIDENCE CHECK", "textSide": "left" },
      "text": "EVIDENCE CHECK / ALIVE?", "file": "render/thumbnail/thumbnail-A.jpg", "png": "render/thumbnail/thumbnail-A.png" }
  ]
}
```
- `cs motion render <id> --thumbnails` arka plan VERIFIED değilse durur. Sha256 ve bayt değerlerini adaya yazar. Seçili ya da render edilmiş adayın üzerine yazmaz.
- Props kuralları (`validateThumbnail`):
  - 1–3 satır;
  - `fontSizeOfH` 0.20–0.42 (pilot: tek satır 0.40, iki satır 0.29);
  - `tag` ≤ 14 karakter;
  - `accent` yalnız ≤ 3 karakterlik büyük glifte ("?", ".").
- 2–3 aday hazırlanır: biri tek kelime soru, biri iki satır komut. Sol ve sağ yön arka plan öznesine göre seçilir. Seçimi kullanıcı yapar.

### storyboard.md
- Başta `## Okuma notları`:
  - anlatım senaryodan birebir alınır (G2 sabit);
  - görsel türleri `clip` / `own` / `color`;
  - süre hesabı ~150 kelime/dk;
  - her sahnede altyazı dosyası, oyun sesi kapalı ve düz kesme;
  - dosya kısaltmaları;
  - atıf satırı `cs manifest attribution`'dan gelir;
  - bölüm kartı başlıkları director-notes'tan alınır.
- Bölüm başlığı biçimi: `# §N · <bölüm> (kart: "<RetroTitleCard başlığı>")`.
- Sahne biçimi: `## Sxx`, ardından **Anlatım** alıntı bloğu, ardından şu satırları içeren tablo:
  - **Görüntü:** asset_id ya da kit kind'ı.
  - **Kamera/hareket:** push / anchor.
  - **Grafik:** katalogdaki `kind` + `data` taslağı, ya da "YENİ BİLEŞEN".
  - **Ses**, **Süre**, **Geçiş**.
  - **Yedek:** hak alınamazsa `own`/`color` karşılığı.

### director-notes.md
Bölümler şu sırayla gelir:
1. Bölüm başlıkları (kart metinleri; cümle düzeninde).
2. Ton ve tempo.
3. Görsel dil.
4. **Grafik envanteri:** G1…Gn → katalog `kind`'ı; yeni bileşen varsa gerekçesiyle.
5. Açılış (ilk 10 sn).
6. Kapsama tablosu.
7. Riskler.
8. Açık sorular.

## Pilot dersleri (pilot G4 turları ve madde 7 kare sayfaları)
- Intro 6 sn tutulur: kanal adı, sonra video başlığı, ilk sahne görüntüsü üstünde.
- Her bölüm kartından önce 1.5 sn es verilir; kart es'in içinde açılır (`leadIn: "pause"`).
- Letterbox bandı yok; 16:9 tam kare.
- Kart metinleri cümle düzeninde, BÜYÜK HARF değil. Başlık girişleri yumuşak olur.
- Görüntüye gömülü altyazı yok. Kapanış cümlesi kartsa aynı aralık `hide_captions`'a girer.
- Kapanış metni logolu ya da yoğun bir görüntünün üstüne konmaz; pilotta GTA logosu üstündeki kapanış okunmuyordu. Düz ya da sakin bir kare seçilir.
- Kapanış teması kısık başlar ve EndCard'a doğru yükselir.
- Kare sayfasında (`cs qc` sheets) örtüşen iki saydam öğe aranır. Pilotta hücre #3'te bir örtüşme vardı. Aynı anda iki saydam kart aynı köşeye konmaz.
