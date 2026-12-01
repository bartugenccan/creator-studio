# Cost & Culture — yaratıcı denetim ve Costco açılış tretmanı (taslak, onay bekliyor)

> **Not (2026-12-01, [açık karar 28](architecture.md#açık-kararlar)):** `gaming-entertainment` ve `beat-explainers` kanalları repodan kaldırıldı. Bu belgede geçen Gaming / Short / GTA 6 bölümleri ve örnekleri tarihseldir, uygulanmaz. Aktif kanallar: `ai-product-building`, `cost-culture`.

Tarih: 2026-11-29 · Durum: **plan, uygulama yok.** Kod, render, commit yok. Onaydan sonra yalnız 10–15 sn'lik açılış yapılır.

## 0. Neye baktım, neye bakamadım
- **[çalıştırıldı]** `D:\creator-studio\review\cost-culture\p2b\motion\KitCompositionDemo.mp4` (13 sn, 1080×1920, 30 fps): 2 kare/sn kare sayfası çıkarıp inceledim. Videoyu **normal hızda izleyemiyorum**: easing, ritim ve ses uyumunu yalnız kare dizilerinden çıkarabiliyorum. Normal hız izlemesi kullanıcıda kalır.
- **[diskte]** Referans kütüphanesi `D:\creator-studio\research-refs\business-media\`: 14 kayıt (L11–L16 uzun videolar, A01–A11 AutoClip önizlemeleri). L12 (Benn) ve L13 (Business Insider *So Expensive*, Birkin) için ilk 60 sn'nin 1 kare/sn sayfalarına ve sahne kesim zamanlarına (`scdet_t10.txt`) baktım.
- **Kütüphanede Vox, Johnny Harris ve Ordinary Folk videosu yok.** MagnatesMedia yalnız aday listesinde (`candidates.csv` L05, L06, S02–S04) ve durumu `metadata-only`, çünkü Claude/`cs` YouTube'dan indirmez. Bu dört kanalın hiçbir sahnesini görmedim. Onlar için **zaman damgası vermiyorum**; hafızadan zaman damgası uydurmak kanıt kuralına aykırı olur. Ne gerektiği §3.3'te.

## 1. P2b demosunda görülenler (kare sayfasından)
| Zaman | Gözlem | Sorun |
|---|---|---|
| 0:00–4:00 | Fiyat etiketi + Blender bardak, bokeh arka plan. Etiket ve bardak 3,5 sn yerinden kıpırdamıyor; yalnız altyazı değişiyor | Kamera yok, hareket yok, bakış bir yere yönlenmiyor. Bardağın gölgesi ya da zemin teması yok, "yapıştırılmış" duruyor |
| 0:00–13:00 | Üç sahne boyunca aynı bokeh plakası | Sahneler mekân, ölçek ya da ışık değiştirmiyor; arka plan hikâye anlatmıyor, dekor |
| ~4:00 | Kesme: kare neredeyse boş, yalnız küçük "What's inside" | Geçişin yarattığı boşluk; önceki sahneden hiçbir öğe devam etmiyor |
| 4:30–8:30 | Başlık + bardak karenin üst %30'unda, alt %70 boş | 9:16'da kompozisyon yok; ana nesne küçük |
| ~8:30 | Başlık bloğu karenin ortasına sıçrıyor, altyazı konumu değişiyor | Göz takibi kopuyor (görsel süreklilik yok) |
| 8:30–13:00 | Yalnız metin ("There's more to the price.") | Görsel kanıt yok; son sahne animasyonlu yazıdan ibaret |

Yani testler (yerleşim sondası, determinizm) geçiyor ama ölçtükleri şey **kararlılık**, kalite değil.

## 2. Kök nedenler
1. **Kit önce, sahne sonra.** P2b aşağıdan yukarı kuruldu: her blok (`PriceTag`, `DepthHeadline`, `SerifEmphasis`…) kendi girişini ve çıkışını tek bir küresel eğriyle (`motion.ts`: `prog` = tek ease-out, `M.enter_frames` / `M.exit_frames`) yapıyor. "Sahne koreografisi" diye bir kavram yok: bloklar arası zamanlama, ortak kamera ve sahneler arası geçiş tanımlanmamış. Medyadaki tek kamera hareketi `push` (varsayılan %4 ölçek).
2. **Yönetmenlik standardı bileşen seçtiriyor, hareket tasarlatmıyor.** `creative-direction` storyboard alanları (Görüntü / Kamera / Grafik / Geçiş) tek satırlık serbest metin. Katman (ön/orta/arka plan), vuruş kare ofsetleri, eğri, bekleme, geçiş girdisi/çıktısı yok. `creative-director` Gaming için yazılmış ve grafikleri "katalogdan `kind` + `data`" diye tarif ediyor: ajan kompozisyon değil bileşen seçiyor.
3. **Görsel varlık sorumluluğu boşta.** Gaming dışı kanalda görsel kaynak ve brief rolü yok (`gameplay-researcher` yalnız Gaming). Varlık brief'i (konu, kadraj, açı, ışık, çözünürlük, katman ayrımı, hak) hiçbir belgede istenmiyor. Sonuç: Blender örnek bardak + genel bokeh.
4. **Uygulayıcıya sıfat gidiyor.** `motion-graphics` "yalnız storyboard'daki bileşenler, ek efekt yok" kuralıyla çalışıyor; storyboard'da koreografi olmadığından çıktı mekanik oluyor. Ayrıca bu ajanın yazma yolları `remotion/src/cost-culture/` klasörünü kapsamıyor.
5. **QC yalnız teknik ölçüyor.** `quality-control` + `video-quality-control`: ffprobe, siyah kare, sessizlik, loudness. Görsel yargıyı açıkça kullanıcıya bırakıyor ve puanlama yok. P2b'nin kabul ölçütleri de yerleşim kararlılığı ve determinizmdi. Sistem yanlış hedefe göre optimize edildi.
6. **Ses resme bağlı değil.** `sound-designer` ipuçlarını yalnız kelime indeksine bağlıyor; görsel vuruşlara (iniş, kesme, maske) bağlanma alanı yok.
7. **Referans analizi hareketi göremiyor.** Kütüphane araçları konuşma temposu, kesim sıklığı ve loudness ölçüyor; 1 kare/sn sayfalar easing ve geçişleri göstermiyor. İstenen dört referansın hiçbiri diskte yok.

## 3. Referanslar
### 3.1 Kütüphanedeki referanslardan (gerçekten bakılan)
**L13 — Business Insider *So Expensive*, Birkin** [diskte, 1 kare/sn + scdet]
- 0:00–0:13: gerçek ürün görüntüsü kareyi dolduruyor. Kesimler 3,0 · 4,6 · 7,1 · 8,6 · 9,9 · 11,8 sn'de, yani her çekim 1,5–2,5 sn. Bilgi tek tip.
- 0:07–0:12: fiyat etiketi ("40k", "500k") **nesnenin kendisine iliştirilmiş**, eğimi nesneye göre ayarlı. Grafik, belgesel görüntüyü örtmüyor; onu işaret ediyor. **Aktarılabilir ilke:** sayı, kanıt olan nesnenin üstünde/yanında doğar.
- 0:14–0:19: arşiv klibi çizilmiş bir TV çerçevesinin içinde, yani maskeli çerçeve. Dış görüntü ile kanalın grafik dili bu çerçevede birleşiyor.
- 0:40–0:44: fotoğraf çerçevesinden yüze, oradan göze itiliş ve gözün içinden sonraki sahneye geçiş (zoom-through). **İlke:** geçişi, iki sahneyi bağlayan bir nesne motive ediyor.
- Aktarılmayacak: renkli tebeşir tahtası, el yazısı etiketler, pembe çerçeveler (BI kimliği).

**L12 — Benn, *Economics of Owning a Luxury Empire*** [diskte]
- İlk 60 sn: her cümle tek bir görsel metafor (çatlayan çanta "Dangerously incomplete", kilit deliğinde göz, çarklar). Her görsel ~2–3 sn ortada duruyor, metin en fazla bir alt satır. **İlke:** her vuruşta tek fikir ve o fikri yazı değil nesne taşır. İllüstrasyon stili bizim kanala aktarılmaz.

### 3.2 İstenen dört referanstan aktarılacak ilkeler [belirsiz, görüntü görülmedi]
Bunlar genel bilgi, sahne analizi değil. Kanıt değildir:
- Vox: kâğıt/doku katmanları, belge ve haritanın üstünde vurgulayıcıyla açıklama.
- MagnatesMedia: sinematik arşiv fotoğrafı + ağır itiliş + müzik vuruşuna kesme.
- Johnny Harris: ekran yazısı yerine fiziksel kanıt (belge, harita) ve kamera hareketiyle veri.
- Ordinary Folk: ortak kamera altında koreografi, eşleşen kesmeler, öğelerin sahneler arası devam etmesi.

### 3.3 Gerçek analiz için gereken
Kullanıcı her kanaldan 1–2 videoyu (tercihen 1–3 dk'lık bölüm) kendisi `research-refs\business-media\inbox\` klasörüne koyar. Kullanım yalnız analiz, yayın yok. Sonra EP mevcut `_tools` ile kayda alır; geçiş bölgelerinden **her kareyi** (1 kare/sn değil) şerit hâlinde çıkarır ve gerçek zaman damgalı analizi bu belgeye ekler. Bu yapılmadan §3.2 kanıt sayılmaz.

## 4. Ajan ve skill önerileri (yeni ajan yok)
| Dosya | Değişiklik |
|---|---|
| `.claude/skills/creative-direction/SKILL.md` | storyboard'a iki zorunlu ek: **koreografi tablosu** (çekim başına katmanlar ön/orta/arka, kamera, vuruşlar = kelime indeksi + kare ofseti, eğri token'ı, bekleme, geçiş giriş/çıkış, ses vuruşu, hareketin gerekçesi) ve **asset-brief** (konu, kadraj, açı, ışık, doku, arka plan, renk ilişkisi, ekran konumu, çözünürlük, katman ayrımı, hareket, kaynak/hak). Kural: önce kompozisyon, sonra blok seçimi; kitte karşılığı olmayan hareket "KİT DIŞI" diye işaretlenir |
| `.claude/agents/creative-director.md` | Cost & Culture belgelerini (`CHANNEL.md`, `BRANDING.md`, `SCENE_KIT.md`) okur; asset-brief'i de yazar (görsel varlık sorumluluğu burada, yeni ajan yok); üretilmiş görüntü belgesel kanıt olarak kullanılamaz |
| `.claude/agents/motion-graphics.md` | yazma yoluna `remotion/src/cost-culture/productions/<id>/**` eklenir; koreografi tablosunu kare kare uygular, sapmaları teslimde listeler; tabloda olmayan hareket eklemez ama tablodaki bir hareketi de "efekt" sayıp atlamaz |
| `.claude/agents/sound-designer.md` + `sound-design` | ipucu kelime indeksine **ya da** koreografi vuruş kimliğine (`beat_id`) bağlanabilir; iniş/kesme/maske vuruşu ±1 kare |
| `.claude/agents/quality-control.md` + `video-quality-control` | ölçümlere ek **görsel inceleme**: geçiş bölgelerinin tam kare şeritleri + 4 kare/sn sayfası; §7 rubriği 1–5 puanla; "normal hızda izlenmedi" beyanı zorunlu; teknik testler görsel puanı yükseltemez; 2 puan alan tek satır bile = RED |

## 5. Costco açılış tretmanı (≈14 sn, 9:16)
### 5.1 Konsept
**"Her şey hareket eder, fiyat etmez."** Açılıştaki tek sabit öğe fiyattır. Kamera, yıllar ve sahne değişir; `$1.50` kartı ekranda yerinden oynamaz. Hikâye, kurucunun o fiyatı korumak için verdiği sert cevaptır. Hareketin anlamı da budur: dünya akar, fiyat kilitli kalır.

### 5.2 Anlatım taslağı (kullanıcının sesi; G2 senaryosu değildir) — 39 kelime, ~14 sn
> Costco has sold this hot dog and soda for a dollar fifty since 1985. When an executive asked founder Jim Sinegal to raise it, he said: "If you raise the effing hot dog, I will kill you. Figure it out."

### 5.3 İddialar (araştırma ajanı birincil kaynakla doğrulamadan G2 yok)
| ID | İddia | Durum |
|---|---|---|
| C-001 | Combo $1.50, 1985'ten beri | [web] NPR 2024, Fortune; bazı kaynaklar 1984 diyor → birincil (Costco) gerekli; doğrulanmazsa "since the mid-1980s" |
| C-002 | Fiyat bugün hâlâ $1.50 | [web] CFO Millerchip, Mayıs 2024 çağrısı: "the $1.50 hot dog price is safe" (ABC7); 2026 durumu doğrulanmalı (Spokesman, Mart 2026) |
| C-003 | Sinegal'in cevabı (Jelinek'in anlatımı) | [web] Jelinek, 2018, 425 Business röportajı (Fortune/Yahoo aktarımı); ekranda "as Jelinek recalled" künyesi; birincil röportaj bulunmalı. Jelinek o sırada CEO değildi → "an executive" |

### 5.4 Storyboard ve koreografi (30 fps; kareler yaklaşık, kesin zaman words.json'dan)
**Katman sözleşmesi:** arka = gerçek fotoğraf/video plakası · orta = ürün (aynı fotoğraf, maskeyle ayrılmış katman) · ön = fiyat kartı ve tipografi. Aynı anda en fazla iki hareketli grup.

**S1 · 0–75 (0,0–2,5 sn) — "Costco has sold this hot dog and soda for a dollar fifty"**
- Görüntü: gerçek combo fotoğrafı/videosu; alçak 3/4 açı, sosisli ön planda keskin, food court arkada bulanık. Ürün kare genişliğinin ≥%70'i, ortanın biraz altında.
- Kamera: 0–75 boyunca sürekli itiliş 1,00 → 1,07, `easeInOut (0.45,0,0.55,1)`. Arka plaka %60 hızla kayar (parallax 2 katman).
- Vuruş B1 "dollar fifty" (~f42): fiyat kartı alttan girer. Kart 3 kare 6 px aşağı çöker (hazırlık), 9 karede yerine iner `(0.2,0.9,0.3,1)`, %3 aşar, 6 karede oturur. Gölge kartla birlikte küçülüp keskinleşir (ikincil hareket, ışık yönü fotoğrafla aynı). Plex Mono `$1.50`, son hane lime değil; lime yalnız kartın alt çizgisi.
- Bekleme: f51–75 kart sabit.
- Ses: food court oda tonu −30 dB; B1'de tek kasa "ka-chunk" vuruşu, ±1 kare.

**S2 · 75–120 (2,5–4,0 sn) — "since 1985."**
- Fiyat kartı **ekranda sabit kalır** (dönüm noktası). Arkada plaka, 12 kare maskeli silmeyle (kartın kenarından başlayan dikey wipe) ikinci gerçek görüntüye geçer: menü panosu/fiyat görüntüsü.
- Kartın üstünde yıl sayacı `2026 → 1985` geriye doğru döner. Rakamlar 24 kare, `easeInOut`; dönerken 2 kopya opaklık izi (deterministik bulanıklık). "1985"te 4 kare aşıp oturur. Anlam: yıllar geri sarılıyor, fiyat oynamıyor.
- Ses: sayaçta yumuşak mekanik tıkırtı (yavaşlayarak), oturuşta keser.

**S3 · 120–225 (4,0–7,5 sn) — "When an executive asked founder Jim Sinegal to raise it, he said:"**
- Kamera geri çekilir 1,07 → 0,92, 30 kare `easeInOut`; fiyat kartı aynı kamerayla küçülür ve sol üste yerleşir (artık kicker). Kesme yok, aynı uzay.
- Orta/sağda belge düzeni: Sinegal'in **gerçek ve lisanslı** portresi (varsa) ya da yalnız tipografik isim plakası "JIM SINEGAL · Costco co-founder" (Instrument Serif). Plaka maskeyle soldan sağa açılır, 10 kare, "Jim Sinegal" kelimesine bağlı.
- "raise it" (~f190): kartın üstünde ince bir ok yukarı doğru hazırlanır (çizilir), ama **kart hareket etmez**. Gerilim: tehdit edilen fiyat.
- Bekleme f205–225; müzik altta, sessizliğe doğru 300 ms fade.

**S4 · 225–375 (7,5–12,5 sn) — alıntı**
- f225: düz kesme, ink zemin. Önceki 8 kare müzik tamamen kesilir; "If you raise…" sessizlikte başlar (kesmenin gerekçesi bu).
- Alıntı Instrument Serif, büyük, sol hizalı, 3 satır. Satırlar kelime zamanına bağlı, yalnız opaklık + 12 px yukarı, 8 kare. Satır kırılması ilk kareden sabit (`StableText`).
- "effing" ekranda olduğu gibi yazılır. "kill you" kırmızı değil (kırmızı yalnız negatif veri). Vurgu "Figure it out." satırında: lime alt çizgi, f~350'de soldan 10 karede çizilir.
- Künye (SourceStamp): "Craig Jelinek's recollection · 425 Business, 2018 · C-003", sol alt, Shorts arayüzünün üstünde.
- Kamera: tüm sahne boyunca çok yavaş itiliş 1,00 → 1,03 (durgunluk hissi, yapışık değil).
- Ses: "Figure it out" sonrası tek alçak vuruş (bas + oda yankısı), müzik girer.

**S5 · 375–420 (12,5–14,0 sn) — çıkış/köprü**
- Eşleşen kesme: S4'teki lime alt çizgi, S1'deki fiyat kartının alt çizgisiyle aynı ekran konumunda. Kesme tam bu çizgi üstünden yapılır ve geri dönülen sosisli fotoğraf, S1'den daha yakın bir kadrajdır.
- Kart yerinde; 15 kare bekleme. Ardından gövde sahnesine geçiş (kapsam dışı).

### 5.5 Geçişler özeti
| Geçiş | Tür | Gerekçe |
|---|---|---|
| S1→S2 | sabit kart üstünden maskeli wipe | fiyat sabit, dünya değişiyor |
| S2→S3 | kesmesiz kamera geri çekilmesi | aynı hikâye uzayı, bağlam genişliyor |
| S3→S4 | düz kesme + sessizlik | alıntının ağırlığı |
| S4→S5 | alt çizgi üstünden eşleşen kesme | alıntıyı fiyata bağlar |

### 5.6 Varlık gereksinimleri
| Varlık | Brief | Kaynak seçenekleri |
|---|---|---|
| A1 combo kahraman görüntüsü (S1, S5) | alçak 3/4 açı, sıcak tungsten + soğuk dolgu, sığ alan, ürün ön planda keskin; ≥2160 px kısa kenar ya da 4K video 5–8 sn sabit; ürün ile arka plan maske için ayrışmalı | (a) kullanıcının kendi çekimi (ücretsiz, en iyi) · (b) Wikimedia Commons'ta CC fotoğraf [belirsiz, aranmalı] · (c) ücretli editoryal stok (onay gerekir) |
| A2 menü panosu/fiyat (S2) | $1.50 fiyatı okunur, düz açı, A1 ile aynı sıcaklık | A1 ile aynı yollar |
| A3 Sinegal portresi (S3, isteğe bağlı) | gerçek fotoğraf; yalnız lisansı açıksa. Yoksa tipografik plaka | Commons [belirsiz] / editoryal stok / yok |
| A4 fiyat kartı | kendi üretimimiz; SVG ya da Blender; ışık yönü A1'e göre; ince kâğıt dokusu; gölge katmanı ayrı | Blender (kurulu) |
| A5 ses | oda tonu, kasa vuruşu, tıkırtı, bas vuruşu | kendi kaydımız / lisanslı kütüphane; ElevenLabs SFX yalnız onayla |
Üretilmiş (yapay) görüntü A1–A3 yerine **kullanılmaz**.

### 5.7 Kabul ölçütleri (açılış)
- Ürün S1'de karenin ≥%60'ı; genel gradyan ya da dekor plakası yok.
- Telefonda kol mesafesinde `$1.50` ve alıntı satırları okunuyor; metin Shorts arayüz bölgelerinin dışında.
- Her hareketin tabloda bir gerekçesi var; aynı anda ≤2 hareketli grup; her inişten sonra ≥15 kare bekleme.
- Geçiş şeritlerinde (tam kare) sıçrama, boş kare ya da konum kopması yok.
- Ses vuruşları görsel vuruşlarla ±1 kare.
- Ekrandaki her iddianın claim ID'si ve künyesi var.
- Rubrikte (§7) her satır ≥4/5; tek satır 2 → red.
- Kullanıcı telefonda normal hızda izleyip onaylar. Bu zorunlu adımdır.

### 5.8 Araçlar ve maliyet
| Araç | Durum | Maliyet |
|---|---|---|
| Remotion (mevcut `cost-culture` girişi, yeni çatı yok) | kurulu | 0 |
| Blender (kart, gölge) | kurulu | 0 |
| ffmpeg (şerit, sayfa, ölçüm) + mevcut `render_kit.py` | kurulu | 0 |
| Kullanıcı çekimi (telefon) | — | 0 (ürün fiyatı hariç) |
| Editoryal stok fotoğraf | isteğe bağlı | lisans sayfasında görülmeli [belirsiz], onay gerekir |
| ElevenLabs SFX | isteğe bağlı | kredi, onay gerekir |

## 6. Uygulama sırası (onaydan sonra)
1. research-agent → C-001..C-003 birincil doğrulama.
2. Kullanıcı A1/A2 (ve kararsa A3) görüntüsünü sağlar; geçici anlatım (scratch) kaydı. Yoksa formül fikstürüyle zamanlama.
3. Ajan/skill düzeltmeleri (§4).
4. motion-graphics: yalnız açılış kompozisyonu, `remotion/src/cost-culture/productions/<id>/`.
5. Render → tam kare geçiş şeritleri + QC rubriği → kullanıcı normal hız izlemesi.

## 7. Görsel QC rubriği (1–5)
Görsel cila · kompozisyon · varlık kalitesi · hareket sürekliliği · ritim · geçiş kalitesi · ses uyumu · mobil okunurluk · editoryal netlik · marka tutarlılığı. Her satırda kanıt (kare numarası/şerit) zorunlu. "Testler geçti" tek başına puan değildir.
