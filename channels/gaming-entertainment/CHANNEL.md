# Gaming & Entertainment — kanal belgesi

> Kanal adı: **Press Start Theory** (`@pressstarttheory`), kullanıcı 2026-11-25'te seçti. Kontrol ve diğer adaylar: [BRANDING.md](BRANDING.md) (plan §11, açık karar 7).
> Bu belgede yalnız [PROMPT.md](../../PROMPT.md) §3 ve onaylı planla **sabitlenmiş** bilgiler var. Seçenek ya da öneri yoktur.
> Kanal kimliği: `gaming-entertainment`.

## Konumlandırma
Gaming & Entertainment Analysis / Cinematic Entertainment Essays. İngilizce. **Oyun programlama eğitimi kanalı değildir.**

Konular:
- oyun tasarımı;
- gizli ayrıntılar ve mekanikler;
- oyun tasarımındaki yenilikler;
- oyunların arkasındaki teknik sistemler;
- oyun dünyaları ve çevresel anlatım;
- oyun kültürü ve sektör değişimleri;
- oyun karşılaştırmaları;
- etkili oyunların hikâyeleri.

## Hedef izleyici
Oyun oynayan, ama bir oyunun *neden* öyle hissettirdiğini merak eden izleyici. Geliştirici olması gerekmez. Teknik ayrıntı anlatıya hizmet ettiği ölçüde girer.

## Format
- Uzun video: yaklaşık 8–12 dakika (yaklaşık 1200–1800 kelime, ~150 kelime/dk).
- 60 saniyelik pilot/demo formatı yok (kullanıcı, 2026-11-25; [açık karar 20](../../docs/architecture.md#açık-kararlar)). İlk video dahil her video 8–12 dakikadır.
- Bölüm yapısı ve G2 ölçütleri: [gaming-video-essay skill'i](../../.claude/skills/gaming-video-essay/SKILL.md).
- Hedef yayın sıklığı: haftada yaklaşık bir uzun video. Üretim kapasitesi ve kalite önce gelir.

## Editoryal ilkeler
Bir videoda şunlar birleşir:
- sinematik anlatım;
- eğlenceli tempo;
- anlamlı teknik ayrıntılar;
- güçlü anlatı ilerlemesi;
- oynanış görüntüsü;
- ses tasarımı;
- motion graphics;
- şaşırtıcı gözlemler.

Kaçınılacaklar: gereksiz yavaş, aşırı ciddi ya da uzun belgesel temposu.

Kanıt dili: doğrulanmamış iddia kesinmiş gibi sunulmaz. Etiketler ve ifade kalıpları için [story-research skill'i](../../.claude/skills/story-research/SKILL.md) ve gaming-video-essay skill'indeki "kanıt dili" bölümüne bakılır.

## Görüntü hakları (özet; bağlayıcı kural CLAUDE.md'de)
- Kullanıcının kendi oyun kaydı bazı oyunlarda kullanılacak (kullanıcı, 2026-11-25; açık karar 18). Pilotta (GTA VI) yoktur; kullanıcının konsolu yok.
- Kaynak yolları:
  - resmi yayıncı medyası;
  - yazılı izin;
  - lisanslı stok;
  - YouTube Creative Commons filtresi (yalnız bulma yöntemi).
- CC etiketi tek başına yetki değildir. YouTube'dan doğrudan indirme varsayılan olarak yoktur.
- Montajda yalnız `VERIFIED` klip kullanılır. Hak durumu tablosu ve GTA VI ön araştırması: [docs/footage-rights-gta6.md](../../docs/footage-rights-gta6.md).

## Kanala özgü ajan davranışı
- **Senaryo incelemesi:** beş bağımsız ve sıralı inceleme yapılır (`tools/src/stages.ts` → `REVIEWS`):
  1. Target Viewer (`viewer-critic`);
  2. `retention-critic`;
  3. Story Editor (`script-doctor`);
  4. `gaming-enthusiast`;
  5. `skeptic`.
- **Eleştirmenlerin dikkat edeceği kanal ölçütleri:**
  - Oyunu oynamamış izleyici ilk 15 saniyede konuyu anlıyor mu?
  - Teknik iddialar etiketli mi?
  - Görsel notlar hak durumu varsaymıyor mu?
  - Video "retro parodi"ye kaymıyor mu?
- **gameplay-researcher (Faz 4):** sahne bazlı görüntü planı çıkarır. Her klip `PENDING RIGHTS REVIEW` olarak başlar.

## Görsel kimlik
Görsel kimlik "Retro Cinematic"tir: retro arayüz dili ile sinematik sunum birleşir. Kurgu kuralları [EDIT_STYLE.md](EDIT_STYLE.md) dosyasında. Renk, yazı tipi ve UI dili **seçenekleri** [BRANDING.md](BRANDING.md) dosyasında ve henüz karara bağlanmadı.
