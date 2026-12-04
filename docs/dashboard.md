# Yerel dashboard — ön hazırlık

Durum: **yalnız ön hazırlık** (kullanıcı, 2026-11-26). Dashboard pilot yayınlandıktan sonra yazılır; 2. video ondan üretilmesi hedeflenir.

## İlke
Dashboard yeni bir durum kaynağı değildir: mevcut dosyaları okur, işlemleri `cs` komutlarıyla yapar. Kapılar kullanıcı eylemi olarak kalır; G5'i yine kullanıcı kendisi çalıştırır.

Mevcut salt okunur karar panosu `cs board` ile açılır. `/api/data` aktif kanal listesini ortak kayıttan alır; Anime in Bits pilot kartı onaylı iç inceleme durumunu ve ayrı yayın durumunu gösterir.

## Okuyacağı kaynaklar
| Veri | Tek kaynak |
|---|---|
| Fikirler ve durumları | vault `icerik/fikirler/*.md` ([idea-schema.md](idea-schema.md)) |
| Prodüksiyon aşaması, kapılar, hash'ler | `productions/<channel>/<id>/state.json` |
| Kurgu ve bindirme planı | `edit-plan.json`, `overlay-plan.json` ([edit-plan.md](edit-plan.md)) |
| Görüntü hakları | `asset-manifest.csv` (`cs manifest validate`) |
| QC | `qc/measurements.json`, `qc-report.md` |
| Kanal medya kütüphanesi | `channels/<channel>/library.json` → `MEDIA_DIR/library/<channel>/` |
| Önizleme | `MEDIA_DIR/productions/<channel>/<id>/render/preview.mp4` |

## Açık sorular (dashboard yazılırken)
- Alt ajan çalıştırmalarını (snapshot → ajan → audit) dashboard nasıl tetikler: Claude Code oturumu üzerinden mi, Agent SDK ile mi.
- Kapı onaylarının arayüzde nasıl yapılacağı.
