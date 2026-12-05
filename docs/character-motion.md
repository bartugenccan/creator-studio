# Character Motion System (Anime in Bits)

Articulated 2D character motion for retro-pixel episodes: layered artwork is rigged and animated in
**Rigby2D**, exported as provider-independent transparent PNG drawings, registered in
`channels/anime-in-bits/library.json`, and played back in **Remotion** (the only final renderer).
There is no in-house skeletal engine; replacing Rigby needs a separate architecture decision.

Skill: [creator-character-motion](../.claude/skills/creator-character-motion/SKILL.md).

## Animation tiers

User decision 2026-12-05 ([open decision 34](architecture.md#açık-kararlar)). The goal is scalable, high-quality
episodes, not a sophisticated animation engine. Everything below this section that concerns rigs, handoff sheets and
hybrid composition is **Tier 3**.

| Tier | What | Pick it when | Artwork per character |
|---|---|---|---|
| 1 | Approved master, idle (breathing, hair/cloth sway), cinematic staging (camera, light, environment) | The character stands, reacts, or is framed; no limb action | none beyond the master |
| 2 (**default for action**) | Pose-first limited animation: complete full-body poses drawn from the master reference, played with timing | Any action beat: release, gesture, strike, dodge, dash, landing | one full image per key pose (often 3–6 per scene); no parts, masks, hidden anatomy or skeleton |
| 3 | Articulated Rigby2D rig (this document's pipeline, hybrid composition) | Continuous limb motion that poses cannot carry, or a character reused in many episodes so the rig pays back | master cut into layers + hidden-region and new-pose requests |

A scene may mix tiers (Tier 1 wide, Tier 2 action). Moving to Tier 3 needs a stated reason in the director notes.

### Tier 2 workflow

1. **Pose spec** `channels/anime-in-bits/pose-specs/<id>.json`: per character the registered master, identity,
   camera, facing, motion profile; per pose the template fields (action, posture, limbs, weapon, clothing, purpose,
   entry and exit pose), expected height relative to the master and ground contact. Reuse approved artwork first
   and list it under `reuse`.
2. **Requests** `poses.py request --spec … --library … --out <new dir>`: one folder per pose (`reference.png` =
   master on #00FF00, `prompt.md` from [POSE_REQUEST_TEMPLATE.md](../channels/anime-in-bits/POSE_REQUEST_TEMPLATE.md),
   `request.json`), plus `batch.md` per character for one generator conversation. The master must be approved in the
   registry and match its hash. No paid generation calls.
3. **Normalise** `poses.py normalize --generated <dir> --out <new dir>`: near-green key with spill cut, stray islands
   dropped, one box-filter scale per character set (from its most master-like standing pose; `--shared-scale` when
   both sets come from one sheet), snap to master colours (hybrid `Palette`), feet on one ground line, same-stance
   poses registered on the lower body. Crouching, leaning, airborne and turned poses keep their own height and
   outline; the height is only checked against the spec range. Review `*-contact-x2.png` / `*-contact-phone.png`,
   then a blocking preview, then verdicts PASS / FIXABLE / REGENERATE. Drafts are never registered.
4. **Register** accepted poses as `pose` items in the library and play them with `MotionClip` (stepped cadence,
   per-pose anchors, motion profile timing).

### Tier 2 quality bar

Pose-first is not a slideshow. Each action has anticipation, weight transfer, the action pose, intermediate poses
where the jump between two poses does not read, follow-through and recovery. Use smear and impact frames, secondary
hair and cloth motion, character timing from `motion-profiles.json`, variable cadence, dramatic holds and fast
transitional frames, camera movement and environmental reaction. Effects support the acting; they do not hide a
weak pose. The number of poses follows the action, not a fixed count.

### Benchmark (Byakuya episode r3)

Recorded per character in the production's `pose-benchmark.md`: artwork requests, failed generation attempts,
manual correction effort, preparation time, pose consistency, motion quality at playback, reuse across episodes,
compared with the Tier 3 preparation of the same character. Tier 2 is called scalable only after real episode
assets pass. From episode 003 on, the three-episode artwork benchmark below replaces this per-character table.

## Character asset library (demand-driven)

User decision 2026-12-05 ([open decision 36](architecture.md#açık-kararlar)). The library grows as a side effect of
episodes; it is not a separate project and never delays an episode. There is one registry,
`channels/anime-in-bits/library.json`; do not add a parallel manifest.

**Where each lookup key lives** (character drawings: kinds `form`, `pose`, `expression`, `special-movement`):

| key | field |
|---|---|
| franchise | `anime` |
| character | `character` |
| character form | `catalog.form_key` = id of the form's `pose-set` recipe (`ichigo-shikai`, `ichigo-bankai`, `byakuya-bankai`) |
| costume state | `catalog.costume` (`shihakusho`, `bankai-coat`, `captain-haori-scarf-removed`) |
| weapon state | `catalog.weapon_state` (`tensa-zangetsu-held`, `sealed-sword-held`, `empty-handed`, `not-shown`) |
| facing | `catalog.facing`: `left` · `right` · `front` · `back` · `n/a` (multi-character panel) |
| pose category | `catalog.pose_category` (`idle`, `stance`, `anticipation`, `attack`, `release`, `hand-guide`, `reaction`, `evasive`, `recovery`, `in-between`, `portrait`) |
| gesture / action | `catalog.action` (`dodge-anticipation`, `wrist-guide-small`) |
| mirroring | `catalog.mirror`: `allowed` · `forbidden` · `unreviewed` |
| approval | `approval` (+ `approval_scope`, `approved_by`) |
| master artwork version | `derived_from` (master id) + `style_version` |
| hash | `sha256` (and per-frame hashes) |

`cs anime library` fails when a character drawing has no catalog, a `form_key` has no pose-set recipe, a facing or
mirror value is unknown, a `derived_from` id is missing, a recipe's `missing` list disagrees with its empty slots, or a
pose-set slot holds a drawing of another form. **Forms are independent:** Ichigo Shikai and Ichigo Bankai never share a
slot or stand in for each other. A transformation scene may still switch an actor from one form's drawing to the
other's in `episode-plan.json`.

**Mirroring.** `episode-plan.json` may `flip` an actor only when every drawing it shows has `catalog.mirror: allowed`.
Set `allowed` only after checking asymmetric details (hair parting, kenseikan, sword side and hand, scarf, sleeve and
coat tears, insignia). Every drawing registered so far is `unreviewed`. A mirrored drawing that breaks canon is a
`forbidden` item, not a render-time fix.

**Per episode (demand-driven).**
1. From the storyboard, list the acting beats per character form.
2. `cs anime library --form <form_key>` and match each beat to an approved drawing (same form, costume, weapon state,
   facing; flip only when `mirror: allowed`). Reuse when it is visually and canonically right.
3. Request only what is still missing, in the episode's pose spec (`reuse` lists the matched ids).
4. Register each newly approved pose with its catalog, and point the form's `pose-set` slot at it when it fills one.
   Slots are an index of what exists; an empty slot is not a to-do. No pose packs ahead of a real episode.

## Artwork provider boundary

The artwork generator must be replaceable (the current external reference-based generator; later, possibly a local
ComfyUI workflow, a reference-based image-editing API or another provider) without changing storyboards, pose specs,
normalisation, ingestion or rendering. The boundary already exists as files; there is no provider abstraction in code
and none is to be written until a provider is actually integrated.

| side | contract |
|---|---|
| in (to any provider) | the `poses.py request` package: per pose `reference.png` (master on #00FF00), `prompt.md`, `request.json`; `batch.md` per character. For a fix, `hybrid.py masks` gives `request.png`, `mask.png`, `reference.png`, `prompt.md` (masked inpainting) |
| out (from any provider) | `<generated dir>/<pose id>.png` at any size and scale, on a green or transparent background |
| provenance | the package `README.md` effort log: provider and model as shown to the user, the prompt actually sent (when it differs from `prompt.md`), attempts, user minutes and, when the provider exposes them, seed and model version. Never invent missing values; write `unrecorded` |
| downstream (provider-independent) | `poses.py normalize` → verdicts → register (catalog) → `episode-plan.json` / `MotionClip` → `cs anime render` |

A new provider is acceptable only if its output passes the same normalisation and verdicts without changes downstream.

## Artwork benchmark: episodes 003–005

Rollup: [channels/anime-in-bits/artwork-benchmark.md](../channels/anime-in-bits/artwork-benchmark.md). Primary
success metric: less user intervention and production time with no loss of artwork quality. After episode 005 the
evidence decides whether a local-generation PoC is justified (conditions in that file). Until then: no ComfyUI
installation, no model downloads, no LoRA training, no paid calls and no new artwork generation without separate
authorization; Tier 3 and layer decomposition stay closed.

## Setup (pinned)

| Item | Value |
|---|---|
| Rigby2D | v0.6.2, commit `5ff59363a6d85ee125d3dd7f94b84fcc2280ad45`, MIT OR Apache-2.0, public beta |
| Install | `%LOCALAPPDATA%\creator-studio\rigby2d\v0.6.2` (outside the repo): `git clone --branch v0.6.2 https://github.com/jaisurya-dev-art/rigby2d` then `npm ci --ignore-scripts` |
| Chromium | not needed for `autorig`, `run`, `export --format spritesheet` (verified); only for `rigby render` |
| Python | Pillow for layer scripts (`PYTHON=/c/Python314/python` on this machine) |
| ffmpeg | for loop previews (9.1 on this machine; prepend its `bin` to PATH) |

`build-rig.sh` refuses any other Rigby commit. Global Claude/Codex/MCP settings are untouched: the
CLI is driven directly (`node bin/rigby.js …`).

## Pipeline

```
layers (same canvas, transparent, AutoRig names)      channels/anime-in-bits/assets/rig/<script>.py
  → PSD                                               pack_psd.mjs (ag-psd from the Rigby install)
  → rigby autorig → Textures=Nearest                  build-rig.sh + set_nearest.py
  → shared clips (rigby run --script)                 assets/rig/clips/shared_clips.py
  → export frames twice, sha256 compared              build-rig.sh (fails on any difference)
  → MEDIA_DIR/library/anime-in-bits/rigs/<id>/{parts,rig.psd,rig.rigby,motion/frames}
  → library.json rig / clip / motion records          register_rig.py; `cs anime library` validates
  → review                                            `cs anime motion preview <motion-id>`
  → Remotion playback                                 remotion/src/anime-in-bits/MotionClip.tsx
```

One command for a new layer set:

```bash
PYTHON=/c/Python314/python bash channels/anime-in-bits/assets/rig/build-rig.sh <layer-dir> \
  "$MEDIA_DIR/library/anime-in-bits/rigs/<id>" 12
python channels/anime-in-bits/assets/rig/register_rig.py --library "$MEDIA_DIR/library/anime-in-bits" \
  --rig-dir rigs/<id> --id <id> --character "<name>" --profile <profile> --fps 12 --hold 2 \
  --approval pending_user_review --rights-status "PENDING RIGHTS REVIEW" --rights-usage "<scope>" --source "<how made>"
```

A layer dir holds `parts/<name>.png` + `parts/<name>.rgba` (raw RGBA, same canvas) and `parts.json`
(`canvas`, `order` back→front, `joints`). Outputs are versioned directories; nothing is overwritten.

## Registry

`library.json` kinds (rules in `tools/src/motion-registry.ts`, run by `cs anime library`):

| kind | required |
|---|---|
| `rig` | `provider{name, version, commit, project{path, sha256}}`, `layers[]` (hashed), `joints`, approval, rights |
| `clip` | `category` (idle, hold, raise, drop, hand-raise, guide, defend, dodge, dash, attack-prep, attack, recover, react), `source{file, animation}`, `timing{anticipation, action, follow_through, recovery}` |
| `motion` | `frames[]` (hashed), `fps` ≤ 60, whole-number `hold`, `derived_from{rig, clip, profile}` pointing at a real rig, clip and profile in `motion-profiles.json` |
| `form`, `pose`, `expression`, `special-movement` | `catalog` ([Character asset library](#character-asset-library-demand-driven)); checked in `tools/src/anime.ts` `validateCatalog` |

Character personality lives in `channels/anime-in-bits/motion-profiles.json` (time scale, hold,
amplitude, anticipation, overshoot, secondary motion, "never" list), not in the clips.

## Remotion

`MotionClip` shows one drawing per step (`motionFrame`: once / loop / pingpong, `hold` = output
frames per drawing). It lays the image out at **native size × a whole number** with
`image-rendering: pixelated`. A CSS `transform: scale()` was tried first and Chromium filtered it;
explicit width/height keeps the grid. `integerScale` throws on any fractional scale (mixed pixel
density). `anchors` pin a planted foot or hand to one screen point. The preview composition is
`AIBMotionPreview` (props: `frames`, `fps`, `hold`, `size`, `scale`, `at`, `anchor`). Stage frames
into a temporary `--public-dir` the same way `render-internal-reveal.ts` does.

## Benchmark results (2026-12-04, original test mannequin)

| Check | Result |
|---|---|
| AutoRig from named PSD layers | 20 bones, 16 slots, 4 two-bone IK chains (hands, feet); names detected 16/16 |
| Prop in hand | a rod drawn along the forearm made AutoRig misplace the wrist (forearm bone 5.5 px). Drawn pointing away from the forearm, it was fine. **Rig config, not a Rigby limit.** |
| Shoulder–elbow–wrist continuity | continuous through dodge and guide (joint overlap in the layers) |
| Legs / weight | foot IK keeps the far foot planted while the near foot steps back (onion skin) |
| Reuse | the same `shared_clips.py` ran unchanged on variant B (legs +12 %, wider shoulders) |
| Pixel integrity | default `Linear` export blended 758–1784 colours with partial alpha. With `textureFilter: nearest`: 25–29 colours, 0 partial alpha |
| Determinism | two exports of 68 drawings: identical sha256 (`build-rig.sh` enforces it) |
| Remotion playback | `AIBMotionPreview` still and MP4 rendered; crisp ×6 grid after the width/height fix |

Not yet exercised: mesh deformation (`--meshes all`), physics secondary motion, `retarget_animation`
between differently named rigs, and smear/impact drawings. The shared clips rely on matching
AutoRig bone names instead of retargeting.

## What is automated, reusable, or needs artwork

| Automated | Reusable across characters | Needs character-specific artwork |
|---|---|---|
| PSD packing, AutoRig, Nearest filter, clip authoring, export, determinism check, registration, validation, review sheets/loop, Remotion playback | shared clips (`idle`, `dodge`, `guide`), motion profiles, review tooling, `MotionClip` | the **layer set** for each character/form: separate body parts on one canvas, including the parts the flattened sprite hides |

## Byakuya / Ichigo: missing layered artwork

The approved Byakuya and Ichigo sprites are single flattened images. A rig needs what they never
contained: the upper arm under the sleeve, the torso behind the arm, legs under the hakama, and
hands in other poses. A locally assembled Byakuya arm (benchmark 2, 2026-12-04) failed the artwork
gate: hand ghosts, a lavender patch, and a sleeve reading as a wing at native zoom. Claude does not
paint new artwork of these franchise characters. The layers come from the user's own asset pipeline,
the same way the approved master sprites did ([decision 21](architecture.md#açık-kararlar)).

## Artwork handoff and ingestion (any character)

Each character form gets a spec in `channels/anime-in-bits/rig-specs/<id>.json`: approved master (library id + sha256),
canvas, facing, joints, layers (AutoRig name, role, side, z, expected region, visible and hidden parts),
alternates, attachments and extra pose layers. Byakuya Bankai: `rig-specs/byakuya-bankai-r1.json`.
Ichigo Shikai and first Bankai get their own specs next, the same way.

1. **Handoff package:** `python make_handoff.py --spec <spec> --library "$MEDIA_DIR/library/anime-in-bits" --out "$MEDIA_DIR/handoff/anime-in-bits/<id>"`.
   It writes a byte copy of the master, a nearest-neighbour ×4 copy, labelled region boxes, joint and overlap rings,
   stacking order, line-only pose schematics, an empty cell sheet template with `sheet.json`, and a README of
   exact requirements. It only copies and annotates the master; it draws no character art.
2. **Artwork** comes back from the user's pipeline (an image generator or an artist). The recommended format is
   one cell sheet. Separate per-layer files also work.
3. **Ingestion and validation:** `python ingest_sheet.py --spec <spec> --library … (--sheet s.png --map sheet.json | --layers-dir d) --out <new dir> [--mode historical|rig-ready] [--rigby <install>]`.
   - Cleanup: background removal (transparent, key colour, or auto), hard alpha, integer pixel-scale
     detection with block-majority downscale, snap to the master palette.
   - Placement: cropped visible parts are placed by matching against the master. A placement must be
     unique, otherwise it is rejected. Hidden, uniform, alternate and pose parts must arrive aligned:
     a sheet cell, a canvas-size file, or `"at"` in a loose map.
   - Checks: required and unknown names, region, solid pixels at each joint, and palette (off-palette
     pixels are an error only where they show). In `historical` mode the rest composite must equal the
     master exactly. `rig-ready` mode writes a candidate master for separate approval and leaves the old
     master untouched. An optional AutoRig dry run checks each layer's role and side.
   - Output: `parts/` + `parts.json`, ready for `build-rig.sh`.
4. **Rig-ready master lifecycle** (`register_master.py`): `propose --ingest <PASS rig-ready dir> --id <id>`
   copies the candidate to `revisions/<id>/master.png`, writes the approval review (historical vs candidate ×3,
   phone size, changed pixels) to `MEDIA_DIR/review/anime-in-bits/masters/<id>/` and registers it
   `pending_user_review`. `approve --id <id> --by user` is run only after the user approves that review.
   `build-rig.sh` calls `check` and refuses rig-ready layers whose master is not approved (exit 4; set
   `RIG_LIBRARY`). The historical master is never modified. Identity guards in rig-ready ingest: silhouette
   IoU against the historical master (spec `rig_ready.identity`), master palette, per-region change shares.
   Byakuya Bankai: decided rig-ready (user, 2026-12-04), new master id `byakuya-bankai-rigready-r1`.
5. `selftest_ingest.py` exercises all of this on the original mannequin (cells, loose, files, plus
   missing, off-palette, joint-gap and edited-master cases). `tools/test/rig-ingest.test.ts` runs it.

## Hybrid composition (master-first, default when an approved master exists)

User decision 2026-12-05, after two artwork batches of separately regenerated parts came back with wrong scale,
position, palette and anatomy: **the approved master is the source of every visible pixel**; external artwork only
fills regions the master cannot supply. `assets/rig/hybrid.py`, driven by the spec's `hybrid` block:

| Block | Meaning |
|---|---|
| `own` | ordered rules (poly / box / mask png, optional `lum` and `class` filters) cut the master into layers; first match claims; every visible pixel must be claimed |
| `borrow` | hidden overlap bands copied from the master (or from another final layer, e.g. a shared wrist under the cuff); listed in the README so the user knows which hidden pixels are copies |
| `requests` | the few regions that need new artwork. `fill`: what is hidden behind `hole_owners` (pixels go only to layers behind the master owner, so the rest pose never changes). `part`: a new drawing (alternate hand, pose) in `draw`; `base_from` builds the request on an earlier request's result |
| `alias` | a layer that starts as a copy of another (Byakuya: the grip hand is the master hand) |
| `deferred` | layers left out of the first rig, with the reason |

Commands: `check` (ownership, borrow counts, joint forecast: which joints pass on master pixels and which request
fixes the rest) → `masks --out <dir>` (per request: `request.png` for the generator, `mask.png`, `reference.png`
with preserve / reconstruct / joints / overlap / boundaries, `prompt.md`; plus `ownership-x3.png`, `README.md`) →
the user's generator answers **one request at a time**, saved as `<generated>/<request id>.png` at any size →
`compose --generated <dir> --out <layers dir>` → `ingest_sheet.py --layers-dir <layers dir>`.

The generator is not trusted with coordinates or pixel density. `compose` estimates scale and offset from the
unchanged context pixels (uniform scale first, separate x/y scales only when they clearly match better, then a
stretch warning), resamples each native pixel from its cell centre (weighted vote when blended, chroma-key spill
removed), snaps to the master palette within the same tolerance as ingest, discards every generated pixel outside
the hole, and rejects an answer whose context does not match (`--min-align`, default 0.7). A layer with only
borrowed pixels is not written, so ingest still reports it missing. Validation and approval gates are unchanged:
with fills only behind front layers the rest composite equals the historical master pixel for pixel, so
`--mode historical` passes and no new master needs approval; visible improvements still go through rig-ready.
`selftest_hybrid.py` (in `tools/test/rig-ingest.test.ts`) runs the whole path on the original mannequin with a
simulated generator (non-integer rescale, bicubic blur, padding, colour shift).

Byakuya Bankai (`byakuya-bankai-r1.json` § hybrid, package `MEDIA_DIR/handoff/anime-in-bits/byakuya-bankai-hybrid-r1`):
44,506 master pixels cut into 10 layers, none unclaimed; with no new artwork the rest composite equals the master
(0 px). Five requests remain, in order: r1 body and haori behind the near arm (5,252 px; fixes torso/shoulder_l),
r2 wrist under the cuff (153 px), r3 half-open hand, r4 open hand, r5 guide pose (built on r1). The far arm, legs
and sword are deferred (far-arm points in the spec lie outside the silhouette; no first clip moves them).

Sides: `l`/`r` are the character's own sides. A figure facing **left** shows its left side (`l`) to
the viewer; a figure facing **right** shows `r`. The test mannequin's `l` labels are names only.

With an ingested layer set, `build-rig.sh` → `register_rig.py` → `cs anime motion preview` works the
same way it does for the mannequin. The Byakuya episode revision (sword release, hand guide, Ichigo
dodge via `MotionClip`) waits on these layers. Release r2 (darkening, rising rows, vortex) is unaffected.
`shared_clips.py` keys bones such as thighs and shins; a rig without optional legs needs its own clip
set (not written yet).

## Adding a character

1. Write a spec (copy `byakuya-bankai-r1.json`), generate the handoff package, get the artwork, ingest until PASS.
2. Run `build-rig.sh` on the ingest output; fix AutoRig detection with `--role/--side` if needed (dry run: `rigby autorig x.psd --dry-run`).
3. Add or choose a profile in `motion-profiles.json`; register with `register_rig.py`.
4. `cs anime motion preview <id>-<clip>`: check the native sheet, phone sheet, onion skin and loop
   for joint gaps, sliding feet, popping, palette drift and weak timing.
5. Use the motion in a production through `MotionClip` behind an opt-in prop; old renders stay reproducible.
