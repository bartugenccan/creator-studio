---
name: sound-design
description: Creator Studio ses tasarımı standardı — müzik, SFX ve sessizlik kararları, lisans kontrolü, ducking, kelime indeksine bağlı audio-cue-sheet.csv biçimi ve ücretli ElevenLabs önerilerinin nasıl işaretleneceği. sound-designer kullanır; EP teslimi buna göre kabul/ret eder.
---

# sound-design

Sahibi: **sound-designer**. Anlatım öndedir; ses tasarımı onu taşır, onunla yarışmaz.

**Okuma haritası:** [Motion Playbook](../../../docs/motion-playbook.md) yalnız §9. Storyboard'daki `beat_id` ses ipucunda aynen kullanılır: ses ve görüntü aynı vuruşa bağlanır (R9.4).

## Müdahale düzeyi
Varsayılan **az**: müzik yalnız bölüm geçişlerinde ve vurgu anlarında. Sessizlik bir araçtır; kritik iddiadan önce 0.5–1 sn boşluk müzikten etkilidir. Her ipucunun bir gerekçesi olur ("çünkü...").

## sound-design-plan.md
Bölümler: **Yaklaşım** (2–3 cümle) · **Müzik** (parça, lisans, kaynak sayfası, ticari kullanım, atıf) · **SFX** (aynı alanlar) · **Ducking** (müzik anlatım altında kaç dB; varsayılan −18 dB altı. Render'da `edit-plan.json` ipucunun `duck_db` alanıyla uygulanır: anlatım konuşurken ipucu o kadar dB kısılır, konuşma bitince geri açılır. Planda her müzik ipucu için `duck_db` önerisini yaz; elle seviye için `gain_db`/`gain_ramps` hâlâ geçerli) · **Ücretli öneriler** · **Kullanıcıya sorular**.

## audio-cue-sheet.csv
Sütunlar: `cue_id,type,word_start,word_end,asset,license,source_url,commercial_use,attribution_text,gain_db,fade_in_ms,fade_out_ms,paid,notes`
- `type`: `music` | `sfx` | `silence`
- `word_start`/`word_end`: `words.json` kelime indeksi (saniye değil).
- `paid`: boş ya da `elevenlabs`. Ücretli satırda `notes` alanı ücretsiz alternatifi içerir.

## Lisans
Ticari/monetize kullanım açıkça izinli değilse kullanılamaz. Oyun müziği ve oyun sesleri, yayıncıdan yazılı izin yoksa kullanılmaz. Atıf gerektiren lisansta `attribution_text` doldurulur.

## Sınırlar
- Sentetik anlatım yoktur. ElevenLabs yalnız SFX ve Voice Isolator içindir ve her çağrı kullanıcının açık onayını ister. Bu skill çağrı yapmaz, yalnız öneri yazar.
- `cs render` müzik/SFX katmanını `edit-plan.json` `music[]` ipuçlarından uygular (`gain_db`, `gain_ramps`, fade, `duck_db`); bkz. `docs/edit-plan.md`. Cue sheet bu ipuçlarının kaynağıdır.
