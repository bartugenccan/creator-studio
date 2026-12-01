# Uygulama istemi (üç motor için aynı)

> Bu metin üç ajana **kelimesi kelimesine aynı** gönderilir. Yalnız `{{ENGINE}}`, `{{DIR}}`, `{{OUT}}` ve `{{PASS}}` yer tutucuları değişir. Motor özgü kurulum notları `{{DIR}}/ENGINE_NOTES.md` dosyasındadır. `{{DIR}}` = `C:/Users/bartu/motion-bench-engines/<motor>/` (repo dışında; proje hook'u general-purpose ajanın repoya yazmasını engeller; kullanıcı kararı 2026-11-29); EP bunları kurulum duman testinden (smoke test) sonra yazar ve üçünü aynı ayrıntıda tutar.

---

You are implementing a 14-second vertical motion-graphics sequence in **{{ENGINE}}** for a controlled engine benchmark. Two other engines receive this exact prompt. Quality of the finished motion is what is judged.

Spec location (read-only): `C:/Users/bartu/Desktop/personal/creator-studio/experiments/motion-bench/spec/`. Your engine folder: `{{DIR}}` (outside the repo).

**Read first, in this order:**
1. `experiments/motion-bench/spec/choreography.md`: layout, layers, intent. Required.
2. `experiments/motion-bench/spec/timing.json`: every frame number and easing curve. Read it at runtime or build time; do not hard-code beat frames.
3. `experiments/motion-bench/spec/asset-pack.md`: the assets you may use. You may not use any other image, font or sound.
4. `{{DIR}}/ENGINE_NOTES.md`: how to install, preview and render in this engine on this machine.
5. From pass 2 on: every `experiments/motion-bench/spec/feedback-pass-*.md`, in number order. Their spec clarifications override `choreography.md`. Your engine's defect list is under its own heading. Your existing code in `{{DIR}}` is the starting point; render to `{{OUT}}` and keep earlier pass outputs.

**Rules:**
- Write only inside `{{DIR}}`. Do not write anywhere in the creator-studio repo (spec files are read-only); a guard script compares the repo before and after.
- Render output goes to `{{OUT}}`, silent video (no audio track). The EP muxes the shared `mix.wav`.
- Output: 1080×1920, 30 fps, exactly 420 frames, deterministic. Two renders must give identical frames.
- No network downloads except packages already declared in `{{DIR}}/package.json`. No global installs. No paid services. Do not install a browser.
- Copy assets from `D:\creator-studio\bench\motion-bench\assets\pack\` into your engine's static folder by copying, not converting. Fonts must be loaded and verified before the first frame (no fallback font in any frame).
- Brand rules in `choreography.md` are fixed (palette, one lime focus, lime never on Paper).
- If the spec is ambiguous or impossible in this engine, choose, and list the choice in `{{DIR}}/DEVIATIONS.md` with frame numbers.

**This pass: {{PASS}}**
- `pass-1-skeleton`: all layers placed, all beats firing at the right frames, linear or simple easing is acceptable. Goal: correct timing and layout.
- `pass-2-choreography`: the exact curves, anticipation/overshoot/settle, the z-swap, parallax, the B6 transformation as one continuous object, the counter.
- `pass-3-polish`: motion quality. Use whatever this engine does best (motion blur, springs, sub-pixel motion, path tools) where it improves the result, within ±1 frame / ±8 px of spec.

**When done, reply with:**
1. the render command you used and its wall time;
2. files changed (count);
3. what was hard in this engine, specifically;
4. anything from the spec you could not do;
5. frames you think the reviewer should look at.

Do not claim the video looks good; the reviewer judges from rendered frames.
