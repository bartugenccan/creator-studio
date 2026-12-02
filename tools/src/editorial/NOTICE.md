# Üçüncü taraf bildirimi — tools/src/editorial

Kaynak: https://github.com/jakeschincariol/youtube-agent-skill (commit `a2feb21`)
Telif: Copyright (c) 2026 Jake Schincariol. Lisans: MIT, tam metin [LICENSE-youtube-agent-skill](LICENSE-youtube-agent-skill).

| Dosya | Upstream | Ne alındı |
|---|---|---|
| `hook-formulas.json` | `skills/yt-script/hooks.json` | 21 formülün id, ad, şekil, `fails_when` ve regex'leri aynen; örnek cümleler alınmadı; kanal uygunluğu ve 4 yeni mekanik eklendi |
| `hooks.ts` | `skills/yt-script/hookscore.py` | Beş özelliğin yaklaşımı ve kelime listelerinin bir bölümü; TypeScript'e uyarlandı, ağırlıklar kanala göre, hüküm/kazanan kaldırıldı |
| `packaging.ts` | `skills/yt-package/title.py` | Başlık/kapak denetim fikirleri (uzunluk, tekrar, belirsiz kelime, büyük harf); puan kaldırıldı |
| `retention.ts` | `skills/yt-retention/retention.py` | Açılış kaybı / ani düşüş / kademeli düşüş ayrımı; yeniden yazıldı, sabit eşikler eğriye göre değiştirildi |
| `clips.ts` | `skills/yt-shorts/SKILL.md` | Bağımsız bölüm seçimi ölçütleri (kod yoktu) |

Upstream kodu çalışma zamanında kullanılmaz ve bağımlılık olarak eklenmemiştir.
