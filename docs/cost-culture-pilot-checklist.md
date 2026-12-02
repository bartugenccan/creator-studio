# Cost & Culture pilotu — Costco hot dog (hazırlık listesi)

**Durum (2026-11-30):** tesisat hazır (motion uygulama planı C.1–C.3, [§ Uygulama durumu](motion-implementation-plan.md#uygulama-durumu-2026-11-30)). Prodüksiyon **başlamadı**: vault'ta fikir notu yok, G1 ve `cs start` kullanıcıda. Tam render, anlatım kaydı ve yaratıcı girdiler gelmeden yapılmaz. Sentetik anlatım yok.

> **2026-12-01 güncellemesi ([açık karar 29](architecture.md#açık-kararlar)):** Cost & Culture anlatımı artık kullanıcının ElevenLabs ses klonuyla `cs voice generate` üzerinden üretilir; aşağıdaki Audacity kaydı (§3) ve "sentetik anlatım üretmez" (§6) maddeleri bu kanal için geçersizdir. Ücretli üretim yine kullanıcının açık onayını ister.

**Format:** `cost-culture` · `narrated-short` · 1080×1920 · 30 fps · 30–60 sn (kapanış imzası +2 sn dahil ≤60) · anlatım kullanıcının kendi sesi (açık karar 26) · yükleme her zaman `private`.

## 1. Giriş noktası (kullanıcı başlatır)
1. Fikir notu: `npm run cs -- idea new --channel cost-culture --format narrated-short --id cc-costco-hot-dog-001 --title "<başlık>"` (id `cc-…-NNN` biçiminde; Claude ancak sen isteyince çalıştırır).
2. **Değerlendirme (zorunlu):** G1 yalnız `evaluated` durumundan geçer ([idea-schema](idea-schema.md)). Sen istersin → idea-evaluator raporu (`evaluations/cost-culture/<id>.md`) → not `evaluated`.
3. **G1:** `npm run cs -- gate approve G1 cc-costco-hot-dog-001` (fikir `selected`).
4. **Başlatma:** `npm run cs -- start cc-costco-hot-dog-001` → `productions/cost-culture/cc-costco-hot-dog-001/state.json`. Sonra `/produce` ile EP sürer.

## 2. Senaryodan önce kapanması gerekenler
- **C-001** başlangıç yılı: 1985 mi 1984 mü? Birincil kaynak (Costco) yoksa metin "since the mid-1980s" der ([yaratıcı denetim](cost-culture-creative-audit.md)).
- **C-002** fiyatın bugün hâlâ $1.50 olduğu: 2026 durumu doğrulanmalı.
- Sinegal alıntısı: birincil ya da güvenilir ikincil kaynak; küfür sansürü kararı (senaryoda "effing").

## 3. Anlatım gereksinimleri (sen kaydedersin)
- G2 onaylı `script.vN.md` metnini **Audacity'de kendi sesinle** oku. 48 kHz, mono, 24-bit WAV, efekt yok.
- **İlk kelime ≤0,5 sn'de başlasın.** Genel kuraldaki ~5 sn oda sesi bu Short'ta baştan kesilir (ya da ayrı dosyaya kaydedilir): videonun 0. saniyesi kaydın 0. saniyesidir, aksi hâlde Short sessiz açılır.
- Dosya: `D:\creator-studio\productions\cost-culture\cc-costco-hot-dog-001\audio\raw\<ad>.wav`.
- Süre hedefi: anlatım (son kelime + 0,6 sn kuyruk) 28–57 sn (kapanış +2 sn ile ≤60). ~150 kelime/dk → yaklaşık 70–140 kelime.
- Sonra EP: `cs transcribe` → `cs narration-diff` → **G3** (kayıt + transkript farkı + `narration-deviations.md`) → `cs audio-post`.

## 4. Yaratıcı girdiler (G2 sonrası, render öncesi)
- **Görsel dünya:** önemli pilot olduğu için creative-director 2–3 LOOK seçeneği sunar (Playbook R2.1); sen seçersin.
- **Görsel varlıklar:** hot dog/combo görseli, menü panosu ya da fiyat görseli (A1/A2, yaratıcı denetim §varlık listesi). Sen hazırlarsın (karar 21; `cs asset add --method user-provided`). Dosyalar `MEDIA_DIR/productions/cost-culture/<id>/` altına; scene-list `src` yolları buraya görelidir.
- creative-director teslimi: `director-notes.md` (SPEC: LOOK, sıfat→sayı, SHOTS, BANNED) · `storyboard.md` (sahne başına koreografi tablosu) · `shot-list.csv` · **`motion-intents.json` en az 5 ölçülebilir satır**.

## 5. Hat (EP, kayıttan sonra)
1. video-editor → `scene-list.json` (SCENE_KIT şeması; her ekran rakamı `claimId`; dikeyde `SourceStamp variant:'strip'`).
2. `cs scene-props <id> --out <props.json>` (süre words.json'dan; ≤60 sn denetimi).
3. Sessiz render + ffmpeg anlatım bindirme ([FORMAT_KIT](../channels/cost-culture/FORMAT_KIT.md) adım 6; stereo, 384k) → `render/preview.mp4`. **Bu zincir gerçek kayıtla henüz uçtan uca çalışmadı**; ilk pilot render'ında doğrulanır.
4. `cs qc <id>` + `cs qc visual <id>` → quality-control → taze göz (R15.1) → `cs g4-ready <id>` çıkış 0.
5. Sen normal hızda izlersin → **G4** → `cs publish --preview` → **G5'i sen çalıştırırsın** → private yükleme.

## 6. Claude'un yapmayacakları
Sentetik anlatım üretmez, kaydının yerine bir şey koymaz · ücretli API çağırmaz · G1/`cs start`/kapıları kendiliğinden çalıştırmaz · `cs gate approve G5` çalıştırmaz · YouTube'dan indirmez · girdiler gelmeden tam render almaz.
