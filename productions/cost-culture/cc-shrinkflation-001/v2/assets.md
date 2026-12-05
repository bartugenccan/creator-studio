# CC-021 v2: replaceable props (assets.json) and implementation notes

Code: `remotion/src/productions/cc-shrinkflation-001/v2/` (entry `index.ts`, composition `ProductionShort`, 1080×1920, 30 fps, 1313 frames = round((41.22 s + 2.55 s tail) × 30)).
Props: `assets.json` is imported as the composition's `defaultProps` (the `_doc` key is stripped). Code reads only `src`, `w`, `h` and `anchors`.

## Material status
- **Code-only render.** `assets.selection.json` = `{"selected": []}` and `assets.result.json` lists no imported files and no `placeholder` needs. No external photograph, footage or document is used, so no credit line is shown and no PENDING RIGHTS REVIEW item enters this render.
- Every entry below is **own material** drawn in code while `src` is `null`, so `temp: false` for all (art-direction.md §7). If a temporary photo is staged later, set its `temp: true`.
- Sound: narration only (`audio/post/narration.wav`). The inventory has no music or SFX file, and new generation is not allowed, so this is a voice-first mix with no ducking needed.

## Props

| ID | Scene / frames | Current source | temp | Ideal replacement size | Content | Anchors (source px) | Crop / mask |
|---|---|---|---|---|---|---|---|
| `pack` | S01 0–116, S03–S06 272–745, S08 811–988 (0.5× minis), S09–S10 988–1253 | own SVG (P1 generic carton, Direction B) | false | 380×520 PNG with alpha (or a 2× 760×1040, keep `w`/`h` = 380/520) | front face of an **unbranded** generic carton; no words, brand or barcode; outline never changes size | `place` (311, 560) = screen top-left; `centre` (190, 260) → screen (501, 820), the camera origin for S09–S10; `q1` band x 28 y 400 w 324 h 80; `emblem` (190, 200) r 90; `topRight` (380, 0); `base` y 520 | no crop. The Q1 ink band and its text are always drawn by code on top of the image at `q1`, so a replacement must leave that area plain |
| `tag` | same as `pack` | own SVG (T1 paper tag with punched hole and string) | false | 320×210 PNG with alpha | blank paper price tag; code writes `$4` (S01, S04–S05) and `$ ÷ g` (S10) on it | `centre` (760, 575) screen; `rot` −4°; `hole` (28, 105) r 10; `face` (168, 115) = text centre | no crop. Code adds the drop shadow on paper grounds |
| `groundActI` | S01, S02–S03 ink shelf plate (0–402) | own ink ground + grain 0.12 + vignette 0.12 | false | 1080×1920 or larger, `cover` | optional shelf texture (plan n5/n6): brands must be illegible after defocus; must never look like the measured product | `anchors: null` now. When used: `{focus:{x,y}, opacity}`: focus sets object-position; opacity default 1 | full-bleed cover; drawn shelf rows stay on top |
| `groundActII` | S04–S06 paper bench (387–745) | own paper ground | false | 1080×1920, `cover` | optional top-down work surface (n8) | as above | cover; pushed with the bench plane (4%, origin 912, 1398) |
| `groundS07` | S07 (745–811) | own paper ground | false | 1080×2000 (it pans 18 px) | brand paper. Do **not** put a fake official page here (#11 dropped) | as above | cover |
| `groundS08Us` | S08 left/full (811–988) | own ink ground | false | 1080×1920 | future BLS institutional photo (n3, dated caption, never "current HQ") | as above, focus on the left half | the UK world wipes over its right half from f920 |
| `groundS08Uk` | S08 right half (920–988) | own paper ground | false | 1080×1920 | future ONS institutional photo (n1) | as above, focus inside x ≥ 540 | `clip-path: inset(0 0 0 50%)` after the wipe |
| `groundS09` | S09–S10 (988–1253) | own ink ground | false | 1080×1920 | optional wide aisle (n7) shown at 20% (`imgOpacity` 0.2 unless `anchors.opacity` is set) | as above | cover |

## How to stage a licensed replacement (no code change)
1. Copy the cleared file into a render public dir under `assets/`, for example `<PUBLIC>/assets/n3-bls-postal-square-2008.jpg`. The same public dir must also hold `fonts/**` and `audio/post/narration.wav`, the paths the composition already uses.
2. Write an alternate props file, e.g. `productions/cost-culture/cc-shrinkflation-001/v2/props.alt.json`: a full copy of `assets.json` with only the changed entry edited:
   ```json
   "groundS08Us": { "src": "assets/n3-bls-postal-square-2008.jpg", "w": 3000, "h": 2000, "temp": true, "anchors": { "focus": { "x": 1200, "y": 1000 }, "opacity": 0.85 } }
   ```
   Keep `temp: true` until the user verifies the right. Add the credit line and source record in this folder, not in code.
3. Render from this version's entry:
   `npx remotion render src/productions/cc-shrinkflation-001/v2/index.ts ProductionShort out/cc021-v2-alt.mp4 --props=../productions/cost-culture/cc-shrinkflation-001/v2/props.alt.json --public-dir=<PUBLIC>`
   Cue timing, camera, typography and lime ledger are unchanged, because they read words.json and the anchors, not the image.
   For a pack or tag image, keep `w`/`h` at 380×520 or 320×210 (or change them and the `place`/`centre` anchors together). The Q1 band stays code-drawn.

## Routine implementation choices (recorded, not escalated)
- **Label landing:** a "↓" frame from art-direction.md is where the 10-frame masked rise *starts* (cue −3). With the arrive ease the text reads within 3–4 frames, before the word.
- **ILLUSTRATIVE in S01** starts fully visible at f0 (the reveal is pre-rolled) because `$4` / `400 g` are on screen from f0. It leaves with the hard cut at f116. In S04–S06 it is visible from f400 until the zoom-through ends at f745.
- **Act I silhouettes:** the S01 back row and the S02 rows use the same carton linework (`#E8E2D2` at 70% with ink hatch), at the art direction's opacities and blurs. I did not fill them with `#3A3833`, which reads as black-on-black on ink. Nothing on them is text or a number.
- **Truck:** one camera-eased move over f116–330 (back −48, mid −108, rail −156 px). It covers the S02 truck and the S03 deceleration to a hold in one curve. These are slightly larger totals than the f272 values in the art direction, so the move does not stop early.
- **P1/T1 slide-in (S03):** the slide starts at translateX −940 px rather than "x −420", so the tag is also fully off-frame on f272 and does not pop in.
- **Rail cursor (S02–S03):** it travels in screen space 96 → 906 while the rail trucks under it. The "month" tick is the rail tick nearest the resting cursor.
- **Isolation hole (S06):** y 1364–1500 instead of 1350, so the `−10% product` label (top 1316) dims fully with the bench. Only the price-bar row stays clear.
- **S08 strips:** after the wipe, the combined `Sources: BLS 2023 · ONS 2019 · C2 C5` strip is rendered twice at identical positions: in ash inside the US (ink) world and in ink inside the UK (paper) world, clipped by the same wipe. Ash text never sits on paper.
- **S08 rulers** fade out above y 500–640 (mask), so the tapes never cross the top-band labels. The UK mini pack is centred at (720, 900) instead of (800, 900), so its tag stays inside x ≤ 930. The US mini pack is at (240, 900), clear of its ruler.
- **S09 headline** top is y 320 instead of 300, so it clears the `MY READ` box (252–304).
- **S10:** the grid fades out over f1162–1180 during the push-in. Without that, the two grid neighbours above and below the lime dot would land as 380 px ash discs at the top and bottom of the held frame.
- **Lime dot** has world diameter = pack width (380), so it is exactly Ø 24 at camera scale 0.063.

## Open risks for QC
- **Glyph coverage:** confirm in the stills that `≠` (S09 headline, Space Grotesk) and `≈ → ÷ −` (Plex Mono) render in the brand faces. If Space Grotesk lacks `≠`, the browser falls back for that one glyph.
- **S10 face:** `$ ÷ g` at Plex Mono 96 spans about 282 px on a 320 px tag. The `$` sits within a few px of the punched hole.
- **S06 safe area:** after the 4% push, the leftmost bar pixel is at x ≈ 80. If `cs qc visual` flags it, reduce `PUSH` in `Workbench.tsx` to 0.03.
- **Silence:** there is a voice-first mix and a ≈0.5 s silent tail before the 2 s close. A `cs qc` silence flag is expected and deliberate.
- **No real material:** this cut does not meet `cc-real-material-first` (see art-direction.md §0). The ground props above are the upgrade path.
- **Untested here:** I have not type-checked or rendered this; the pipeline does both.
