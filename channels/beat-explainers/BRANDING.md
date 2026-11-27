# beat-explainers — marka

**Kanal adı: How Things Groove (`@howthingsgroove`)** — kullanıcı seçti, 2026-11-27. Handle'ı kullanıcı alıyor.

## B4 · Kanal adı

**Erişilebilirlik kontrolleri** [çalıştırıldı, 2026-11-27T17:35Z] — yöntem Gaming B4 ile aynı:
- **YouTube handle:** `https://www.youtube.com/@<handle>` istendi. 404 → **"muhtemelen boş"**, 200 → **"alınmış"**. 404, handle'ın alınabileceğini garanti etmez.
- **.com domain:** Verisign RDAP (`rdap.verisign.com/com/v1/domain/<ad>.com`). 404 → **"kayıtlı değil"**, 200 → **"kayıtlı"**. Fiyat ve satın alınabilirlik kontrol edilmedi.
- **Kontrol edilmedi:** diğer uzantılar, X, Instagram, TikTok handle'ları ve marka tescili (trademark).
- Karar öncesi aynı kontroller yeniden yapılmalı.

| # | Ad (handle) | Anlam / gerekçe | Ton | Güçlü | Zayıf | Logo yönü | YouTube | .com |
|---|---|---|---|---|---|---|---|---|
| 1 | **How Things Groove** (`@howthingsgroove`) | "How things work" kalıbının beat'li hâli | meraklı, sıcak | Formatı tek bakışta anlatır; geniş konu yelpazesi | "How Stuff Works" çağrışımı | Dönen dişli + ses dalgası | muhtemelen boş | kayıtlı değil |
| 2 | **Every Part Plays** (`@everypartplays`) | Format kuralının kendisi: her parça çalar | net, oyunbaz | En ayırt edici; vaadi birebir söyler | Biraz uzun; "play" oyun gibi okunabilir | Parçalara ayrılmış nesne, her parça bir ses çubuğu | muhtemelen boş | kayıtlı değil |
| 3 | **Clockwork Groove** (`@clockworkgroove`) | Saat mekanizması + groove | retro, mekanik | Güçlü görsel imge; ritim ve mekanizma ikisi birden | Saatlere daraltıyor gibi okunabilir (biyoloji/uzay) | Dişli içinde metronom | muhtemelen boş | kayıtlı değil |
| 4 | **Mechanism Beats** (`@mechanismbeats`) | Mekanizma + beat | açıklayıcı | Açık, aranabilir | Kuru; marka sıcaklığı düşük | Piston + dalga formu | muhtemelen boş | kayıtlı değil |
| 5 | **Rhythm of Things** (`@rhythmofthings`) | Her şeyin içindeki ritim | şiirsel | Kalp, gezegen, makine hepsini kapsar | "Things" belirsiz; arama gücü zayıf | Nesne silueti içinde dalga | muhtemelen boş | kayıtlı değil |
| 6 | **The Machine Beat** (`@themachinebeat`) | Makinenin beat'i | sert, kısa | Kısa, akılda kalır | Biyoloji/uzay konularını dışarıda bırakır | Low-poly motor + kick davulu | muhtemelen boş | kayıtlı değil |
| 7 | **Moving Parts Beats** (`@movingpartsbeats`) | "Moving parts" deyimi + beat | açıklayıcı | Deyim tanıdık | Uzun; "beats" eki zorlama | Hareketli parça okları | muhtemelen boş | kayıtlı değil |
| 8 | **Low Poly Loops** (`@lowpolyloops`) | Görsel stil + döngü | retro, estetik | Görsel kimliği söyler; aliterasyon | Konuyu değil stili anlatır; açıklama vaadi yok | Low-poly döngü oku | muhtemelen boş | kayıtlı değil |
| 9 | **Beat of Things** (`@beatofthings`) | Şeylerin beat'i | oyunbaz | Kısa | "Rhythm of Things"le aynı zayıflık | Nesne + metronom | muhtemelen boş | kayıtlı değil |
| 10 | **Tick & Groove** (`@tickandgroove`) | Tik (saat/oyun tick'i) + groove | oyunbaz | Ses gibi okunur | "&" handle ve aramada sorun | Saat tiki + dalga | muhtemelen boş | kayıtlı değil |

Ek boş adaylar (aynı kontrol, ikisi de 404): How It Grooves, Mechanical Groove, Parts & Beats, Beat Breakdown Lab.
Elenenler (handle ve/veya .com alınmış): Machine Groove, Groove Mechanics, Beat Anatomy (handle), Loop Mechanics, Kinetic Beats, Polybeat, Gear Groove, Cyclebeat (.com), Hidden Rhythm, Machine Rhythm, Inner Rhythm, The Groove Lab, Groove Engine, Groove Inside, Machine Jam, Parts Play (.com), Inside the Groove, Gears and Grooves.

### Kısa liste (5) — öneri, karar değil
1. **Every Part Plays:** format kuralını birebir söyleyen, en ayırt edici ad.
2. **How Things Groove:** en anlaşılır; konu yelpazesini daraltmaz.
3. **Clockwork Groove:** en güçlü logo imgesi.
4. **Rhythm of Things:** kalp ve gezegen gibi makine dışı konuları en iyi kapsayan.
5. **The Machine Beat:** en kısa; mekanik ağırlıklı kalırsa.

## Logo ve görsel kimlik (kullanıcı onayladı, 2026-11-27)

**Yön:** B "Spin to Wave", low-poly. 8 dilimli köşeli halka döner ve doğu köşesinden 8 parçalı ritim dalgasına açılır: dönen parça vuruşa dönüşür. Halkanın 8 dilimi = 8 adımlı ritim dizisi; ortadaki sekizgen göbek = rotor / hoparlör merkezi. Renkli sürümde dalganın i. parçası, halkanın doğu köşesinden saat yönünde i. diliminin rengini taşır (halka "açılır").

Dosyalar `brand/` altında; hepsi `brand/source/gen_kit.py` ile yeniden üretilir:
`python brand/source/gen_kit.py channels/beat-explainers/brand remotion/public/fonts/pressstart2p/PressStart2P-Regular.ttf` (repo kökünden). Favicon/ikon seti logo-design skill'inin `export_variants.py` aracıyla `brand/icons/` altına üretildi.

| Dosya | Kullanım |
|---|---|
| `logo/symbol-color-dark.svg` | Ana sembol, koyu zeminde (profil, Short sonu, filigran) |
| `logo/symbol-color-light.svg` | Açık (krem/beyaz) zeminde |
| `logo/symbol-small-color.svg` | 16–48 px (favicon, küçük filigran); kalın halka, geniş boşluk |
| `logo/mark-*.svg` | Halka + dalga; banner, kapanış kartı |
| `logo/lockup-horizontal-*.svg` | Sembol + iki satır yazı |
| `logo/lockup-stacked-*.svg` | İşaret üstte, tek satır yazı altta |
| `logo/wordmark-*.svg` | Yalnız yazı |
| `logo/*-black / -white / -navy.svg` | Tek renk (baskı, kabartma, fotoğraf üstü) |
| `channel/profile.png` (800×800) | YouTube profil resmi; daire kırpmaya güvenli (içerik çapı ≈ %62) |
| `channel/banner.png` (2560×1440) | YouTube banner; işaret + yazı + slogan güvenli alan 1544×422 içinde (Gaming `ChannelArt.tsx` ile aynı hesap), süs dalgaları dışında |
| `icons/` | favicon.ico/svg, 16/32/48 px, apple-touch 180, 192/512, maskable, webmanifest |
| `brand-tokens.json` | Renk, yazı tipi, en küçük boyut, boşluk değerleri |

**Renk.** Zemin *Night* `#0B1030`, yazı *Cream* `#F4F1E8`. Spektrum (halka sırası, kuzeyden saat yönünde): `#FFE45C` sarı · `#FF7A2F` turuncu · `#FF5D73` mercan · `#FF4FD8` macenta · `#A47BEA` mor · `#7EC8FF` gök · `#3DE3FF` camgöbeği · `#2EC4B6` turkuaz. Bunlar jet Short'unun sahne ve enstrüman renkleridir (kick camgöbeği, hats turkuaz, clap turuncu, bass mor, stab sarı). Varsayılan zemin koyudur; açık zeminde göbek ve yazı Night olur.

**Yazı.** Press Start 2P (OFL; logo kullanımına izin verir), büyük harf, izleme 0.05 em; logoda harfler yola çevrilmiştir. Slogan: "EVERY PART IS AN INSTRUMENT" (sarı). Uzun metin gerekirse Inter.

**Kurallar.**
- Boşluk: logonun her yanında en az halka kalınlığı kadar boş alan.
- En küçük boyut: sembol 48 px altında `symbol-small-*`; tam işaret (halka + dalga) ≥ 96 px genişlik; yatay yerleşim ≥ 40 px yükseklik.
- Yapılmaz: spektrum sırasını karıştırmak, dilimleri birleştirmek, dalgayı yeniden eğmek ya da uzatmak, gölge/gradyan eklemek, sarı yazıyı açık zeminde kullanmak, logoyu döndürmek.
- Marka tescili ve benzer logo taraması yapılmadı [belirsiz]; ticari kullanımdan önce önerilir.
- Gaming kanalı (Press Start Theory) da Press Start 2P kullanır; ayrım renk ve işaretle sağlanır (Gaming: sinema grisi + kırmızı imleç; bu kanal: Night + spektrum halka).
