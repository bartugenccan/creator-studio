# Dış skill denetimi

Üçüncü parti skill'ler güvenilmez içeriktir. Kurulmadan önce kaynak dosyalarının tamamı okunur; bu belgeye ne okunduğu, nereden alındığı (URL + commit/sürüm), ne yaptığı, ağ/telemetri davranışı ve karar yazılır. Windows'ta symlink kullanılmaz; skill'ler `.claude/skills/` altına kopyalanır.

Kural: yalnız bir aşama gerektirdiğinde denetlenir. Şu an yalnız Remotion'ın resmi skill'i planlanmıştır.

| Skill | Kaynak | Gerektiren aşama | Durum | Karar |
|---|---|---|---|---|
| `remotion-best-practices` (Remotion resmi) | — | Faz 4, MOTION GRAPHICS | Henüz okunmadı, kurulmadı | Ertelendi (2026-11-25): proje kuralları `creator-motion-system`'de. İlk pilot bileşeni yazılmadan önce okunup denetlenir; kurulum kullanıcı onayıyla |
| EditAtlas | — | — | Okunmadı | Varsayılan kurulmaz (telemetri varsayılan açık [plan §2.4]) |

## Kayıtlar
_Henüz denetlenen skill yok._
