# fixtures/

Uçtan uca testler için **kurgusal** örnek prodüksiyonlar. Gerçek ürün, kişi, kaynak ya da URL içermez; içerik yayınlanmaz.

## ai-toy-fixture-001
Kurgusal not uygulaması "Lantern Notes" üzerine kısa bir AI & Product Building how-to (yalnız test verisi). Faz 2 akışını sınar:
inbox → evaluated → selected (G1) → `cs start --fixture` → RESEARCH → STORY → SCRIPT → iki sıralı inceleme (script-doctor, viewer-critic) → sentez → G2.

| Dosya | Kimin teslimi |
|---|---|
| `idea.json` | `cs idea new` alanları |
| `evaluation.md` | idea-evaluator |
| `research.md`, `sources.csv`, `claim-ledger.md` | research-agent |
| `story-analysis.md`, `outline.md`, `script.v1.md`, `CHANGELOG.md` | scriptwriter |
| `review.md` | her eleştirmen; `{{REVIEWER}}`, `{{ROLE}}`, `{{SCRIPT}}`, `{{SCRIPT_SHA256}}` test tarafından doldurulur |
| `script-review.md` | EP sentezi; `{{SCRIPT_SHA256}}` ve `{{REVIEWS}}` doldurulur |

Test: `tools/test/e2e-phase2.test.ts`. Geçici sandbox kullanır; gerçek vault'a dokunmaz. `fixtures/` prodüksiyonlarında yayına alma adımı kapalıdır (CLAUDE.md, yayın kuralı 8).
