"""Build S02–S03 pixel props and silent framing proofs from approved local plates."""
from argparse import ArgumentParser
from math import cos, pi, sin
from pathlib import Path
from random import Random

from PIL import Image, ImageDraw, ImageEnhance, ImageOps

N = Image.Resampling.NEAREST
SIZE = (180, 320)


def rgba(path):
    with Image.open(path) as image:
        return image.convert('RGBA')


def scaled(img, width, height):
    return img.resize((round(width), round(height)), N)


def solid_sword():
    # Episode 58: purple wrap, open rectangular guard, narrow blade held point down.
    im = Image.new('RGBA', (25, 151))
    d = ImageDraw.Draw(im)
    d.polygon([(9, 0), (14, 0), (16, 3), (16, 25), (8, 25), (8, 3)], fill='#171522')
    d.rectangle((10, 2, 14, 7), fill='#59505e')
    d.line([(10, 3), (14, 3)], fill='#a591a3')
    d.rectangle((10, 8, 14, 25), fill='#775d87')
    for y in range(9, 23, 4):
        d.line([(10, y + 1), (14, y)], fill='#c2a9c4')
        d.point((13, y + 2), fill='#47374e')
    d.polygon([(1, 24), (23, 24), (22, 35), (19, 42), (5, 42), (2, 35)], fill='#191a25')
    d.polygon([(3, 26), (21, 26), (20, 35), (18, 40), (6, 40), (4, 35)], fill='#716056')
    d.line([(3, 26), (21, 26), (20, 30)], fill='#b79b76')
    for box in [(5, 29, 9, 33), (14, 29, 19, 33), (7, 36, 10, 38), (14, 36, 17, 38)]:
        d.rectangle(box, fill=(0, 0, 0, 0))
    d.polygon([(10, 39), (15, 39), (15, 137), (13, 146), (11, 150), (9, 147), (9, 47)], fill='#141b2c')
    d.polygon([(10, 45), (13, 45), (13, 137), (11, 146), (10, 148)], fill='#a8afbf')
    d.line([(10, 49), (10, 145)], fill='#e0dfe8')
    d.rectangle((10, 40, 14, 45), fill='#8f7565')
    return im


def release_hand(opened):
    # Matching wrist anchor for the canonical right-hand grip and release insert.
    im = Image.new('RGBA',(52,86))
    d = ImageDraw.Draw(im)
    ink, shadow, skin, light = '#342837', '#a47169', '#dca189', '#f7c8a9'
    d.polygon([(6,84),(12,69),(18,57),(23,43),(25,31),(26,21),(31,18),
               (38,23),(40,33),(38,43),(35,52),(31,66),(27,77),(22,85)],fill=ink)
    d.polygon([(8,82),(14,68),(19,58),(25,43),(27,30),(28,23),(33,21),
               (37,25),(38,33),(36,41),(33,51),(29,65),(25,76),(20,83)],fill=skin)
    d.polygon([(15,80),(23,66),(26,55),(31,43),(36,34),(35,45),
               (30,60),(27,74),(20,83)],fill=shadow)
    d.polygon([(8,83),(13,70),(19,59),(24,48),(26,43),(23,58),(19,67),(15,77),(12,83)],fill=light)
    d.polygon([(19,55),(22,47),(25,39),(25,32),(28,27),(33,29),
               (35,35),(32,43),(31,51),(27,59),(23,61)],fill='#4b4356')
    d.polygon([(21,54),(23,48),(26,39),(26,33),(28,29),(32,30),
               (33,35),(30,42),(29,51),(26,57),(23,58)],fill='#a2a3b0')
    d.polygon([(22,53),(24,47),(27,38),(27,33),(29,31),(31,32),
               (31,37),(28,44),(27,52),(25,55)],fill='#e0dce1')
    d.line([(23,53),(24,49),(26,44),(28,38),(28,34)],fill='#f4ecea')
    if opened:
        digits=[[(27,30),(27,17),(31,10),(33,9),(34,11),(32,18),(31,26)],
                [(31,27),(33,14),(38,6),(41,6),(41,8),(37,15),(36,26)],
                [(35,28),(39,16),(45,10),(47,10),(48,12),(44,18),(41,29)],
                [(38,31),(43,22),(48,20),(50,21),(49,23),(45,25),(43,32)],
                [(26,35),(23,30),(20,29),(18,31),(20,34),(24,37)]]
        for shape in digits:
            d.polygon(shape,fill=skin,outline=ink)
        d.line([(28,21),(30,15),(32,11)],fill=light)
        d.line([(34,17),(37,11),(39,8)],fill=light)
        d.line([(41,18),(45,13)],fill=light)
    else:
        d.polygon([(26,24),(28,16),(33,12),(38,13),(42,15),(45,16),(49,20),
                   (49,24),(46,25),(49,28),(48,31),(44,32),(42,35),(37,35),
                   (33,31),(28,32),(25,28)],fill=ink)
        d.polygon([(27,24),(29,17),(34,14),(38,14),(43,17),(47,19),(47,22),
                   (43,22),(47,26),(47,29),(43,30),(41,33),(38,33),
                   (34,29),(29,30),(27,28)],fill=skin)
        d.line([(32,17),(35,16),(41,18),(45,20)],fill=light)
        d.line([(35,22),(40,22),(44,24),(46,26)],fill=shadow)
        d.line([(35,27),(40,26),(44,29)],fill=shadow)
        d.line([(27,26),(29,29),(33,27)],fill=light)
    return im


def great_blade():
    im = Image.new('RGBA', (45, 155))
    d = ImageDraw.Draw(im)
    d.polygon([(4,154),(4,54),(8,39),(13,26),(24,13),(42,1),(43,2),
               (37,16),(34,32),(32,49),(31,154)], fill='#151c2f')
    d.polygon([(6,154),(6,54),(10,39),(15,27),(26,13),(41,3),(35,18),
               (32,33),(30,49),(29,154)], fill='#3e4b65')
    for x in range(7,29):
        top = round(52 - (x - 7) * 1.62)
        c = (56+x, 69+x, 98+x, 255)
        d.line([(x,top),(x,154)],fill=c)
    d.polygon([(7,154),(7,55),(10,40),(15,28),(26,15),(41,3),(38,11),
               (31,17),(22,25),(16,35),(12,49),(11,154)], fill='#9aaac5')
    d.line([(7,153),(7,55),(10,40),(15,28),(26,15),(40,5)], fill='#dce2ec', width=1)
    d.polygon([(28,151),(28,61),(30,44),(33,30),(36,20),(35,33),(31,53),(30,151)], fill='#25304a')
    d.line([(12,55),(13,48),(16,38),(20,31)],fill='#bfc9dd')
    return im


def fragment():
    im = Image.new('RGBA', (10, 6))
    d = ImageDraw.Draw(im)
    d.polygon([(0,5),(2,2),(7,0),(9,0),(8,2),(5,4)], fill='#92618f')
    d.polygon([(1,4),(4,1),(9,0),(6,2)], fill='#fee1e9')
    d.line([(3,4),(6,3),(8,1)], fill='#d89bbd')
    return im


def grade(hill, night, crop=None):
    dark = (10, 16, 38)
    day = scaled(hill.crop(crop) if crop else hill, *SIZE).convert('RGB')
    toned = ImageEnhance.Color(day).enhance(.58 - night*.29)
    tone = Image.new('RGB', SIZE, dark)
    dimmed = Image.blend(toned, tone, night * .78)
    return dimmed.convert('RGBA')


def actor(base, by, foot=(91, 236), h=102, night=.66):
    sprite = scaled(by, by.width * h / by.height, h)
    slight_blue = Image.blend(sprite.convert('RGB'), Image.new('RGB', sprite.size, '#4e648e'), night*.19)
    slight_blue.putalpha(sprite.getchannel('A'))
    x, y = foot
    ImageDraw.Draw(base).ellipse((x-22,y-3,x+13,y+3), fill='#202436')
    base.alpha_composite(slight_blue, (x-round(138*h/by.height),y-round(411*h/by.height)))


def pit_closeup(hill, by, sword=None, sink=False, ring=True):
    base = grade(hill, .91 if sink else .47, (345,780,615,1260))
    # Crop at camera level after positioning the complete sprite. Boots stay on the ground.
    actor(base, by, foot=(106,233), h=352, night=.92 if sink else .57)
    d=ImageDraw.Draw(base)
    cx, cy = 84, 265
    if not ring:
        return base
    d.ellipse((cx-31,cy-7,cx+31,cy+6),fill='#192138',outline='#69718b')
    d.ellipse((cx-22,cy-5,cx+22,cy+4),outline='#aeb6d0')
    d.ellipse((cx-9,cy-3,cx+9,cy+2),fill='#141b2c')
    d.arc((cx-35,cy-8,cx+35,cy+8),185,334,fill='#3e4861')
    d.line([(cx-10,cy),(cx-5,cy-1),(cx-1,cy-1)], fill='#d5dae8')
    if sword is not None and not sink:
        scale = .89
        prop = scaled(sword, sword.width*scale, sword.height*scale)
        top = cy-71
        base.alpha_composite(prop.crop((0,0,prop.width,cy-top+1)),(cx-prop.width//2,top))
        ImageDraw.Draw(base).line([(cx-5,cy+1),(cx+5,cy+1)], fill='#acb5c9')
    return base


def rows(hill, by, blade, split=False):
    base = grade(hill, .98 if not split else .81, (263,551,677,1287))
    for y in range(239,268,9):
        ImageDraw.Draw(base).line([(32,y),(72,y-3),(107,y-3),(148,y)],fill='#394458')
    geometry = [(f,44+245*f*f,239+32*f*f) for f in (1,.86,.72,.60,.48,.36,.25,.14,.04)]
    for index in range(len(geometry)-1,-1,-1):
        f, height, ground = geometry[index]
        w = max(4, round(4+height*.29))
        left = round(7 + (1-f)**.83 * 68 - w*.64)
        right = SIZE[0]-left-w
        y = round(ground-height)
        d = ImageDraw.Draw(base)
        d.ellipse((left+w*.33,ground-3,left+w*.88,ground+2), fill='#202438')
        d.ellipse((right+w*.12,ground-3,right+w*.67,ground+2), fill='#202438')
        piece = scaled(blade,w,height)
        piece2 = ImageOps.mirror(piece)
        if split:
            # Hard, staggered fracture edges instead of translucent blade ghosts.
            if index >= 5:
                continue
            start = round(piece.height*(.29+.11*index))
            mask = piece.getchannel('A')
            cut = ImageDraw.Draw(mask)
            cut.polygon([(0,0),(piece.width,0),(piece.width,start+12),
                         (piece.width*.67,start-5),(piece.width*.4,start+8),(0,start-6)],fill=0)
            piece.putalpha(mask)
            piece2.putalpha(ImageOps.mirror(mask))
        base.alpha_composite(piece, (left,y))
        base.alpha_composite(piece2, (right,y))
    actor(base,by,foot=(94,250),h=106,night=.9)
    if split:
        petals(base)
    return base


def petals(base):
    lay = Image.new('RGBA',SIZE)
    d=ImageDraw.Draw(lay)
    rng=Random(58)
    shape=fragment()
    # Three separated ribbons. Preserve visible channels between them.
    for band in range(3):
        start=1.35+band*.45
        for i in range(52):
            angle=start+i*.078
            x=91+cos(angle)*(69+band*3)
            y=126+sin(angle)*21+band*26+cos(angle)*7
            x+=rng.uniform(-4,4); y+=rng.uniform(-2.9,2.9)
            leaf=scaled(shape,4+(i%5),2+(i%3))
            if cos(angle) < 0: leaf=ImageOps.mirror(leaf)
            lay.alpha_composite(leaf,(round(x),round(y)))
        for i in range(8):
            x=22+band*31+i*8
            y=110+band*22+int(8*sin(i/2))
            d.point((x,y), fill=(200,136,176,140))
    base.alpha_composite(lay)


def sheet(frames, out):
    canvas=Image.new('RGB',(752,1344),'#131a2a')
    d=ImageDraw.Draw(canvas)
    labels=('S02  |  Blade crosses the ground', 'S02  |  Hold as the hill darkens',
            'S03  |  Giant rows at full height', 'S03  |  Metal fragments become ribbons')
    for i,(label,frame) in enumerate(zip(labels,frames)):
        x=10+(i%2)*373
        y=8+(i//2)*668
        d.text((x,y),label,fill='#eadbe9')
        canvas.paste(scaled(frame,360,640).convert('RGB'),(x,y+20))
    canvas.save(out)


def main():
    p=ArgumentParser(description=__doc__)
    p.add_argument('--media-root', type=Path, required=True)
    p.add_argument('--output', type=Path, required=True)
    a=p.parse_args()
    library=a.media_root/'library'/'anime-in-bits'
    by=rgba(library/'revisions'/'byakuya-neck-r2'/'byakuya.png')
    hill=rgba(library/'pilot'/'sokyoku-background.png')
    a.output.mkdir(parents=True,exist_ok=False)
    sword=solid_sword()
    blade=great_blade()
    sword.save(a.output/'senbonzakura-point-down.png')
    blade.save(a.output/'giant-sword.png')
    release_hand(False).save(a.output/'release-right-hand-grip.png')
    release_hand(True).save(a.output/'release-right-hand-open.png')
    fragment().save(a.output/'blade-fragment.png')
    pit_closeup(hill,by,ring=False).save(a.output/'sink-day.png')
    pit_closeup(hill,by,sink=True,ring=False).save(a.output/'sink-indigo.png')
    grade(hill,.98,(263,551,677,1287)).save(a.output/'row-ground.png')
    frames=(pit_closeup(hill,by,sword),pit_closeup(hill,by,sword,sink=True),rows(hill,by,blade),rows(hill,by,blade,split=True))
    for index, image in enumerate(frames,1):
        image.save(a.output/f'keyframe-{index}.png')
    sheet(frames,a.output/'qa-release-phone.png')
    print(a.output/'qa-release-phone.png')


if __name__ == '__main__':
    main()
