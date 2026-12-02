# AI & Product Building — "AI meets real life" konsepti: üretim yaklaşımı (2026-12-02)

> **Konumlandırma onaylandı** (kullanıcı, 2026-12-02; [açık karar 32](architecture.md#açık-kararlar)): tagline ve dört sütun [CHANNEL.md](../channels/ai-product-building/CHANNEL.md)'de. **Kanal adı, handle, logo ve marka onaylı değil ve değişmedi**; "Applied Curiosity", "Life in Beta" yalnız aday. Klasör adı `ai-product-building` kalır. Bu belge "pipeline bu çeşitliliği taşıyabiliyor mu?" sorusunun cevabıdır.

## Çelişkinin çözümü (2026-12-02)
- CHANNEL.md'deki eski kavram (HOW TO / FACT OR HYPE?, "geleneksel yazılım mühendisliği eğitimi değildir", maker izleyici) [§ Geçmiş](../channels/ai-product-building/CHANNEL.md#geçmiş)'e taşındı. HOW TO → **I Built It**, FACT OR HYPE? → **Hype vs Reality** (hüküm seçenekleri aynı).
- Hedef izleyici: geliştirici olmayanın da anladığı, teknik olarak doğru anlatım.

## Dört sütun → üretim yaklaşımı → pipeline'ın bugünkü desteği
| Sütun | Doğal yaklaşım(lar) | Bugün destek | Eksik |
|---|---|---|---|
| AI in Real Life | Documentary + Real footage + sinematik günlük B-roll, kişisel anlatım | anlatım (kullanıcı sesi), `clip`/manifest, kit tipografi; B-roll kullanıcı sağlar | sinematik B-roll kaynağı (kullanıcı) |
| I Built It | **Real product demonstration** + terminal/geliştirme süreci + teknik açıklayıcı | OBS kaydı + manifest; tarayıcı uygulamaları için betikli Playwright yakalaması (deney: [upstream-capability-review §Argo](upstream-capability-review-2026-12-02.md)); diyagram deneyi (`rag-explainer`, yalnız lab'da) | `ScreenZoom`/`CursorHighlight` (yazılmadı; storyboard gelince); prodüksiyon-hazır diyagram bileşenleri |
| Hype vs Reality | Data journalism + gerçek ürün denemesi + hüküm kartı | DataCard/RatioTags (C&C kiti, AI için uyarlama gerekir), claim-ledger | AI kanalı veri kartı stili (marka kararı yok) |
| Behind the Intelligence | Technical explainer + motion graphics | RAG diyagram deneyi (lab; metinle kelime-ipucu, güvenli kutulu kamera) | kod yürüyüşü bileşeni (DEFER) |

Görsel dil: gerçek ürün demoları, ekran kayıtları, terminal, açıklayıcı motion graphics, teknik veri görselleştirme, sinematik günlük hayat ve teknoloji B-roll, kişisel anlatım, gerektiğinde eğlenceli ve dinamik kurgu. **Cost & Culture'ın görsel dili uygulanmaz** ([tercih kaydı](../channels/creative-preferences.json): `ai-no-cc-visual-language`).

## Sert kurallar (değişmez)
Arayüz uydurulmaz (diyagram "SCHEMATIC" rozetlidir, UI öğesi taşımaz); gösterilmemiş sonuç "çalıştı" denmez; ekrandaki gizli bilgi kayıt öncesi kapatılır; kullanılan yazılım sürümleri kaydedilir (Argo `.meta.json` bunu yazmaz → EP yazar).

## Kapanan karar (kullanıcı, 2026-12-02; açık karar 33)
Betikli Playwright yakalaması **`own-capture`'dır** — yalnız kendi uygulamalarımız, izinli yerel demolar ve kendi sistemlerimiz; üçüncü parti uygulama otomatik olarak sayılmaz. Kayıtta sır, anahtar, kişisel, şirket ya da müşteri verisi bulunmaz. Ham yakalama (Argo yöntemi); son kurgu ve export Remotion/FFmpeg. GSAP'ın güncel resmi lisansı doğrulanamadı → GSAP ya da Argo ortak hatta **eklenmedi**.

## Hareket
AI kanalında hareket dinamik olabilir (UI animasyonu, deneysel, teknik açıklayıcı); T1–T7 bağlamsaldır ([motion-playbook-proposals-2026-12-02.md](motion-playbook-proposals-2026-12-02.md)). RAG diyagram deneyi (`rag-explainer`) prodüksiyon bileşeni değildir; lab'da kalır, repoya alınmadı (bileşen yalnız onu kullanan fazda yazılır).
