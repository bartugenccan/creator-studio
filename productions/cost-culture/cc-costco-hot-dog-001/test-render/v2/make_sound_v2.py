"""V2 sound: reuses the V1 make_sound.py music bed and instruments (source run up to its SFX section; V1 file
unchanged), then places V2 SFX bound to the new picture events. Own synthesis only, no paid service.

    uv run --no-project --with numpy --with scipy python make_sound_v2.py <estimated-timeline.json> <outdir>
"""
import sys
from pathlib import Path

_src = (Path(__file__).resolve().parent.parent / "make_sound.py").read_text(encoding="utf-8")
_src = _src[: _src.index("# ---------- SFX ----------")]
exec(compile(_src, "make_sound.py", "exec"), globals())

FPS = 30
cues = []


def cue(name, when, sig, gain, pan=0.0, word=None):
    sfx.add(sig, when, gain, pan)
    cues.append({"sfx": name, "at": round(float(when), 3), "word_index": word, "gain": gain})


# S1 frozen price: tag lands, punch on $1.50, year counter ticks 1985 -> 2025
cue("tag-land", 0.12, thud(74, 0.18), 0.55, word=0)
cue("tag-click", 0.13, bell(2400, 0.25, 0.07), 0.08, word=0)
cue("price-punch", at(9), thud(90, 0.1), 0.35, word=9)
for j in range(14):
    cue("year-tick", at(11) + j * (1.1 / 14) * (1 + j / 30), bell(3200 - j * 40, 0.04, 0.02), 0.05, 0.3, 11)
cue("year-set", at(11) + 1.15, bell(1760, 0.5, 0.3), 0.07, 0.3, 11)
# S2 conveyor slides in, belt clanks
cue("to-factory", at(12) - 0.2, whoosh(0.45, 600, 5000), 0.24, word=12)
for j in range(8):
    cue("belt-clank", at(13) + j * 0.42, clank(), 0.06 + 0.006 * j, -0.6 + 0.17 * j, 13)
# S3 Why?
cue("why-hit", at(21), thud(52, 0.32), 0.6, word=21)
# S4 wipe up, coins fall off the cost bar
cue("wipe-up", at(22) - 0.05, swipe(), 0.14, 0.0, 22)
for j in range(3):
    cue("coin-drop", at(30) + 0.15 + j * 0.1, coin(), 0.12, -0.3 + 0.3 * j, 30)
cue("bar-shrink", at(30) + 0.2, whoosh(0.4, 300, 1800, False), 0.1, word=30)
# S5 grid pull-back, dive to membership tile
cue("grid-pull", at(43) - 0.05, whoosh(0.6, 400, 3000), 0.2, word=43)
cue("tile-lit", at(43) + 0.85, bell(1320, 0.3, 0.12), 0.06, 0.1, 44)
cue("tile-dive", at(53) - 0.4, whoosh(0.4, 900, 6000, False), 0.2, word=53)
# S6 document highlight
cue("doc-set", at(53) + 0.1, thud(110, 0.08), 0.28, word=53)
cue("highlight", at(59), swipe(), 0.16, 0.1, 59)
# S7 call slides up, combo lands on the shelf
cue("call-up", at(62) - 0.15, whoosh(0.4, 700, 4000), 0.16, word=62)
cue("shelf-land", at(70) + 0.55, thud(96, 0.1), 0.4, word=70)
# S8 my read: stamp, tag seats into the slot
cue("paper-wipe", at(79) - 0.3, swipe(), 0.12, -0.2, 79)
cue("stamp", at(79), thud(70, 0.16), 0.6, word=79)
cue("tag-slide", at(84), whoosh(0.5, 500, 3500), 0.16, 0.3, 84)
cue("slot-click", at(84) + 0.55, kachunk(), 0.3, word=84)
# S9 note card, digits start rolling
cue("note-in", at(93) - 0.05, whoosh(0.5, 400, 2500), 0.16, word=93)
cue("digit-roll", at(101), riser(2.6), 0.12, word=101)
# S10 lock on "refused", then "figure it out."
cue("lock-click", at(109), kachunk(), 0.5, word=109)
cue("lock-ring", at(109), bell(880, 1.2, 0.6), 0.08, word=109)
cue("figure-hit", at(114), thud(60, 0.2), 0.45, word=114)
# S11 the brief
cue("brief-reveal", at(117) - 0.05, whoosh(0.55, 350, 5000), 0.18, word=117)
cue("tag-header", at(119), thud(80, 0.14), 0.4, word=119)
cue("tag-fill-impact", t_hit, thud(46, 0.55), 0.85, word=120)
cue("tag-fill-ring", t_hit, bell(587, 2.2, 0.8), 0.1, word=120)
for j in range(4):
    cue("recap-row", at(121) + j * 0.2, bell(1600 + j * 200, 0.12, 0.05), 0.05, -0.3 + 0.2 * j, 121)
cue("brief-click", at(126), thud(120, 0.09), 0.45, word=126)
cue("close-whoosh", BODY - 0.25, whoosh(0.55, 350, 5000), 0.2)

_tail = (Path(__file__).resolve().parent.parent / "make_sound.py").read_text(encoding="utf-8")
_tail = _tail[_tail.index("# drop öncesi nefes"):]
_tail = _tail.replace('OUT / "sound-cues.json"', 'OUT / "sound-cues.v2.json"').replace('"kind": "test-render sound cues (estimated timeline)"', '"kind": "V2 test-render sound cues (estimated timeline)"')
exec(compile(_tail, "make_sound.py#tail", "exec"), globals())
