# Third-party notices — `remotion/src/shared/fx/`

## video-shotcraft

- Source: https://github.com/Vincentwei1021/video-shotcraft
- Revision: `28c4648da7ad101cfdce7dd0576d646dca8dc439`
- Copyright 2026 Wei Yihao
- License: Apache License, Version 2.0 — full text in [LICENSE-video-shotcraft.txt](LICENSE-video-shotcraft.txt). The upstream repository has no NOTICE file.

### Derived files

| File | Upstream source (at the revision above) |
|---|---|
| `math.ts` | `demos/_fixtures/Polish.tsx` (velocity, hash), `assets/lib/helpers/motion.ts` (velocityAt, lagged), `demos/transition/print-texture-transitions/InkBleedReveal.tsx` (radius schedule), `demos/typography/marker-underline-title/MarkerUnderlineTitle.tsx` (stroke path), `demos/camera/depth-layer-moves/MultiplaneReal.tsx` (depth multipliers) |
| `SpeedBlur.tsx` | `demos/_fixtures/Polish.tsx` (SpeedBlur) |
| `texture.tsx` | `demos/_fixtures/Polish.tsx` (grainTile, Grain, Vignette) |
| `InkBleed.tsx` | `demos/transition/print-texture-transitions/InkBleedReveal.tsx` |
| `Marker.tsx` | `demos/typography/marker-underline-title/MarkerUnderlineTitle.tsx` |

### Changes made by Creator Studio (2026-12-01)

- Demo compositions turned into reusable, parametrised components (progress, origin, colour, thickness, seed props); timing is supplied by the caller from brand motion tokens.
- Frame-number schedules replaced by normalised progress (0..1); sizes scale to the composition.
- Removed: `dampedSettle`, overshoot ink drop, `EASE.overshoot` (channel rule: no bounce/elastic); shotcraft `bezier/EASE/ramp/mix/FONT` (existing equivalents used); `_fixtures` demo content (FakeDashboard, Brand, Look, Stage), `Backdrop`, demo text, data and colours.
- Ink-bleed: the radius wobble moved from the content radius to the ink-edge thickness (the reveal never retreats).
- Vignette colour must come from a brand token; no hard-coded colours.
- SVG filter ids sanitised from React `useId`.

Not used: talkcraft, chase-animations, Motion Workbench.
