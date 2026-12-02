# Motion Pattern Catalog — ilk sürüm (A01–A04, A08–A11)

> **Not (2026-12-01, [açık karar 28](architecture.md#açık-kararlar)):** `gaming-entertainment` ve `beat-explainers` kanalları repodan kaldırıldı. Bu belgede geçen Gaming / Short / GTA 6 bölümleri ve örnekleri tarihseldir, uygulanmaz. Aktif kanallar: `ai-product-building`, `cost-culture`.

Tarih: 2026-11-30 · Kapsam: analiz. Kod, ajan, skill ve hat değiştirilmedi; render yok.
Motor: Remotion (benchmark geçici olarak kapalı, kullanıcı 2026-11-30; [motion-bench-decision.md](motion-bench-decision.md)).
Durum: **araştırma belgesi olarak kabul edildi** (kullanıcı, 2026-11-30). Sonraki referans aşaması: [motion-reference-shortlist.md](motion-reference-shortlist.md).

## Onaylanan öncelikler ve kararlar (kullanıcı, 2026-11-30)

**Uygulama sınırı:** henüz hiçbir yetenek yazılmayacak. Önce tüm referans bulguları tek bir **Motion Design Playbook**'ta birleştirilecek; bileşen ve ajan iyileştirmeleri sonra birlikte yapılacak. Kural: örtüşen yeni bileşen yerine mevcut olanı genişletmek tercih edilir.

| # | Onaylı yetenek | Önce genişletilecek mevcut parça | Dayanak | Uygulamada korunacak kural |
|---|---|---|---|---|
| P1 | `StackHeadline` | [DepthHeadline](../remotion/src/cost-culture/kit/blocks/DepthHeadline.tsx#L67) satır ölçekleri; [BeatWords](../remotion/src/gaming/BeatWords.tsx#L18) | MP-07, MP-08 | kat başına `words.json` ipucu; C&C'de yay yok |
| P2 | Otomatik metin sığdırma | [StableText](../remotion/src/cost-culture/kit/Frame.tsx#L29) yanında ortak yardımcı | MP-02, 05, 07 | satır kırılması ilk kareden sabit; yeni bağımlılık (`@remotion/layout-utils`) ayrıca onay ister |
| P3 | Kalıcı veri ve kanıt bindirmeleri | C&C: [bindirme kuralı](../remotion/src/cost-culture/kit/SceneStack.tsx#L29-L32), `DataCard`, `SourceStamp`. PST: [InfoCard](../remotion/src/gaming/InfoCard.tsx#L210) `big`/`corner` + `shrinkAt` | MP-03 | her rakamın künyesi ve iddia defteri satırı; veri örtülmez |
| P4 | Anlatıma hizalı etkin kelime vurgusu | `KineticCaption` + [LimeFocus](../remotion/src/cost-culture/kit/Frame.tsx#L164); zaman: [cueFrame](../remotion/src/shared/timing.ts#L56) | MP-06 | gerçek kelime zaman damgası, eşit bölme yok; PST'de varsayılan anlatım altyazısı açmaz |
| P5 | `SerifEmphasis` genişletmesi (uygun yerde) | [SerifEmphasis](../remotion/src/cost-culture/kit/blocks/SerifEmphasis.tsx#L21); `KineticCaption` odak seçeneği | MP-01 | vurgu ilk görünür kareden nihai stilde |
| P6 | Kalıcı editoryal künye şeridi | C&C: `SourceStamp` / `OVERLAY_KINDS`. PST: kullanım açık (teknik dayanak `InfoCard` `corner`) | MP-05 | metin `inputProps`'tan; mobilde okunur boy |

Numaralar kullanıcının listeleme sırasıdır, ayrıca bir öncelik sıralaması değildir.

**Ertelenen:** video özne matte · ek bölüm numarası bileşenleri · yeni animasyon motorları. Hıza bağlı yönlü hareket bulanıklığı 2026-12-01'de opt-in araç olarak eklendi (§3 sonu).

**Bu turda ne onaylandı ne ertelendi:** zamanlı arka plan bulanıklığı → netlik (MP-08) · kapladığı alan / çakışma denetimi.

**Marka kararları**
- **Press Start Theory:** E3-a bağlayıcı; varsayılan gömülü anlatım altyazısı yok. Bilinçli editoryal tipografi, bölüm başlıkları, alıntılar, tarihler ve vurgu serbest. `EDIT_STYLE.md` ve `brand-tokens.json` buna göre düzeltildi.
- **Cost & Culture:** 30 fps. Hareket süreleri saniye ya da milisaniye olarak tanımlanır ve kompozisyonun fps değeriyle kareye çevrilir; 60 fps varsayılmaz. **Uygulama borcu:** token'lar ve bileşenler hâlâ kare cinsinden (`brand-tokens.json` `motion.enter_frames` vb., [BRANDING.md:54](../channels/cost-culture/BRANDING.md#L54), `motion.ts`, [ChapterNumeral.tsx:22–24](../remotion/src/cost-culture/kit/blocks/ChapterNumeral.tsx#L22-L24) gibi sabit kareler). Bu turda değiştirilmedi.

## 0. Kaynak, kanıt dili, sınırlar

**Kaynak [diskte]:** `D:\creator-studio\research-refs\business-media\autoclip\` (AutoClip, MIT, commit `93d3430`; `manifest.csv`: research-only). Her örnek: `preview.mp4`, `sheet.png` (her 3. kare), `template.js`, `style.css`; ortak `_yaml\<ad>.yaml`.
Önceki iş: `analysis\P1.6-report.md` §4 ve §6 (M05–M09, M13). Bu katalog o kayıtları kare düzeyine indirir.

| Etiket | Anlamı |
|---|---|
| **[K dosya:satır]** | Kaynak koddan okundu. `K A03:84` = A03 klasöründeki `template.js` satır 84 |
| **[Ö fN]** | Önizlemeden ölçüldü: tam kare çıkarma, kırpım şeritleri, piksel eşiği. Kare 0 tabanlı, ±1 kare |
| **[Ç]** | Çıkarım (görsel yorum ya da olası neden). Doğrulanmadı |

**Sınırlar**
- Önizlemeler 3 sn, dikey, 360×640 / 30 fps (A08: 270×480 / 24 fps, 67 kare), sessiz. Ses eşlemesi incelenemedi.
- A02–A04'ün arka katmanını çizen `back.html` kütüphanede **yok** (yaml `back_entry` onu gösteriyor). Arka katman bulguları yalnız [Ö] ve [Ç].
- Zamanlama veriye bağlıdır: şablonlar o andaki cümlenin (cue) başlangıcından geçen süreyi okur. 3 sn'lik demo tek bir örnektir.
- `ACTemplate` çalışma zamanı kütüphanede yok; cue nesnesinin alan adları (`start` mi `t0` mı) doğrulanamadı.
- Zemin görüntüsü üçüncü taraf; analiz edilmedi, kullanılmaz. Videodaki kesme ve yerleşim değişimleri (A01 ≈f9, A02–A04 ≈f39) şablon geçişi değil (yaml: `transitions … max: 0`).
- Kare tekrarı: A09 önizlemesinde her 5 karede bir kare öncekinin neredeyse aynısı (kare farkı medyanı 0,07; diğerleri ≈1,1–1,6). A10 ve A11'de aynı desen zayıf (durağan görüntü). Olası neden 24 fps içeriğin 30 fps'e aktarılması [Ç]; bu üç örnekte zaman hassasiyeti ±1 değil ±2 kare.
- Arka katmanların konum yüzdeleri göz tahminidir [Ç].
- 16:9 uzun format hiçbir örnekte yok. Yataya uyarlama notlarının tümü [Ç].
- İzlenme ya da retention verisi yok; "etkili" yargıları hipotezdir.

## 1. Ortak mekanizmalar

- **Kare-saf çizim [K]:** her şablon `renderFrame(t)` ile yalnız zamandan çizer. Remotion modeliyle aynı.
- **İki eğri ailesi [K A01:17–24]:** (a) quint ease-out: sürenin ≈%37'sinde değerin %90'ı (0,24 sn → ≈2,7 kare); (b) sönümlü yay `1 − e^(−7,5p)·cos(9,5p)`: tepe ≈1,11, p≈0,26. Hesaplanan tepe ölçek: A01 odak 1,011 · A11 kanca 1,022 · A10 dev kelime 1,029 (başlangıçtan ≈2 kare sonra).
- **Giriş grameri [K]:** opaklık 0→1 + 14–18 px yükselme (1080×1920 tuvalde), 0,20–0,34 sn.
- **Ön altyazıda çıkış yok [K]:** şablonlarda altyazı çıkışı yazılmamış; metin cue bitince kaybolur. Tek istisna A11 kanca solması (kodda var, önizlemede görülmedi).
- **Güvenli alan bildirimi [K]:** her şablon kapladığı dikdörtgenleri `occupiedRects()` ile bildirir; yaml ayrıca yüz bölgesini tanımlar (`head_zone [240, 1140]`). Aktarılabilir ilke: her bindirme kapladığı alanı bildirsin, çakışma otomatik denetlensin.
- **Odak kelime sezgisi [K A01:37–52]:** önce rakam içeren kelime, yoksa durak sözcük olmayan en uzun kelime. A01, A02, A08, A10, A11 çağırıyor; durak listeleri küçük farklar içeriyor. Sonuç anlamsız olabilir (bkz. MP-07).
- **Zemin hareketi [yaml]:** yavaş yakınlaşma `creep` 0,020–0,024 ve hafif renk ayarı.

### Kaynak ↔ önizleme uyuşmazlıkları

| Örnek | Kod / yaml ne diyor | Önizlemede ne var |
|---|---|---|
| A01 | üst etiket 0,45 sn solarak, kelimeler kademeli girer [K A01:99–100, 134–137] | f0'da etiket ve ilk cue tam görünür; ikinci cue f30'da animasyonsuz belirir [Ö]. Olası neden [Ç]: A01 yalnız `moment.start` okuyor [K A01:106], kardeşleri `t0 ?? start` |
| A01 | kod yorumu: odak 1,55× | kod: 84/46 px = 1,83× [K A01:122] |
| A09 | yaml: "konuşmayla senkron, yumuşak zıplar" | cue süresi kelime sayısına **eşit bölünür** [K A09:100]; hap tek karede sıçrar [Ö f3, f18, f33] |
| A11 | kanca f35→f40 arasında solar [K A11:98] | f30–f40 piksel olarak sabit, f41'de sert kaybolur [Ö]. Olası neden [Ç]: kare durum anahtarı yalnız ölçeği içeriyor, solmayı içermiyor [K A11:115–118]; üretici aynı anahtarda kareyi yeniden çekmemiş olabilir |
| A11 | kanca kademesi 0,10 sn (3 kare); gövde 0,055 sn (≈1,7 kare) | kanca f1, f5, f9; gövde f41, f44, f45, f48 [Ö]. 1–2 karelik fark kare tekrarıyla açıklanabilir; uyuşmazlık sayılmadı |

Nedenler doğrulanamadı; önizleme farklı bir sürümle üretilmiş de olabilir [Ç]. Uyarlamada süreler referanstan değil kendi token'larımızdan alınmalı.

---

## MP-01 · Cümle içinde tek büyük serif vurgu — A01 `editorial_serif`

1. **Amaç:** cümlenin anlam yükünü tek kelimede toplamak; sakin, editoryal ton.
2. **Kompozisyon ve hiyerarşi:** üstte küçük, harf aralıklı etiket (y≈196/1920); altta göğüs hizasında (y≈1338–1424) en çok iki satır. Odak > gövde > etiket.
3. **Katmanlar:** zemin → alt gradyan perde (y=1180'den, 0→%45) → üst etiket → kelime grupları (yumuşak gölge).
4. **Giriş / tutma / çıkış:** [K] kelimeler sırayla yükselir ve belirir; odak hafif yayla ölçeklenir; tutma sabit; çıkış yok. [Ö] önizlemede giriş görülmedi; cue değişimi f29→f30 sert.
5. **Zamanlama ve easing:** [K A01:134–137] kademe 0,065 sn (≈2 kare), kelime 0,34 sn quint, 18 px; odak 0,90→1 yay 0,32 sn; diğerleri 0,96→1.
6. **Maske ve derinlik:** maske yok; perde + gölge.
7. **Tipografi:** serif italik 84 px odak, sans 46 px gövde; genişlik önceden ölçülüp satır ortalanır; 4'ten fazla kelime iki satıra yarıdan bölünür [K A01:110–131]. Genişliğe sığdırma **yok**.
8. **İlkeler (aktarılabilir):** cue başına tek odak; odak ilk görünür kareden nihai stilinde; ≈2 karelik kademe; yerleşim animasyondan önce hesaplanır.
   **Referansa özgü:** yazı çifti, sıcak beyaz odak rengi, etiket yerleşimi. Dikkat: Instrument Serif Italic + Space Grotesk, Cost & Culture'ın onaylı çiftiyle aynı. Ayırıcı, lime alt çizgi/bant olarak kalmalı.
9. **Remotion'da özgün eşdeğer:** `SerifEmphasis` merkez cümle için hazır. Alt üçte bir sürümü için `KineticCaption` odak kelimesine seçenek: serif italik, ≈1,5×; tüm kelimeler ilk karede yerinde (cc-probe kuralı).
10. **Kullanım:** C&C: tez cümlesi ("price" gibi tek kavram) ürün görseli üstünde. PST: anlatım altyazısı olarak yok (E3-a); bilinçli alıntı ve vurgu tipografisi serbest. Hiyerarşi ilkesi kanalın kendi yazılarıyla kullanılır (ör. `InfoCard` `statement`).
11. **Sınırlar:** uzun satır taşar; sezgisel odak yanlış seçebilir; hızlı konuşmada boy farkı okumayı zorlar; ince serif 360p'de zayıf.

## MP-02 · Özne arkasında dev anahtar kelime — A02 `depth_billboard`

1. **Amaç:** tez kelimesini yüzü kapatmadan afiş ölçeğine çıkarmak.
2. **Kompozisyon:** kare yüksekliğinin ≈%17–27'sinde tam genişliğe yakın dar-kalın büyük harf; altta (≈%75) küçük tam cümle. Aynı kelime altyazıda renkle tekrar eder [Ö].
3. **Katmanlar:** zemin → arka kelime → özne kesiti (matte) → perde → ön altyazı [yaml `subject_layer`, `back_entry`].
4. **Giriş / tutma / çıkış:** arka [Ö]: f2→f5–6 aşağıdan yükselip belirir; tutar; f74/75→f79 solarken hafif aşağı kayar; f80 boş; yeni kelime f81→f83. Ön [Ö]: f2→f4 giriş; f78'de sert kayboluş, f78–79 boş, f80→f82 yeni.
5. **Zamanlama:** ön [K A02:71, 81]: 0,24 sn quint, 14 px. Arka: kaynak yok; ≈3–4 kare giriş, ≈5–6 kare çıkış [Ö]; eğri bilinmiyor. Kelime rengi cue'dan cue'ya beyaz → kırmızı [Ö].
6. **Maske ve derinlik:** özne kelimenin orta harflerini örter; 360p'de saç kenarında hafif hale [Ö]. f39'dan sonra geniş plana geçilince örten bir şey kalmaz, derinlik kaybolur [Ö].
7. **Tipografi:** arka dar-kalın Anton [yaml]; ön satır 900 px'e sığacak şekilde küçülür (en az 38 px) [K A02:77]; odak 700 ve renkli.
8. **İlkeler:** kısmi örtme, kelime yine okunur; arka katman yalnız tek kelime taşır; arka çıkış ön kesmeden birkaç kare önce başlar.
   **Referansa özgü:** renk dönüşümü, yazı tipi, kafanın arkasında üst afiş.
9. **Remotion:** kendi nesnemiz için `DepthHeadline` (`behind` + ön nesne/PNG kesiti). Hareketli özne için kare kare matte gerekir: alfa kanallı video (`OffthreadVideo transparent` [Ç, denenmedi]) ve ayrım aracı. İkisi de hatta yok.
10. **Kullanım:** C&C: ürün kesiti tek kelimenin ucunu örter; mevcut 0,11 em örtme sınırı korunmalı (referanstan daha sıkı, daha okunur). Kişi kesiti marka kuralıyla yasak. PST: video katmanında yok (görüntü Remotion'a girmez); en fazla durağan küçük resim fikri.
11. **Kullanma:** özne yoksa ya da plan değişiyorsa; uzun ya da tanınmayan kelimede; matte kalitesi düşükse.

## MP-03 · Kalıcı veri kartı + çizilen mini grafik — A03 `depth_card_peek`

1. **Amaç:** sayısal kanıtı konuşma sürerken ekranda bağlam olarak tutmak.
2. **Kompozisyon:** üstte ≈%73 genişlikte koyu kart: küçük etiket → dev değer → alt açıklama; sağda çizgi + uç noktası. Altta altyazı.
3. **Katmanlar:** zemin → kart (arka) → özne kesiti → ön altyazı.
4. **Giriş / tutma / çıkış [Ö]:** kart f4'te belirir (altyazıdan ≈2 kare sonra), ≈36 önizleme px (≈108 tuval px) yükselir, ≈f12'de oturur; çizgi f9→f33; uç noktası f34. Cue değişiminde (f78–80) kart **kıpırdamaz**; çıkış görülmedi.
5. **Zamanlama:** kart giriş ≈8 kare, ease-out görünümlü [Ç]; çizim ≈0,8 sn. Ön altyazı 0,22 sn quint [K A03:84]. P1.6'daki "~1 sn çizim" tahmini ≈0,8 sn olarak daraldı.
6. **Maske ve derinlik:** giriş sırasında (≈f4–f11) özne alt açıklamayı örtüyor, o karelerde veri okunmuyor; kart oturunca baş alt kenarda kalıyor [Ö].
7. **Tipografi:** değer en büyük; etiket harf aralıklı küçük; açıklama 360p'de zor okunur. Ön altyazı konturlu, en çok iki satır [K A03:85–89].
8. **İlkeler:** sıra: kart → değer → iz → uç noktası (tamamlanma işareti); veri cue'dan uzun yaşar; altyazı bağımsız döner.
   **Referansa özgü:** koyu yuvarlak kart, yeşil vurgu, gösterge paneli dili; demo rakamları (uydurma veri, hiçbir yerde kullanılmaz).
9. **Remotion:** `DataCard` değer + gerçek seri + zorunlu künye veriyor; üstüne `KineticCaption position: "lower"` bindirilebiliyor. Kutu eklenmez (marka kararı). Sürekli çizim yerine noktaya bağlı çizim daha dürüst.
10. **Kullanım:** C&C: fiyat geçmişi, maliyet payı; her rakam iddia defterinde. PST: görüntü üstünde kalıcı sayı `InfoCard` `big` + `shrinkAt` ile kurulabilir (sağ üste çekilir); grafikli veri tam kare kartlarda (`BarCounter`, `SourceTimeline`). Görüntü üstünde mini grafik yok.
11. **Kullanma:** kaynaksız rakamda; verinin üstüne özne binecekse; 6'dan fazla etiket gerekiyorsa; mobilde okunmayacak alt metinde.

## MP-04 · İki ölçekte bölüm sayacı — A04 `depth_chapter_num`

1. **Amaç:** listede nerede olduğumuzu göstermek ve yeni maddeyi işaretlemek.
2. **Kompozisyon:** üstte (≈%7–24) yarı saydam dev numara; altta (≈%70–78) "adım NN" hapı + en çok iki satır madde.
3. **Katmanlar:** zemin → dev numara → özne kesiti → perde → hap + madde.
4. **Giriş / tutma / çıkış [Ö]:** numara f2→f5 yükselip belirir (üst kenar ≈16 önizleme px, ≈48 tuval px); f74/75→f79 solup düşer; f80 boş; "02" f81→f83. Ön grup f2 civarında girer, sert değişir.
5. **Zamanlama:** ön [K A04:84]: 0,24 sn quint, 14 px. Arka: [Ö] ≈4 kare giriş, ≈5–6 kare çıkış.
6. **Maske ve derinlik:** baş numaranın altını örter; rakam iki karakter olduğu için okunur kalır.
7. **Tipografi:** numara dar-kalın dev; hap 22 px harf aralıklı; madde 52/700 [K A04:89–96].
8. **İlkeler:** tek indeks iki ölçekte aynı anda değişir; numara sıfır dolgulu; dev öğe sade, bilgi küçük katmanda.
   **Referansa özgü:** mavi hap, "STEP" etiketi, numaranın kafa arkasında durması.
9. **Remotion:** `ChapterNumeral` tam blok olarak hazır. Eksik: altyazıyla birlikte yaşayan arka plan numarası ve "n / toplam". İndeks sahne listesinden açıkça verilmeli. Referansta numara metin ön ekinden, yoksa **cue sırasından** türetiliyor [K A04:85–89]: madde birden çok cue'ya bölünürse sayaç yanlış artar.
10. **Kullanım:** C&C: "üç neden" yapılı uzun video ve listeli Short. PST: madde listesi `InfoCard` `bullets` ile kelimeye bağlı açılır; bölüm başlıkları serbest. `RetroTitleCard` bilinçli olarak "PART n" etiketi taşımıyor; ek bölüm numarası bileşeni ertelendi (2026-11-30).
11. **Kullanma:** gerçek bir sıralama yoksa; tek maddede; anlatım serbest akıyorsa.

## MP-05 · Sabit yayın künyesi + sakin serif altyazı — A08 `magazine_issue`

1. **Amaç:** seri kimliği ve bağlamı sabit tutup içeriği sakin akıtmak.
2. **Kompozisyon:** üst şerit (taban çizgisi y=168): solda harf aralıklı küçük sans, sağda italik serif başlık, altında ince çizgi (y=188). Altyazı tek satır, y=1430.
3. **Katmanlar:** zemin → üst ve alt gradyan perde → sabit şerit → altyazı.
4. **Giriş / tutma / çıkış:** şerit hiç hareket etmez [K A08:99–102] [Ö]. Altyazı satır olarak [Ö, 24 fps]: f38–39 boş, f40 soluk, f42 tam; çıkış yok.
5. **Zamanlama:** [K A08:106–107, 118] 0,28 sn quint, 14 px, tüm satır birlikte.
6. **Maske ve derinlik:** yalnız perdeler.
7. **Tipografi:** serif 56 px; odak italik 600, 66 px, açık sarı; satır 900 px'e **tamamı küçülerek** sığar [K A08:116, 121].
8. **İlkeler:** kimlik katmanı ile içerik hareketi ayrılır; ince çizgi yapı kurar; satır bazlı giriş en az dikkat çeker.
   **Referansa özgü:** dergi "sayı" metaforu, serif aile, krem/sarı renk.
9. **Remotion:** kalıcı üst şerit bileşeni yok; bindirme olarak yalnız `SourceStamp` ve alt `KineticCaption` tanımlı. Gerekli: `SceneStack`'te tüm sahne boyunca süren künye bindirmesi, metin `inputProps`'tan.
10. **Kullanım:** C&C: "seri · konu" şeridi; lime odak kuralını bozmadan. PST: köşe etiketi `InfoCard` `corner` + `shrinkAt` üzerinden genişletilebilir. Yetenek onaylı (P6, kanal belirtilmedi); Press Start Theory'de kullanılıp kullanılmayacağı Playbook'ta karara kalıyor ("ana sahne sinematik" kuralıyla gerilim).
11. **Kullanma:** küçük şerit metni mobilde okunmuyor (360p önizlemede güçlükle seçiliyor [Ö]); bilgi taşımayan süs şeridi; uzun satırlarda küçülme.

## MP-06 · Etkin kelimeyi izleyen dolgu hapı — A09 `split_headline_pop`

1. **Amaç:** gözü okunan kelimede tutmak.
2. **Kompozisyon:** alt üçte bir (≈%74), en çok iki satır; beyaz konturlu metin; etkin kelime parlak hap üstünde koyu.
3. **Katmanlar:** zemin → alt perde → hap → kelimeler.
4. **Giriş / tutma / çıkış:** giriş ve çıkış yok; cue sert değişir (f49, boşluk yok). Hap tek karede yer değiştirir [Ö f3, f18, f33, f64, f81].
5. **Zamanlama:** [K A09:96–100] etkin indeks = (geçen süre / cue süresi) × kelime sayısı. Önizlemede kelime başına 15–17 kare. Gerçek kelime zamanı **kullanılmıyor**.
6. **Maske ve derinlik:** yok; kontur + gölge + renk tersleme.
7. **Tipografi:** 58/700; hap kelimeden her yanda 14 px geniş, 72 px yüksek, 14 px köşe [K A09:117–121]; açgözlü satır kırma tek kelimelik artık satır üretiyor ("orgs") [Ö].
8. **İlkeler:** metin sabit, yalnız vurgu hareket eder (yeniden yerleşim yok); hap mutlak konumlu süstür.
   **Referansa özgü:** limon yeşili hap, konturlu kalın sans.
9. **Remotion:** `KineticCaption` kelimeyi `words.json` zamanında getiriyor ama "etkin kelime" durumu yok (odak listesi sabit). Bant parçası var (`LimeFocus`, paper yüzeyinde mutlak konumlu lime bant; ink yüzeyinde yalnız metin rengi). Gerekli: etkin = `cueFrame ≤ kare` olan son kelime; bandın ona bağlanması; istenirse 3 karelik kayma. Zamanlama `words.json`'dan olduğu için referanstan daha doğru olur.
10. **Kullanım:** C&C: yalnız dikey Short altyazısı; hareketli bant karedeki tek lime odak sayılır. PST: varsayılan gömülü anlatım altyazısı yok (E3-a); bilinçli vurgu tipografisi serbest. `promo-short` gömülü altyazı istisnası (açık karar 25) sürüyor; orada kelime vurgusu kullanılıp kullanılmayacağı açık.
11. **Kullanma:** kelime zamanı yoksa (eşit bölme sesle kayar); 16:9 uzun videoda sürekli; başka vurgu ya da veri aynı karedeyken.

## MP-07 · Üç katlı karma boy istif — A10 `red_white_kinetic`

1. **Amaç:** tek cümleyi bir bakışta "önce – ASIL – sonra" olarak okutmak.
2. **Kompozisyon:** alt üçte bir; üst satır (52 px, y=1316), dev kelime (132 px, y=1438), alt satır (52 px, y=1516). Boy oranı ≈2,5×.
3. **Katmanlar:** zemin → alt perde → üç bağımsız metin grubu (kontur + gölge).
4. **Giriş / tutma / çıkış [Ö]:** ilk cue f0'dan sabit (giriş görülmedi; demo cue'nun ortasından başlıyor olabilir [Ç]); f30–32 boş; yeni cue'da üst ve dev f33 (dev ≈%87 genişlik → f34'te ≈%102 → f35'te oturur), alt satır f35. Çıkış yok.
5. **Zamanlama:** [K A10:113–137] üst 0,20 sn quint, 18 px; dev: 0,05 sn gecikme, 0,74→1 yay 0,25 sn, opaklık 0,03 sn sonra 0,14 sn; alt: 0,12 sn gecikme, 0,22 sn, 16 px.
6. **Maske ve derinlik:** yok.
7. **Tipografi:** dar-kalın dev + sans destek, hepsi büyük harf; her kat 900 px'e ayrı sığar. Cue'lar arasında renk kutbu döner (tek/çift) [K A10:109–111] [Ö].
8. **İlkeler:** hiyerarşi boyla; toplam ≈5 karelik üç adımlı giriş; destek kayar, asıl öğe ölçeklenir; kutup değişimi yeni vuruşu işaretler.
   **Referansa özgü:** kırmızı/beyaz dönüşümü, Anton, kalın kontur, yay sıçraması.
9. **Remotion:** `BeatWords` (alt alta öbek, kelime ipucu) ve `DepthHeadline` satır ölçekleri kısmen karşılıyor; kat başına koreografi yok. Yeni `StackHeadline`: üç alan `words.json` indeksine bağlı; asıl öğede 1,04→1 yerleşme, yay yok.
10. **Kullanım:** C&C: kanca ya da fiyat vurgusu; dev öğe tek lime/ink odak, sıçrama yasak. PST: kanca vuruşlarında `BeatWords`; sinyal rengi yalnız dev öğede.
11. **Kullanma:** otomatik bölme anlamı kırıyor: "ten / times faster" iki cue'ya düşmüş, "TIMES" yalnız kalmış [Ö]. Öbekler elle seçilmeli. Uzun kelimede ve sürekli altyazıda yorucu.

## MP-08 · Bulanık zeminde kanca → netleşme → alt altyazı — A11 `impact_red`

1. **Amaç:** açılışta tüm dikkati iddiaya vermek, sonra görüntüyü geri vermek.
2. **Kompozisyon:** 1. faz: orta bantta (y=825'ten 144 px adımla) üç kelimeye kadar istif; ikinci kelime ya da rakamlı kelime büyük ve renkli. 2. faz: alt üçte bir, karma boy altyazı.
3. **Katmanlar:** bulanık zemin (ffmpeg) → radyal karartma → kanca. Sonra net zemin → alt perde → kelimeler.
4. **Giriş / tutma / çıkış [Ö]:** kanca f1, f5, f9'da kelime kelime, her biri ≈2–3 karede tam; f40'a kadar sabit; f41'de bulanıklık ve kanca aynı anda sert biter; gövde f41'den kademeli. Koddaki 0,2 sn'lik solma görülmedi.
5. **Zamanlama:** [K A11:96–116] kademe 0,10 sn, 0,80→1 yay 0,24 sn, opaklık 0,14 sn, solma 1,15–1,35 sn. Bulanıklık [yaml] `gblur sigma=14`, `t < 1,35`. Gövde [K A11:125, 154–159] kademe 0,055 sn, 0,22 sn quint, 14 px, odak 0,82→1 yay.
6. **Maske ve derinlik:** tüm kare bulanıklığı + radyal karartma; matte yok.
7. **Tipografi:** 176/128 px dar-kalın; satır adımı boydan küçük olduğundan satırlar değiyor/biniyor [K A11:109, 112] [Ö]. Gövdede odak 72 px büyük harf, diğerleri 52 px sans.
8. **İlkeler:** iki faz; odak ayrımı bulanıklıkla; bulanıklığın bitişi ile metnin güvenli alana inişi aynı kareye bağlanır; yüz görünür olunca metin aşağıda.
   **Referansa özgü:** koyu kırmızı, sıkışık istif, 1,35 sn değeri.
9. **Remotion:** `MediaFill` yalnız sabit bulanıklık ve düz itme veriyor. Gerekli: karelere bağlı bulanıklık (ör. 14→0, 6 karede), `StackHeadline` ve çıkışı. Oyun/dış görüntü için aynı etki `cs render` (ffmpeg) tarafında gerekir; `tools/src` içinde bulanıklık filtresi bulunamadı.
10. **Kullanım:** zorluk düşük–orta [Ç]: benchmark'ta bir Remotion bulanıklık çözümü (rakam izi) bantlanma bıraktı ([motion-bench-decision.md:84](motion-bench-decision.md#L84)); arka plan bulanıklığı farklı bir durum, yine de gözle doğrulanmalı. C&C: ürün plakası üstünde 1–1,5 sn açılış; `OpenSignature` kuralı gibi kancayı geciktirmeden. PST: görüntü bulanıklığı için hat desteği eklenmeden yok.
11. **Kullanma:** görüntünün kendisi kanıtsa; üç kelimeye sığmayan iddiada; kırmızı zemin/öğe üstünde; sık tekrarlandığında.

---

## 2. Creator Studio'da mevcut destek

`cost-culture/kit` **[diskte]**: commit'siz; [SCENE_KIT.md](../channels/cost-culture/SCENE_KIT.md) durumu "görsel onay bekliyor". Kod okundu, render edilmedi.
Destek: ✅ var · ◐ kısmi · ❌ yok.

| Mekanizma | MP | Durum | Kanıt | Fark |
|---|---|---|---|---|
| Kelime zamanlı giriş | 01, 06 | ✅ | [KineticCaption.tsx:72–73](../remotion/src/cost-culture/kit/blocks/KineticCaption.tsx#L72-L73), [BeatWords.tsx:22](../remotion/src/gaming/BeatWords.tsx#L22) | sayfa değişimi sert; blok sonunda solma var |
| Animasyonda sabit yerleşim | hepsi | ✅ | [Frame.tsx:18–29](../remotion/src/cost-culture/kit/Frame.tsx#L18-L29), [Frame.tsx:69](../remotion/src/cost-culture/kit/Frame.tsx#L69) | referanslardan güçlü (kare kare ölçüm) |
| Serif vurgu kelimesi | 01, 05 | ◐ | [SerifEmphasis.tsx:21–70](../remotion/src/cost-culture/kit/blocks/SerifEmphasis.tsx#L21-L70) | merkez cümlede var; altyazıda odak yalnız lime ([KineticCaption.tsx:83–86](../remotion/src/cost-culture/kit/blocks/KineticCaption.tsx#L83-L86)) |
| Etkin kelime hapı | 06 | ◐ | [Frame.tsx:164–178](../remotion/src/cost-culture/kit/Frame.tsx#L164-L178) (bant); [types.ts:69](../remotion/src/cost-culture/kit/types.ts#L69) (sabit `focus[]`); [CaptionTrack.tsx:39–40](../remotion/src/shared/CaptionTrack.tsx#L39-L40) (satır düzeyi) | bant var, etkin kelime durumu yok |
| Karma boy istif | 07, 08 | ◐ | [DepthHeadline.tsx:29, 67–82](../remotion/src/cost-culture/kit/blocks/DepthHeadline.tsx#L67-L82), [BeatWords.tsx:25–46](../remotion/src/gaming/BeatWords.tsx#L25-L46) | kat başına gecikme/ölçek ve genişliğe sığdırma yok |
| Nesne arkasında kelime | 02 | ◐ | [DepthHeadline.tsx:85–108](../remotion/src/cost-culture/kit/blocks/DepthHeadline.tsx#L85-L108), [media.tsx:93](../remotion/src/cost-culture/kit/media.tsx#L93) | nesne kelimenin ucuna biner; video özne matte yok |
| Veri kartı + seri çizimi | 03 | ✅ C&C · ◐ PST | [DataCard.tsx:21–63](../remotion/src/cost-culture/kit/blocks/DataCard.tsx#L21-L63); [InfoCard.tsx:147–156](../remotion/src/gaming/InfoCard.tsx#L147-L156) (`big`), [BarLine.tsx:54–64](../remotion/src/gaming/BarLine.tsx#L54-L64) (saydam çizgi, 18 kare) | C&C: noktaya bağlı çizim, künye zorunlu. PST: görüntü üstünde sayı ve çizgi var, seri grafiği yok |
| Veri üstünde bağımsız altyazı | 03 | ✅ | [SceneStack.tsx:32](../remotion/src/cost-culture/kit/SceneStack.tsx#L32) | yalnız alt altyazı bindirmesi |
| Kalıcı öğe (cue ve sahneler boyunca) | 03, 04, 05 | ❌ C&C · ✅ PST | [SceneStack.tsx:29](../remotion/src/cost-culture/kit/SceneStack.tsx#L29), çakışma yasağı ~L65–68; [InfoCard.tsx:210–214](../remotion/src/gaming/InfoCard.tsx#L210-L214) (köşeye çekilme) | C&C'de kalıcı olan yalnız `media[]` zemini. PST öğeleri birlikte etkin olabiliyor; `validateOverlay`'de çakışma yasağı görülmedi |
| Bölüm numarası | 04 | ◐ | [ChapterNumeral.tsx:20–38](../remotion/src/cost-culture/kit/blocks/ChapterNumeral.tsx#L20-L38) | arka plan sayacı ve n/N yok; PST'de numara yok ([RetroTitleCard.tsx:6](../remotion/src/gaming/RetroTitleCard.tsx#L6)) |
| Kalıcı üst künye | 05 | ❌ C&C · ◐ PST | [SourceStamp.tsx:12](../remotion/src/cost-culture/kit/blocks/SourceStamp.tsx#L12) yalnız köşe künyesi; `InfoCard` `corner` | iki yanlı şerit + çizgi yok |
| Perde, yavaş itme | ortak | ✅ | [media.tsx:57, 68–87](../remotion/src/cost-culture/kit/media.tsx#L68-L87) | radyal perde; yalnız alt bant gradyanı yok |
| Zamanlı bulanıklık → netlik | 08 | ❌ | [media.tsx:66](../remotion/src/cost-culture/kit/media.tsx#L66) sabit `blur` | `cs render`'da da filtre bulunamadı |
| Genişliğe sığdırma | 02, 05, 07 | ❌ | `StableText` yer ayırır, sığdırmaz; `package.json`'da `@remotion/layout-utils` yok | — |
| Kapladığı alan / yüz bölgesi denetimi | ortak | ❌ | güvenli alan token'ı [tokens.ts:35](../remotion/src/cost-culture/tokens.ts#L35); probe yalnız kayma ölçer | çakışma denetimi yok |
| Çıkış koreografisi | ortak | ✅ C&C · ◐ PST | [motion.ts:16](../remotion/src/cost-culture/kit/motion.ts#L16); [GamingOverlay.tsx:197](../remotion/src/gaming/overlay/GamingOverlay.tsx#L197) (giriş solması) | PST'de çıkış bileşene özgü (ör. `IntroTitles`); E4-a ile uyumlu |
| Yay / sıçrama | 01, 07, 08 | bilinçli yok | [motion.ts:1](../remotion/src/cost-culture/kit/motion.ts#L1), [BRANDING.md:54](../channels/cost-culture/BRANDING.md#L54) | eksik sayılmaz |
| Hıza bağlı hareket bulanıklığı, gecikmeli takip | ortak | ✅ opt-in | [SpeedBlur.tsx](../remotion/src/shared/fx/SpeedBlur.tsx), [math.ts](../remotion/src/shared/fx/math.ts) (`velocity`, `velocityAt`, `lagged`) | durağanda filtre yok; bileşen yazan çağırır |
| Çok katmanlı paralaks | ortak | ✅ opt-in | [fx.tsx](../remotion/src/cost-culture/kit/fx.tsx) `PlaneStack` | tek sürüş × derinlik; yakın katman hızla bulanabilir |
| Baskı dokusu (gren + vinyet) | ortak | ✅ opt-in | [texture.tsx](../remotion/src/shared/fx/texture.tsx); SceneList/blok `texture` | renk token'dan; verilmezse çizilmez |
| Mürekkep sızması girişi | ortak | ✅ opt-in | [InkBleed.tsx](../remotion/src/shared/fx/InkBleed.tsx); blok `transitionIn: {kind: 'ink-bleed'}` | yarıçap monoton; p=1'de maske kalkar |
| Keçeli kalem vurgu çizgisi | 01 | ✅ opt-in | [Marker.tsx](../remotion/src/shared/fx/Marker.tsx); `SerifEmphasis` `underline: 'marker'` | paper'da lime yalnız dolgu bandı |

## 3. Eksik yetenekler ve karar durumu (uygulanmadı)

Önceki denetimin kök nedeni geçerli: kalite sorunu yalnız eksik blok değil, sahne koreografisinin olmaması ([cost-culture-creative-audit.md:23–24](cost-culture-creative-audit.md#L23-L24)). Bu liste tek başına kaliteyi yükseltme vaadi değildir.

| Sıra | Yetenek | Neden | Zorluk [Ç] | Karar (2026-11-30) |
|---|---|---|---|---|
| 1 | `StackHeadline` (kat başına kelime ipucu + sığdırma) | kanca ve fiyat vurgusu; MP-07, MP-08 | düşük | onaylı (P1) |
| 2 | Genişliğe sığdırma yardımcısı | üç örnekte temel; taşmayı önler | düşük | onaylı (P2) |
| 3 | Kalıcı bindirme katmanı (veri, kanıt, künye) — özellikle Cost & Culture | MP-03, MP-05 | orta | onaylı (P3, P6); sayaç/bölüm numarası parçası ertelendi |
| 4 | Etkin kelime modu | Short altyazısı; MP-06 | orta | onaylı (P4) |
| 5 | Zamanlı bulanıklık (`MediaFill`) | MP-08 | düşük–orta (kendi medyamız) | açık |
| 6 | Kapladığı alan bildirimi + çakışma denetimi | kalite kontrolü | orta | açık |
| 7 | Altyazıda serif odak seçeneği | MP-01 | düşük | onaylı, uygun yerde (P5) |
| 8 | Video özne matte | MP-02–04'ün özne arkası hâli | yüksek; yüzsüz formatta değeri düşük | ertelendi |
### Dış teknik kaynağı: video-shotcraft (2026-12-01)

Apache-2.0, `28c4648`; telif, kaynak eşlemesi ve değişiklikler: [THIRD_PARTY_NOTICES.md](../remotion/src/shared/fx/THIRD_PARTY_NOTICES.md). Hiçbiri otomatik uygulanmaz; galeri: `CCKitFx`.

- **Uygulandı (opt-in):** SpeedBlur + hız, gecikmeli takip (`lagged`), çok katmanlı paralaks, gren + vinyet, mürekkep sızması girişi, keçeli kalem vurgu çizgisi (§2 tablosu).
- **CC-009'da uygulanacak:** AxisRescaleShockV2 (eksen yeniden ölçekleme şoku) — yalnız CC-009 grafik ihtiyacı doğarsa, o üretimde.
- **Yalnız referans (uygulanmadı):** TapeScrollFixedPointer — sabit ibre altında kayan ölçek bandı. [Kaynak](https://github.com/Vincentwei1021/video-shotcraft/blob/28c4648da7ad101cfdce7dd0576d646dca8dc439/demos/data/gauge-readout-moves/TapeScrollFixedPointer.tsx).
- **Alınmadı:** `dampedSettle` ve overshoot (sıçrama yasağı), demo içerik/veri/renkleri, talkcraft, chase-animations, Motion Workbench.

## 4. Bulunan çelişkiler ve düzeltmeler

1. **Çözüldü (2026-11-30):** Gaming altyazı kaydı. [EDIT_STYLE.md:38](../channels/gaming-entertainment/EDIT_STYLE.md#L38) ve [brand-tokens.json:44](../channels/gaming-entertainment/brand-tokens.json#L44) E3-b'den E3-a'ya düzeltildi; [skill](../.claude/skills/gaming-retro-cinematic/SKILL.md#L24) ve [FORMAT_KIT.md:87](../channels/gaming-entertainment/FORMAT_KIT.md#L87) zaten E3-a idi. Eski anma kalan yerler: [agents-and-skills.md:51](agents-and-skills.md#L51) güncel özet gibi E3-b yazıyor (düzeltilmedi); GTA 6 pilotunun eski yönetmenlik belgeleri tarihsel kayıt.
2. **Çözüldü (2026-11-30):** kare hızı. Cost & Culture 30 fps; Hermes L11/L13 raporundaki (Kart 1) 60 fps kare sayıları süre olarak okunur (≈0,1 sn ≈ 3 kare).
3. **Hermes bulguları** yedi örnekli pencereye dayanır, tam video incelemesi değildir; ikincil kanıttır. Bu katalogla yalnız ilke düzeyinde kesişir: sabit tutulan veri etiketi (MP-03 ile uyumlu), aktif kelime vurgusu (MP-06; PST'de kapalı).
4. **P1.6 güncellemeleri:** M05'in dayanağı A09 kelime zamanlı değil; A03 çizimi ≈0,8 sn; A04 geçişi ≈f74–83; M06, M08, M09, M13'ün karşılıkları artık `cost-culture/kit`'te var, M07 (`StackHeadline`) yok.
5. **Açık (uygulama aşaması):** kod varsayılanı E3-a ile uyuşmuyor. Overlay planında `burn_captions` yazılmazsa altyazı gömülüyor ([overlayprops.ts:72](../tools/src/overlayprops.ts#L72)); [FORMAT_KIT.md:74](../channels/gaming-entertainment/FORMAT_KIT.md#L74) şablonu `false` yazıyor. [CaptionTrack.tsx:2](../remotion/src/shared/CaptionTrack.tsx#L2) yorumu hâlâ "E3-b". Bu turda kod değiştirilmedi.
