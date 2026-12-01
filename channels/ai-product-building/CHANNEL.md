# AI & Product Building — kanal belgesi

> Kanal adı **seçilmedi**. Kullanıcı [BRANDING.md](BRANDING.md)'deki adayları beğenmedi (2026-11-25); yeni adaylar AI fazında, şu an öncelik değil.
> Bu belgede yalnız [PROMPT.md](../../PROMPT.md) §3 ve onaylı planla sabitlenmiş bilgiler var. Kanal kimliği: `ai-product-building`.
> **Odak (kullanıcı kararı, 2026-12-01; [açık karar 27](../../docs/architecture.md#açık-kararlar)):** iki aktif markadan biri. Anlamlı teknik içerik — AI mühendisliği, ürün geliştirme, gerçek projeler, deneyler ve mesleki uzmanlık. Lansman hedefi henüz tanımlanmadı.
> AI kanalının ajan ve skill'leri (`screen-recording-agent`, `ai-tool-tutorial`) ve OBS akışı plan gereği ertelendi.

## Konumlandırma
İngilizce kanal. Konuları:
- dijital ürün geliştirme;
- AI destekli uygulamalar ve iş akışları;
- pratik AI araçları;
- no-code ve low-code çözümler;
- otomasyon;
- bağımsız üreticiler (indie maker) ve girişimci adayları;
- AI ile işe yarar şeyler yapmak.

**Geleneksel yazılım mühendisliği eğitimi kanalı değildir.** Derin backend, altyapı ya da programlama dersi yalnız izleyicinin işe yarar bir şey yapmasına doğrudan yardım ediyorsa girer.

## Hedef izleyici
AI ile ürün ya da otomasyon yapmak isteyen, kod yazabilen ya da yazamayan üretici. Ölçüt: video bitince izleyici bir şey kurabiliyor mu, ya da bir iddianın doğru olup olmadığını biliyor mu?

## Formatlar
- **HOW TO:** pratik, kalıcı (evergreen) eğitimler. Örnekler:
  - "Build an AI Telegram Bot";
  - "Connect MCP to Claude Code";
  - "Build a Small AI-Powered Product";
  - "Automate a Repetitive Workflow";
  - "Create an AI Research Assistant".
- **FACT OR HYPE?:** yeni AI ürünlerini, özelliklerini ve iddialarını araştırır. Mümkün olan her yerde araç gerçekten denenir.
  - Hüküm seçenekleri: **FACT**, **PARTIALLY HYPE**, **HYPE**.
  - Yeterli kanıt toplanmadan hüküm verilmez.
- Hedef yayın sıklığı: haftada yaklaşık 2–3 uzun video. Üretim kapasitesi ve kalite önce gelir.

## Editoryal ilkeler
- Pratik değer.
- Açık anlatım.
- Gerçek gösterim.
- Güçlü açılış kancası.
- Dürüst değerlendirme.
- Uydurma sonuç yok.
- Abartılı AI iddiası yok.
- **Arayüz uydurulmaz.** Gösterilmemiş bir işlem başarılı oldu denmez. Kullanılan yazılım sürümleri kaydedilir.

## Kanala özgü ajan davranışı
- **Senaryo incelemesi:** iki inceleme yapılır (`stages.ts` → `REVIEWS`): Script Doctor (`script-doctor`), sonra Viewer Critic (`viewer-critic`).
- **Eleştirmenlerin kanal ölçütleri:**
  - HOW TO'da her adım tekrarlanabilir mi?
  - Ön koşullar ve maliyet açıkça söyleniyor mu?
  - FACT OR HYPE'ta hüküm, gösterilen kanıttan mı çıkıyor?
  - Ücretli araçlar açıkça belirtiliyor mu?
- **Ekran kaydı:** OBS yalnız bu kanalda kullanılır. Ayrıntılar ilgili faz gelince yazılır.

## Görsel kimlik
Kurgu kuralları [EDIT_STYLE.md](EDIT_STYLE.md) dosyasında. Renk ve yazı tipi seçenekleri [BRANDING.md](BRANDING.md) dosyasında; karara bağlanmadı.
