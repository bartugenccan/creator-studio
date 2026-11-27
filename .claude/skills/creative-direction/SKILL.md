---
name: creative-direction
description: Creator Studio yönetmenlik standardı — director-notes.md, storyboard.md ve shot-list.csv biçimi; sahne başına görüntü/anlatım/kamera/grafik/ses/süre/geçiş alanları; own/color/clip görsel türleri ve hak alınamazsa yedek kuralı. creative-director kullanır; EP teslimi buna göre kabul/ret eder.
---

# creative-direction

Sahibi: **creative-director**. Onaylı (G2) senaryo metni değişmez; bu standart onu görsele çevirir.

## director-notes.md
```yaml
---
script: script.v3.md
script_sha256: <G2'deki hash>
---
```
Bölümler: **Bölüm başlıkları** (aşağıda) · **Ton ve tempo** (2–4 cümle) · **Görsel dil** (kanal `EDIT_STYLE.md`'ye göre; Gaming'de geçici seçim ve `gaming-retro-cinematic` skill'i; seçilmemiş karar varsa "karar bekliyor: <kod>") · **Açılış** (ilk 10 sn'de ne görünüyor) · **Riskler** (dış görüntüye bağımlı sahneler, yedekleri).

### Bölüm başlıkları
- Senaryonun her ana bölümü (cold open dahil) için bir başlık + bir alternatif. Başlıklar **tamamen konuya dönüktür** (kullanıcı, 2026-11-25): bölümün içeriğini söyler ("Jason and Lucia's Routine"), genel yapı adı olmaz ("The Question", "The Verdict", "The Case Against" yok).
- Aynı başlıklar bölüm kartında (Gaming: `RetroTitleCard` + kısa SFX) ve YouTube bölümlerinde kullanılır. Cold open'ın kartı yoktur, ama YouTube bölüm adı vardır.
- Seçimi kullanıcı yapar; başlık değişikliği senaryo sürümünü değiştirmez.

## storyboard.md
Her sahne bir başlık (`## S01`) ve şu alanlar:

| Alan | İçerik |
|---|---|
| Anlatım | senaryodaki cümle(ler), aynen |
| Görüntü | ne görünüyor; tür: `own` · `color` · `clip` |
| Kamera/hareket | zoom, pan, sabit, kesme; motion graphics ise tarif |
| Grafik | ekrandaki metin, etiket, kaynak gösterimi |
| Ses | müzik/SFX/sessizlik niyeti (sound-designer ayrıntılandırır) |
| Süre | yaklaşık; kesin zaman `words.json`'dan gelir |
| Geçiş | kesme varsayılan; başka geçiş gerekçeli |
| Yedek | `clip` ise hak alınamazsa kullanılacak `own`/`color` |

## shot-list.csv
Sütunlar: `shot_id,scene,narration_ref,visual_type,description,needs_external,fallback,notes`
- `visual_type`: `own` | `color` | `clip`
- `needs_external`: `yes` ise gameplay-researcher kaynak arar. Kullanıcının verdiği görüntüyle (ve kendi kaydıyla) karşılanan `clip` çekimi `no` olur; `notes` kaynak asset_id'yi söyler (açık karar 21: o görüntü için kaynak/hak değerlendirmesi yapılmaz).
- `narration_ref`: senaryodaki ilk 4–6 kelime (kayıttan sonra kelime indeksine çevrilir).

## Kurallar
- Gaming'de kendi oyun kaydı yalnız kullanıcının seçtiği oyunlarda vardır (açık karar 18); yoksa kullanıcının hazırladığı görüntüler kullanılır. Her `clip` için bir yedek zorunludur.
- Oyun görüntüsü sessiz arka plandır; storyboard'da klibin içeriğini anlatıma bağlayan bir yorum yazılmaz (gaming-video-essay, kalıcı kullanıcı kuralları).
- Bir iddiayı görselle güçlendirme: görüntü, ledger'daki kanıt düzeyini aşan bir izlenim vermemeli (ör. fragman görüntüsünü "oyun içi" gibi sunma).
- Marka seçeneklerinden birini seçmiş gibi yazma.

## EP kabul listesi
- Frontmatter hash'i G2 ile aynı. · Her sahnede tür ve süre var. · Her `clip`'in yedeği var. · shot-list sütunları tam. · Marka kararı uydurulmamış.
