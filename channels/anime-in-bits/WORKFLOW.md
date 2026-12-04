# Anime in Bits production workflow

The approved pilot is V3 of Ichigo’s first Bankai, Creator Studio production `aib-ichigo-first-bankai-001`. Its reviewed 57.749-second vertical master is under local media. V1 and V2 remain historical experiments. [Production record](../../productions/anime-in-bits/aib-ichigo-first-bankai-001/pilot-review.json)

## How the approved pilot was made

| Step | What happened and what to carry forward |
|---|---|
| 1. Topic and episode | The pilot explains Ichigo’s combat reveal of Tensa Zangetsu on Sōkyoku Hill against Byakuya, scoped to the Soul Society rescue arc and BLEACH episode 58. The short should show why the compact Bankai matters. |
| 2. Canon discovery | Consult the licensed episode when available and record edition and timestamps. This pilot used episode stills hosted by a fan wiki and its synopsis. Manga chapter 162 was identified as supporting material but its pages were unavailable in the recorded pass. |
| 3. Reference frames | Claude inspected eight episode 58 frames. The local set includes `Ep58IchigoPreparesActivate.png`, `Ep58IchigoExertsReiatsu.png`, `Ep58IchigoRevealsBankai.png`, `Ep58ByakuyaRefusesBelieve.png` and `Ep58BladeToTheNeck.png`. Use `MEDIA_DIR/research-refs/anime-explained-poc-01/frames/` for internal QA. |
| 4. Style master | The input pack supplied generated pixel artwork and `references/master-reference.png`. The master was approved as a style reference. Its generation prompt and provider were not recorded. Keep the approved detail, palette, silhouettes, and separate opaque backups. |
| 5. Design check | Compare the Shikai and Bankai designs, the fight injuries, the pommel chain, tsuba, weapon silhouette, coat, hair and scarf against the episode. Byakuya has empty hands and no scarf at this point in the sequence. The manji guard shape relies on the canon brief where the stills are inconclusive. |
| 6. Extract sprites | `prepare_sprites.py` processed the pack’s `draft-sprites/`. It removed background/fringe, small disconnected pixels and pinholes. Inspect alpha edges against light and dark, including blade tips and cloth. |
| 7. Correct canon | V1 corrections included the chain, guard, cheek and scarf. `make_v2_assets.py` reworked the damaged Shikai top into visible bandaging and improved neck and facial details. It retained the source pixel detail and baselines. |
| 8. Pose | V2 used rigged pieces, masked recomposition and local repaint for a four-frame release and a blade-to-throat stance with fixed feet. A dedicated portrait cut placed the blade at the throat. Scene orientation is an editorial reconstruction, with Ichigo left and Byakuya right. |
| 9. Idle | `make_idle.py` used a one-pixel breathing offset and region-specific cloth warp with fixed footing. The V3 render used the approved V2 sprite library, including 4-frame idles and 2-frame standoff idle. |
| 10. Environment | The supplied `assets/sokyoku-background.png` was the pixel-art backdrop. Keep environment lighting and anchors stable across poses, and record stylization explicitly. |
| 11. Effects | [fxPixel.tsx](../../remotion/src/anime-in-bits/fxPixel.tsx) implements the pixel-grid pillar, opaque dust, rings and speed cues. Swap behind the dust. The only afterimage in the approved cut is the Bankai speed cue. |
| 12. Script | Use [the exact V3 script](../../productions/anime-in-bits/aib-ichigo-first-bankai-001/script.v3.md). V1’s sword-size hook was too narrow. V3 includes context, form, compact power and speed, Byakuya’s disbelief and the demonstration. “First” refers to the combat reveal. |
| 13. Japanese names | The V2 dictionary attempt returned 401. V3 kept canonical display names and reduced spoken substitutions to `Bankai → Bahnkai` and `Kuchiki → Koochiki`, established through listening tests. |
| 14. Narration | The approved alternate voice used Multilingual v2 at speed 1.05, stability 0.45, similarity 0.75, style 0 and speaker boost on. The final take took one 642-character timestamped request after explicit test and cost approval. The synthesis file is 49.226 seconds. The channel now uses the shared CLI and a separate voice environment key. |
| 15. Alignment and cuts | `make_props_v3.mjs` mapped provider characters back to 101 canonical words. It inserted holds at source 10.933 s and 43.467 s inside measured quiet gaps, keeping contiguous source ranges. V3 uses neither `atempo` nor a Remotion playback-rate override. |
| 16. Storyboard | Use [the default beats](EPISODE_TEMPLATE.md). The pilot went from a wide standoff to release, transformation, inset and detail labels, speed cues, appearance at the throat, a dedicated split close-up and the take-away card. |
| 17. Composition | [PocV2.tsx](../../remotion/src/anime-in-bits/PocV2.tsx) holds the approved animated scene. V3 supplied explicit cue indices and a timestamp-derived edit. The historical components resolve to the same scene code. The official visual composition is silent; the internal composition alone mixes the original pilot audio. |
| 18. Sound cues | The supplied two-second original “Bankai!” begins at 12.733 s in the output. Its word onset is approximately 0.439 s into the clip, so the release peaks on the shout. Retain this audio for internal review only. Future releases use an approved replacement or omit the cue. |
| 19. Captions | Canonical words were timed to the same cut list as audio. Burned pixel-style text moves to a safe position in the throat close-up and retains diacritics. |
| 20. Render and mix | Remotion 4.0.547 rendered 1080×1920 at 30 fps, H.264 CRF 16, yuv420p and BT.709. FFmpeg converted source takes to 48 kHz stereo and mastered the final mix with constant +4.9 dB, AAC 320 kb/s target, faststart and a copied video stream. No background bed. |
| 21. QA | Sixteen decoded final frames covered all eight scenes. The throat cut is 47.467 s. The three sampled narration ranges and shout matched their source waveform at native speed. There were no black intervals of 0.1 s or longer. Integrated loudness was −17.2 LUFS and true peak −1.8 dBTP. The original V1, V2 and master hashes were checked. |
| 22. Delivery | V3 was approved for internal creative review. The record has no upload or G4/G5 entries. A cleared version must use the standard QC, caption/thumbnail and export steps, then prepare YouTube and Reels metadata without reusing the restricted clip by default. |
| 23. Credits | No PixelLab credits were used in the recorded pilot. ElevenLabs headers report 94 for V1, 94 for V2 audition and 300 for V2 full. V3 auditions report 63, 53, 53, 53 and 34. V3 full reported 257. These are response-header observations. |

### Lessons from rejected approaches

- Generated art is style evidence. A wrong guard, missing injuries, wrong costume, or another arc’s form requires source verification and a sprite correction.
- A rotated idle rarely reads as a release or iconic standoff. Preserve the draft’s detail, use a dedicated pose and crop, and reserve small deformation for breathing and cloth. Do not reduce the master into a coarse palette for its own sake.
- Keep the occluding burst opaque through the form switch. V1’s transparent comparison could read as a residual Shikai ghost. V3’s inset keeps comparison clear of the live pose. Block-pixel effects fit the master better than smooth vector rings.
- V2’s 1.55× fit turned 60.09 seconds of speech into 38.77 seconds before timeline edits. It made the close-up sentence sound rushed despite pitch preservation. V3 keeps normal speech, uses few aliases, and inserts story holds instead.
- All earlier audition voices/settings are historical. A new voice, script, pronunciation change, or settings change needs a relevant audition and listening approval. Do not publish an internal clip simply because the V3 look was approved.

## Reproduce the internal V3 cut

Dependencies are Node 24+, the locked Remotion project and Chrome Headless Shell, FFmpeg and ffprobe on PATH, and the OFL Press Start 2P font at `remotion/public/fonts/pressstart2p/PressStart2P-Regular.ttf`. Optional original sprite rebuilds use Python 3.14 and Pillow. No API or paid service is needed for reproduction.

```powershell
$env:MEDIA_DIR = 'D:/creator-studio'
npm run cs -- anime library
npm run cs -- anime render-pilot --dry-run
npm run cs -- anime render-pilot
```

The dry run checks the original assets, alignment, props, font, and video hashes from [the library](library.json) and [the review record](../../productions/anime-in-bits/aib-ichigo-first-bankai-001/pilot-review.json). The full command stages the verified local PNGs, narrator audio, and original clip in a temporary public directory, uses the registered internal composition, and writes `MEDIA_DIR/productions/anime-in-bits/aib-ichigo-first-bankai-001/render/internal-reproduction-v3.mp4`. The first integration run reproduced the approved V3 SHA-256 exactly. The approved master remains a separate file. On another machine, verify the local browser, encoder and font versions before comparing hashes.

Historical reconstruction, if needed, uses the archived scripts from the repository root. Use a separate local copy of the pack before rebuilding sprites:

```powershell
py -X utf8 experiments/anime-explained-poc-01/prepare_sprites.py
py -X utf8 experiments/anime-explained-poc-01/make_v2_assets.py
node experiments/anime-explained-poc-01/make_props_v3.mjs
node experiments/anime-explained-poc-01/render-v2.mjs video --v3
```

The historical asset scripts expect the original D: pack and coordinates. V1 also used `make_idle.py`, `make_extras.py`, `make_props.mjs` and `render.mjs`. V2 has its own props generator and render mode. Keep existing speech and episode media under local media. The recorded pilot’s reports, approved masters, and earlier versions remain in `MEDIA_DIR/inbox/anime-explained-poc-01/work/`.

## Produce the next episode with the normal Creator Studio stages

Characters that act (dodge, sword release, hand guide) use the Character Motion System ([docs/character-motion.md § Animation tiers](../../docs/character-motion.md#animation-tiers), skill `creator-character-motion`). Default is **Tier 2 pose-first**: write `pose-specs/<id>.json` (template [POSE_REQUEST_TEMPLATE.md](POSE_REQUEST_TEMPLATE.md)), build the request package with `assets/rig/poses.py request` into `MEDIA_DIR/handoff/anime-in-bits/<id>/`, generate complete poses from the approved master (one conversation per character, no paid calls), normalise and register them, then time them in `MotionClip` with anticipation, follow-through, smear and impact frames. Tier 1 (master + idle + staging) covers non-action shots. Tier 3 (layered art → Rigby2D → PNG drawings) only with a stated reason. Do not drag flattened sprites for body motion.

1. Create or select the vault idea. Use the shared research, claims, script reviews and G2. Reference library assets by ID, with per-episode approval and clearance. Keep separate source records for new forms and motions.
2. At stage 12 place a short `pronunciation-test.txt` in the production directory. Use `cs voice check --channel anime-in-bits` and dry-run `cs voice test <id>`. Run the same command with `--confirm --max-credits <approved ceiling>` only with explicit cost authorization. After the user listens and approves, use `cs voice approve-test <id>`. Dry-run `cs voice generate <id>`, then confirm one take with a separately authorized cap. The channel reads the separately configured `ANIME_IN_BITS_ELEVENLABS_VOICE_ID`; it never falls back to the Cost & Culture voice. An optional dedicated API key uses `ANIME_IN_BITS_ELEVENLABS_API_KEY`.
3. At stage 13 run `cs voice align <id>` then `cs narration-diff <id>`. Review playback and canonical spelling, then request G3. If a local take replaced the provider take, use the existing transcription and G3 flow instead.
4. Create chapter-specific Remotion visuals under `remotion/src/productions/<id>`. Reuse the channel’s FX and word-cue patterns. Reference the resulting silent visual clips as `own` from production-local `motion/` with rights evidence. Follow the normal [edit plan](../../docs/edit-plan.md); use `cs pauses snap` for measured holds and `cs captions` for timed captions. For a separate caption sequence, set `overlay-plan.json` `burn_captions: true` and use `cs motion render <id> --composition AIBCaptionOverlay` with the ordinary overlay plan. Avoid double captions on clips that already include them.
5. Keep `music` absent by default. Every Anime in Bits audio cue requires a matching manifest row with the verified file hash, user-approved source time range and explicit clearance evidence. Run `cs manifest validate`, `cs audio-post`, `cs render`, and `cs qc` at their existing stages. Inspect representative frames and source timing and obtain normal G4 before export. Use the standard YouTube package, user-only G5 and private-first rules. Reels are delivered as a cleared vertical asset with copy for the user’s native publishing tools.

### Next planned topic

```powershell
npm run cs -- idea new --id aib-byakuya-bankai-002 --title "Byakuya’s Bankai: Senbonzakura Kageyoshi Explained" --channel anime-in-bits --format anime-explainer
```

This creates an inbox note. After evaluation and explicit G1, the user's separate start action is `npm run cs -- start aib-byakuya-bankai-002`.
