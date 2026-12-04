# {{pose_id}} · {{character}} ({{form}})

Attach `reference.png` (the approved master; each art pixel there is {{K}}x{{K}} image pixels). Draw the **same character** in a new full-body pose.

## Action
{{action}}

- **Body posture:** {{posture}}
- **Limbs:** {{limbs}}
- **Weapon:** {{weapon}}
- **Clothing and hair:** {{clothing}}
- **Camera:** {{camera}}
- **Motion purpose:** {{purpose}} Comes after: {{entry}}. Leads into: {{exit}}.

## Identity (must match the reference exactly)
{{identity}}

## Pixel-art rules (all of them matter)
- Same retro pixel-art style as the reference: each art pixel is a {{K}}x{{K}} block, hard pixel edges, no anti-aliasing, no gradients, no blur, no painterly texture.
- Same character scale as the reference: a standing pose would be about {{native_h}} art pixels tall. Do not zoom in or out. Crouching or airborne poses are shorter; that is expected.
- Only colours that appear in the reference, same light direction, same dark outline weight.
- Facing {{facing}}, like the reference, unless the action above says otherwise.
- Whole body inside the image with a clear margin on every side; nothing cropped. One character only.
- Flat pure green background (#00FF00) everywhere around the character. No ground, shadow, effects, speed lines, text or frame. The animation adds those.

Return one PNG named `{{pose_id}}.png` in the `generated` folder.
