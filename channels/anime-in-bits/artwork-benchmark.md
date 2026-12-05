# Artwork benchmark: episodes 003–005

User decision 2026-12-05 ([open decision 36](../../docs/architecture.md#açık-kararlar)). Three real episodes with the
current Tier 2 workflow and the demand-driven library ([docs/character-motion.md](../../docs/character-motion.md#character-asset-library-demand-driven)).
**Primary metric:** less user intervention and production time, with no loss of artwork quality.

Each production keeps its detail in `productions/anime-in-bits/<id>/pose-benchmark.md`. Its rows are copied here when
the episode reaches its final render. Never estimate a missing value: write `n/a` and say why in the notes.

## Metrics

| metric | definition | source |
|---|---|---|
| new poses | drawings requested for this episode (all attempts count once per pose) | pose spec |
| reuse % | approved library drawings used ÷ all character drawings in `episode-plan.json` | `planAssets` vs. new ids |
| first-pass acceptance | poses PASS on their first attempt ÷ new poses | normalise verdicts |
| regeneration rate | extra attempts ÷ new poses (FIXABLE fixes count as attempts) | effort log |
| handoffs | separate times the user had to take a package to the generator and bring images back | effort log / production log |
| user active min | user's own working minutes on artwork (generation, picking, re-asking) | effort log (user) |
| generation elapsed min | wall clock from request package to last accepted image | effort log (user) |
| normalise + register min | EP time from images received to registered drawings | vault work log |
| accepted pose cost | (user active min + EP min on artwork) ÷ accepted new poses; credits, if any, separately | derived |
| script → render | G2 approval time to final `cs render` output | state.json events |
| consistency defects | wrong form, costume, weapon, facing, palette or proportions found at verdict or at G4 review (count + list) | verdicts, QC |
| Claude tokens | only when the session shows a reliable figure; otherwise `n/a` | session |
| provenance | provider/model as shown, prompt changes, seed/version, or `unrecorded` | package README |

## Results

| episode | new poses | reuse % | first-pass | regen | handoffs | user active | gen elapsed | norm+reg | cost/pose | script→render | defects | tokens | provenance |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `aib-ikkaku-hozukimaru-003` | | | | | | | | | | | | | |
| `aib-shikai-vs-bankai-004` | | | | | | | | | | | | | |
| `aib-renji-zabimaru-005` | | | | | | | | | | | | | |

Baseline for comparison: episode 002 r3 ([pose-benchmark.md](../../productions/anime-in-bits/aib-byakuya-bankai-002/pose-benchmark.md)):
15 new drawings (Byakuya 7 over three rounds, Ichigo Shikai 4 in one, Ichigo Bankai 4 in two), draft-01 first-pass
2 of 8, about 45 min EP time from delivered poses to render; user time not recorded.

## Decision after episode 005

A local-generation PoC is justified only if the results show that artwork handoffs or user artwork time, not story,
voice or editing, is the main remaining cost, and the external generator's first-pass rate or provenance is the
cause. If justified, the PoC is a separate, user-authorised step:

- real pose requirements from the next episode, compared head-to-head with the existing external workflow;
- full-pose generation and masked inpainting (the `hybrid.py masks` package) evaluated separately;
- no rigging, no layer decomposition, no LoRA training;
- one day for installation, two hours of generation, then stop;
- measure total human intervention, not generation speed;
- reject it if character consistency or visual quality is below the current approved poses, or if accepted pose
  cost is not clearly lower.

Running it needs separate authorization for the installation, every model download and any new artwork. It never
bypasses provider restrictions, never uses paid APIs and never enters production until the user approves the result.
