# beat-explainers — format kiti

How Things Groove Short'larının üretim kuralları ve akışı. Kanal belgesi: [CHANNEL.md](CHANNEL.md). Marka: [BRANDING.md](BRANDING.md).
Kaynak: jet Short'u yayınlandıktan sonra kullanıcının referansla (`8bitengine.mp4`) karşılaştırma geri bildirimi, 2026-11-28 ([araştırma §11](../../docs/shorts-8bit-style-research.md#11-jet-geri-bildirimi-2026-11-28)).

## Akış
```
cs shorts new <id>      → productions/beat-explainers/<id>/short.json + claims.md + remotion/src/shorts/topics/<id>/Scene.tsx iskeleti
(EP) claims.md          → her ekran yazısının kanıt satırı
(EP) Scene.tsx          → low-poly model + parça animasyonları + tetik tepkileri
cs shorts stills <id>   → model onayı (ön, 3/4, kesit, hook karesi) — DUR: kullanıcı "ilk karede ne olduğu anlaşılıyor mu?" sorusuna onay verir
cs shorts check <id>    → şema + K2 + claims
cs shorts audio <id>    → beatengine (stem'ler + karışım)
cs shorts render <id>   → Remotion + mux → MEDIA_DIR/productions/beat-explainers/<id>/short.mp4 (+ paylasilacak/ kopyası)
cs shorts qc <id>       → teknik ölçümler + K2 + kare sayfası — DUR: kullanıcı izler
```
Yükleme yok: Short'u kullanıcı elle paylaşır (`MEDIA_DIR\paylasilacak\beat-explainers\<id>\` + `paylasim-metni.md`).

## Yapı (referanstan, değişmez)
Hook (gerçek hız + soru kartı) → SLOWING → yavaş çekim tanıtım (her parça kendi yazısı ve tek vuruşuyla) → X2 basamakları → drop (gerçek hız, bütün parçalar groove çalar; açıklama ile beat'in birlikte tamamlandığı karede vurucu efekt: sessizlik → flaş → sarsıntı → şok halkası) → açılış karesine dönüş (döngü).

## K1 · Her enstrüman görünür bir tetikle çalar
- `short.json` → `parts[].trigger`: tetiği yapan geometrik olay (`event`) ve görsel tepki (`reaction`: kontur flaşı, squash, partikül patlaması). Bir de ses yansıması yazısı (`onomatopoeia`: "TOK!", "TSK", "CLAP!") vardır; referanstaki "BANG!" kalıbıdır.
- Ses yalnız tepkiyle **aynı karede** çalar. Tetiği görünmeyen bir enstrüman sese eklenmez.
- Yasak: "nesne dönüyor, üstüne beat konmuş" görüntüsü. Bir parçanın dönmesi tek başına tetik değildir; temas, çarpma, yakalama ya da geçiş anı görünmelidir.

## K2 · Yakın çekim
- **Yavaş çekim tanıtımı:** kamera her parçaya kayarak (`glide`) yaklaşır. Parçanın **ilk vuruşu yakın planda** görünür; diğer parçalar kısılır (soluk/x-ray). Tanıtım bitince kamera bir sonraki parçaya kayar.
- **X2 basamakları:** parçalar arasında daha kısa kaymalar yapılır, ara sıra geniş plana dönülür.
- **Drop:** ana çekim geniş "hero" planıdır. Bir enstrüman vurduğu karede **sert kesmeyle** (`cut`) kendi yakın planına geçilir. Kesmeler vuruşa bağlıdır ve `shots[]` içinde yazılır.
- Denetim (`cs shorts check`, hata sayılır):
  - her parçanın en az bir tanıtım vuruşu, o parçayı hedefleyen bir `glide`/`cut` çekiminin içinde olmalı;
  - drop'ta her parçanın kendi çekimi olmalı;
  - çekimler boşluksuz ve üst üste binmeden bütün videoyu örtmeli.

## K3 · Ürün okunabilirliği
- Gerçek orana yakın siluet kullanılır ve gövde kesit (cutaway) olarak gösterilir: dış kabuk, kesilmiş yüz ve kapak rengi.
- Nesneyi tanıtan bağlam parçaları gerekir. Dikiş makinesinde bunlar gövde kolu, volan, makara, iplik yolu, ayak, plaka ve kumaştır.
- En az **12 adlandırılmış alt parça** olur; hareketli her parça ayrı mesh'tir. Liste `short.json` → `model.parts[]` içindedir ve denetlenir.
- Renk: kesit yüzü ve kabuk krem/soluk tonlarda kalır. Hareketli parçalar kendi enstrüman rengini taşır (`brand-tokens.json` → `stems`).
- **Model onayı durağı:** `cs shorts stills` ile kullanıcıya şunlar gösterilir: ön, 3/4, kesit ve hook karesi. Onay gelmeden ses ve zamanlama işine geçilmez.

## K4 · Low-poly partiküller
- Rastgele yağan ortam noktası kullanılmaz.
- Partiküller faceted geometriyle (tetra/ikosa detail 0, küp kırığı) ve düz gölgelemeyle çizilir. Bir akış yolunu (`path`) izler ya da bir tetikte patlar (`burst`); tanımlı hacmin içinde kalır.
- Renk temanın rampasından gelir. Yoğunluk hız basamağıyla artar; gerçek hızda iz bırakırlar.
- Piksel son işlemde (360×640 → 3×) en az 2 piksel boyunda kalırlar.
- Hazır ayarlar (`remotion/src/shorts/particles/presets.ts`): `air`, `fuel-mist`, `fire`, `smoke`, `spark`, `fiber`, `dust`, `liquid`, `cell`.

## Ses
- 128 BPM; enstrümanlar kick · hats · clap · bass · stab.
- Melodi alıntısı yok; müzik ve SFX kendi üretimimiz (`tools/shorts/beatengine.py`).
- Yavaş çekimde filtre kapalıdır ve ses dar olur; her X2'de filtre açılır.
- Drop'ta makine sesi −15 dB'ye iner ve sidechain'lenir.
- Hedef −14 LUFS, TP ≤ −1 dBTP.

## Görsel sözleşme
- 1080×1920, 30 fps, 35–45 sn (dış içerik varsa ≤60 sn).
- Sahne 360×640'ta çizilir, 3× pixelated büyütülür; HUD keskin kalır.
- HUD: sol üstte hız rozeti (duraklatma simgesi SVG), üstte soru/ifade kartı (daktilo), sol altta MIX paneli + bölüm sayacı, sağ altta sayaç göstergesi, üst ortada `@HOWTHINGSGROOVE` filigranı (%70).
- Fontlar: Press Start 2P (vurgu) ve Inter; `remotion/public/fonts/` git'te değil, kurulumda elle kopyalanır.
- Determinizm: kamera, partikül ve animasyon kare numarasının saf fonksiyonudur; aynı render iki kez çalıştırıldığında framemd5 aynı çıkar.
