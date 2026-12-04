# AGENTS.md — Creator Studio giriş noktası (Codex ve diğer coding agent'lar)

Bu dosya **talimat katmanıdır, güvenlik sınırı değildir**. Kuralları burada tekrar etmez; aşağıdaki kaynaklara yönlendirir. Çelişkide [CLAUDE.md](CLAUDE.md) § Talimat önceliği geçerlidir; sessizce seçim yapma, raporla.

## Başlamadan oku
| Ne | Nerede |
|---|---|
| Proje kuralları, kapılar, kanıt, hak, ses/ücret, sır ve yayın kuralları | [CLAUDE.md](CLAUDE.md) (metindeki "Claude" her ajan için geçerlidir) |
| Güncel plan, 23 aşama, açık kararlar | [docs/plan.md](docs/plan.md) · [docs/architecture.md](docs/architecture.md) |
| Üretim hattını yönetme (EP) | [produce](.claude/skills/produce/SKILL.md) |
| Görev standartları (düz Markdown; slash komutu gerekmez) | [.claude/skills/](.claude/skills/) `*/SKILL.md` |
| Rol tanımları ve yazma sınırları | [.claude/agents/](.claude/agents/) · `AGENT_WRITES` ([stages.ts](tools/src/stages.ts)) |
| Marka belgeleri | [cost-culture](channels/cost-culture/CHANNEL.md) · [ai-product-building](channels/ai-product-building/CHANNEL.md) · [anime-in-bits](channels/anime-in-bits/CHANNEL.md) |
| Anime in Bits bölüm üretimi | [creator-anime-in-bits](.claude/skills/creator-anime-in-bits/SKILL.md) |

## Komutlar
`npm run cs -- --help` tüm listeyi verir. `npm run typecheck`, `npm test`.
Editoryal sinyaller (salt okunur, danışma; ayrıntı: [docs/editorial-signals.md](docs/editorial-signals.md)): `cs hooks` · `cs packaging` · `cs retention` · `cs clips`.
Yaratıcı yön yardımcıları (salt okunur, danışma, kapı değil; ayrıntı: [docs/adaptive-creative-direction.md](docs/adaptive-creative-direction.md)): `cs prefs --channel <kanal> [--format <f>]` (kaynaklı, kapsamlı tercihler; model önerisi ve performans varsayılan dışı) · `cs review locate <id> --at <sn>` (not → sahne/blok/kaynak) · `cs music align --beats <om-beats.json> --cuts <sn,…>` (müziği anlatım kesimlerine hizalama önerisi; anlatım kilitli) · `cs qc signals <id>` (ADVISORY görüntü sinyalleri). Yerel araçlar (ağ yok; **uv Python 3.12 venv yorumlayıcısıyla** çalışır, sistem Python 3.14'te numpy/soundfile/numba yok; venv ve `om beats` klonu repo dışında kurulur, Hermes'ten çağrı yok; en küçük el devri önerisi [docs/hermes-handoff-offrepo-tools.md](docs/hermes-handoff-offrepo-tools.md), uygulamak Hermes sahibinin kararı): `tools/audio/sfx_forge.py` (Earshot üretimi varsayılan kapalı; yalnız `--sound` + `tools/audio/earshot-allowlist.json` Tier A kimliği; var olan çıktı üzerine yazılmaz), `tools/motion/motion_ref.py`. Hepsi Hermes/Codex/Sonnet/Opus tarafından dosya tabanlı çağrılır; slash komutu gerekmez.

## Görev dağılımı (planlanan)
| Model | Alan |
|---|---|
| Hermes | araştırma, görsel araştırma, orkestrasyon (bu repoda yalnız okunan raporlar üretir) |
| Codex | senaryo, planlama, teknik implementasyon |
| Opus | yaratıcı yön, anlatı kalitesi, yaratıcı QC |
| Sonnet | asset hazırlığı, kurgu, prodüksiyon |

## Otonom çalışmada sınır
CLAUDE.md'ye ek olarak bu dosyanın getirdiği worker kuralları: `.env` / `.cs-local/` açılmaz ve API'ler `cs` dışından çağrılmaz.

- Rutin editoryal seçimleri görevli model yapar, gerekçeyi `karar: <model/rol>` ile prodüksiyon dosyasına yazar ve devam eder.
- Kullanıcının açıkça onaylamadığı hiçbir şeyi onaylanmış gibi yazma (`approved_by: user`, `verified_by: user`, `status: approved`). G1–G4, `cs start`, `cs gate waive` ve ücretli çağrı kullanıcının o iş için açık onayını ister.
- `cs gate approve G5` ve `--preview` dışındaki `cs publish` **yalnız kullanıcınındır**. Çalıştırma, hazırlayıp çalıştırma, sanal terminal ya da kendi oturum bilginle denetimi aşma.
- `state.json`'a yalnız `cs` yazar; `state.json` ve vault'u yalnız orkestre eden oturum (EP) değiştirir. Worker yalnız kendi çıktı yollarına yazar; EP öncesinde `cs snapshot`, sonrasında `cs audit` çalıştırır.
- `.env` ve `.cs-local/` okunmaz, yazılmaz, çıktıya konmaz. YouTube ya da ElevenLabs API'si `cs` dışından çağrılmaz.
- Commit, push, reset, stash yalnız kullanıcı isterse. `D:\creator-studio-media` ve Hermes dosyalarına yazılmaz.

## Neyin teknik olarak zorlandığı
- `cs` içinde: G5 onayı ve yayın, etkileşimsiz oturumda ve bilinen ajan işareti taşıyan oturumda reddedilir. Sınanan: Claude Code ve borulu süreç. Codex / Hermes oturumunda `npm run cs -- doctor` "insan oturumu" satırı `OK` diyorsa bu denetim o aracı kapsamıyor demektir; kullanıcıya bildir (kural yine geçerlidir).
- Yalnız Claude Code'da: `.claude/settings.json` izinleri ve yazma/komut hook'u. **Diğer araçlarda bu listedeki öbür kuralları zorlayan bir şey yoktur.**
- Hiçbiri aynı kullanıcıyla çalışan kasıtlı bir süreci durdurmaz: [docs/publishing.md § İnsan oturumu ve gerçek sınır](docs/publishing.md#insan-oturumu-ve-gerçek-sınır).
