# Storyboard — cc-costco-hot-dog-001 (1080×1920, 30 fps)

Kelime indeksleri ve süreler `test-render/estimated-timeline.json`'dandır (TAHMİNİ). Her sahne sonraki sahnenin ilk kelime karesinde biter (arada boş kare yok). `clip` yok; yedekler shot-list'te. `signature: false`, `surface: ink`.

## Piksel bantları
| Bant | x | y | Kullanım |
|---|---|---|---|
| T-küçük | 331–671 | 248–408 | küçük etiket, `$1.50` 96 px |
| T-büyük | 171–831 | 248–608 | büyük etiket, `$1.50` 200 px |
| İçerik | 72–930 | 460–1180 (büyük etiket varken 650–1180) | blok metni ve belge |
| Şerit | 72–930 | 1212–1260 | `SourceStamp variant: strip`, ≤40 karakter |
| Altyazı | 72–930 | 1300–1500 | `KineticCaption position: lower`, odaksız |
| Boş | — | 1500–1920 | platform arayüzü; metin yok |

Plakalar 1080×1920 üretilir; metin bantlarının arkası sakin ve koyu kalır, gerekirse `scrim: ink`.

## Sabit etiket katmanı (EP yazar; PriceTag değişmez; claim C1, C2)
| Anahtar kare | Durum | Hareket | Lime |
|---|---|---|---|
| kare 0 | büyük | 0. karede görünür, 40 px yukarıdan 0,33 sn'de iner (`arrive`) | son hane |
| w12 | küçük | 0,4 sn (`camera`), üst kenar ve x merkezi sabit | yok |
| w21–w116 | küçük | kıpırdamaz | yok |
| w119 | büyük | 0,3 sn (`camera`) | yok |
| w120 | kaplayan | 0,4 sn; kâğıt etiket 1080×1920'yi kaplar; `$1.50` ink 240 px, y 700–1060; arkasında lime dolgu bant | bant |
| w121 | kaplayan | katman kendi satırını yazar: `comes first.` ink 68 px, x 72–930, y 1120–1220 (w120'de "comes", w121'de "first.") | bant |
| w122 | büyük | 0,3 sn'de ink zemine döner | yok |
| kare 1620 | biter | CCShortClose başlar | — |

`comes first.` satırında `comes` w120'de, `first.` w121'de görünür. Bu aralıkta alt altyazı yoktur. Etiket niyetleri (EP gözle/probe ile bakar; `motion-intents.json` yalnız kit bloklarını ölçer): küçük/büyük durumda x merkezi 501 ve üst kenar 248, ±4 px; w21–w116 arası yerleşim tek; kaplama w120'de başlar, ±1 kare.

## S01 — Sabit nokta
| Alan | İçerik |
|---|---|
| Anlatım | Costco's U.S. hot dog and soda combo has been $1.50 since 1985. |
| Görüntü | `own`: A1 `hero-combo.png` (saydam kesit, konu x 90–930, y 650–1180) ink üstünde + büyük etiket |
| Kamera/hareket | plaka sabit; yalnız etiket iner |
| Grafik | etiket `$1.50`; altyazı w0–w8, w9 boş (etiket söyler), w10–w11; şerit "Costco's own magazine · Sept 2025" (C1) |
| Ses | kare 0 tok etiket inişi; müzik düşük nabızla başlar |
| Süre · Geçiş | 0,0–5,8 sn (kare 0–173) · açılış |
| beat_id · hero | `b01` · büyük etiket, ikinci A1 |
| layers[] | medya A1 → veri etiket → başlık altyazı → künye |
| enter | A1 kare 0; etiket kare 0, 0,33 sn; şerit etiket indikten sonra (kare 10); altyazı w0 |
| hold_s · exit | 5,4 · kesme; etiket kalır (`persist`) |
| intent | ilk altyazı w0'da, alt bölgede |

## S02 — Fabrika
| Alan | İçerik |
|---|---|
| Anlatım | The company even built its own hot dog factory. |
| Görüntü | `own`: A2 `factory-line.png` (dikey, bantta sosis sıraları; temsilî) |
| Kamera/hareket | plaka sabit; etiket küçülür |
| Grafik | şerit "Illustration · not a Costco facility" (C3) sahnenin ilk karesinden sonuna; altyazı w12–w20 |
| Ses | etiket küçülürken kısa kayma; hafif mekanik ritim |
| Süre · Geçiş | 5,8–9,6 sn · sert kesme |
| beat_id · hero | `b02` · A2 |
| layers[] | medya A2 → veri etiket → başlık altyazı → künye |
| enter | A2 ve şerit w12; etiket w12, 0,4 sn |
| hold_s · exit | 3,4 · kesme |
| intent | "Illustration" şeridi w12'de gelir, ≥3,6 sn kalır |

## S03 — Why?
| Alan | İçerik |
|---|---|
| Anlatım | Why? |
| Görüntü | `own`: ink, tek kelime `SerifEmphasis` (`lead` boş, `word` "Why?", `wordAt` 21); bilinçli negatif alan |
| Kamera/hareket | sabit; kelime maske ile açılır |
| Grafik | "Why?" lime italik; altyazı ve şerit yok |
| Ses | müzik kesilir, tek kısa vurgu |
| Süre · Geçiş | 9,6–10,4 sn · sert kesme |
| beat_id · hero | `b03` · "Why?" |
| layers[] | veri etiket → başlık |
| enter | kelime w21, 0,27 sn |
| hold_s · exit | 0,7 · kesme |
| intent | "Why?" w21'de, orta bölgede, sabit |

## S04 — Birkaç sent
| Alan | İçerik |
|---|---|
| Anlatım | Costco's former finance chief said it was to cut a few cents of cost, and try to keep the price down. |
| Görüntü | `own`: A3 `coins.png` (3–5 damgasız para, koyu zemin, konu y 600–1150) |
| Kamera/hareket | tek yavaş push 1,00 → 1,05; paralar etikete doğru ya da aşağı hareket etmez |
| Grafik | şerit "Galanti, former CFO · said in 2024" (C3); altyazı w22–w42; rakam yok |
| Ses | müzik döner; w33 "cents"te tek yumuşak para sesi |
| Süre · Geçiş | 10,4–17,4 sn · sert kesme |
| beat_id · hero | `b04` · paralar |
| layers[] | medya A3 → veri etiket → başlık altyazı → künye |
| enter | A3 w22; şerit w22 + 4 kare |
| hold_s · exit | 7,0 (push ve altyazı sürer) · kesme |
| intent | etiket sahne boyunca sabit; en fazla 2 hareketli grup (push, altyazı) |

## S05 — İşletmedeki yeri
| Alan | İçerik |
|---|---|
| Anlatım | So where does that hot dog fit in the business? |
| Görüntü | `own`: A4 `hotdog-close.png` (ikinci açı, yakın; konu y 480–1180) |
| Kamera/hareket | yavaş push 1,00 → 1,05 (geniş → yakın ölçek yenileme) |
| Grafik | altyazı w43–w52; şerit yok (iddia yok) |
| Ses | müzik açılır, SFX yok |
| Süre · Geçiş | 17,4–20,8 sn · sert kesme |
| beat_id · hero | `b05` · sosisli |
| layers[] | medya A4 → veri etiket → başlık altyazı |
| enter | A4 w43 |
| hold_s · exit | 3,4 · kesme |
| intent | etiket sabit; plaka A3'ten farklı |

## S06 — Yıllık rapor
| Alan | İçerik |
|---|---|
| Anlatım | Costco's annual report calls paid membership integral to profitability. |
| Görüntü | `own`: `DocumentHighlight` metin sayfası (tarama değil): "The membership format is integral to our business and profitability." |
| Kamera/hareket | kitin yavaş yaklaşması; fosforlu `cue` w59 |
| Grafik | işaretli ifade "integral to our business and profitability" (`claimId` C7, `source` "Costco annual report (Form 10-K)"); şerit "Excerpt · Costco annual report (10-K)"; altyazı yalnız w53–w58, w59–w61'de yok. İfade tek satıra taban punto ile sığmazsa iki işaretli satır; metin kısaltılmaz |
| Ses | sayfa açılışında kâğıt; w59'da kalem sürtme |
| Süre · Geçiş | 20,8–25,6 sn · sert kesme |
| beat_id · hero | `b06` · işaretli ifade |
| layers[] | veri etiket → veri sayfa → başlık altyazı → künye |
| enter | sayfa w53; fosforlu sayfa oturduktan sonra w59 |
| hold_s · exit | 4,5 · kesme |
| intent | sayfa w53'te, orta bölgede; sayfa üstü y ≥460 (etikete binmez) |

## S07 — 2025 atfı
| Alan | İçerik |
|---|---|
| Anlatım | In 2025, the new finance chief named the combo among everyday value items that matter to members. |
| Görüntü | `own`: `DepthHeadline layout: stack` "2025" / "Millerchip, CFO" / "earnings call" |
| Kamera/hareket | kart iner, sonra sabit |
| Grafik | şerit "Paraphrase · Q4 FY2025 call" (C6); altyazı w62–w63'te yok (kart veriyor), w64–w78; tırnak yok, lime yok |
| Ses | tek yumuşak kart oturması |
| Süre · Geçiş | 25,6–33,0 sn · sert kesme |
| beat_id · hero | `b07` · atıf kartı |
| layers[] | veri etiket → başlık kart → altyazı → künye |
| enter | kart w62, 0,33 sn; şerit karttan sonra; altyazı w64 |
| hold_s · exit | 7,0 (altyazı sürer) · kesme |
| intent | kart w62'de iner, orta bölgede kıpırdamaz |

## S08 — Yorumum
| Alan | İçerik |
|---|---|
| Anlatım | My read: holding that price fits a business that cares whether members see value. |
| Görüntü | `own`: `KineticCaption position: center` w79–w92, odak w92 "value." |
| Kamera/hareket | sabit; kelime kelime |
| Grafik | şerit "Interpretation · not a Costco statement" (C12); alt altyazı yok; belge, kart ve ok yok (alıntı ve atıftan ayrı görünüm) |
| Ses | müzik inceler; SFX yok |
| Süre · Geçiş | 33,0–38,4 sn · sert kesme |
| beat_id · hero | `b08` · cümle |
| layers[] | veri etiket → başlık orta metin → künye |
| enter | metin w79; şerit w79 + 4 kare |
| hold_s · exit | 5,0 · kesme |
| intent | orta metin w79'da, orta bölgede |

## S09 — 2018 anısı
| Alan | İçerik |
|---|---|
| Anlatım | In 2018, then-CEO Craig Jelinek recalled suggesting a higher hot dog price. |
| Görüntü | `own`: `DepthHeadline layout: stack` "Told in 2018" / "Craig Jelinek" / "then CEO"; görsel ve yüz yok |
| Kamera/hareket | kart iner, sabit |
| Grafik | şerit "One person's recollection" (C10); altyazı w93–w97'de yok, w98–w104. "2018" anlatma yılıdır, konuşma yılı gibi sunulmaz; yeni fiyat rakamı yok |
| Ses | müzik sıcaklaşır; kart oturması |
| Süre · Geçiş | 38,4–44,0 sn · sert kesme |
| beat_id · hero | `b09` · anı kartı |
| layers[] | veri etiket → başlık kart → altyazı → künye |
| enter | kart w93, 0,33 sn; altyazı w98 |
| hold_s · exit | 5,3 · kesme |
| intent | kart w93'te iner, orta bölgede kıpırdamaz |

## S10 — Ret
| Alan | İçerik |
|---|---|
| Anlatım | He said Costco's co-founder refused and told him to figure it out. |
| Görüntü | `own`: `SerifEmphasis` `lead` "He said Costco’s co-founder refused and told him to" (`leadAt` 105), `word` "figure" (`wordAt` 114), `tail` "it out." (`tailAt` 115) |
| Kamera/hareket | sabit; kelime kelime |
| Grafik | "figure" lime italik; şerit "As Jelinek told it · 2018" (C10); altyazı yok; tırnak yok |
| Ses | w114'te kısa vuruş, ardından müzik çekilir |
| Süre · Geçiş | 44,0–49,0 sn · sert kesme |
| beat_id · hero | `b10` · cümle, vurgu "figure" |
| layers[] | veri etiket → başlık → künye |
| enter | w105'ten kelime zamanlı |
| hold_s · exit | 1,7 (vurgudan sonra) · kesme |
| intent | "figure" w114'te görünür, ±1 kare |

## S11 — Önce fiyat
| Alan | İçerik |
|---|---|
| Anlatım | To me, $1.50 comes first. |
| Görüntü | `own`: ink, etiket küçük → büyük → kaplayan |
| Kamera/hareket | w119 büyür; w120 kareyi kaplar (katman tablosu) |
| Grafik | altyazı yalnız w117–w118; w119'u etiket, w120–w121'i etiketin satırı verir; şerit yok |
| Ses | w117 öncesi nefes boşluğu; w120'de alçak darbe, sonra tut |
| Süre · Geçiş | 49,0–52,0 sn · sert kesme; kaplama sahne içi hareket |
| beat_id · hero | `b11` · etiket |
| layers[] | veri etiket → başlık altyazı (yalnız küçükken) |
| enter | altyazı w117; büyüme w119; kaplama w120 (after: büyük durum) |
| hold_s · exit | 0,95 (kaplı) · etiket w122'de geri çekilir |
| intent | kaplama w120'de başlar (etiket katmanı; EP bakar) |

## S12 — The brief
| Alan | İçerik |
|---|---|
| Anlatım | The price is the brief. |
| Görüntü | `own`: büyük etiket (tek renk) + `SerifEmphasis` `lead` "The price is the" (`leadAt` 122), `word` "brief." (`wordAt` 126), içerik bandı y 650–1180 |
| Kamera/hareket | etiket 0,3 sn'de döner, sonra her şey sabit |
| Grafik | "brief." lime italik + çizgi; şerit "My read" (C11); altyazı yok |
| Ses | w126'da tek net kapanış vuruşu; kuyruk |
| Süre · Geçiş | 52,0–54,0 sn (biter kare 1620) · etiket geri çekilmesi |
| beat_id · hero | `b12` · "brief." |
| layers[] | veri etiket → başlık → künye |
| enter | cümle w122; vurgu w126 |
| hold_s · exit | 0,85 (vurgudan sonra) · kesme |
| intent | "brief." w126'da görünür, orta bölgede, yerleşim sabit |

## S13 — Kapanış imzası
| Alan | İçerik |
|---|---|
| Anlatım | yok |
| Görüntü | `own`: `CCShortClose` (mevcut kit, 2 sn); etiket, şerit, altyazı yok |
| Kamera/hareket | kit imzası |
| Grafik | marka imzası |
| Ses | kısa imza kuyruğu |
| Süre · Geçiş | 54,0–56,0 sn (kare 1620–1680) · sert kesme |
| beat_id · hero | `b13` · imza |
| layers[] | başlık imza |
| enter | kare 1620 |
| hold_s · exit | 2 · video sonu |
| intent | ölçülmez (kanal imzası) |
