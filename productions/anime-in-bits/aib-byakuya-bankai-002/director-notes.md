---
script: script.v3.md
script_sha256: 06b453ab2e7cd4d01f0d46fa788ec367401b39aac743e4228724a2461b4e177c
---

# Direction — Byakuya’s Bankai

Retain the approved Anime in Bits pixel grid, the Sōkyoku plate and short-neck Byakuya profile. Use the library’s Shikai Ichigo before his release and the Bankai pose for the later speed demonstration. Author the right-hand overhead release, open guard and sinking blade as dedicated assets. Source scene chronology in research.md governs the weapon and gesture. Final timing follows the native approved voice and its alignment.

## Centerpiece · S02–S03

One slow shift in attention from hand to floor, then the hill goes dark. Preserve the dark detail in the hill and a fine pale edge on Byakuya’s haori. Keep empty space above and around him. Give the closest sword a layered bevel and crop it at the sides, with the two rows receding toward the center behind him. Stagger their rise by depth and give both rows a resolved hold before fragmentation. One close sliver turns on its edge to explain what the viewer mistook for a petal. Let the bright edge move into the wider stream. Keep the body planted and the corrected jaw and collar visible throughout.

Timing guide for picture proof · roughly 0.9–1.3 seconds of room after the hilt sinks, staggered blade entrance over approximately 1.5–2 seconds, a readable settled hold, and a distinct close-fragment beat before the stream widens. Use the final read and its gaps to place these beats. No speech acceleration.

## Continuous evidence · S04–S06

Use the moving blade mass against early Ichigo as the defense proof. Mark the later exchange with Ichigo’s compact black blade and the quieter “Later · Ichigo’s Bankai” cue. Illustrate Byakuya’s twofold statement on the same path at the two speeds so the change is readable. Echo the opening hand at the end. No background music and no original episode audio. Silence is part of the release.

## Tuan Le principles actually applied

Read all four pages of the [original PDF](../../../docs/references/tuanle-5-step-story-system.pdf).

- Open on a recognizable duel and the unexpected dropped sword. The first frame gives the viewer both opponents and the weapon, so the question lands without a spoken rundown.
- Use pictureable verbs and changing physical states. The sword literally sinks, the horizon darkens, the edges rise, and the metal splinters. The deliberate pause advances the scene through the light change and anticipation.
- Build cause and effect from release to material to control. The duel demonstrates the shield, pincer paths and speed change. The closing line pays off the question about the dropped sword and can be repeated in one breath.

## Bankai release r2 (2026-12-04)

Overrides "Centerpiece · S02–S03" and the "no sound effects" part of `sound-design-plan.md`, for words 36–57 only. Source: the user's request of 2026-12-04 (progressive dark, sinking blade, silence, giant rows, scale/depth/camera/light, pink conversion, free synthesized SFX). The script, narration, characters and approved pixel style stay as they are. No new character and no music. The channel's "restrained animation" still applies elsewhere; this sequence concentrates motion in the eruption and the break.

**Clock.** t = sequence seconds, 0 = w36 "sink" onset (16.068 s). Use 15 fps steps and integer grid px (180×320). Sprite scale changes only on a cut and only to 1/3, 1/2, 1× or 2×. One cue set drives two timelines. **P** is the public narration. **I** is the internal reveal. Per `internal-reveal.json` and `render-internal-reveal.ts`, I has the clip at t 2.50 and narration resuming at 8.02, and words from w43 on are shifted **+3.397 s**. The EP brief says "+~0.9 s". The repo math and release-sheet frame 13 ("TWO ROWS" ≈ 24.5 s) both give 3.4 s. Code must read cues, never constants.

| Cue | P anchor | P t | I anchor | I t |
|---|---|---|---|---|
| A1 settle | w40 "ground." end | 2.14 | same | 2.14 |
| A2 activate (cut to wide) | w41 "Senbonzakura" onset | 2.44 | clip "Bankai." onset | 3.05 |
| A3 rise window start | w42 "Kageyoshi." end | 4.55 | clip "Senbonzakura" onset | 4.74 |
| A5 near pair lands | w48 "rise" onset | 6.87 | clip "Kageyoshi." end + .10 | 6.98 |
| A6 cut to hero | w49 "behind" | 7.30 | w49 | 10.70 |
| A7 pink tell | w51 "then" | 8.17 | w51 | 11.57 |
| A8 fracture | w52 "break" | 8.63 | w52 | 12.02 |
| A9 cut to wide stream | w55 "countless" | 9.74 | w55 | 13.14 |
| A10 end | w57 "blades." end | 11.37 | w57 end | 14.76 |

| Beat | Frame · camera (grid px) | Light · colour | Particles · shake | SFX (free synthesis) | Build |
|---|---|---|---|---|---|
| **B1 sink** 0→A1 | Keep the existing leg plate. Plate and hilt translate y 0→−4 in 1 px steps, following the hilt. | No rectangle and no hard cut. From w37 (0.37) dark falls top-down as a 4×4 Bayer dither of `#0b0f1c` over the sink-day→sink-indigo crossfade, with opacity posterized to .25/.5/.75/1. The front runs y 0→250, ease-in. The last light is a dithered ellipse at (84,262), rx 60→0 and ry 14→0, closing exactly when the hilt vanishes. Ripple colours are `#24304d`/`#687997`. | 6–10 dust px `#6b7391` at contact, up 4–8 px over 5 fr. No shake. | Stone grind: brown noise LPF 250 Hz, tracking the hilt, −30→−22 dBFS. Wind bed: pink noise BP 400–1200 Hz, LFO 0.3 Hz, −32. Both rise with the dark. | PixelCanvas + ImageData dither mask (one putImageData per step). |
| **B2 silence** A1→A2 (P 0.30 s · I 0.91 s) | Freeze: the leg frame holds. Idle, ripple and translate all stop. | Full dark. Keep the hakama's pale edge. A 1-frame 1 px `#cbd6e8` glint where the hilt vanished. | None. | **Hard cut of all SFX at A1** (20 ms fade, no tail) to digital silence. In I, "Bankai." is spoken into this silence. | Clamp time to A1 for every layer. |
| **B3 tremor** A2→A3 | CUT to wide on row-ground. Byakuya at 1/3 (71×140), x 55, feet y 258, idle at 3 fps. No rows. Camera locked. | Sky: dithered gradient `#0b0f1c`→`#151d33` down to the VP (90,236). Byakuya: `drop-shadow(1 grid px 0 0 #9fb4d8)` for a right rim, brightness .8. Floor: two seam lanes (1 px `#6f86b8` flickering to `#cfe0ff`) run from the VP to each future row floor and light far→near in 3 steps, mapping where the rows will come up. | 20–40 grit specks `#4a5170` hop 1–2 px on tremor ticks every 4–6 fr. Shake 1 px vertical on the ticks only (3–4 ticks). | Sub swell: sine 40 Hz, −inf→−24. 3–4 stone ticks at −32 on the shake ticks. Voice stays on top. | Canvas lines and specks. Camera transform on a world wrapper. |
| **B4 eruption** A3→A5+0.4 | Same wide. Rows rise far→near, a crescendo toward the lens. Each row starts at a fraction of the window [A3, A5−0.4] (P 1.92 s · I 1.84 s): R7 0, R6 .17, R5 .32, R4 .45, R3 .56, R2 .67, R1 .79, R0 1.0. Rise is 4 fr for far rows, 5 fr for R1 and 6 fr for R0, with R0 overshooting 4 px and settling in 2 fr, so **R0 lands on A5**. Geometry is given for the left side; the right side mirrors at x′ = 180−x−w. R0: giant-sword 2× (90×310), x −58, floor 300, tip out of frame. R1: 1× (45×155), x 6, floor 268. R2–R7: procedural silhouettes with a quad body and V tip. Heights are 112/84/62/46/34/25, floors 258/252/247/243/240/238, inner edges x 30/43/53/61/67/72. Camera tilts up: the world translates y 0→+10 across the window. Parallax: plate + R2–R7 ×.4, Byakuya ×.7, R1 ×.8, R0 ×1. | Each blade surfaces with a 1 px bevel highlight `#e6eefc` for 3 fr, then `#8fa2c2`. Far silhouettes are filled `#26304b` with a `#6f7fa3` edge. A ground-fog dither band `#1a2036` sits at y 236–248 between rows. | Debris at each floor: 12 chunks (far) up to 60 (R0), 1–3 px, `#4a5170`/`#6b7391`, ballistic 8–40 px up, then a dust dither that fades over 8–10 fr (DustBurst). Shake: R2–R1 1 px × 2 fr. R0: 3 px x / 2 px y, decaying 3-2-1-0 over 4 fr. | Each row: thud (sine 70→40 Hz, 150 ms, plus LPF noise) from −34 (R7) to −22 (R1). R0 boom: sine sweep 80→32 Hz 0.7 s, plus a 60 ms noise crack and a 0.5 s debris rattle, peak −12 dBFS. Keep everything above 250 Hz at or below −24, because in P it lands on the word "rise". | Img + transform. Far rows on canvas. Downscaling giant-sword below 1× is what made the old rows read as "fence posts". |
| **I only** A5+0.4→A6 (3.3 s) | Wide hold. Tilt continues +10→+14 at 1 px per 0.8 s. | A glint runs down the R1 edges on w44 "rows" and w47 "swords". | The dust settles. | Low rumble tail at −34, fading out. | Same layers. |
| **B5 hero hold** A6→A8 | CUT to low angle. Byakuya at 1/2 (107×211), x 37, feet y 300 (shoes at the bottom edge). R0 pair at 2× behind him: x −24 and 114, floor 284, tips about −26, so they are bigger than the frame. One R1 silhouette per side. Crane down: world y 0→−6 (1 px / 3 fr). Idle at 4 fps (wind). | On w50 "him", a 1×6 px `#ffffff` glint climbs each R0 edge, base→tip in 6 fr. At A7, the edges go `#e6eefc`→`#ffe1ed` in 2 fr and a left pink rim `#ebaecf` is added as a second drop-shadow. | Residual dust only. No shake: stillness before the break. | Steel shimmer: sine cluster 2.2/3.1/4.4 kHz with slow beating, −34. A "shing" on "him": noise sweep BP 1.5→6 kHz, 0.3 s, −26. | Img + filter drop-shadow. |
| **B6 fracture** A8→A9 | Same hero frame. | 2 fr before A8, 1 px cracks `#0b0f1c` with a `#ebaecf` leak spread from the tips. On A8, a 1-frame `#ffe1ed` flash fills the blade silhouettes only, not the full screen. | The dissolve front runs tip→base over 8 fr. Its edge is jagged (clip-path polygon, 4 px teeth, 3 px jitter per frame), not a straight inset. **Particles are born on the front**: particle i gets a random y_i inside its blade and spawns at A8 + (y_i − tip)/speed. Each is steel `#cbd6e8` for 2 fr, then a pink palette colour. It moves outward 1–2 px/fr and up .5, then curls into an orbit around (90,190) over 0.6 s. About 350 particles from R0. Shake 2 px × 2 fr on A8. | Shatter: white noise HP 2 kHz, 0.25 s exponential decay, −18. Then 30 random "tinks" (sine 3–7 kHz, 30 ms, −32) over 0.8 s. | Analytic, stateless positions (`random(seed)`). |
| **B7 stream** A9→A10 | CUT to the wide (B4 frame, final translate). R1–R7 dissolve near→far, i×0.07 s apart, using the same front logic. | Pink becomes the only light: a floor bounce dither `#3a2740` under the ring. Byakuya gets the pink rim; the steel rim goes off. | The stream is an elliptical vortex centred (90,182), rx 70–96, ry 20–42 by band, at .9–1.4 rad/s. Draw it on two canvases: sin θ < 0 behind Byakuya, ≥ 0 in front. Bands: far 1 px `#72496f`/`#b778aa`. Mid 2×1 `#b778aa`/`#ebaecf`. Near 3×1 with a 1 px `#ffe1ed` head. At most 900 particles. From w56 "tiny", 6–8 blade-fragment sprites at 1× (10×6) cross near the lens at 6–9 px/fr. No shake. | Swarm rustle: pink noise BP 3–6 kHz with a 10 Hz AM flutter, panned to follow the ring, −28. Continue into the w58 macro and fade out over 0.3 s. | Two PixelCanvas layers on either side of the Byakuya Img. |

**Handoff.** End state: the ring around Byakuya. The macro shot at w58 (Hill dim .32 + Trajectories showcase + blade-fragment) does not change.

**Timing guide change.** The Centerpiece guide asked for 0.9–1.3 s of room and a 1.5–2 s entrance. Room is now P 2.41 s / I 2.60 s (A1→A3), filled by silence and tremor rather than dead air, because the narration gaps are fixed. Entrance is P 1.92 s / I 1.84 s.

**Caption collisions.**
- Today the caption switches from 580 to 1450 px at `darkEnd`. That puts the lower caption (grid y ≈ 242–264) on the floor line, where the rows plant, the seams glow, the debris bursts and Byakuya's feet stand (258).
- Keep B1–B2 at the upper position (top 580 px, y ≈ 97). For B3–B7 use **top 1656 px (y ≈ 276–298)**, and switch exactly on the A2 cut.
- In B5/B6 the caption sits over the dark hakama hem and shoes, which is readable with the outline.
- Keep particles and fragment sprites out of the y 270–300 band. The ring's maximum y is 182+42 = 224, so it is clear. Keep blade-fragment paths at y < 260.
- I: "BANKAI." appears during the B2 freeze in the upper position, with no conflict.

**Implementation.**
- Everything fits in Remotion 2D: Img with `pixelated`, a world wrapper `translate` (grid px × sx), clip-path polygons, and PixelCanvas.
- PixelCanvas uses an alpha threshold, so use dither for half-tones, never alpha.
- Extend `ReleaseCues` to A1–A10. `BankaiEpisode` maps them from the words (P) or from `internalReveal` (I).
- Only the existing assets plus procedural pixels are used.
- SFX:
  - Local synthesis only (ffmpeg `aevalsrc`/`anoisesrc` or a Node script). No ElevenLabs, no other paid service.
  - `sound-design-plan.md` and `audio-cue-sheet.csv` must be revised by the sound designer / EP. The narration does not change.
  - Speech has priority: keep SFX above 250 Hz at least 20 dB below the voice.

**Riskiest 3:**
1. The B1 dither darkening plus the closing iris may read as noise at the 6× upscale. Fallback: 3 posterized horizontal bands.
2. In B6/B7, the front-born particles and the two-layer depth ring are the most complex code and can turn into confetti. Respect the size bands and the 900 cap.
3. In P, the R0 boom on "rise" and the shatter on "break" risk masking the voice. On top of that, the +3.397 s I shift (vs the EP's +0.9) makes every cue depend on the timeline it is mapped from.
