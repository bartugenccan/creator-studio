# Storyboard — CC-021

## B1 · Hook — "The price didn't change. The number on the pack did."
- Cue "price": PriceTag $4 lands on the pack in the middle region and holds (stable).
- Cue "number": the quantity line on the pack is the lime focus and ticks down once. The tag does not move.
- intent: hook_tag_hold, hook_qty_focus

## B2 · The pattern — "In a UK statistics office sample… usually held that month."
- Cue "UK statistics office": KineticCaption in the upper region, keyword "usually" in lime.
- Cue "2015 to 2017": SourceStamp strip in the lower region, claimId C1.
- Background: own pack ghosted at 20%. Optional clip (supermarket aisle, context only) behind it at low contrast.
- intent: pattern_stamp

## B3 · Illustrative math — "An illustrative pack… eleven percent more."
- At beat start: "ILLUSTRATIVE" label in the upper region, kept for the whole beat.
- Cue "400 grams becomes 360": PartOfWhole bar 360/400 in the middle region. The missing 10% segment is the lime focus. Proportions are drawn to true scale; no other visual technique is needed.
- Cue "each gram costs": DataCard per 100 g, $1.00 → $1.11. The final value in lime, counter runs once. The PartOfWhole bar dims.
- intent: math_part_whole, math_unit_price

## B4 · How statisticians see it — "Official statistics treat that as a price rise…"
- Cue "price rise": DepthHeadline stack layout "A PRICE RISE" in the middle region, 2 tiers.
- Cue "America's": label "US · BLS". Cue "Britain's": label "UK · ONS". Plain labels, no lime on them.
- SourceStamp strip in the lower region, C2 then C5.
- intent: stats_headline, stats_stamp

## B5 · Not inflation — "My read: one pack isn't inflation…"
- Brand colour ground. A small "MY READ" tag, then a KineticCaption in the middle region with "many prices" in lime.
- intent: read_caption

## B6 · Close — "So read the pack: price divided by quantity."
- The carrier pack returns. The PriceTag shows "$ ÷ g" with the "÷" in lime. Hold.
- Then the ~2 s closing signature (counted within the 50 s total).
- intent: close_formula
