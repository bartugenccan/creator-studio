# v3 implementation notes (implementer)

Code: `remotion/src/productions/cc-shrinkflation-001/v3/`. The entry point `index.ts` registers `ProductionShort`: 1080×1920, 30 fps, 1115 frames = round((34.72 + 2.44) × 30). The close card starts at f 1055. Narration: `audio/raw/cc-shrinkflation-001-script.v3-elevenlabs.wav` only.

Files: `cues.ts` (all cue frames from words.json), `motion.ts`, `types.ts`, `assets.json` (defaultProps), `ui.tsx` (Photo crop, grade, chips, credits), `carriers.tsx` (T1, P1, G1, odometer), `strip.tsx` (ink data strip, bars, G1 geometry), `Bench.tsx` (S01–S04 shelf composite + #36f zoom), `Freezer.tsx` (S05), `Shelf.tsx` (lip, S06, S09), `Record.tsx` (S07–S08), `Production.tsx`, `Root.tsx`.

## Editorial and technical choices made without asking
1. **Sound.** The cut is voice-only. `/review/inventory.json` lists no music or SFX file, and generation is forbidden, so no bed is ducked. The pipeline normalises loudness.
2. **#36b recoil.** The art direction asks for `spring({damping:10})`. The run rules allow spring motion only on objects that physically hang or fall, so the 2 px recoil of the `↑` is an eased half-sine over 3 f instead. The look is the same and the motion is deterministic.
3. **#36b lime.** Lime may not be text on paper, so the `↑` on T1's paper face is an ink glyph on a lime fill.
4. **#16 coverage.** T1 at ×10 from the specified origin does not cover the top ~500 px of the frame. A paper wash rises over f 820–824, so the Sequence switch at f 824 lands on full paper. S07 then fades the paper out over f 824–830, as directed.
5. **#36f mask.** At ×12 the G1 rectangle (68×50 → 816×600) does not fill 1080×1920. The freezer is clipped to G1's on-screen rectangle, and that clip expands ×1 → ×4 over the last 4 zoom frames (f 525–529), with a 6% inner settle. It is full frame by f 529.
6. **Blur fringe.** Where a crop touches the file's own edge (n3 top and bottom, n3 S06 right side, n4 top and bottom), the photo is overscanned by 2σ of its largest blur. This keeps a dark CSS blur rim out of the frame. The overscan is constant per layer, so a rack focus never changes the framing. Effect: n3 S01 +4.4%, n3 S06 ≈ +10%, n4 freezer +5.8%.
7. **S08 n2 layer.** The n2 out window stays 1080 wide while its crop moves from the pan end to `splitCrop` (widened ×2). That way no ink gap opens between the sliding n2 half and the n1 wipe edge. The sky plane converges onto the building plane during the wipe, so the halves are locked by f 938.
8. **Placeholders n5 and n7** (marked `placeholder` in assets.result.json) are null-src, temp slots in `assets.json`. While null, the code uses the real material the art director chose (n4 rail, n3 recrop), not a drawn placeholder (see assets.md).
9. **Bars.** The quantity bar draws in at f 160–172, after the top-down settle and before "drops", so the retraction has something to retract. The art direction gave no draw-in frame.
10. **On-screen credits** are typed literals in the scene files (S05, S06, S07, S08 as directed). If a replacement changes the author or licence, edit those lines.

## Review round 1 → build (round-2 art direction completed)
Files touched: `Bench.tsx` (rewritten), `Shelf.tsx` (rewritten), `strip.tsx` (new), `carriers.tsx` (Pack), `Record.tsx`, `Freezer.tsx`, `ui.tsx` (Bracket), `Production.tsx` (header). No cue or scene boundary moved. `assets.json` unchanged (already round 2).
- **Render blocker:** no references to `EV.creep`, `EV.morph`, `a.nist` or `anchors.labelBand` remain (grep for creep|morph|nist|labelBand is clean).
- **S01–S04 on real material:** the paper bench, the NIST print and the top-down morph are removed. S01 opening event f 0–36 (fg 1.10→1.00, back 1.07→1.00 about T1's centre). On "Picture" only the wide n3 plane drops, revealing `aisleWall` (16 px, saturate 0.70). The lip, P1 and T1 stay in their shelf positions. The ink data strip (new `strip.tsx`) rises f 133–149. Row A draws f 146–152, retracts to 612 f 263–279, and G1 fills solid lime as the edge passes. Row B draws to 875.6 f 432–440 while G1 goes ash. Push fg 1.06 / bg 1.04 about (838, 1420). At f 511 G1 relights lime and the extension goes paper, then the zoom goes into G1's post-push centre (≈762, 1386). Chips moved to the top band (y 262 / 334).
- **Lip:** levelled from `rail.anchors` (rotate −1.844° about the quad centre, crop [1695, 2549.5, 3202, 260] → (0, 1172, 1080, 88)). The Photo box is the hard top mask. The top 60 src px are sharp; below them sit a 12 px blur and a 30% ink multiply.
- **G1:** always a `G1Block` (solid fill, 2 px ink outline). The P1 mini bar and the outline G1 are removed. S07/S08 use a 40×16 block on P1's ink body (P1 has no quantity band there).
- **S06:** `aisleTight` crop with a 14→16 px rack (cap 16). The full strip has its row A retraction on "smaller tub". The credit now sits inside strip row B; the floating credit is removed. `easier sell` is right-pinned to x 900 at y 636–700.
- **S07:** carriers are on the plinth line y 1300 with 14 px contact shadows. T1 has a 3 px border and a clip tab. The ruler tick (4×60 ink on a 16×76 paper backing) slides 30 px onto the solid lime G1 and lands at f 867.
- **S08:** the stamp is `PRICE ↑` (Space Grotesk 48). Headline is 52 px, two lines, at y 250. The UK label is right-aligned to x 926. The sources chip is centred on the seam at y 1366. The credits are two one-line chips at y 1424 / 1462.
- **S09:** row-A-only strip (y 1352–1424, 612 px bar, lime G1) with the pulse 1.00→1.12→1.00 over f 1022–1027. The serif chip is at y 400.
- **S05 seam:** plane A is now a CSS linear-gradient mask perpendicular to the `framePolygon` diagonal (8 px feather). The rack blur is applied after the mask, so the edge and the interior blur together.

Choices made without asking (round 2):
11. **Serif size 88 px.** I estimated `Same $4. Fewer bites.` at 96 px as ≈ 850 px wide, over the 840 px rule, so the chip uses 88 px (§7 S09 fallback). The chip is x 72 to ≈ 892, y 400–520. EV.serif stays at f 1007, as the review accepted.
12. **S08 headline: two lines.** I estimated `price increase` at 52 px as ≈ 344 px, so the chip ends at about x 456 (< 520). There is no automatic three-line wrap. If a still shows the chip past x 520, split `price` / `increase`.
13. **Ruler tick position.** The paper backing stands on the plinth line (y 1224–1300) and the tick spans y 1232–1292, crossing G1 (y 1262–1278). The art direction gave the slide length but no final y.
14. **G1 pulse peak.** The pulse is a triangle over f 1022–1027, so the peak is at f 1024.5 ("fewer" f 1025.4).
15. **Strip labels** `PACK` / `PRICE PER GRAM` are clipped by their own bars, so they are revealed as the bars draw.
16. **render.json** adds f 300 (lip/strip QC, §10 risk 1) and f 867 (tick landing). No scene timing moved.

## Review round 2 → build (round-3 art direction)
Files touched: `Record.tsx` (rewritten), `Freezer.tsx`, `Shelf.tsx` (WallBack), `Bench.tsx`, `types.ts`, `assets.json`; `assets.md`, `render.json`. No cue or scene boundary moved.
- **[high] S07 banners:** n2 pan re-windowed to `panStart` [0,0,1153,1441] → `panEnd` [280,0,1153,1441] (same f 824–905, same easing, ×0.937). The window's right edge is at most source x 1433, ≈ 59 src px left of banner 1. The S08 left half is `splitCrop` [856,0,576,1441], the right half of the S07 end frame. Because the wipe is linear for both the n2 slide and the n1 edge, n2's visible right edge stays at source ≈ 1432 through the wipe, so no banner enters at any frame. n2 grade is global `saturate(0.75) contrast(1.06)` on both the building and sky planes. The sky plane's extra `saturate(0.9)` is removed so the grade is one global grade. Nothing is recoloured. The caption is unchanged.
- **[med] S07 carriers float:** a static paper plinth strip (x 0–1080, y 1300–1316, 2 px ink bottom edge) is a foreground plane in front of the panning facade. T1 and P1 stand on y 1300. Contact shadow: a 12 px tall, ink 30% bar, width carrier + 20, centred 4 px below the base, `blur(7px)` (≈ 14 px visible softness). The plinth, P1, tick, S07 T1 and S07 text fade out over f 914–920 (they used to fade at 920–926).
- **[med] S08 collision:** T1 re-lands at (420, 1200, 240, 134) with a contact shadow and fades in f 926–936, before the stamp at f 940. It no longer morphs across the seam from its S07 position. **P1 is dropped from S08.** The Sources chip stays at y 1366, leaving a 32 px gap.
- **[med] S05 rack target:** plane C is the `railPolygon` hard clip of the same n4 photo, with the same scale/overscan and drift transform as plane B (drift origin now (540, 1186)). It is drawn under plane A and racks 8 → 0 px over f 568–586. The `PRICE ↑ · bigger reaction` chip sits on the rail-top line: it is computed from the same source → output mapping as the photo, with its bottom-left at x 330 (y ≈ 1187), rotated to the measured rail angle (≈ 1.82°), and it rides the plane-B drift. Its 6 px lime underline hangs just under the chip on the rail edge. `SIZE ↓` moved to y 1236 (from 1324).
- **[med] S02–S04 static:** `WallBack` takes `dx`. Bench passes 40 × lin(f, 251, 378), so the wall plane alone moves +40 px and then holds, still inside the S04 back-plane push.
- **[low] Çakir / Çakır:** not changed. The published paper cannot be checked from here (no network), and art kept the script spelling. **Open for the user.**
- **[low] Odometer fragment:** not changed. The digit columns are already `overflow: hidden` at one cell (67 px). The fragment the reviewer saw is the neighbouring digit mid-roll, which is inherent to a rolling counter. If it still reads as an error, tighten the cell to `size × 1.0` in `carriers.tsx`.
- **render.json:** adds f 905 for the art-direction banner QC rule (n2 pan end).

## Open risks
- Round 3 n2 and plane C anchors come from the art director's downsampled measurement (±6 / ±12 src px). Check the f 905 still for any green at the window's right edge and the f 600 still for tag glyphs inside plane C (QC rules in assets.md).
- Plane C is drawn without the 4% warm overlay, to avoid doubling the overlay over the whole frame. The 20 px rail band may be very slightly cooler than plane B.
- Not type-checked or rendered here (no Windows toolchain). The first render should eyeball four things:
  - the n4 rail levelling (−1.8°);
  - the BLS roofline mask: the sky plane can show a thin roof ghost of ≤ 10 px near the end of the pan;
  - brand legibility at the blur floors in stills 60, 600 and 770;
  - the right edge of the `UK · ONS adjusts too` chip (≈ x 932).
- The S08 density noted by the art director (headline, two labels, source strip, 2-line credit in 2.6 s) is unchanged.
- No music or SFX, so the cut may read as less cinematic, and the 2.4 s tail may trigger a silence QC note. Both follow from the inventory, not from the edit.
