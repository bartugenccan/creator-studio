# Jet motoru Short'u — iddia defteri

Durum: 2026-11-27, EP. Kapsam: `Jet-Short` denemesindeki (spike, `arge/shorts-3d-spike`) her ekran yazısının kanıtı. Ekranda motor ya da üretici adı geçmez; aşağıdaki belirli motor yalnız sayıların kaynağıdır.

## Kaynaklar
| Kod | Kaynak | Etiket |
|---|---|---|
| S1 | EASA TCDS No. E.004, CFM56-7B series engines, Issue 07, 9 January 2023 — https://www.easa.europa.eu/en/downloads/7795/en | [resmi] (PDF okundu, s. 13 ve 19) |
| S2 | Sutliff, Tweedt, Fite, Envia — *Low-Speed Fan Noise Reduction With Trailing Edge Blowing*, NASA/TM—2002-211559, May 2002 — https://ntrs.nasa.gov/api/citations/20020062010/downloads/20020062010.pdf | [resmi-teknik] (PDF okundu, s. 5–6) |
| S3 | Envia — *Acoustic Power Transmission Through a Ducted Fan*, NASA GRC — https://ntrs.nasa.gov/api/citations/20170000231/downloads/20170000231.pdf | [resmi-teknik] (PDF okundu, s. 1) |
| S4 | CFM International, CFM56-7 ürün sayfası — https://www.cfmaeroengines.com/?p=1597 | [resmi] (arama özetinden; sayfa açılmadı) — "22 solid titanium, wide-chord blades" |
| S5 | Springer, *Journal of Failure Analysis and Prevention*, CFM56-7B fan kanadı yorulma kırılmaları — https://link.springer.com/content/pdf/10.1007/s11668-023-01702-y.pdf | [web] (arama özetinden) — "all 24 fan blades" |

## İddialar
| # | Ekran yazısı | İddia | Kanıt | Durum |
|---|---|---|---|---|
| C1 | AIR IN | Ön fan havayı içeri alır; turbofan tek kademeli fan + kompresörler | S1 s. 13: "Dual rotor, axial flow, high bypass ratio turbofan engine: single stage fan, 3-stage low pressure compressor (LPC), 9-stage high pressure compressor (HPC)" | doğrulandı |
| C2 | SQUEEZED | Kompresör kademeleri havayı sıkıştırır | S1 s. 13 (LPC + HPC kademeleri) | doğrulandı |
| C3 | FUEL + FIRE | Yanma odası | S1 s. 13: "annular combustion chamber" | doğrulandı |
| C4 | SPINS THE FAN | Türbin, fanı da taşıyan düşük basınç rotorunu çevirir | S1 s. 13: "single stage high pressure turbine (HPT), 4-stage low pressure turbine (LPT)"; s. 19: "Low pressure rotor (N1)". Fan + LPC + LPT aynı düşük basınç rotorudur ("dual rotor"). | doğrulandı (yapıdan) |
| C5 | THRUST | Hava arkadan hızla çıkar → itki | Genel mekanik; ekranda sayı yok | ekranda yalnız etiket |
| C6 | THE WHINE IS THE BLADES | Fan tonu kanat geçiş frekansında (BPF) ve harmoniklerinde; kaynağı rotor izlerinin statorla etkileşimi | S2 s. 5: "The velocity deficit due to the viscous wakes of the rotor blades is a prime component of rotor-stator interaction noise." S2 s. 5: "The first three blade passing frequency harmonics at fan rotational speeds of 1700 to 1900 rpm were analyzed." S3 s. 1 (BPF tone harmonic) | doğrulandı |
| C7 | (formül) BLADES × TURNS PER SECOND | BPF = kanat sayısı × devir/sn | S2 s. 6: "A 16-bladed rotor" + "Blade Passing Frequency (BPF) of approximately 500 Hz" at 1700–1900 rpm → 16 × 1900/60 = 507 Hz. Kaynak formülü açıkça yazmıyor; örnek sayılarla tutarlı. | doğrulandı (türetme) |
| C8 | ~2,000 BLADE PASSES A SECOND | Tam güçte bir dar gövde turbofanında BPF ≈ 2.000 Hz | N1 en çok 5382 rpm (104 %) → 89.7 dev/sn (S1 s. 19). Kanat sayısı kaynaklarda 22 (S4) ya da 24 (S5) → 22 × 89.7 = 1.973; 24 × 89.7 = 2.153. İki değer de "~2,000". %100 N1 (5175 rpm) için 1.898–2.070. | doğrulandı (aralıkla; ekranda "~") |
| C9 | SLOW-MO 1/160 · 1/40 · 1/20 · 1/10 · 1/5 | Rozetteki oran = tam güç fan devri ÷ ekrandaki devir | Ekran devri 0.539 / 2.133 / 4.267 / 8.533 / 17.07 dev/sn; 86.25 ÷ bunlar = 160 / 40.4 / 20.2 / 10.1 / 5.05 → yuvarlak yazılır. 1/40'ta işaretli kanat vuruş başına 1 tur (128 BPM). | hesap |
| C10 | FAN RPM göstergesi (en çok 5,175) | %100 N1 = 5175 rpm; gösterge ekrandaki (yavaşlatılmış) devri gösterir | S1 s. 19: N1 5382 rpm = %104 → %100 = 5175 rpm. "REAL SPEED" bölümünde (vuruş 50–54) gösterge 3,105 (%60, ara hız; temsilî), 54–58 arası 5,175'e çıkar; drop'tan (58) sonra 5,175'te kalır. | doğrulandı (türetme); %60 ara değer temsilî |
| C11 | WATCH ONE BLADE. ONE TURN = ONE TICK | Ekrandaki tık işaretli kanadın stator işaretinden geçişidir | Görselleştirme kuralı (sahne + ses aynı tur sayısından: timeline.json `rpsSegments`) | yapı gereği |
| C12 | EVERY PART IS AN INSTRUMENT · MIX paneli (KICK/HATS/CLAP/BASS/STAB) · etiket altındaki "> KICK" vb. | Gerçek motorun bir iddiası değil: videonun kendi ses tasarımı kuralı. Her parçanın animasyonu (fan girişi, kompresör kademesi, yanma, türbin, nozul) bir stem vuruşunu tetikler; ses ve görüntü aynı kareden gelir. | Görselleştirme kuralı: timeline.json `stems` + `sections` → timeline.ts `STEM_HITS` ve jetsfx.py `expand()` (iki taraf kare kare aynı; 2026-11-27 ölçüldü) | yapı gereği (iddia değil) |

## Ekrana girmeyenler
- Kanat sayısının kesin değeri (22 mi 24 mü; kaynaklar çelişiyor) → ekranda yok; yalnız "~2,000" sonucu.
- "Bypass havası itkinin çoğunu verir" → NASA Glenn sayfasının metni okunamadı; ekrana girmez.
- Motor ve üretici adı.

## Notlar
- Kabinde duyulan ses yalnız fan tonu değildir (kalkışta "buzz-saw", jet karışım gürültüsü). Kapanış yazısı "THE WHINE IS THE BLADES" fan ıslığına bağlıdır; "the roar" denmez.
