# Motion Playbook — bağlamsal teknikler T1–T7 (rossark-motion-skill incelemesinden)

> **Kullanıcı kararı 2026-12-02:** flow/sürekli hareket, doğal idle, overlap, follow-through ve anticipation **bağlamsal teknik** olarak kabul; T1–T7 bağlamsal onaylı, **zorunlu değil**. C&C sakin, kontrollü, premium ve belgesel kalır; AI kanalı dinamik olabilir. Hareket anlatıma hizmet eder; durgunluk ve es geçerlidir. Playbook'a giren notlar: R5.4, R6.7, R10.1, R14.1 (yer §12'deki kaldırılmış kanal maddelerinden açıldı). Sayılar `[öneri-denenmemiş]`; üçüncü taraf ya da türetilmiş, kalibre edilmedi. Kaynak: MIT © rossark0 (yalnız ilke; kod/metin alınmadı).

| # | Kural taslağı | Neden | Nereye |
|---|---|---|---|
| T1 | Tek hareket parçası ≥0,1 sn (30 fps'te 3 kare). Kısası yalnız kesim/vuruş senkronu/stagger aralığı. `seq()` `dur<0,1` uyarır. | 30 fps'te 1–2 karelik hareket titrer; `seq()` süreyi 1 kareye indirebiliyor (seq.ts:64) | R11.1/R11.4'e 1 satır |
| T2 | Büyük hareketten önce ters hazırlık: ana yolun %4–8'i, 0,10–0,20 sn, ardından kanal `arrive`/`camera` eğrisi, aşma yok. Küçük etiket/künyede yok. | R6.7 nitel; ajan sayı ister (R2.2) | R6.7 alt madde |
| T3 | Bağlı ikincil öğe ebeveyni 0,05–0,15 sn geriden izler, ebeveyn hareketinin %30–60'ı kadar geri kalır, aşmaz, ebeveyn durunca 0. Saniye tabanlı sarmalayıcı (`laggedS`); kare literali yok (R11.1). | `lagged` kare tabanlı; sayı yok | R6.7 alt madde |
| T4 | Bağlı nesne dönüşü bağlantı noktasından (askı/menteşe/çapa); `transformOrigin` açık yazılır, merkez yalnız vurgu ölçeği. | PriceTag.tsx:62 bunu zaten yapıyor, kural yok | R6.7/R10 |
| T5 | Ağırlık → süre: `enter_s_range` 0,267–0,4 içinde hafif etiket alt uç, ağır nesne üst uç. | token aralığı var, eşleme yok (upstream'de yazılı değil, bizim türetmemiz) | R11.3 |
| T6 | Ambient tutma (doğal idle): tutulan kahraman nesne/plaka/medya tek yönlü creep (≤%4 ölçek ya da ≤%1 yer değiştirme); metin/veri sabit; kayıtlı arayüze uygulanmaz. | CC-02 3 sn ölü süre ile uyumlu; bilinçli durgunluk da geçerli | R5.4 + R14.1 notları |
| T7 | Referans video ölçümü (renk anahtarlı kenar izleme, `motion_ref.py`) genlik/periyot **ilke** kanıtıdır `[ölçüldü-referans]`; süre/eğri token'ı kopyalama kaynağı değil. | R10.2 ile uyumlu | R10.2 notu |

## Çelişkilerin çözümü (2026-12-02)
1. **Flow ↔ R10.1/R11.3:** aşmasız, monoton anahtar-poz izi C&C'de kullanılabilir; aşma, geri sekme ve yay yok (R10.1 notu). Anticipation ve follow-through da aşmasız, ease ile.
2. **Ambient idle ↔ R5.4 / R14.1 / R7.3:** idle hareketli grup sayılır (R5.4); storyboard `intent` satırında açıkça yazılır, yazılmayan kayma kusurdur (R14.1 örneği); metin ve veri sabit kalır (R7.3).
3. **AI kanalı:** R10.1 yalnız C&C; AI kanalında hareket dinamik olabilir (R10.1 istisnası).
4. Bakım notu (açık): `fxGallery.tsx:36` `lagged(xAt, f, 3)` kare literali R11.1 ile gerilim; galeri prodüksiyon değil, değiştirilmedi.

## Ayrıca (huashu-motion'dan) — Playbook'a eklenmedi
Slide testi ("zemin üstünde başlık = slayt"; her tutuş poster; değişim açıklar) C&C V1 geri bildirimiyle örtüşür; `creative-direction` skill'ine yaklaşım seçimi adımıyla girdi ([adaptive-creative-direction.md](adaptive-creative-direction.md)). Launch-film sayısal eşikleri ve "enerjik varsayılan" **REJECT** (korpus yok, C&C ile çelişir).
