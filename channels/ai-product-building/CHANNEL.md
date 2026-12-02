# AI & Product Building — kanal belgesi

> Kanal adı **seçilmedi**. Kullanıcı [BRANDING.md](BRANDING.md)'deki adayları beğenmedi (2026-11-25). "Applied Curiosity" ve "Life in Beta" yalnız **aday**dır (2026-12-02); klasör (`ai-product-building`), handle, logo ve marka değişmedi.
> **Odak (kullanıcı kararı, 2026-12-01; [açık karar 27](../../docs/architecture.md#açık-kararlar)):** iki aktif markadan biri. Lansman hedefi henüz tanımlanmadı.
> **Konumlandırma (kullanıcı kararı, 2026-12-02; [açık karar 32](../../docs/architecture.md#açık-kararlar)):** aşağıdaki bölüm. Önceki kavram [§ Geçmiş](#geçmiş)'te.
> AI kanalının ajan ve skill'leri (`screen-recording-agent`, `ai-tool-tutorial`) ve OBS akışı plan gereği ertelendi.

## Konumlandırma
**"AI meets real life. What happens when you actually try it?"**

İngilizce kanal. AI'ı gerçek hayatta gerçekten deneyip ne olduğunu gösterir: gerçek deneyler, başarısızlıklar, maliyetler ve ölçülebilir sonuçlar. Geliştirici olmayan izleyici anlar; teknik olarak doğrudur.

### Dört sütun
| Sütun | Ne | Önceki formattan |
|---|---|---|
| **AI in Real Life** | AI'ı gündelik ve mesleki gerçek bir işte denemek; sonuç, maliyet, zaman ölçülür | — |
| **I Built It** | Gerçek bir ürün/otomasyon kurmak; nerede kırıldığı dahil | HOW TO (adımlar tekrarlanabilir kalır) |
| **Hype vs Reality** | Bir AI iddiasını, ürününü ya da özelliğini gerçekten denemek | FACT OR HYPE (hüküm: **FACT** · **PARTIALLY HYPE** · **HYPE**; yeterli kanıt olmadan hüküm yok) |
| **Behind the Intelligence** | Bir AI davranışının nasıl çalıştığını teknik olarak doğru, sade açıklamak | — |

## Hitap (kullanıcı, 2026-12-01; açık karar 31)
Doğrudan hitap ("you") bağlama göre kullanılabilir; zorunlu değildir.

## Hedef izleyici
AI'ı gerçek hayatta kullanmayı merak eden, kod yazabilen ya da yazamayan izleyici. Ölçüt: video bitince izleyici denenen şeyin gerçekte ne yaptığını, neye mal olduğunu ve işe yarayıp yaramadığını biliyor mu?

## Formatlar
- Sütunlar yukarıda. Hedef yayın sıklığı: haftada yaklaşık 2–3 uzun video; üretim kapasitesi ve kalite önce gelir.

## Editoryal ilkeler
- Gerçek deney; ölçülen sonuç, maliyet ve süre söylenir.
- Başarısızlık gizlenmez.
- Açık anlatım; jargon ya açıklanır ya çıkarılır.
- Güçlü açılış kancası.
- Dürüst değerlendirme; uydurma sonuç ve abartılı AI iddiası yok.
- **Arayüz uydurulmaz.** Gösterilmemiş bir işlem başarılı oldu denmez. Kullanılan yazılım ve model sürümleri kaydedilir.

## Kanala özgü ajan davranışı
- **Senaryo incelemesi:** iki inceleme yapılır (`stages.ts` → `REVIEWS`): Script Doctor (`script-doctor`), sonra Viewer Critic (`viewer-critic`).
- **Eleştirmenlerin kanal ölçütleri:**
  - Deney gerçekten yapıldı mı; sonuç, maliyet ve süre gösteriliyor mu?
  - I Built It'te her adım tekrarlanabilir mi; ön koşullar ve maliyet açık mı?
  - Hype vs Reality'de hüküm gösterilen kanıttan mı çıkıyor?
  - Geliştirici olmayan izleyici anlıyor mu, teknik doğruluk korunuyor mu?
  - Ücretli araçlar açıkça belirtiliyor mu?
- **Ekran kaydı:** OBS ve betikli Playwright kaydı (yalnız kendi uygulamalarımız, izinli yerel demolar, kendi sistemlerimiz; sırsız) `own-capture`'dır ([CLAUDE.md § Görüntü hakları](../../CLAUDE.md#görüntü-hakları)). Ayrıntılar ilgili faz gelince yazılır.

## Görsel kimlik
Kurgu kuralları [EDIT_STYLE.md](EDIT_STYLE.md) dosyasında. Renk ve yazı tipi seçenekleri [BRANDING.md](BRANDING.md) dosyasında; karara bağlanmadı. Hareket bu kanalda dinamik olabilir (UI animasyonu, deneysel, teknik açıklayıcı); hareket anlatıma hizmet eder, durgunluk ve es geçerlidir ([motion-playbook.md](../../docs/motion-playbook.md)).

## Geçmiş
2026-12-02'ye kadarki kavram (kullanıcı kararıyla yerini yukarıdaki konumlandırma aldı):
- Konular: dijital ürün geliştirme; AI destekli uygulamalar ve iş akışları; pratik AI araçları; no-code ve low-code; otomasyon; indie maker ve girişimci adayları; AI ile işe yarar şeyler yapmak. "Geleneksel yazılım mühendisliği eğitimi kanalı değildir."
- Hedef izleyici: AI ile ürün ya da otomasyon yapmak isteyen üretici; ölçüt "izleyici bir şey kurabiliyor mu".
- Formatlar: **HOW TO** (ör. "Build an AI Telegram Bot", "Connect MCP to Claude Code", "Build a Small AI-Powered Product", "Automate a Repetitive Workflow", "Create an AI Research Assistant") ve **FACT OR HYPE?** (FACT / PARTIALLY HYPE / HYPE).
- 2026-12-01 odak cümlesi: "Anlamlı teknik içerik — AI mühendisliği, ürün geliştirme, gerçek projeler, deneyler ve mesleki uzmanlık."
