---
production: aib-byakuya-bankai-002
reviewed_at: 2026-12-04
status: approved_internal_look
---

# Byakuya neck and collar QA

After the Ichigo V3 review, the standing sprite and the throat plate still had a long rectangular neck, a hard under-jaw band, and a pasted-looking collar join. Two intermediate collar-only treatments left the proportions too long. The final revision lowers the head by seven source pixels and compresses the short transition into the collar. The face stays on the original pixel grid. The jaw shadow follows the face, the skin meets the inner crossover collar, and the haori folds continue into the original body shading.

The derivative has standing and four idle frames, a separate transparent neutral portrait, and a separately corrected throat-reaction panel with a dedicated blade layer. In the throat plate the blade tip moves to (98, 88) in the 180×320 grid. A mask intersection check confirms the blade is clear of Byakuya’s silhouette. This keeps the standoff read.

| Check | Result |
|---|---|
| Standing and idle native size | Read the source pixels on the native strip and at 2x. The narrower exposed neck and crossed collar stay readable. All four frames use the original breath and cloth offsets. |
| Standing and idle phone size | Compared at a 360×640 viewport over the pilot Sōkyoku plate, with the pilot’s 1.4x sprite scale. The revision brings the head nearer the shoulder line. The silhouette and collar remain readable in each frame. |
| Portrait and reaction | Compared neutral portrait and the surprised panel at native and phone scale. The jaw reads continuous, the collar remains distinct from skin, and the blade has an unbroken gap. The lower Ichigo panel is pixel-identical. |
| Anchor and animation regression | Below source row 113, each revised idle matches its historical frame byte-for-byte after decoding. Foot baselines match 411 across all frames. Standing canvas remains 213×422. |
| Rebuild and provenance | Rebuilt twice with reproducible standing, idle, portrait and reaction pixels. The approved pilot inputs and MP4 still pass the normal V3 reproduction dry run. |

## Delivery

- Local media under D:/creator-studio/library/anime-in-bits/revisions/byakuya-neck-r2/.
- Proofs: qa-native.png, qa-phone.png, and qa-idle-and-portrait-phone.png.
- Build: [byakuya-neck-r2.py](../../../channels/anime-in-bits/assets/byakuya-neck-r2.py).
- Library IDs: byakuya-neck-r2, byakuya-portrait-neck-r2, byakuya-throat-reaction-neck-r2. Registered for internal reuse, with inherited rights requirements and original asset provenance.
- The neutral profile informs the next episode’s release pose. The release pose and point-down sword are separate assets because the approved pilot pose is empty-handed.

Decision: Codex / EP. The original assets stay pinned to the approved pilot. The user approved the short-neck look on 2026-12-04. This records the character look decision separately from G2 and publication clearance.
