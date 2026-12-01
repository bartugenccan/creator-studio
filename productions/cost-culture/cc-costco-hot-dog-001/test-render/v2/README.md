# V2 yaratıcı revizyon — anlatımsız test render'ı (üretim kapılarının dışında)

V1 (4/10, "slayt gösterisi") geri bildirimi üzerine aynı `script.v6.md`, aynı tahmini zamanlama (`../estimated-timeline.json`), aynı iddia sınırları ve aynı marka ile sahne sahne yeniden kurgulandı. **Bu klasördeki hiçbir dosya üretim kapısı girdisi değildir.** V1 dosyaları ve V1 MP4 değişmedi.

**Çıktı:** `D:\creator-studio\review\cost-culture\cc-costco-hot-dog-001-test\costco-hot-dog-TEST-V2-anlatimsiz.mp4` (ölçüm: `measurements.v2.test.json`)

## Ne değişti
- Kompozisyon `CCCostcoPilotV2` (`remotion/src/productions/cc-costco-hot-dog-001/v2/`): SceneStack yerine elle koreografilenmiş 11 sahne; katmanlı şeffaf 3D kesikler + prosedürel SVG (konveyör, maliyet çubuğu, iş ızgarası, ses dalgası, üyelik kartı, brif sayfası) + kit parçaları (DocumentHighlight, SourceStamp şeridi, LimeFocus, CCShortClose).
- $1.50 etiketi gelişen çapa: tezgâhta donmuş fiyat (yıl 1985→2025 döner) → hattın ucu → maliyet çubuğu küçülür, sentler düşer → ızgara karosu → rafta combo → üyelik kartındaki yuvaya oturur → haneler döner, "?" → geri kilitlenir → brifin başlığı.
- Altyazı: `KineticCaption`'a geriye uyumlu `groups` (anlamsal sayfalar).
- Her illüstrasyon şeritle etiketli ("3D illustration · not a Costco photo", "Illustrative · not Costco cost data" …). Dönen hanelerde okunabilir fiyat yok (C10: yüksek fiyat adı verilmez).

## Yeniden üretme
`PROD_MEDIA` = `D:\creator-studio\productions\cost-culture\cc-costco-hot-dog-001`; `TMP` boş geçici klasör.
1. `blender --background --factory-startup --python plates_blender_v2.py -- TMP/cutouts` (kesikler + `bg_counter`; V1 `plates_blender.py` yardımcılarını kullanır)
2. `python -X utf8 build_v2_props.py TMP/props.json`
3. `uv run --no-project --with numpy --with scipy python make_sound_v2.py ../estimated-timeline.json PROD_MEDIA/test-render/v2/audio`
4. `TMP/public` = `remotion/public/fonts` + `cutouts/`; `remotion/` içinde: `npx remotion render src/cost-culture/index.ts CCCostcoPilotV2 TMP/silent.mp4 --props=TMP/props.json --public-dir=TMP/public --muted --codec=h264 --crf=16 --pixel-format=yuv420p`
5. `python -X utf8 ../mux_and_measure.py TMP/silent.mp4 PROD_MEDIA/test-render/v2/audio/mix-raw.wav <çıktı.mp4> measurements.v2.test.json`
6. Yerleşim ölçümü: `node visual_check.v2.test.mjs TMP/props.json TMP/public TMP/probe.json visual-check.v2.test.json`

## Yerleşim ölçümü (`visual-check.v2.test.json`)
CRITICAL yok (V1: 0). Okuma tabanı HIGH 7 (V1: ~30): 5 hızlı altyazı grubu (0,1–0,5 sn kısa), açılış künyesi şeridi, 10-K sayfası (35 kelimelik belge 5,3 sn; vurgulu satır okunur). Intent: 6'dan 4 doğrulandı; 2 HIGH, w0 tahmini başlangıcı (5. kare) ile 0. kare farkı (V1'deki aynı bulgu).

## Ne tahmini, ne doğrulanmadı
- Kelime zamanlaması tahmini; `words.json` yok. G3/G4 verilmedi, `cs qc` çalışmadı.
- Normal hızda izlenmedi; kontrol 28 karelik kontakt sayfası + doğrulama kareleriyle yapıldı.

## Gerçek kayıt gelince
Sahne sınırları (`SCENES`), altyazı grupları, ses ipuçları ve intent'ler kelime indeksine bağlı; gerçek `words.json` ile yeniden bağlanır.
