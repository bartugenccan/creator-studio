# fixtures/

Uçtan uca testler için **kurgusal** örnek prodüksiyonlar. Gerçek oyun, kişi, kaynak ya da URL içermez; içerik yayınlanmaz.

## gaming-toy-fixture-001
Kurgusal oyun "Lantern Hollow" üzerine 60 sn Gaming pilotu (yalnız test verisi; 60 sn yayın formatı 2026-11-25'te kaldırıldı, açık karar 20). Faz 2 akışını sınar:
inbox → evaluated → selected (G1) → `cs start --fixture` → RESEARCH → STORY → SCRIPT → 5 sıralı inceleme → sentez → G2.

| Dosya | Kimin teslimi |
|---|---|
| `idea.json` | `cs idea new` alanları |
| `evaluation.md` | idea-evaluator |
| `research.md`, `sources.csv`, `claim-ledger.md` | research-agent |
| `story-analysis.md`, `outline.md`, `script.v1.md`, `CHANGELOG.md` | scriptwriter |
| `review.md` | her eleştirmen; `{{REVIEWER}}`, `{{ROLE}}`, `{{SCRIPT}}`, `{{SCRIPT_SHA256}}` test tarafından doldurulur |
| `script-review.md` | EP sentezi; `{{SCRIPT_SHA256}}` ve `{{REVIEWS}}` doldurulur |

Test: `tools/test/e2e-phase2.test.ts`. Geçici sandbox kullanır; gerçek vault'a dokunmaz. `fixtures/` prodüksiyonlarında yayına alma adımı kapalıdır (CLAUDE.md, yayın kuralı 8).
