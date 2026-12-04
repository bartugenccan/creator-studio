"""Shared Character Motion clips authored with the Rigby2D Python API (pinned v0.6.2).

Bone names follow Rigby AutoRig (hip, chest, head, upperarm/forearm/hand_<s>, thigh/shin/foot_<s>,
ik_hand_<s>, ik_foot_<s>), so the same file runs on every rig that AutoRig produced. Values are
relative to the setup pose, in skeleton units (y up). Side 'l' is the near side.
Clip timings come from the base motion (shōnen dodge: anticipation, snap, overshoot, settle);
character motion profiles rescale them at export (motion-profiles.json).
Run: rigby run <rig.rigby> --script shared_clips.py
"""
import rigby

def keys(anim, bone, channel, frames, curve='linear'):
    b = rigby.bone(bone)
    for t, v in frames:
        b.key(channel, v, t, anim, curve)

def fresh(name, duration):
    for a in rigby.animations():
        if a.name == name:
            raise SystemExit('animation exists: ' + name)
    rigby.add_animation(name, duration)
    return name

# idle: breath through the chest, a slow head settle; 2 s loop
a = fresh('idle', 2.0)
keys(a, 'chest', 'scale', [(0, (1, 1)), (1.0, (1, 1.025)), (2.0, (1, 1))], 'ease_in_out')
keys(a, 'head', 'rotate', [(0, 0), (1.0, 1.5), (2.0, 0)], 'ease_in_out')
keys(a, 'hip', 'translate', [(0, (0, 0)), (1.0, (0, -0.6)), (2.0, (0, 0))], 'ease_in_out')

# dodge: anticipation crouch -> snap back-step with lean -> overshoot -> settle -> recover
a = fresh('dodge', 1.0)
keys(a, 'hip', 'translate', [(0, (0, 0)), (0.10, (2, -6)), (0.22, (-14, -3)), (0.30, (-17, -5)),
                             (0.46, (-12, -3)), (1.0, (0, 0))], 'ease_out')
keys(a, 'chest', 'rotate', [(0, 0), (0.10, -7), (0.22, 18), (0.30, 23), (0.46, 12), (1.0, 0)], 'ease_out')
keys(a, 'head', 'rotate', [(0, 0), (0.10, -4), (0.22, 4), (0.30, 9), (0.46, 3), (1.0, 0)], 'ease_out')
keys(a, 'ik_foot_l', 'translate', [(0, (0, 0)), (0.10, (0, 0)), (0.16, (-10, 7)), (0.22, (-19, 0)),
                                   (0.70, (-19, 0)), (0.82, (-9, 5)), (0.90, (0, 0))], 'ease_out')
keys(a, 'ik_hand_l', 'translate', [(0, (0, 0)), (0.10, (-2, 4)), (0.22, (4, 24)), (0.30, (3, 27)),
                                   (0.46, (2, 22)), (1.0, (0, 0))], 'ease_out')
keys(a, 'ik_hand_r', 'translate', [(0, (0, 0)), (0.22, (-8, 18)), (0.46, (-6, 14)), (1.0, (0, 0))], 'ease_out')

# guide: restrained, ceremonial raise of the near hand, hold, then a slow return
a = fresh('guide', 2.4)
keys(a, 'ik_hand_l', 'translate', [(0, (0, 0)), (0.25, (-1, -2)), (0.95, (16, 34)), (1.6, (16, 34)),
                                   (2.4, (0, 0))], 'ease_in_out')
keys(a, 'hand_l', 'rotate', [(0, 0), (0.95, 0), (1.15, -14), (1.6, -14), (2.4, 0)], 'ease_in_out')
keys(a, 'chest', 'rotate', [(0, 0), (0.95, -3), (1.6, -3), (2.4, 0)], 'ease_in_out')
print('clips:', [x.name for x in rigby.animations()])
