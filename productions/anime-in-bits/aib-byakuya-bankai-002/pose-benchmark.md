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

## Tier 2: request package `aib-byakuya-bankai-002-poses-r1`

Spec [pose-specs/aib-byakuya-bankai-002-poses-r1.json](../../../channels/anime-in-bits/pose-specs/aib-byakuya-bankai-002-poses-r1.json); package `MEDIA_DIR/handoff/anime-in-bits/aib-byakuya-bankai-002-poses-r1/`.

| character | poses requested | reused without new art | attempts | accepted | manual correction | prep time | consistency | motion at playback |
|---|---|---|---|---|---|---|---|---|
| Byakuya | 4 (b1 hold, b2 release, b3 open hand, b4 guide) | standing master (idle, entry/exit), procedural falling sword | | | | | | |
| Ichigo (Bankai) | 4 (i1 stance, i2 anticipation, i3 leap, i4 recovery) | standing master (entry, establishing beat) | | | | | | |

Intermediate poses: decided after the first playback, recorded here with the reason.

Reuse across episodes: to be filled when a later episode uses these poses or this spec pattern.
