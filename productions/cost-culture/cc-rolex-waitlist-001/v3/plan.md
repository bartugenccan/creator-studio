# CC-009 v3 · Paying $16,900 Is the Easy Part

## Goal

Make the viewer recognise a real steel Rolex Daytona immediately, see its two prices, then understand why access to the retail price has economic value. Build the vertical micro-documentary around the watch face, the retailer’s display glass and the entrance. End at the entrance as the narration lands on being chosen.

The G2-bound script is [script.v3.md](../script.v3.md). Its SHA-256 matched the recorded hash. Use the existing narration and the 112 indexed words in [words.json](../words.json). The final word ends at 42.56 s and the post narration track runs 42.817604 s. Preserve the actual recording through its tail.

## Changes from v2

V2’s empty acquisition request left the edit dependent on abstract plates. The review found that the opening watch was unreadable and the access section had several nearly empty frames. V3 puts a real product or storefront photograph at the centre of every narration scene. The cut from bezel to display glass makes the access question visible. The return to the entrance on the final line resolves that image. Type and two simple comparison lines carry the sourced economics over real media. [V2 final review](../v2/final-review.md)

karar: Codex/scene planner. Request two essential photographs and reuse each with distinct, source-supported compositions. A single verified watch photo keeps the reference consistent across the price beats. A single storefront gives the access section a consistent location. Keep those photographs visibly separate in the split frame. Historical workshop and factory imagery would introduce a manufacturing strand outside the narration.

## Scene plan

Word ranges are zero-based and inclusive. The JSON clocks are the first word’s start and last word’s end. Hold the outgoing composition across speech pauses until the next scene starts. Retain the closing entrance through the natural narration tail and add the channel’s two-second close. The opening signature overlays the real photograph from frame one.

| Scene and spoken span | Composition and text treatment |
| --- | --- |
| S01 · 0.00–2.54 | n1. Open on the white dial and black bezel. Keep all three subdials identifiable. A slow, shallow reframe can reveal the case. The opening signature occupies its own space. |
| S02 · 3.28–6.00 | n1. Show case and bracelet with the dial still readable. Set **US retail · $16,900** with **Sept 2026 · via Luxury Bazaar** beside it. Have both readable by the spoken price at 4.06 and carry them into the comparison. C1. |
| S03 · 6.58–12.12 | n1. Add the second price block as a single reveal at 7.46. Keep its lines up through 12.60 for about five seconds of reading time. **≈2× retail**, **Estimated resale value**, **White dial · pre-owned**, **WatchCharts · Nov 2026**. Preserve the existing retail line as a visual baseline. Keep box and papers in the source notes. C1/C2. |
| S04 · 12.60–14.94 | n2. Match the bezel edge to the window frame. Open on the glass and entrance together. The question plays over the real shop with no added text. |
| S05 · 15.62–22.44 | n2. Keep the entrance visible beside a solid paper text area. At 17.04 set **“…official retailers, who independently manage the allocation of watches to customers.”** with **Rolex statement · Sept 2021** and **via Time+Tide**. Hold the whole block through 22.92. Stress “independently” at 18.98 without moving the text. C3. |
| S06 · 22.92–29.22 | n2 + n1. Clear the quote to reveal the storefront. Give the entrance and the glass distinct framings, then place the storefront and separate watch photo side by side in a split frame on “economic” at 28.08. This links the object to the point of retail access without depicting an actual allocation. |
| S07 · 29.54–34.82 | n1. Put equal-origin lines below or beside the watch, with the estimated line about twice as long. Hold **US retail** with **Luxury Bazaar · Sept 2026**, and **≈2× retail** with **White-dial resale estimate** and **WatchCharts · Nov 2026**. Accent the extra segment at 33.42 on “another.” Use one restrained brand accent and keep the scale schematic. C1/C2. |
| S08 · 35.44–37.40 | n1. Hold the product and replace the comparison with **Estimate only** and **No guaranteed profit**. Keep the caveat readable through 37.90, approximately 2.46 seconds. C2. |
| S09 · 37.90–40.20 | n1. Return to the wider case and bracelet view and bring back **US retail · $16,900** with **Sept 2026 · via Luxury Bazaar**. Hold through 40.66 so the removal of the price has a clear cue. C1. |
| S10 · 40.66–42.56 | n2. Cut from the price and bezel to the real entrance on “The hard part.” Hold the threshold through “chosen” and the narration tail. Keep the final storytelling image free of added text. C3. |

Use the claim ledger and the director notes’ recorded screen-copy decisions. The price gap is approximate and dated. Keep exact resale dollars, percentages, allocation criteria and wait times off screen. Recheck the retail figure if release falls on or after 1 January 2027, as flagged by C1. [Claim ledger](../claim-ledger.md) · [Director notes](../director-notes.md)

## Vertical framing and sound

- Compose at 1080×1920, 30 fps. Use the channel’s tighter safe box for labels and essential visual cues, x 72–930 and y 240–1500. Leave a clear margin between the watch, opening signature and type. Keep type stable, high-contrast and at the channel role minimum or larger. Use the provided channel serif for the main prices and a legible secondary face for qualifiers and credits.
- Preserve the dial, bezel and entrance as focal points during moves. Check effective pixels after crop. For wider alternates, fit the photo in its original ratio with editorial space for type. Use framing changes or a source-resolution detail only when the subject supports it. For the cover, use the same confirmed white-dial hero with the face legible and space for the two-price treatment.
- Use `audio/post/narration.wav` at its existing timeline position. Bring in a low, ducked `audio/music/ink-pad-dmin.wav` bed after the initial hook. Try one quiet `audio/sfx/glass-slide.wav` cue at the 12.60 match cut if it leaves the consonants clear. Let the bed recede under the caveat and closing line, then fade it across the channel close. Follow word cues if the bed offers no useful beat anchors. The inventory confirms file availability and the prior cue sheet documents local synthesis. Earshot stays off. [/review/inventory.json](/review/inventory.json) · [Prior cue sheet](../audio-cue-sheet.csv)

## Acquisition and open risks

- **n1 · Daytona.** The research calls the Commons Panda photograph modern, with no exact generation established in the report. Before selection, corroborate 126500LN-0001 against reliable reference material and visible case, bezel and dial details. A portrait wrist or display shot of the same confirmed reference is an eligible substitute. Other generations, dials, replicas and renders fail this request.
- **n2 · Retail access.** Prefer the portrait Causeway Bay frontage. The Helsinki or Dadeland storefront can carry the same sequence if the entrance and glass both read in the portrait composition. Treat the photo as retail context. Keep the dated quote visibly attributed to Rolex via Time+Tide. Avoid framing that implies a specific shop’s stock, selection practices or endorsement.
- The supplied links are acquisition leads. The pipeline resolves the files and records source, contributor, checksum and licence evidence. Selection is limited to real CC0, public-domain, CC BY or CC BY-SA media, with attribution and adaptation details tracked as applicable. Rights review remains pending for the user. [/inputs/CC-009-V3-asset-research.md](/inputs/CC-009-V3-asset-research.md) · [Asset requests](assets.request.json)
- If either required subject lacks a usable, licence-eligible match, return to acquisition and selection. If those alternatives fail, report **BLOCKED**. A manifest with no real assets blocks art direction and render. After acquisition, inspect each crop and quote card at phone size. Check the actual render in motion with sound for legibility, sync and intelligibility before creative sign-off. Only the inventory was available for this planning pass.
