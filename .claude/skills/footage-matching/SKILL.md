---
name: footage-matching
description: Creator Studio uzun oyun kaydından klip çıkarma standardı — cs footage index/match/sheets/cut akışı, kare kimliği kuralı (model saniye yazmaz), footage-scout etiket şeması, iki aşamalı eşleştirme (kaba aday → ±6 sn ince ayar), HUD önceliği, kesim ayarları (H.264 CFR 30, ağır çekimde 60) ve türetilmiş asset-manifest satırı. footage-scout ve EP kullanır.
---

# Footage matching

Uzun bir oyun kaydından (ör. 1 saatlik `S40.mp4`) çekim listesine uygun klipleri çıkarmanın standardı. Amaç hız: EP kaydı elle izlemez; kod örnekler ve ölçer, ajan bakar, kod keser. Ölçümler ve seçimin gerekçesi: [docs/footage-bakeoff.md](../../../docs/footage-bakeoff.md).

## İlke
- **Kod ölçer ve keser, model yalnız bakar.** Model kare kimliği (`fNNNNN`) yazar; saniye `cs footage` tarafından `t = start + n × step` ile hesaplanır. Modelin yazdığı saniye kabul edilmez.
- Dizin kaynağın sha256'sına bağlıdır: `MEDIA_DIR/library/<channel>/footage/<anahtar>/`. Anahtar tam kaynakta `sha12`, kısmi aralıkta `sha12_<başlangıç>-<bitiş>` (ör. `fb95cdb678fc_1470-1950`). Kaynak değişirse dizin geçersizdir.
- Tamamen yereldir: ffmpeg; bulut ve model indirme yok.

## Akış
1. **`cs footage index <id> <asset_id> [--start --end] [--step 2]`** — tek ffmpeg geçişi:
   - her `step` saniyede bir kare, 640 px, üst-solda `fNNNNN HH:MM:SS.mmm` basılı, **3×3** kontakt sayfası (`sheets/sheet-NNNN.jpg`);
   - sahne kesmeleri (`scdet`, eşik 8);
   - mini harita skoru (160×90 gri karede sol alt kutunun parlaklık farkı; profil `gta6-minimap-bl`, eşik 60). Menü ve görev metni bu skorla ölçülmez; onları scout işaretler.
   - Çıktı `index.json` (`footage-index/1`). Ölçü: 8 dk kaynak ≈ 40–47 sn → 1 saat ≈ 5–6 dk.
2. **Scout** — EP `cs snapshot --agent footage-scout --production <id>` alır, **footage-scout**'u (sonnet) çağırır, sonra `cs audit`.
   - İsteme: dizin anahtarı, okunacak sayfa listesi, çekim satırları (`row` + açıklama), çıktı yolu `productions/<channel>/<id>/footage/scout/<anahtar>.json`.
   - Bir ajan ~27 sayfayı ~3.5 dk'da okur. 1 saatlik kayıt (~200 sayfa) için kaynağı `--start/--end` ile 8–10 dk'lık aralıklara bölüp her aralığa ayrı scout çalıştırın (paralel). Her aralığın kendi anahtarı ve kendi scout dosyası olur.
3. **`cs footage match <id> <asset_id> [--key <anahtar>]`** — scout çıktısını kapalı-güvenli doğrular (şema, anahtar, kare kimlikleri dizinde, parçalar boşluksuz ve tüm kareleri kapsıyor, puan 1–10); geçersizse teslim reddedilir. Adayları saniyeye çevirir:
   - giriş = `t(first_frame)`, çıkış = `t(last_frame + 1)`; her sınır ±`step` içindeki en yakın kesmeye oturtulur;
   - puan = scout puanı − 2 × (mini haritalı kare oranı) − 1 (yalnız scout'un gördüğü, kodun ölçmediği bindirme varsa);
   - satırların ilk adayları birbiriyle örtüşüyorsa işaretlenir.
   - Çıktı `footage/candidates.md` + `candidates.json` (repo). Öneridir.
4. **İnce ayar (isteğe bağlı):** `cs footage sheets <id> <asset_id> --at <sn> --span 6 --fps 4` — adayın ±6 sn'sini 4 fps ile kaynak saniyesi basılı tek sayfada verir; EP giriş/çıkışı oradan seçer.
5. **`cs footage cut <id> <asset_id> --in <sn> --out <sn> --as <YENİ_ID> [--fps 30|60]`** — yeniden kodlar: H.264 High, yuv420p, CFR 30 (ağır çekim satırında 60), en çok 1080p, `+faststart`, **ses yok** (render klip sesini kullanmaz). Stream copy yok: kaynağın anahtar kare aralığı ~4.4 sn.
   - Kesim, kaynak satırın onaylı `segment_start–segment_end` aralığında olmalı; en çok 120 sn; `YENİ_ID` manifestte ve diskte olmamalı.
   - Klip `assets/<YENİ_ID>.mp4`; manifestte yeni satır: tanım ve hak alanları kaynaktan kopyalanır, `acquisition_method: derived-clip`, `acquisition_evidence: parent=<kaynak> parent_sha256=… in=… out=… fps=…`, `segment_start=0`, `segment_end=<klip süresi>` (klibin kendi saniyesi; kaynak saniyesi kanıttadır).
   - Hak durumu kaynağınınkini aşamaz: VERIFIED `user_provided` kaynaktan kesilen klip VERIFIED olur (`verified_by: user`, `verified_at` kaynağınki; açık karar 21). Diğer her durumda `PENDING RIGHTS REVIEW`.
   - Aynı kaynaktan önceki kesimle örtüşme uyarı olarak yazılır. `state.json`'a `footage-cut` olayı düşer.
6. `edit-plan.json` sahnesi yeni klibi `asset_id` ile kullanır; `in` klibin kendi saniyesidir (0'dan başlar).

`cs manifest validate` türetilmiş satırı denetler: kanıtta `parent=` var, kaynak satır manifestte ve türetilmiş değil, `source_type` aynı, kaynak VERIFIED değilken klip VERIFIED değil. `cs asset add` türetilmiş satırın dosyasını değiştirmez.

## Etiket şeması
`.claude/agents/footage-scout.md` içindeki JSON (`footage-scout/1`). Zorunlu: kare aralığı, `hud_visible`, `minimap_visible`, `shot_quality`. Diğerleri bilinmiyorsa `null`.

## Eşleştirme
- Kaba: satır başına ≤5 aday, 1–10 puan. Öncelik: anlam uyumu > temiz kare (HUD yok) > kalite > hareket uyumu.
- Aynı kaynak aralığı iki sahnede kullanılmaz (`cs footage match` ve `cut` örtüşmeyi işaretler; seçimi EP yapar).
- Sonuç bir öneridir; kesimi EP seçer. Montajda yalnız `VERIFIED` klip kullanılır.
