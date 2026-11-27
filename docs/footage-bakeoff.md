# Footage bake-off (iyileştirme turu 1, 2026-11-27)

`cs footage` tasarımından önce yapılan ölçüm. Kaynak: GTA 6 pilotunun `S40` kaydı (kullanıcının verdiği 1 saatlik çekim, sha256 `fb95cdb678fc…`), **1470–1950 sn** dilimi (8 dk). Doğruluk ölçütü pilotta elle seçilip kullanılan 16 S40 aralığı (`edit-plan.json`). Bütün sayılar [çalıştırıldı].

## Örnekleme ve kod ölçümleri
| | Sonuç |
|---|---|
| Tek ffmpeg geçişi (scdet + 3×3 sayfa + 160×90 gri) | 8 dk kaynak: 44.7 sn (bake-off), 38.8–46.8 sn (`cs footage index`). 1 saat için ≈ 5–6 dk. |
| Kare | 2 sn'de bir → 240 kare, 27 sayfa (3×3) ya da 15 sayfa (4×4) |
| Sahne kesmesi (`scdet` eşik 8) | 101 |
| Mini harita sezgisi (sol alt kutu − komşu kutular) | mini haritalı kareler 70–197, temiz kareler ≤ 7; menü/HDR ekranları negatif. Eşik **60**: 94/240 kare. |

## Scout karşılaştırması (aynı 6 çekim satırı)
| | Sonnet, 3×3 | Haiku, 4×4 |
|---|---|---|
| Okunan sayfa | 27 | 15 |
| Parça | 62, boşluksuz | 82, boşluksuz |
| Süre | ~215 sn | ~139 sn |
| Mini harita etiketi ↔ kod sezgisi (eşik 100): tp/fp/fn/tn | 91/0/5/144 | 91/0/6/143 |
| Pilot seçimiyle örtüşen ilk aday | 5/6 satır | 4/6 (Q3/Q4 zayıf; Q4 s24'ü kaçırdı) |

Sonnet'in 5 "kaçırması"nın 3'ü (f61–63) sezgi skoru 70–84 olan, scout'un da mini haritalı dediği karelerdir. Eşik 100 → 60 inince bunlar uyuşur. Kalan 2'si (f65, f171) negatif skorlu menü kareleridir; bunlar scout'un `ui_overlay` alanında kalır.

## `cs footage match` sonucu (sonnet çıktısı, son puan formülüyle)
| Satır | 1. aday (sn) | Pilot seçimi |
|---|---|---|
| Q1 | 1537.0–1542.0 | s58 1540–1552.04 |
| Q2 | 1547.8–1555.3 | s05 1549.4–1559.98 |
| Q3 | 1822.0–1830.0 (mini haritalı) | s27 1821.3–1827.52 |
| Q4 | 1859.9–1870.0 (mini haritalı) | s24 1861–1870.28 |
| Q5 | 1555.3–1559.4 | s05 |
| Q6 | 1507.4–1510.9 (puan 5) | dilimde uygun yaya kalabalığı yok |

İlk formül (−4 × HUD oranı −1) Q3'te pilotta kullanılan s27'yi puanı 5 olan temiz bir adayın altına itti. Öncelik "anlam > temiz kare" olduğu için ceza −2 × oran'a indirildi. Ek −1 yalnız kodun ölçmediği bindirmeye uygulanır.

## Kararlar
- **Varsayılan 3×3 + sonnet.** Haiku daha hızlı, ama mini haritalı sahnelerde anlam isabeti düştü. Hız, kaynağı 8–10 dk'lık aralıklara bölüp paralel scout çalıştırarak kazanılır.
- **HUD kodla ölçülür** (eşik 60). Scout'un etiketi menü ve görev metni gibi kodun görmediği bindirmeler için kalır.
- **Model saniye yazmaz.** Kare kimliğini kod saniyeye çevirir ve sınırları ±2 sn içindeki kesmeye oturtur.

## Süreç notu
Bake-off'ta `footage-scout` ajan türü henüz yüklü değildi (dosya o oturumda yazıldı). İki scout general-purpose ajan olarak çalıştı. Guard, repo yoluna yazmalarını engelledi ve çıktılar oturum scratchpad'ine yazıldı; repoya ajan yazımı olmadı. Pilotun `state.json` kaydındaki `footage-scout: rejected (1 ihlal)` satırı, snapshot ile audit arasında EP'nin kendi yazdığı `tools/src/footage.ts` dosyasıdır; ajan ihlali değildir. Sonraki oturumlarda `footage-scout` kendi türüyle çağrılır ve `AGENT_WRITES` yolu (`footage/scout/**`) geçerli olur.
