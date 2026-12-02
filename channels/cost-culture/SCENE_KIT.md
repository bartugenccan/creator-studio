# Cost & Culture — sahne kiti (P2b)

Kod: [remotion/src/cost-culture/kit/](../../remotion/src/cost-culture/kit/) · token'lar: [brand-tokens.json](brand-tokens.json) · durum: **revizyon sonrası görsel onay bekliyor** (2026-11-29).

## Sözleşme
Video = sahne listesi (`SceneList`, JSON), sabit şablon değildir. [types.ts](../../remotion/src/cost-culture/kit/types.ts):

```json
{ "layout": "vertical", "surface": "ink", "words": [...], "tailSeconds": 0.9, "signature": true,
  "media": [ { "media": { "src": "…/plate.png", "scrim": "ink", "scrimOpacity": 0.22 }, "start": 0, "end": 390 } ],
  "blocks": [
    { "kind": "PriceTag", "backdrop": "none", "start": 0, "end": 123,
      "props": { "value": 4.85, "revealSeconds": 0.4, "product": { "src": "…/cup.png", "width": 0.82 } } },
    { "kind": "KineticCaption", "start": 4, "end": 123, "props": { "from": 0, "to": 6, "position": "lower" } },
    { "kind": "SerifEmphasis", "span": { "from": 15, "to": "END" }, "props": { "lead": "There’s more\nto the", "word": "price.", "wordAt": 19 } }
  ] }
```

- Zamanlama: `start/end` kare **ya da** `span` words.json kelime aralığı — `shared/timing` kuralı, `cs render` ile aynı. `wordAt`, `cue`, `cues`, `pointCues`, `landAtWord` kelime **indeksidir**.
- `SceneStack` blokları Sequence'lara dizer. İçerik blokları çakışamaz; bindirme (`SourceStamp` ve `KineticCaption position: "lower"`) üstte çalışır.
- `signature: true` (yalnız dikey): `OpenSignature` 0. karede **ilk içerik sahnesinin üstünde** — bağımsız intro yok, hook gecikmez.
- Her blok `vertical` ve `landscape` çalışır; güvenli alan ve yazı ölçeği token'dan. Deterministik: `Math.random`/`Date` yok, sayı biçimi Intl'siz.
- Doğrulama (render'ı durdurur): veri bloklarında `source` zorunlu · SourceStamp ve DocumentHighlight `claimId` zorunlu · DataCard serisinin son noktası = gösterilen değer · MoneyFlow kalem toplamı ≤ toplam · PartOfWhole 0 ≤ parça ≤ bütün · DocumentHighlight ifadesi satırda birebir · KineticCaption sayfasında en fazla 1 odak · içerik çakışması · süre taşması · geçersiz kelime indeksi.

## Görsel kompozisyon
Yeni altyapı yok; üç alan yeter:

| Alan | Ne için |
|---|---|
| sahne `media[]` | birkaç bloğun altında süren sinematik zemin, izinli görüntü |
| blok `backdrop` | tek bloğa görsel zemin (`kind: "video"` desteklenir, sessiz); `"none"` = sahne medyası görünür |
| `CutoutRef` (`object`, `product`, `image`) | saydam PNG ürün kesiti: gerçek ürün fotoğrafı ya da özgün üretilmiş görsel |

`scrim` (ink/paper/none) ve `scrimOpacity` metin okunurluğu içindir; `push` yavaş yakınlaşma. Yollar `--public-dir`'e görelidir; medya repoya girmez. Hak kuralı değişmedi: montajda yalnız manifestte `VERIFIED` klip.

## Bloklar
| Blok | Ne yapar | Lime odak |
|---|---|---|
| `SerifEmphasis` | cümle kelime kelime; vurgu kelimesi ilk görünür kareden itibaren Instrument Serif Italic, alttan açılan maske + çizgi | ink: lime italik + alt çizgi · paper: lime bant |
| `DataCard` | kutusuz editoryal veri: Plex Mono değer, birim, künye; isteğe bağlı gerçek seri — nokta anlatıma bağlı görünür, sayı yalnız o noktanın değerini gösterir, eksen sıfırdan | güncel nokta; `tone: negative` → kırmızı rakam |
| `KineticCaption` | words.json kelime kelime (`center` ya da altyazı `lower`) | odak kelime |
| `DepthHeadline` | karışık boyutlu başlık; nesne (etiket, fiş ya da ürün kesiti) anahtar kelimenin yalnız bir **ucuna** biner (`side`, `overlap` 0,22) | etiket nesnesi |
| `ChapterNumeral` | dev serif italik 01, 02 + başlık (uzun video) | numara / bant |
| `PriceTag` | etiket iner; nihai fiyatın oturduğu kare `revealSeconds` (varsayılan 0.8 sn) ya da `landAtWord`; sayaç yalnız `from` verilirse; isteğe bağlı `product` | son hane |
| `SourceStamp` | köşe künyesi + iddia defteri kimliği | yok |
| `MoneyFlow` | toplam → kalemlere akan, kalınlığı değerle orantılı bantlar (2–6 kalem); dağıtılmayan kısım boş kalır | `focus` kalemi |
| `PartOfWhole` | 100 karelik ızgara ya da çubuk; yüzde ile dolu alan aynı değerden | dolan pay |
| `SideBySide` | iki seçenek + isteğe bağlı kesitler; fark `ratio` (büyük/küçük) ya da `diff` (b − a) | `focus` tarafı |
| `DocumentHighlight` | belge sayfası (metin ya da tarama), fosforlu kalem + yavaş yaklaşma | işaretlenen ifade |

## Hareket çerçevesi eklentileri (C.3-5; Playbook §7–§9)
| Özellik | Nerede | Kural |
|---|---|---|
| Yığılmış başlık | `DepthHeadline` `layout:'stack'` | nesnesiz; ≤3 kat, anlam sınırında böl; iniş sonrası sabit (CC-04) |
| Metin sığdırma | `kit/fit.ts` `fitLine` (`@remotion/layout-utils` `measureText`) | tek satır, `nowrap`; sığmazsa rol `type_min_px` tabanına kadar küçülür; tabanda sığmazsa render **"içerik azalt"** hatası (sessiz küçültme yok) |
| Kalıcı bindirme | blokta `persist: true` (yalnız `DataCard`, `PriceTag`) | `hold` modu: sayaç ve seri yok, tek değer sabit; çakışmayı kod önlemez, `cs qc visual` CRITICAL yakalar → farklı `region` planla |
| Künye şeridi | `SourceStamp` `variant:'strip'` | dikeyde önerilen; ~40 karakter; açılış imzası süresince gizli |
| Kelime zamanlı vurgu | `SerifEmphasis` `leadAt` / `tailAt` | words.json kelime indeksleri (k. kelime = başlangıç + k); verilmezse eski sabit aralık |
| FPS'den bağımsız zaman | bütün bloklar | süre saniyede, kare `toFrame(s, fps)`; framemd5 ile tabana karşı doğrulanır |

### Opt-in efektler (shotcraft, 2026-12-01)
Hiçbiri varsayılan değildir; verilmezse render bayt bayt aynı kalır. Kaynak ve lisans: `remotion/src/shared/fx/THIRD_PARTY_NOTICES.md`. Galeri: `CCKitFx`.
| Özellik | Nerede | Kural |
|---|---|---|
| Baskı dokusu | blokta ya da sahnede `texture: {grain, vignette}` (0..1); blokta `false` kapatır | statik gren + ink vinyet; bindirmelerde yok |
| Mürekkep sızması girişi | blokta `transitionIn: {kind:'ink-bleed', origin?, seconds?}` (vars. 0,8 sn) | yalnız yüzey değişiminde; maske yalnız büyür, bitince düz render |
| Keçeli kalem vurgu | `SerifEmphasis` `underline:'marker'` | ink'te lime çizgi, paper'da lime dolgu bandı |
| Paralaks · hız bulanıklığı · gecikme | `kit/fx.tsx`: `PlaneStack`, `SpeedBlur` + `velocity`, `lagged` | blur yalnız hareket sırasında; durunca filtre yok |

## Yerleşim ve yazı tipi kuralı
- Animasyon yalnız opacity, transform, clip-path, renk ve mutlak konumlu süsleri değiştirir. Font ailesi/boyutu/stili ve satır kırılması ilk görünür kareden sona aynıdır; sayaçlar son değerin yerini baştan ayırır (`StableText`).
- Yazı tipleri render başlamadan yüklenir ve doğrulanır (yüz durumu, `document.fonts.check`, yedek fontla genişlik farkı); doğrulanamazsa render iptal olur.
- `scripts/cc-layout-probe.mjs` bütün kareleri `ccProbe: true` ile render eder; bir blok örneğinde `[data-cc-tok]` yerleşim kutusu ya da font ailesi/stili değişirse hata verir.

## Kontrast kuralları (kod uygular)
Lime paper'da metin/ince çizgi olmaz (yalnız dolgu, üstünde ink) · ash yalnız ink üstünde · kırmızı yalnız `tone: 'negative'`, lime üstünde yasak (`toneColor` hata fırlatır) · karede tek lime odak (sembol hariç) · çizilmiş nesneler saf SVG; yüz/kişi kesiti yok. Oranlar: `build_brand.py --check`.

## İnceleme
- Örnek görseller (kendi üretimimiz, ücretsiz): `blender --background --factory-startup --python channels/cost-culture/brand/sample_assets_blender.py -- <MEDIA_DIR>/review/cost-culture/p2b/assets`
- Render + ölçüm + determinizm: `uv run --script channels/cost-culture/brand/render_kit.py` → `MEDIA_DIR/review/cost-culture/p2b/` (`motion/`, `stills/`, `strips/`, `layout-probe.json`, `determinism.json`).
- Studio: `npx remotion studio src/cost-culture/index.ts --public-dir=<fonts/ + cc-sample/ içeren klasör>` → `cost-culture/kit`: `CCKitGalleryVertical`, `CCKitGalleryLandscape` (16 giriş × 3,5 sn), `CCKitShortDemo`, `CCKitCompositionDemo` (13 sn).
- Galeri ve demodaki tüm rakam/metin **örnektir, veri değildir**; kelime zamanları formülle üretilmiş fikstürdür.
