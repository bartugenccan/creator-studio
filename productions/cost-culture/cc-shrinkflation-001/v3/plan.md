---
production: cc-shrinkflation-001 (CC-021 "Same Price, Less Product")
version: v3
script: script.v3.md (G2, sha256 c2fea31c…)
words: words.json (G3, sha256 d6be2b11…, 97 words, indices 0–96, last word ends 34.72 s)
audio: audio/raw/cc-shrinkflation-001-script.v3-elevenlabs.wav (G3, sha256 41ba4681…, 35.155 s)
runtime: ≈ 37.2 s = narration 35.16 s + CCShortClose 2 s (≤ 60 s)
format: 1080×1920, 30 fps, vertical-first, private/test preview only
mode: real media dominant (code_only: false, explicit user instruction)
---

# v3 plan: scene script, production plan, material request

## Goal
Make the first real-media cut of CC-021 on the approved script.v3 narration. In 35 seconds the viewer should come away with one sentence:
**"Brands shrink the pack instead of raising the tag, because shoppers react less to a smaller tub, and the statisticians still count it as a price rise."**

Real photographs are the dominant layer: a real aisle, a real freezer case, the real BLS and ONS buildings. Code graphics are used only to explain the mechanism (tag, pack, true-scale bars). They never replace the real material.

Narration, words and timings are fixed. Only the visual storytelling changes.

## References read
- `/inputs/brief.md`, `RESEARCH.md`, `STIL-REHBERI.md` (Layer 1), `05-mekanik-tablosu-ve-tarifler.md`, `motion-playbook-R2.4.md`, `creative-preferences.md`.
- `/studio/docs/story-method.md` §§2–4 and `/studio/docs/rea-technique-index.md`: both available.
- `/studio/channels/cost-culture/CHANNEL.md` (the only brand reference used) and `FORMAT_KIT.md`.
- Production root: `script.v3.md` (the G2-bound version), `words.json`, `claim-ledger.md`, `sources.csv`, `narration-deviations.md`, plus v2 `plan.md` and `review-1.json` for what failed.
- `/review/inventory.json`: narration only. No music or SFX exists.

## What changes against the previous version and why
v2 was planned on **script.v2** (41.75 s, with an ONS sample act and a "my read" act). It was rendered code-only after Commons returned 429. The review rejected it with route **acquisition**: no real photo, so the result read as "an animated Instagram post" (`cc-not-instagram-post`, `cc-real-material-first`, `cc-cinematic-is-not-dark-grain`).

| v2 | v3 | Why |
|---|---|---|
| Built on script.v2 (10 scenes, 41.75 s) | Rebuilt on the approved **script.v3** (9 scenes, 35.16 s): tag → pack → incentive (Chicago study) → record (BLS) → back at the shelf | G2 now binds script.v3. The story chain in the brief follows v3. |
| `code_only: true`, zero real media | Real photos are the ground of **7 of 9 scenes**: aisle (S01, S06, S09), freezer case (S05), BLS (S07–S08), ONS (S08). Code appears only on the illustrative workbench (S02–S04) and as foreground carriers. | Brief: real media must dominate. If required material can't be acquired, the cut is BLOCKED and does not fall back to code. |
| Paper tag hung on a string (copies CC-009's object) | **T1 is clipped to the shelf lip**, with no string | v2 review: the string had no story reason, collided with text, and copied the template |
| "A PRICE RISE" as a flat text card, carriers out of frame | Verdict is staged **on the carrier**: the tag and pack stay in the composition in front of the real institution buildings | v2 review criterion 4; script.v3 §4 visual note |
| S07 headline landed ~0.9 s early | Every label lands 2–4 frames before its word (cues below) | v2 review sync finding |
| Empty bottom band in several frames | The shelf lip / bench edge sits at y≈1180–1260 under the hero | v2 review composition finding |
| Grain / ink as the "cinematic" layer | Cinematic feel comes from real places, plane separation, rack focus, object-motivated transitions and a bookend. Grain is not used as a world. | `cc-cinematic-is-not-dark-grain` |

**ONS placement (editorial decision, recorded here).** The brief marks the ONS Newport photo as required "§2". That mapping comes from the v2 research structure. In script.v3, §2 is the **illustrative** $4 pack and the narration never mentions the UK. Putting a real statistics office behind invented figures would suggest that ONS measured our pack. That is the evidence mixing v2 deliberately avoided. So ONS stays **required** (brief), but it appears in the record beat (S08) as the UK half of a split, labelled `UK · ONS adjusts too` (claim C5, CONFIRMED). This beat narrates the official-statistics treatment, so the UK half adds supported context without contradicting "U.S. statisticians". The US half stays the primary, narrated one.

## Story spine (but / therefore)
A brand wants more money, **but** the tag stays the same (S01). **Therefore** look at the pack: same shape, same tag, **but** 40 g less (S02–S03), which is about 11% more per gram (S04). **Why** would a brand choose that? **Because** in one study buyers reacted more to price than to size (S05), **so** a smaller tub is the easier sell (S06). **But** the statisticians see through it and count it as a price increase (S07–S08). **So** back at the shelf: same $4, fewer bites (S09).

Story-method mapping:
- **Stop:** a familiar frame (a supermarket shelf tag).
- **Stay:** the question "Why leave the price tag alone?" is open by 3.8 s. It is answered visually in S06, where the tag tries to rise, backs off and stays alone.
- **Orientation (one frame, S01):** where = a real aisle; what = one tag and one pack; vibe = calm, daylight retail; attention = the tag, which carries the single lime.
- **Feel:** the payoff is "fewer bites", which is the viewer's own shopping, not a product feature.
- **Finish:** every object set up gets used. The tag (S01) pays off in S06 and S09. The 40 g gap (S03) becomes the window into the study (S05) and returns in S09. The BLS ruler tick records the same gap (S07).
- **Send:** surprise plus awareness: "the price didn't move, but it went up".

## Continuity carriers
1. **T1, the shelf-edge price tag** (own code, clipped to the shelf lip, no string, replaceable via props). It shows `$4` (illustrative) in S01–S03, S06 and S09, and has a blank face in S07–S08 so invented figures never sit in front of an institution. It is the zoom-through door into the record (S07). Its price **never changes**: that is the story.
2. **P1, the generic pack** (own code, unbranded, "ILLUSTRATIVE"). The outer shape never changes; only the net-quantity band does.
3. **G1, the 40 g gap**: the lime outline of the missing 10% (0.10 W on the true-scale bar). Born in S03, it becomes the shape mask into the freezer in S05 and is ticked by the BLS ruler in S07. It is the single lime in S09.

## Acts and camera characters
| Act | Scenes | Camera character | World |
|---|---|---|---|
| I · The shelf | S01 | Locked-off macro with plane separation and a ≤3% creep. Deliberate stillness (`global-stillness-not-defect`). | Real aisle (n3) + shelf lip (n5) + T1/P1 |
| II · The workbench | S02–S04 | Top-down orthographic, camera static. Only the objects move, with one isolating ≤6% push in S04. | Illustrative: own pack and tag on a neutral bench; `ILLUSTRATIVE` always visible |
| III · The incentive | S05–S06 | Depth: push through the gap mask, then **rack focus** between planes (freezer glass → tubs; tag → aisle) | Real freezer case (n4), then real aisle recrop (n3 / n7) |
| IV · The record | S07–S08 | Documentary **horizontal pan** across a façade, then a locked hard split | Real BLS (n2) and ONS (n1) buildings |
| V · Back at the shelf | S09 | **Pull-back** (the reverse of the hook's creep) that settles into a hold. A bookend, not a repeated move. | The S01 frame, one thing changed |

Transitions are all different: #7 background drop (S01→S02); continuous bench (S02→S04, no cut); #36f through the gap mask (S04→S05); hard cut (S05→S06); #16 zoom-through the tag (S06→S07); #18 hard vertical split (inside S08); hard cut back to the hook frame (S08→S09).

## Scene-by-scene scenario
Word indices are 0-based and inclusive; times come from `words.json`. Each picture holds through the pause until the next scene's first word. Labels land 2–4 frames before their cue word. The safe box is x 72–930, y 240–1500. Text goes in the top band (y 240–420) or the bottom band (y 1220–1500), and each frame has one lime focus.

### S01 · words 0–12 · 0.00–3.84 s (hold to 4.36) · Hook: the tag
- **Narrative need:** *contradiction.* A brand wants more, yet the tag is the thing that stays. Open the question and orient in one frame.
- **Techniques:** none from the index. One strong, still plan (STIL rule 1, T4/T7 two-rhythm opening). Stillness is the device.
- **Visual:** real aisle (n3) as the back plane, defocused so brands are illegible. A real shelf-lip strip (n5, or the n3 shelf edge) is the mid/foreground plane at y≈1180–1260. T1 is clipped to the lip at centre-left, and P1 sits on the shelf behind it in the middle third. A ≤3% creep toward T1 starts on "charge" (1.32 s). On "price tag" (3.02 s) a thin lime bracket closes around T1; that is the only lime. CCShortOpen overlays 0–1.6 s, so T1 must sit outside the overlay region.
- **Text:** T1 face `$4` · P1 band `400 g` · `ILLUSTRATIVE` (small, top band) · claim C4 (C12 is the question).

### S02 · words 13–20 · 4.36–7.78 s (hold to 8.36) · Picture a $4 pack
- **Narrative need:** *change of world.* "Picture" means we leave the real shelf for an imagined, worked example. That boundary must be visible.
- **Techniques:**
  - `#7 → S02`: the real aisle falls away behind the unmoved T1/P1 and a neutral workbench rises. Changing the background while the subject stays makes the real-to-illustrative boundary visible and honest.
- **Visual:** on "Picture" (4.36 s) the aisle plane drops. By "pack." (5.14 s) the camera is top-down orthographic on the bench. On "shape" (6.44 s) a thin outline traces P1's silhouette; on "tag" (7.40 s) the same outline traces T1. Nothing changes size.
- **Text:** `ILLUSTRATIVE` (lands on "$4", 4.74 s, and stays through S04) · `$4` · `400 g` · claim C4.

### S03 · words 21–29 · 8.36–11.84 s (hold to 12.60) · The weight drops
- **Narrative need:** *the loss.* Same tag, 40 g less.
- **Techniques:**
  - `#26 → S03`: P1's quantity band is an odometer that runs 400 g → 360 g and settles on "360" (11.16 s). A number that changes on the spoken word makes the drop felt.
- **Visual:** a true-scale quantity bar under P1: W = 400 g. On "drops" (8.86 s) it retracts to **0.90 W**. The vacated **0.10 W** stays as a lime outline (G1). T1 and P1's outline do not move.
- **Text:** `ILLUSTRATIVE` · `$4` · `400 g → 360 g` · claim C4.

### S04 · words 30–41 · 12.60–16.40 s (hold to 17.04) · 10% less, ≈11% more per gram
- **Narrative need:** *the surprise.* −10% product is not +10% price. It is about +11% per gram.
- **Techniques:**
  - `#26 → S04`: a per-gram counter ticks and settles on `≈ +11%` on "11" (14.76 s). The second number lands on the same kind of spoken cue as the first.
- **Visual:** on "10" (12.60 s) G1 is labelled `−10% in the pack`. On "11" a second bar appears on the **same scale and baseline**: price per gram, W = before, extending to **1.111 W**. Its extra 0.111 W segment takes the lime; G1 dims to a neutral outline so there is still only one lime. There is one ≤6% isolating push onto the two bar ends, then a hold. Optional: the NIST unit-pricing guide (n6) as a 15–20% back plane on the bench, crop with no brands, with no shelf-label claim.
- **Ratio honesty:** the gap is 0.100 W and the extension 0.111 W, drawn exactly. The extension is visibly longer than the gap; that is the point. "−10%" is exact; "11%" is rounded from 11.1%, so it carries "≈".
- **Text:** `ILLUSTRATIVE` · `−10% in the pack` · `≈ +11% per gram` · claim C4.

### S05 · words 42–57 · 17.04–22.68 s (hold to 22.98) · The study
- **Narrative need:** *motive, with evidence.* Why would a brand do this? A real study, clearly scoped, kept apart from our invented pack.
- **Techniques:**
  - `#36f → S05`: the camera pushes into the G1 gap. Its outline becomes a shape mask through which the real freezer case (n4) opens to full frame by "Chicago" (18.42 s). The missing grams literally open onto the reason they went missing, and the illustrative bench is left behind before the study appears.
- **Visual:** real ice-cream freezer case. Act III depth: the glass/frame is the foreground plane and the tubs are the subject plane. A **rack focus** goes from glass to tubs on "buyers" (19.06 s). Brands are illegible (focus and crop). No P1/T1 and no illustrative figures in this scene. On "higher prices" (20.40 s) the chip `PRICE ↑ · bigger reaction` lands with the lime underline. On "smaller tubs" (21.76 s) the neutral chip `SIZE ↓ · smaller reaction` lands. These are **typographic only, with no bars**: the narration gives a direction, not a magnitude, so no proportion is drawn.
- **Text:** top band `Chicago bulk ice cream · 1998–2007` (scope, on "Chicago") · strip `Study: Çakir & Balagtas, 2014` · small `Representative photo` tag on the image · claims C11.

### S06 · words 58–73 · 22.98–27.16 s · The easier sell
- **Narrative need:** *the answer to the hook.* For a brand, shrinking beats re-tagging. The tag stays alone, and now we see why.
- **Techniques:**
  - `#36b → S06`: T1 starts to rewrite itself upward (an `↑` types in beside `$4` on "higher price", 26.28 s), collides with a hard stop, and back-deletes by "tag." (26.78 s), leaving its face untouched. Meanwhile P1's band has already quietly become 360 g. The brand's two levers are acted out on the carrier: one is tried and withdrawn, the other is taken.
- **Visual:** a hard cut on "For" (22.98 s) back into the real aisle (n3 tighter recrop of shelf rows, or n7 brand-illegible aisle video), heavily defocused. T1 and P1 are on the shelf lip in the foreground. Act III rack focus goes aisle → carriers on "brand" (23.30 s). On "smaller tub" (24.18 s) P1's band flicks to `360 g` and G1 relights as the lime. On "easier sell" (25.26 s) a small `easier sell` label sits by P1. On "higher price tag" the #36b collision happens and T1 settles. The lime moves to the `↑` only during the collision and leaves G1 for those frames, so there is still one lime.
- **Text:** `ILLUSTRATIVE` · `$4` · `360 g` · `easier sell` · claims C12 (+ C4 for the figures).

### S07 · words 74–82 · 27.16–30.22 s (hold to 30.48) · The record
- **Narrative need:** *authority.* Real statisticians see the cut.
- **Techniques:**
  - `#16 → S07`: zoom-through T1's paper face from "tag." (27.16 s). The paper white fills the frame and resolves into the bright façade of the real BLS-era building (n2). The tag, which "stayed alone", is the door into the record. This matches script.v3 §4's visual note.
- **Visual:** Postal Square Building (n2). Act IV documentary horizontal pan across the façade with plane separation: building as the mid plane, sky as the back plane, ≤3% scale difference. Prefer a 4:5 window (≈1080×1350, ≤1.07× upscale) between ink bands. A full-bleed crop is allowed only up to 1.33× upscale. Small T1 (blank face) and P1 remain in the lower foreground. On "record a cut" (29.02–29.68 s) a thin ink ruler tick slides onto G1 on P1's band.
- **Text:** `US · BLS` (on "U", 27.84 s) · `Size change recorded` (on "record", 29.02 s) · stamp strip `Postal Square Building, Washington DC · 2008`. It must carry the date and must never say "current HQ"; BLS left the building in 2024. · claim C2.

### S08 · words 83–92 · 30.48–32.68 s (hold to 33.22) · Counted as a price increase
- **Narrative need:** *verdict.* Less product at the same price is officially a price rise.
- **Techniques:**
  - `#18 → S08`: a hard vertical split wipe on "count" (30.66 s). BLS slides to the left half and the real ONS Newport building (n1) occupies the right half. The seam lands exactly behind T1, so the carrier straddles both countries. One verdict, two official offices; a hard linear wipe stays sober.
- **Visual:** the halves hold locked (Act IV pans stop: the verdict is still). On "price increase" (31.44 s) a small ink stamp `counted as a price increase` presses onto T1's blank face. In the top band the headline `Counted as a price increase` sits on an ink chip, with lime only on "increase". Labels sit in the half-tops: `US · BLS` and `UK · ONS adjusts too`.
- **Text:** headline `Counted as a price increase` · `US · BLS` · `UK · ONS adjusts too` · one combined strip (top-most layer, own backing chip, above the seam) `Sources: BLS 2023 · ONS 2019` · claims C2, C5.

### S09 · words 93–96 · 33.22–34.72 s (hold to 35.16) → CCShortClose · Back at the shelf
- **Narrative need:** *payoff.* The question from S01 closes on the same frame: the tag never moved; the bites did.
- **Techniques:** none from the index. A hard cut back to the exact S01 composition is the bookend. Adding effects would weaken the close.
- **Visual:** the S01 frame (n3 aisle, n5 shelf lip, T1 `$4`, P1). The only difference is that P1's band reads `360 g` with G1 as the single lime. Act V: a slow pull-back from T1 to the aisle starts on "fewer" (34.18 s), then a hold. CCShortClose follows at 35.16 s.
- **Text:** `ILLUSTRATIVE` · `$4` · `360 g` · serif line in the bottom band `Same $4. Fewer bites.` (script wording "bites"; the transcript's "bytes" is a Whisper artefact) · claim C4.

## REA selections (bound in scenes.json)
#7 → S02, the real aisle falls away behind the unmoved tag and pack into the illustrative workbench, because changing the world while the subject stays marks the real/illustrative boundary honestly.
#26 → S03, the quantity odometer 400 g → 360 g lands on "360", because the drop has to land on the spoken number.
#26 → S04, the per-gram counter settles on "≈ +11%" on "11", because the second number needs the same kind of cue. Reusing the counter is deliberate: one paired comparison.
#36f → S05, the 40 g gap becomes the mask that opens onto the real freezer, because the missing product leads straight to the reason it went missing and separates the illustration from the study.
#36b → S06, the tag tries to rise, collides and back-deletes while the pack shrinks instead, because it acts out "a smaller tub is an easier sell than a higher price tag" on the carrier and answers the hook.
#16 → S07, zoom-through the tag's paper face into the BLS façade, because the tag that "stayed alone" is exactly what the record sees through (script.v3 §4 note).
#18 → S08, a hard vertical split BLS | ONS behind the straddling tag, because one verdict is held by two real offices, kept sober.

Not selected: #36l, because the two bars plus the counter already isolate the asymmetry and a second isolation device adds noise. #11 dimmed info-card, because real photos stay readable as places and are not dimmed into wallpaper. #36 grain world (`cc-cinematic-is-not-dark-grain`). #37 SFX per event, because no SFX asset exists and generation is not allowed. #1 crash zoom, because the hook needs stillness.

## STIL-REHBERI selection block
```
Approach: Documentary storytelling + editorial image composition (real places) + data journalism (true-scale bars)
Hook plan: one still plan, a real aisle with one tag and one pack (≈4.4 s, no cuts)
Material: real required (n1 ONS, n2 BLS, n3 aisle, n4 freezer); if missing → BLOCKED, no code-only fallback
Rhythm: hook still 4.4 s → body plans 3.4–5.6 s (median ≈4 s) → bookend close on one image
Avoided: animated-post look, dark+grain as "cinema", CC-009's hanging tag / tag-wall ending, Ken Burns on stills
```

## On-screen text inventory (all supported)
| Text | Claim | Scenes | Note |
|---|---|---|---|
| `ILLUSTRATIVE` | C4 | S01–S04, S06, S09 | on every frame where $4 / 400 g / 360 g / ≈11% are visible |
| `$4`, `400 g`, `360 g`, `400 g → 360 g` | C4 | S01–S04, S06, S09 | invented values |
| `−10% in the pack` | C4 | S04 | exact |
| `≈ +11% per gram` | C4 | S04 | 11.1% rounded → "≈" |
| `Chicago bulk ice cream · 1998–2007` | C11 | S05 | scope; 35 characters |
| `Study: Çakir & Balagtas, 2014` | C11 (S3) | S05 | strip |
| `PRICE ↑ · bigger reaction` / `SIZE ↓ · smaller reaction` | C11 | S05 | direction only, no magnitude drawn |
| `Representative photo` | — | S05 | the freezer photo is not study data |
| `easier sell` | C12 | S06 | the narration's own phrase; interpretation kept in "can be" framing by the voice |
| `US · BLS`, `Size change recorded` | C2 | S07 | |
| `Postal Square Building, Washington DC · 2008` | — (photo caption from metadata) | S07 | dated; never "current HQ" |
| `Counted as a price increase` | C2 | S08 | narration wording |
| `UK · ONS adjusts too` | C5 | S08 | CPIH size adjustment |
| `Sources: BLS 2023 · ONS 2019` | C2, C5 | S08 | one strip, ≤40 characters |
| `Same $4. Fewer bites.` | C4 | S09 | script wording |

Readability: the longest lines (35–44 characters) are strips that stay ≥2.2 s. Chips are 3–4 words and stay ≥1.2 s. Photo credits/licences for n1–n7 go in the description/credits package. They are not burned into the cut, except the dated BLS caption, which is editorially required.

## Sound
- **Narration:** the G3-bound v3 take (`audio/raw/cc-shrinkflation-001-script.v3-elevenlabs.wav`, 35.155 s). **Risk:** `audio/post/narration.wav` in the inventory is still the **v2** take (41.75 s). The render must mux the v3 file, or a fresh `cs audio-post` output of it. Muxing the v2 post file would desync every cue. This run does not run `cs`; the EP must handle it.
- **Music / SFX:** none in the inventory, and new generation is forbidden (Earshot off). This is a voice-first cut. The ~0.4 s tail plus the 2 s close may trigger a `cs qc` silence HIGH; that is deliberate (`global-stillness-not-defect`), and the user decides. If an approved library bed exists outside this inventory later, it ducks under the voice and never moves the cuts (`narration-first-music-serves-narration`). One event that would deserve a single SFX later is the #36b collision in S06.

## Asset needs
- **Own (code, no request):** T1 tag, P1 pack, quantity/per-gram bars, odometer, ruler tick, stamp, chips, typography. Replaceable via props with source-pixel anchors (`assets.json`).
- **Library:** `ccshortopen` (0–1.6 s overlay) and `ccshortclose` (2 s).
- **Real material (`assets.request.json`):**
  - n1 ONS Newport: required, no stand-in. Used in S08.
  - n2 Postal Square / BLS 2008: required, no stand-in, caption must be dated. Used in S07–S08.
  - n3 wide grocery aisle: required (hook, S06, bookend), with alternatives B1/B2/B3. Used in S01, S06, S09.
  - n4 supermarket ice-cream freezer: required (the study's subject world), with alternatives D1/D2. Used in S05.
  - n5 shelf-edge / electronic price label close-up: optional, temp_ok. Foreground lip in S01/S09.
  - n6 NIST unit pricing labels guide: optional, temp_ok. Faint back plane in S04.
  - n7 brand-illegible grocery aisle footage: optional, temp_ok. Moving ground for S06.
- **BLOCKED rule (brief):** if n1 or n2 cannot be resolved, or if no alternative for n3 or n4 resolves, the stage reports **BLOCKED** with the real error. It does not fall back to code. An empty manifest is not success.

## Risks
1. **ONS placement deviates from the brief's "§2" mapping** (reason above). If the user wants ONS earlier, the only honest place is a separate real-world beat, and script.v3 has none. Do not put it behind the $4 pack.
2. **BLS photo resolution:** 3181×1441 landscape. A 9:16 full-bleed crop needs a 1.33× upscale. Prefer the 4:5 window (≤1.07×); the art director decides from the effective resolution.
3. **Institution identity:** captions come from file metadata. Postal Square is dated 2008 and is never called the current HQ (BLS moved in 2024). No substitute or lookalike buildings, and no temp stand-ins for n1/n2.
4. **Real products read as a case:** brands in n3/n4/n5/n7 must be illegible (defocus/crop). No real pack ever carries our 400 → 360 numbers; only P1 does. The freezer is tagged `Representative photo`, and P1/T1 are absent from S05 (script.v3 §3 note).
5. **Real/illustrative mixing:** QC must confirm that `ILLUSTRATIVE` is visible on every frame with $4 / 400 g / 360 g / ≈11% (S01–S04, S06, S09), and that T1 is blank in S07–S08.
6. **Hook under the signature:** CCShortOpen covers 0–1.6 s, so T1 sits outside its region.
7. **Whisper artefacts:** "Chicago" spans 18.42–18.44 s, so key the scope label to 18.42 s. "When" starts at 27.16 s, the same as the end of "tag.", so the zoom-through starts there. "U .S." is split (27.84 s). "bytes" = "bites".
8. **Narration file:** the v2 `audio/post/narration.wav` must not be used (see Sound).
9. **Rights:** all requested material is PENDING RIGHTS REVIEW. BY-SA files (n1, n2, n3-B2/B3, n4-alt, n5) carry share-alike and attribution duties. There is no VERIFIED marking, no gates, no upload.
10. **Sound:** a voice-only cut may read as less cinematic. The upgrade path is an approved existing bed or SFX later, never generated.
