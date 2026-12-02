# Editoryal sinyaller: açılış · paket · tutma · yeniden kullanım

Model-agnostik tek kaynak (Claude, Codex ya da elle). Her şey dosya + `npm run cs -- …` ile çalışır; slash komutu gerekmez. Mekaniklerin bir bölümü [youtube-agent-skill](https://github.com/jakeschincariol/youtube-agent-skill) (MIT) projesinden uyarlandı: [NOTICE](../tools/src/editorial/NOTICE.md).

**Ortak kurallar**
- Hepsi **danışma** aracıdır: kapı değil, performans tahmini değil, otomatik kazanan yok. Hiçbir komut `publish`, `render` ya da kapı akışını değiştirmez.
- Komutlar salt okunur; dosya yalnız `--out` ile yazılır ve var olan dosyanın üzerine yazılmaz.
- Ağ, OAuth, ücretli servis ve harici medya üretimi yok.

| Komut | Ne zaman | Kim okur |
|---|---|---|
| `cs hooks <id>` | `script.v1.md` sonrası, G2 öncesi | senaryo sahibi |
| `cs packaging <id>` | metadata `approved` olmadan önce (aşama 22; taslağı G2 sonrası da yapılabilir) | EP / yaratıcı yön |
| `cs retention <id> --csv …` | yayından sonra, gerçek veri varsa | yaratıcı yön |
| `cs clips <id>` | uzun videonun `words.json`'ı varken | yaratıcı yön → hazırlık |

## Karar yetkisi (otonom çalışma)
- Rutin editoryal seçimi (hook, başlık, kapak brief'i, klip adayı, düzeltme denemesi) **görevli model yapar**: alternatifleri karşılaştırır, seçer, gerekçeyi prodüksiyon dosyasına yazar ve sonraki adıma geçer. "Hangisini istersin?" diye beklemez.
- Her seçim `karar: <model/rol>` (JSON'da `by`) taşır. Kullanıcının açıkça onaylamadığı hiçbir şey "kullanıcı onayladı" diye yazılmaz; `approved_by`, `verified_by: user` ve `status: approved` bu belgeyle atanmaz.
- Değişmeyenler: G1–G5, `cs start`, ücretli çağrı onayı ve yayın gizlilik kuralı ([CLAUDE.md](../CLAUDE.md)). Bu belge hiçbir kapıyı otomatikleştirmez. G5 ve `--preview` dışındaki `cs publish` yalnız kullanıcının etkileşimli terminalinde çalışır.

## 1. Açılış (hook)
**Pencere formata göre:**

| Format | Açılışın işi |
|---|---|
| Uzun video | İlk 15–30 sn: başlığın vaadini ilk cümlede doğrula · kapanmayan bir soru aç · payoff'un var olduğunu göster |
| Short / Reel | İlk cümle ≤ ~14 kelime (~5 sn) ve ilk kare birlikte: vaat + tek soru. Uzun videonun 15–30 sn yapısı uygulanmaz; "kanıt gösterme" ayrı bir vuruş değildir |

**Adaylar:** uzun videoda 5, Short'ta 3 **tek satırlık** aday (tam taslak değil), en az 3 farklı mekanikten. Short'taki 3 aday hız kuralının kalıcı istisnasıdır (açık karar 31); uzun analiz, rapor ya da ek onay yoktur. Seçim ölçütü marka, doğruluk ve anlatıdır. `story-analysis.md` içine:

```markdown
## Hook adayları
- H1 · the-contradiction · "…"
- H2 · the-receipt · "…"
- H3 · the-question · "…"
- Seçim: H1 · <neden; hangi payoff'a bağlanıyor> · karar: <model/rol>
```

Sonra `npm run cs -- hooks <id>` (ya da `--channel <kanal> --hook "…"`). Kalıp listesi: [hook-formulas.json](../tools/src/editorial/hook-formulas.json) (21 upstream + 4 repo mekaniği; `fit`: core · careful · avoid). Kalıp seçmek zorunlu değildir; her kalıbın `fails_when` satırı kanıt koşuludur.

**Çıktı:** AI & Product Building'de özellikler + kanal ağırlıklı yardımcı sayı. **Cost & Culture'da bileşik sayı yoktur** (yalnız özellikler ve uyarılar): sözcük sayımı soru ve "you" cümlelerini sakin bir çelişkinin üstüne koyuyor.

**Sinyalin sınırı:** sözcük sayar. Anlamsal çelişkiyi ("iki fiyat") görmez, yazıyla sayıyı deftere bağlayamaz. Düşük sinyal "bir daha bak" demektir; yüksek sinyal hiçbir şey vaat etmez.

**Vaat ve payoff (okuyarak, zorunlu):** (1) açılış başlığın vaadini doğruluyor mu; (2) son bölüm açılışta açılan soruyu açıkça kapatıyor mu; (3) açılıştaki her olgu claim-ledger'da mı.

### Marka merceği
| | Cost & Culture | AI & Product Building |
|---|---|---|
| Merak kaynağı | ekonomik çelişki, beklenmedik olgu, gizli mekanizma | teknik problem, gerçek uygulama, beklenmeyen teknik çıkarım |
| Güç | somut rakam + anlatı gerilimi + kanıt | ölçülmüş sonuç + öğrenme değeri |
| Ton | sakin, kesin, ölçülü lüks | açık, pratik, dürüst |
| Kaçın | "you/kayıp" baskısı, süperlatif, liste/uyarı kalıpları, bağırma | gösterilmeyen sonuç, abartılı AI iddiası |
| Araç çıktısı | bileşik sayı yok; risk/bedel ve doğrudan hitap yalnız bilgi | yardımcı sayı; risk/bedel ve hitap düşük ağırlıkla |

## 2. Paket: başlık + kapak
Başlık ve kapak tek vaattir. İsteğe bağlı dosya `productions/<kanal>/<id>/packaging.json` (EP ya da görevli model yazar; alt ajan yazacaksa önce `AGENT_WRITES` güncellenmeli):

```json
{
  "schema": "creator-studio/packaging@1",
  "format": "short",
  "candidates": [
    { "id": "T1", "title": "…", "thumbnail_text": "", "visual": "konu, kadraj, kaynak görsel, kontrast",
      "relation": "görsel başlığa ne ekliyor", "promise": "tek cümle", "claims": ["C1"] }
  ],
  "selected": { "id": "T1", "reason": "…", "by": "<model/rol>" }
}
```

Dosya yoksa komut `title-options.md` başlıklarını ya da `--title` / `--thumb` değerlerini denetler.

- Denetlenen: uzunluk, dar ekran kesimi, tekrar, belirsiz/jenerik ifade, yanıltıcı çıkarım sözcükleri, defterde olmayan rakam ve iddia, senaryoda karşılığı olmayan vaat, marka tonu.
- **Kapak metni zorunlu değildir**; kelime sayısı ve 40/60 karakter eşikleri sezgidir [web]. Cost & Culture'da güçlü gerçek fotoğraf + kompozisyon + minimal tipografi metinden önce gelir.
- **Brief ≠ görsel.** `visual` yalnız tariftir. Görsel ayrı adımdır: `cs motion render --thumbnails` (VERIFIED arka plan) ya da kullanıcının verdiği görsel. Harici görsel/video üretim servisi kullanılmaz.
- Format: uzun video → YouTube küçük resmi 16:9 · Short → ilk kare kapak gibi okunmalı [belirsiz] · Reel → profil ızgarası kırpar [belirsiz], konu ortada.
- Seçilen başlık `publishing-metadata.md`'ye EP tarafından taşınır; metadata onayı ve G5 akışı değişmez. Arama sinyali ayrı komuttur (`cs keywords`).

## 3. Tutma geri bildirimi
Gerçek yayın verisi gelene kadar pasiftir.

1. Studio → video → Analitik → Etkileşim → izleyici tutma → dışa aktar (CSV). Ya da var olan `analytics/<tarih>.json` (`cs analytics`).
2. `npm run cs -- retention <id> --csv <dosya> [--duration <sn>] [--axis percent|seconds] [--out productions/<kanal>/<id>/analytics/retention-<tarih>.md]`
3. Rapor: açılış kaybı · videonun kendi eğrisine göre ani düşüşler · hızlanan kademeli kayıp · yükselişler; her biri anlatım (`words.json`), sahne (`storyboard.md`, yoksa `edit-plan.json`) ve ses ipuçlarıyla eşlenir.

| Araç varsayılanı | Uzun | Short |
|---|---|---|
| Açılış penceresi | 30 sn | 3 sn |
| Ani düşüş (bitişik hızlı adımlar birleştikten sonra) | ≥3 puan; adım hızı medyanın ≥3 katı; en çok 20 sn | ≥5 puan; ≥2,5 katı; en çok 5 sn |
| Kademeli pencere | 30 sn, ortalamanın ≥1,4 katı | 10 sn, ≥1,4 katı |

- Bunlar ölçüt değildir; "sağlıklı/kötü" hükmü verilmez. Kanalda birkaç gerçek video birikince değerler gözden geçirilir.
- **Neden bilinmez.** Görsel değişim, anlatım, tempo, müzik ve kurgu ayrı ayrı incelenir; öneri bir deneme olarak yazılır.
- Studio CSV sütun düzeni gerçek dosyayla doğrulanmadı [belirsiz].
- Sentetik veri `SENTETİK` etiketi alır (`--synthetic` ya da CSV'de `# synthetic` satırı) ve `productions/` altına yazılamaz.
- Duraklama "hata" değildir; hız için anlamlı sessizlik kesilmez.

## 4. Uzun video → Short / Reel
`npm run cs -- clips <id> [--min 20] [--max 55] [--out <rapor.md>]` yalnız aday aralık önerir; medya kesmez.

- Seçim ölçütü: bağlamsız anlaşılır · kendi açılışı var · iddia → gelişme → payoff · cümleyle biter. **Sayı zorunluluğu yok.**
- Görevli model her aday için karar ve gerekçe, yeni açılış (gerekirse), ilk 2 sn ekran metni, döngü, 9:16 kadraj yazar.
- **KLİP** (mevcut görüntü + mevcut ses): kesim ve yeniden dizme. Kendi 16:9 grafikleri 9:16'da yeniden kompoze edilir, ortadan kırpılmaz.
- **TÜREV** (yeni senaryo ya da ses): ayrı prodüksiyondur; fikir → G1 → `cs start` → kendi kapıları. Cost & Culture'da yeni ses ücretlidir ve açık onay ister.
- **Carousel:** repoda henüz Carousel üretim hattı yok (kit pilot sonrası, [CHANNEL.md](../channels/cost-culture/CHANNEL.md)). Kit yazıldığında aynı `research.md`, `claim-ledger.md` ve senaryo bölümleri girdi olur; şimdi yalnız aday notunda "Carousel'e uygun mu" işaretlenir.

## 5. Hermes araştırmasını okuma
Rakip verisi toplama Hermes'indir; burada scraper, zamanlayıcı ya da ikinci veri hattı kurulmaz; `hermes/raporlar/` yalnız okunur. Kanal medyanına göre kat (`ratio`, `channel_median`) Hermes CSV'sinde zaten vardır. Kullanmadan önce:

1. **Bilinen hata:** 2026-11-30 `cost-culture-content-performance.csv`'de 434 Short satırının yalnız 9'u süre olarak Short olabilir (414'ü 3 dakikadan uzun, 11'i oynatma listesi; 9 kanal). **Bu dosyanın hiçbir Short medyanı, katı ya da format kıyaslaması performans sinyali sayılmaz.** Kanıt ve düzeltme: [handoff](hermes-handoff-format-siniflandirma.md).
2. **Her yeni dosyada:** Short'ta `duration` ≤180 sn, süre ve `video_id` geçerli (`PL…` değil), aynı kimlik tek formatta; boş `views` medyana girmez; kanal+formatta <4 dolu satır varsa kat anlamsızdır.
3. Video yaşı farklıdır; yeni video ile yıllık video aynı kat ile karşılaştırılmaz.
4. Yapı analizi **okuyarak** yapılır (hangi çelişki, hangi vaat, hangi payoff); başlık regex'iyle sınıflandırma bu nişte çoğunlukla eşleşmez ve "neden tuttu" kanıtı değildir.
5. Kat, başlığın ya da hook'un nedensel etkisini göstermez.

## 6. Kurgu ve bölümler (mevcut araçlar)
- Tekrar / fazla / eksik kelime: `cs narration-diff`. Es kesimi: `cs pauses snap`. Sessizlik ölçümü: `cs qc`. Transkript boşluğu görsel kurgu hatası sayılmaz; anlamlı sessizlik silinmez; otomatik kesim motoru yoktur.
- YouTube bölümleri: `cs chapters` (yalnız uzun video).
