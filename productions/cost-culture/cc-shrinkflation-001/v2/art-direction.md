---
production: cc-shrinkflation-001 (CC-021 "Same Price, Less Product")
version: v2
role: art director (final direction)
script: script.v2.md (sha256 107afddf…)
words: words.json (sha256 97eb624b…)
material: CODE-ONLY. assets.request.json declares code_only: true; inventory acquired_assets = []; no contact sheet. assets.selection.json = {"selected": []}
format: 1080×1920 · 30 fps · 1313 frames (0–1252 content + 1253–1312 CCShortClose) · private/test preview
---

# Art direction: v2, code-only render

## 0. Material status and what it costs us (read first)
- **No real photograph or footage exists for this render.** The Commons host returned HTTP 429. Per the plan's "First-preview fallback", the request was re-declared `code_only`, and `/review/inventory.json` lists no acquired assets. I selected nothing, rejected nothing and left nothing uncovered: there was nothing to look at, and the fallback was an explicit plan decision rather than a missing file. `assets.selection.json` is `{"selected": []}`. No credit lines are needed beyond the channel's own blocks.
- **Quality flag:** this cut goes against `cc-real-material-first`. With no real material, the main risk is the `cc-not-instagram-post` read. This direction reduces that risk with craft, but craft does not replace real material. The cut uses one persistent object world (pack, tag and quantity line, built like a prop rather than as UI), four camera characters, real plane separation, object-motivated transitions, and a print-grade Direction B surface on every drawn object. The upgrade path is unchanged: when n1 and n3 (ONS and BLS institutional photos, exact Commons references in plan.md) can be fetched, S02, S08 and S09 swap their own grounds for the photos. Camera, timing and type stay the same (every ground is a replaceable `ground` prop, §7).
- Rights: nothing external is used, so no PENDING RIGHTS REVIEW items enter this render. Fonts are OFL. Channel blocks are own production.

## 1. The idea in one line
**One object never changes shape; only the numbers around it do.** Every scene is built around a single generic carton (P1) and its price tag (T1). The real world (Act I, ink) and the invented example (Act II, paper) are two visibly different surfaces under the *same unmoved pack*. The verdict (Act III) is literally made from the lime "extra" segment, and the opinion (Act IV) turns the pack into one dot among many.

## 2. Palette (brand-tokens.json, no new colours except P1 material tone)
| Role | Hex | Where |
|---|---|---|
| Ink ground | `#141414` | Act I (S01–S03), S08 US half, Act IV (S09–S10) |
| Paper ground | `#F4F1E8` | Act II workbench (S04–S06), S07, S08 UK half |
| Lime, single focus | `#C5F04A` | one element per frame (table §6); on paper only as a FILL with ink on top, never text or line |
| Ash | `#91918D` | dot grid S09–S10, secondary labels, **on ink only** |
| P1 carton material | `#E8E2D2` body, `#D9D1BC` side bevel | illustration material tone (Direction B allows material colour, cf. coin gold) |
| Shelf material (ink world) | `#2A2A28` lip, `#3A3A37` highlight hairline | Act I only |
| Negative red | not used | nothing here is a loss figure; "−10%" is a quantity, set in ink |

Texture: `texture: {grain: 0.12, vignette: 0.12}` on grounds only, not on overlays. Grain is a print finish, not the "cinematic" (`cc-cinematic-is-not-dark-grain`).

## 3. Type
- **Space Grotesk 600**: headlines (h2 68, h1 96, display 132). Tracking −0.03 em.
- **Instrument Serif Italic**: one emphasis word per sentence only: "usually" (S03), "STILL" (S04 back plane), the method phrases in S08.
- **IBM Plex Mono 500**: every number, label and strip (label 30 at +0.08 em, upper-case; data 168 for "$4").
- All counters use `StableText` (the final width is reserved from frame 1). Font, size and line breaks never change mid-scene.
- `ILLUSTRATIVE`: Plex Mono 30, +0.08 em, upper-case, right-aligned to x 930, top at y 252 (clear of the top-left OpenSignature). Ink on paper, paper on ink.

## 4. Grid for 1080×1920 (fixed for the whole film)
```
y   0 ─────────────── platform chrome (no content)
y 240 ┬ TOP BAND (240–420): labels, ILLUSTRATIVE, headlines of S03/S09, counter S06
y 420 ┴
y 440 ┬ HERO ZONE (440–1200): P1 + T1 live here, centre x 501 (= safe-box centre)
y1200 ┴
y1220 ┬ BOTTOM BAND (1220–1500): bars (S05–S06), strips, S09 caption
y1500 ┴
y1920 ─────────────── platform caption area (no content)
x 72 ┃ safe left           safe right ┃ x 930   (150 px right gutter for buttons)
```
**Canonical carrier positions (screen px, identical in every scene where they appear; implementer reads them from props):**
| Object | Geometry | Anchors |
|---|---|---|
| P1 pack front face | x 311–691, y 560–1080 (380×520) | centre (501, 820); top-right corner (691, 560); base line y 1080 |
| Q1 quantity band (on P1) | ink rect x 339–663, y 960–1040, radius 2 | text centre (501, 1000); Plex Mono 68, paper (or lime when it is the focus) |
| P1 emblem | concentric engraved roundel, centre (501, 760), r 90, no letters | generic, never a brand |
| T1 tag | 320×210, centre (760, 575), rotation −4°, rotated bbox x ≤ 928 | overlaps P1's top-right corner by ~70×120 px (only one tip overlaps); punched hole r 10 at local (28, 105) |
| T1 face text | centre (768, 585) | "$4" Plex Mono 168 (data) · "$ ÷ g" Plex Mono 96 |
| Pull-back/push origin S09–S10 | (501, 820) = P1 centre = lime grid dot | |

**P1 drawing (Direction B "Refined Editorial", own SVG):** carton front with a 2–4 px variable ink contour, top fold hairline at y 600, an 18 px right bevel in `#D9D1BC` with a 45° ink hatch at 30%, the engraved roundel, a soft paper highlight stroke on the left edge, and the Q1 ink band. No words, no brand, no barcode. **The outline is never scaled, morphed or redrawn.** Only Q1's content changes (brief: no exterior shrinking).
**T1 drawing:** paper tag with a 2 px ink border, the punched hole and a hairline string that exits the frame top. On paper grounds it gets a drop shadow (6, 8, blur 12, ink 20%).
**Shadows:** in Act I (standing on a shelf) an ellipse under the base, rx 220, ry 14, black 50%. In Act II (lying flat on the bench) a drop shadow offset (10, 14), blur 18, ink 22%. The swap happens inside #7.

## 5. Motion language
- Easing roles from tokens: arrive/exit `cubic-bezier(.22,1,.36,1)`; camera/colour/counter `cubic-bezier(.65,0,.35,1)`. No spring, bounce, elastic or 3D rotation.
- Every label lands **2–4 frames before** its word (default −3 f). Enter 0.333 s (10 f) as a masked rise of 24 px. Exit 0.2 s (6 f).
- Plane separation: layer scale differences ≤ 3%. Parallax comes from different translate speeds, never from scaling a flat image.
- One camera character per act:
  - **I:** locked macro, then a lateral truck.
  - **II:** top-down, near-static; only the objects move, plus one 4% push.
  - **III:** vertical documentary tilt, then opposing vertical pans in a split.
  - **IV:** one continuous pull-back/push-in arc.
- Transitions (all different, every one motivated): hard cut S01→S02 · truck-carried plane change S02→S03 · #7 ground change S03→S04 · #16 zoom-through S06→S07 · hard cut S07→S08 · #18 split wipe inside S08 · hard cut S08→S09 · camera arc S09→S10 (bookend, one arc, not a repeat).
- Deliberate holds are kept (S01, S06 after "11", S10 tail): `global-stillness-not-defect`.

## 6. Single-lime ledger (≤1 lime focus per frame; the signature symbol is exempt)
| Frames | Lime element |
|---|---|
| 45–116 | Q1 text "400 g → 360 g" (lime on ink band) |
| 116–338 | S02 rail cursor (S02) → S03 cursor until "usually" lands |
| 338–387 | "usually" (serif italic, lime on ink) |
| 387–482 | none |
| 482–531 | Q1 text on the pack (rolling) |
| 531–639 | the vacated gap segment (lime fill, ink 2 px border); Q1 turns paper at 531 |
| 639–682 | none (gap neutralised by isolation) |
| 682–745 | extension segment + attached "≈ +11% per gram" chip (one shape) |
| 745–811 | full-frame lime → the RISE band |
| 811–988 | none (S08 labels are deliberately lime-free) |
| 988–1066 | none |
| 1066–1186 | the single grid dot / P1 crossfade point |
| 1186–1204 | none |
| 1204–1253 | "÷" chip on T1 |

## 7. Replaceable props (for the implementer's `assets.json` / `defaultProps`)
No external files. Own carriers are still built as props so that real material can be dropped in later without touching camera or timing:
`ground.actI` (ink plate + shelf group) · `ground.actII` (paper bench) · `ground.s07` · `ground.s08.us` / `ground.s08.uk` · `ground.s09` (ink, optional future `src` for a dimmed aisle at 20%) · `pack` (P1 SVG + the anchors in §4) · `tag` (T1 SVG + face anchor). Every prop carries `temp: false` (own material). Future photo slots carry `src: null` and `anchors: null` until a file is selected.

---

## 8. Scene-by-scene direction
Frames: f = round(s × 30). "↓" marks the landing frame (word −3 f unless stated).

### S01 · 0–116 · Hook (ink, Act I) · locked macro, no camera move
- **Layers (back → front):**
  1. Ink ground.
  2. Back shelf row: 9 generic carton silhouettes at 0.32 scale, `#3A3833`, blur 10 px, opacity 30%, standing on y 1080. These are the same silhouettes S02 reveals.
  3. Shelf lip: `#2A2A28` strip y 1080–1150 full width, `#3A3A37` 1 px highlight at y 1080.
  4. P1 in its canonical position with the standing shadow.
  5. T1.
  6. Foreground: the defocused edge of a neighbouring carton at x −140…110, y 500–1120, `#3A3833`, blur 16 px (sells "macro").
  7. Overlays: ILLUSTRATIVE and CCShortOpen (ink variant).
- **Events:**
  - f0: Q1 shows "400 g" in paper. ILLUSTRATIVE is visible from f0 to f116.
  - T1 "$4" drops 40 px with an arrive ease, f0→f4 (↓4 = "price" 0.16 s − 1 f, the earliest legal frame). It never moves again.
  - ↓45 ("number"): Q1 text turns lime over 4 f.
  - f62–70: odometer; the hundreds digit 4→3 and the tens digit 0→6 roll vertically inside the band clip, landing on f70 ("did." 2.40 s = f72 −2).
  - Nothing else moves. Hold to f116.
- **Check:** CCShortOpen sits top-left. T1 (x ≥ 600, y ≥ 470) and ILLUSTRATIVE (right-aligned) are clear of it.

### S02 · 116–272 · The source (ink, Act I) · lateral truck, three planes
- **Hard cut** from macro to wide: the shelf that was blurred behind P1 is now the subject, "a sample".
- **Layers:**
  1. Ink ground.
  2. Back row: 14 silhouettes at 0.20 scale on a shelf line at y 860, blur 3 px, 45%. Layer scale 0.985.
  3. Mid row: 12 silhouettes at 0.26 scale on y 1080 (the same y as P1's shelf, needed for the S03 hand-off), 100%, Direction B linework in `#E8E2D2` at 70% fill with ink hatch. Varied generic proportions, **no text or numbers on any of them, and none changes size**.
  4. Front plane: a month rail. 1 px paper hairline at y 1160 from x 96 to 906, with tick marks every 24 px, no figures. Scale 1.01.
- **Truck:** right→left over f116–272, camera ease, then linear. Back −40 px, mid −90 px, rail −130 px.
- **Text:**
  - ↓121 `UK · ONS SAMPLE`: Space Grotesk 600, h2 68, paper, top band, left x 96, top y 256.
  - ↓187 `2015–2017`: Plex Mono 96, paper, below it at top y 330.
  - At ↓187 the lime rail cursor (12×28 px lime block) starts at x 96 and travels along the rail to x 906, arriving at f226 ("2017").
  - Strip `Source: ONS 2019 · C1`: `SourceStamp variant:'strip'`, bottom band (y ≈ 1420), enters f121, persists through S03 and leaves with the ink plate at f387.
- **Exit (truck-carried plane change):** see S03 entry.

### S03 · 272–397 · The pattern (ink, Act I) · truck decelerates to a hold
- **Entry f272–287:** P1 + T1 slide in as the foreground plane from x −420 to canonical, arrive ease, and land with the shelf lip under them. T1's face is **blank** and Q1's band is **blank** (no figures in the real-world act). Over the same frames the S02 rows dim to 25% and blur +6 px, becoming the shelf behind P1. The truck decelerates to zero by f330.
- **Q1 "blank rule":** a 4 px paper hairline inside the Q1 band, x 359–643. ↓298 ("size"): it steps once to x 359–611, a hard 4-frame step, a mark that "size changed". The pack outline does not move.
- **Text (top band, left x 96):**
  - ↓298 `Size changed.` (h2 68, paper, top y 256).
  - ↓329 `Price usually held.` (h2 68, top y 336); "usually" is set from its first frame in Instrument Serif Italic at 74 px. It turns lime at ↓338; at the same frame the rail cursor goes paper. One lime.
- ↓368 ("month"): one rail tick 12 px taller, in paper. No text.
- Strip C1 continues.
- **Exit:** #7 (S04).

### S04 · 397–478 · Enter the illustration (paper, Act II) · REA #7
- **#7, f387–402 (0.5 s):** the whole ink plate drops on a camera ease, translateY 0→+1920. It carries the ground, shelf rows, shelf lip, rail and C1 strip. Behind it, the paper bench is revealed (scale 1.03→1.00 over the same frames, Direction B paper grain). **P1 and T1 do not move one pixel.** The standing ellipse shadow crossfades to the lay-flat drop shadow (f392–402). This is the honest boundary: the sourced world leaves, and the invented example arrives under the same object.
- ↓400 `ILLUSTRATIVE` (ink, top-right). It stays without interruption to f745.
- ↓439 back plane: `STILL` in Instrument Serif Italic 300 px, ink at 10%, centred (501, 830), *behind* P1, so its letters show either side of the pack. Fade and 16 px rise over 10 f.
- ↓445 T1's face stamps `$4`: Plex Mono 168, ink, opacity plus a scale of 1.04→1.00 over 6 f. The tag body stays still.
- Q1 band stays blank.

### S05 · 478–584 · Less product (paper) · top-down static · REA #26
- **Q-bar:** an ink bar, height 56, at y 1250–1306, x 112→832 (**W = 720 px = 400 g**). It draws left→right f478–485. 2 px ink end ticks at x 112 and x 832, 20 px tall.
- ↓482 Q1 shows `400 g` in **lime** (the focus).
- **#26 odometer, f514 ("becomes") → 531 (lands 2 f before "360", f533):** Q1 rolls 400 g → 360 g with the counter ease. Over the same frames the Q-bar retracts its right end from 832 to **760** (= 0.90 W, exact).
- At f531, the vacated **72 px segment x 760–832** becomes a **lime fill with a 2 px ink border** (the missing product), and Q1 text turns paper. One lime.
- T1 `$4` and the P1 outline do not move.

### S06 · 584–745 · The asymmetry (paper) · isolating push · REA #26 + #36l
- ↓581 `−10% product`: Plex Mono 46, ink, right-aligned to x 832, top y 1316, under the gap.
- **#36l isolation, ↓639 ("each"):**
  - A paper scrim at 65% opacity covers the bench plane, with a clip-path hole around the price-bar row (x 72–930, y 1350–1500).
  - P1, T1, the Q-bar and the `−10%` label all dim.
  - The gap's lime goes to ink 18% fill.
  - The HUD (ILLUSTRATIVE plus the counter) is not scrimmed.
- **P-bar:**
  - Ink, height 56, y 1370–1426, on the same left edge x 112 and the **same scale**.
  - It draws to **x 832 (W = $1.00 per 100 g)** over f639–649.
- **Push:**
  - Applied to the bench plane only (not the HUD): scale 1.00→1.04 with `transformOrigin` (912, 1398) over f639–669 on the camera ease, then hold.
  - Leftmost bar pixel after the push: 912 − 800 × 1.04 = 80 ≥ 72 ✓.
- **Counter (HUD, top band):**
  - Line at top y 300, Plex Mono 68, ink: `$1.00 → ` appears at ↓639. Then a `StableText` counter.
  - Counter: f662 ("costs") → f682 (lands 3 f before "11", f685). Values: `$1.00` → `$1.11`, two decimals, counter ease.
  - The `≈` prefix fades in on f682, reserved in the layout from the start.
  - `/ 100 g`: Plex Mono 46, ink, on the same baseline, right after the counter. Whole line ≤ 858 px.
- **Extension:**
  - Same frames f662–682: the P-bar's right end extends 832 → **912** (= 1.111 W; 720 × 10/9 = 800 exactly).
  - The **80 px segment x 832–912 is lime fill**.
  - ↓682 the chip `≈ +11% per gram` hangs directly beneath the extension and is joined to it: lime fill, ink Plex Mono 46 text, 16 px padding, right edge x 912, top y 1426, height 64. Extension and chip read as one lime shape.
- **Ratio honesty:** gap 72 px vs extension 80 px on one scale. "−10%" and "$1.00" are exact; "≈ $1.11" and "≈ +11%" carry ≈.
- Hold f682–735 (≈1.8 s): the reveal breathes.
- **Exit #16, f735–744:** zoom-through **the solid lime extension segment**, not the chip (its ink text would fill the frame with ink).
  - `transformOrigin` = the extension's centre in pushed screen space: (872 → 912 − 40 × 1.04 = 870.4, 1398).
  - Scale 1→56 with `Easing.in(Easing.cubic)`. The solid lime fills the last outgoing frame, f744, and carries through the cut at f745. ILLUSTRATIVE leaves with this plane.

### S07 · 745–811 · Counted as a price rise (paper) · vertical tilt · REA #16 (arrival); #11 dropped
- f745: full-frame lime (continuity from the zoom-through).
- f745–757: the lime retracts by clip-path inset from top and bottom to a **full-bleed band y 880–1110**, revealing the paper ground. The per-gram rise has become the band waiting for its word. One lime.
- ↓750 strip `Sources: BLS 2023 · ONS 2019 · C2 C5` in the bottom band (36 characters).
- ↓760 `A PRICE` on the “treat” cue: Space Grotesk 600, display 132, ink, centred, top y 720.
- ↓772 `RISE` on the “that” cue: Space Grotesk 600 at 220 px, ink, centred **on the lime band**. The full headline holds for 29 frames after its entrance.
- **Tilt (documentary):** the headline stack translates −36 px linearly over f745–811. The band and RISE move at 1.0×, "A PRICE" at 0.85×, and the paper grain plane at 0.5× (parallax, no scaling).
- Nothing quoted, no document or seal.
- **#11 dropped:** it needs real footage or a real page to darken. In this code-only render there is none, and a dark scrim over brand paper serves no narrative need (also removed from scenes.json).

### S08 · 811–988 · Two countries, two methods · opposing pans · REA #18
- **Hard cut at f811 ("America's") to the US world, full frame, ink:**
  - **Back plane:** the giant outline letters `US`, Space Grotesk 600 at 760 px, stroke only (1.5 px paper at 16%), bleeding off the right edge at x 420–1240, y 700. These are decorative, not text content.
  - **Mid plane:** a vertical measuring tape, a Direction B engraved ruler strip 64×2400 px at x 456–520. Paper ticks every 24 px, longer every 120 px, **no numbers**. It pans **upward**, linear, −1.0 px/f for the whole scene. The back letters drift at −0.5 px/f.
  - **Front, left column x 96–508:**
    - ↓811 `US · BLS`: h2 68, paper, top y 256. It enters over 8 f from the cut.
    - ↓840 `adjusts / for size`: Instrument Serif Italic 68, paper, two lines, top y 336.
  - A mini P1 at 0.5 scale, centred (250, 900), blank tag, blank band. It is the same drawing, never rescaled within the scene.
  - Strip `Source: BLS 2023 · C2` from f811.
- **#18 split wipe at f920 ("Britain's"):**
  - The UK layer enters with `clipPath: inset(0 0 0 X%)`, X linear 100→50 over f920–938 (a hard edge, 2 px ink seam line at x 540).
  - **UK world, paper ground:** back `UK` outline letters (ink 12%). Ruler at x 560–624, panning **downward** +1.0 px/f; letters +0.5 px/f.
  - Right column x 572–930:
    - ↓932 `UK · ONS`: h2 68, ink, top y 256.
    - ↓939 `quality / adjustment`: Instrument Serif Italic 68, ink, two lines.
  - Mini P1 at 0.5 scale, centred (800, 900).
- **Strip at f920:** it swaps to the combined `Sources: BLS 2023 · ONS 2019 · C2 C5`, so the still-visible US claim keeps its source. A C5-only strip would orphan C2. "Source: ONS 2019 · C5" (378 px) would not fit the 358 px right column anyway.
- No lime in S08 (plan). Hold together to f988.

### S09 · 988–1162 · My read (ink, Act IV) · pull-back · REA #36i
- **Hard cut at f988.** Ink ground. P1 is back at its canonical pixels with a **blank tag and blank band** (no illustrative figures outside the ILLUSTRATIVE spans). It has a standing ellipse shadow, but no shelf.
- ↓988 `MY READ`: Plex Mono 30, an upper-case tag in a 2 px paper outline box, top band left x 96, y 252. Enter 8 f.
- ↓1012 `One pack ≠ inflation`: h2 68, paper, top y 300. No lime.
- **Pull-back, f1045 ("inflation") → f1075:**
  - The camera scales 1 → 0.063 around (501, 820) on the camera ease.
  - At f1063–1069 the shrinking pack + tag crossfade into a **lime dot, Ø 24 px, centred (501, 820)**.
- **Grid (#36i):**
  - Ash dots, Ø 24, pitch 48. Columns c = 0…16 at x = 117 + 48c; rows r = 0…15 at y = 484 + 48r. The lime dot is cell (c 8, r 7).
  - Rows build top→bottom, one row every 4 f, from f1076 (row 0) to f1136 (row 15). Each row fades in over 3 f.
  - **No count, no axis, no number** (C7: "many", not "thousands").
- ↓1076 caption: `The headline rate averages` / `many prices`. Space Grotesk 450, body 46, paper, two lines, bottom band top y 1260. Neutral; the dot is the only lime.

### S10 · 1162–1253 · The tool (ink) · push-in and hold · no REA
- **Push-in, f1162 ("So") → f1192:** the exact inverse of S09's camera, scale 0.063 → 1 around (501, 820), camera ease.
  - Grid dots fly out of frame naturally with the camera.
  - The lime dot crossfades back into P1 + blank T1 at f1180–1186.
  - Top-band and caption text exit at f1162 (6 f).
- **Formula on T1's face** (Plex Mono 96, ink, centred on the face anchor, layout reserved for the full `$ ÷ g` from the first frame):
  - ↓1199 `$`.
  - ↓1204 `÷`: ink glyph on a **lime fill chip**, 64×80 px. One lime.
  - ↓1224 `g` lands ("quantity").
- The tag does not move. Hold to f1253, then the CCShortClose library block runs f1253–1313.

---

## 9. REA review (each binding checked against its scene's narrative need)
| # | Scene | Verdict | Why |
|---|---|---|---|
| 7 | S04 | **keep** | Ink "shelf" world → paper workbench under an unmoved pack. It is the visible boundary between the ONS finding and the invented example, and it serves the honesty need directly. |
| 26 | S05 | keep | The quantity drop lands on the spoken "360". |
| 26 | S06 | keep | The second number lands on the same kind of cue ("11"). |
| 36l | S06 | keep | Isolation makes the 72 px vs 80 px difference the single thing to read. |
| 16 | S06→S07 | keep, re-aimed | Zoom-through the lime extension, which becomes the RISE band. The per-gram rise literally becomes the verdict. Its target was changed from "official page" (which does not exist) to the band. |
| 11 | S07 | **dropped** | There is no footage or page to darken in a code-only render, so it serves no need (one line also in scenes.json `rea_dropped`). |
| 18 | S08 | keep | Two countries, two methods: a literal two-world split. |
| 36i | S09 | keep | One lime dot among many neutral ones shows "one pack vs the headline average" with no false count. |

## 10. Changes I made to scenes.json (routine editorial, recorded here)
1. **S02 ground:** paper → ink. Act I has to be one ink world, otherwise #7's ground change in S04 would be paper→paper and invisible.
2. **S05:** "lime outline" → lime **fill** with an ink border. A lime line on paper breaks a brand rule (contrast 1.17).
3. **S06 transition_out:** #16 now zooms through the lime extension segment into S07's RISE band. The "official publication page" no longer exists.
4. **S07:** #11 removed; the reason is recorded in `rea_dropped`.
5. **S10:** T1 comes back **blank** rather than "$4". This keeps "$4" inside the ILLUSTRATIVE spans (plan risk 3), and "÷" is an ink glyph on a lime chip (no lime text on the paper tag).
6. **S08 strip** (in this document only): after the wipe it shows the combined C2 C5 strip instead of the C5-only strip.
7. **karar: Codex / integration and timing.** Give S07 a longer headline hold, complete the outgoing lime zoom on f744, and set the formula spacing explicitly inside the tag. Preview stills include both sides of the lime cut and the closing signature.

## 11. Open risks
- **Biggest risk: no real material.** The whole piece is own-drawn. It may still read as "animated post" to the user despite the camera and plane work. This is flagged, not hidden. Fix: re-acquire n1 and n3 when Commons stops throttling.
- **S08 is mostly typographic.** The ruler metaphor is the only object. It is the weakest scene visually and the first to upgrade with the n1 and n3 photos.
- **Possible safe-area flag at S06:** after the 4% push, the leftmost bar pixel sits at x 80. If `cs qc visual` treats bar fills as hero content, it may still flag the safe area. If so, reduce the push to 3% (x 104).
- **Silent tail:** voice-first, no music or SFX. The ≈0.5 s silent tail plus the 2 s close may trigger a `cs qc` silence HIGH. This is deliberate; the user decides.
- **Untested here:** frame numbers are derived from words.json at 30 fps. Nothing has been type-checked or rendered; the pipeline does that.
