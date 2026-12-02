# Yayın (aşama 21–23)

Durum: **uygulandı (2026-11-26), sahte transport testleriyle; canlı yükleme henüz yapılmadı.** Kod: `tools/src/publish/` (package.ts, upload.ts), testler: `tools/test/publish.test.ts`. Bu belge plan §11'deki açık karar 3'ün (a) seçeneğidir: yayın kuralları ayrı bir skill'de değil burada, [CLAUDE.md](../CLAUDE.md) "Yayın gizlilik kuralı" bölümünde ve uploader kodunda tutulur. `produce` skill'i PUBLISHING aşamasında bu belgeye bağlanır (skill sayısı 13 kalır).

Çelişki olursa CLAUDE.md'deki "Yayın gizlilik kuralı" geçerlidir; bu belge onu tekrar etmez, uygulamasını tarif eder.

## Kararlar (2026-11-25)
Üç karar kullanıcının yetki devriyle EP tarafından seçildi ("hangisi mantıklıysa"). Kullanıcı istediği an değiştirebilir.

| # | Karar | Seçim | Gerekçe |
|---|---|---|---|
| 1 | Unlisted yayın `published` sayılır mı? | **Hayır.** `publish_status = uploaded_unlisted`, vault durumu `in-production` kalır | Unlisted video kanalda görünmez ve kitleye ulaşmaz; `published` yalnız `public` doğrulanınca yazılır |
| 2 | G5'i kim çalıştırır? | **Yalnız kullanıcı**, kendi etkileşimli terminalinde: `cs gate approve G5 <paket-kodu>`. `!` öneki **artık çalışmaz** (2026-12-01, açık karar 30) | Denetim `cs` içindedir, model fark etmez. Claude Code hook'u ve `.claude/settings.json` ek katmandır |
| 3 | `publishing` skill'i olacak mı? | **Hayır**, seçenek (a): bu belge | Planın 13 skill sınırı ve "yeni skill ekleme" talimatı |

## Akış
1. **Aşama 21:** `cs export-final` → `render/final.mp4` (G4 önizlemesiyle aynı hash), `cs captions` → `captions.srt`, `cs manifest attribution` → atıf bloğu.
2. **Aşama 22 — paket:** `npm run cs -- publish <id> --preview`
   - Önce yerel denetimler (ağsız): G4 geçerli, `final.mp4` sha256 = G4 önizlemesi; `publishing-metadata.md` `status: approved` ve YouTube sınırları; atıf bloğu açıklamada birebir; `thumbnail.json` seçili aday (sha256, JPEG, ≥640 px, ≤2 MB); altyazı dosyası; `publish_at` varsa en az 15 dakika ileride.
   - Sonra yalnız okuma: token yenileme + `channels.list mine`; tek kanal olmalı ve handle `brand-tokens.json` ile aynı olmalı.
   - `publish-package.md` yazılır: insan okur bölüm + makine okur JSON. Paket sha256'sı JSON'dan hesaplanır; **paket kodu** = ilk 8 hex. Aynı dosyalar her zaman aynı baytı ve aynı kodu verir.
3. **G5:** kullanıcı paketi okur ve kendi etkileşimli terminalinde `npm run cs -- gate approve G5 <paket-kodu>` çalıştırır. Kayıt şunlara bağlanır: `publish-package.md`, `publishing-metadata.md`, `captions.srt`, `media:render/final.mp4`, `media:render/thumbnail/thumbnail-A.jpg`. Bunlardan biri değişirse G5 geçersizdir; yeni `--preview` yeni kod üretir.
4. **Yükleme (kullanıcı, kendi etkileşimli terminali):** `npm run cs -- publish <id>`. Yarıda kalırsa ya da işleme bitmemişse yeniden çalıştırma da kullanıcınındır.
   - G5 ve paket **ağdan önce** yeniden doğrulanır (token yenileme dahil hiçbir çağrı yapılmaz). Kanal kimliği paketteki kanalla aynı olmalı.
   - `videos.insert` resumable, `part=snippet,status`, gövdede açık `status.privacyStatus: private`. İstek tek bir kapıdan (`guardedInsert`) geçer; private değilse, `part=status` yoksa ya da `publishAt` varsa istek gönderilmez.
   - Parçalı yükleme (256 KiB katı, varsayılan 32 MiB). Sunucu hatasında üstel bekleme ile yeniden deneme, sonra oturum durumu sorgusu. Oturum düşerse (404/410) yeni oturum.
   - **Journal:** `.cs-local/uploads/<id>/<video-sha256>.json` (gitignore). Oturum adresi, onaylanan bayt, video kimliği, uygulanan metadata/küçük resim/altyazı hash'leri, yayına alma kaydı. Yeniden çalıştırma kaldığı yerden sürer; aynı dosya iki kez yüklenmez. Oturum adresi kimlik bilgisi sayılır: log, hata metni ve `state.json`'a yazılmaz.
5. **Doğrulama:** `videos.list part=snippet,status,processingDetails`. Gizlilik private değilse video private'a çekilir (tam status nesnesiyle, `publishAt` silinir), olay journal'a yazılır, komut durur. Ardından metadata (başlık, açıklama, etiketler, kategori, diller, lisans, yerleştirme, çocuk/sentetik beyanı) geri okunup karşılaştırılır, farklıysa güncellenip yeniden okunur; `thumbnails.set` ve `captions.insert|update` uygulanır. Küçük resmin görseli API'den geri okunamaz [belirsiz]; Studio'da bakılmalı.
6. **Hedef private ise** burada biter: `publish_status = uploaded_private`.
7. **Yayına alma** (hedef unlisted / public / zamanlı), hemen öncesinde: G5 + paket yeniden doğrulanır; journal'daki video sha256'sı G5'dekiyle aynı; metadata/küçük resim/altyazı bu paketle uygulanmış; `uploadStatus=processed` ve `processingStatus=succeeded` (bitmediyse çıkış kodu 3, video private kalır, komut sonra yeniden çalıştırılır); zaman kuralı yeniden. Mevcut status okunur, yalnız gizlilik (ve `publishAt`) değişmiş **tam** status gönderilir, yeniden okunur; fark varsa private'a çekilir. `fixture` prodüksiyonlarda bu adım kapalıdır.
8. **Aşama 23:** public doğrulanınca `publish_status = published` ve vault notu `published` olur (`published_at`, `youtube_url`, `video_id`). Unlisted → `uploaded_unlisted`, zamanlı → `scheduled`; vault `in-production` kalır.

Hata, belirsizlik ya da uyuşmazlık durumunda video `private` kalır; hiçbir hata yolu görünürlüğü artırmaz. Hedefi sonradan değiştirmek (ör. private → public) = metadata'da `target_privacy` + yeni `--preview` + yeni G5; video yeniden yüklenmez.

## İnsan oturumu ve gerçek sınır
Kullanıcı kararı 2026-12-01 ([açık karar 30](architecture.md#açık-kararlar)). Kod: `tools/src/publish/human.ts`; testler: `tools/test/publish.test.ts`.

**Denetlenen:** `approveG5` (G5 kaydını yazan) ve `requireG5` (yüklemeden ve yayına almadan hemen önce kaydı kullanan) şunları ister: stdin ve stdout terminal (TTY) · bilinen ajan ortam değişkeni yok (`CLAUDECODE`, `CLAUDE_CODE_ENTRYPOINT`, `AI_AGENT`, `CODEX_*` listesi). Ret, ağ çağrısından ve state yazımından öncedir. `--preview` herkese açıktır. Açma değişkeni yoktur. Yeni bir onay kaydı eklenmedi.

**Kullanım:** PowerShell ya da Windows Terminal'de `npm run cs -- doctor` → "insan oturumu" satırı `OK` olmalı. Git Bash (mintty) terminal sayılmayabilir [belirsiz]. Olumlu yol (gerçek terminalde geçmesi) henüz kullanıcı tarafından denenmedi [belirsiz].

**Sınanan:** Claude Code ortamı ve borulu (TTY'siz) süreç reddedilir [çalıştırıldı]. **Sınanmayan:** Codex ve Hermes'in gerçek oturumları. Komutu sanal terminalde çalıştıran bir araçta TTY koşulları geçer ve geriye yalnız `CODEX_*` işaretleri kalır (alt sürece geçip geçmedikleri [belirsiz]); Hermes için bilinen bir işaret yoktur. Her worker türünün içinde bir kez `npm run cs -- doctor` çalıştır: "insan oturumu" `OK` diyorsa o araç bu denetimin kapsamında **değildir**.

**Güvenlik sınırı değildir.** Kasıtlı bir süreci durdurmaz:
- G5 kaydı imzasızdır. `state.json`'a yazabilen bir süreç geçerli görünen bir kayıt üretebilir [çalıştırıldı, sahte transport testi]. Ajan oturumunda `cs publish` onu yine reddeder; ama kullanıcı kendi terminalinde `cs publish` çalıştırırsa kayıt kabul edilir. Gerçek bir onaydan **sonra** da bir worker metadata'yı değiştirip `--preview`'u yeniden çalıştırabilir ve yeni kod için kayıt yazabilir; senin `cs publish`'in o paketi yükler. Çalıştırmadan önce `publish-package.md`'deki kodun ve hedefin kendi onayladığınla aynı olduğuna bak; `cs publish` ilk ağ çağrısından önce kodu, hedefi ve kayıt zamanını yazar (durmak için Ctrl+C; komut onay beklemez).
- Süreç sanal terminal (pty) açabilir, ortam değişkenlerini silebilir, fonksiyonu kendi oturum bilgisiyle çağırabilir ya da kodu değiştirebilir.
- `.env`'deki `YOUTUBE_REFRESH_TOKEN` aynı Windows kullanıcısıyla çalışan her sürece okunabilir; token ile YouTube API'si `cs` olmadan çağrılabilir. `.claude/settings.json` `.env` için yalnız yazmayı sorar, okumayı kısıtlamaz.

**Gerçek sınır** token ve dosya yalıtımıdır: refresh token'ın worker'ların okuyamadığı bir yerde (ayrı işletim sistemi kullanıcısı ya da yalnız yayın anında sağlanan kimlik) durması ve worker'ların `.env` ile `state.json`'a erişemeyen bir sandbox'ta çalışması. Bu kurulmadı.

## OAuth
Kurulum 2026-11-26'da yapıldı. Kod: [tools/src/publish/](../tools/src/publish/), testler: [tools/test/youtube-oauth.test.ts](../tools/test/youtube-oauth.test.ts) (sahte transport kullanır, ağa çıkmaz).

- **İstemci:** Google Cloud'da Desktop app tipi OAuth istemcisi. Değerler `.env` dosyasında durur: `YOUTUBE_CLIENT_ID` ve `YOUTUBE_CLIENT_SECRET`.
- **Yönlendirme:** `YOUTUBE_REDIRECT_URI=http://127.0.0.1:8765`. Bu, loopback IP ve açık porttur; port `.env` içinden değiştirilebilir. Desktop istemcilerde loopback adresi Console'a kaydedilmez [resmi, native-app].
- **Akış:** `access_type=offline`, `prompt=consent`, PKCE S256 ve `state` kullanılır. Yerel sunucu yalnız 127.0.0.1'de dinler ve en çok 5 dakika bekler.
- **Kapsamlar:** `youtube.upload` + `youtube.force-ssl` (yayın için zorunlu) + `yt-analytics.readonly` (yalnız `cs analytics`; yoksa yayın etkilenmez, `youtube check` NOT yazar).
  - `youtube.upload` tek başına `videos.list` / `videos.update` / `channels.list` / `captions` çağrılarını yetkilendirmez [resmi, discovery doc].
  - Bu durumda gizlilik kuralının 5. maddesi (insert sonrası doğrulama) ve 7. maddesi (private'a geri çekme) uygulanamaz.
- **Token saklama:** kullanıcı kararıyla (2026-11-26) refresh token `.env` içinde `YOUTUBE_REFRESH_TOKEN` olarak durur.
  - Bu, CLAUDE.md'deki "OAuth token'ları `.cs-local/`" ifadesinden bir sapmadır. İki konum da gitignore'dadır.
  - `cs` açılışta `YOUTUBE_*` değişkenlerini ortamdan siler; böylece ffmpeg, Remotion ve whisper bunları devralmaz.
  - Access token yalnız bellekte tutulur. Hiçbir değer terminale ya da günlüğe yazılmaz; hata metinleri temizlenir.
- **Komutlar:**
  - `npm run cs -- youtube auth`: tarayıcıda Google girişi açar → token `.env`'e yazılır → ardından `check` çalışır.
  - `npm run cs -- youtube check`: token yenilemeyi, kapsamları, `channels.list mine` (handle, kanalın `brand-tokens.json` → `channel.handle` değeriyle karşılaştırılır; ör. `@costandculture`) ve kategori 20'nin atanabilir olup olmadığını dener. İkisi de video yüklemez.
- **Süre:** OAuth uygulaması *External + Testing* durumundaysa refresh token 7 gün sonra geçersiz olur [resmi]; `auth` bunu uyarır. Kalıcı token için uygulama *In production*'a alınmalıdır. `invalid_grant` hatası alırsan `youtube auth` komutunu yeniden çalıştır.

## Yayın sonrası analitik (`cs analytics`, 2026-11-27)
- `npm run cs -- analytics <id>` yalnız okur: token yenileme (POST) dışında her istek GET'tir; YouTube'da hiçbir şey değiştirmez, state'te yalnız `analytics` olayı ekler.
- Kaynaklar [resmi]: YouTube Analytics API v2 `reports.query` (`ids=channel==MINE`, `filters=video==<id>`), Data API `videos.list part=snippet,contentDetails`.
- Çeker: toplamlar (izlenme, izlenme süresi, ort. izleme süresi/yüzdesi, abone ±, beğeni, yorum, paylaşım), günlük seri, trafik kaynakları (`insightTrafficSourceType`), tutma eğrisi (`elapsedVideoTimeRatio` → `audienceWatchRatio`, `relativeRetentionPerformance`).
- Tutma eğrisi `edit-plan.json` + `words.json` sahne zamanlarına eşlenir; en çok izleyici kaybedilen 5 sahne raporlanır. Plan süresi YouTube süresinden 2 sn'den fazla saparsa rapor uyarır.
- Çıktı: `productions/<channel>/<id>/analytics/<YYYY-MM-DD>.json` (Istanbul tarihi) + `analytics/report.md` (son çalıştırma).
- Önerilen zamanlar: yayından ~48 saat, 7 gün, 28 gün sonra. Veri 48–72 saat gecikir; boşsa hata değil, rapor "Henüz veri yok" der.
- Gösterim (impressions) ve CTR bu API'de yok; şimdilik YouTube Studio'dan okunur. Reporting API sonraya bırakıldı.
- Kurulum (kullanıcı): Google Cloud'da "YouTube Analytics API"yi etkinleştir → OAuth onay ekranı → Data Access'e `yt-analytics.readonly` ekle → `npm run cs -- youtube auth` (tüm kutuları işaretle).
- Arama terimleri (2026-11-27): `insightTrafficSourceDetail` + `insightTrafficSourceType==YT_SEARCH`, `sort=-views`, `maxResults=25` [resmi]. Bu terimler raporda "Arama terimleri: hedeflenen ↔ gelen" bölümüne yazılır.
  - `keywords/summary.json` varsa bölümde üç liste olur: hedeflenip gelen, hedeflenip gelmeyen, hedeflenmeden gelen.
  - Görünmeyen YouTube araması izlenmesi ayrıca yazılır.
  - Bu rapor hata verirse diğer raporlar yine yazılır; hata nota düşer.
  - Anlık görüntüde `search_terms` ve `keywords_targeted` alanları isteğe bağlıdır; eski `analytics@1` dosyaları okunmaya devam eder.
- idea-evaluator yayınlanmış videoların `analytics/report.md` dosyalarını "Geçmiş videolardan sinyal" olarak okur. Bu dosyalardan tahmin üretmez.
- Vault fikir notuna özeti EP elle yazar; komut vault'a yazmaz.

## Arama sinyali (`cs keywords`, 2026-11-27)
- `npm run cs -- keywords <id> [--seed "<q>"]… [--max-seeds 8] [--max-requests 250] [--hl en] [--gl US]`: YouTube otomatik tamamlama önerilerini toplar. Aşama 22'de, metadata onaylanmadan önce çalışır.
- Uç nokta `suggestqueries.google.com/complete/search?client=firefox&ds=yt` **resmi değildir** ve belgesi yoktur [belirsiz]. Biçim değişirse komut hata verir, hiçbir şey uydurmaz. Yetkilendirme başlığı gönderilmez; istekler sıralıdır ve aralarında 300 ms bekleme vardır.
- Tohumlar şunlardan gelir: fikir başlığı (vault), `title-options.md` adayları ve `--seed` değerleri. Her tohum 31 sorguya genişletilir (tohum, a–z, vs / is it / how, how <tohum>). İstek sayısı `--max-requests` değerini aşarsa komut ağa çıkmadan durur.
- Önbellek `keywords/<İstanbul-tarihi>.json` dosyasıdır ve her başarılı istekten sonra yazılır. Aynı gün yeniden çalıştırınca ağa gidilmez; yarıda kalan çalıştırma kaldığı yerden sürer. HTTP 200 dışı yanıt ya da biçim hatası rapor yazdırmaz.
- Çıktılar: `keywords/report.md` (kümeler, başlık × terim tablosu, etiket önerisi ≤500 karakter, ölçülen / ölçülmeyen) ve `keywords/summary.json` (hedeflenen terimler; `cs analytics` bunu okur).
- **Ölçülmeyenler:** arama hacmi, sıra, CTR ve izlenme tahmini. Öneri sırası sıklık sinyali değildir. Başlıkların "Arama uyumu" puanını komut vermez, EP verir.
- `publishing-metadata.md` `approved` değilse yalnız `## Önerilen etiketler (cs keywords, <tarih>)` bölümü yazılır ya da yenilenir. Frontmatter'daki `tags` ve Description değişmez. `approved` dosyaya dokunulmaz, çünkü sha256'sı G5 paketine bağlıdır.

## Paket denetimi ve tutma analizi (`cs packaging`, `cs retention`, 2026-12-01)
- `npm run cs -- packaging <id>`: başlık + kapak brief'ini tek vaat olarak denetler. Danışma; `cs publish` okumaz, `publishing-metadata.md`'ye yazmaz.
- `npm run cs -- retention <id> --csv <dosya>`: Studio CSV'si ya da `cs analytics` anlık görüntüsünden ağsız analiz.
- Biçim, eşikler ve sınırlar: [editorial-signals.md](editorial-signals.md) § 2–3.

## Bölümler (`cs chapters`, 2026-11-27)
- `npm run cs -- chapters <id> [--intro-label "Intro"]` ağa çıkmaz. Bölüm noktalarını şuradan alır: `overlay-plan.json` içindeki `ChapterCard` öğeleri. Zamanı, intro ve es'ler uygulanmış zaman çizelgesinden alır: es'le başlayan kart için es başlangıcı, öbür kartlar için kelimenin başlangıcı.
- Kart yoksa G2'de onaylı `script.vN.md` dosyasının `##` başlıklarına düşer. Her başlığın gövdesindeki ilk 6 kelime `words.json`'da sırayla aranır. Aramada sayı okunuşu farkı (19th / nineteen) ve en fazla 2 kelimelik kayma tolere edilir. Bulunamazsa açık hata verir.
- Damgalar **aşağı yuvarlanır**. Biçim `M:SS`, bir saatten uzun videoda `H:MM:SS`. 0:00 satırının adı `--intro-label` ile verilir. İlk nokta 10 sn'den erkense o nokta 0:00'a çekilir ve intro satırı eklenmez.
- Çıktı `chapters.suggested.md` dosyasıdır (tablo, ham saniye, kaynak, denetim). `publishing-metadata.md` `approved` değilse ona yalnız `## Önerilen bölümler (cs chapters)` bölümü yazılır; Description bloğu değişmez. `approved` dosyaya dokunulmaz. Description'a alma kararı kullanıcınındır.
- Denetim [resmi, support.google.com/youtube/answer/9884579, okundu 2026-11-27]: ilk damga 0:00 olmalı, en az 3 damga olmalı, damgalar artan sırada olmalı, her bölüm en az 10 sn olmalı.
  - Kurallar yalnız açıklamada satır başında damga varsa uygulanır.
  - Metadata okunurken (`validateMetadata`) her zaman çalışır.
  - Son bölümün uzunluğu yalnız `cs publish --preview`'da denetlenir. Süre, G4'e bağlı `qc/measurements.json` dosyasından yalnız okunur; `cs qc` yeniden çalıştırılmaz.

## Henüz yapılmayanlar
- Zamanlı yayının `publishAt` aşamasında video public olduğunda aşama 23'e geçiş (vault `published`) elle `cs publish` yeniden çalıştırılarak doğrulanmalı; otomatik izleme yok.
