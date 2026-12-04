# Creator Studio

Üç aktif İngilizce marka için çok ajanlı ve onay kapılı video üretim sistemi.

| Kanal | id |
|---|---|
| AI & Product Building — AI mühendisliği, ürün geliştirme, gerçek projeler ve deneyler | `ai-product-building` |
| Cost & Culture (`@costandculture`) — Money · Culture · Luxury · Business, premium editoryal | `cost-culture` |
| Anime in Bits (`@animeinbitshq`) — piksel sanatlı YouTube Shorts ve Instagram Reels | `anime-in-bits` |

Gaming & Entertainment ve How Things Groove kanalları 2026-12-01'de repodan tamamen kaldırıldı ([açık karar 28](docs/architecture.md#açık-kararlar)); geçmişi git tarihindedir.

Akış: fikir → araştırma → senaryo → eleştiri → yönetmenlik → kayıt → kurgu → QC → yayın. Beş onay kapısı (G1–G5) vardır; son kararı her zaman kullanıcı verir. Anlatım profilleri kanal belgelerindedir.

## Kurulum notu: yazı tipleri
Remotion render'ları yazı tiplerini ağdan değil `remotion/public/fonts/` klasöründen yükler. Bu klasör gitignore'dadır (OFL lisanslı dosyalar repoya girmez), bu yüzden yeni bir makinede elle kurulur. Kaynak [google/fonts](https://github.com/google/fonts). Her klasöre dosyanın yanına `OFL.txt` konur:

| Klasör | Dosya |
|---|---|
| `inter/` | `Inter[opsz,wght].ttf` (ortak duman testi) |
| `spacegrotesk/` | `SpaceGrotesk[wght].ttf` (Cost & Culture) |
| `instrumentserif/` | `InstrumentSerif-Regular.ttf`, `InstrumentSerif-Italic.ttf` (Cost & Culture) |
| `ibmplexmono/` | `IBMPlexMono-Regular.ttf`, `-Medium.ttf`, `-SemiBold.ttf` (Cost & Culture) |
| `pressstart2p/` | `PressStart2P-Regular.ttf` (Anime in Bits) |

Cost & Culture dosyalarının sha256 değerleri `channels/cost-culture/brand-tokens.json` içindedir.

## Belgeler
- [CLAUDE.md](CLAUDE.md) — kalıcı kurallar, talimat önceliği, yayın gizlilik kuralı
- [docs/plan.md](docs/plan.md) — onaylı uygulama planı (v1, rev. 4)
- [docs/architecture.md](docs/architecture.md) — bileşenler, ajanlar, 23 aşama, açık kararlar
- [docs/setup-windows.md](docs/setup-windows.md) — araçlar, yollar, Audacity, lisans notları
- [docs/idea-schema.md](docs/idea-schema.md) — vault fikir şeması ve Hermes eşleştirmesi
- [docs/skills-audit.md](docs/skills-audit.md) — dış skill denetimi
- [docs/motion-playbook.md](docs/motion-playbook.md) — hareket çerçevesi
- [channels/cost-culture/BRANDING.md](channels/cost-culture/BRANDING.md) — Cost & Culture kimliği ve onaylı illüstrasyon yönü (Direction B)
- [Anime in Bits](channels/anime-in-bits/CHANNEL.md) — kanal kimliği, pilottan üretim tarifi ve medya kütüphanesi
- [PROMPT.md](PROMPT.md) — başlangıç master prompt'u (yalnız bağlam)

## Karar panosu
`npm run cs -- board` → http://localhost:4317 (yalnız 127.0.0.1, salt okunur). Pano bekleyen kararları, prodüksiyon hattını, araştırma boşluklarını, başlık adaylarını, plan kararlarını ve fikir kuyruğunu gösterir. Dosyaları her istekte yeniden okur ve hiçbir şey yazmaz; onay düğmesi yoktur, kararlar sohbetten verilir. "Senden beklenenler" kartlarını EP `.cs-local/board/pending.json` dosyasına yazar (gitignore'da). Başka port için: `--port N`.

## Durum
Aktif kanalları `npm run cs -- channels` gösterir. Cost & Culture lansman hazırlığında (onaylı hedef: 20 Short · 5 Carousel · 3 uzun video). Anime in Bits’in ilk prodüksiyonu onaylı iç pilot olarak kayıtlıdır. [V3 üretim tarifi](channels/anime-in-bits/WORKFLOW.md)
