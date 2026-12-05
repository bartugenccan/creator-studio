---
name: creator-character-motion
description: Choose the animation tier for an Anime in Bits character and prepare its motion. Default for action is Tier 2 pose-first limited animation (complete poses from the approved master, played in Remotion); Tier 3 articulated Rigby2D rigs only when continuous motion or heavy reuse justifies them. Use when a scene needs a character to act (sword release, hand guide, dodge, dash) instead of sliding a flattened sprite.
---

# Character motion (Anime in Bits)

The setup, commands, registry rules, benchmark and layer spec are in
[docs/character-motion.md](../../../docs/character-motion.md). Read it first. This skill holds the
working rules.

## Pick the tier first (user decision 2026-12-05)
- **Tier 1** master + idle + staging when the character only stands, reacts or is framed.
- **Tier 2 (default for action)** pose-first: `pose-specs/<id>.json` → `poses.py request` (one folder per pose, `batch.md` per character, template [POSE_REQUEST_TEMPLATE.md](../../../channels/anime-in-bits/POSE_REQUEST_TEMPLATE.md)) → user generates complete poses → normalise density and palette (hybrid key/palette functions), place by ground line and the pose's height range, never the standing silhouette → register `pose` items → `MotionClip`. No parts, ownership masks, hidden anatomy or skeleton.
- **Tier 3** articulated rig (everything below) only with a stated reason: continuous limb motion poses cannot carry, or a character reused often enough to pay back the layer artwork. Rigby2D stays the optional backend.
- Tier 2 must not become a slideshow: anticipation, weight transfer, action pose, intermediates where the jump does not read, follow-through, recovery, smear/impact frames, secondary hair and cloth, profile timing, holds and fast frames, camera and environment reaction. Effects never hide a weak pose. Ask for intermediate poses after watching playback, not before.
- Record effort in the production's `pose-benchmark.md`; do not call Tier 2 scalable before real episode assets pass.

## Library before requests (user decision 2026-12-05, decision 36)
- Tier 2 stays the default; Tier 3 only with a stated reason. Do not restart rig or layer-decomposition work, install ComfyUI, download models, train LoRAs or generate new artwork without separate authorization.
- Before writing a pose spec: `cs anime library --form <form_key>` and match each beat on form, costume, weapon state and facing. Reuse when visually and canonically right; list reused ids under `reuse`. Request only what this episode needs. No pose packs in advance.
- Forms are independent (Ichigo Shikai ≠ Ichigo Bankai). A pose-set slot only holds its own form's drawings; `cs anime library` fails otherwise.
- `flip` only drawings with `catalog.mirror: allowed`, set after checking asymmetric costume and weapon details. Everything registered so far is `unreviewed`.
- Register every approved pose with its full `catalog` (fields in [docs/character-motion.md § Character asset library](../../../docs/character-motion.md#character-asset-library-demand-driven)) and point the matching pose-set slot at it when it fills one.
- The provider is replaceable through files only (request package in, `<pose id>.png` out; § Artwork provider boundary). Record provider, prompt changes and seed/version in the package README, or `unrecorded`; never invent them. Episodes 003–005 fill [artwork-benchmark.md](../../../channels/anime-in-bits/artwork-benchmark.md).

## Hard rules (Tier 3)
- Rigby2D **v0.6.2 @ 5ff5936** only, outside the repo. No in-house skeletal engine. Remotion renders.
- Rigby is used only through `build-rig.sh` (Nearest filter, double export with hash compare).
- Library outputs are versioned directories; never overwrite one. Register with `register_rig.py`, validate with `cs anime library`.
- Claude does not paint new artwork of franchise characters. Character layer sets come from the user's asset pipeline. Claude can test with the original `test_mannequin.py`.
- No paid animation or art services. No publishing. Production rules (snapshot → agent → audit, gates) are unchanged.

## Getting a character's layers
Spec (`channels/anime-in-bits/rig-specs/<id>.json`) → `make_handoff.py` package (copy + annotations of the approved master, no new art) → artwork from the user's pipeline (cell sheet preferred) → `ingest_sheet.py` until PASS (`historical` = exact master; `rig-ready` = candidate master for separate approval, old master untouched) → `build-rig.sh`. Never hand-fix ingested layers in place; re-ingest into a new directory. **Default for a character with an approved master: hybrid (master-first)** — `hybrid.py check` (ownership + joint forecast) → `hybrid.py masks` (one focused request per missing region) → user's generator answers one request at a time → `hybrid.py compose` (aligns any size, master pixels win, generated pixels only in the hole) → `ingest_sheet.py --layers-dir` (validation unchanged). Do not ask for whole-part sheets again. A rig-ready master goes `register_master.py propose` → user reviews `compare-x3.png`/`compare-phone.png` → `approve --by user` only on the user's explicit word; `build-rig.sh` refuses unapproved masters.

## Skeletal, mesh, or a dedicated drawing?
| Need | Use |
|---|---|
| limb swings, weight shifts, steps, arm raises | skeletal keys + two-bone IK (feet locked on targets) |
| cloth/hair follow-through | physics constraint or a few offset keys on `hair_*`/`robe_*` bones |
| fold at elbow/shoulder that rigid parts break | AutoRig `--meshes deforming`; check it at native zoom, and if it goes rubbery use a key-pose drawing |
| hand opens, fist closes, head turns | alternate attachments (`hand_l_open`/`hand_l_fist`) keyed with `key_attachment` (stepped) |
| smear, impact, speed | one dedicated drawing or a Remotion effect layer on top (speed lines, flash, dust) |

## Shōnen motion craft
- Every action has anticipation (opposite direction, short), action (fast, few drawings), overshoot, settle.
- Use stepped cadence: export at 12 drawings/s and `hold` 2–3 output frames. Do not tween smoothly between key poses.
- Holds sell power. A still frame before the hit beats more motion.
- Each character's personality comes from `motion-profiles.json`, not from separate clips. Byakuya: small, slow-in, long holds, no overshoot. Ichigo: sharp anticipation, overshoot, weight in the legs.
- Camera and scene timing belong to [creator-motion-system](../creator-motion-system/SKILL.md). This skill moves bodies.

## Review checklist (per motion; native sheet, phone sheet, onion skin, loop)
- No gap or overlap error at shoulder, elbow, wrist, hip, knee.
- The planted foot does not slide (onion skin). The weapon stays in the hand.
- Palette is pure (Nearest; no partial alpha). Pixel density matches the scene (whole-number scale in `MotionClip`).
- Arcs read clearly. There is anticipation before fast moves, and nothing pops without a reason.
- At phone size, the pose reads in silhouette.

## When it looks bad, diagnose before switching tools
1. **Artwork**: missing hidden parts, no joint overlap, wrong canvas → fix the layers.
2. **Rig config**: wrong role/side, a prop overlapping a joint, IK bend direction → `--role/--side`, redraw the prop, `bend_positive`.
3. **Direction**: weak timing or poses → revise the clip keys or the profile.
4. **Rigby limit**: only after 1–3, with evidence. Report it; do not write a replacement engine.
