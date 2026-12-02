# CC-009 v3 · Art direction: "Paying $16,900 Is the Easy Part"

Status: **ready to build.** Both required needs are covered by real photographs I opened at full size. Rights stay **PENDING RIGHTS REVIEW**. This file supersedes the earlier BLOCKED version.

## 0 · Material

| Code | File | What it shows | Licence / credit |
|---|---|---|---|
| **N1** | `assets/n1-rolex-cosmograph-daytona-panda.jpg` (1382×1712) | Steel Daytona, white dial, black ceramic bezel, Oyster bracelet, on green felt. Shot top-down and slightly angled. Consistent with 126500LN: coronet between SWISS·MADE, polished rim around the bezel, engraved rehaut. | CC BY-SA 4.0 · Shuntfield |
| **N2** | `assets/n2-rolex-store-dadeland-mall-july.jpg` (3214×2410) | Mall Rolex frontage: window display on the left, dark central pier, open glass door, lit interior, green ROLEX sign above. | CC BY 2.0 · Phillip Pessar |

Not used: the "Replica" close-up, the vintage `n1-cosmo.jpg`, the Helsinki holiday window and the Causeway Bay street scene. Reasons are in `assets.selection.json`. Only N1 and N2 appear in the film. Code draws type, two bars, one quote panel and one gutter, never a watch or a shop.

## 1 · Visual idea

**One watch, one door.** Price beats sit on N1, the object. Access beats sit on N2, the threshold. The two match cuts are the spine of the film:
- At S03→S04 the bezel's left and right edges (x 223 / 857) become the window's left frame and the door pier (x 225 / 857).
- At S09→S10 they become the pier and the door jamb (x 223 / 863).

The watch's outline turns into the shop opening. The S06 split stacks the two photos with an ink gutter so the watch never sits inside the shop. The film ends on the open door with no text.

Mood: an editorial magazine spread. Photos are shown honestly: neutral grade, no blur, no grain, vignette ≤ 10 %.

## 2 · Palette (channel tokens)

| Token | Use |
|---|---|
| `ink #141414` | Type panel under N1 (y 980–1920), S06 split gutter |
| `paper #F4F1E8` | Price and label text on ink; bars; S05 quote panel; S08 caveat card |
| `ash #91918D` | Source, date and credit lines, **on ink only** |
| `lime #C5F04A` | One accent per frame, used three times in the film: the "≈2×" underline (S03), the "independently" fill strip behind ink text (S05) and the excess bar segment (S07). Never text, never a line on paper. |
| `negative` | Not used |

Grade: none on N1; the green felt stays as shot. On N2, at most −5 % saturation so the green sign does not compete with lime.

## 3 · Type (vertical scale, px)

| Role | Face | Size | Colour |
|---|---|---|---|
| Price figure "$16,900" | Instrument Serif Regular | data 168 | paper on ink |
| "≈2×" | Instrument Serif Italic | data 168 (S03) / 68 (S07) | paper on ink |
| Qualifiers ("US retail", "Estimated resale value", "Estimate only"…) | Space Grotesk 600 | h2 68, tracking −0.01 | paper on ink / ink on paper |
| Quote | Instrument Serif Regular | caption 64, lh 1.1 | ink on paper |
| Source, date, credit | IBM Plex Mono 500 | label 30, tracking 0.08 em | ash on ink / ink on paper |

`StableText`: line breaks are fixed from the first frame, with no scale animation on text. Every figure block carries its claimId (C1/C2/C3). In S02 and S09 "US retail · $16,900" is set as a two-line stack: the label "US retail" over the figure "$16,900", with the dot dropped visually. The screen-copy string recorded for QC stays exactly as in `scenes.json`.

## 4 · Grid and safe areas (1080×1920)

- **Safe box:** x 72–930, y 240–1500. All type and essential cues stay inside it; photos may bleed.
- **N1 price layout (S02/S03/S07/S08/S09):** a photo cell at y 0–980 above a solid `ink` type panel at y 980–1920, with a hard edge and no gradient. Type stays inside x 72–930 and y 1010–1500.
- **Credit strip:** `SourceStamp variant:'strip'`, mono 30, at y 1462–1492, x 72. It is hidden during the opening signature.
- **How to place a photo:** inside its cell (overflow hidden), render `<Img>` absolutely positioned with `width = W·s`, `height = H·s`, `left`, `top`, all in output px relative to the cell. W×H is the source size. Every value below was checked to cover its cell.

## 5 · Motion language

- **Camera.** One move per shot, using `easing_in_out` across the shot. No reversals. Push-ins are ≤ 1.03× about the stated origin. The only lateral move is the S04 track.
- **Type.** Enters with `enter_s` 0.333 (`easing_out`), opacity plus a 16 px rise. Exits with `exit_s` 0.2. No springs.
- **Cuts.** All cuts are hard; there are no dissolves. The two match cuts are listed in §1. Optional: a quiet `audio/sfx/glass-slide.wav` at 12.60, at −20 dB under the voice.
- **Pauses.** Hold outgoing compositions across speech pauses; each new shot starts on its first word's frame.

## 6 · Framings (reuse exactly)

| ID | File | Cell | s | left | top | Source region shown | Upscale |
|---|---|---|---|---|---|---|---|
| **N1-A hook** | N1 | full 1080×1920 | 1.27 → 1.22 | −336 → −302 | −238 → −166 | dial fills the frame, bezel edge-to-edge | 1.27× max |
| **N1-B case** | N1 | 1080×980 at y 0 | 0.7815 | 0 | 0 | x 0–1382, y 0–1254: top bracelet, full case, crowns; dial centre (539, 620), bezel x 223–857 | none |
| **N1-C dial** | N1 | 1080×952 (split, lower) | 1.0 | −150 | −318 | x 150–1230, y 318–1270: full bezel and dial | 1.0× |
| **N2-W window→door** | N2 | full | 0.7967 | −351 → −666 | 0 | starts on window + pier (frame x 225, pier right x 857) and tracks right to window + pier + full doorway | none |
| **N2-S sign+door** | N2 | 1080×1000 at y 0 | 0.861 | −830 | −405 | x 964–2218, y 470–1631: ROLEX sign, right part of the window, pier, open door, interior | none |
| **N2-E entrance** | N2 | full | 0.7967 | −666 | 0 | window edge, pier, full doorway and jamb | none |
| **N2-G glass** | N2 | full | 1.5 | −1050 → −1070 | −975 | x 700–1420, y 650–1930: display window glass and stands; watches are about 35 px silhouettes, not identifiable | 1.5× (limit) |
| **N2-T top split** | N2 | 1080×952 (split, upper) | 0.80 | −800 | −344 | x 1000–2350, y 430–1620: full ROLEX sign, pier, doorway, jamb | none |
| **N2-D door** | N2 | full | 0.7967 | −878 | 0 | x 1102–2458: sign, pier (x 223), open doorway, jamb (x 863), stone wall | none |

## 7 · Per-scene direction

**S01 · 0.00–3.28 · N1-A**
- Slow pull-out on the dial: s 1.27→1.22 over the whole shot, dial centre drifting from (540, 770) to (540, 802).
- All three subdials, "DAYTONA" and the bezel numerals read from frame one.
- `CCShortOpen` (`surface` alpha) sits over the photo 0–1.6 s in its default slot. No other text.

**S02 · 3.28–6.58 · N1-B + ink panel · C1**
- Hard cut to the case framing. This is the reveal of case and bracelet.
- "US retail" (sans 68, paper) at y 1030; "$16,900" (serif 168, paper) at y 1110; "Sept 2026 · via Luxury Bazaar" (mono 30, ash) at y 1300. All x 72.
- Enter at 3.70 so the block is fully in by 4.06.
- Credit strip: "Photo: Shuntfield · CC BY-SA 4.0".

**S03 · 6.58–12.60 · N1-B, static · C1/C2**
- At 6.58 the retail block settles into a baseline row: "US retail · $16,900" (sans 68) at y 1010, with "Sept 2026 · via Luxury Bazaar" (mono 30, ash) at y 1088.
- At **7.46**, one reveal of the estimate block:
  - "≈2× retail" (serif 168; "≈2×" italic) at y 1150, with a lime underline under "≈2×" (6 px, y 1326, drawn over `underline_draw_s`);
  - "Estimated resale value" (sans 68) at y 1340;
  - "White dial · pre-owned" (mono 30, ash) at y 1424;
  - "WatchCharts · Nov 2026" (mono 30, ash) at y 1462.
- The credit strip is hidden in S03 for space; it is shown in S02 and from S07 onward.
- Hold everything to 12.60.

**S04 · 12.60–15.62 · N2-W · match cut**
- Hard cut from N1-B, whose bezel edges sit at x 223 / 857, to N2-W start (window frame x 225, pier edge x 857).
- Lateral track, left −351→−666, `easing_in_out` across the shot, so the window glass gives way to the open doorway as the question is asked.
- No text. Optional glass-slide at 12.60.

**S05 · 15.62–22.92 · N2-S + paper panel · C3**
- N2-S photo in the top cell, y 0–1000. A solid `paper` panel fills y 1000–1920.
- At **17.04** the full block enters once:
  - the quote (serif 64, ink, lh 1.1) at y 1048, with fixed breaks:
    `“…official retailers,` / `who independently manage` / `the allocation of watches` / `to customers.”`
  - "Rolex statement · Sept 2021" (mono 30, ink) at y 1362;
  - "via Time+Tide" (mono 30, ink) at y 1402;
  - credit "Photo: Phillip Pessar · CC BY 2.0" (mono 30, ink) at y 1462.
- At **18.98**, a lime fill strip fades in behind "independently" in 0.267 s. The text does not move, and this is the frame's only lime.
- Hold to 22.92.

**S06 · 22.92–29.54 · N2-E → N2-G → split**
- 22.92: the panel exits (0.2 s) by cutting to N2-E full-bleed, with a push 1.00→1.03 about (806, 1000).
- ≈25.50 (cut on the nearest word onset): N2-G, the display glass, with a 20 px leftward drift and no scale change.
- **28.08 "economic"**: hard cut to a vertical split.
  - Upper cell y 0–952: N2-T.
  - Gutter y 952–968: `ink`.
  - Lower cell y 968–1920: N1-C.
- Both cells are static and there is no text. Hold to 29.54.

**S07 · 29.54–35.44 · N1-B + ink panel · C1/C2**
- Labels are stationary. Bars grow from x 72 over `enter_s`.
- Row 1:
  - "US retail" (sans 68) at y 1010;
  - bar y 1092–1140, x 72–452 (380 px), paper;
  - "Luxury Bazaar · Sept 2026" (mono 30, ash) at y 1150.
- Row 2:
  - "≈2× retail" (sans 68, with "≈2×" in serif italic 68) at y 1210;
  - bar y 1292–1340, x 72–832 (760 px), paper;
  - "White-dial resale estimate" (mono 30, ash) at y 1350;
  - "WatchCharts · Nov 2026" (mono 30, ash) at y 1388.
- At **33.42 "another"**: the excess segment x 452–832 fills lime, left to right over 0.267 s. This is the frame's only lime.
- Credit strip on. No axis or numbers on the bars; the scale is schematic.

**S08 · 35.44–37.90 · N1-B + ink panel · C2**
- The bars and labels exit (0.2 s).
- A paper card (x 72–930, y 1030–1290, radius 2) enters with "Estimate only" (sans 68, ink) at y 1070 and "No guaranteed profit" (sans 68, ink) at y 1166.
- No lime. Credit strip on. Hold to 37.90.

**S09 · 37.90–40.66 · N1-B + ink panel · C1**
- An exact repeat of the S02 layout: "US retail" / "$16,900" / "Sept 2026 · via Luxury Bazaar". This is the callback.
- Credit strip on. Hold to 40.66.

**S10 · 40.66–42.82 tail · N2-D, then the channel close**
- Hard cut at 40.66 ("The hard part"), with the text gone on the cut. The bezel edges (223 / 857) become the pier (223) and the jamb (863).
- Very slow push 1.00→1.03 about (594, 1115) through "chosen" and the narration tail. No text.
- Then `CCShortClose` (2 s). Total runtime ≈ 44.82 s.

## 8 · Credits

- **On screen:**
  - N1 credit strip in S02, S07, S08 and S09;
  - N2 credit in the S05 panel.
  - The CC BY 2.0 terms need credit reasonable to the medium. S05 plus the description covers that; S04, S06 and S10 stay clean by design.
- **End credits / publish description (full strings, plus "cropped"):**
  - `Rolex Cosmograph Daytona Panda.jpg · by Shuntfield · CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Rolex_Cosmograph_Daytona_Panda.jpg` (cropped)
  - `Rolex Store Dadeland Mall July 2023.jpg · by Phillip Pessar · CC BY 2.0 · https://commons.wikimedia.org/wiki/File:Rolex_Store_Dadeland_Mall_July_2023.jpg` (cropped)

## 9 · Sound (from the plan)

- `audio/post/narration.wav` at 0.
- `audio/music/ink-pad-dmin.wav` enters after 2.54 at about −28 dB, ducks further under S08 and S10, and fades across the close.
- At most one `glass-slide.wav`, at 12.60.

## 10 · Open risks

1. **Reference identity.** N1's visible details match the 126500LN, but the Commons page does not state the reference and a photo cannot prove authenticity. The user should confirm it before release.
2. **Rights.** Both files are PENDING RIGHTS REVIEW. CC BY-SA 4.0 on N1 may raise a ShareAlike question for the finished video; that is the user's call. Showing the Rolex mark and a real boutique is editorial/nominative use, also the user's call.
3. **Retailer context.** N2 is a specific Dadeland Mall store. The film only uses it as generic "official retailer" imagery and says nothing about its stock or allocation. Interior figures are small and incidental. N2-G sits at the 1.5× upscale limit, so check it at phone size.
4. **Exact match-cut positions.** The bezel and frame x-values were measured on the originals to about ±10 px. Check both cuts frame-by-frame in the render.
5. **Recheck C1.** The $16,900 retail figure needs rechecking if release is on or after 1 Jan 2027.
