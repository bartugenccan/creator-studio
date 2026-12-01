# Feedback after pass 2 (identical for all three engines)

Read this after `feedback-pass-1.md`. Part 1 clarifies the spec and **overrides** `choreography.md` and `feedback-pass-1.md` where they differ. Part 2 lists what the reviewer saw in each engine's pass-2 render. It names what is wrong, not how to fix it. All three engines get this same file.

The pass-2 renders of the three engines are now close to each other in layout and timing. Pass 3 is about motion quality within the spec.

Update `DEVIATIONS.md`: remove items that Part 1 now settles, and keep or add the rest.

## Part 1 — Spec clarifications (apply in every engine)

10. **Card approach curve** (`card.move`, feedback item 3): the exact `snap` token ends at zero velocity, so it cannot first reach x = 220 on `B4_card_land` and then overshoot. Use `snap`'s x1, y1 and x2, and solve y2 so that the velocity at `B4_card_land` equals the start velocity of the overshoot. All three engines found this; it is now the spec. Peak +3 % of travel two frames after the hit, settled at 220 six frames after the hit.
11. **CPI value label** (`cpi_label`) — replaces the size and position in `choreography.md` B7:
    - Space Grotesk 600, **72 px** (was 96), Paper.
    - Right edge of the ink box at x 930. The ink box (including "≈" and "$") spans **y 1056…1120** at rest.
    - At the 1.03 overshoot peak the ink box may grow by its own 3 %; it must still not touch the evidence frame (bottom edge y 1046).
    - Scale pivot: bottom-right corner of the ink box.
    - Layer order stays as in feedback item 8. With this geometry the label overlaps neither the evidence frame nor the end of the CPI line.
12. **Counter digit roll at 30 fps** (`counter`, B5): a changing digit rolls in from 6 px below only if the new value then holds for **3 frames or more**. If the value changes again sooner, the new digit appears in place at its rest position (no offset). The final value 1985 keeps its slot overshoot.
13. **Counter text crossfade** (feedback item 7): the two strings must not be visible at strong opacity together. "SINCE 1985" fades 1 → 0 over the first 2 frames of the 4-frame window and "1985 → TODAY" fades 0 → 1 over the last 2 frames. The window stays centred on the B6 midpoint. No slide.

## Part 2 — What the reviewer saw in pass 2 (per engine; no fixes given)

Frame numbers are 0-based output frames. B6 (f225–256) now shows one clean rectangular window in all three engines; the pass-1 B6 defects are gone.

### Remotion
- f201–214: changed digits sit 6 px low on almost every frame (the roll never completes).
- f242–243: "SINCE 1985" and "1985 → TODAY" are both visible over each other.
- f321–419: the bottom edge of the evidence frame cuts the top of "≈$4.70".

### HyperFrames
- f201–214: changed digits are part-way through the roll on almost every frame.
- f242–243: the two counter texts are both visible over each other.
- f321–419: "≈$4.70" overlaps the bottom-right corner of the evidence frame.

### Motion Canvas
- f201–214: changed digits sit 6 px low on almost every frame.
- f242–243: the two counter texts are both visible over each other.
- f321–419: "≈$4.70" is drawn over the bottom edge of the evidence frame (layer order differs from feedback item 8).
