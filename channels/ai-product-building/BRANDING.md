# AI & Product Building — marka seçenekleri

> **Durum: GEÇİCİ OLARAK SEÇİLDİ (2026-11-25).** Kullanıcı "geçici yapalım yine" dedi, EP seçti (açık karar 7). Kanal adı seçilmedi (kullanıcı adayları beğenmedi, öncelik değil). Kullanıcı istediği an değiştirebilir. Ajanlar yalnız aşağıdaki "Geçici seçim" bölümünü kural olarak uygular; diğer seçenekler kayıt içindir. Tek kaynak: [brand-tokens.json](brand-tokens.json). AI görsel sistem skill'i ve Remotion token modülü henüz yok (AI fazı ertelendi).
> Kontrol yöntemi ve sınırları [Gaming BRANDING.md](../gaming-entertainment/BRANDING.md#b4--kanal-adı) ile aynı. Kanıt etiketleri CLAUDE.md'deki gibi.

## Karar listesi
| # | Karar | Seçenekler |
|---|---|---|
| B1 | Renk paleti | AI-A · AI-B |
| B2 | Yazı tipi eşleşmesi | F-1 · F-2 |
| B4 | Kanal adı | 10 aday, 5'lik kısa liste |
| A1–A3 | Kurgu seçenekleri | [EDIT_STYLE.md](EDIT_STYLE.md) |

## Geçici seçim (2026-11-25, EP, kullanıcının yetki devriyle)
| # | Seçim | Gerekçe |
|---|---|---|
| B1 | **AI-A · Koyu Laboratuvar** | Geliştirici araçlarının çoğu koyu temada kaydedilir; koyu kayıtla bütünleşir. Tüm hüküm renkleri AA eşiğini geçer (en düşük HYPE 4.74). AI-B'nin vurgu renkleri eşiğin hemen üstünde kalıyor |
| B2 | **F-1 · Space Grotesk / Inter / JetBrains Mono** | Teknik ama okunur. Inter Gaming ile ortak olduğu için tek gövde yazı tipi bakımı yeter |
| B4 | **Seçilmedi** | Kullanıcı (2026-11-25): "Başka isim bulalım, branding içindekileri de beğenmedim ama şu an gerek yok, öncelik değil." Aşağıdaki 10 adayın hiçbiri kullanılmaz; yeni adaylar AI fazında üretilir |

Bu seçim gerçek bir render'da görülmedi [belirsiz]. Yazı tipi dosyaları ve `OFL.txt` repoya eklenmedi.

## B1 · Renk paleti
Kontrast oranları ilgili arka plana karşı hesaplandı [çalıştırıldı]. Normal metin için AA eşiği ≥4.5'tir.

| Seçenek | Ruh hâli | Arka plan | Metin | Vurgu | FACT | PARTIALLY HYPE | HYPE |
|---|---|---|---|---|---|---|---|
| **AI-A · Koyu Laboratuvar** | Koyu kayrak, teknik | `#0F172A` | `#F8FAFC` (17.06) | `#22D3EE` (9.88) | `#22C55E` (7.83) | `#F59E0B` (8.31) | `#EF4444` (4.74) |
| **AI-B · Kâğıt ve Mürekkep** | Açık, editoryal, sakin | `#F7F5F0` | `#1A1A1A` (15.97) | `#2F5BFF` (4.75) | `#15803D` (4.60) | `#B45309` (4.61) | `#B91C1C` (5.94) |

- **AI-A:** koyu temalı ekran kayıtlarıyla bütünleşir. Açık temalı uygulamaların kaydında kontrast sıçraması yaratır.
- **AI-B:** açık temalı ekran kayıtlarıyla uyumludur. Vurgu renkleri AA eşiğinin hemen üstünde; küçük metinde kullanılmamalı.

## B2 · Yazı tipi eşleşmesi
Hepsi için `google/fonts` deposunda `ofl/<ad>/OFL.txt` dosyası bulundu [resmi, 2026-11-24T22:22Z]. Genel not, hukuki tavsiye değildir.

| Seçenek | Başlık | Gövde | Kod / prompt kartı |
|---|---|---|---|
| **F-1** | Space Grotesk | Inter | JetBrains Mono |
| **F-2** | Manrope | IBM Plex Sans | IBM Plex Mono |

## B4 · Kanal adı
> **Kullanıcı bu listedeki adayların hiçbirini beğenmedi (2026-11-25).** Liste yalnız kayıt içindir; yeni adaylar AI fazında.
Kontroller [çalıştırıldı, 2026-11-24T21:39–21:41Z]. YouTube handle için 404 "muhtemelen boş" demektir; .com için Verisign RDAP'ta 404 "kayıtlı değil" demektir. Diğer platformlar, diğer uzantılar ve trademark taraması **kontrol edilmedi**.

| # | Ad (handle) | Anlam / gerekçe | Ton | Güçlü | Zayıf | Marka yönü | YouTube | .com |
|---|---|---|---|---|---|---|---|---|
| 1 | **Verdict Builds** (`@verdictbuilds`) | İki formatı tek adda birleştirir: inşa et (HOW TO) + hüküm ver (FACT OR HYPE) | net, kendinden emin | İki format da kapsanıyor; kısa | "Verdict" hukuk çağrışımı | Hüküm damgası + yapı bloğu | muhtemelen boş | kayıtlı değil |
| 2 | **Fact or Hype Lab** (`@factorhypelab`) | Doğrudan format adı + laboratuvar (test) | merak uyandıran | Vaadi ilk bakışta anlatır | HOW TO formatını dışarıda bırakır | Test tüpü / hüküm kartı | muhtemelen boş | kayıtlı değil |
| 3 | **Builder Proof** (`@builderproof`) | Üretenin kanıtı; gösterilmeden iddia yok | dürüst, pratik | "Uydurma sonuç yok" ilkesini taşır | .com kayıtlı | Kanıt damgası | muhtemelen boş | kayıtlı |
| 4 | **Maker Signal** (`@makersignal`) | Gürültü içinde üreticiye işe yarayan sinyal | sakin, analitik | Hype karşıtı duruş; kısa | Soyut; ne yapıldığını söylemez | Sinyal dalgası | muhtemelen boş | kayıtlı |
| 5 | **Small Product Lab** (`@smallproductlab`) | Küçük ama gerçek ürünler | samimi | Indie maker kitlesine net mesaj | FACT OR HYPE'ı kapsamaz | Küçük kutu / prototip | muhtemelen boş | kayıtlı |
| 6 | Idea to Ship (`@ideatoship`) | Fikirden yayına | aksiyon | Süreç vaadi | Jenerik; .com kayıtlı | Ok / yol | muhtemelen boş | kayıtlı |
| 7 | The Verdict Lab (`@theverdictlab`) | Hüküm laboratuvarı | ciddi | Güçlü FACT OR HYPE bağı | "The" ön eki; .com kayıtlı | — | muhtemelen boş | kayıtlı |
| 8 | Honest Maker (`@honestmaker`) | Dürüst üretici | samimi | Dürüstlük ilkesini öne koyar | Kişi adı gibi duruyor; .com kayıtlı | — | muhtemelen boş | kayıtlı |
| 9 | The Maker Stack (`@themakerstack`) | Üreticinin araç yığını | teknik | Araç odaklı içerik için net | Kalabalık "stack" adları; .com kayıtlı | — | muhtemelen boş | kayıtlı |
| 10 | Proof Built (`@proofbuilt`) | Kanıtla inşa edildi | kısa | Kısa, dürüst | Dilbilgisi olarak garip; .com kayıtlı | — | muhtemelen boş | kayıtlı |

Kontrol edilip elenenler (handle alınmış):
- Prompt to Product
- Proof of Build
- Weekend Build
- Build Loop
- Ship It With AI
- Honest Builds
- Agent Workshop
- Proof Not Hype
- Prompt and Ship
- Shipped With AI
- Tiny Product Lab
- The Ship Log
- Ship Log AI
- Ship Proof
- Prompt Forge

Hype Check Build ve Maker Proof yukarıdakilerden zayıf bulundu.

### Kısa liste (5) — öneri, karar değil
1. **Verdict Builds:** iki formatı birden kapsayan tek aday; handle ve .com açık.
2. **Fact or Hype Lab:** en anlaşılır ad; handle ve .com açık.
3. **Builder Proof:** kanal ilkesine en yakın ad.
4. **Maker Signal:** hype karşıtı ton.
5. **Small Product Lab:** hedef kitleye en net mesaj.
