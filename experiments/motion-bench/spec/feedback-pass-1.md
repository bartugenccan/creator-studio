# Feedback after pass 1 (identical for all three engines)

Read this after `choreography.md` and `timing.json`. Part 1 clarifies the spec and **overrides** `choreography.md` where they differ. Part 2 lists frame defects the reviewer saw in each engine's pass-1 render. It names what is wrong, not how to fix it. All three engines get this same file.

Your existing code in your engine folder is the starting point. Update `DEVIATIONS.md`: remove items that Part 1 now settles, and keep or add the rest.

## Part 1 — Spec clarifications (apply in every engine)

1. **Camera B scope** (`camera_B`): applies to the photo group (`bg` + `fg`) only. The card, underline, counter and type keep canvas coordinates.
2. **Card visibility before B2**: no card pixel is visible before `B2_card_start`. Between `B2_card_start` and `B2_card_zswap`, the part of the card that the product does not cover may show. This is accepted.
3. **Card landing and overshoot** (`card`, `B4_card_land`): the card's left edge **first reaches** x = 220 on `B4_card_land`. That frame is the hit, and the ka-chunk sound sits on it. It then overshoots by 3 % of the travel distance (≈ +8 px) and settles back to 220 within 6 frames. Horizontal velocity has no sudden reversal except at the overshoot peak.
4. **Card label** "HOT DOG + SODA": centred horizontally on the card, near its top edge, above the digit slot.
5. **Kicker exit**: during the first half of `B6_transform`, the kicker (plate + text) fades to 0 opacity in place. It moves only in opacity, and nothing of it is visible from the B6 midpoint on.
6. **B6: the photo is one rectangle.** For the whole `transform` track:
   - The photo (bg + fg) is visible only inside **one** axis-aligned rectangular window.
   - Window edges interpolate on the `transform` progress, from the full canvas (0, 0, 1080 × 1920) to the evidence frame (313, 240, 454 × 806), with corner radius 0 → 4.
   - Every pixel outside the window is Ink. No photo pixel, strip, step shape or line appears outside the window on any frame.
   - The photo content inside the window scales 1.0 → 0.42 (with the camera scale it already has), so the product stays in frame.
   - The 2 px Paper border follows the window edge and fades in with the progress.
   - This replaces "Ink opens up and down from y 1478" in `choreography.md` item C-1.
7. **Counter during B6**:
   - It rides with the card and ends 12 px above the card's top edge, at 0.5 scale (44 → 22 px), not 0.36.
   - The text change "SINCE 1985" → "1985 → TODAY" is a crossfade over 4 frames centred on the B6 midpoint. No hard cut, no slide.
   - The end state stays inside x ≤ 930.
8. **Layer order in scene D**, from back to front: Ink ground → area (B8) → CPI line → lime flat line → card (with counter label) → CPI value label → source stamp → photo frame and question. The CPI line passes **behind** the card and its "1985 → TODAY" label, never across them.
9. **Question (B9)**: the two lines are wider than the evidence frame. They are meant to sit over the darkened frame and run onto the Ink on both sides, so this is not a defect. They must stay inside x 72…930.

## Part 2 — Frame defects seen in pass 1 (per engine; no fixes given)

Frame numbers are 0-based output frames. Coordinates are canvas pixels.

### Remotion
- f0–111: part of the card is visible at the left edge (around x 0–144, y 1150–1480) before `B2_card_start`.
- f238–242: dark slivers appear at the left and right frame edges. The photo sticks out below the Ink band in irregular blocks.
- f241: a thin light horizontal line appears near the bottom of the frame.
- f243–247: a ghost of the kicker is still visible over the evidence frame.
- f242: the counter text changes with a hard cut.
- f300–307: the CPI line crosses the "1985 → TODAY" label and the card.

### HyperFrames
- f231–232: a thin dark horizontal line crosses the full frame width at about y 1480.
- f233–240: the photo is split, with a separate strip of photo below the Ink band.
- f241–246: the visible photo forms stepped, non-rectangular shapes.
- f238–240: a ghost of the kicker is visible.
- f242: the counter text changes with a hard cut.
- f300–307: the CPI line crosses the "1985 → TODAY" label and the card.

### Motion Canvas
- f231–232: a thin dark horizontal line crosses the full frame width at about y 1480.
- f233–240: the photo is split, with a separate strip of photo below the Ink band.
- f241: a light horizontal line appears near the bottom of the frame.
- f241–246: the visible photo forms stepped, non-rectangular shapes.
- f243–245: a ghost of the kicker is visible.
- f242: the counter text changes with a hard cut.
- f300–307: the CPI line crosses the "1985 → TODAY" label and the card.
