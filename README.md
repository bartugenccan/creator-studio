# Creator Studio

İki İngilizce YouTube kanalı için Claude Code ile yönetilen, çok ajanlı ve onay kapılı video üretim sistemi.

| Kanal | id |
|---|---|
| AI & Product Building | `ai-product-building` |
| Gaming & Entertainment | `gaming-entertainment` |

Akış: fikir → araştırma → senaryo → eleştiri → yönetmenlik → kayıt → kurgu → QC → yayın. Beş onay kapısı (G1–G5) vardır; son kararı her zaman kullanıcı verir. Anlatım kullanıcının kendi sesidir.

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
