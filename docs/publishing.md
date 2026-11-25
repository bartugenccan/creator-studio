# Yayın (aşama 21–23)

Durum: **taslak, Faz 6 öncesi.** Uploader (`cs publish`) henüz yok. Bu belge plan §11'deki açık karar 3'ün (a) seçeneğidir: yayın kuralları ayrı bir skill'de değil burada, [CLAUDE.md](../CLAUDE.md) "Yayın gizlilik kuralı" bölümünde ve uploader kodunda tutulur. `produce` skill'i PUBLISHING aşamasında bu belgeye bağlanır (skill sayısı 13 kalır).

Çelişki olursa CLAUDE.md'deki "Yayın gizlilik kuralı" geçerlidir; bu belge onu tekrar etmez, uygulamasını tarif eder.

## Kararlar (2026-11-25)
Üç karar kullanıcının yetki devriyle EP tarafından seçildi ("hangisi mantıklıysa"). Kullanıcı istediği an değiştirebilir.

| # | Karar | Seçim | Gerekçe |
|---|---|---|---|
| 1 | Unlisted yayın `published` sayılır mı? | **Hayır.** `publish_status = uploaded_unlisted`, vault durumu `in-production` kalır | Unlisted video kanalda görünmez ve kitleye ulaşmaz; `published` yalnız `public` doğrulanınca yazılır |
| 2 | G5'i kim çalıştırır? | **Yalnız kullanıcı**, kendi terminalinde ya da `!` önekiyle: `cs gate approve G5 <paket-kodu>` | Alternatif (izin penceresi) daha zayıftır. Hook ve `.claude/settings.json` bu komutu Claude için zaten reddeder |
| 3 | `publishing` skill'i olacak mı? | **Hayır**, seçenek (a): bu belge | Planın 13 skill sınırı ve "yeni skill ekleme" talimatı |

## Akış (Faz 6'da uygulanacak)
1. **Aşama 21:** `cs export-final` → `render/final.mp4` (G4 önizlemesiyle aynı hash), `cs captions` → `captions.srt`, `cs manifest attribution` → atıf bloğu.
2. **Aşama 22:** `cs publish <id> --preview` yayın paketini (`publish-package.md`: başlık, açıklama + atıf, etiketler, thumbnail, altyazı, hedef görünürlük, zaman) ve paket kodunu hash'lere bağlı olarak üretir. G5'siz yalnız bu çalışır.
3. Kullanıcı paketi inceler ve G5'i kendisi verir.
4. Yükleme: `videos.insert` her zaman `privacyStatus: private`. Ardından `videos.list part=status,processingDetails` ile doğrulama.
5. Yayına alma: CLAUDE.md "Yayın gizlilik kuralı" 2–4. maddelerindeki koşulların hepsi sağlanınca ayrı `videos.update`.
6. **Aşama 23:** `publish_status = published` API ile doğrulanınca vault notu `published` olur (`published_at`, `youtube_url`, `video_id`).

Hata, belirsizlik ya da uyuşmazlık durumunda video `private` kalır; hiçbir hata yolu görünürlüğü artırmaz. `fixtures/` prodüksiyonlarında yayına alma adımı kapalıdır.

## Henüz yapılmayanlar
- OAuth istemcisi, token saklama (`.cs-local/`), upload journal, uploader ve sahte transport ile testler (Faz 6).
- Canlı API çağrısı yapılmadı.
