---
production: gaming-gta6-living-world-001
channel: gaming-entertainment
written_by: gameplay-researcher
written_at: 2026-11-25
stage: 11 (shot list)
inputs: shot-list.csv, storyboard.md, director-notes.md, editorial-decisions.md (Yönetmenlik kararları), gameplay-observations.md
note: asset-manifest.csv bu turda yazılmadı (aşama 14). Web araması ve dosya açma yapılmadı; ölçümler EP'nin ffprobe sonucudur. Hak durumu açık karar 21 kapsamında kullanıcıdadır; bu plan hak değerlendirmesi içermez.
---

# Footage plan

## Özet
- Shot sayısı 108: 38 `clip`, 68 `own` (üretilir, Remotion), 2 `color` (SH085, SH090; üretilir, renk).
- `needs_external: yes` satırı yok. Tüm dış görüntü kullanıcı dosyası (aşağıdaki envanter).
- 38 clip shot'ının 38'i eşlendi. "Yedeğe düşer" (aday yok): 0. Koşullu yedekler son bölümde.

## Dosya envanteri (önerilen asset_id)
| asset_id | Dosya (MEDIA_DIR\gameplay-videos\GTA VI\ altı, JPG'ler hariç) | Ölçüm | Kullanıldığı shot'lar |
|---|---|---|---|
| S40 | Gta 6 Free To Use Gameplay No Copyright ... #3 [ez-k5ZhOpx4].mp4 | 1920x1080 60 fps, ~3729,5 sn | 21 shot |
| N1 | random-npc-interaction.mp4 | 1920x1080 60 fps, 55,01 sn | SH052 |
| N2 | random-npc-interaction-2.mp4 | 1920x1080 60 fps, 55,01 sn | SH073 (isteğe bağlı) |
| SCOPE | scary easter egg when aiming at far away peds ... [rdm0jctr1p2i1].mp4 | 1920x1080 30 fps, 61,07 sn | SH003, SH005, SH066, SH095 |
| BAR | This NPC that I beat up earlier in the day ... [1ug0abawoe3i1].mp4 | 1920x1080 30 fps, 20,57 sn | SH026, SH086, SH088, SH089 |
| ART_COVER | Official_Cover_Art_landscape.jpg | resmi görsel, 3840x2160 | SH006, SH106 |
| ART_ROOFTOP | Jason_Lucia_Rooftop_With_Logos_landscape.jpg | resmi görsel, 3840x2160 | SH031, SH033, SH037, SH039, SH042 |

Not: S40 yolu `gameplay-videos\GTA VI\` altında (açık soru 10 kapandı). Hepsi 16:9, yan çubuk gerekmez. S40 yaklaşık 62 dk; aşağıdaki tüm aralıklar dosya süresinin içinde.

## S40 aralıkları ve gözlem tutarlılığı (gameplay-observations.md)
| Aralık | Gözlem dosyasındaki durum | Kullanım |
|---|---|---|
| 24:35–25:55 | "En temiz B-roll": otomatik sürüş, sinematik kamera, mini harita yok, gün batımı trafiği. 23:45–24:35 ayarlar ekranı, dışarıda kalır | §2, §5, §6 başı, §8 |
| 25:55–26:40 | Sürüş, trafik, ~26:15 polis SUV (yalnız varlık). 26:45'te tamirci diyaloğu başlar; çıkış 26:40'tan önce. Kullanıcı aralığı 25:30–26:40 | §6 (SH058) |
| 31:00–31:24 | Pembe alacakaranlıkta ana yol. **Mini harita görünüyor.** 31:24–31:36 ayarlar menüsü, dışarıda kalır | §3, §7 |
| 8:20–8:30 | Kullanıcı "kullanılabilir" dedi (bank NPC diyaloğunun sonu ile büfeye varış arası). 8:29'da büfe satın alma ve NPC-NPC sohbeti başlıyor | SH043 |

## Çekim başına plan

### SCOPE (dürbün klibi) — 61,07 sn, 30 fps
Klip sessiz B-roll; içeriği anlatıya bağlanmaz, yorumlanmaz. Aşağıdaki aralıklar kareye bakılarak seçilmedi [belirsiz]; EP karede doğrular. Klip 30 fps; render 60 fps tuvalde kare tekrarı olur.

| Shot | İhtiyaç | Aday | Önerilen aralık (kaynak sn) |
|---|---|---|---|
| SH003 | S01, tam kare, letterbox yok, ilk kare | SCOPE | 0:00–0:31 (cold open ~31 sn; SH005 ile kesmesiz tek parça) |
| SH005 | S02, SH003'ün devamı | SCOPE | SH003 ile aynı parça (0:00–0:31 içinde); parçalanmaz |
| SH066 | S38, ~3–4 sn, tam kare | SCOPE | öneri 0:31–0:35 (cold open'da kullanılmayan kısım). Alternatif: 0:00–0:31 içinden 3–4 sn; EP seçer |
| SH095 | S53, tek donmuş kare | SCOPE | tek kare, öneri 0:35–0:61 arasından EP seçer. Kare aralığı HUD/yazı içermemeli (aşağı bak) |

En iyi aday: SCOPE (hepsi). Yedek zaten shot-list'te: `own` kaynak kartı.
Risk: klip bir Reddit kaydı; karede kullanıcı arayüzü, altyazı ya da yazı olup olmadığı görülmedi [belirsiz]. EP SH003 ilk karesini, SH066 ve SH095 seçimini izleyerek kontrol eder.

### BAR — 20,57 sn, 30 fps
| Shot | İhtiyaç | Aday | Önerilen aralık |
|---|---|---|---|
| SH026 | S15, ~1 sn flaş, tam kare, vurgu yok | BAR | 0:00–0:01 (ya da EP'nin seçtiği 1 sn) |
| SH086 | S47, "21 sn baştan" | BAR | 0:00–20,57 (tüm dosya). **Shot-list "21 sn" diyor, dosya 20,57 sn: ~0,4 sn fark; sorun yok, tüm dosya yeterli** |
| SH088 | S48, devam, ~"Rockstar hasn't said" civarında biter | BAR | SH086'nın devamı (tek akış) |
| SH089 | S48, son kare dondurulur ~13–14 sn | BAR | son kare (~20,5 sn); dondurma montajda (`cs render` henüz yazılmadı) |

Süre notu: BAR anlatıya yetmez. Klip 20,57 sn, §7 bar bölümü ~34 sn; fark ~13–14 sn dondurma ile kapanır (senaryo tasarımı). EP uzun bulursa director-notes alternatifi: dondurma ~6 sn + `color` siyah. En iyi aday: BAR; dondurma yedeği `own` kaynak kartı.

### N1 / N2
| Shot | İhtiyaç | Aday | Önerilen aralık |
|---|---|---|---|
| SH052 | S29, letterbox, ~15 sn | N1 | 0:00–0:15 (dosya 55 sn, aralık içinde). Yedek: S40 25:15–25:55 ya da `own` daktilo kartı |
| SH073 | S41, isteğe bağlı, ilk ~6–8 sn | N2 | 0:00–0:08 (shot-list 0:00–0:10 sınırı; önerilen kullanım ilk 6–8 sn). Küfürlü altyazı kullanıcı kararıyla kırpılır/bulanıklaştırılır; letterbox alt çubuğu (138 px) altyazıyı örtüyorsa ek işlem gerekmeyebilir, kare doğrulanır |

Risk (director-notes): N2, Hynd satırının altında "örnek" gibi okunabilir; ilk ~6–8 sn ve sonra tam kare karta kesme ile azaltılır. EP risk görürse N2 kullanılmaz, yedek `own` Hynd kartı hazır.

### Resmi görseller
- SH006: ART_COVER, push-in, letterbox 2.39:1 (3840x2160 kaynaktan kırpılır; kompozisyonun üst/alt 138 px'te önemli öğe kaybı olup olmadığı karede bakılır) [belirsiz].
- SH106 (S57, "Red Dead 2 set the bar", son anlatım satırı): ART_COVER, letterbox, yavaş push-in, çıta çizgisinin üstünde tamamlanır. Aday: ART_COVER (SH006 ile aynı dosya, aynı kırpma notu). Yedek: `color` #0A0A0A + aynı kart ve çizgi. Atıf: "Official artwork · Rockstar Games".
- SH031, SH033, SH037, SH039, SH042: ART_ROOFTOP; push-in, defocus, pull-back montajda. Aynı kaynak letterbox'ta; Jason ve Lucia'nın kadrajdan kesilmemesi karede doğrulanır [belirsiz].
- Atıf: "Official artwork · Rockstar Games" (kullanıcı kararı).

### S40 clip shot'ları (21 adet)
Tek kaynak S40; yedek hepsinde shot-list'teki `own`/`color`. Aralıklar storyboard/shot-list'ten; "devam" satırları bir önceki shot'ın kaldığı yerden akar.

| Shot | Sahne | Önerilen aralık | Not |
|---|---|---|---|
| SH010 | S05 | 24:35'ten | S05–S12 boyunca akar; S10'da tam kare karta kesilip geri döner |
| SH012 | S06 | devam (24:35–25:15 içinde) | |
| SH014 | S07 | devam | |
| SH016 | S08 | devam | kart yok, yalnız altyazı |
| SH017 | S09 | devam | |
| SH020 | S11 | devam (24:35–25:15 içinde) | |
| SH022 | S12 | biter 25:15 | §2 anlatımı ~54 sn, S40 aralığı 40 sn: kalan ~9 sn için döngü ya da 25:25'e uzatma (EP seçer; 25:25 hâlâ 25:55 içinde, yazı/HUD riski yok) |
| SH024 | S14 | 31:00–31:24 | defocus; **mini harita görünür** |
| SH025 | S15 | 31:00–31:24 devam / döngü | aynı |
| SH043 | S24 | 8:20–8:30 (~4 sn) | öneri 8:21–8:25. 8:29'da büfe etkileşimi başlıyor; karede altyazı/etkileşim istemi varsa daralt. Yedek: ART_ROOFTOP geniş kadraj ya da `color` |
| SH045 | S26–S27 | 25:15–25:55 | |
| SH050 | S29 | 25:15–25:55 kalanı / döngü | |
| SH056 | S32 | 25:15–25:55 alt aralığı (döngü) | |
| SH058 | S34–S37 | 25:55–26:40, gerekirse döngü | **çıkış 26:40'tan önce** (26:45 tamirci diyaloğu, altyazılı) |
| SH077 | S44 | 31:00–31:24 | mini harita |
| SH079 | S45 | 31:00–31:24 devam / döngü | mini harita |
| SH082 | S46 | 31:00–31:24 döngüsü ya da 24:35–25:55 alt aralığı (EP seçer) | |
| SH084 | S47 | S46'dan devam | |
| SH097 | S54–S57 | 24:35–25:55 baştan, 5–8 sn'lik çekimlere bölünür | çıkış 26:15'ten önce (shot-list); S55'te zaman çizgisinden sonra devam |
| SH104 | S56 | 24:35–25:55 içinde, uzun sakin çekim 5–8 sn | |
| SH105 | S57 | SH097'den devam (24:35–25:55 içinde, çıkış 26:15'ten önce) | "So here's my verdict on the craft"; sessiz B-roll; başlık sorusu kartı yok. Yedek: `color` #0A0A0A |

Sayım: S40 asıl kaynak 21 shot; SCOPE 4; BAR 4; N1 1; N2 1; ART_COVER 2; ART_ROOFTOP 5 = 38 clip shot'ı.

Tekrar uyarısı: 24:35–25:55 (80 sn) ve 31:00–31:24 (24 sn) videonun toplam ~8,9 dk anlatımına yayıldığı için aynı kesitler birkaç kez döner. Bu director-notes'ta bilinen bir kısıt; yeni aralık eklemek isterseniz aday listesi aşağıda.

## Riskli aralıklar (HUD / altyazı / buton ipucu / içerik)
| Aralık | Risk | Kural |
|---|---|---|
| S40 8:20–8:30 | 7:57–8:14 bank NPC etkileşim menüsü (DEFUSE/PROVOKE/TOURIST) ve 8:29'dan itibaren büfe satın alma, NPC-NPC sohbeti (siyasi içerikli ses) | 8:20–8:28 içinde kal; karede etkileşim istemi/altyazı varsa daralt; ses zaten kapalı |
| S40 23:45–24:35 | ayarlar/duraklatma menüsü | kullanma |
| S40 24:35–25:55 | mini harita yok; HUD düşük, ama oyun içi bildirim çıkarsa karede kontrol | ana B-roll |
| S40 26:40 sonrası (26:45–30:15) | altyazılı tamirci diyaloğu, görev zincirine bağlı | kullanma; çıkış 26:40'tan önce |
| S40 31:00–31:24 | mini harita görünür (letterbox kısmını örter); 31:24–31:36 ayarlar menüsü | 31:24'ten önce çık |
| S40 36:15 sonrası | görev altyazıları, hedef metni, küfür, spoiler | hiçbir shot'ta kullanılmıyor; kullanma |
| S40 15:00–17:08, 18:19–20:50 | kavga/küfür; kaba radyo | kullanılmıyor |
| N2 0:00–0:10 | küfürlü ekran altyazısı | kırp/bulanıklaştır (kullanıcı kararı) |
| SCOPE ve BAR | Reddit kaydı; karede yazı/arayüz görülmedi [belirsiz] | EP seçilen karelerde kontrol eder |
| S40 kesim hassasiyeti | anahtar kare aralığı ortalama 4,4 sn, en fazla 5,5 sn; yeniden kodlamadan kesim hassas olmaz | SH043 (~4 sn) gibi kısa kesitler render'da yeniden kodlanır |

## Hiç aday bulunamayan çekimler
Yok: 38/38 clip shot'ı eşlendi, "yedeğe düşer" sayısı 0. Koşullu yedekler (dosya montaja girmezse) shot-list'in `fallback` sütunundadır; SH073 isteğe bağlıdır ve EP kullanmamayı seçerse zaten Hynd kartı tam kare gider.

## `own` ve `color` shot'ları
68 `own` (Remotion: kartlar, bölüm kartları, pano, sayaç, zaman çizgisi, atıf satırları, altyazı, grain) ve 2 `color` (SH085 ~2 sn #0A0A0A, SH090 son kararma): üretilir, dış görüntü gerekmez.

## Kullanıcıya sorular
1. **N1 kaynağı:** `random-npc-interaction.mp4` için kaynak (yükleyen/URL) kayıtlı değil. Nereden aldınız? Atıf satırı gösterilsin mi?
2. **S40, N1 ve N2 atıf satırı:** gösterilsin mi, metni ne olsun? (S40 yükleyicisi beyanınıza göre "Fox - No Copyright Gameplay", lisans metni atfı isteğe bağlı bırakıyor; N2 aynı dizinin başka bölümü.)
3. **SCOPE aralıkları:** cold open, S38 ve S53 aralıklarını klibi izleyip siz mi seçersiniz, yoksa önerilen 0:00–0:31 / 0:31–0:35 / 0:35–0:61 başlangıç noktalarını EP kareye bakarak mı kesinleştirsin?
4. **S40 §2 / §3 / §7 açığı:** kalan ~9 sn (§2) ve ~14 sn (§7) için döngü mü, yoksa 25:25'e uzatma ya da 24:35–25:55 içinden alt aralık mı?
5. **SH043 (8:20–8:30):** 8:21–8:25 kesiti kareye bakılarak onaylanacak; etkileşim istemi çıkarsa ART_ROOFTOP geniş kadrajda kalmak mı, `color` mu?
6. **Tekrar:** 24:35–25:55 çok sık dönüyor. İsterseniz başka serbest dolaşım kesitleri eklenebilir (gözlem dosyasındaki adaylar: 8:55–9:20 gündüz sokak/bisikletli, 31:36–32:24 alacakaranlık drift, 32:30–34:22 dükkânlar arası yürüyüş; sonuncusunda WAINK HUD ipucu var). Eklensin mi?
