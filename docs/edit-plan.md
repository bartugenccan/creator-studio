# Faz 4 sözleşmeleri: words.json, edit-plan.json, asset-manifest.csv, QC

Bu belge aşama 13–21 arasındaki dosya sözleşmelerini ve komut akışını tanımlar. Kod: `tools/src/editplan.ts`, `narration.ts`, `manifest.ts`, `audiopost.ts`, `render.ts`, `qc.ts`, `captions.ts`. Testler: `tools/test/phase4-unit.test.ts`, `phase4-media.test.ts` (ffmpeg ile gerçek dosya üretir ve ölçer).

**Sahiplik (EP modeli).** `cs` komutlarını yalnız EP (ana oturum) çalıştırır; alt ajanların Bash aracı yoktur ve hook `cs`'yi reddeder. Bu yüzden:
- `video-editor` ajanı yalnız `edit-plan.json` yazar.
- `quality-control` ajanı yalnız `qc-report.md` yazar.
- `transcript.md`, `narration-deviations.md`, `captions.srt`, `audio/post/*`, `render/*` ve `qc/measurements.json` yalnız EP'nin çalıştırdığı `cs` komutlarıyla üretilir (`AGENT_WRITES`, `tools/src/stages.ts`).

Plan §1 tablosunda video-editor'ün çıktısı "audio-post, önizleme/final render" olarak geçiyor. Bu bir sapmadır ve kullanıcıya raporlanır.

## Komut akışı

| Aşama | Komut (EP) | Girdi | Çıktı |
|---|---|---|---|
| 13 | `cs transcribe <id> [--file audio/raw/<dosya>] [--model small.en]` | `media:audio/raw/*.wav\|*.flac` | `words.json` |
| 13 | `cs narration-diff <id>` | G2'deki `script.vN.md` + `words.json` | `transcript.md`, `narration-deviations.md` |
| 13→ | `cs gate approve G3 <id>` (kullanıcı onayıyla) | yukarıdakiler + kayıt | G3 kaydı |
| 13+ | `cs captions <id>` | `words.json` | `captions.srt` |
| 14 | `cs asset add <id> --asset <asset_id> --from <mutlak yol> --method <yöntem> --evidence "<kanıt>"` | kullanıcının edindiği dosya + PENDING manifest satırı (user-provided / own-capture: satır gerekmez) | `media:assets/<asset_id>.<uzantı>`; satıra `file`, `sha256`, `acquisition_*` (aşağıya bakın) |
| 16 | video-editor ajanı | `words.json`, storyboard, shot-list, manifest | `edit-plan.json` |
| 16+ | `cs manifest validate <id>` | `edit-plan.json` + `asset-manifest.csv` | rapor (yazmaz) |
| 17 | `cs audio-post <id> [--denoise]` | `words.json`'daki ham kayıt | `media:audio/post/narration.wav` + `narration.json` |
| 18 | `cs render <id>` | `edit-plan.json`, geçerli manifest, `narration.wav` | `media:render/preview.mp4` + `preview.json` |
| 19 | `cs qc <id> [--no-sheets]` | `render/preview.mp4` | `media:qc/measurements.json` (CRITICAL ya da kare sayfası hatası varsa çıkış kodu 1); varsayılan: `media:qc/sheets/` (G4'e bağlı değil). Sonra `cs g4-ready <id>` (çıkış 0 → G4 paketi) |
| 19 | quality-control ajanı | ölçüm dosyası + önizleme | `qc-report.md` |
| 20→ | `cs gate approve G4 <id>` (kullanıcı onayıyla) | önizleme, ölçüm, rapor, manifest | G4 kaydı |
| 21 | `cs export-final <id>` | geçerli G4 | `media:render/final.mp4` (önizlemenin birebir kopyası) |
| 21 | `cs manifest attribution <id>` | geçerli manifest | açıklama için atıf bloğu (stdout) |

Medya yolları `MEDIA_DIR/productions/<channel>/<id>/` altındadır. Tablodaki `media:` öneki bu klasöre görelidir.

## words.json (`creator-studio/words@1`)

`cs transcribe` bu dosyayı üretir (aşağıda § Transkripsiyon). Başka bir araç kullanılırsa da şu biçime uymalıdır (`loadWords` denetler):

```json
{
  "schema": "creator-studio/words@1",
  "audio": "audio/raw/take1.wav",
  "audio_sha256": "<64 hex, audio dosyasının sha256'sı>",
  "model": "faster-whisper small.en (cpu int8)",
  "language": "en",
  "words": [ { "w": "This", "start": 0.50, "end": 0.80, "p": 0.98 } ]
}
```

- `audio` alanı `audio/raw/` altında olmalıdır. `audio_sha256` diskteki dosyayla eşleşmeli; eşleşmezse narration-diff, G3 ve audio-post durur.
- `words` boş olamaz. Her kelimede `end ≥ start` olmalı ve `start` değerleri artan sırada gelmelidir. `p` (olasılık) isteğe bağlıdır.
- Kelime metni noktalamayı içerebilir. Karşılaştırmada küçük harfe çevrilir, kıvrık tırnaklar düzeltilir ve yalnız `[a-z0-9']` tutulur. Yalnız noktalamadan oluşan "kelime" sayılmaz.

## Transkripsiyon

Kurulum [çalıştırıldı, 2026-11-25; kullanıcı onayı, açık karar 13]:
- `tools/transcribe/` bir uv projesidir: `pyproject.toml` + `uv.lock`, Python 3.12, `faster-whisper==1.2.1` (ctranslate2 4.9.1).
- Ortam `tools/transcribe/.venv` klasöründedir; gitignore'dadır ve snapshot'a girmez.
- Kurmak ya da yeniden kurmak için: `uv sync --frozen --project tools/transcribe`.
- Model ilk çalıştırmada Hugging Face önbelleğine iner: `Systran/faster-whisper-small.en`, diskte 464 MB [çalıştırıldı].

Nasıl çalışır:
1. `cs transcribe` (aşama 13) `audio/raw/` altındaki tek `.wav`/`.flac` dosyasını seçer. Birden çok dosya varsa `--file` gerekir.
2. Dosyanın sha256'sını alır ve `uv run --frozen` ile `transcribe.py`'yi çağırır.
3. Python yalnız okur ve stdout'a JSON basar. Ses sistem ffmpeg'iyle 16 kHz mono'ya çözülür, çünkü faster-whisper 1.2.1 PyAV 19 ile uyumsuz ve PyAV <15 bu makinede derlenmiyor. Ayarlar: CPU int8, `beam_size 5`, `word_timestamps`, VAD kapalı. VAD kapalı çünkü anlatımda duraklar kesilmemeli.
4. Node çıktıyı doğrular, `words.json`'ı yazar ve `loadWords` ile yeniden denetler. Boş ya da sırası bozuk çıktı dosya bırakmaz.
5. Kayıt çalışma sırasında değişirse komut durur.
- G3 verildikten sonra `cs transcribe` çalışmaz: G3, `words.json`'ın hash'ine bağlıdır.
- Varsayılan model `small.en` (16 GB RAM, CPU). Daha yüksek doğruluk için `--model medium.en` verilebilir. GTX 1080 Ti ile CUDA denenmedi; bu yol `transcribe.py --device cuda` ile açık ama [belirsiz].

Doğrulama [çalıştırıldı, 2026-11-25]:
- Windows SAPI sentetik sesiyle (yalnız test; anlatım değil) üretilen `This is a short test of the narration pipeline today.` kaydı → `cs transcribe` → `cs narration-diff`: 10 kelime, 0 sapma. Hem kütüphane (`tools/test/transcribe.test.ts`) hem gerçek CLI süreci (`tools/test/cli.test.ts`) bu yoldan geçti; ikisi de `CS_TEST_WHISPER_WAV` verilince çalışır, yoksa atlanır.
- `cs asset add` CLI üzerinden çalıştırıldı (`cli.test.ts`): aşama 14 altında çıkış 2, kanıtsız çağrı çıkış 2, başarılı çağrıda `sha256` bağlandı ve `rights_status` `PENDING RIGHTS REVIEW` kaldı.
- Gerçek insan sesiyle kelime zamanı doğruluğu **[belirsiz]**.

## Görüntü dosyası edinme (`cs asset add`)

YouTube'dan doğrudan indirme yoktur. YouTube Hizmet Şartları, YouTube'un açıkça izin verdiği yollar ya da hak sahibinin yazılı izni dışında indirmeyi yasaklar [resmi]. Bu, açık karar 14 ve 4'ün sonucudur. YouTube CC filtresi bir **keşif** yoludur; dosya şu yollardan biriyle edinilir (son üçü kullanıcının kendi edindiği dosyalardır: açık karar 19, 21, 18):

| `acquisition_method` | Ne |
|---|---|
| `publisher-press-kit` | yayıncının basın/medya kitinden |
| `uploader-original` | yükleyicinin kendisinin verdiği özgün dosya |
| `rights-holder-provided` | hak sahibinin yazılı izinle verdiği dosya |
| `stock-license-download` | lisanslı stok sitesinden indirilen dosya |
| `user-downloaded-youtube-cc` | yükleyicinin CC / "free to use" lisansı verdiği YouTube kaydı, **kullanıcının kendisi** indirdi (açık karar 19). Kanıtta video URL'si ve `lisans: …` zorunlu |
| `user-provided` | kullanıcının hazırlayıp verdiği dosya (açık karar 21) |
| `own-capture` | kullanıcının kendi oyun kaydı (açık karar 18; OBS ayarı `setup-windows.md` § OBS). Kanıtta `oyun: …` ve `kayıt: …` zorunlu; satırın `source_type`'ı `user_provided` olmalı |

**Kullanıcının verdiği dosya** (`--method user-provided` ya da `own-capture`; açık karar 18 ve 21): gameplay-researcher satır yazmaz. `cs asset add` satır yoksa açar (`source_type: user_provided`, `source_title` = `--title` ya da dosya adı). Dosyayı aşağıdaki denetimlerle kopyalar ve `user_provided` satırı `VERIFIED`, `verified_by: user`, `verified_at` ile yazar; boşsa `reviewer_note: açık karar 21` olur. Satır satır onay sorulmaz.

Akış (dış kaynak):
1. gameplay-researcher satırı `PENDING RIGHTS REVIEW` olarak yazar.
2. Kullanıcı dosyayı kendisi edinir.
3. EP `cs asset add` çalıştırır. Komut şunları yapar:
   - kaynak yolu denetler: mutlak olmalı; repo, vault, `assets/` ya da yasak medya yolu altında olamaz;
   - dosyayı `media:assets/<asset_id>.<uzantı>` yoluna kopyalar ve iki ucun sha256'sını karşılaştırır;
   - satırda yalnız `file`, `sha256`, `acquisition_method`, `acquisition_evidence` alanlarını doldurur.
4. Kullanıcı o satır için açık onay verir; EP `VERIFIED`'a geçirir (`verified_by`, `verified_at`). Hash onaydan **önce** bağlanmış olur.

Komut şu durumlarda reddeder: `REJECTED` ya da `VERIFIED` satır; hedefte farklı içerikli dosya; dış kaynak yönteminde satır ya da manifest yok. Dış kaynak yöntemlerinde `rights_status` alanına dokunmaz.

## narration-deviations.md

`cs narration-diff` iki metni token düzeyinde Levenshtein hizalamasıyla karşılaştırır: G2'de onaylı senaryonun konuşma metni ve kayıt. Konuşma metnini çıkarmak için frontmatter, yorumlar, `#` başlıkları, tablolar ve `[...]` yönergeleri atılır.

| Tür | Anlamı |
|---|---|
| `eksik` | senaryoda var, kayıtta yok |
| `fazla` | kayıtta var, senaryoda yok |
| `tekrar` | fazla kelime, hemen yanındaki kelime(ler)in aynısı |
| `değişik` | farklı kelime söylenmiş |

Dosyanın frontmatter'ı fark raporunu üç girdiye hash'le bağlar: senaryo (`script`, `script_sha256`), `words_sha256` ve kayıt (`recording`, `recording_sha256`). G3 bu değerleri yeniden hesaplar; herhangi biri değiştiyse kapı verilmez ve `narration-diff` yeniden çalıştırılmalıdır.

**G3 kaydı:** `words.json`, `transcript.md`, `narration-deviations.md`, `media:<kayıt>`.

## edit-plan.json (`creator-studio/edit-plan@1`)

Zamanlama yalnız kelime zaman damgalarından gelir. Sahne saniye vermez, kelime aralığı verir.

```json
{
  "schema": "creator-studio/edit-plan@1",
  "production": "<id>",
  "narration": "audio/post/narration.wav",
  "tail_seconds": 0.5,
  "scenes": [
    { "id": "s1", "words": [0, 2],  "visual": { "type": "color", "color": "#000000" } },
    { "id": "s2", "words": [3, 5],  "visual": { "type": "own", "file": "graphics/card.png" } },
    { "id": "s3", "words": [6, 9],  "visual": { "type": "clip", "asset_id": "clip1", "in": 1 } }
  ]
}
```

- Sahneler kelimeleri **sırayla, boşluksuz ve eksiksiz** kapsar: ilk sahne 0'dan başlar, son sahne son kelimede biter.
- Zaman çizelgesi:
  - Sahne başlangıcı = ilk kelimesinin `start` değeri (ilk sahne 0'dan başlar).
  - Sahne sonu = bir sonraki sahnenin başlangıcı.
  - Toplam süre = son kelimenin `end` değeri + `tail_seconds` (0–10, varsayılan 0.5).
  - Intro ve es varsa bu üç kural **video zamanında** (aşağıda) uygulanır.
- Kare bölme 30 fps'tir. Sınırlar `round(t·30)` ile kareye yuvarlanır, böylece toplamda kayma birikmez.
- Görsel türleri:
  - `color`: düz renk (`#RRGGBB`).
  - `own`: kendi ürettiğimiz dosya. Yalnız medya klasöründe `motion/` ya da `graphics/` altında olabilir; `assets/` altındaki dosya `own` olarak kullanılamaz. Göreli ve düz yol olmalı (`..`, mutlak yol, `\` yok). İsteğe bağlı `in` alır.
  - `clip`: dış görüntü. `asset_id` ve kaynak saniyesi `in` zorunludur.
  - **Listede olmayan her tür dış klip sayılır** (kapalı-güvenli) ve `asset_id` ister.
- Render, kaynak klipte `in + sahne süresi` kadar görüntü olduğunu ffprobe ile doğrular; yoksa durur.
- Durağan görsel (`.png/.jpg/.jpeg/.webp`) dış klip olarak kullanılabilir; manifest satırında kesit `0–0` olur ve `in` verilmez (görsel sahne boyunca döngülenir).

### Intro ve es (`intro_seconds`, `pauses`; 2026-11-26)

```json
"intro_seconds": 6,
"pauses": [{ "before_word": 77, "seconds": 1.5 }, { "before_word": 211, "seconds": 1.5 }]
```

- `intro_seconds` (0–30): anlatım bu kadar geç başlar; ilk sahne yine 0'dan açılır, intro onun görüntüsü üzerinde akar.
- `pauses`: `before_word` kelimesinden önce `seconds` (0–10, 0 hariç) sessizlik. `before_word` ≥ 1, kesin artan, son kelimeden küçük.
- Kesim noktası `cut = cut_at ?? words[before_word-1].end` (words.json zamanı). **`cut_at` (2026-11-26, G4 rev. 3):** whisper kelime bitişi gerçek konuşmadan 70–260 ms erken olabildiği için son hece es/başlıktan sonra duyuluyordu. `cs pauses snap <id>` anlatımda `silencedetect -45 dB, ≥0.12 sn` çalıştırır, `[önceki kelime başı, sonraki kelime sonu]` ile çakışan en uzun sessizliğin ortasını `cut_at` olarak yazar. `cut_at` önceki kelimenin başı ile sonraki kelimenin sonu arasında olmalıdır. Render koruması: her kesim ölçülen bir sessizliğin içinde, iki yanda ≥50 ms payla değilse `cs render` durur. Es öncesi kelimenin video bitişi `max(end, cut_at)`, es sonrası kelimenin başlangıcı `max(start, cut_at)` + es. Render anlatımı bu noktalarda böler, her parçanın sonuna sessizlik ekler (`atrim` + `apad` + `concat`), başa `adelay` koyar.
- Video zamanı: `t + intro + Σ seconds` (kesimden sonraki her es). Başlangıç anı kesime eşitse es'ten sonradır, bitiş anı eşitse öncedir.
- Es kelimesiyle başlayan sahne, önceki kelimenin (kaymış) `end`'inde açılır: sessizlik bu sahnenin (ör. bölüm kartı) üstüne düşer.
- Tek kaynak `tools/src/editplan.ts` → `timeline` / `timelineWords`. `sceneTimings`, `musicTimings`, `cs captions` ve `cs overlay-props` bunu kullanır; `words.json` değişmez (G3 hash'i).

### Çerçeveleme alanları (Faz 5, `clip` ve `own` görselleri)

| Alan | Değer | Etki |
|---|---|---|
| `zoom` | 1–3 | Sabit yakınlaştırma: tuvale sığdırıldıktan sonra `W/zoom × H/zoom` kırpılır, 1920×1080'e ölçeklenir. Kenardaki arayüzü (minimap, HUD) kadraj dışına itmek için. |
| `anchor` | `center` (varsayılan) · `left` · `right` · `top` · `bottom` · `top-left` · `top-right` · `bottom-left` · `bottom-right` | Kırpma/push'un hangi kenara yaslanacağı. |
| `push` | `[z0, z1]`, 1–3 | Sahne boyunca z0'dan z1'e doğrusal yakınlaştırma. 2026-11-26'dan beri `perspective` (cubic, `eval=frame`) 2× tuvalde (3840×2160) alt piksel bükme + `scale=1920:1080`; zoompan tam piksele yuvarladığı için titretiyordu. Durağan görsellerde tek kare + `tpad`. `zoom` ile birlikte kullanılamaz. Her sahne baştan başlar: aynı görüntüde ardışık sahneler değerleri zincirlemelidir (`[1,1.05]` → `[1.05,1.1]`). |
| `letterbox` | `true/false` | Üstte ve altta 138 px siyah çubuk (2.39:1). Yakınlaştırmadan **sonra** çizilir. **Gaming pilotunda kullanılmaz** (kullanıcı kararı 2026-11-26: bantlar görüntüyü kesiyordu; altyazı ve atıf görüntünün içinde). |
| `freeze` | `true/false` | `in` anındaki tek kare sahne boyunca dondurulur. `push` ile birlikte kare önce çoğaltılır, sonra push uygulanır (donmuş karede kamera hareketi). |
| `blur` | 1–40 | `gblur` sigma; arka plan (defocus) için. |
| `blur_in_ms`, `blur_out_ms` | >0, yalnız `blur` ile | Sahne başında netten bulanığa / sonunda bulanıktan nete yumuşak geçiş (`split → gblur → alpha fade → overlay`). Toplamı sahne süresini aşarsa render durur. |

### Overlay (`overlay`)

```json
"overlay": { "file": "motion/overlay/element-%05d.png", "composition": "GTA6Overlay" }
```

- Tüm video boyunca saydam katman (Remotion PNG dizisi, RGBA). Altyazı (CaptionTrack), kartlar, alt bantlar ve atıf satırları buradadır.
- Yol medya klasörüne göreli, `motion/` altında; PNG dizisi deseni `%0Nd.png` ya da `.mov/.webm` (alfa).
- PNG dizisinde Remotion tam opak kareleri rgb24, diğerlerini rgba yazar. `cs render` diziyi önce tek biçimli kayıpsız ara videoya (ffv1, bgra) çevirir; biçimi değişen giriş, son geçişte ffmpeg grafiğini yeniden kurdurup çok girişli ses karışımını kilitliyordu (2026-11-26).
- `composition` (isteğe bağlı): `cs motion render`'ın kullanacağı Remotion kompozisyon kimliği (`^[A-Za-z][A-Za-z0-9-]*$`). Yoksa komut `--composition` ister. `cs render` bu alanı okumaz.
- Overlay video toplam kare sayısından kısa ise render durur. Overlay'i yeniden render etmeden önce klasör boşaltılır (eski kareler kalmasın); `cs motion render` bunu geçici klasörde render edip yer değiştirerek yapar.
- Tam ekran kart, overlay'de opak çizilir; altındaki sahne yalnız zaman tutucudur (`color #0A0A0A`).

### Müzik (`music`)

```json
"music": [{ "id": "C29", "file": "audio/music/theme.wav", "at_word": 1560, "anchor": "end", "in": 170, "gain_db": -2, "fade_in_ms": 600, "fade_out_ms": 1500 }]
```

| Alan | Değer | Anlamı |
|---|---|---|
| `id` | benzersiz | Ses ipucu tablosundaki kimlik (ör. `C29`). |
| `file` | `audio/music/` ya da `audio/sfx/` altında, medya klasörüne göreli | Lisansı ses planında kayıtlı dosya. |
| `at_word` | kelime indeksi | Giriş anı: kelimenin video zamanındaki `start`'ı (`anchor: "start"`, varsayılan) ya da `end`'i (`"end"`). |
| `at_seconds` | sn, ≥0 | `at_word` yerine mutlak video zamanı (ör. intro müziği 0'da). İkisinden yalnız biri; `anchor` yalnız `at_word` ile. |
| `in` | sn, ≥0 | Dosyada başlangıç noktası. |
| `duration` | sn, >0 | Verilmezse video sonuna kadar; her durumda video sonunda kesilir. |
| `gain_db` | −40…6 | Kazanç. |
| `fade_in_ms`, `fade_out_ms` | ≥0 | Toplamı ipucu süresini aşamaz. |
| `gain_ramps` | `[{ at_word, anchor?, gain_db, ms }]` | İpucu içinde kazanç basamakları: `at_word` anında (`anchor` start/end) `ms` boyunca önceki düzeyden `gain_db`'ye doğrusal geçiş (`volume=…:eval=frame`). Adımlar örtüşemez, ipucu başından önce ya da sonundan sonra olamaz. Aynı dosyadan iki üst üste ipucu yerine bunu kullan (faz/comb riski). |
| `duck_db` | 6…40 | Otomatik ducking: anlatım konuşurken ipucu yaklaşık bu kadar dB kısılır, konuşma bitince ~0.5 sn'de geri açılır (`sidechaincompress`, yan zincir = anlatım). Verilmezse ducking yok. `gain_db`/`gain_ramps`'ten sonra uygulanır; ikisi birlikte kullanılabilir. Müzik yatağı için varsayılan öneri 18 (sound-design: anlatım altında −18 dB). SFX'te genelde verilmez. |

- Anlatım stereo'ya çevrilir ve ipuçlarıyla `amix normalize=0` ile toplanır; anlatımın seviyesi değişmez. Ducking ipucu başına `duck_db` ile açılır; kısma miktarı müziğin kendi seviyesinden bağımsızdır (anlatım audio-post'ta −14 LUFS'a sabitlendiği için eşik `duck_db`'den hesaplanır; ayar ve ölçüm `render.ts` `DUCK`). Ölçüm [çalıştırıldı, 2026-11-27]: `duck_db` 18 → sentetik konuşma fikstüründe 18.9 dB, pilot anlatımında 20.4 dB kısma (100 ms pencere medyanı). QC loudness kapısı (−14 LUFS, TP −1.0) değişmedi; ducking son karışımdan önce olduğu için ölçüm yine son dosyada yapılır.
- Dosya `in + süre`'den kısaysa render durur.
- Müzik ve SFX dosyaları manifeste girmez (görüntü manifestidir); lisans kaydı `sound-design-plan.md`'dedir.

### Altyazı (`cs captions <id> --script`)

`--script` ile metin onaylı senaryodan alınır (G2), zamanlama `words.json`'dan hizalanır; transkripsiyon yazım hataları altyazıya geçmez. Altyazı en az 0.8 sn kalır. `edit-plan.json` varsa zamanlar intro ve es ile video zamanına çevrilir; `captions.json` kullanılan `timeline`'ı kaydeder.

### Overlay props (`cs overlay-props <id> --out <dosya.json>`)

Remotion overlay'inin girdisi: video zamanındaki kelimeler, altyazılar (`overlay-plan.json` `hide_captions` aralıklarıyla örtüşenler düşer; `burn_captions: false` ise hiç altyazı geçmez — Gaming varsayılanı, 2026-11-26), sahne başına `start`/`end` saniyesi, `introSeconds`, `tailSeconds`, atıflar ve öğeler. `captions.json`'daki `timeline` edit-plan ile aynı değilse ya da `tail_seconds` iki planda farklıysa durur.

## asset-manifest.csv

Sütunlar `MANIFEST_FIELDS` (`tools/src/manifest.ts`) ile tanımlıdır. Alt ajanlar `rights_status` olarak yalnız `PENDING RIGHTS REVIEW` ya da `REJECTED` yazar. `VERIFIED`'a yalnız EP, kullanıcının o satır için açık onayıyla geçirir ve `verified_by`, `verified_at` alanlarını doldurur.

`cs manifest validate` (ve `manifest-valid` koşulu) edit-plan'da kullanılan **her dış klip** için şunları ister; biri bile tutmazsa geçmez:
- manifest'te satırı var, `rights_status = VERIFIED`, `verified_by` ve `verified_at` dolu;
- `source_type` şunlardan biri: `official_media` · `written_permission` · `licensed_stock` · `youtube_cc`;
- `file` bu prodüksiyonun `assets/` klasörü altında (`..` yok) ve diskte var;
- dosyanın sha256'sı manifest'teki `sha256` ile aynı;
- kullanılan kesit (`in` → `in + sahne süresi`) onaylı `segment_start`–`segment_end` aralığının içinde.

Kullanılmayan `PENDING RIGHTS REVIEW`/`REJECTED` satırlar (ör. reddedilen CC adayları) doğrulamayı engellemez ve atıfa girmez; ancak biçimi bozuk satır (eksik sütun, geçersiz durum) kullanılmasa da doğrulamayı durdurur.

**Atıf:** `cs manifest attribution` yalnız geçerli bir manifestten ve yalnız kullanılan VERIFIED satırlardan atıf bloğu üretir. `youtube_cc` kaynağında ya da lisansında "CC"/"Creative Commons" geçen satırda `attribution_text` boşsa durur.

## audio-post

`cs audio-post` iki geçişli işler. Önce `highpass=f=80` uygular (`--denoise` ile ayrıca `afftdn=nf=-25`). Ardından `loudnorm` ilk geçişte ölçer, ikinci geçişte ölçülen değerlerle `linear=true` uygular. Hedef: I −14 LUFS, TP −1.5 dBTP, LRA 11.

Çıktı 48 kHz, 24-bit PCM WAV'dır. Girdi sessizse (`-inf`) ya da süre 0.05 sn'den fazla değişirse komut durur. `narration.json` iki geçişin ölçümlerini ve `normalization_type` değerini kaydeder: `linear` değilse loudnorm dinamik moda düşmüş demektir.

Kayıtta efekt uygulanmaz; temizleme burada yapılır. ElevenLabs Voice Isolator yalnız kullanıcının açık onayıyla ve ayrı bir adımda kullanılabilir; bu komut onu çağırmaz.

## render

`cs render` her şeyden önce `validateManifest` çalıştırır ve geçmezse durur (kapalı-güvenli).

| | Değer |
|---|---|
| Video | 1920×1080, 30 fps, H.264 High, yuv420p, 8 Mb/sn (maxrate 12M), GOP 15, 2 B-kare |
| Ses | AAC-LC, 384 kb/sn, 48 kHz, stereo |
| Kapsayıcı | `+faststart` |

Render iki adımlıdır: (1) sahneler en çok 24'lük parçalar hâlinde `render/.chunks/` altına görsel kayıpsıza yakın (x264 crf 12) ara dosyalara yazılır — 150+ kaynağın aynı anda açılmasını ve Windows komut satırı sınırını önler; filtre grafiği dosyadan okunur (`-/filter_complex`); (2) parçalar birleştirilir, overlay bindirilir, anlatım eklenir. Ara dosyalar sonunda silinir.

Önce `render/.preview.partial.mp4` dosyasına yazılır, sonra yeniden adlandırılır. `preview.json` sahne başına kare sayısını ve sha256'yı kaydeder. x264 `ultrafast` ön ayarı izinli değildir: High profil üretemez ve QC'de CRITICAL olur.

Müzik/SFX ipuçları son birleştirme adımında anlatıma eklenir (`music`). Ducking ipucu başına `duck_db` ile. **Henüz yok:** geçişler (E4-a düz kesme). Remotion overlay'i EP `cs motion render <id>` ile üretir (aşağıda).

### Motion render (`cs motion render <id>`)

- Overlay: `cs overlay-props` girdisini `<hedef>.props.json`'a yazar, Remotion'u bir kez bundle eder, `render --sequence --image-format=png` ile kardeş geçici klasöre render eder, kare sayısını (props ile) ve 0..n-1 sürekliliğini denetler, dosyaları `overlay.file` desenine göre adlandırır ve hedefle yer değiştirir. Başarısız render eski diziye dokunmaz. Dolu hedef `--replace` olmadan durur. Kayıt: `<hedef>.render.json` (kompozisyon, kare, props sha256, dizi sha256 = sıralı `ad sha` satırlarının sha256'sı).
- `--thumbnails`: `thumbnail.json` adaylarından `composition`'ı olan, `file_sha256`'sı olmayan ve seçili olmayanları render eder. Arka plan karesi manifestte VERIFIED `background.asset_id` klibinden (`time_seconds`, `ffmpeg_filter`, `size`) alınır; VERIFIED değilse durur. Remotion `still` saydam PNG yazar, ffmpeg arka plana bindirip JPG yazar; adaya `png`, `png_sha256`, `png_bytes`, `file_sha256`, `file_bytes` yazılır. Diskte zaten olan dosyanın üzerine yazılmaz (yeni varyant adıyla render edilir); seçili aday G5 paketine bağlı olduğu için hiç render edilmez.
- Aşama 15 ve sonrası. Remotion CLI `remotion/node_modules/@remotion/cli/remotion-cli.js` (Windows'ta `npx.cmd` kabuksuz çalışmadığı için).

## QC ölçümleri (`qc/measurements.json`)

`cs qc` yalnız `render/` altındaki dosyaları ölçer: ffprobe, blackdetect (d≥0.1, pix_th 0.1), ebur128 (true peak), silencedetect (−50 dB, ≥1.0 sn) ve moov/mdat sırası. Sonuç dosyanın sha256'sına bağlanır.

`cs qc` ölçümden sonra (varsayılan; `--no-sheets` kapatır) önizlemenin kare sayfalarını üretir (`previewsheets.ts`): her sahnenin orta karesi (`floor(orta·30)`, sahne zamanları `sceneTimings`'ten) tek ffmpeg geçişinde seçilir, `#hücre zaman` etiketiyle 4×4 sayfalara dizilir → `qc/sheets/sheet-NN.jpg`, hücre → sahne tablosu `sheets.md`, kayıt `sheets.json` (önizleme sha256'sı ve sayfa sha'ları). Sayfalar G4 bağlarına girmez; kullanıcının ve quality-control ajanının bakış aracıdır.

| Şiddet | Koşul |
|---|---|
| CRITICAL | codec ≠ h264 · profil ≠ High · pix_fmt ≠ yuv420p · çözünürlük ≠ 1920×1080 · fps ≠ 30 · faststart yok · ses yok · ses codec/profil ≠ AAC-LC · örnekleme ≠ 48 kHz · kanal ≠ 2 · loudness ölçülemedi ya da −14'ten >2 LU uzak · true peak > −1.0 dBTP · koyu `color` sahnesi dışında siyah kare |
| HIGH | loudness 1–2 LU uzak · her ≥1 sn sessizlik · süre edit-plan'dan >0.1 sn farklı |
| MEDIUM | ses bit hızı < 320 kb/sn (AAC kodlayıcı basit içerikte hedefin altına inebilir; gerçek anlatımda yeniden bakılmalı) |
| INFO | `black-intended`: siyah kare, edit-plan'daki koyu (luma ≤ 0.1) `color` sahnesinin içinde |

Bu eşikler ilk öneridir ve kullanıcı onayı bekliyor.

**qc-report.md** (quality-control ajanı) frontmatter'ı:

```yaml
render_sha256: <render/preview.mp4 sha256>
measurements_sha256: <qc/measurements.json sha256>
open_critical: 0
```

**G4** şunları ister:
- aşama 20, geçerli G2 ve G3;
- ölçüm güncel önizlemeye ait ve `open_critical: 0`;
- `qc-report.md` frontmatter'ı ölçümle aynı;
- `validateManifest` geçiyor.

**G4 kaydı:** `media:render/preview.mp4`, `media:qc/measurements.json`, `qc-report.md`, `edit-plan.json`, varsa `asset-manifest.csv`. `export-final` önizlemeyi kopyalar ve hash G4'tekiyle aynı değilse dosyayı siler, durur.

## Bilinen açıklar ve çelişkiler

1. ~~Aşama 16 koşulu döngüsü~~ **Çözüldü (2026-11-25, kullanıcı kararı):** `manifest-valid` aşama 16'dan aşama 18 (PREVIEW) girişine taşındı. Aşama 16'ya G3 ile girilir; render (`cs render`) ve G4 (aşama 20 + `approveG4`) manifesti ayrıca, birbirinden bağımsız doğrular.
2. ~~Transkripsiyon aracı yok~~ **Çözüldü (2026-11-25):** `cs transcribe` (faster-whisper, yukarıda § Transkripsiyon). Gerçek insan sesiyle doğruluk [belirsiz].
3. Gerçek bir Audacity kaydıyla uçtan uca deneme yapılmadı. Testlerde test tonu ve Windows SAPI sentetik sesi kullanılıyor.
