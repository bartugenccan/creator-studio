# V3 2D editoryal açılış — ilk 18 sn karşılaştırma klibi (üretim kapılarının dışında)

V2'nin Blender Cycles kesiklerinin oyuncak görünümü ve tırtıklı kenarları üzerine, aynı `script.v6.md`, aynı tahmini zamanlama (`../estimated-timeline.json`), aynı iddia sınırları (C1 C2 C3) ve aynı marka ile yalnız ilk 540 kare saf vektörle yeniden kuruldu. Kullanıcı kararı (2026-12-01): fotoğraf yok, saf vektör. **Bu klasördeki hiçbir dosya üretim kapısı girdisi değildir.** V1/V2 dosyaları ve MP4'leri değişmedi (sha256 ölçüm dosyalarıyla aynı).

**Çıktı:** `D:\creator-studio\review\cost-culture\cc-costco-hot-dog-001-test\costco-hot-dog-TEST-V3-2D-acilis-18sn.mp4` (ölçüm: `measurements.v3.test.json`)

## Ne var
- Kompozisyon `CCCostcoOpenV3` (`remotion/src/productions/cc-costco-hot-dog-001/v3/`), sabit 540 kare, 1080×1920, 30 fps.
- `vectors.tsx`: HotDog, SodaCup, Sausage, Coin, Conveyor — düz baskı renkleri, tek kontur kalınlığı, SVG `<pattern>` halftone gölge. Markasız temsili çizim.
- Sahneler: A kapak (w0, kağıt: katmanlı parallax combo, `$1.50` maske açılışı + w9 lime bant, sabit **SINCE 1985** damgası) · B hat (w12, ink: 2 düzlem konveyör, maskeli serif başlık, hattın ucunda etiket) · C "Why?" (w21) · D birkaç sent (w22: maliyet çubuğu, w30 "cut" anında uç dilim kesilip sent olarak düşer; w41'de fiyat lime + alt çizgi) · E köprü (w43, fiyata kamera itişi, 540'ta kesim).
- Maliyet çubuğu rakamsız ve "Illustrative · not Costco cost data" şeridiyle; değişen yıl/sayaç yok.
- Ses: V2 miksinin ilk 18 sn'si, son 0,4 sn fade-out.

## Yeniden üretme
`TMP` boş geçici klasör.
1. `python -X utf8 build_v3_props.py TMP/props.json`
2. `TMP/public` = `remotion/public/fonts`; `remotion/` içinde: `npx remotion render src/cost-culture/index.ts CCCostcoOpenV3 TMP/silent.mp4 --props=TMP/props.json --public-dir=TMP/public --muted --codec=h264 --crf=16 --pixel-format=yuv420p`
3. `ffmpeg -i <PROD_MEDIA>/test-render/v2/audio/mix-raw.wav -t 18 -af afade=t=out:st=17.6:d=0.4 -c:a pcm_s24le TMP/mix-18.wav`
4. `python -X utf8 ../mux_and_measure.py TMP/silent.mp4 TMP/mix-18.wav <çıktı.mp4> measurements.v3.test.json`

## Ne tahmini, ne doğrulanmadı
- Kelime zamanlaması tahmini; `words.json` yok. G3/G4 yok, `cs qc` ve `visual_check` çalışmadı.
- Kontrol 14 kontrol karesiyle yapıldı; normal hızda izlenmedi.
