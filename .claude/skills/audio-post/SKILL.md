---
name: audio-post
description: Creator Studio anlatım ses sonrası işleme — Audacity kayıt ayarları, cs audio-post zinciri (highpass, isteğe bağlı afftdn, iki geçişli loudnorm −14 LUFS / −1.5 dBTP, 48 kHz 24-bit), narration.json okuması ve ElevenLabs Voice Isolator'ın yalnız onaylı seçenek olması. video-editor ve EP kullanır.
---

# audio-post

Komutu EP çalıştırır: `npm run cs -- audio-post <id> [--denoise]` (aşama ≥17). Ayrıntılı sözleşme: `docs/edit-plan.md`.

## Kayıt (kullanıcı, Audacity)
48 kHz, mono, 24-bit WAV. Kayıtta efekt yok. Başta ~5 sn oda sesi. Dosya `MEDIA_DIR/productions/<channel>/<id>/audio/raw/` altına. Ayrıntı: `docs/setup-windows.md`.

## Zincir
1. `highpass=f=80` — uğultu/rüzgâr.
2. `--denoise` verilirse `afftdn=nf=-25` — yalnız sabit fon gürültüsü duyuluyorsa. Gereksiz denoise sesi metalikleştirir; önce onsuz dene.
3. `loudnorm` 1. geçiş: ölçüm. 2. geçiş: ölçülen değerlerle `linear=true`. Hedef I −14 LUFS, TP −1.5 dBTP, LRA 11.
4. Çıktı `audio/post/narration.wav`, 48 kHz, `pcm_s24le`.

## narration.json okuma
- `second_pass.normalization_type` `linear` olmalı. `dynamic` ise loudnorm hedefe doğrusal ulaşamadı (genelde LRA çok yüksek ya da tepe çok yakın); ses pompalayabilir → kullanıcıya bildir, kayıt seviyesini/tekrarını öner.
- Giriş ve çıkış süresi 0.05 sn'den fazla farklıysa komut zaten durur.
- Girdi sessizse (`-inf`) komut durur.

## ElevenLabs Voice Isolator
Yalnız ffmpeg zinciri yetmediğinde, **kullanıcının açık onayıyla**, ayrı bir adım olarak. Bu komut onu çağırmaz. Sentetik anlatım yalnız Cost & Culture'da, kullanıcının ElevenLabs ses klonuyla `cs voice generate` üzerinden üretilir (açık karar 29); bu komut ses üretmez, üretilen .wav'ı aynı zincirden geçirir.
