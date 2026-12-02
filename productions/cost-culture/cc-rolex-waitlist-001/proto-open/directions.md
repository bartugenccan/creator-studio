PROTOTİP — yaratıcı yön keşfi. V4 değildir; yayın adayı değildir. Tüm materyal PENDING RIGHTS REVIEW.

# CC-009 sinematik açılış — üç yön

Ortak zemin:
- Anlatım: mevcut `audio/post/narration.wav` dosyasının 0–8,55 sn kesiti ("This steel Rolex Daytona has two prices. The first is around $17,000 at retail. The second, roughly double that,"). Ardından 0,65 sn kuyruk; toplam 9,2 sn, 276 kare, 30 fps, 1080×1920.
- Ekran iddiaları: "US retail · $16,900" (Sept 2026 · via Luxury Bazaar, claim-ledger C1), "≈2×" ve "estimate, not a sale price · WatchCharts Nov 2026". Kesin ikinci fiyat ekrana yazılmaz.
- Kod: `remotion/src/productions/cc-rolex-waitlist-001/proto-open/` (`OpenA.tsx`, `OpenB.tsx`, `OpenC.tsx`, ortak `shot.tsx`, `audio.tsx`, `timing.ts`; ayrı `Root.tsx` ve `index.ts`). `cost-culture/Root.tsx` değişmedi.
- Medya: `MEDIA_DIR\productions\cost-culture\cc-rolex-waitlist-001\proto-open\` (`assets/`, `audio/`, `render/`, `qc/`).

Kelime zamanları: this 0,00 · has 1,38 · two 1,86 · prices 2,12–2,54 · The first 3,28 · $17,000 4,06 · retail 5,58–6,00 · The second 6,58 · roughly 7,46 · double 7,82 · that 8,12–8,48.

## A — Luxury Documentary (`render/A-luxury-documentary.mp4`)
Ürün ve duyu önde. Ink zemin, asgari tipografi, ses tasarımı belirgin.

| Zaman (sn) | Görüntü | Metin | Ses |
|---|---|---|---|
| 0,00–1,86 | Kadran makrosu (taç, ROLEX, kırmızı DAYTONA), yavaş push-in | — | sub-hit (46 Hz) |
| 1,86–2,54 | "two" kelimesinde hard cut: tam saat, yeşil kumaş | — | — |
| 2,54–3,28 | Temsili b-roll: jenerik mekanizma, kurma kolu çevriliyor (**Rolex değil**) | — | tick |
| 3,28–6,58 | Dadeland mağaza cephesi, vitrine push, alt scrim | 4,06'da "US retail / $16,900 / Sept 2026 · via Luxury Bazaar" | glass-slide |
| 6,58–9,20 | Bezel/takometre ve kronograf düğmeleri yakın plan, yan kayma | 7,82'de serif "≈2×" + "est. resale, 126500LN white dial" + "WatchCharts · Nov 2026 · not a sale price" | glass-tone; 8,5'te müzik kesilir; 8,6'da son tick |

## B — Editorial Film (`render/B-editorial-film.mp4`)
Premium dergi sayfası. Paper zemin, künye "COST & CULTURE / No. 009", fotoğraf plakaları ve rakam tipografisi.

| Zaman (sn) | Görüntü | Metin | Ses |
|---|---|---|---|
| 0,00–1,38 | Kapak: saat plakası (Fig. 1) | serif "Daytona", "Fig. 1 — Rolex Cosmograph Daytona, steel" | paper-slide |
| 1,38–2,54 | "has" kelimesinde sayfa 9 karede iki sütuna bölünür: aynı saat iki plakada | "PRICE I / PRICE II"; "two"da italik "two prices." | page-settle |
| 2,54–3,28 | Match cut: kadran dairesi (2,9 sn'ye kadar), ardından Dadeland duvar saati dairesi | — | glass-tone |
| 3,28–6,58 | Perakende açılımı: Dadeland plakası (Fig. 2) | "Fig. 2 — Rolex store, Dadeland Mall, Florida · 2023"; 4,06'da büyük "$16,900", "US RETAIL" ve kaynak | paper-slide |
| 6,58–9,20 | "II. The second": sol sütunda küçülmüş perakende, sağda HK cephesi aşağıdan yükselir | "roughly double", ardından 7,82'de lime dolgu üzerinde "≈2×", "EST. RESALE" ve dipnot | paper-slide; 8,55'te page-settle |

## C — Economic Storytelling (`render/C-economic-storytelling.mp4`)
İlk kare çelişkiyi gösterir; ekonomi görselleştirmesi gerçek fotoğraf karolarından kurulur. Ink zemin.

| Zaman (sn) | Görüntü | Metin | Ses |
|---|---|---|---|
| 0,00–3,28 | Tek saat ortadan ikiye bölünmüş; "has" ile aradaki boşluk açılır | "two"da kâğıt etiket "$16,900", "prices"ta lime "?" | tag-split, tick |
| 3,28–6,58 | İki sütun: solda Dadeland karosu tabandan yükselir; sağda kesik çizgili "?" kutusu | "STEEL DAYTONA · 126500LN / One watch, two prices."; 4,06–4,9 arası sayaç $0'dan $16,900'e; "US RETAIL" ve kaynak | sayaçla senkron tick'ler |
| 6,58–9,20 | Sağ sütunda saat karosu yükselir; "double"da üstüne ikinci karo oturur (aynı fotoğraf, metafor) | lime çip "≈2×", "EST. RESALE", "estimate, not a sale price · WatchCharts Nov 2026" | glass-slide, tag-split, son tick |
