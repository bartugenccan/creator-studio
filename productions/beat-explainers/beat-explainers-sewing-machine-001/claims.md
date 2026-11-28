# Dikiş makinesi Short'u — iddia defteri

Durum: 2026-11-28, EP. Kapsam: `short.json` `texts[]` içindeki her ekran yazısının kanıtı (`claim` alanı bu tablodaki koda bağlanır; `cs shorts check` her kodun burada satırı olduğunu denetler). Kaynaklar ve alıntılar [docs/shorts/niche-ideas-v2.md](../../../docs/shorts/niche-ideas-v2.md) §1 ve § Kaynaklar'dan aktarıldı; bu turda kaynaklar yeniden açılmadı. Ekranda marka ya da model adı geçmez.

## Kaynaklar
| Kod | Kaynak | Etiket |
|---|---|---|
| S1 | US6047653A (dikiş makinesi patenti; önceki teknik tarifi, konvansiyonel döner kancalı makine) — https://patents.google.com/patent/US6047653A/en | [resmi-teknik] |
| S2 | Ev dikiş makinesi kılavuzu, en yüksek dikiş hızı — https://manuals.bernette.com/b05_ACADEMY/en/1749411595.html | [resmi] |
| S3 | Lockstitch — https://en.wikipedia.org/wiki/Lockstitch | [web] |

## İddialar
| # | Ekran yazısı | İddia | Kanıt | Durum |
|---|---|---|---|---|
| C1 | HOW DOES A NEEDLE TIE A KNOT IT CAN'T REACH? | Kilit dikişte iğne üst ipliği kumaşın altına taşır; ilmeği alttaki kanca/bobin düzeneği kapatır, iğne düğüm atmaz | S3 (lockstitch: üst iplik + bobin ipliği kumaşın içinde kilitlenir) | soru kalıbı; iddia S3 ile tutarlı |
| C2 | NEEDLE DOWN | İğne kumaştan geçip bobin bölgesine iner, ilmek başına bir kez | S3 | doğrulandı [web] |
| C3 | HOOK GRABS THE THREAD | Döner kanca üst ipliğin ilmeğini yakalar ve bobin kutusunun çevresinde dolaştırır | S1; S3 | doğrulandı |
| C4 | TAKE-UP LEVER PULLS | İplik çekme kolu fazla ipliği yukarı çekip ilmeği sıkar; yukarı hareketi aşağı hareketinin iki katı hızlıdır | S1: "moves in an arcuate path upwardly twice as fast as it moves in the downstroke"; çekme işlevi S3 | doğrulandı |
| C5 | FEED DOG MOVES THE FABRIC | Transport dişlisi kumaşı her ilmekte bir dikiş boyu ilerletir | S3 (genel işlev). Faz zamanlaması [belirsiz]: ekranda faz ya da açı söylenmez; animasyondaki zamanlama temsilidir | işlev doğrulandı, faz belirsiz |
| C6 | IT SPINS TWICE · THE ROTARY HOOK SPINS TWICE PER STITCH | Döner kanca iğne milinin her döngüsünde iki tur atar; ikinci tur boştur | S1: "the rotary hook base makes two revolutions per each cycle of the needle bar"; ikinci tur "functionally an idle revolution". Yalnız döner kancalı makineler için geçerli; not yazısı "ROTARY HOOK" diye sınırlar | doğrulandı [resmi-teknik] |
| C7 | LOCKED | Üst iplik ve bobin ipliği kumaşın içinde kilitlenir | S3 | doğrulandı [web] |
| C8 | SOME HOME MACHINES DO 1,100 STITCHES A MINUTE | En az bir ev makinesinin en yüksek dikiş hızı dakikada 1.100 dikiştir | S2: "The maximum sewing speed is 1100 stitches per minute" (yavaş mod 650). Tek bir modelin değeridir; bu modelin kanca tipi kontrol edilmedi [belirsiz], bu yüzden C6 ile aynı makineymiş gibi sunulmaz ("SOME") | doğrulandı [resmi] |

## Ekrana girmeyenler / hesap
- Hız rozetleri (SLOW-MO · X2 · X4 · X8 · DROP): ekrandaki ilmek hızının birbirine oranı; drop = 64 ilmek/dk (short.json `speed` cpb 0.5: iki vuruşta 1 ilmek, 128 BPM; `expandEvents` drop'ta iğne vuruşları 48, 50, 52 …). Gerçek makine hızı iddiası değildir; 64/dk, S2'deki modelin 650'lik yavaş modunun altında kalır (türetme).
- STITCH sayacı: ekranda atılan ilmek sayısı (animasyon fazı), iddia değil.
- Ses yansımaları (TOK! · TSK · CLAP! · DUM · ZING!): ses tasarımı, iddia değil.
