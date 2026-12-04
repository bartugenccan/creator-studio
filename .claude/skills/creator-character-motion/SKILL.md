---
name: creator-character-motion
description: Rig, animate, review and place articulated 2D pixel characters for Anime in Bits with the pinned Rigby2D backend and Remotion playback. Use when a scene needs a character to move its limbs (dodge, sword release, hand guide, dash) instead of sliding a flattened sprite.
---

# Character motion (Anime in Bits)

The setup, commands, registry rules, benchmark and layer spec are in
[docs/character-motion.md](../../../docs/character-motion.md). Read it first. This skill holds the
working rules.

## Hard rules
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
