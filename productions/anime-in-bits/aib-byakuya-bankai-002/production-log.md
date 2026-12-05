---
production: aib-byakuya-bankai-002
date: 2026-12-04
---

# Production log

| Session | Time recorded | Work | Actual external cost |
|---|---|---|---|
| Canon and script through asset review | Opened 17:37:41 TRT; checks finished around 18:36 TRT (~58 minutes elapsed through this checkpoint, including review and waiting) | G1 and start, Episode 58 source pass, scripted seven claims, ran two independent review roles, drafted atmospheric storyboard and pronunciation sample, corrected and registered Byakuya library derivatives, inspected native and phone QA | $0; 0 ElevenLabs credits; 0 PixelLab credits |

| Reuse or new asset | Status |
|---|---|
| Episode 58 release stills from the pilot | Reused for research proofing; supplemented with sampled episode frames for the drop, swords and impact. References never enter production media. |
| Pilot Byakuya pixels and idle algorithm | Reused as the basis for one revised standing sprite and four idle frames. Manual corrections: head lowered, exposed neck shortened, jaw and neck shading redrawn, collar folds rebuilt. |
| Pilot throat panel and blade | Reused as source of one revised reaction panel and one gap-preserving blade overlay. The neutral portrait is a separate transparent derivative. |
| Shikai Ichigo, Sōkyoku Hill, existing pixel FX and narration profile | Intended reuse in draft storyboard. The hill was used in the phone QA proof. The script has not reached G2. |
| New release pose, weapons, dark atmosphere and fragment effects | Specified in the draft storyboard; animation and episode media remain after the script gate. |

No synthesis request or publication activity. Stage 8 is the current checkpoint. The sample text is ready for the normal cost estimate and the later paid-call approval. No background music is planned.

The user approved the shorter Byakuya neck look after seeing the new comparison on 2026-12-04. Use the revised library art for applicable internal scenes.

## Script V2 editorial pass

Read the four-page Tuan Le PDF directly. Rescoped the narration to release, material, defense/offense, hand acceleration and payoff. Supplemented Episode 58 canon evidence and ran both required independent V2 script reviews with clean audits. Updated the storyboard, audition text and channel skill. The voice and art production gates are pending. Actual external cost for the revision: $0 and 0 credits. The independent review panel took approximately two minutes. Earlier editorial reading and writing time was not clocked separately.

## V3 production pass

- User approved the V2 script and storyboard with the Soul Society context and Episode 58 doubling refinement. G2 is bound to script.v3.md. Applied the Tuan Le principles documented in director-notes.md.
- The short audition used 137 estimated credits and returned 55 credits in the provider response header. After the listening approval, one full take used an 801-credit ceiling and returned 320 credits. Combined reported consumption 375 credits. No extra requests.
- Full take: 59.953938 s, 48 kHz PCM WAV, 134 canonical provider-aligned words, zero reported deviations. User approved the recording and G3 is bound to the WAV and alignment. Voice remains Flint, approved Multilingual v2 profile. No speed processing.
- The normal audio-post measured −14.81 LUFS and −1.5 dBTP. Peak-constrained loudness normalization left duration intact. In the edit, holds of 0.85 s and 0.45 s use measured silence at source 18.285 and 20.688 s.
- Reused pilot Shikai and Bankai Ichigo idles, the Sōkyoku art, the approved compact Byakuya and his four idles, separate neutral portrait, shared pixel canvas, and the existing timed caption style and font.
- New episode artwork: narrow point-down Senbonzakura with open guard, closed and open pixel right-hand pose, bevelled giant blade, sharp blade sliver, indigo ground and sink layers, and original controlled fragment paths. Manual corrections grounded the boots and near giant blades after the first proof and changed the dissolve into a hard-edged fracture.
- The earlier voice estimate invocation was rejected by automatic review before execution. The ceiling was calculated from the exact speech payload and the live checked rate. The full paid call ran once after separate explicit authorization.

- The first assembly exposed a landscape canvas and full-range encoding in the legacy FFmpeg renderer. The scoped Anime path now follows its vertical profile and outputs limited-range yuv420p. Cost & Culture keeps its existing short profile. The Anime profile allows the verified longer Shorts format, so this cut keeps its natural duration.
- Bound the final edit to 0.60 s added silence after the sinking and 0.45 s after the name. The initial 0.85 s hold combined with room already in the voice and exceeded the QC silence threshold. Both cuts remain within the same measured silent intervals.
- Final phone-scale proof caught a detached-looking katana in the earlier wide frame. Added the right arm’s sleeve and finger connection and held the post-drop shot empty-handed.
- Root and Remotion type checks passed. Targeted format and rendering test suites passed 27 of 27.

## Bankai release r2 (2026-12-04, Claude Code EP, after the Codex handoff)

- User request: fix the neck in close-ups, keep both characters and the pixel style, and make the release feel like the anime (progressive dark, sword sinks, silence, giant rows rising on both sides, scale/depth/camera/light, pink conversion, sound design).
- Direction: creative-director re-run on Opus/high via `cs route --escalate` (1/1). It appended "Bankai release r2" to director-notes.md. **Audit rejected that run.** The three flagged files (`byakuya-neck-r3.py`, `library.json`, `render-internal-reveal.ts`) were concurrent EP edits made during the run, not agent writes. This is the same root cause as the earlier quality-control rejection, where the user-supplied MP3 was copied in mid-run. Lesson: no EP writes while a sub-agent runs.
- Neck r3: shading-only change over r2 (jaw cast shadow along the jawline, darker nape, throat rim). Silhouette, collar and face unchanged. Library id `byakuya-neck-r3`, `pending_user_review`. Used only for the scaled release close-ups; idle frames stay r2.
- Picture: new `BankaiReleaseR2.tsx` behind the opt-in prop `release: 'r2'`. Without the prop, the existing preview and r1 internal copy reproduce unchanged. Cues A1–A10 are mapped from words (public) or the internal reveal. The dither darkening read as a grid at 6×, so the director's fallback was used: posterized bands plus a closing light pool. Captions move to 1656 px from the A2 cut.
- Sound: `make-release-sfx.ts` generates free ffmpeg synthesis from the same cues (grind/wind, hard cut to digital silence A1→A2 measured −91 dB, 40 Hz swell, row thuds, R0 boom, shimmer, shing, shatter + tinks, swarm rustle). No music, no paid service.
- Render: `render-internal-reveal.ts --rev r2` → `render/internal-review-bankai-r2.mp4` (internal only, PENDING RIGHTS REVIEW). r1 copy and public preview untouched.
- Open: sound-design-plan.md / audio-cue-sheet.csv still say "no SFX" (needs sound-designer pass or user decision); the public-narration r2 preview is not rendered yet; G4 not requested.

## 2026-12-05 · Pose-first pivot (Tier 2)
- User decision (open decision 34): pose-first limited animation is the default; Byakuya rig preparation stopped after R1 (R1 accepted, two non-blocking QA items in the rig spec). Rig, R1, masks, Rigby2D and tests kept.
- Request package `MEDIA_DIR/handoff/anime-in-bits/aib-byakuya-bankai-002-poses-r1/` from `pose-specs/aib-byakuya-bankai-002-poses-r1.json`: Byakuya b1 hold (right hand above the head, point down, canon C2), b2 release (sword not drawn), b3 open hand, b4 hand guide; Ichigo Bankai i1 stance, i2 anticipation, i3 leap, i4 recovery. No paid calls.
- Effort tracking: `pose-benchmark.md`. Next: normalise returned poses, register, `MotionClip` timing, blade-fragment macro, playback review.

## 2026-12-05 · Pose drafts 01 reviewed
- One generated sheet cropped into 8 poses (user QA-DRAFT). `poses.py normalize` (new subcommand): near-green key, islands, one scale 0.858 from b3 (Ichigo borrows it, one sheet), master palette, feet on one ground line. Nothing registered.
- Verdicts: b1 PASS, b2 PASS, b3 FIXABLE (guard), b4 REGENERATE; i1-i4 REGENERATE (Shikai-style robe, wrong or missing sword, front view).
- Blocking previews (draft only): `MEDIA_DIR/review/anime-in-bits/motion/pose-drafts-01/` byakuya-release-draft.mp4, ichigo-dodge-draft.mp4 + key strips. Falling sword cut from b1, not duplicated.
- Round 2 package `MEDIA_DIR/handoff/anime-in-bits/aib-byakuya-bankai-002-poses-r2/`: b2b and b3b in-betweens, b3 guard fix, b4, Ichigo i1-i4; Byakuya requests carry draft b2 as reference-2.

## 2026-12-05 · Round 2 poses + episode r3 internal render
- Delivered: Byakuya r2 (b2b, b3 with guard, b3b, b4), Ichigo Bankai r2 (i1-i4, closed coat, black Tensa Zangetsu with chain) and Ichigo Shikai s1-s4 (bandages, torn shoulder piece, Zangetsu with white wrap). All PASS visual QA; normalised with `pose-specs/aib-byakuya-bankai-002-episode-poses.json` (Shikai scale 0.340 and Bankai 0.353 from the hair-blob ratio, spec `scale` override in `poses.py`), palette 99.8-100 %.
- Registered as `pose` items `bankai-002-*` (15, incl. the b1 sword cut) with approval `pending_user_review`: episode r3 internal review only, not approved.
- Choreography: Ichigo in Shikai for the activation and the demonstrations, Bankai only from "Later". Byakuya never moves his hand except on "guides the blades with his hands". S3 used as the forward lunge (QA-NOTES), not as a backward dodge.
- `motion: 'r3'` (opt-in prop, older renders unchanged): `MotionR3.tsx` places poses by their ground anchor; falling sword cut with stepped gravity, sinking and ripple; lunges with afterimages, speed lines, impact frame and shake; procedural glint macro (crack, bevelled shard breaks off, glints, turns pink, petals) replaces the ambiguous blade fragment.
- `render-internal-reveal.ts --rev r3` → `MEDIA_DIR/.../render/internal-review-bankai-r3.mp4` (internal only, not publishable; r2 SFX bed reused because the release timing is unchanged). Public preview and G3 unchanged (checked by the script).

## 2026-12-05 · Script v4 (new hook), guide-gesture fix, dialogue mix
- User direction: new verbatim hook ("In most battles, dropping your weapon means surrender. / For Byakuya... it's a declaration of power."), brief silence, original "Bankai. Senbonzakura Kageyoshi.", then the unchanged explanation; payoff kept (user). `cs script reopen` → script-doctor and viewer-critic READY (0 CRITICAL/HIGH, MEDIUM context notes handled with on-screen tags) → G2 on `script.v4.md` (user) → stage 12.
- Voice: full single v4 take approved by the user (ceiling 320 credits incl. a ~40-credit hook audition). Blocked: `ANIME_IN_BITS_ELEVENLABS_VOICE_ID` is not in `.env`, and neither ElevenLabs voice ID present there matches the approved v3 take's binding (checked by hash, no value printed). No paid call made.
- Gesture: b4-hand-guide and the b3b in-between read as a salute (straight arm, joined fingers, palm down; our own r2 spec asked for that). One replacement requested: `handoff/.../aib-byakuya-bankai-002-poses-r3/` b4v2 (bent elbow, hand between chest and shoulder, palm sideways/up, relaxed separated fingers, wrist-led). Episode will cut b3 → b4v2 and drop b3b.
- Timing: `v4-timeline.ts` (minimum pauses after "surrender." and "Byakuya...", silence into the clip, no time-stretch; v3 cue indices kept for sections 3–6). Hook picture: Shikai confrontation with the tag, close-up on "For Byakuya...", the hand opens on "declaration", the sink under "of power.", the dialogue on the darkening and the rising rows. Checked on a silent scratch render with estimated hook timing.
- Mix (r4): dialogue 7 → 10 dB, SFX -4 dB under the announcement, limiter; loudness and true peak to be measured on the real take, listening by the user.
- 17:40 · b4v2 delivered and normalised (269×428, ground 117/420, palette 100 %, height 1.00): bent elbow, palm up, relaxed fingers; closer to frontal and darker robes than the r2 set, accepted for the gesture cut. Registered `bankai-002-byakuya-r3-b4v2-hand-guide` (pending_user_review, r4 internal only). User: no straight-arm pose anywhere → in v4 b2, b2b, b3b and b4 are not used (hand opens straight into b3; guide b3 → b4v2; recap b1 → b3). b1 (raised arm gripping the hilt, canon C2) kept and flagged to the user.
- Voice: user supplied a candidate ID. Free `cs voice check`: "David - Documentary" (professional) exists, but its hash does not reproduce the approved v3 take's binding → stopped before any paid call, `.env` unchanged (user instruction). API now reports multiplier 1 for eleven_multilingual_v2: estimates ~98 credits for the hook sample and ~640 for the full take, above the 320 ceiling.
- User clarification: the salute resemblance was only the blade-guiding gesture near the end. b2/b2b restored in the opening and the recap; b4v2 replaces b4/b3b in the guide close-up and the 2× wide shot (checked on the rendered sequence). b1 unchanged.
- Voice confirmed by the user: "David - Documentary" (`.env` ANIME_IN_BITS_ELEVENLABS_VOICE_ID, not committed), budget 800 credits. Hook audition `cs voice test` (estimate 98, header 39 credits): 8.73 s, natural pauses 0.42 s after "surrender." and "Byakuya..." (timeline extends them to 0.80/0.75 s). Internal listening preview with pauses and the dialogue: `MEDIA_DIR/review/anime-in-bits/aib-byakuya-bankai-002/hook-preview-v4-INTERNAL.m4a` (narration -14.9 LUFS, dialogue +11 dB = -14.0 LUFS, true peak -1.5 dBFS). Waiting for the user's listening approval.
- Voice correction: the "David - Documentary" ID (ppLq…) was the wrong voice; the user supplied `qAZH…`, whose binding hash reproduces the approved v3 take ("Flint"). `.env` updated locally (not committed). The ppLq hook preview (`hook-preview-v4-INTERNAL.m4a`) is obsolete.
- script.v4.md carried its CHANGELOG inside the spoken file (the dry run sent 1102 characters to TTS) → script.v5.md has the identical spoken text (637 characters), changelog moved to `CHANGELOG.md`. Both reviewers re-ran on v5 (READY, 2 MEDIUM each), synthesis updated, G2 approved by the user (v5, 7c9561a7…). No paid call was spent on the bad text.
- Paid ElevenLabs (budget 800, user-approved): ppLq audition 39 + qAZH v4 audition 39 + qAZH v5 audition 39 + full take 255 = 372 credits. v3 words/transcript/deviations moved to `revisions/narration-v3/`; new alignment 106 words, narration diff 0 deviations → G3 recorded by EP under the user's "yes, if the diff is clean".
- Internal r4 render (`render/internal-review-bankai-r4.mp4`, 1080×1920, 53.37 s, sha 61a3d873…): hook pauses after "surrender." 0.95 s and after "Byakuya..." 0.97 s, power → "Bankai." ≈ 1.6 s, dialogue +11 dB, SFX −4 dB under the announcement, limiter 0.84. Measured: whole −14.9 LUFS / TP −1.5 dBFS; hook −15.1, dialogue −13.7 (+1.4 LU over narration), explanation −15.0 LUFS. Visual QA on frames: confrontation + tag, b1 → b2 → b2b on "declaration", sink and darkening into the dialogue, rows, guide b3 → b4v2 and the 2× shot b4v2 (no b3b/b4 frame left), recap b1 → b2, payoff. Captions match v5. Listening approval by the user is pending. r3 render unchanged.
- 17:52 · User approved the r4 internal render after watching and listening ("Onaylıyorum gayet iyi"): hook delivery, pauses, dialogue level and the b4v2 guide gesture accepted.
- Library: the 16 bankai-002 poses moved from pending_user_review to approved_internal (user, 2026-12-05). Rights status unchanged (franchise artwork, review_required). Public preview: not now, the episode stays internal only (user).
