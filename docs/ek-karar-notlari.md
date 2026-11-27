# İyileştirme turu ekleri: karar notları (2026-11-27)

Bu dosyadaki iki konuda **kod yazılmadı**. Her bölüm ölçülen ya da okunan bilgiyi ve seçenekleri verir. Karar kullanıcınındır.

---

## A. NVENC H.264 ile render (GTX 1080 Ti)

### Ne istendi
- Final encode GPU'da (NVENC) yapılsın.
- Çıktı QC'nin High profil denetimini geçmeli (`qc.ts`, `TARGET.videoProfile` = High; farklıysa CRITICAL).

### Ölçülen durum
- **Sistem ffmpeg'i NVENC açamıyor** [çalıştırıldı]:
  - Sistem ffmpeg'i 9.0.1 full build (gyan.dev, WinGet).
  - `h264_nvenc` şu hatayla açılmıyor: `Driver does not support the required nvenc API version. Required: 13.1 Found: 13.0`. ffmpeg en az 610.00 sürücü istiyor.
  - Kurulu sürücü 582.78.
- **Bu kartın sürücüsü 610'a çıkmayacak** [resmi]:
  - NVIDIA'ya göre Maxwell, Pascal ve Volta için son sürücü dalı 580.
  - GeForce Pascal Ekim 2025'ten Ekim 2028'e kadar yalnız kritik güvenlik güncellemesi alıyor.
  - Kaynaklar:
    - https://nvidia.custhelp.com/app/answers/detail/a_id/5676/~/support-plan-for-maxwell%2C-pascal%2C-and-volta-series-geforce-gpus
    - https://nvidia.custhelp.com/app/answers/detail/a_id/5706/~/nvidia-quadro-support-plan-for-maxwell,-pascal,-and-volta-gpus
- **Remotion'ın paketli ffmpeg'i NVENC açıyor, ama render grafiği için yetersiz** [çalıştırıldı]:
  - Sürüm n7.1, yol `remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe`.
  - Çıktı High profil, `has_b_frames` 2, level 4.0.
  - Sentetik 30 sn testte 2.96 sn sürdü; sistem x264 medium aynı işi 6.71 sn'de yaptı. İkisi farklı ikili dosya olduğu için bu kıyas yalnız sentetiktir.
  - Render grafiğinin kullandığı şu filtreler bu derlemede yok: `perspective`, `overlay`, `fps`, `setpts`, `sidechaincompress`, `asplit`, `afade`, `pad`, `tpad`, `loop`, `gblur`, `zoompan`, `color`, `drawbox`. Bu yüzden grafiği çalıştıramaz.
- **Kazanç tavanı**, pilotun 60 sn'lik diliminde ölçüldü [çalıştırıldı]. Ölçüm salt okunurdu, çıktılar repo dışına yazıldı, önbellek ılıktı.

  | Adım | Süre |
  |---|---|
  | Final grafik, encode yok (`-f null`) | 7.9 sn |
  | Final grafik + x264 medium (bugünkü varsayılan) | 24.5 sn |
  | Final grafik + x264 veryfast | 14.4 sn, High profil |
  | Parça (chunk) adımı: S40 sahnesi, perspective, veryfast crf 12 | 19.2 sn |

  - Encode, video dakikası başına yaklaşık 16.5 sn tutuyor.
  - NVENC encode süresini sıfıra indirse bile 10 dakikalık videoda kazanç en fazla yaklaşık 2–2.5 dk olur.
  - Sürenin büyük kısmı CPU filtre grafiğinde geçiyor: parça adımı ve overlay PNG çözme. NVENC bu kısmı hızlandırmaz.

### Seçenekler
| | Seçenek | Kazanç | Maliyet / risk |
|---|---|---|---|
| a | Hiçbir şey yapma | — | — |
| b | `cs render --preset veryfast` bayrağını CLI'ya açmak. Kod hazır: `render.ts:30` `X264Preset`, `renderPreview(..., { preset })`; `cli.ts:404` bugün preset vermiyor | Dakika başına ~10 sn; High profil ölçüldü | Yeni bağımlılık yok. Aynı bitrate'te medium'a göre kalite biraz düşebilir; bayrak isteğe bağlı olur, varsayılan medium kalır |
| c | İkinci, eski bir ffmpeg full build kurmak (NVENC API ≤13.0) ve render'ı ona yönlendirmek | Dakika başına ~10–16 sn ([belirsiz], ölçülmedi) | Kurulumu kullanıcı seçer. Önce `h264_nvenc`'in gerçekten açıldığı doğrulanır. Bayrak isteğe bağlı olur, libx264 varsayılan kalır. NVENC açılmazsa render hata verir, sessizce x264'e düşmez. Çıktıya tam `cs qc` çalışır |
| d | Remotion'ın ffmpeg'iyle iki süreçli boru (sistem ffmpeg filtreler → Remotion ffmpeg encode) | c ile benzer | `node_modules` içindeki bir ikili dosyaya bağlı. Remotion güncellemesi yolu kırar. Önerilmez |

**Öneri:** şimdi (b); (c) yalnız kullanıcı isterse. Pilotun G4/G5'e bağlı render'ı hiçbir seçenekte yeniden alınmaz.

---

## B. 9b: rakip görünümü (`cs keywords --competitors`)

### Fikir
- Hedef terimlerde üst sıradaki videolar listelenir: başlık, kanal, yayın tarihi, süre, izlenme.
- Kaynak `search.list` (terim → video kimlikleri) ve `videos.list` (`snippet`, `contentDetails`, `statistics`).
- Çıktı yalnız `keywords/report.md`'ye bir bölüm olarak girer. Puan ya da tahmin üretilmez.

### Kota [resmi, developers.google.com/youtube/v3/determine_quota_cost, 2026-11-27]
- Sayfadaki ifade: "Projects that enable the YouTube Data API have a default quota allocation of 100 `search.list` calls, 100 `videos.insert` calls, and 10,000 units per day combined for all other endpoints."
- `search.list` kendi kova(bucket)sındadır: günde 100 çağrı, çağrı başına 1. Ayrıca her ek sayfa yeni bir çağrı sayılır.
- `videos.list` ve `channels.list` 1 birim.
- Kotalar Pasifik saatiyle gece yarısı sıfırlanır.
- **Önceki varsayım düzeltildi:** "search.list = 100 birim / 10.000 birim havuzu" bilgisi eskiydi. Repoda bu varsayıma dayanan metin yok.
- Sonuç: terim başına 1 `search.list` + 1 `videos.list` (50 kimliğe kadar) yeterli. 8 terim ≈ 8 search çağrısı + 8 birim. Yükleme kovası ayrı olduğu için `videos.insert` ile çakışmaz.

### Yetki
- Mevcut kapsamlar `oauth.ts:21`'de: `youtube.upload` + `youtube.force-ssl`. Analitik kapsamı (`yt-analytics.readonly`) ayrıca eklenir (`:25`).
- `force-ssl`, Data API'de okuma dahil tam erişim kapsamıdır. Bu yüzden herkese açık arama ve video okumak için yeni kapsam gerekmez [belirsiz: `search/list` sayfasının Authorization bölümü bu turda okunamadı].
- Yalnız API anahtarıyla (OAuth'suz) çağrının yeterli olup olmadığı [belirsiz]. Yazmadan önce resmi sayfadan doğrulanır.
- Kod yazılırsa uploader'ın OAuth istemcisi yeniden kullanılır. Yalnız GET yapılır, yazma çağrısı yapılmaz.

### Riskler
- `search.list` sonuçları kişiselleştirilmemiş API sıralamasıdır; YouTube arama sayfasındaki sıra ile aynı olduğu [belirsiz]. Rapor bunu "API sıralaması" diye etiketler.
- İzlenme sayısı anlık görüntüdür, tarihiyle yazılır.

### Karar gerekiyor
- `--competitors` yazılsın mı? Onay gelmeden kod yok.
- Onay gelirse ilk canlı çağrı, 9. maddedeki `cs keywords` canlı çağrısıyla birlikte, kullanıcıya sorularak yapılır.
