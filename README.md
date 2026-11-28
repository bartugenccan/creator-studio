# Creator Studio

İki İngilizce YouTube kanalı için Claude Code ile yönetilen, çok ajanlı ve onay kapılı video üretim sistemi.

| Kanal | id |
|---|---|
| AI & Product Building | `ai-product-building` |
| Gaming & Entertainment | `gaming-entertainment` |
| How Things Groove (`@howthingsgroove`) — dikey "her parça bir enstrüman" Short'ları | `beat-explainers` |

Akış: fikir → araştırma → senaryo → eleştiri → yönetmenlik → kayıt → kurgu → QC → yayın. Beş onay kapısı (G1–G5) vardır; son kararı her zaman kullanıcı verir. Anlatım kullanıcının kendi sesidir.

## Kurulum notu: yazı tipleri
Remotion render'ları yazı tiplerini ağdan değil `remotion/public/fonts/` klasöründen yükler. Bu klasör gitignore'dadır (OFL lisanslı dosyalar repoya girmez), bu yüzden yeni bir makinede elle kurulur. Kaynak [google/fonts](https://github.com/google/fonts). Her klasöre dosyanın yanına `OFL.txt` konur:

| Klasör | Dosya |
|---|---|
| `bebasneue/` | `BebasNeue-Regular.ttf` |
| `inter/` | `Inter[opsz,wght].ttf` |
| `pressstart2p/` | `PressStart2P-Regular.ttf` (Short HUD'u da bunu kullanır) |
## Short hattı (beat-explainers)
Komut: `npm run cs -- shorts new|check|stills|audio|render|qc <id>`. Format kuralları [channels/beat-explainers/FORMAT_KIT.md](channels/beat-explainers/FORMAT_KIT.md) dosyasındadır. Ses motoru `tools/shorts/beatengine.py`, `uv` ile kilitli ortamda çalışır (`uv run --frozen --project tools/shorts`). Yükleme yoktur; son dosya `MEDIA_DIR\paylasilacak\beat-explainers\<id>\` klasörüne gider ve kullanıcı elle paylaşır.

## Belgeler
- [CLAUDE.md](CLAUDE.md) — kalıcı kurallar, talimat önceliği, yayın gizlilik kuralı
- [docs/plan.md](docs/plan.md) — onaylı uygulama planı (v1, rev. 4)
- [docs/architecture.md](docs/architecture.md) — bileşenler, ajanlar, 23 aşama, açık kararlar
- [docs/setup-windows.md](docs/setup-windows.md) — araçlar, yollar, Audacity, lisans notları
- [docs/idea-schema.md](docs/idea-schema.md) — vault fikir şeması ve Hermes eşleştirmesi
- [docs/skills-audit.md](docs/skills-audit.md) — dış skill denetimi
- [docs/footage-rights-gta6.md](docs/footage-rights-gta6.md) — GTA VI görüntü hakları araştırması
- [docs/clip-tooling-research.md](docs/clip-tooling-research.md) — uzun gameplay'den klip bulma araçları araştırması (henüz uygulanmadı)
- [PROMPT.md](PROMPT.md) — başlangıç master prompt'u (yalnız bağlam)

## Karar panosu
`npm run cs -- board` → http://localhost:4317 (yalnız 127.0.0.1, salt okunur). Pano bekleyen kararları, prodüksiyon hattını, araştırma boşluklarını, başlık adaylarını, plan kararlarını ve fikir kuyruğunu gösterir. Dosyaları her istekte yeniden okur ve hiçbir şey yazmaz; onay düğmesi yoktur, kararlar sohbetten verilir. "Senden beklenenler" kartlarını EP `.cs-local/board/pending.json` dosyasına yazar (gitignore'da). Başka port için: `--port N`.

## Durum
Faz 1 (iskelet + görüntü hakları ön kontrolü). Fazlar: [docs/plan.md §6](docs/plan.md).
