# cost-culture — kanal belgesi

Kalıcı slug: `cost-culture`. Kanal adı: **Cost & Culture** (`@costandculture` tercih edilen tutamaç). Karar: kullanıcı, 2026-11-29 (P2 planı onayı).
Slogan **There’s more to the price.** · konumlandırma *The hidden economics of everyday life.* · tanımlayıcı **Business. Money. Culture.** (onay 2026-11-29).
Marka: [BRANDING.md](BRANDING.md) · token'lar: [brand-tokens.json](brand-tokens.json) · kütüphane: [library.json](library.json).

## Konu
Gündelik fiyatların, ürünlerin ve alışkanlıkların arkasındaki ekonomi: bir kararın maliyeti kimi, nasıl etkiler. Her video tek bir merak sorusuna cevap verir ve cevabı sayıyla kanıtlar.

## Formatlar
| Format | Oran | Süre | Not |
|---|---|---|---|
| Short | 9:16, 1080×1920 | ≤60 sn | ilk sahne üstünde `CCShortOpen` imzası (bağımsız intro yok) + `CCShortClose` |
| Uzun video | 16:9, 1920×1080 | 8–12 dk | bölüm numaraları, `CCEndCard` (20 sn) |
| Carousel | 4:5, 1080×1350 | — | uzun/Short'tan bağımsız, kendi görsel anlatısı olan özgün editoryal uyarlama |

Format kiti: [FORMAT_KIT.md](FORMAT_KIT.md) (anlatımlı Short, 2026-11-30). Uzun video ve Carousel kitleri pilot sonrası.

## Anlatım
Kullanıcının ElevenLabs'teki kişisel ses klonu (kullanıcı kararı 2026-12-01, [açık karar 29](../../docs/architecture.md#açık-kararlar)); elle kayıt yok. Ses `cs voice generate` ile G2 sonrası, maliyet kontrolü ve kullanıcının açık onayıyla üretilir. Araştırma, senaryo, storyboard, görsel ve teknik hazırlık seslendirmeden önce bitirilebilir; montaj kayıttan (G3) sonra.

## Hitap ve ton (kullanıcı, 2026-12-01; açık karar 31)
Premium editoryal ve belgesel anlatım önceliklidir. "you" ile doğrudan hitap **zorunlu değildir**; anlatıya hizmet ettiği yerde kullanılabilir.

## Konumlandırma, sütunlar ve lansman hedefi (kullanıcı, 2026-11-30)
- Marka bir **premium editorial media brand**'dir; sıradan ekonomi bilgisi ya da ilginç fiyat hikâyesi paylaşan bir kanal değildir.
- Dört ana içerik sütunu: **Money · Culture · Luxury · Business**. (Onaylı tanımlayıcı "Business. Money. Culture." değiştirilmedi.)
- Toplam portföy hedefi: **20 Shorts · 5 Carousels · 3 uzun video**.
- **Lansman stratejisi (kullanıcı, 2026-12-02):** ilk lansman eşiği **10 Short · 3 Carousel · 2 uzun video**. Kalan içerik lansmandan sonra izleyici verisine göre üretilir. İlk yayın **CC-009 V4** (`cc-rolex-waitlist-001`; hak incelemesi, G4 ve G5 açık). **İlk lansman stoğu onaylandı (15 içerik):** Short CC-009, CC-021, CC-043, CC-033, CC-030, CC-039, CC-058, CC-020, CC-037, CC-032 · uzun CC-054, CC-035 · Carousel CC-017, CC-016, CC-044. Bu bir konu onayıdır; araştırma, senaryo, materyal hakkı ya da G1–G5 onayı değildir. Hermes entegrasyonundan sonra üretim sırası CC-021 → CC-043 → CC-033; bu üçü Hermes'in yaratıcı kalite ve medya seçimi eğitimidir. Lansman ve lansman sonrası listesi: [portföy belgesi §0](../../evaluations/cost-culture/launch-portfolio-proposal.md).

## Editoryal mercek (kullanıcı, 2026-12-03)
Cost & Culture ekonomi dersi kanalı değildir. Bir kavramı tanımlamak tek başına video fikri değildir ("What is X?" açısı yetersiz). Hikâye, mümkün olduğunda gündelik bir şeyin arkasındaki **ekonomik teşviki, şirket stratejisini, iş modelini, tüketici davranışını ya da kültürel etkiyi** açar. Genel hikâye yöntemi: [docs/story-method.md](../../docs/story-method.md); bu bölüm onun C&C merceğidir ve yalnız bu kanala uygulanır.

Fikir değerlendirmesi, senaryo ve senaryo incelemesi şu soruları cevaplar (cevabı yoksa bulgu; şiddet `script-review` kalibrasyonuyla):
1. Bu hikâyeyi neden Cost & Culture anlatıyor?
2. İzleyici videodan önce ne biliyor (ya da bildiğini sanıyor)?
3. Video ona hangi beklenmedik içgörüyü kazandırıyor?
4. Olayın arkasındaki ekonomik mekanizma ne?
5. Varsa, şirketler bunu neden böyle yapıyor? (Gerekçe kaynaklı olmalı; şirket niyeti kanıtsızsa yorum olarak sunulur.)
6. Bu durum tüketicinin hayatını nasıl etkiliyor?
7. Hikâyenin gerçek payoff'u ne?
8. İzleyici bunu neden başka birine anlatmak ister (tek cümle)?

Hedef izleyici tepkisi: *"I never thought about it that way."* ya da *"So that's why they do that."* Tüketici ipucu ("birim fiyata bak") tek başına payoff değildir; varsa içgörünün sonucudur.

## Üretim pilotu ≠ lansman içeriği (kullanıcı, 2026-11-30)
- `cc-costco-hot-dog-001` **yalnız teknik ve yaratıcı üretim pilotudur**: pipeline, motion bileşenleri, anlatım senkronu, sound design ve QC'yi gerçek üretimle doğrular.
- Kanalın açılış videosu ya da zorunlu yayın içeriği **değildir**. Başarılı olsa da yayın portföyüne otomatik girmez; yayını için ayrıca karar verilir.

## İlk portföy adayları (kullanıcı onayı, 2026-11-29; 2026-11-30 kararıyla sınırlandı)
1. **Short:** "Why Costco Protects Its Hot Dog Price" → artık üretim pilotu (üstteki bölüm; çalışma başlığı "Why Costco Protects Its $1.50 Hot Dog Price")
2. **Uzun video:** "The Hidden Business of Movie Theater Popcorn"
3. **Carousel:** Costco hot dog fiyat hikâyesinin özgün editoryal uyarlaması

2 ve 3'ün lansman hedefine (20/5/3) sayılıp sayılmayacağı belirtilmedi. Başlıklar araştırmadan sonra değişebilir. Pilotun amacı yalnız render'ın çalıştığını değil, kanalın premium görsel kimliğini ve içerik kalitesini kanıtlamaktır.

## Kurallar
- Her ekran rakamının iddia defterinde kaynak satırı olur; örnek/temsilî değerler ekranda böyle etiketlenir.
- Kapılar ve yayın kuralı diğer kanallarla aynı (G1–G5, yükleme her zaman `private`).
- `tools/src` kanal kaydı yapıldı (2026-11-30, motion-implementation-plan C.3-1); mevcut kanalların davranışı değişmedi.
