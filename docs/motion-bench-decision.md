# Cost & Culture motor benchmark'ı — karar raporu (geçici)

Tarih: 2026-11-30 · Kaynak plan: `C:\Users\bartu\.claude\plans\pasted-content-id-605c-creato-optimized-pnueli-of-39b55eb7-ca1a-4d0e-a4e5-936b6943558d.md` (§9–§10) · Brief: [experiments/motion-bench/spec/brief.md](../experiments/motion-bench/spec/brief.md)

## 0. Durum ve plandan sapma
- **Karar geçicidir.** Plan §9 ve Doğrulama 4'e göre karar, akıcılık ve ses senkronu puanı kullanıcı videoyu normal hızda izledikten sonra yazılır. Kullanıcı bu raporu o adımdan önce istedi (2026-11-30). Kullanıcının son kararı önceliklidir; bu yüzden rapor yazıldı ve sapma burada açıkça belirtiliyor.
- Puanlar **örneklenmiş kare incelemesine** dayanıyor. Normal hızda izleme yapılmadı. Anlatım senkronu da yapılmadı: kör video fikstür sesle üretildi, kullanıcının scratch anlatımı henüz yok. Bu yüzden "akıcılık" satırları **[belirsiz]**.
- Dördüncü geçiş başlatılmadı. Render, pipeline değişikliği, commit ve push yapılmadı.

## 1. Kör anahtar
`D:\creator-studio\review\cost-culture\motion-bench\compare\pass-3-fixture\KEY-acma.txt` **[diskte]**:

```
seed=30838
X=C
Y=B
Z=A
```

| Kör etiket | Klasör | Motor |
|---|---|---|
| X | C | Motion Canvas 3.17.2 |
| Y | B | HyperFrames 0.9.107 + GSAP 3.15.1 |
| Z | A | Remotion 4.0.547 + resmi ekler |

## 2. Kör puanlar (kullanıcı, pass 3, `blind-XYZ.mp4`)

| Motor | Görsel kalite (%25) | Akıcılık (%25) [belirsiz] | Kompozisyon/geçiş (%20) | Kalite katkısı (/3,5 olası) |
|---|---|---|---|---|
| Motion Canvas (X) | 3,5 | 3,5 | 3 | 2,35 |
| HyperFrames (Y) | 3,5 | 3,5 | 3 | 2,35 |
| Remotion (Z) | 3 | 3 | 3 | 2,10 |

Kalite katkısı = puan × ağırlık, toplamı alınır. En iyi motorla en kötü motor arasındaki fark 0,25 ağırlıklı puandır. Kompozisyon puanı üç motorda **aynı** (3).

## 3. Teknik sonuçlar (`experiments/motion-bench/shared/bench-log.csv`) [diskte]

Üç geçişte de şunlar sağlandı: 420 kare, iki render özdeş (framemd5 ya da PNG sha256), render hatası 0, düzeltme iterasyonu 0, guard temiz.

| Ölçüm | Remotion | HyperFrames | Motion Canvas |
|---|---|---|---|
| Ajan tur sayısı p1 / p2 / p3 | 27 / 67 / 81 | 47+? / 45 / 73 | 49 / 84 / 73 |
| Ajan süresi sn p1 / p2 / p3 | 614 / 1195 / 2517 | 1386+? / 484 / 1180 | 811 / 1533 / 1531 |
| Toplam tur / süre | 175 / 4326 sn | ≥165 / ≥3050 sn (p1 kesik) | 206 / 3875 sn |
| Render duvar süresi sn p1 / p2 / p3 | 26,4 / 19,8 / 22,6 | 32,1 / 31,2 / 34,2 | 58,2+6 / 53,6+6 / 45,8+6,5 (ffmpeg ayrı) |
| Elle adım (geçiş başına) | 0 | 0 | 1 (vite sunucusu + render düğmesi sürücüsü) |
| Headless CLI render | var | var (`--no-browser-gpu` ile doğrulandı) | yok |
| Pass 3 hareket bulanıklığı | `CameraMotionBlur` reddedildi (8 bit renk kayması) → SVG `feConvolveMatrix`; **rakam izinde bantlanma f129, f135, f137** | `data-motion-blur` sabit → kart f165'te statik kopyaya geçiyor; iç içe öğeler bulanmıyor | `BlurGroup` zamansal süperörnekleme; rakamlar artefakt yüzünden bulanıklıktan çıkarıldı |
| Motor kaynaklı geçici çözümler | SVG metin ölçüm yardımcısı | Kamera D p2'de CSS zoom, p3'te düzeldi; fontTools ile mürekkep kutusu | cubic-bezier çözücü, `fillText` düğümü, iki z yuvası, tek kare sinyali |

**Veri eksikleri:**
- `peak_mem_mb` hiçbir satırda yok.
- `lines_changed` p2–p3'te "?".
- HyperFrames p1 API sınırı yüzünden kesildi; adım ve süre kısmi.
- Geçiş sırası her turda farklı (p1 R→H→M, p2 H→M→R, p3 M→R→H). Öğrenme etkisi ayrıştırılamaz.
- Vuruş kareleri ±1 kontrolü ve pass 3 `cs qc` ölçümleri için **kayıt yok**.

### Ajan etkinliği, otomasyon ve render puanı (Claude'un geçici rubriği)
Plan, ham ölçümleri 1–5 puana çeviren bir formül tanımlamıyor. Aşağıdaki puanlar benim yorumum. Karar bu puanlara **dayanmıyor** (bkz. §4).

| Motor | Ajan etkinliği (%15) | Otomasyon (%10) | Render (%5) | Kalite katkısı | Ağırlıklı toplam |
|---|---|---|---|---|---|
| HyperFrames | 4 | 4 | 4 | 2,35 | **3,55** |
| Remotion | 3,5 | 5 | 5 | 2,10 | **3,38** |
| Motion Canvas | 3 | 2 | 2 | 2,35 | **3,10** |

## 4. Karar: **E — kazanan yok; Remotion'da kalınır, yaratıcı yönetim ve varlık düzeltilir** (geçici)
- **Kalite çıtası geçilmedi.** Çıta, kullanıcı puanında görsel, akıcılık ve kompozisyonun her birinin ≥4 olmasını istiyor. En yüksek puan 3,5. Plan §10'a göre hiçbir motor çıtayı geçmezse kazanan seçilmez ve karar E olur. Karar bu tek koşula bağlı, §3'teki rubrikten bağımsız.
- "Remotion, en iyi motorla farkı <0,5 ise kalır" kuralı çıta geçilmediği için devreye girmiyor. Yine de ağırlıklı fark küçük: rubriğe göre HyperFrames 0,17 önde, yalnız kalitede 0,25 önde.
- İki motor entegre edilmez.
- **Kararı ne değiştirir:** normal hızda izlemede bir motor üç satırın hepsinde ≥4 alır, ağırlıklı puanda ≥0,5 önde olur **ve** bu fark motora bağlanabilir. Bu durumda B ya da C değerlendirilir. HyperFrames için "GSAP mi, HyperFrames mi" ayrımı `@remotion/gsap` yoluyla ayrıca test edilir.

## 5. Hipotez: "Görsel kaliteyi sınırlayan motor değil; yaratıcı yönetim, görsel çeşitlilik ve hareket koreografisi"
Hipotez **eleme yoluyla destekleniyor ama kanıtlanmış değil.**

**Destekleyen:**
1. Spesifikasyon, varlık ve istem sabit tutulunca üç motor 0,5 puan içinde yakınsadı. Tavan 3,5'te kaldı ve hiçbir motor çıtaya yaklaşmadı.
2. Kompozisyon puanı üç motorda aynı (3). Kompozisyon doğrudan yaratıcı yönetim alanı.
3. Pass 2 geri bildirimindeki kusurlar üç motorda da **aynıydı**: f201–214 sayaç kayması, f242–243 metin çakışması, f321–419 CPI etiketi ile çerçeve çakışması ([feedback-pass-2.md](../experiments/motion-bench/spec/feedback-pass-2.md)). Pass 1'deki B6 kusurları da spesifikasyon netleşince üç motorda birlikte kalktı. Kusurların kaynağı spesifikasyondu, motor değil.
4. Snap eğrisi çelişkisini (f125) üç motor bağımsız olarak buldu ve aynı çözüme ulaştı (y2 ≈ 0,76–0,79).

**Sınırlar ve karşı okuma:**
- Benchmark yaratıcı yönetimi sabit tuttu. Yani yaratıcı yönetimin kaliteyi yükselttiğini göstermiyor, yalnız motorun fark yaratmadığını gösteriyor. Asıl test, profesyonel referanslardan türetilen daha güçlü bir koreografinin puanı ≥4'e taşıyıp taşımadığıdır.
- Remotion'ın 0,5 geriliği büyük olasılıkla bir **uygulama tercihinden** geliyor: pass 3'teki bulanıklık çözümü rakam izinde bantlanma bıraktı (f129, f135, f137). Bu, motor tavanı olarak okunmamalı [belirsiz; normal hızda doğrulanmadı].
- Tek sekans (14 sn, 420 kare), tek değerlendirici, örneklenmiş kare, fikstür ses.

## 6. Profesyonel referans analizine geçiş — mevcut durum
**Hazır olanlar:**
- **Benchmark çıktıları** [diskte]: `D:\creator-studio\review\cost-culture\motion-bench\{A,B,C}\pass-{1,2,3}-*.mp4`, `sheets-p{1,2,3}\` (vuruş kareleri + B2–B4, B6, B7–B8 tam kare şeritleri), kör video ve anahtar.
- **Spesifikasyon biçimi:** `choreography.md` + `timing.json` + `feedback-pass-*.md`. Katman, vuruş + kare ofseti, eğri token'ı ve geçiş girdi/çıktısını tanımlıyor. Önerilen creative-direction şablonunun ilk örneği bu.
- **Referans kütüphanesi** [diskte, `research-refs\business-media\manifest.csv`]:
  - L11 Grey Finances, L12 Benn, L13 BI Birkin, L14 BI Rolex, L15 Matt D'Avella (olası), L16 bilinmeyen. Hepsi 640×360.
  - A01–A11 AutoClip şablon önizlemeleri (MIT).
  - Analiz klasörleri L11–L16 ve `P1.6-report.md` var.
- **Hermes'te Gemini Flash Lite** (kullanıcı bildirimi): video, görüntü, ses ve hedefli kare analizi çalışıyor. Hermes ayrı proje; çalıştırmayı kullanıcı yapar, buradan yalnız `hermes/raporlar/` okunur.

**Eksikler:**
- Denetimde istenen dört referansın (Vox, MagnatesMedia, Johnny Harris, Ordinary Folk) **hiçbiri** manifestte yok. `cost-culture-creative-audit.md` §3.2 hâlâ [belirsiz].
- Denetim §3.3'teki tam kare geçiş analizi yapılmadı. Mevcut L-analizleri 1 kare/sn ve kesim tespitine dayanıyor; easing görünmüyor.
- Referansların 640×360 çözünürlüğü ince tipografi ve bulanıklık ayrıntısı için düşük [belirsiz].
- Normal hız puanı ve scratch anlatım hâlâ bekliyor (§0).

**Önerilen iş bölümü (Gemini'nin sınırlarına göre):**

| Soru | Araç | Neden |
|---|---|---|
| Sahne/vuruş envanteri, görsel çeşitlilik (çekim türü, katman, metafor), kesim yoğunluğu, ses-görüntü eşleşmesinin kaba yeri | Gemini Flash Lite (Hermes) | Anlamsal ve sahne düzeyinde güçlü |
| Kesin hareket zamanlaması, easing eğrisi, aşma/oturma kareleri, geçişin kare kare yapısı | Mevcut yerel araçlar: tam kare şerit (`sheets.sh` deseni) + sahne kesim tespiti | Gemini burada güvenilir değil; kare numarası kanıtı gerekiyor |
| Hedefli kare sorusu ("f X'te hangi katman önde?") | Gemini, şeritten seçilen karelerle | İkisinin kesişimi; sonuç şeritle doğrulanır |

Gemini çıktısı **[web]/ikincil** düzeyinde kanıt sayılır. Zamanlama iddiası ancak kare şeridiyle **[diskte]** olur.

## 7. Sonraki adımlar (her biri ayrı onayla)
1. Kullanıcı `blind-XYZ.mp4` ve üç pass-3 MP4'ünü telefonda ve masaüstünde normal hızda izler, akıcılık puanını teyit eder. Bu rapor o puana göre kesinleşir.
2. Kullanıcı eksik dört referanstan 1–3 dk'lık bölümleri `research-refs\business-media\inbox\` klasörüne koyar.
3. Referans analizi yapılır: Gemini ile envanter, yerel araçlarla tam kare geçiş şeritleri. Sonuçlar `cost-culture-creative-audit.md` §3'e eklenir.
4. Analizden çıkan ilkelerle Costco sekansının koreografisi yeniden yazılır ve **yalnız Remotion'da** test edilir. Puan ≥4'e çıkarsa hipotez doğrulanmış olur.
5. Ajan ve skill önerileri plan §10'daki gibi kalır. `creative-direction` için koreografi şablonu, `motion-graphics` yazma yolu, `sound-designer` için `beat_id`, `quality-control` için görsel rubrik. Bunlar ayrı onay bekler. Yeni ajan, framework ya da motor eklenmez.
