---
name: creator-motion-system
description: Creator Studio Remotion kuralları — remotion/ proje düzeni, klasör sahipliği, kompozisyon sözleşmesi (format boyutu ve fps'i, süre saniyede, kare = toFrame(s, fps)), token kullanımı, words.json'a bağlı zamanlama, deterministik render kuralları, EP'nin kayıt ve render adımları. motion-graphics kullanır; EP teslimi buna göre kabul/ret eder.
---

# creator-motion-system

Sahibi: **motion-graphics**. EP teslimi bu listeye göre kabul ya da ret eder.

**Okuma haritası:** [Motion Playbook](../../../docs/motion-playbook.md) yalnız §1 (kendi kanalın), §5, §6, §7, §8, §10, §11, §12. Playbook bir çerçevedir; `[öneri-denenmemiş]` eşikler yapılandırılabilir (kod sabiti değil, token ya da `VISUAL_THRESHOLDS`).

## Proje
- `remotion/` kendi `package.json`'ı olan ayrı projedir. `remotion` ve tüm `@remotion/*` paketleri **aynı, tam sabitlenmiş** sürümdedir (şu an 4.0.547). Sürüm yükseltme EP işidir; 5.x'e geçmeden önce `LICENSE.md` yeniden okunur (plan §4).
- Lisans: Remotion Free License; kullanıcı bireydir (kullanıcı beyanı, 2026-11-25). Hukuki tavsiye değildir.
- `.env` yalnız `remotion/` kökünden okunur (`remotion/.env`, `remotion/.env.local`) ve ayrıca yalnız `REMOTION_` önekli ortam değişkenleri bundle'a girer [diskte, `@remotion/cli/dist/get-env.js`]. `remotion/` içinde `.env` dosyası olmaz; repo kökündeki `.env` bundle'a girmez [çalıştırıldı, 2026-11-25].

## Klasörler ve kim yazar
| Yol | Yazan |
|---|---|
| `remotion/src/productions/<id>/**` | motion-graphics (yalnız açık snapshot'taki prodüksiyon) |
| `remotion/src/shared/**`, `remotion/src/ai/**`, `remotion/src/cost-culture/**` | motion-graphics |
| `remotion/src/Root.tsx`, `remotion/src/index.ts`, `package.json`, `tsconfig.json`, `remotion.config.ts` | EP |
| `channels/<kanal>/brand-tokens.json` | EP, kullanıcı kararıyla |
| `remotion/out/` ve MEDIA_DIR `motion/` | EP'nin render'ı |

Hook bu sınırı uygular (`tools/src/stages.ts` → `AGENT_WRITES['motion-graphics']`); `cs audit` sonradan denetler.

## Kompozisyon sözleşmesi
- Boyut ve hız formattan gelir: uzun video `remotion/src/shared/video.ts` → `VIDEO` (1920×1080, 30 fps); dikey Short / C&C narrated-short 1080×1920 (`tools/src/formats.ts` `short-9x16`). Bileşen içinde boyut/fps `useVideoConfig()`'ten okunur; elle sayı yazılmaz.
- Prodüksiyon girişi: `remotion/src/productions/<id>/index.tsx` bir `Compositions` bileşeni export eder (bir ya da daha çok `<Composition>`). Kompozisyon kimlikleri `<id>`'nin kısa hâliyle başlar. `Root.tsx`'e kaydı EP ekler.
- Zaman kaynağı `words.json`'dır (`docs/edit-plan.md`). Sahne sınırı saniye olarak uydurulmaz; kelime indeksinden hesaplanır ve kareye `toFrame(s, fps)` ile çevrilir (`remotion/src/shared/timing.ts`; fps `useVideoConfig()`'ten, 30 elle yazılmaz). `words.json` içeriği `inputProps` ile verilir; dosya yolu koda gömülmez.
- Renk ve yazı tipleri kanal token dosyasından gelir (Cost & Culture: `remotion/src/cost-culture/tokens.ts`). Kanal görsel kuralları: `channels/<channel>/BRANDING.md`.
- Altyazı için `@remotion/captions` kullanılır; altyazı metni anlatımdan (words.json) gelir, yeniden yazılmaz.

## Cost & Culture kiti (C.3-5; ayrıntı `channels/cost-culture/SCENE_KIT.md`)
- **FPS'den bağımsız zaman (Playbook §11):** süre saniyede yazılır, kare `toFrame(s, fps)` ile; `useVideoConfig().fps` dışında fps varsayılmaz. Değişiklikten sonra EP framemd5 ile 10 kompozisyonu tabana karşı doğrular.
- **Metin sığdırma (§7):** tek satırlık başlık ve şerit `kit/fit.ts` `fitLine` ile ölçülür (`@remotion/layout-utils` 4.0.547, `measureText`). Sığmazsa rolün `type_min_px` tabanına kadar küçülür; tabanda da sığmazsa render **"içerik azalt"** hatası verir. Boy tabanın altına indirilmez, sessiz küçültme yoktur.
- **StackHeadline:** `DepthHeadline` `layout:'stack'` (≤3 kat, anlam sınırında böl, iniş sonrası sabit).
- **Kelime zamanlı vurgu (§9):** `SerifEmphasis` `leadAt`/`tailAt` words.json kelime indeksine bağlanır; `KineticCaption` focus words.json'dan. Onset hedefi ±1 kare (`cs qc visual` ölçer).
- **Kalıcı bindirme (§8):** SceneStack blokta `persist`; `DataCard`/`PriceTag` `hold` modu (sayaç yok, değer sabit). Çakışmayı kod önlemez; `cs qc visual` CRITICAL olarak yakalar → `region` ayrı planlanır.
- **Künye şeridi:** `SourceStamp` `variant:'strip'` (dikeyde önerilen; `label` minimumunda ~40 karakter sığar). Köşe varyantı (`bl`/`br`) dikey güvenli alanın dışına düşer → CRITICAL.
- **Değiştirilebilir görsel (Playbook R2.4; örnek `remotion/src/productions/cc-rolex-waitlist-001/v4/`):**
  - Her dış görsel prodüksiyonun `assets.json` dosyasında tanımlanır: `src`, `w`, `h`, `temp` ve kaynak-piksel anchor'ları (odak, öznenin merkezi/yarıçapı, açıklık poligonları, kırpım kutusu, söndürme bantları).
  - Dosya Composition `defaultProps` olarak import edilir; `--props` ile başka bir set verilebilir. Sahne kodu yalnız anchor okur, piksel konumu görsele gömülmez. Görsel değişince kamera, zaman ve tipografi aynı kalmalıdır.
  - Görsel yoksa (`src: null`) prosedürel bir yer tutucu çalışır ve kanıt gibi görünmez.
  - Medya repoya girmez: public dizini render sırasında MEDIA'dan kurulur (örnek `productions/.../v4/render.ps1`).
- **Fiziksel nesne salınımı:** asılı ya da düşen nesnede küçük sönümlü sarkaç ve iniş `spring` kullanılabilir (R10.1 istisnası). Metin, sayı ve kamera bezier ile hareket eder.
- **Probe sözleşmesi:** ölçülecek her metin öğesi `data-cc-tok` taşır ve blok `useLayoutProbe` kullanır; yoksa `cs qc visual` bloğu "ölçülemeyen" (CRITICAL) sayar.

## Deterministik render
- Animasyon yalnız `useCurrentFrame()` ve `interpolate`/`spring` ile kareye bağlanır. `Math.random()`, `Date.now()`, CSS animasyonu/geçişi kullanılmaz (kare kare render'da tutarsızdır). Rastgelelik gerekirse `remotion`'ın `random(seed)` fonksiyonu.
- Dış ağdan yazı tipi, görsel ya da veri çekilmez. Yazı tipleri yerelden `staticFile('fonts/…')` ile yüklenir (`remotion/public/fonts/`, gitignore'da; kurulum README'de).
- Dış klip (`clip`) Remotion'a girmez: montajı `cs render` (ffmpeg) yapar. Remotion yalnız `own` grafik, motion ve klip üstü saydam bindirme (ör. `FootageFrame`) üretir.
- Atıf, kanıt etiketi ve altyazı gibi metinler `inputProps` ile EP'den gelir (manifest, claim-ledger, words.json); kodda elle yazılmaz.

## Teslim (EP kabul listesi)
1. Yalnız izinli yollara yazıldı (`cs audit` temiz).
2. EP `npx tsc -p remotion/tsconfig.json` çalıştırır: hata yok.
3. EP kaydı `Root.tsx`'e ekler ve her kompozisyonu bir kez render eder: overlay `cs motion render <id>` (edit-plan `overlay.composition`), küçük resim `cs motion render <id> --thumbnails` (`thumbnail.json` `candidates[].composition`); diğerleri `remotion still`. Çıktı ve süre storyboard'la karşılaştırılır.
4. Kodda sabit renk/yazı tipi yok; zaman words.json'dan.
5. Belirli bir oyun/konsol arayüzünün kopyası yok.

Ajanın Bash aracı yoktur. Typecheck, render ve medya klasörüne kopyalama EP'nindir. Remotion çıktısını MEDIA_DIR `motion/` altına `cs motion render` alır (ayrıntı: [docs/edit-plan.md § Motion render](../../../docs/edit-plan.md)).
