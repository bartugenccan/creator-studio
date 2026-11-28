# beat-explainers — kanal belgesi

Kalıcı slug: `beat-explainers` (kanal adından bağımsız; ad değişirse yollar değişmez). Kanal adı: **How Things Groove** (`@howthingsgroove`; kullanıcı seçti, 2026-11-27; aday tablosu [BRANDING.md](BRANDING.md) §B4).
Karar: 2026-11-27, kullanıcı — "her parça bir enstrüman" Short'ları ayrı, üçüncü bir kanalda yayınlanır ([açık karar 24](../../docs/architecture.md#açık-kararlar)).

## Format
- Dikey 1080×1920, 30 fps, 35–45 sn (dış içerik varsa ≤60 sn), 128 BPM.
- Anlatım sesi yok; bilgi ekran yazısıyla verilir (açık karar 23). Her ekran yazısının iddia defterinde kanıt satırı olur.
- Görsel: low-poly renkli 3D sahne + piksel son işlem (Remotion + Three.js).
- Kural: anlatılan nesnenin ayrı, döngüsel hareketli parçaları vardır ve **her parçanın döngüsü bir enstrümanı tetikler** (kick, hats/shaker, clap/snare, bas, stab). Video ağır çekimde başlar; her parça kendi yazısı ve tek vuruşuyla tanıtılır; hız X2 adımlarla artar; drop'ta bütün parçalar birlikte groove çalar. Açıklama ile beat'in birlikte tamamlandığı karede vurucu efekt (sessizlik → flaş → sarsıntı → şok halkası).
- Ses = ekrandaki olay. Melodi alıntısı yok; müzik ve SFX kendi üretimimiz.

## Konu yelpazesi
Mekanik (jet motoru, dikiş makinesi, helikopter eğik plakası), gündelik teknoloji / retro (CRT), biyoloji (kalp döngüsü), uzay (TRAPPIST-1 rezonansı). Aday listesi: [docs/shorts/niche-ideas-v2.md](../../docs/shorts/niche-ideas-v2.md).

## Bitmiş örnek
Jet motoru (spike, 2026-11-27, 41.27 sn). İddia defteri: [docs/shorts/jet-engine-claims.md](../../docs/shorts/jet-engine-claims.md).

## Üretim kuralları (2026-11-28, jet geri bildirimi)
Ayrıntı ve akış: [FORMAT_KIT.md](FORMAT_KIT.md).
- **K1:** Her enstrümanın görünür bir tetiği vardır (temas/çarpma/yakalama). Ses, tepkiyle aynı karede çalar.
- **K2:** Yavaş çekimde kamera her parçaya kayarak yaklaşır ve parçanın ilk vuruşu yakın planda görünür. Drop'ta vuruş karesinde sert kesmeyle o parçanın planına geçilir.
- **K3:** Nesne ilk karede tanınır: kesit gövde, bağlam parçaları ve en az 12 adlandırılmış alt parça. Ses işinden önce model onayı alınır.
- **K4:** Partiküller low-poly'dir, akış yolunu izler, hacim içinde kalır ve tema rengini taşır. Rastgele yağan nokta kullanılmaz.
- Hat creator-studio içindedir (`cs shorts`); spike dalı silindi (kullanıcı, 2026-11-28).
