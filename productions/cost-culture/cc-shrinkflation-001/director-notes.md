---
production: cost-culture/CC-021
script: script.v2.md
script_sha256: 107afddf1ddf51fb624d4581c80baf7ba242205416d7ec112af43d7c5a943e87
format: 9:16 narrated Short
runtime_budget: ≤50 s total incl. ~2 s closing signature
---

# Director notes — CC-021 "The number on the pack"

## Thesis
One generic pack is the carrier from first frame to last. The price stays fixed and only the quantity moves. Every beat changes one value on the same object, so the viewer tracks a single thing.

## SPEC (scene groups)
| Group | Beats | Composition | Motion | Material | Type |
|---|---|---|---|---|---|
| A · Carrier | 1, 3, 6 | Pack + PriceTag centred in the middle band; tag top-right of the pack | Tag lands once and holds; only the quantity line changes | own: flat illustrated pack (Direction B), no brand, no real product | Large numerals; lime only on the changing value |
| B · Evidence | 2, 4 | Text-led upper/middle; SourceStamp strip in the lower safe band | Caption builds word by word, then holds; nothing loops | own; optional clip in beat 2 is context only | Editorial serif headline + sans labels |
| C · Read | 5 | Single line, middle | One reveal, one hold | color (brand ground) | "My read" label set smaller as an opinion marker |

## Rules
- "ILLUSTRATIVE" stays on screen for all of beat 3 and appears wherever the $4 / 400 g → 360 g values are shown.
- One lime focus per frame. Everything else stays neutral.
- 9:16 safe zones: keep text out of the top ~12% and the bottom ~20% (platform UI). The SourceStamp strip sits just above the bottom safe line.
- Timing is tied to narration cues. Exact frames come from `words.json` after voice generation.

## NOT
- No real brand, pack photo or retailer as proof of shrinkflation.
- No external package-size claim. The 400→360 g figures are invented for illustration.
- No looping or decorative motion, no shake, no confetti, no reuse of CC-009 V4 scenes.
- Beat 5 shows no inflation chart (that would imply a measured claim).
- No rights statements.
