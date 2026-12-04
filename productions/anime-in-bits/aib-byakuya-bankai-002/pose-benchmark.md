# Pose-first benchmark: episode r3 (Tier 2 vs Tier 3)

Decision: user 2026-12-05, [open decision 34](../../../docs/architecture.md#açık-kararlar). Tier 2 is called scalable only after the
real episode poses below pass at playback. Times are from the vault work log (EP side) plus the user's own entries in the
package README effort log; the user's generation time is not visible to the EP and is filled in by the user.

## Baseline: Tier 3 preparation of Byakuya (stopped 2026-12-05)

| measure | value |
|---|---|
| artwork rounds | 3: batch 1 (4 parts), batch 2 (4 parts), hybrid R1 (1 image) |
| images requested / accepted | 9 / 1 (R1); batches 1 and 2: all NEEDS REVISION (pixel density, scale, palette, anatomy) |
| manual correction (EP) | ownership masks traced by hand for 10 layers (44,506 px); one mask fix after R1 (hand outline left on the haori) |
| still missing for a working rig | R2 wrist, R3 half-open hand, R4 open hand, R5 guide pose (R3–R5 are new drawings anyway) |
| EP log time | 2026-12-04 23:13 (handoff package) → 2026-12-05 00:47 (R1 validated), plus the 22:44 system setup |
| result | no playable Byakuya motion yet |

## Tier 2: draft-01 (one generated sheet, 8 crops)

Normalised: `handoff/.../poses-r1/normalized/draft-01/` (contact sheets, report). Blocking previews: `MEDIA_DIR/review/anime-in-bits/motion/pose-drafts-01/`. Nothing registered.

## Tier 2: request package `aib-byakuya-bankai-002-poses-r1`

Spec [pose-specs/aib-byakuya-bankai-002-poses-r1.json](../../../channels/anime-in-bits/pose-specs/aib-byakuya-bankai-002-poses-r1.json); package `MEDIA_DIR/handoff/anime-in-bits/aib-byakuya-bankai-002-poses-r1/`.

| character | poses requested | reused without new art | attempts | verdict draft-01 | manual correction | EP time | consistency | motion at playback |
|---|---|---|---|---|---|---|---|---|
| Byakuya | 4 | standing master (other shots), falling sword cut from b1 (no procedural duplicate) | 1 (one sheet for all 8 poses) | b1 PASS, b2 PASS, b3 FIXABLE (right-hand guard missing), b4 REGENERATE (hand spread, haori flares forward while hair blows back) | none by hand; deterministic key, 0-2 px islands, palette snap 99.8 % within tol | normalise + verdicts + previews 01:14-01:25 (11 min) | identity, density and stance consistent inside the set; camera is three-quarter front, the master is closer to profile (cut, do not dissolve, between them) | release reads (hold, fingers open, sword falls and sinks); b2 to b3 and b3 to b4 jump: one in-between each requested |
| Ichigo (Bankai) | 4 | standing master | same sheet | i1-i4 REGENERATE: Shikai-style open robe instead of the closed Bankai coat, silver katana (i1) or no sword (i2-i4), front-facing, leap direction inconsistent; i1 0.69 and i2/i4 0.49 of master height, below the spec ranges | none | (same session) | not consistent with the master | timing blocked only; not judgeable with the wrong costume |

Intermediate poses (after the draft-01 playback): b2b-arm-lowering (the arm jumped from head height to the waist) and b3b-guide-rise (restrained anticipation before the gesture). Round 2: `pose-specs/aib-byakuya-bankai-002-poses-r2.json`, 8 requests (Byakuya b2b, b3 fix, b3b, b4; Ichigo i1-i4), each character in its own conversation.

Reuse across episodes: to be filled when a later episode uses these poses or this spec pattern.

## Tier 2: round 2 + Shikai (episode r3)

Spec [pose-specs/aib-byakuya-bankai-002-episode-poses.json](../../../channels/anime-in-bits/pose-specs/aib-byakuya-bankai-002-episode-poses.json); normalised `MEDIA_DIR/handoff/anime-in-bits/aib-byakuya-bankai-002-episode-poses/normalized/`.

| character | poses used | attempts | verdict | manual correction | EP time | motion at playback |
|---|---|---|---|---|---|---|
| Byakuya | b1, b2 (draft-01), b2b, b3, b3b, b4 (round 2), b1 sword cut | 2 | all PASS | none | normalise + register + r3 scenes + render: 01:25-02:10 (shared with Ichigo) | hold → release → sword falls and sinks reads at playback; guide b3 → b3b → b4 reads; three-quarter poses cut (not dissolved) against the profile master |
| Ichigo Shikai | s1-s4 | 1 | all PASS (S3 used as forward lunge per QA-NOTES) | none | (same) | break-through lunge and shield hit with afterimage, impact frame, recoil |
| Ichigo Bankai | i1-i4 (round 2) | 2 | all PASS | none | (same) | dodge arc and "2×" hops read |

Result: one internal episode render (`internal-review-bankai-r3.mp4`) with every acting beat driven by poses, about 45 min EP time from delivered poses to render, versus Tier 3's ~1.5 h for one accepted rig region and no playable motion. Scalability is still claimed only for this episode; reuse across episodes is not yet shown.
