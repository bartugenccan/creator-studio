"""Build the versioned Byakuya neck revision from the Anime in Bits pilot library.

This uses the pilot's existing Pillow sprite and panel workflow. The approved V3
inputs are read-only. Each output and QA plate goes to a new directory.
"""
import argparse
import sys
from pathlib import Path
from os.path import abspath

from PIL import Image, ImageChops, ImageDraw

HERE = Path(__file__).resolve()
sys.path.insert(0, str(HERE.parents[3] / 'experiments' / 'anime-explained-poc-01'))
from make_idle import BREATH, PHASE, SPEC, breathe, clean_alpha, warp
from make_v2_assets import BY_AT, BY_CROP, PANEL_A, panel_layer, surprised

HEAD_DROP = 7
BLADE_SHIFT = (-5, 4)
PORTRAIT_BOX = BY_CROP
N = Image.Resampling.NEAREST

def paint_profile(source, portrait=False):
    """Rebuild the neckline without moving the approved jaw and pose anchors."""
    result = source.copy()
    draw = ImageDraw.Draw(result)
    def poly(color, *points):
        draw.polygon(points, fill=color)
    def line(color, *points):
        draw.line(points, fill=color)

    ink = '#282131'
    robe = '#332d40'
    fold = '#45394d'
    deep = '#68576d'
    soft = '#aa99aa'
    ivory = '#eae0e4'

    # Clear the old exposed rectangle below the face. The new collar carries the silhouette.
    draw.rectangle((67, 63, 93, 75), fill=(0, 0, 0, 0))
    poly(ink, (57,83),(62,79),(66,75),(68,70),(71,68),(75,72),(79,75),
         (84,71),(88,65),(91,65),(95,70),(98,75),(104,79),(107,82),
         (103,88),(96,94),(90,104),(87,110),(73,108),(67,101),(62,91))
    poly(robe, (58,83),(65,79),(69,74),(72,71),(79,77),(86,71),(90,66),
         (93,69),(96,75),(103,80),(105,82),(101,87),(94,94),(89,103),
         (86,108),(75,107),(70,102),(65,93))
    poly(fold, (70,79),(75,82),(80,88),(84,86),(89,80),(93,78),(89,86),
         (85,91),(81,96),(77,92),(74,88))

    # Only the short wedge between jaw and collar is skin. Keep the original jaw itself.
    poly('#af776b', (68,62),(73,60),(78,58),(82,55),(85,56),(87,59),
         (89,62),(87,65),(84,69),(79,73),(75,73),(71,70),(69,67))
    poly('#dda58d', (69,62),(74,61),(79,58),(83,56),(85,58),(87,60),(88,62),
         (86,65),(83,68),(79,72),(75,72),(71,69),(70,65))
    poly('#cf927c', (69,62),(74,61),(78,59),(82,56),(84,57),(83,60),
         (79,61),(75,63),(71,64))
    poly('#f0b89e', (71,64),(75,63),(80,62),(83,60),(85,61),(83,65),
         (80,68),(77,70),(74,70),(72,68))
    line('#f7c8ab', (72,65),(73,67),(75,68))
    line('#c28b7d', (87,61),(86,63),(84,65))
    line('#986e65', (69,64),(70,67),(72,70))

    # The off-white lining crosses once. Keep the V angled for a three-quarter shoulder.
    poly(deep, (64,77),(67,73),(69,68),(70,67),(72,68),(74,71),(78,73),
         (82,70),(86,65),(89,63),(92,65),(93,70),(89,76),(84,80),(77,86),
         (74,83),(71,79),(68,77))
    poly('#beadb9', (66,76),(68,72),(70,68),(72,69),(74,72),(77,74),(79,74),
         (77,77),(74,77),(71,74),(69,74))
    line(ivory, (70,69),(71,70),(73,72),(76,74))
    poly('#c4b4c0', (88,65),(90,64),(92,66),(91,70),(88,74),(84,78),(80,81),
         (77,84),(75,82),(79,78),(83,74),(87,70))
    line('#eee3e7', (90,65),(89,68),(87,71),(84,74),(82,77),(79,79),(76,82))
    line('#f9eef0', (89,66),(88,68),(87,70))

    # The two thicker haori edges drape into the existing vertical body folds.
    poly('#78667d', (60,81),(63,78),(66,76),(68,78),(70,84),(73,89),(76,96),
         (77,101),(77,105),(76,112),(73,112),(74,105),(73,98),(69,91),(65,87),(61,85))
    poly('#b8a8b8', (61,81),(64,79),(66,78),(68,81),(70,86),(73,92),(75,98),
         (76,104),(75,111),(73,111),(74,104),(73,98),(70,93),(67,88),(64,85))
    line('#e4d7df', (64,80),(66,82),(68,86),(71,92),(73,98),(75,104),(74,110))
    poly('#88748b', (95,74),(98,76),(101,78),(101,82),(99,88),(96,94),(92,101),
         (91,104),(90,110),(88,112),(86,108),(87,102),(92,94),(95,86),(95,81))
    poly('#c4b2c3', (97,76),(99,78),(100,80),(99,85),(97,90),(94,96),(91,102),
         (89,109),(88,110),(88,106),(89,101),(92,95),(95,88),(97,82))
    line('#eee2e8', (98,79),(98,83),(96,89),(94,94),(91,100),(89,106))
    # Restore the haori's broad white panels below the collar and continue the original folds.
    poly('#beadbf', (57,86),(59,83),(62,83),(66,89),(68,95),(71,100),(72,106),
         (73,111),(71,111),(68,104),(64,102),(62,97),(59,93))
    poly('#ede2eb', (60,85),(62,84),(65,90),(67,96),(70,101),(71,107),(71,110),
         (69,107),(67,102),(63,101),(62,97),(61,92))
    line('#f6eef1', (62,87),(63,90),(64,94),(65,97),(68,101),(69,105))
    poly('#bda8be', (93,97),(95,93),(96,94),(94,99),(93,104),(92,108),(91,111),(90,111),(90,107),(91,104))
    if portrait:
        line('#fcf3ef', (89,66),(88,68))
        line('#f5cbb4', (72,65),(73,67))
    return result

def shorten_profile(sprite):
    """Lower the head and compress only the transition into the collar."""
    fixed = sprite.copy()
    width = fixed.width
    top, collar = 57, 77
    drop = HEAD_DROP
    fixed.paste((0,0,0,0), (0, 0, width, collar))
    fixed.paste(sprite.crop((0,0,width,top)), (0,drop))
    section = sprite.crop((0,top,width,collar))
    fixed.paste(section.resize((width,collar-top-drop),Image.Resampling.NEAREST), (0,top+drop))
    return fixed

def read(path):
    with Image.open(path) as image:
        return image.convert('RGBA')


def idle_frame(sprite, index):
    byakuya = SPEC['byakuya']
    frame = breathe(sprite, byakuya['split'], BREATH[index])
    for region in byakuya['warps']:
        frame = warp(frame, region['poly'], region['amp'] * PHASE[index],
                     region['fy'], region['fx'])
    return clean_alpha(frame)


def reaction_panel(original, pilot_pose, revised_pose):
    """Put the corrected reaction into the same panel over the existing backing."""
    sky, mask = panel_layer(PANEL_A, 3)
    old_crop = pilot_pose.crop(PORTRAIT_BOX)
    new_crop = revised_pose.crop(PORTRAIT_BOX)
    panel = original.copy()
    for y in range(old_crop.height):
        for x in range(old_crop.width):
            px, py = BY_AT[0] + x, BY_AT[1] + y
            old, new = old_crop.getpixel((x, y)), new_crop.getpixel((x, y))
            if old == new or not mask[px, py]:
                continue
            base = sky.getpixel((px, py))
            expected = old if old[3] else base
            if original.getpixel((px, py)) == expected:
                panel.putpixel((px, py), new if new[3] else base)
    return panel


def composite(base, layer, offset=(0, 0)):
    out = base.copy()
    out.alpha_composite(layer, offset)
    return out


def fit_panel(image, background, size):
    out = Image.new('RGBA', size, background)
    image = image.copy()
    image.thumbnail(size, N)
    return composite(out, image, ((size[0] - image.width) // 2,
                                  (size[1] - image.height) // 2))


def grid(items, tile, columns, path):
    rows = (len(items) + columns - 1) // columns
    tw, th = tile
    out = Image.new('RGB', (columns * (tw + 12) + 12, rows * (th + 33) + 12), '#151a28')
    d = ImageDraw.Draw(out)
    for i, (label, image) in enumerate(items):
        x, y = 12 + i % columns * (tw + 12), 12 + i // columns * (th + 33)
        d.text((x, y), label, fill='white')
        panel = fit_panel(image, '#354766', tile)
        out.paste(panel.convert('RGB'), (x, y + 21))
    out.save(path)


def phone_scene(hill, sprite):
    # V3's 1.4× sprite scale, foot anchor and frame, reduced to a 360px phone viewport.
    plate = hill.resize((1100, 1955), N).crop((10, 18, 1090, 1938))
    actor = sprite.resize((round(sprite.width * 1.4), round(sprite.height * 1.4)), N)
    return composite(plate, actor, (round(951 - 138 * 1.4), round(1398 - 411 * 1.4))).resize((360, 640), N)


def proof(output, original, revised, idles, old_close, new_close, portrait, hill):
    head_box = (38, 2, 135, 114)
    details = [('Pilot standing / 2x', original.crop(head_box).resize((194, 224), N)),
               ('Short-neck standing / 2x', revised.crop(head_box).resize((194, 224), N))]
    details.extend((f'Idle frame {i + 1} / native', im.crop(head_box))
                   for i, im in enumerate(idles))
    details.extend([
        ('Neutral portrait / native', portrait),
        ('Pilot throat shot / native', old_close.crop((0, 0, 180, 150))),
        ('Revised throat shot / native', new_close.crop((0, 0, 180, 150))),
    ])
    grid(details, (194, 224), 3, output / 'qa-native.png')

    grid([('Pilot idle / phone', phone_scene(hill, original)),
          ('Revised idle / phone', phone_scene(hill, idles[0])),
          ('Original throat / phone', old_close.resize((360, 640), N)),
          ('Revised throat / phone', new_close.resize((360, 640), N))],
         (360, 640), 2, output / 'qa-phone.png')

    grid([(f'Idle frame {i + 1} / phone crop', phone_scene(hill, im).crop((257, 255, 360, 421)))
          for i, im in enumerate(idles)] +
         [('Neutral portrait / phone', fit_panel(portrait, '#354766', (180, 210)).resize((180, 210), N))],
         (180, 210), 3, output / 'qa-idle-and-portrait-phone.png')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--media-root', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    forbidden = Path('D:/creator-studio-media').absolute()
    for path in (args.media_root, args.output):
        lexical = Path(abspath(path))
        if lexical == forbidden or forbidden in lexical.parents:
            parser.error('Creator Studio forbids use of D:/creator-studio-media.')
    media = args.media_root.resolve()
    output = args.output.resolve()
    if media == forbidden or forbidden in media.parents or output == forbidden or forbidden in output.parents:
        parser.error('Creator Studio forbids use of D:/creator-studio-media.')
    pilot = media / 'library' / 'anime-in-bits' / 'pilot'
    sprites = pilot / 'sprites'
    if output == pilot or pilot in output.parents or output in pilot.parents:
        parser.error('Choose a separate revision or proof directory.')

    source = read(sprites / 'byakuya.png')
    painted = paint_profile(source)
    standing = clean_alpha(shorten_profile(painted))
    idles = [idle_frame(standing, i) for i in range(4)]
    for i, revised in enumerate(idles):
        previous = read(sprites / 'idle' / f'byakuya_f{i}.png')
        # Collar work must leave footing, garment damage and cloth motion below the patch intact.
        unchanged = (0, 113, previous.width, previous.height)
        assert previous.crop(unchanged).tobytes() == revised.crop(unchanged).tobytes(), f'idle {i} changed below collar'
    assert all(im.crop((0, 399, 213, 422)).tobytes() == standing.crop((0, 399, 213, 422)).tobytes() for im in idles)

    neutral = clean_alpha(shorten_profile(paint_profile(source, portrait=True))).crop(PORTRAIT_BOX)
    old_reaction_pose = surprised(source.copy(), [])
    new_reaction_pose = clean_alpha(shorten_profile(paint_profile(old_reaction_pose, portrait=True)))
    old_panel = read(sprites / 'closeup' / 'cu-surprised.png')
    old_blade = read(sprites / 'closeup' / 'cu-blade.png')
    new_panel = reaction_panel(old_panel, old_reaction_pose, new_reaction_pose)
    blade = composite(Image.new('RGBA', old_blade.size), old_blade, BLADE_SHIFT)
    silhouette = Image.new('L', blade.size)
    silhouette.paste(new_reaction_pose.crop(PORTRAIT_BOX).getchannel('A'), BY_AT)
    assert ImageChops.multiply(blade.getchannel('A'), silhouette).getbbox() is None, 'blade overlaps Byakuya'
    assert ImageChops.difference(old_panel, new_panel).getbbox(alpha_only=False) is not None
    assert new_panel.crop((0, 152, 180, 320)).tobytes() == old_panel.crop((0, 152, 180, 320)).tobytes()

    output.mkdir(parents=True, exist_ok=False)
    standing.save(output / 'byakuya.png')
    for i, frame in enumerate(idles):
        frame.save(output / f'byakuya_f{i}.png')
    neutral.save(output / 'byakuya-portrait.png')
    new_panel.save(output / 'cu-surprised.png')
    blade.save(output / 'cu-blade.png')
    proof(output, source, standing, idles, composite(old_panel, old_blade),
          composite(new_panel, blade), neutral, read(pilot / 'sokyoku-background.png'))
    print(f'8 reusable assets and 3 QA plates written to {output}')


if __name__ == '__main__':
    main()
