# Uyarlanabilir yaratıcı yön — üretim yaklaşımı seçimi (öneri, 2026-12-02)

> **Durum:** öneri, kullanıcı onayı bekler. Zorunlu şablon sistemi **değildir**; yeni ajan, kapı ya da framework getirmez.
> Çelişkide [CLAUDE.md](../CLAUDE.md) § Talimat önceliği geçerlidir. Kanal kimliği belgeleri ([cost-culture](../channels/cost-culture/CHANNEL.md), [ai-product-building](../channels/ai-product-building/CHANNEL.md)) değişmez.

## Neden
CC-009 V2'nin kendi incelemesi (`productions/cost-culture/cc-rolex-waitlist-001/v2/final-review.md`) tek yaklaşımın (kodla üretilmiş ışık plakası + kit blokları) her hikâyeye uygulandığında ne olduğunu gösteriyor: teknik QC temiz, yaratıcı brief karşılanmıyor. Kullanıcının C&C V1 geri bildirimi de aynı yönde ("animasyonlu Instagram postu gibi, yeterince sinematik değil"; [kaynaklı kayıt](../channels/creative-preferences.json)). Boşluk: pipeline'da "hangi teknik bu hikâyeye uyar?" sorusu **açık bir adım değildi**; creative-director kanalın tek varsayılan görünümünü uyguluyordu.

## Yaklaşım listesi (alternatif ya da tamamlayıcı)
| Yaklaşım | Ne zaman | Bugün pipeline ne verir | Bilinen sınır |
|---|---|---|---|
| Documentary storytelling | anlatı + gerçek tanık/olay/yer | anlatım, words.json, kit bloklarıyla kanıt bindirmesi | görüntü kaynağı kullanıcı/lisanslı olmalı (karar 21) |
| Real footage editing | elde gerçek klip/ekran var | `clip` + manifest (VERIFIED), `cs render` | indirme yok; hak kullanıcıda |
| Archive-based storytelling | tarihsel/arşiv malzemesi | manifest `own-capture`/izinli kaynak, Remotion Ken Burns türü yerleşim | arşiv bulma Hermes/kullanıcı işi |
| Editorial image composition | ürün/belge fotoğrafı + tipografi | kit (PriceTag, DocumentHighlight, MediaFill…) | fotoğraf yoksa jenerik plakaya düşer (CC-009 V2) |
| Technical explainer | kavram/sistem açıklaması | diyagram + kamera + kelime-ipucu deneyi (`creator-studio-lab` deneyi `rag-explainer`; repoda yok) | bileşenler henüz prodüksiyon kiti değil |
| Real product demonstration | çalışan ürün/uygulama gösterimi | OBS kaydı; tarayıcı uygulamaları için betikli Playwright yakalaması (deney; bkz. upstream-capability-review §Argo) | arayüz uydurulmaz; terminal/IDE yakalaması OBS |
| Experimental video essay | kişisel/yapı denemesi | serbest montaj | QC ölçüleri yorum gerektirir |
| Data journalism | sayı/trend iddiası | DataCard, RatioTags, claim-ledger | sıfır taban + kaynak + "şematik" rozeti (öneri) |
| Kinetic typography | kısa iddia/hook | SerifEmphasis, StackHeadline | tek başına hikâye taşımaz |
| 2D illustration | somutlaştırma, güvenli görsel | Direction B (C&C onaylı) | baskın dil olarak C&C V1'de reddedildi |
| 3D conceptual visualization | nesne/mekanizma | — (Blender denemesi V2'de oyuncak okundu) | kanıt yok; DEFER |
| Character animation | duygu/kişilik | — | zorunlu değil, DEFER |
| Motion graphics | süreç/akış/veri hareketi | Remotion kit + shared/fx | süs olmasın (R6.7, CC-08) |
| Hybrid media | yukarıdakilerin karışımı | hepsi | sahne başına yaklaşım yazılır |

## Seçim adımı (creative-director, `director-notes.md` içinde, 5–8 satır)
Şablon doldurma değil, gerekçe. Üç soru → bir paragraf:
1. **Hikâye neye ihtiyaç duyuyor?** (kanıt / mekanizma / yer / kişi / ürün çalışması / veri)
2. **Elimizde ne var, ne yok?** Gerçek materyal listesi (manifest), kullanıcı kaydı, eksikler. Yoksa: yaklaşımı "plaka" yapma; eksik materyali **raporla**. C&C'de eksik gerçek materyal için sıra (kullanıcı kararı 2026-12-02): (a) Hermes Agent Setup'ın otonom edinme/kurtarma akışı (`bridge/assets.py` edinme, `bridge/studio.py` `recover_acquisition`; Hermes'e aittir, Creator Studio devralmaz) — rutin olarak kullanıcıya sorulmaz; (b) tükenirse iş Hermes'in mevcut `blocked` durumuna geçer (`BLOCKED_MISSING_ASSETS` karşılığı; Hermes README "ENGELLENDİ"); (c) yalnız-kod (grafik/illüstrasyon) yedek yalnız kullanıcının açık tercihi ya da brief'i varsa.
3. **Kanal/format ne dışlıyor?** (kanal belgesi + [tercih kaydı](../channels/creative-preferences.json): `npm run cs -- prefs --channel <kanal> --format <format>`)

Çıktı biçimi (isteğe bağlı satırlar; kapı değil):
```
Yaklaşım: <ad(lar)> — sahne grupları için farklı olabilir
Gerekçe: <hikâyenin ihtiyacı>
Materyal durumu: <var / eksik → edinme-kurtarma / blocked / brief'le yalnız-kod>
Kaçınılan: <tercih kaydından ya da kanal belgesinden>
```
EP kabul listesi: "yaklaşım gerekçesi hikâyeye uyuyor mu; eksik materyal sessizce plakayla doldurulmamış mı".

## İki kanal, aynı konu: yaklaşımın ayrışması (kâğıt testi — model yazımı, kullanıcı onayı yok)
Konu: **"Bir AI aboneliği gerçekte neye mal olur?"** (ortak, yapay bir örnek).
| | Cost & Culture | AI & Product Building |
|---|---|---|
| Hikâye ihtiyacı | fiyatın ardındaki ekonomi, insanlar, algı | gerçekten çalıştırınca ne kadar maliyet çıktı |
| Yaklaşım | Documentary + Data journalism + Editorial image composition; gerçek ürün fotoğrafı/arşiv/haber materyali baskın | Real product demonstration + Technical explainer + Data (gerçek faturalar/kullanım) |
| Anlatım | premium editoryal, serif vurgu, sakin | kişisel ("I built it"), deneysel |
| Görüntü | lisanslı/kullanıcı hazırlı fotoğraf ve belge, kit künyesi | gerçek ekran/terminal/fatura sayfası kaydı; şematik diyagram "SCHEMATIC" rozetli |
| Ses | seyrek ink-pad + az SFX | tuş/UI sesleri meşru (gerçek eylem), müzik hafif |
| Dışlanan | jenerik stok, tekdüze plaka | sahte UI, C&C editoryal görünümü |
| Eksik materyal ise | Hermes edinme/kurtarma → `blocked`; plaka ile doldurma | kayıt yoksa "gösterilmedi, çalıştı denmez" |

## Müzik ve ritim (huashu-motion'dan seçilenler)
- **Narration-first filmlerde görüntü ve anlatım kilitli, müzik kayar.** `npm run cs -- music align --beats <om-beats.json> --cuts <sn,…>` yalnız `music[].in` önerir; beat güveni <0,3 ise öneri **yoktur** (sakin pad'de ritim uydurulmaz). Beat haritası ayrı kurulumlu `om beats <dosya> --json` ile alınır (MIT, bağımlılıksız Node + ffmpeg).
- Launch-film kuralları (enerjik varsayılan, "müzik şart", kesim=beat, sayaç, ✗ eşikli QC) C&C belgesellerine **uygulanmaz**.
- Enerji eğrisi / ritim sayfası: şimdilik taslak (öneri, kod yok): sahne başına `energy 0–10`, `intentional_stillness` bayrağı; ölçülen hareketle karşılaştırma ADVISORY.

## Kapsam dışı (bilinçli)
Yeni zorunlu şablon, yeni ajan/skill, yeni kapı, harici medya üretimi, kanal yeniden adlandırma, logo. AI kanalının "AI meets real life" konsepti **aday**tır ([docs/ai-channel-concept-candidate.md](ai-channel-concept-candidate.md)).
