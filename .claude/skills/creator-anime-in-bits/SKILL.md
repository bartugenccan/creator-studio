---
name: creator-anime-in-bits
description: Produce or review an Anime in Bits English short-form anime explainer in Creator Studio. Apply the channel’s canon, retro pixel art, Japanese-name narration, rights, and QA practices through existing production stages.
---

# Anime in Bits

Read the [channel brief](../../../channels/anime-in-bits/CHANNEL.md) and [episode template](../../../channels/anime-in-bits/EPISODE_TEMPLATE.md). Use [produce](../produce/SKILL.md) for gates, role boundaries, artifacts, and handoffs. Use the [V3 recipe](../../../channels/anime-in-bits/WORKFLOW.md) to reproduce the internal pilot or when a new episode needs a similar beat.

1. Select one explanatory question anchored to a specific episode and arc. Build context, reveal, appearance, mechanics, demonstration, and takeaway with the shared [research](../story-research/SKILL.md), [scriptwriting](../scriptwriting/SKILL.md), and [script review](../script-review/SKILL.md) skills. Cite the source for each factual claim and distinguish interpretation. The generated master guides style. Episode frames and documented dialogue guide canon.
2. Lock forms, outfits, injuries, accessories, weapon details, and poses before animation. Inspect the [library](../../../channels/anime-in-bits/library.json) with `cs anime library --form <form_key>` before requesting any art. Reuse only matching arc, form, costume, weapon state and facing under their recorded rights; request only what the episode still needs (demand-driven, decision 36). Forms never stand in for each other, and a drawing is flipped only when its catalog allows mirroring. The pilot’s Ichigo and Byakuya assets are approved for internal review. Use the shared [media sourcing](../media-sourcing/SKILL.md) rules for publication clearance.
3. Preserve the approved master’s detail. Clean transparent edges on extracted sprites, make a pose specifically for any iconic action, and use controlled idle deformation where a held pose needs life. Use deterministic pixel effects and a fully covered form swap. Compare the contact sheet at native and phone scale. Use [creator-motion-system](../creator-motion-system/SKILL.md) and the registered channel compositions. Reuse the Ichigo scene’s effects and caption style for new episode compositions.
4. Use the [V3 voice profile](../../../channels/anime-in-bits/pronunciation.json) through `cs voice`. Keep narration continuous and selective aliases on the synthesis side. Audition the actual troublesome names in context. Record explicit listening approval before the full take. Review the free estimate, cap each authorized paid request, and check the receipt before any retry. Import the provider alignment as canonical `words.json`, review it against playback, and run the shared narration difference check.
5. Let the visual timeline follow speech. Add holds at measured quiet points without compressing or accelerating narration. Use [audio post](../audio-post/SKILL.md), preferably constant gain for a clean take, and keep background music absent by default. Treat third-party dialogue or SFX as separate rights-gated cues. The pilot’s anime shout goes only into the internal reproduction.
6. Use [video-quality-control](../video-quality-control/SKILL.md) for codec, levels, captions, boundaries, synchronization, and final checks. Add a canon check for the transformation and climax. Prepare platform metadata and safe frames from the cleared export. YouTube uses normal G4/G5 and private-first release. Reels upload and native music selection are manual unless a separately authorized workflow exists.

Routing: `anime-explainer` is an established format, so `cs route` keeps the shared stage agents on their routine tier. Reuse the approved pilot's compositions, effects, caption style and voice profile; do not regenerate them or call a stronger creative model unless the episode needs a new form of visual language (`cs route <agent> --new-format`). See [model routing](../../../docs/model-routing.md).

Pilot lessons worth carrying forward: use an opaque prior-form inset if a comparison helps, and a dedicated reveal pose and standoff for the iconic action. Keep authoring on the retained pixel grid. Match proof to the exact episode. Leave otherwise clear Japanese names alone. Preserve speech pauses when revising picture timing.

## Daily cadence

The channel publishes daily from the [content calendar](../../../channels/anime-in-bits/calendar.md). Build episodes with the episode template: `cs anime scaffold <id>`, then `episode-plan.json` with library IDs only, then `cs anime render <id>`. Reuse `pose-set` drawings before requesting new ones. Batch research, scripts, voice and pose requests by week, and keep gates per episode. External `ig-*` and `yt-*` skills give input for hooks, captions, titles and retention only, and never replace a stage or a gate. See [WORKFLOW § Daily cadence](../../../channels/anime-in-bits/WORKFLOW.md#daily-cadence).

## Character motion
Character action goes through [creator-character-motion](../creator-character-motion/SKILL.md), which picks the tier: Tier 1 master + idle + staging; **Tier 2 pose-first (default for action)**, complete poses drawn from the approved master and timed in `MotionClip`; Tier 3 articulated Rigby2D rig only when continuous motion or heavy reuse justifies it. Keep each character's motion profile (Byakuya restrained and ceremonial, Ichigo athletic and explosive). Moving a whole flattened sprite is only for camera-style moves, never for a dodge or a hand gesture.

## Short-form editorial reference

Adapt Tuan Le’s [5-Step Story System, pp. 1–4](../../../docs/references/tuanle-5-step-story-system.pdf) to the existing Anime in Bits cutscene format.

- Open with a visible break in expectation and a specific question. Put the character, setting, and object of interest in the opening frame. Let the image carry names or context that would crowd the spoken hook.
- Use concrete motion the viewer can picture with their eyes closed. Make each cut reveal a property, a consequence, or a change in the question. A deliberate silent hold earns its time when the image changes or anticipation builds.
- Build the explanation through cause and effect. Use one canon-checked encounter to prove how the ability works. Give the viewer intermediate answers and end with a short line that resolves the opening question and can be retold in one sentence.
