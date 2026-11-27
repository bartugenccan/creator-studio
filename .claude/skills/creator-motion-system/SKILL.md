---
name: creator-motion-system
description: Creator Studio Remotion kuralları — remotion/ proje düzeni, klasör sahipliği, kompozisyon sözleşmesi (1920×1080, 30 fps, kare = round(t·30)), token kullanımı, words.json'a bağlı zamanlama, deterministik render kuralları, EP'nin kayıt ve render adımları. motion-graphics kullanır; EP teslimi buna göre kabul/ret eder.
---

# creator-motion-system

Sahibi: **motion-graphics**. EP teslimi bu listeye göre kabul ya da ret eder.

## Proje
- `remotion/` kendi `package.json`'ı olan ayrı projedir. `remotion` ve tüm `@remotion/*` paketleri **aynı, tam sabitlenmiş** sürümdedir (şu an 4.0.547). Sürüm yükseltme EP işidir; 5.x'e geçmeden önce `LICENSE.md` yeniden okunur (plan §4).
- Lisans: Remotion Free License; kullanıcı bireydir (kullanıcı beyanı, 2026-11-25). Hukuki tavsiye değildir.
- `.env` yalnız `remotion/` kökünden okunur (`remotion/.env`, `remotion/.env.local`) ve ayrıca yalnız `REMOTION_` önekli ortam değişkenleri bundle'a girer [diskte, `@remotion/cli/dist/get-env.js`]. `remotion/` içinde `.env` dosyası olmaz; repo kökündeki `.env` bundle'a girmez [çalıştırıldı, 2026-11-25].

## Klasörler ve kim yazar
| Yol | Yazan |
|---|---|
| `remotion/src/productions/<id>/**` | motion-graphics (yalnız açık snapshot'taki prodüksiyon) |
| `remotion/src/shared/**`, `remotion/src/gaming/**`, `remotion/src/ai/**` | motion-graphics |
| `remotion/src/Root.tsx`, `remotion/src/index.ts`, `package.json`, `tsconfig.json`, `remotion.config.ts` | EP |
| `channels/<kanal>/brand-tokens.json` | EP, kullanıcı kararıyla |
| `remotion/out/` ve MEDIA_DIR `motion/` | EP'nin render'ı |

Hook bu sınırı uygular (`tools/src/stages.ts` → `AGENT_WRITES['motion-graphics']`); `cs audit` sonradan denetler.

## Kompozisyon sözleşmesi
- Boyut ve hız `remotion/src/shared/video.ts` → `VIDEO` (1920×1080, 30 fps). Elle sayı yazılmaz.
- Prodüksiyon girişi: `remotion/src/productions/<id>/index.tsx` bir `Compositions` bileşeni export eder (bir ya da daha çok `<Composition>`). Kompozisyon kimlikleri `<id>`'nin kısa hâliyle başlar. `Root.tsx`'e kaydı EP ekler.
- Zaman kaynağı `words.json`'dır (`docs/edit-plan.md`). Sahne sınırı saniye olarak uydurulmaz; kelime indeksinden hesaplanır ve kareye `Math.round(t * 30)` ile yuvarlanır. `words.json` içeriği `inputProps` ile verilir; dosya yolu koda gömülmez.
- Renk ve yazı tipleri kanal token dosyasından gelir (Gaming: `remotion/src/gaming/tokens.ts`). Kanal görsel kuralları: `gaming-retro-cinematic`.
- Altyazı için `@remotion/captions` kullanılır; altyazı metni anlatımdan (words.json) gelir, yeniden yazılmaz.

## Deterministik render
- Animasyon yalnız `useCurrentFrame()` ve `interpolate`/`spring` ile kareye bağlanır. `Math.random()`, `Date.now()`, CSS animasyonu/geçişi kullanılmaz (kare kare render'da tutarsızdır). Rastgelelik gerekirse `remotion`'ın `random(seed)` fonksiyonu.
- Dış ağdan yazı tipi, görsel ya da veri çekilmez. Yazı tipleri ve `OFL.txt` repoya eklendikten sonra yerelden yüklenir (henüz eklenmedi).
- Dış klip (`clip`) Remotion'a girmez: montajı `cs render` (ffmpeg) yapar. Remotion yalnız `own` grafik, motion ve klip üstü saydam bindirme (ör. `FootageFrame`) üretir.
- Atıf, kanıt etiketi ve altyazı gibi metinler `inputProps` ile EP'den gelir (manifest, claim-ledger, words.json); kodda elle yazılmaz.

## Teslim (EP kabul listesi)
1. Yalnız izinli yollara yazıldı (`cs audit` temiz).
2. EP `npx tsc -p remotion/tsconfig.json` çalıştırır: hata yok.
3. EP kaydı `Root.tsx`'e ekler ve her kompozisyonu bir kez render eder: overlay `cs motion render <id>` (edit-plan `overlay.composition`), küçük resim `cs motion render <id> --thumbnails` (`thumbnail.json` `candidates[].composition`); diğerleri `remotion still`. Çıktı ve süre storyboard'la karşılaştırılır.
4. Kodda sabit renk/yazı tipi yok; zaman words.json'dan.
5. Belirli bir oyun/konsol arayüzünün kopyası yok.

Ajanın Bash aracı yoktur. Typecheck, render ve medya klasörüne kopyalama EP'nindir. Remotion çıktısını MEDIA_DIR `motion/` altına `cs motion render` alır (ayrıntı: [docs/edit-plan.md § Motion render](../../../docs/edit-plan.md)).
