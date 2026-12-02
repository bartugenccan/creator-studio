# Hermes el devri — Cost & Culture onaylı yaratıcı yöntem (proto-ref + CC-009 V4) — 2026-12-02

**Amaç:** Hermes'in production engine'i (`hermes-agent-setup/bridge/`, hat `cs-short`), kullanıcının onayladığı C&C yaratıcı yöntemini kullanabilsin. Bu belge yalnız devirdir: Hermes reposu bu oturumda değiştirilmedi, entegrasyon ayrı oturumda yapılacak. Aşağıdaki Hermes dosya adları [diskte, salt okunur] okundu: `bridge/pipelines/cs-short.json`, `bridge/pipelines/prompts/*.md`, `bridge/studio.py`.

**Kullanıcı kararları (2026-12-02):**
- proto-ref ilk başarılı yaratıcı referanstır.
- CC-009 V4 yaratıcı açıdan yayın kalitesindedir. Yöntem aktarılır, Rolex videosu şablon yapılmaz.
- Prototip ve test render için kusursuz materyal zorunlu değildir; geçici materyal işaretlenir.
- Materyal hakkı, G4 ve G5 ayrıdır ve açıktır.

## 1. Okunacak dosyalar (repo içi, `/studio` altında)
Her aşama yalnız kendi satırındaki dosyaları okur. Tam liste bir aşamaya topluca verilmez.

| Dosya | Ne için | Hangi aşama |
|---|---|---|
| `channels/creative-preferences.json` → `npm run cs -- prefs --channel cost-culture` çıktısı | Kanalın onaylı/ret tercihleri. Özellikle: `cc-proto-ref-quality-bar`, `cc-v4-publish-quality-reference`, `cc-temp-material-ok-for-prototype`, `cc-real-material-first`, `cc-cinematic-is-not-dark-grain`, `cc-not-instagram-post` | plan, art, review |
| `docs/motion-playbook.md` **yalnız R2.4** (+ R10.1, R6.3 notları) | Onaylı yöntem: sanat yönetimi, kompozisyon, kamera, medya işleme, koreografi, kurgu, değiştirilebilir asset | plan, art, build, review |
| `docs/rea-technique-index.md` | REA teknik seçimi (49 madde, satır numaralı). Hikâye ihtiyacı → aday tablosu | plan (seçim), art (teyit) |
| `productions/cost-culture/cc-rolex-waitlist-001/v4/directions.md` | Yöntemin somut, zaman kodlu uygulaması (sahne → teknik → REA referansı) | art, review (örnek; kopyalanmaz) |
| `productions/cost-culture/cc-rolex-waitlist-001/v4/assets.md` | Değiştirilebilir asset listesinin biçimi (ID, sahne, ideal çözünürlük, içerik şartı, odak, kırpım, maske) | plan, art |
| `remotion/src/productions/cc-rolex-waitlist-001/v4/` (`assets.json`, `Root.tsx`, `cues.ts`, `cards.tsx`) | props + anchor deseni, kelime cue'su, taşıyıcı nesne kodu | build |
| `channels/cost-culture/CHANNEL.md`, `FORMAT_KIT.md`, `SCENE_KIT.md`, `BRANDING.md` | Kanal kimliği ve kit (mevcut prompt'lar zaten okuyor) | plan, build |

**Okunmayacaklar:**
- Playbook'un tamamı.
- REA raporunun tamamı, §3 referans dökümü ve ham `notes/` / `*-tiles/` klasörleri.
- proto-ref/V4'ün QC kare görselleri (review hariç).
- AI & Product Building belgeleri: o kanal bu yöntemi izlemez (`ai-no-cc-visual-language`).

## 2. Kanal bazlı yaratıcı referanslar
| Kanal | Referans | Dosya (MEDIA, repo dışı) | sha256 |
|---|---|---|---|
| cost-culture | proto-ref (9,2 sn açılış) | `D:/creator-studio/productions/cost-culture/cc-rolex-waitlist-001/proto-ref/render/CC009-ref-open.mp4` | `7f238f6cad52…` |
| cost-culture | CC-009 V4 (45 sn tam) | `D:/creator-studio/productions/cost-culture/cc-rolex-waitlist-001/v4/render/CC009-V4.mp4` | `3b1616136c15…` |
| ai-product-building | yok | — | — |

- **Ajanlara MP4 verilmez.** Hapisteki ajanlar video izleyemez. Referans karşılaştırması için engine, yalnız review/final-review aşamasında V4'ün `qc/contact-sheet.jpg` dosyasını `/review/reference/` altına kopyalar (tek görsel, ~0,2 MB).
- Referanslar **çıta**dır. Ölçülen şey sahne benzerliği değil, kalite ve akıcılık düzeyidir.

## 3. REA tekniklerine erişim
- Rapor repo dışındadır: `C:/Users/bartu/Desktop/personal/rea-video/out/_eval/rea-video-degerlendirme.md` (sha256 `a187f38958cd…`). Analizler yeniden çalıştırılmaz.
- **Önerilen yol (en az context):**
  1. plan aşaması `docs/rea-technique-index.md`'den hikâyenin gerektirdiği teknikleri seçer (Short başına 3–6 esnek öneri, kota değil). Seçimi `plan.md` içinde `#<no> → S0x, <anlatı fikri>, <neden>` satırlarıyla yazar ve `scenes.json`'da sahneye `rea: ["15","36f"]` alanı olarak bağlar.
  2. Engine (ajan değil), seçilen maddelerin rapor satır aralıklarını indeksten okur ve yalnız o satırları `/inputs/rea-excerpt.md`'ye kopyalar. Madde başına 3–8 satır; toplamda genellikle 40 satırın altı.
  3. art ve build yalnız `/inputs/rea-excerpt.md`'yi okur.
- Rapor hash'i indeksteki değerle uyuşmazsa engine alıntıyı yazmaz, `plan.md`'ye uyarı ekler ve devam eder.

## 4. Aşama değişiklikleri (`cs-short`)
| Aşama (model) | Prompt | Eklenecek |
|---|---|---|
| plan (Codex) | `plan.md` | (a) Her vuruş için anlatı fikri ve hikâye ihtiyacı; teknik seçimi indeksten (esnek öneri 3–6; anlatı önce). (b) 1–3 süreklilik taşıyıcı nesne: hikâyenin kendi nesnesi. (c) Bölüm başına farklı kamera karakteri; tek geçiş türüne bağlanmama. (d) `assets.request.json`'a her görsel için ideal çözünürlük, içerik şartı, anchor ihtiyacı (odak, öznenin merkezi, açıklık), kırpım/oran, maske/saydamlık ve `temp_ok: true/false`. (e) Oran dürüstlüğü: kesin olmayan tutar ekrana yazılmaz. |
| assets (engine) | — | Kusursuz materyal bulunamazsa uygun mevcut materyal `temp: true` ile kabul edilir ve `blocked` yerine devam edilir. Ürün kimliği yanlışsa (yanlış model/referans, replika) asla kabul edilmez: o asset `blocked` kalır. `/inputs/rea-excerpt.md` burada yazılır. |
| art (Opus) | `art.md` | Gerçek dosyaya bakarak her görselin işlemesini seçer: kesik, düzlem ayrımı (≤%3 ölçek farkı), izolasyon, baskı/grade, grafik metafor. "Yerleştir + zoom" yasak. Anchor'ları kaynak pikselle `assets.selection.json`'a yazar. Seçilen REA tekniğinin sahnede gerçekten bir hikâye ihtiyacını karşıladığını teyit eder, karşılamıyorsa çıkarır. |
| build (Sonnet) | `build.md` | `assets.json` + Composition `defaultProps`. Kod yalnız anchor okur. Görsel yoksa `src: null` ile prosedürel yer tutucu. Olaylar `words.json` cue'suna kilitli. Tek lime odak. Yay yalnız fiziksel asılı/düşen nesnede (R10.1). Örnek kod: `remotion/src/productions/cc-rolex-waitlist-001/v4/` (salt okunur). |
| integrate (Codex) | `integrate.md` | `assets.json` ↔ `assets.result.json` tutarlılığı; `temp` işaretleri; manifestte hepsi PENDING RIGHTS REVIEW. |
| review / final-review (Opus) | `review.md`, `final_review.md` | §5'teki yaratıcı başarısızlık kriterleri. İki ayrı başlık: ölçülenler ve yaratıcı gözlem. "Kare şeritlerinden görüldü, normal hızda izlenmedi; ses dinlenmedi" satırı zorunlu. `publishable` yine hep false. |

`outcome` ayrımı (teknik / yaratıcı / materyal / insan) aynen korunur. `needs_review` = yaratıcı çıta geçmedi, MP4 yine teslim edilir.

## 5. Yaratıcı başarısızlık kriterleri (review / final-review)
Aşağıdakilerden biri varsa sonuç `needs_review` olur. Bu bulgular yaratıcıdır, ADVISORY'dir; G4'ü yalnız ölçülen kusur durdurur (R13.1).
1. **Slayt / Ken Burns / infografik:** fotoğraf düz yerleştirilip yalnız zoom/pan yapılmış; sahneler giriş-çıkıştan ibaret (CC-08).
2. **Tek hareket dili:** bütün video aynı kamera hareketi ya da aynı geçiş türüyle akıyor; özel bir geçiş gerekçesiz tekrar ediyor.
3. **Süs geçiş:** geçiş bir nesne, mekân ya da anlatı fikriyle motive değil.
4. **Kavram sahneye dönüşmemiş:** anlatının ana fikri yalnız metin kartıyla söylenmiş (CC-03).
5. **Senkron kopuk:** sayı ya da etiket kelimesinden geç geliyor ya da hiç gelmiyor.
6. **Kompozisyon:** karanlıkta yüzen küçük öğe (B-01/B-04); üstte toplanma (CC-05); iki lime odak; kâğıtta lime metin (CC-07); güvenli alan dışı.
7. **Dürüstlük:** yanlış ürün kimliği; içeriği değiştirilmiş kanıt görseli; uydurma ya da kaynaksız rakam; oranı bozan grafik (B-07).
8. **Şablon kopyası:** CC-009'un nesneleri ve sırası (asılı etiket → kâğıt → damga → kalabalık) hikâye gerektirmeden tekrarlanmış.
9. **"Sinematik" sanılan doku:** derinlik ve işleme yerine yalnız karanlık fon, grain ve ışık huzmesi (`cc-cinematic-is-not-dark-grain`).

## 6. Değiştirilebilir asset gereksinimleri
- Her dış görsel `assets.json`'da tanımlanır: `src`, `w`, `h`, `temp`, anchor'lar (kaynak piksel). Dosya Composition `defaultProps`'udur; `--props` ile değiştirilebilir.
- `assets.md`: her görsel için ID, sahne aralığı (sn), MEDIA yolu, durum (GEÇİCİ/gerçek), ideal çözünürlük, içerik şartı, odak/anchor, kırpım/oran, saydamlık/maske. Altında değiştirme adımları ve render komutu.
- `asset-manifest.csv`: hepsi `PENDING RIGHTS REVIEW`, `temp` sütunu dolu. VERIFIED'a yalnız kullanıcı onayıyla EP geçirir.
- Medya repoya girmez. Render public dizini MEDIA'dan kurulur (örnek: `productions/cost-culture/cc-rolex-waitlist-001/v4/render.ps1`).
- **Kabul testi:** aynı oranlı başka bir görsel `--props` ile verildiğinde kamera, zamanlama ve tipografi bozulmadan render alınabilmelidir.

## 7. Context ve token tasarrufu
- Aşama başına okuma listesi §1'deki tablodur; bir aşamaya fazladan belge verilmez.
- Playbook'tan yalnız R2.4 bloğu verilir: engine `#### R2.4` başlığından bir sonraki `####` başlığına kadar keser, yaklaşık 20 satır.
- REA: indeks (≈90 satır) yalnız plan'a gider. art ve build yalnız `/inputs/rea-excerpt.md`'yi okur. Raporun tamamı hiçbir aşamaya verilmez.
- V4 kodu build'e örnek olarak verilir. Sonnet yalnız `assets.json`, `cues.ts` ve ilgili bir Act dosyasını okur; bütün klasör okunmaz.
- Görsel girdi: review'a contact sheet + en fazla 6 geçiş şeridi; referans olarak V4 contact sheet'i. Tam kare seti verilmez.
- Tercihler `cs prefs --channel cost-culture` çıktısıyla verilir; JSON'un tamamı verilmez.

## 8. Değişmeyenler
- Hermes ortak kuralları (`common.md`): harici AI medya yasak, ücretli servis yok, yeni ses üretimi yok, kapılar ve `cs` komutları kullanıcının, `state.json` yazılmaz, VERIFIED işaretlenmez, commit yok.
- `publishable` hep false. Yayın kuralları ve G5 değişmez.
- AI & Product Building bu yöntemin dışındadır.

## 9. Entegrasyon oturumu için kontrol listesi
1. `cs-short.json` aşama sırası değişmez; yalnız prompt metinleri ve engine'in `/inputs` hazırlığı genişler.
2. Engine: `rea-excerpt.md` üretimi (indeks satırı → rapor satır aralığı → hash kontrolü); V4 contact sheet'in review'a kopyalanması; R2.4 kesiti.
3. Duman testi: mevcut bir prodüksiyonda yalnız plan + art çalıştırılır. Ölçüt: her teknik hikâye ihtiyacıyla gerekçeli ve CC-009 sahneleri kopyalanmamış. Sayı kota değildir.
4. **İlk gerçek üretimler (kullanıcı 2026-12-02):** entegrasyondan sonra sırayla CC-021 (`cc-shrinkflation-001`), CC-043 (`cc-small-logo-001`), CC-033 (`cc-airport-mall-001`). Bu üç üretim aynı zamanda Hermes'in yaratıcı kalite ve medya seçimi eğitimidir. Her birinin review'ı §5 kriterleriyle, medya seçimi `assets.selection.json` gerekçeleriyle değerlendirilir; dersler bir sonrakine aktarılır. Üretimi kullanıcı başlatır (G1 ve `cs start` ayrı adımlar).
5. Ölçüm: aşama başına giriş token'ı entegrasyondan önce ve sonra kaydedilir. Hedef, plan dışındaki aşamalarda belirgin artış olmaması.
