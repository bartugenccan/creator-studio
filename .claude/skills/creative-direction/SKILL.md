---
name: creative-direction
description: Creator Studio yönetmenlik standardı — director-notes.md, storyboard.md ve shot-list.csv biçimi; sahne başına görüntü/anlatım/kamera/grafik/ses/süre/geçiş alanları; own/color/clip görsel türleri ve hak alınamazsa yedek kuralı. creative-director kullanır; EP teslimi buna göre kabul/ret eder.
---

# creative-direction

Sahibi: **creative-director**. Onaylı (G2) senaryo metni değişmez; bu standart onu görsele çevirir.

**Okuma haritası:** [Motion Playbook](../../../docs/motion-playbook.md) yalnız şu bölümler: §0, §1 (yalnız kendi kanalın), §2, §3, §4, §5, §6, §12. Belgenin tamamını okuma. Playbook bir çerçevedir: `[öneri-denenmemiş]` sayıları gerekçeyle değiştirebilirsin; gerekçeyi director-notes'a yaz. Cost & Culture'da R2.4 (onaylı proto-ref + CC-009 V4 yöntemi) bağlayıcıdır. REA tekniklerini yalnız [docs/rea-technique-index.md](../../../docs/rea-technique-index.md) ile seç; raporun tamamını okuma.

## director-notes.md
```yaml
---
script: script.v3.md
script_sha256: <G2'deki hash>
---
```
Bölümler: **Bölüm başlıkları** (aşağıda) · **Ton ve tempo** (2–4 cümle) · **Görsel dil** (kanal `EDIT_STYLE.md`'ye göre; Cost & Culture'da `BRANDING.md` § İllüstrasyon yönü (Direction B); seçilmemiş karar varsa "karar bekliyor: <kod>") · **Açılış** (ilk 10 sn'de ne görünüyor) · **Riskler** (dış görüntüye bağımlı sahneler, yedekleri).

### Bölüm başlıkları
- Senaryonun her ana bölümü (cold open dahil) için bir başlık + bir alternatif. Başlıklar **tamamen konuya dönüktür** (kullanıcı, 2026-11-25): bölümün içeriğini söyler ("Jason and Lucia's Routine"), genel yapı adı olmaz ("The Question", "The Verdict", "The Case Against" yok).
- Aynı başlıklar bölüm kartında (`ChapterCard` + kısa SFX) ve YouTube bölümlerinde kullanılır. Cold open'ın kartı yoktur, ama YouTube bölüm adı vardır.
- Seçimi kullanıcı yapar; başlık değişikliği senaryo sürümünü değiştirmez.

### SPEC şablonu (Playbook R2.2)
Her sahne grubu (bölüm ya da Short'un tamamı) için director-notes'ta dört başlık:
```markdown
### SPEC — <grup adı> (S01–S04)
- **LOOK:** <tek cümle görsel dünya>
- **Sıfat → sayı:**
  | Sıfat | Sayı |
  |---|---|
  | sakin | giriş 0,4 sn · en fazla 1 hareketli grup |
  | gergin | kesim kadansı 1,5–2 sn |
- **SHOTS:** `0.0–2.4 sn · kahraman: fiyat etiketi · iner ve kilitlenir · okuma penceresi 2,0 sn` (sahne başına bir satır)
- **BANNED:** B-02, B-06, CC-04 (Playbook §12 kodları; yalnız bu gruba uyanlar)
- **NOT:** <3–5 satır projeye özgü negatif brief: bu videoda neye benzememeli, ne yapılmayacak>
```
Sıfat tek başına teslim edilmez: her sıfatın sayısı vardır. Yeni kanal kimliği, yeni format ya da kullanıcının "önemli pilot" dediği işte önce 2–3 görsel dünya seçeneği sunulur (R2.1); kullanıcı seçer.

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

Her sahne izleyiciye yeni bilgi verir; vermeyen sahne kısaltılır ya da kesilir. İlk kare "neredeyiz, kime/neye bakıyoruz, neye dikkat etmeliyiz" sorularını cevaplar; açılışta gösterilen nesne ya da sayı sonra karşılık bulur ([story-method](../../../docs/story-method.md) §2, §4).

### Koreografi alanları (C.3-6; Playbook §5–§6)
Serbest alanlar yukarıdaki gibi kalır. Her sahneye ayrıca bir koreografi tablosu eklenir (önce sahnenin ne anlattığı, sonra bileşen — R2.3):

| Alan | İçerik |
|---|---|
| `beat_id` | anlatım vuruşu kimliği (ör. `b03`); ses ipucu ve niyet satırı aynı kimliği kullanır |
| `layers[]` | arkadan öne katmanlar: `medya` · `veri` · `başlık` · `künye` (en fazla 3 aktif katman, §8) |
| `hero` | izleyicinin gözünün gideceği tek öğe |
| `enter` | `{role, at_word \| at_s, dur_s}` — kim, hangi kelimede/saniyede, kaç saniyede girer |
| `hold_s` | kahramanın sabit kaldığı en kısa süre (okuma penceresi) |
| `exit` | kesme (varsayılan) · `persist` (sonraki sahneye kalır, §8) · çıkış hareketi |
| `intent` | ölçülebilir niyet cümlesi (R14.1); her satır `motion-intents.json`'da bir kayıt olur |

`at_word` = `words.json` kelime indeksi (kayıttan sonra); kayıttan önce senaryo cümlesine bağlanır, kayıttan sonra indekse çevrilir.

## motion-intents.json (C.3-9; Playbook §14)
Storyboard'daki `intent` satırlarının makinenin okuyacağı eşi. `productions/<channel>/<id>/motion-intents.json`. `cs qc visual` dosyayı şemaya göre doğrular (bilinmeyen alan, tür hatası, yinelenen id ve ölçülebilir alanı olmayan satır hatadır) ve render'ın layout probe ölçümüyle karşılaştırır.
```json
{ "intents": [
  { "id": "i01", "beat_id": "b01", "block": "DepthHeadline", "at_word": 0, "region": "middle", "stable": true, "hold_s": 2,
    "statement": "başlık w0'da iner, iniş sonrası kıpırdamaz" },
  { "id": "i02", "beat_id": "b03", "block": "PriceTag", "at_word": 12, "region": "upper", "hold_s": 3, "stable": true },
  { "id": "i03", "beat_id": "b04", "block": "SerifEmphasis", "emphasis": "still", "at_word": 18 },
  { "id": "i04", "block": "SourceStamp", "feel": "sessiz, dikkat çekmeyen künye" }
] }
```
| Alan | Anlam | Ölçüm |
|---|---|---|
| `id` · `block` | zorunlu; `block` = SceneStack blok türü | — |
| `nth` | aynı türden birden çok blok varsa 0 tabanlı sıra (başlangıca göre) | — |
| `at_word` \| `at_s` | blok **başlangıcı** (ya da `emphasis` varsa vurgu kelimesinin görünür olduğu kare); ikisi birlikte verilmez | ±`tolerance_frames` (varsayılan 1) → HIGH |
| `region` | `upper` · `middle` · `lower` (metin kutusu merkezinin dikey üçte biri) | HIGH |
| `hold_s` | blok en az bu kadar görünür | HIGH |
| `stable` | blok süresince yerleşim tek (kıpırdama yok; CC-04) | HIGH |
| `hero` | metin alanı ≥ kare alanının %40'ı | ADVISORY |
| `emphasis` | vurgu token metni (ör. `still`); onset words.json karesine ±1 kare | HIGH |
| `feel` | ölçülemeyen his | yalnız ADVISORY; kullanıcı izler |
| `statement` · `beat_id` | insan için not, raporda görünür | — |

Pilot kabulü: en az 5 ölçülebilir niyet satırı (plan C.3-9). Niyeti ölçülemiyorsa `feel` yaz; ölçülebilirmiş gibi uydurma.

## shot-list.csv
Sütunlar: `shot_id,scene,narration_ref,visual_type,description,needs_external,fallback,notes`
- `visual_type`: `own` | `color` | `clip`
- `needs_external`: `yes` ise EP kaynağı kullanıcıyla netleştirir. Kullanıcının verdiği görüntüyle (ve kendi kaydıyla) karşılanan `clip` çekimi `no` olur; `notes` kaynak asset_id'yi söyler (açık karar 21: o görüntü için kaynak/hak değerlendirmesi yapılmaz).
- `narration_ref`: senaryodaki ilk 4–6 kelime (kayıttan sonra kelime indeksine çevrilir).

## Kurallar
- Dış görüntü kullanıcının hazırladığı dosyalardan ya da kendi ekran kaydından gelir. Her `clip` için bir yedek zorunludur.
- Bir iddiayı görselle güçlendirme: görüntü, ledger'daki kanıt düzeyini aşan bir izlenim vermemeli (ör. fragman görüntüsünü "oyun içi" gibi sunma).
- Marka seçeneklerinden birini seçmiş gibi yazma.

## Kanal anti-pattern'leri (BANNED)
Liste Playbook [§12](../../../docs/motion-playbook.md#12-anti-patternler-banned)'dedir; burada kopyalanmaz. SPEC'in BANNED satırı oradaki kodları kullanır. Cost & Culture storyboard'unda bunları sahneye şöyle çevir:
- **CC-01 / R4.1:** ardışık iki sahne aynı plakayı (medya, nesne) kullanmaz; storyboard'da plaka adını yaz ki tekrar görülsün.
- **CC-02 / R6.6:** 3 sn'den uzun hareketsizlik yalnız bilinçli "tut" anıdır; o sahnede `hold_s` ve gerekçe yazılır (yoksa `cs qc visual` ölü süre ADVISORY'si verir).
- **CC-04 / R5.5:** her başlık niyetine `stable: true` eklenir; iniş sonrası kıpırdayan başlık HIGH'tır.
- **CC-05 / R5.3:** 9:16'da kahraman orta üçte birde ya da dengeli dağılır; üstte toplanma için `region` niyeti yazılır.
- **CC-06 / R10.1:** yay/elastik hareket istenmez; giriş tarifi kitin ease'leriyle yazılır. İstisna yalnız fiziksel asılı/düşen nesnenin küçük sönümlü salınımıdır (R10.1).
- **CC-07:** kağıt zeminde Lime metin yok; vurgu için serif italik (`SerifEmphasis`) kullanılır.
- **B-06:** iki blok aynı anda aynı bölgeye girmez; `persist` blok varken yeni bloğun `region`'ı farklı yazılır (çakışma `cs qc visual`'da CRITICAL).
- **B-07:** veri bloğu (PriceTag, DataCard, SideBySide, MoneyFlow, PartOfWhole) `claimId` olmadan tarif edilmez.

## Üretim yaklaşımı seçimi (isteğe bağlı, şablon değil)
`director-notes.md` başında 4 satır: `Yaklaşım` · `Gerekçe` (hikâyenin ihtiyacı) · `Materyal durumu` (var / eksik → edinme-kurtarma / blocked / brief'le yalnız-kod) · `Kaçınılan` (kanal belgesi ve `npm run cs -- prefs --channel <kanal> --format <format>` çıktısından). Seçenekler ve sınırlar: [docs/adaptive-creative-direction.md](../../../docs/adaptive-creative-direction.md). Eksik gerçek materyal sessizce plaka/jenerik grafikle doldurulmaz. C&C'de sıra: Hermes'in otonom edinme/kurtarma akışı (rutin soru yok) → tükenirse Hermes `blocked` (`BLOCKED_MISSING_ASSETS` karşılığı) → yalnız-kod yedek yalnız kullanıcının açık tercihi ya da brief'iyle. Aynı kuralı iki kanala körü körüne uygulama: bir kanalın tercih kaydı başka kanalı bağlamaz.

**C&C ek (kullanıcı 2026-12-02):**
- **Teknik satırları:** `Yaklaşım`'ın altına seçilen REA teknikleri yazılır. Short başına 3–6 esnek öneridir, kota değildir; anlatı ve yaratıcı kalite önce gelir. Biçim `#<no> <teknik> → S0x, <anlatı fikri>, <neden>` ([indeks](../../../docs/rea-technique-index.md)).
- **Geçici materyal:** prototip ve test render için kusursuz materyal beklenmez (`cc-temp-material-ok-for-prototype`). Uygun mevcut materyal kullanılır ve `temp` olarak işaretlenir. Varlık listesi (R4.3) her görsel için ideal çözünürlük, içerik şartı, odak/anchor, kırpım ve maske bilgisini yazar; kullanıcı görseli sonradan değiştirir.
- **Sınır:** bu yol yanlış ürün kimliğine, yanıltıcı görsel kanıta ya da hak onaysız yayına izin vermez.

## EP kabul listesi
- Yaklaşım gerekçesi hikâyeye uyuyor ve eksik materyal plakayla örtülmemiş.
- C&C: R2.4'e uygun. Her teknik hikâye ihtiyacından gerekçelendirilmiş (sayı kota değil). Video tek kamera hareketine ya da tek geçişe bağlanmamış. Geçici görseller `temp` işaretli. CC-009'un sahneleri kopyalanmamış.
- Frontmatter hash'i G2 ile aynı. · Her sahnede tür ve süre var. · Her `clip`'in yedeği var. · shot-list sütunları tam. · Marka kararı uydurulmamış.
- C&C (ve SPEC isteyen her kanal): her sahne grubunda SPEC dört başlığı · her sahnede koreografi tablosu · `motion-intents.json` şemaya uygun (EP `cs qc visual` öncesi okur) ve en az 5 ölçülebilir satır · BANNED satırı §12 kodlarıyla.
