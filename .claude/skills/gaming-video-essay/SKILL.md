---
name: gaming-video-essay
description: Gaming & Entertainment kanalının video-essay formatı — 8–12 dakikalık bölüm yapısı, oyun teknolojisi/tasarım iddialarında kanıt dili, görsel anlatım notları ve Gaming G2 onay ölçütleri. scriptwriter (Gaming) ve Gaming eleştirmenleri kullanır.
---

# gaming-video-essay

Sahibi: **scriptwriter** (Gaming). Eleştirmenler G2 ölçütlerine bakmak için okur. Genel yazım kuralları `scriptwriting` skill'indedir.

## Format
- Tam video: **8–12 dakika** (~1200–1800 kelime @150 wpm).
- 60 saniyelik pilot/demo formatı yoktur (kullanıcı, 2026-11-25; açık karar 20). İlk video dahil her video 8–12 dakikadır.
- Ton: sinematik, eğlenceli ve meraklı. Süsleme ve superlatif **anlatıcının görüşü olarak** serbesttir (kullanıcı, 2026-11-25); olgu gibi sunulan iddia ise yine ledger'a bağlıdır.

## Kalıcı kullanıcı kuralları (2026-11-25)
- **Oyun görüntüsü yorumlanmaz.** Kayıtlar sessiz arka plan B-roll'dur; senaryo klipte ne olduğunu sahne sahne anlatmaz (kullanıcı ayrıca isterse hariç). Kayda atıf gerekirse "in this gameplay video" denir.
- **Tüm video sesleri kapalıdır**; üstte kullanıcının anlatımı vardır.
- **Oyuncu anları:** her biri tek kaynaklı cümle, paylaşım iddiası olarak ("One player posted…"); ekranda "u/<kullanıcı> · r/<topluluk> · <tarih>". Tek klip oyun sistemi diye anlatılmaz. Kullanıcının gönderiyi doğrulaması yeterli kanıttır.
- **Buton etiketleri seslendirilmez.**
- **Bölüm kartı başlıkları** senaryoya yazılmaz; yönetmenlik aşamasında konuya dönük olarak yazılır (creative-direction).
- Görsel sistem: Retro Cinematic (marka kararı Faz 3'te kesinleşir; senaryo yalnız `[VISUAL: …]` notu bırakır).

## Tam video bölüm yapısı (varsayılan)
| § | Bölüm | Süre | Amaç |
|---|---|---|---|
| 1 | Cold open | 0:00–0:30 | Somut bir an + çözülmemiş soru |
| 2 | Bağlam | ~1 dk | İzleyicinin bilmesi gereken asgari arka plan |
| 3 | Tez | ~30 sn | Videonun savunduğu tek cümle |
| 4–6 | Kanıt bölümleri | 5–7 dk | Her biri bir alt soru; her biri bir döngü kapatıp yenisini açar |
| 7 | Karşı görüş | ~1 dk | En güçlü itiraz, dürüstçe |
| 8 | Sonuç | ~1 dk | Tezin geri çağrılması + yeni bakış |

Yapı gerekçeyle değiştirilebilir (`story-analysis.md`'de yazılır).

## Kanıt dili (oyun teknolojisi ve tasarım)
- Ekranda görülen davranış = **OBSERVED**; "nasıl yapıldığı" geliştirici kaynağı yoksa INTERPRETATION ya da SPECULATION olarak sunulur ("It looks like…", "One explanation is…").
- Patent, iş ilanı, mod dosyası ya da veri madenciliği uygulama kanıtı değildir; ancak öyle sunulursa (ör. "a patent suggests…") ve ledger'da etiketlenmişse kullanılır.
- Geleneksel NPC/AI davranışı kanıtsız "generative AI" diye adlandırılmaz.
- Çıkış tarihi, satış rakamı, bütçe gibi zamana duyarlı bilgiler ledger'daki `checked_at` ile kullanılır.

## Görsel anlatım
- Her bölümde en az bir `[VISUAL: …]` notu: ne gösterilecek ve **neden** (iddiayı mı gösteriyor, atmosfer mi).
- Görüntüleri kullanıcı hazırlar ve hak sorumluluğu kullanıcıdadır (açık karar 21). Senaryo ve incelemeler hak uyarısı yazmaz; manifest işlemi Faz 4'tedir.
- Görüntüsü bulunamayacak bir anlatı, metinle/hareketli grafikle anlatılacak şekilde yazılır (`[VISUAL: motion graphic — …]`).

## Gaming G2 onay ölçütleri (PROMPT §6.3)
Kullanıcı G2'yi şu dört soru "evet" iken verir; EP sentezi her biri için durum yazar:
1. **Tez savunulabilir mi, açılış güçlü mü, ilerleme tutarlı mı?**
2. **Kanıt yeterli mi; çözülmemiş CRITICAL olgu sorunu yok mu?**
3. **Görsel anlatım anlamlı mı** (görüntü yalnız süs değil)?
4. **Sonuç tatmin edici mi; çözülmemiş CRITICAL anlatı zayıflığı yok mu?**
