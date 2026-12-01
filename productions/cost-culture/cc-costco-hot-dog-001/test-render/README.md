# Anlatımsız test render'ı (üretim kapılarının dışında)

Kullanıcı kararı (2026-11-30): bu pilotta ses kaydı alınmadan, onaylı `script.v6.md` ile tahmini zamanlamalı bir test videosu üretildi. **Bu klasördeki hiçbir dosya üretim kapısı girdisi değildir.**

**Çıktı:** `D:\creator-studio\review\cost-culture\cc-costco-hot-dog-001-test\costco-hot-dog-TEST-anlatimsiz.mp4`
56,0 sn (54 sn gövde + 2 sn imza) · 1080×1920 · 30 fps · −14,0 LUFS · TP −1,8 dBTP · siyah ve sessiz aralık yok. sha256 ve ölçüm: `measurements.test.json`.

## Ne tahmini, ne doğrulanmadı
- `estimated-timeline.json` senaryo metninden hece ağırlığı ve noktalama esiyle üretildi. Whisper ya da kayıt kullanılmadı; `words.json` **yazılmadı**.
- Doğrulanmadı: transkripsiyon, kelime zamanlaması, anlatım miksajı, anlatım altında müzik düzeyi.
- G3 ve G4 verilmedi; `cs qc` çalışmadı. Prodüksiyon aşama 12'de (kayıt bekliyor).
- Normal hızda henüz izlenmedi; kontrol kare sayfaları ve ölçümlerle yapıldı.

## Yalnız bu pilota özel
- Anlatımsız videoda zamanlı altyazı. Kanalın anlatım ve altyazı kuralları değişmedi.
- Sabit etiket katmanı: `remotion/src/productions/cc-costco-hot-dog-001/CostcoPilot.tsx` (kompozisyon `CCCostcoPilotTest`).
- Kitte geriye uyumlu iki ek: `SourceStamp variant:'strip'` için `y` ve `plain`.

## Görsel ve ses (hepsi kendi üretimimiz, ücretsiz)
- `plates_blender.py` (4 sahne görseli; hot dog, bardak ve paralar temsilî 3D'dir, Costco fotoğrafı değildir) → `plates_grade.py` → `MEDIA_DIR/productions/cost-culture/<id>/test-render/plates/`.
- `make_sound.py`: sentez müzik + SFX (`sound-cues.json`).

## Yeniden üretme
`PROD_MEDIA` = `D:\creator-studio\productions\cost-culture\cc-costco-hot-dog-001`; `TMP` boş bir geçici klasör.

1. `blender --background --factory-startup --python plates_blender.py -- TMP/plates`
2. `uv run --no-project --with pillow python plates_grade.py TMP/plates PROD_MEDIA/test-render/plates`
3. `python -X utf8 make_timeline.py` → `python -X utf8 build_test_props.py TMP/props.json`
4. `uv run --no-project --with numpy --with scipy python make_sound.py estimated-timeline.json PROD_MEDIA/test-render/audio`
5. `TMP/public` = `remotion/public/fonts` + `test-render/plates`; `remotion/` içinde: `npx remotion render src/cost-culture/index.ts CCCostcoPilotTest TMP/silent.mp4 --props=TMP/props.json --public-dir=TMP/public --muted --codec=h264 --crf=16 --pixel-format=yuv420p`
6. `python -X utf8 mux_and_measure.py TMP/silent.mp4 PROD_MEDIA/test-render/audio/mix-raw.wav <çıktı.mp4> measurements.test.json`
7. İsteğe bağlı yerleşim ölçümü: `node visual_check.test.mjs TMP/props.json TMP/public TMP/probe.json visual-check.test.json`

## Yerleşim ölçümü (`visual-check.test.json`, ses düzeltmeleri görüntüyü değiştirmedi)
CRITICAL yok. HIGH: altyazı sayfalarının okuma süresi tabanın biraz altında (32 sayfa; tahmini tempo 143 kelime/dk) ve `motion-intents.json` ile 4 uyumsuzluk (2 zamanlama, 1 bölge, 1 tutma süresi; kelime 0 altyazısı 0. karede başlıyor, S06/S10 düzeni sadeleştirildi).

Storyboard'dan bilinçli sapmalar: S06'da ikinci künye yok · S09 satır sırası (harf çakışması) · S10'un ilk 2,5 sn'si ortada altyazı · etiket rakamı etikete sığan boyutta.

## Gerçek kayıt gelince
`cs transcribe` → `cs narration-diff` → G3. Kelime indeksleri değişeceği için sahne listesi, etiket anahtar kareleri, `motion-intents.json` ve ses ipuçları gerçek `words.json`'a göre yeniden bağlanır; bu test dosyaları `words.json` yerine kullanılmaz.
