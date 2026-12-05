---
production: cc-shrinkflation-001 (CC-021 "Same Price, Less Product")
version: v3
role: art director, round 3 (final direction over the acquired material, after review-2.json)
inputs: plan.md, scenes.json, assets.request.json, assets.result.json, review-1.json, review-2.json, /review originals (n2 and n4 re-opened at full view for round 3; n3, n6 in round 2; n1, n5, n7 in round 1), /inputs (brief, creative-preferences, rea-excerpt, motion-playbook-R2.4), channels/cost-culture/CHANNEL.md, docs/story-method.md §§2, 4
selection: assets.selection.json
rights: every file PENDING RIGHTS REVIEW; nothing here is verified
format: 1080×1920, 30 fps, narration 35.16 s (1055 f) + CCShortClose 2 s (60 f) = 1115 f
---

# Art direction: v3, round 3

## 0a. Round 3 changes (review-2.json). These override §0 and §7 wherever they differ.
| QC issue (review-2) | Decision |
|---|---|
| **[high] S07 window shows the green "National Postal Museum" banners** | I measured them on the full n2 (3181×1441, viewed at 1/1.59). Banner 1 is at source x ≈ 1492–1606, y ≈ 650–1180. Banner 2 is at x ≈ 2154–2259. The carved inscription panel (x ≈ 1646–2115) and both caduceus reliefs (x ≈ 1503–1630 and 2130–2250) sit **inside the banners' x range**. A banner-free 4:5 window cannot reach them without a vertical crop that needs about 2× upscale, which breaks the ≤ 1.07× rule. **New pan:** crop [0,0,1153,1441] → **[280,0,1153,1441]** (280 src px, shorter than the old 578), same frames (f 824–905) and easing. The pan moves along the long receding wing and ends on the **corner pavilion**: the relief medallion (1235, 725) and the pedimented side door (1205, 985). At the last frame the window's right edge is source x 1433, **59 src px (≈ 55 output px) left of banner 1**. n2 gets a global grade in S07 and S08 only: **`saturate(0.75)`**. Nothing is selectively recoloured. The caption is unchanged. |
| [med, build] S07 carriers float | Because the facade pans, no real ledge stays under the carriers. They get their own **static paper plinth strip** (QC's alternative): x 0–1080, y 1300–1316, paper `#F4F1E8` with a 2 px ink bottom edge, as a foreground plane. Carrier bottoms sit at y 1300. Contact shadow: 14 px blur, ink 30%, offset 4 px down, width = carrier width + 20. It shows because it falls on paper. |
| [med] S08 Sources chip overlaps T1; P1 floats | T1 moves to **y 1200–1334** (x 420–660). The Sources chip stays at y 1366–1400, leaving a 32 px gap. **P1 is dropped from S08**: the stamp on T1 carries the verdict. The S08 left half is now the **continuation of the new S07 end frame** (n2 slides 540 px left, not 270). It shows the corner pavilion [856,0,576,1441] at 0.937, so it is banner-free by construction. The old crop [1606…2154] butted both banner edges. |
| [med] S05 rack focus has no sharp target | A third plane, **plane C**, is a hard-masked cut of the **bare top edge of the middle shelf rail** (no tags, no digits). It rides with plane B exactly (same transform, so it never misregisters). It goes from 8 px blur to **0 px** on "buyers" (f 568–586), while the tubs keep the 14 px floor. `PRICE ↑ · bigger reaction` now **sits on that rail**: it is rotated to the rail angle, and its 6 px lime underline is the rail edge. Details are in §7 S05 (round 3). |
| [med] S02–S04 static middle third | Risk-4 lever: in S03 the **wall plane alone translates +40 px in x, linear, over f 251–378**. The foreground stays locked. The S04 push is kept. No new graphics. To avoid an exposed edge, the wall crop is widened 50 src px to the left (§7 S02–S04, round 3). |
| [low, build] `Çakir` vs `Çakır` | This is not an art decision. The builder checks the paper. Art keeps the chip text from the script until the spelling is confirmed (§10). |

## 0. Round 2 changes (kept unless 0a overrides)
| QC issue (review-1) | Decision |
|---|---|
| **[high] Tub packaging on the lip strip** | Measured cause: the n4 rail slopes down to the right (top edge ≈ y 2478 at x 1710 → ≈ 2580 at x 4890). Levelling a crop that started at y 2440 left about 89 src px (≈ 30 output px) of tub bottoms above the rail. The lip is now a **levelled quad whose top edge is the rail-top line moved 20 src px down into the rail**, with a hard mask (nothing above it is drawn). The label band below is blurred 12 px with a 30% ink wash. There is a QC rule for nudging it down only (§7.0). No real branded pack sits anywhere near T1 any more. |
| **[high] S02–S04 is a 12.7 s paper infographic** | **The paper bench is gone.** The worked example stays on the real shelf. On "Picture" the wide aisle drops away and reveals the **real freezer wall of the same aisle** (n3 recrop); the real n4 lip stays as the baseline. The bars live on an ink **data strip** mounted under the lip (y 1352–1488), so the y 1050–1500 band has weight. Real photo is the full-frame ground in **all nine scenes** now. n6 is dropped (§2). |
| **[high] Lime as a thin line on paper** | **G1 is always a solid lime block with a 2 px ink outline**, 68×40 px on the strip (S03, S06, S09) and 40×16 px on the small P1 in S07. The S04 dim is an **ash fill**. The S09 payoff gets a 5 f lime pulse on "fewer". The P1 mini bar is removed: the strip bar replaces it everywhere. |
| [med] S06 grey smear, chip on the lid | New S06 crop (a lower, left-shifted camera with the shoppers), 14 px → **16 px cap**. `easier sell` is now at y 636–700, which clears the lid (y 742) by 42 px. |
| [med] S07 carriers (build) | T1 gets a 3 px ink border and a clip tab. Both carriers stand on the plinth line (y 1300) with a 14 px contact shadow, 110 px above the caption strip. The ruler tick is 4×60 on a paper backing and lands on a solid lime G1 at f 867. |
| [med] S08 repeated phrase and density | Stamp → `PRICE ↑`. The headline is 52 px in a chip constrained to x 72–520. The UK label is right-aligned to x 926. The credit uses two one-line chips that end at y 1496. |
| [med] Hook has no event in f 0–40 | A real-material opening: the camera **settles 1.10 → 1.00 on T1** over f 0–36 with plane parallax, then holds. (This replaces the plan's creep from "charge"; the S09 pull-back still rhymes with it.) |
| [low] S05 doubled seam (build) | Feather plane A's mask 8 px and blur plane A to 16 px at the edge after the rack focus. |

## 1. Direction in one line
**"A real shelf, read like evidence."** The whole explanation happens on one real shelf in one real aisle: the shop, then the shelf, then the freezer where the study lives, then the offices that keep the record, then back to the shelf. Our tag, our pack and our data strip are the only drawn objects. They sit on the real rail like things you could pick up. The look is calm and bright daylight. The cinematic feel comes from depth (plane separation, rack focus), object-motivated transitions and the bookend, not from darkness or grain.

## 2. Material verdicts
| Need | File | Verdict |
|---|---|---|
| n1 ONS | `n1-office-of-national-statistics.jpg` | ✔ S08 right half (unchanged). |
| n2 BLS | `n2-postal-square-building.jpg` | ✔ S07 pan and S08 left half, **re-windowed in round 3 to the banner-free left wing and corner pavilion (source x 0–1433)**; dated caption. |
| n3 aisle | `n3-grocery-aisle-harris-teeter-fe.jpg` | ✔ Three crops of one real aisle: wide with the vanishing point (S01/S09), the right freezer wall (S02–S04), and a lower, left camera with the shoppers (S06). Chobani is sharp in the source, so blur floors apply. |
| n4 freezer | `n4-ice-cream-displayed-at-a-super.jpg` | ✔ S05 full frame (unchanged), and the **lip**: a levelled cut of the middle price rail from the rail top down (S01–S04, S06, S09). |
| n5 lip | `n5-…e-ink-price-tag….jpg` | ✘ Red "PRICES DROPPED" and a legible Kleenex $11/$16 tag. Covered by the n4 rail. |
| n6 NIST | `n6-unit-pricing-labels-guide-1652.jpg` | ✘ **Dropped this round** (optional). As an 18% ghost it read as a bug. At full strength, its only part without real figures is a header strip, and printing our bars into its Unit Price field would overwrite a real document. The shelf world makes it unnecessary. No placeholder. |
| n7 footage | both `.mp4` | ✘ Wrong subject, 640 px wide. Optional. No placeholder. |

No required need is uncovered. `uncovered` is empty. No `temp` material is used.

## 3. Palette and grade
Brand tokens only: ink `#141414`, paper `#F4F1E8`, lime `#C5F04A`, ash `#91918D`, white `#FFFFFF`. No red.
- **One lime focus per frame.** Lime appears only as a **solid fill** (G1, the per-gram extension, the S01 bracket with a 2 px ink keyline) or as text on an ink chip. Lime is never a thin line on paper or on photo.
- Retail grade (n3, n4): `saturate(0.85) contrast(1.04) brightness(0.98)` plus a 4% paper soft-light overlay. The S02–S04 n3 crop uses `saturate(0.70)` to quiet the red "SAVE NOW!" sign and the coolers.
- Institutions: n1 `saturate(0.9) contrast(1.06)`; **n2 `saturate(0.75) contrast(1.06)`** (round 3), both plus the same overlay. n1's brush below source y 1813 is at 85%.
- No grain. Vignette ≤ 8%.

## 4. Type
- **Space Grotesk 600**: headlines and chips (68 / 52 / 46 px), tracking −0.01 em.
- **IBM Plex Mono 500**: numbers, bar labels, captions, credits, `ILLUSTRATIVE` (30 px minimum, +0.08 em).
- **Instrument Serif Italic**: only `Same $4. Fewer bites.` (96 px).
- Chips: ink at 92%, radius 2, padding 12/20, paper text. Every chip lands **2–4 f before** its cue: 0.333 s in with `easing_out [0.22,1,0.36,1]`, 0.2 s out.

## 5. Layout grid (1080×1920)
- Safe box **x 72–930, y 240–1500**. Top band y 240–420 (chips, scope). Hero zone y 640–1280.
- `ILLUSTRATIVE` chip: x 690–930, y 250–290, on every frame showing $4 / 400 g / 360 g / ≈11%.
- CCShortOpen: x 72–450, y 240–328 during f 0–48. Keep it empty in S01.
- **Shelf composite (S01–S04, S06, S09), fixed positions at camera 1.00:**
  - **Lip** (real n4 rail): rect (0, 1172, 1080, 88), with a 24 px ink shadow below it (35% → 0).
  - **P1** (generic pack, ink body, paper quantity band in its lower third): x 400–700, y 742–1172, standing on the lip.
  - **T1** (shelf tag, clipped to the lip face, no string): x 150–420, y 1186–1336. Face `$4` mono 96 px.
  - **Data strip** (S02–S04, S06, S09; not in S01): an ink plane at x 0–1080, y 1352–1488, 100% ink, plus a 1 px paper top hairline at 20%. It reads as the shelf's price channel under the lip.
    - **Row A, quantity bar:** paper fill, y 1368–1408, from x 120. **W = 680 px = 400 g.** Label `PACK` in mono 30 ink, inside the bar at x 134.
    - **Row B, per-gram bar:** paper fill, y 1432–1472, from x 120. Label `PRICE PER GRAM` in mono 30 ink at x 134.
    - **G1:** x 732–800, y 1368–1408 (68×40, = 0.100 W). Solid lime, 2 px ink outline. Centre (766, 1388).
    - **Per-gram extension:** x 800–875.6, y 1432–1472 (75.6 px, = 0.111 W). Solid lime.
- Credit lines: mono 30 ash on an ink chip, ≤ 46 characters, ending at or above y 1496.

## 6. Motion language
- Easing: camera `easing_in_out [0.65,0,0.35,1]`, arrivals `easing_out`, counters `easing_in_out`.
- **Plane separation:** layers differ in scale by ≤ 3% at any frame. Parallax comes from differing rates.
- **Defocus is a brand-safety floor:** n3 wide ≥ 14 px, n3 wall ≥ 16 px, n3 S06 14–16 px (cap 16), n4 tubs (S05) ≥ 14 px, lip label band 12 px plus 30% ink. The lip's bare-rail top band (60 src px ≈ 20 output px) stays sharp.
- No "place + zoom": every photo has a second plane (lip, carriers, strip, cut-out wall, sky mask) or isolation/grade.
- Holds are deliberate.

## 7. Per-scene direction
Frames are at 30 fps. Cue frame = word start × 30.

### 7.0 Lip build (used in S01–S04, S06, S09)
- Source: `assets/n4-ice-cream-displayed-at-a-super.jpg`.
- `lip_quad` = [[1700,2498],[4900,2601],[4892,2861],[1692,2758]] (source px). Bounding crop [1692, 2498, 3208, 363]. Rotate −1.844° to level it into 3202×260, then scale 0.3373 → output rect (0, 1172, 1080, 88).
- **Hard top mask, no feather.** Nothing above the quad's top line is ever drawn.
- Top 60 src px: sharp. Below that: 12 px blur and a 30% ink multiply. Desaturate 25%.
- **QC rule:** if any tub pixel shows in the lip's top 6 output px on the first still, move both top corners down in 6 src px steps (never up), keeping the height at 260.

### S01 · f 0–131 (0.00–4.36 s) · Hook: the tag
- **Layers, back to front:**
  1. `assets/n3-grocery-aisle-harris-teeter-fe.jpg`, crop [1166, 0, 1701, 3024] ×0.635, blur 14 px, retail grade. The vanishing point (2016,1572) lands at about (540, 998), behind P1.
  2. Lip (§7.0).
  3. P1 with band `400 g`.
  4. T1 with face `$4`.
  - No data strip.
- **Opening event (real material, f 0–36):** camera origin = T1 centre (285, 1261). The foreground (lip, P1, T1) goes 1.10 → 1.00 and the back plane 1.07 → 1.00 (ratio 1.028), `easing_out`. Then a locked hold to f 131 (stillness is the device).
- **Lime:** a bracket around T1 (6 px lime stroke with a 2 px ink keyline, corner ticks 28 px), closing by f 88 ("price" f 91). It is the only lime.
- **Text:** `ILLUSTRATIVE` from f 0. No credit.

### S02 · f 131–251 (4.36–8.36 s) · #7 from the shop to the shelf
- **#7, f 131 ("Picture"):** only the wide n3 plane drops: translateY 0 → +1920 over 14 f, `Easing.in(cubic)`, blur 14 → 30 px. It reveals, already in place behind it:
  - `assets/n3-grocery-aisle-harris-teeter-fe.jpg`, **crop [2650, 600, 1382, 2368] ×0.811 (1120.8×1920), placed at x −40.55** (round 3). In S02 this shows exactly the round-2 view [2700…4032]. It is the real freezer wall of the same aisle (door handles, tub rows). Blur 16 px, `saturate(0.70)`.
  - The lip, P1 and T1 **do not move**.
- **Camera:** locked at 1.00 for S02–S04, except the S04 push.
- **Data strip:** rises from y 1920 to 1352, f 133–149, `easing_out`. Row A's paper bar draws from x 120 to 800 over f 146–152, landing before "pack." (f 154). Row B stays empty ink.
- **Outline traces:** a 4 px paper line, offset 8 px outside the silhouette, traces P1 (lands f 190, "shape" f 193) and then T1 (lands f 219, "tag" f 222). Each fades out over 12 f after it lands. Nothing changes size.
- **Text:** `ILLUSTRATIVE` (there since S01). No lime in S02.

### S03 · f 251–378 (8.36–12.60 s) · #26 the loss
- **f 263 → 279 ("drops" f 266):** row A retracts from 680 to **612 px** (ends at x 732), `easing_in_out`. The vacated 68 px fills **solid lime** (G1, ink outline) as the bar edge passes.
- **#26 odometer** on P1's band: 400 → 360 in mono tabular figures, f 290–332, settling before "360" (f 335).
- **Text:** chip `400 g → 360 g`, mono 46, top band x 72, y 262, lands f 332.
- One lime: G1.
- **Wall parallax (round 3):** over f 251–378 the wall plane alone does translateX 0 → +40 px, linear (left edge −40.55 → −0.55). The lip, carriers and strip stay locked. Nothing scales. In S04 the wall holds at +40 and takes part in the push from there. Through the move, the Chobani region shifts right and partly out of frame.

### S04 · f 378–511 (12.60–17.04 s) · #26 the surprise
- **f 375 ("10" f 378):** chip `−10% in the pack` replaces the S03 chip at x 72, y 262.
- **f 432–440 ("11" f 443):** row B draws from x 120 to **875.6** (1.111 W).
  - Its last 75.6 px fills lime.
  - **G1 fills ash** (`#91918D`) over the same frames, so there is one lime.
  - The **#26 counter** chip `≈ +11% per gram` (x 72, y 334) rolls 0 → 11 and settles on f 440.
- **Ratio honesty:** gap 68 px, extension 75.6 px, both exact.
- **Isolating push f 446–476:** the foreground (lip, carriers, strip) goes 1.00 → 1.06 and the back plane 1.00 → 1.04, origin **(838, 1420)** (between the two bar ends). Then hold.
- G1's screen centre after the push is **(762, 1386)**.

### S05 · f 511–689 (17.04–22.98 s) · #36f the study
- **f 511 ("In"):** G1 relights lime (2 f) and the extension fills paper. The camera scales into G1, 1 → 12 over 18 f, `Easing.in(exp)`, origin (762, 1386).
- In the last 4 f, the freezer opens through G1's rectangle `<clipPath>` (scale 0.08 → 1). It is full frame by f 529, before "Chicago" (f 553). Shelf, strip and carriers are gone.
- **Photo:** `assets/n4-ice-cream-displayed-at-a-super.jpg`, crop [150, 0, 2250, 4000] ×0.48.
  - **Plane A:** the polygon [[150,0],[560,0],[990,4000],[150,4000]] at scale 1.03. Mask feathered **8 px**.
  - **Plane B:** tubs, 1.00 → 1.015, blur 28 px.
  - **Rack focus** f 568–586 ("buyers" f 572): plane A 0 → 16 px (including its feathered edge, so no seam), plane B 28 → **14 px floor**.
- **Plane C (round 3), the sharp landing:** this is a hard-masked cut of the **bare top edge of the middle shelf rail** in the same file. Mask polygon (source px): [[795,2445],[2400,2496],[2400,2536],[795,2485]]. That is the rail-top line plus 40 src px down, above the hanging price tags, so it holds no digits and no brand. It is a child of plane B with the same transform (plane B scales 1.00 → 1.015, origin **(540, 1186)**), so it never separates from its own image. Blur: 8 px from the reveal, then **8 → 0 px over f 568–586** ("buyers" f 572). Plane B keeps the 14 px floor, and plane A goes 0 → 16 px. In output px the rail top runs from **(310, 1174)** to **(1080, 1198)**, an angle of **+1.82°** (down to the right).
  - **QC rule:** on the f 600 still, if any glyph or tag edge shows inside plane C, move the polygon's bottom edge **up** in 6 src px steps (keep ≥ 20 src px height). If tub packaging shows, move the top edge down the same way.
- **Text** (all on ink chips):
  - `Chicago bulk ice cream · 1998–2007`: top band y 262, lands f 550.
  - `Representative photo`: x 650–930, y 330, from f 529.
  - `PRICE ↑ · bigger reaction` **sits on the rail** (round 3). The chip is a child of the plane B group, rotated +1.82°. Its bottom-left corner is on the rail-top line at output x 330 (y ≈ 1175), and its right end is ≤ x 930. If the measured width exceeds 600 px, set the type at 42 px. The **solid lime underline is the rail edge**: a 6 px lime bar from the chip's left end to its right end, laid just below the rail-top line on plane C. It lands f 609 ("higher" f 612) and is the only lime.
  - `SIZE ↓ · smaller reaction`: **y 1236** (round 3, below the rail over the blurred tags), x 72, neutral, level, lands f 650 ("smaller" f 653).
  - `Study: Çakir & Balagtas, 2014`: y 1394, from f 560.
  - Credit at y 1462: `Photo: Nielsoncaetanosalmeron · CC BY 4.0`.
- Never dimmed below 75%. No bars.

### S06 · f 689–815 (22.98–27.16 s) · #36b the easier sell
- **Hard cut at f 689 ("For")** to the shelf composite with a **new camera on the same aisle**:
  - Back plane: `assets/n3-grocery-aisle-harris-teeter-fe.jpg`, crop [800, 504, 1418, 2520] ×0.7616. This is a lower, left-shifted view: left freezer doors in perspective, the two shoppers (the buyers) at about (880–1080, 670–1080), the vanishing point at about (926, 813). Blur 14 px.
  - Lip, P1 (`400 g`), T1 (`$4`) in their fixed positions.
  - Strip row A: the full 680 px paper bar.
  - Strip row B holds the **credit** `Photo: Pokemonprime · CC BY 4.0`, mono 30 ash, at x 120, y 1436–1470.
- **Rack focus** f 696–714 ("brand" f 699): back plane 14 → **16 px (cap)**. The carriers stay sharp.
- **f 714–722 ("smaller tub" f 725):** row A retracts to 612 and G1 fills solid lime. P1's band flips to `360 g` (3 f, f 719–722).
- **f 755 ("easier" f 758):** chip `easier sell` at x 620–900, **y 636–700**.
- **#36b collision:**
  - From f 785 ("higher" f 788), `↑` types into T1's face beside `$4`. Its glyph is lime on an ink micro-chip (lime as fill, not as a line). It slides 12 f and hits T1's inner edge with a 2 px recoil (`spring({damping:10})`).
  - It back-deletes and is gone by f 800 ("tag." f 803).
  - G1 is ash f 785–800 and relights lime at f 801.
- `ILLUSTRATIVE` top-right.

### S07 · f 815–914 (27.16–30.48 s) · #16 the record
- **#16 from f 815:** T1 scales 1 → 10 over 9 f, `Easing.in(cubic)`, origin in the blank paper right of `$4` (T1 local 78%, 50%). At f 824, paper fills the frame.
- **Photo:** `assets/n2-postal-square-building.jpg`, 4:5 window (0, 200, 1080, 1350), ink bands y 0–200 and 1550–1920.
  - Bands grow in over 8 f. Paper overlay 100 → 0% over 6 f.
  - **Grade:** `saturate(0.75) contrast(1.06)`, global only (round 3).
  - **Pan (round 3, banner-free):** crop **[0,0,1153,1441] → [280,0,1153,1441]**, f 824–905, `easing_in_out`, scale 0.937 (downscale only). The building is masked below the roofline polyline; the sky pans 3% slower at 1.01. The pan runs along the long receding wing (rows of windows, arched ground-floor bays) and ends on the **corner pavilion**. Its relief medallion (source 1235, 725) lands at output ≈ (895, 879), and its pedimented door (1205, 985) at ≈ (867, 1123).
  - **Banner guard:** banner 1's left edge is at source x ≈ 1492. The window's right edge is 1153 at f 824 and 1433 at f 905. **QC rule:** if any green banner or bracket pixel appears at the right edge on the f 905 still, lower crop_end x in 20 px steps. Never widen the window or move the end right.
  - Known real details left as they are (not recoloured): a small red traffic light at source ≈ (135, 1160) leaves frame by about f 850. A second light at ≈ (1225, 1272) is partly under the caption strip at the end.
- **Plinth plane (round 3):** a static paper strip x 0–1080, **y 1300–1316**, `#F4F1E8` with a 2 px ink bottom edge. It is in the foreground, in front of the panning facade.
- **Carriers on the plinth** (bottoms at y 1300), static. Each has a contact shadow on the plinth: 14 px blur, ink 30%, offset 4 px down, width = carrier width + 20.
  - **P1** (110×158, ink body): x 300–410, y 1142–1300. A **solid lime G1 block, 40×16** with a 2 px ink outline, sits at x 335–375, y 1262–1278.
  - **T1** (120×66): x 160–280, y 1234–1300. Blank paper face, 3 px ink border, small clip tab on top. No figure.
- **Ruler tick:** ink 4×60 on a 16×76 paper backing. It slides 30 px down onto G1 and lands at **f 867** ("record" f 871).
- **Text:**
  - `US · BLS`: x 72, y 262, lands f 832.
  - `Size change recorded`: y 330, lands f 867.
  - Stamp strip `Postal Square Building, Washington DC · 2008`: y 1410. Never "HQ".
  - Credit at y 1462: `Photo: AgnosticPreachersKid · CC BY-SA 3.0`.

### S08 · f 914–997 (30.48–33.22 s) · #18 verdict
- **#18 at f 920 ("count"):** a linear hard wipe, 18 f. n1 wipes in from the right to x 540 while n2 slides **540 px** left (round 3), so the S07 end frame's right half becomes the left half.
- The S07 plinth strip and carriers fade out over f 914–920 (6 f), before the wipe.
- **Final crops:**
  - Left: `assets/n2-postal-square-building.jpg` **[856, 0, 576, 1441] ×0.937** → (0, 200, 540, 1350). This is the corner pavilion, banner-free and continuous with S07. Grade `saturate(0.75) contrast(1.06)`.
  - Right: `assets/n1-office-of-national-statistics.jpg` [560, 640, 640, 1600] → (540, 200, 540, 1350).
  - Both locked. A 2 px paper seam at x 540.
- **T1** (blank, 240×134, 3 px ink border) straddles the seam at x 420–660, **y 1200–1334** (round 3), with a contact shadow (14 px blur, ink 30%, offset 4 px). **No P1 in S08** (round 3): the stamp on T1 carries the verdict.
- **Stamp at f 940 ("price" f 943):** `PRICE ↑` in ink, Space Grotesk 600 48 px, presses onto T1's face (scale 1.15 → 1, 6 f, 1°).
- **Headline:** ink chip, Space Grotesk 600 **52 px**, two lines `Counted as a` / `price increase`, at x 72 to **≤ 520**, y 250–394, lands f 940. `increase` is lime on ink (the single lime). If the measured width exceeds 520, wrap to three lines (`Counted as a` / `price` / `increase`).
- **Half labels at y 440:**
  - `US · BLS` at x 72.
  - `UK · ONS adjusts too`: Space Grotesk 600 34 px, **right-aligned to x 926**, starting no further left than x 552.
- **Bottom band:**
  - `Sources: BLS 2023 · ONS 2019`: own chip, centred on the seam, y 1366–1400 (a 32 px gap below T1).
  - Credits as two one-line chips:
    - y 1424–1458: `Photo L: AgnosticPreachersKid · CC BY-SA 3.0`
    - y 1462–1496: `Photo R: M J Roscoe · CC BY-SA 2.0`

### S09 · f 997–1055 (33.22–35.16 s) · bookend
- **Hard cut to the S01 layers** (n3 wide crop, grade, lip, T1 `$4`, P1).
- **What changed** is exactly the story:
  - P1 reads `360 g`.
  - The data strip is present, **row A only**: the strip is shortened to y 1352–1424, with the 612 px paper bar and **G1 solid lime**, the single lime.
- **Camera:** starts at 1.06 (origin T1 centre). Back plane at 1.04.
- **f 1022–1027:** G1 pulses (scale 1.00 → 1.12 → 1.00 about its centre, with its ink outline 2 → 4 → 2 px; brand tokens only, no tint). It peaks on "fewer" (f 1025).
- **f 1025–1050:** pull-back to 1.00 (back plane 1.04 → 1.00), `easing_in_out`. Hold to f 1055.
- **Text:**
  - `Same $4. Fewer bites.`: Instrument Serif Italic 96 px, paper on an ink chip, x 72–≤ 912, **y 400–520**, lands f 1022. If the measured width exceeds 840, drop to 88 px.
  - `ILLUSTRATIVE` top-right.
- No credit.
- CCShortClose at f 1055.

## 8. Credits package (description, not burned in)
On-screen short credits: S05 (n4), S06 (n3, inside the strip), S07 (n2), S08 (n2 + n1). The description carries the full `attribution` strings from `assets.result.json` for n1, n2, n3 and n4, each followed by **"cropped, defocused, colour-graded; composited with original graphics"**. BY-SA share-alike duties for n1 and n2 are flagged for the user's rights review. n6 is no longer used.

## 9. REA check
- **#7 (S02): kept, destination changed.** It still marks a change of world while the subject stays put, but the new world is the real shelf (the shop → one shelf on "Picture"), not a paper bench. The paper bench produced the infographic look QC rejected and breaks the brief's real-media rule. The real/illustrative boundary is carried by `ILLUSTRATIVE` and by T1/P1/strip being the only drawn objects.
- **#26 ×2 (S03, S04):** numbers land on their spoken words. Kept.
- **#36f (S05):** G1 opens onto the reason. Kept.
- **#36b (S06):** tag vs tub. Kept.
- **#16 (S07):** through the tag into the record. Kept.
- **#18 (S08):** one verdict, two offices. Kept.

No technique was dropped. `scenes.json` updates: the visual/asset_need of S01–S04, S06 and S09 are updated to this staging, and n6 is removed from S04.

## 10. Open risks
1. **Lip anchors** were read from a 3× downsampled view (±12 px). The 20 src px inset plus the "move down only" QC rule should keep tubs out. Check stills at f 60, f 300, f 770 and f 1040.
2. **Real labels on the lip** stay under 12 px blur and a 30% ink wash. Real price digits ($6.59, $7.19) must not be readable next to `$4`. Zoom the S01 and S09 stills.
3. **n3 brand floors:** the S02–S04 wall crop contains Chobani packs (lower right, about output x 811–1080, y 1150–1810), so it uses 16 px. The S06 crop has the left-wall frozen packs at 14–16 px. QC should zoom both.
4. **Variety:** S01–S04 and S06/S09 are all one aisle. Three different crops and camera positions, plus the S05/S07/S08 locations, carry the variety. If QC still finds S02–S04 too static, the next lever is a slow lateral camera move on the wall plane, not a return to paper.
5. P1 is still a flat vector pack (QC criterion 9). It is a deliberate, unbranded illustrative object. A real generic pack photo would risk false product identity.
6. **Audio:** mux the v3 raw narration, not the v2 `audio/post/narration.wav`.
7. **Round 3, n2 anchors** were read at 1/1.59 (±6 src px). The 59 src px banner margin and the f 905 QC rule cover this. S07 no longer shows the inscription. The building's identity rests on the dated caption and `US · BLS`, and now no louder institution name competes with them.
8. **Round 3, S05 plane C** was read at 1/3 (±12 src px). Its QC rule (bottom edge up only) keeps tag digits out. The chip angle (+1.82°) should be matched to the rail on the first still.
9. **Spelling:** `Çakir` vs `Çakır` is a fact check for the builder or user against Journal of Retailing 90(1), 2014. Art made no change. If the paper uses `Çakır`, the builder must check that IBM Plex Mono renders ı.
10. Round 3 adds no REA technique and drops none. #16 and #18 keep their meaning with the new n2 window.
