---
production: cc-shrinkflation-001 (CC-021 "Same Price, Less Product")
version: v2
script: script.v2.md (G2, sha256 107afddf…)
words: words.json (G3, sha256 97eb624b…, 93 words, last word ends 41.22 s; audio 41.749 s)
runtime: ≈ 43.75 s = audio 41.75 s + CCShortClose 2 s (≤ 50 s)
format: 1080×1920, 30 fps, private/test preview only
---

# v2 plan: scene script, production plan, material request

## Goal
Make the first watchable preview of CC-021. It should make two numbers clear on the same object, timed to the word: **10% less product** and **about 11% more per gram**. It should also show plainly that official statistics count this as a price rise. The narration is fixed. Only the visual storytelling changes.

## What changes against the previous version and why
The previous plan (root `storyboard.md`, `director-notes.md`, `shot-list.csv`) was a sequence of kit blocks on brand grounds: PriceTag, then KineticCaption, then PartOfWhole, then DataCard, then DepthHeadline, then caption. Almost every frame was own-drawn and text-led. Under the user's approved preferences that reads as an animated Instagram post (`cc-not-instagram-post`, `cc-real-material-first`, `cc-cinematic-is-not-dark-grain`).

v2 keeps everything that was right: the generic pack as carrier, true-scale bars, the ILLUSTRATIVE label, single lime focus and no inflation chart. It changes the following:

| v1 | v2 | Why |
|---|---|---|
| Brand-colour grounds everywhere | **Real material wherever the story touches reality**: ONS site (S02, S08), BLS photo (S08), an official CPI page (S07), supermarket shelf and aisle texture (S01, S03, S09) | real-material-first. The real things in this story are institutions and the supermarket, not a product. |
| Real and illustrative numbers mixed in the same frames | **Clear split**: Act I (real ONS finding) shows *no* figures on the pack. Act II (the illustrative $4 / 400 g → 360 g) lives on a separate top-down "workbench". The move between them is a visible change of world (REA #7). | ratio and evidence honesty (C1 is real, C4 is invented). It stops the ONS sample looking as if it measured a $4 pack. |
| One camera character (static blocks) | **Four acts, four camera characters** (below) | Playbook R2.4: the piece is not bound to one move |
| "A PRICE RISE" headline on a flat ground | Headline over a dimmed real official CPI page, entered by zooming through the "≈ +11%" label | the number becomes the official record (motivated transition) |
| US/UK as two plain labels | Hard vertical split: two countries, two real photos, two methods | a comparison of two worlds |
| "My read" as a centred caption | The pack pulls back into one lime dot among many over a real aisle, then pushes back in for the formula | "one pack vs many prices" becomes scale, not a sentence |

Not changed: no real brand, product or retailer as proof. The pack's **outer shape never shrinks** (brief: do not imply exterior package shrinking); only the net-quantity line changes. No inflation chart. No rights statements on screen.

## Continuity carriers
1. **P1 – the own generic pack** (Direction B, unbranded, code/SVG, replaceable via props). Present in S01, S03–S06, S09 (as the dot) and S10.
2. **T1 – the price tag.** It lands once and then never moves. It changes its face only at the end ("$4" becomes "$ ÷ g").
3. **Q1 – the net-quantity line on the pack.** It is the thing that changes: it rolls in S01 and S05, is blank in S03, and becomes "g" in the S10 formula.

## Acts and camera characters
| Act | Scenes | Camera character | World |
|---|---|---|---|
| I · The shelf | S01–S03 | locked-off macro, then a slow lateral truck with plane separation | real: shelf texture, ONS building |
| II · The workbench | S04–S06 | top-down orthographic, near-static. Only the objects move, with one ≤6% isolating push. | illustrative: own pack on a paper surface, "ILLUSTRATIVE" always visible |
| III · The record | S07–S08 | documentary vertical tilt, then opposing pans in a split | real: official CPI page, BLS and ONS photos |
| IV · Scale | S09–S10 | pull-back to the field, then push back in and hold | real aisle under an own dot grid, then the pack |

Transitions are all different: hard cut (S01→S02), truck-carried plane change (S02→S03), cut-out with changing background (#7, S03→S04), zoom-through (#16, S06→S07), hard cut (S07→S08), split wipe (#18, inside S08), hard cut (S08→S09), and one continuous pull-back/push-in arc (S09→S10). The push-in in S10 deliberately reverses S09's pull-back. It is one camera arc used as a bookend, not a repeated transition type.

## Scene-by-scene scenario
Times come from `words.json`. Word indices are 0-based and inclusive. Each picture holds through the pause before the next scene.

### S01 · words 0–9 · 0.00–3.00 s · Hook
- **Narrative need:** *the contradiction.* Same price, different number, on one object, in three seconds.
- **Techniques:** none from the index. Deliberate stillness is the technique here (`global-stillness-not-defect`). A locked-off macro lets the single change (Q1 rolling) be the only motion in the frame.
- **Visual:** macro on P1 over a defocused real shelf. T1 "$4" lands 2–4 frames before "price" (0.16 s). Q1 turns lime on "number" (1.58 s) and rolls 400 g → 360 g on "did." (2.40 s). The pack outline is unchanged. CCShortOpen overlays 0–1.6 s.
- **Text:** `$4` · `400 g → 360 g` · `ILLUSTRATIVE` (small, top band, since the values appear) · claim C4.

### S02 · words 10–18 · 3.86–8.58 s · The source
- **Narrative need:** *credibility.* This comes from a real office's sample with a date range.
- **Techniques:** none from the index. Multiplane separation of a real photo is the standard method (R2.4 media treatment) and needs no extra technique.
- **Visual:** real ONS site photo (n1), sliced into three planes, with a slow lateral truck. The label lands on "UK" (4.12 s) and the period on "2015" (6.32 s). A SourceStamp strip sits in the lower band.
- **Text:** `UK · ONS SAMPLE` · `2015–2017` · strip `Source: ONS 2019 · C1`.

### S03 · words 19–29 · 9.06–12.72 s · The pattern
- **Narrative need:** *the habit.* Size moves and price stays, "usually" and not always.
- **Techniques:** none inside the scene. Its exit carries #7 (bound to S04).
- **Visual:** P1 slides in as a foreground plane over the real shelf (n5/n6). Q1 and T1 show **no figures**: a blank quantity rule steps on "size" (10.02 s) while T1 stays still. A month tick marks "month" (12.36 s). "usually" is the only lime.
- **Text:** `Size changed.` / `Price usually held.` · strip `Source: ONS 2019 · C1`.

### S04 · words 30–34 · 13.24–15.34 s · Enter the illustration
- **Narrative need:** *a change of world.* From real observation to a made-up worked example.
- **Techniques:**
  - #7 → S04, the real shelf drops away and the illustrative workbench rises behind the unmoved pack, because changing the background while the subject stays makes the shift from real to illustrative visible and honest.
- **Visual:** top-down P1 on a paper surface (n8 or brand paper). `ILLUSTRATIVE` sets on "illustrative" (13.44 s) and stays to 24.0 s. T1 `$4` lands on "$4" (14.92 s) and persists. A serif "STILL" sits behind the pack.
- **Text:** `ILLUSTRATIVE` · `$4` · claim C4.

### S05 · words 35–39 · 15.94–18.40 s · Less product
- **Narrative need:** *the loss.* 400 g becomes 360 g at the same price.
- **Techniques:**
  - #26 → S05, Q1 odometer 400 g → 360 g landing exactly on "360" (17.78 s), because a number that changes on the spoken word is the cleanest way to make the drop felt.
- **Visual:** a true-scale bar: W = 400 g, which retracts to 0.90 W on "360". The vacated 0.10 W stays as a lime outline. T1 and the pack outline do not move.
- **Text:** `ILLUSTRATIVE` · `$4` · `400 g → 360 g`.

### S06 · words 40–51 · 19.48–24.00 s · The asymmetry
- **Narrative need:** *the surprise.* −10% in product is not +10% in price. It is about +11%.
- **Techniques:**
  - #26 → S06, unit-price counter $1.00 → ≈ $1.11 / 100 g landing on "11" (22.82 s), because the second number has to land on the same kind of spoken cue as the first.
  - #36l → S06, panel isolation: the quantity bar dims and the price-per-100 g bar takes the single lime, because only one comparison is in focus at a time and the isolation makes the 0.10 vs 0.111 difference readable.
- **Visual:** "−10% product" labels the gap on "10" (19.48 s). On "each gram" (21.40 s) the second bar appears on the same baseline: W = $1.00, extending to **1.111 W** on "11". The extra segment is lime and labelled "≈ +11% per gram". There is a small ≤6% push, then a hold.
- **Ratio honesty:** both bars share one scale. The gap is 0.100 W and the extension 0.111 W, drawn exactly. "$1.11" and "11%" are rounded (true values 1.111… and 11.1%), so both carry "≈". "−10%" and "$1.00" are exact.
- **Text:** `ILLUSTRATIVE` · `−10% product` · `$1.00 → ≈ $1.11 / 100 g` · `≈ +11% per gram` · claim C4.

### S07 · words 52–59 · 24.82–27.02 s · Counted as a price rise
- **Narrative need:** *the verdict.* What we just computed is what the statisticians count.
- **Techniques:**
  - #16 → S07, zoom-through the lime "≈ +11%" label into the official page, because the per-gram rise literally becomes the official record, and the paper colour matches the next plate.
  - #11 → S07, real official CPI page dimmed to 20–25% as an info-card ground, because it gives "official statistics" a real document without pretending that page is the cited source.
- **Visual:** n4 page with a slow vertical tilt. A two-tier stacked headline lands on "price rise" (26.36 s), with lime on "RISE" only. Nothing on the page is highlighted or quoted. Fallback without n4: brand paper ground.
- **Text:** `A PRICE RISE` · strip `Sources: BLS 2023 · ONS 2019 · C2 C5`.

### S08 · words 60–72 · 27.02–32.34 s · Two countries, two methods
- **Narrative need:** *comparison.* The same verdict reached through two methods.
- **Techniques:**
  - #18 → S08, hard vertical split wipe on "Britain's" (30.66 s), because two countries side by side is literally a two-world comparison and a hard linear wipe stays sober.
- **Visual:** a full-frame BLS photo (n3) from "America's" (27.02 s) with `US · BLS` / `adjusts for size`. On "Britain's" the ONS photo (n1 recrop or n2) wipes in as the right half with `UK · ONS` / `quality adjustment`. The halves pan in opposite vertical directions and hold together to 32.34 s. The labels have no lime. The strip changes from C2 to C5 at the wipe.
- **Text:** `US · BLS` · `adjusts for size` · `UK · ONS` · `quality adjustment` · strips `Source: BLS 2023 · C2` and `Source: ONS 2019 · C5`.

### S09 · words 73–84 · 32.92–38.00 s · My read
- **Narrative need:** *scale and opinion.* One pack against the many prices the headline averages, clearly marked as the narrator's read.
- **Techniques:**
  - #36i → S09, the carrier pack pulls back into one lime dot while a neutral dot grid builds row by row, because "one vs many" becomes visible scale instead of a sentence. The grid carries no number (C7 limitation: "thousands" is not verified).
- **Visual:** `MY READ` tag on "My" (32.92 s). P1 is still on "one pack". The pull-back starts on "inflation" (34.84 s). The grid builds from "headline" (35.98 s) over a dimmed real wide aisle (n7, about 20%). There is no chart, axis or count.
- **Text:** `MY READ` · `One pack ≠ inflation` · `The headline rate averages many prices` (neutral; the dot is the only lime) · claim C7.

### S10 · words 85–92 · 38.72–41.22 s (hold to 41.75) · The tool
- **Narrative need:** *takeaway.* One formula on the object we followed all along.
- **Techniques:** none from the index. A push-in that settles into a held frame is enough. Adding more would weaken the close.
- **Visual:** a push-in on the lime dot, which grows back into P1 (bookend of S09). On "price" (40.08 s) T1 changes from `$4` to `$ ÷ g`, settling on "quantity" (40.90 s). Only "÷" is lime. Then CCShortClose (2 s).
- **Text:** `$ ÷ g` · claim C10.

## REA selections (bound in scenes.json)
#7 → S04, the real shelf falls away behind the unmoved pack into the illustrative workbench, which makes the real-to-illustrative boundary visible.
#26 → S05, Q1 odometer 400 g → 360 g on "360", so the drop lands on the spoken number.
#26 → S06, unit-price counter $1.00 → ≈ $1.11 on "11", the second number on the same kind of cue.
#36l → S06, isolate the price-per-gram bar so the 0.10 vs 0.111 asymmetry is the single focus.
#16 → S07, zoom-through "≈ +11%" into the official page: the number becomes the record.
#11 → S07, dimmed real CPI page as an info-card ground: a real document as context, not as a quote.
#18 → S08, hard vertical split US | UK: two countries, two methods.
#36i → S09, one lime dot in a field of many: one pack vs the headline average, with no false count.

Not selected: #37 (one SFX per event), because no SFX asset exists in the inventory and no new generation is allowed. #36 (grain/halftone as the world), because grain is not cinema by itself (`cc-cinematic-is-not-dark-grain`). #1 crash zoom, because the hook needs stillness, not spectacle.

## On-screen text inventory (all supported)
| Text | Claim | Visible | Note |
|---|---|---|---|
| `ILLUSTRATIVE` | C4 | S01 (0–3 s), S04–S06 (13.44–24.0 s) | whenever $4 / 400 g / 360 g / $1.11 is visible |
| `$4`, `400 g → 360 g` | C4 | S01, S04–S05 | invented values |
| `UK · ONS SAMPLE`, `2015–2017` | C1 | S02 | sample, not market |
| `Size changed. / Price usually held.` | C1 | S03 | "usually", never "always" |
| `−10% product` | C4 | S06 | exact |
| `$1.00 → ≈ $1.11 / 100 g`, `≈ +11% per gram` | C4 | S06 | rounded, so "≈" |
| `A PRICE RISE` | C2, C5 | S07 | |
| `US · BLS` / `adjusts for size` | C2 | S08 | |
| `UK · ONS` / `quality adjustment` | C5 | S08 | |
| `MY READ`, `One pack ≠ inflation`, `The headline rate averages many prices` | C7 | S09 | opinion marked; "many", not "thousands" |
| `$ ÷ g` | C10 | S10 | no shelf-label claim |
| strips: `Source: ONS 2019 · C1`, `Source: BLS 2023 · C2`, `Source: ONS 2019 · C5` | | S02–S03, S07–S08 | ≤40 chars each, lower band |

The longest line is S09's caption (38 chars). It is visible for about 2 s minimum, which is readable. Text stays in the 240/420/72/150 px safe box: labels in the top band (y 240–420), strips in the bottom band (y 1220–1500).

## Sound
Voice-first, with no music and no SFX. The inventory holds only narration (`audio/post/narration.wav`, 41.75 s). No music or SFX asset exists, and new generation is not allowed. Narration intelligibility is the priority. The ≈0.5 s silent tail plus the 2 s signature may trigger a `cs qc` silence HIGH. That is deliberate, and the user is to accept or reject it.

## Asset needs
- **Own (no request):** P1 pack, T1 tag, Q1 line, bars, counters, dot grid, headline type. All are code/SVG in Direction B, replaceable via props with source-pixel anchors (`assets.json`).
- **Library:** `ccshortopen` (first 1.6 s overlay) and `ccshortclose` (2 s close).
- **Real material (assets.request.json):**
  - n1 ONS site photo: required, no stand-in. Used in S02 and as the S08 right half.
  - n3 BLS photo: required, no stand-in. Used in S08.
  - n2 second ONS image: optional, no stand-in.
  - n4 official CPI page: optional, no stand-in, because a fake document would be misleading evidence.
  - n5/n6 shelf (S01, S03), n7 wide aisle (S09), n8 work surface (S04–S06): optional, temp_ok because they are texture only.
- **Fallbacks:** without n4, use the brand paper ground. Without n5/n6/n7/n8, use brand grounds with the same composition. Without n1 or n3, use a typographic US/UK split on brand grounds. That last fallback is a quality loss against `cc-real-material-first`, and the art director should flag it.

## Risks
1. **Mislabel risk on institution photos (n1, n2, n3).** A wrong building would be a false identity. The caption must come from file metadata. Postal Square was BLS's home until 2023, so any building caption must be dated and must not say "current HQ". No temp stand-ins.
2. **Shelf texture read as a case.** Brands must be illegible after defocus. Never show a real pack next to the 400 → 360 numbers. P1 is the only pack carrying numbers.
3. **Real/illustrative mixing.** S03 deliberately shows no figures. The QC pass should confirm that `ILLUSTRATIVE` is visible on every frame where $4 / 400 g / 360 g / $1.11 appear (S01, S04–S06).
4. **Hook under the signature.** CCShortOpen covers 0–1.6 s while T1 lands at 0.16 s. If the overlay hides the tag, nudge the tag to the right of the overlay region. Timing stays word-locked.
5. **Whisper artefact.** "Official" spans only 24.82–24.84 s. Key the S07 entry to 24.82 s, with the headline on "price rise" (26.36 s), so the artefact has no effect.
6. **Rights.** All requested material is PENDING RIGHTS REVIEW. This is a private test preview. No VERIFIED marking, gate, upload or publication.
7. **No SFX/music.** This is a voice-first cut. The sound design is intentionally minimal, which may read as less cinematic. The upgrade path is an approved existing music/SFX asset later.

### EP acquisition retry

- Use exact Commons references for n1 and n3. BLS identifies Postal Square as a former site in its building history (1992–2024): https://www.bls.gov/bls/history/building_photos.htm. The Commons photo dates to 2008; use as historical institutional context, never current HQ or evidence of downsizing.
- Use the plan’s existing own/paper fallbacks for optional n2/n4–n8. No additional media approval was granted.

### First-preview fallback after source throttle

Commons file delivery returned 429. Apply the existing own/paper and typographic US/UK fallbacks as made explicit in the updated scenes.json. This overrides n1–n8 acquisitions and building-specific treatments for this render. No real product case, fabricated source, archive facsimile, or substitute building. Cite BLS/ONS independently of the illustrative numbers. Keep the editorial brief, narration, timings, and QC rules. Art may remove REA bindings that no longer serve the scene.
