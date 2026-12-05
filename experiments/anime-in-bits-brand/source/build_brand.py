"""Build the Anime in Bits PNGs and editable SVGs using local assets."""

from base64 import b64encode
from html import escape
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont, ImageOps

SOURCE = Path(__file__).resolve().parent
KIT = SOURCE.parent
EXPORTS = KIT / "exports"
FONT = SOURCE / "fonts/SpaceGrotesk[wght].ttf"
ART = SOURCE / "banner-art.png"
INK, CREAM, EMBER, RUST, MIST = "#101426", "#FBF2DF", "#FFB56D", "#994218", "#C7D3ED"


def points(values):
    return list(zip(values[::2], values[1::2]))


def shape(outer, *holes):
    return points(outer), [points(hole) for hole in holes]


def rect(x, y, w, h):
    return shape((x, y, x+w, y, x+w, y+h, x, y+h))


# Original angular display lettering on a fourteen-unit cap height.
LETTERS = {
    "A": (12, shape((0,14, 0,4, 2,4, 2,2, 4,2, 4,0, 8,0, 8,2, 10,2, 10,4,
                     12,4, 12,14, 9,14, 9,10, 3,10, 3,14),
                    (3,7, 3,5, 5,5, 5,3, 7,3, 7,5, 9,5, 9,7))),
    "N": (12, shape((0,14, 0,0, 3,0, 3,2, 5,2, 5,4, 7,4, 7,6, 9,6, 9,0, 12,0,
                     12,14, 9,14, 9,12, 7,12, 7,10, 5,10, 5,8, 3,8, 3,14))),
    "I": (7, shape((0,0, 7,0, 7,3, 5,3, 5,11, 7,11, 7,14, 0,14, 0,11, 2,11, 2,3, 0,3))),
    "M": (14, shape((0,14, 0,0, 3,0, 3,2, 5,2, 5,4, 6,4, 6,6, 8,6, 8,4,
                     9,4, 9,2, 11,2, 11,0, 14,0, 14,14, 11,14, 11,7, 9,7, 9,10,
                     5,10, 5,7, 3,7, 3,14))),
    "E": (11, shape((0,0, 11,0, 11,3, 3,3, 3,5.5, 9,5.5, 9,8.5, 3,8.5, 3,11, 11,11, 11,14, 0,14))),
    "B": (12, shape((0,0, 10,0, 10,1, 11,1, 11,6, 10,6, 10,7, 12,7, 12,12, 11,12, 11,14, 0,14),
                    (3,3, 8,3, 8,5.5, 3,5.5), (3,8.5, 9,8.5, 9,11, 3,11))),
    "T": (12, shape((0,0, 12,0, 12,3, 7.5,3, 7.5,14, 4.5,14, 4.5,3, 0,3))),
    "S": (11, shape((2,0, 11,0, 11,3, 3,3, 3,5.5, 9,5.5, 9,6.5, 11,6.5,
                     11,12, 9,12, 9,14, 0,14, 0,11, 8,11, 8,8.5, 2,8.5, 2,7.5, 0,7.5, 0,2, 2,2))),
}


def transform(item, scale=1, x=0, y=0):
    outer, holes = item
    return ([(x+u*scale, y+v*scale) for u,v in outer],
            [[(x+u*scale, y+v*scale) for u,v in contour] for contour in holes])


def emblem(mark_color, accent):
    spark = shape((18,1, 20,1, 20,3, 22,3, 22,5, 20,5, 20,7, 18,7, 18,5, 16,5, 16,3, 18,3))
    return [(transform(LETTERS["A"][1], 1.24, 3, 5), mark_color), (spark, accent)]


def place(items, scale, x, y):
    return [(transform(item, scale, x, y), color) for item, color in items]


def wordmark(color, accent):
    items = emblem(color, accent)
    left = 32
    for word, scale, top, fill in [("ANIME",1,6.2,color), ("IN",0.66,8.55,accent), ("BITS",1,6.2,color)]:
        for letter in word:
            width, item = LETTERS[letter]
            items.append((transform(item, scale, left, top), fill))
            left += (width+2.3)*scale
        left += 4
    return items, left-4.3


def path_data(item):
    outer, holes = item
    return " ".join("M"+" L".join(f"{u:g},{v:g}" for u,v in contour)+" Z"
                    for contour in [outer, *holes])


def vector(items):
    return "\n".join(f'<path fill="{color}" fill-rule="evenodd" d="{path_data(item)}"/>'
                     for item,color in items)


def write_svg(name, width, height, title, content):
    head = f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">'
    (SOURCE/name).write_text(f'{head}\n<title>{escape(title)}</title>\n{content}\n</svg>\n', encoding="utf8")


def raster(items, canvas, scale=1, x=0, y=0):
    """Composite each color through its own mask so lettering counters stay clear."""
    for color in dict.fromkeys(color for _,color in items):
        mask = Image.new("L", canvas.size)
        draw = ImageDraw.Draw(mask)
        for item, fill in items:
            if fill != color:
                continue
            outer, holes = transform(item, scale, x, y)
            draw.polygon(outer, fill=255)
            for contour in holes:
                draw.polygon(contour, fill=0)
        canvas.paste(color, (0,0,*canvas.size), mask)


def render_logo(items, width, height, output_width):
    output_height = round(output_width*height/width)
    im = Image.new("RGBA", (output_width*2, output_height*2))
    raster(items, im, output_width*2/width)
    return im.resize((output_width,output_height), Image.Resampling.LANCZOS)


def font(size, weight):
    f = ImageFont.truetype(str(FONT), size)
    f.set_variation_by_axes([weight])
    return f


def outline_text(text, x, baseline, size, weight, color):
    """Outline the banner lettering so the SVG opens without a font install."""
    face = TTFont(FONT)
    glyphs = face.getGlyphSet(location={"wght":weight})
    cmap = face.getBestCmap()
    factor = size / face["head"].unitsPerEm
    f = font(size, weight)
    x -= f.getlength(text)/2
    paths = []
    for i, ch in enumerate(text):
        pen = SVGPathPen(glyphs)
        glyphs[cmap[ord(ch)]].draw(pen)
        start = f.getlength(text[:i+1]) - f.getlength(ch)
        if pen.getCommands():
            paths.append(f'<path transform="translate({x+start:.3f} {baseline}) scale({factor:.9f} {-factor:.9f})" d="{pen.getCommands()}"/>')
    return f'<g fill="{color}" aria-label="{escape(text)}">\n' + "\n".join(paths) + "\n</g>"


def logo_assets():
    for variant, color, accent in [("for-dark",CREAM,EMBER), ("for-light",INK,RUST)]:
        drawing, width = wordmark(color, accent)
        w = round(width+9)
        drawing = place(drawing, 1, 4, 3)
        write_svg(f"wordmark-{variant}.svg", w, 29, "Anime in Bits", vector(drawing))
        render_logo(drawing,w,29,1400).save(EXPORTS/f"wordmark-{variant}.png", optimize=True)
    mark = place(emblem(CREAM,EMBER), 3.15, 10, 13)
    avatar = [(rect(0,0,100,100),INK), *mark]
    write_svg("avatar.svg",100,100,"Anime in Bits profile emblem",vector(avatar))
    for platform,size in [("instagram",1080),("youtube",800)]:
        render_logo(avatar,100,100,size).convert("RGB").save(EXPORTS/f"{platform}-avatar.png",optimize=True)
    bug_tile = shape((11,19, 19,19, 19,11, 81,11, 81,19, 89,19, 89,81, 81,81, 81,89, 19,89, 19,81, 11,81))
    bug = [(bug_tile,INK), *mark]
    write_svg("watermark.svg",100,100,"Anime in Bits corner bug",vector(bug))
    render_logo(bug,100,100,150).save(EXPORTS/"watermark.png",optimize=True)
    favicon = render_logo(avatar,100,100,64)
    favicon.save(EXPORTS/"favicon.png",optimize=True)
    favicon.save(EXPORTS/"favicon.ico",sizes=[(16,16),(32,32),(48,48),(64,64)])


def make_banner():
    with Image.open(ART) as im:
        banner = ImageOps.fit(im.convert("RGB"),(2560,1440),Image.Resampling.NEAREST)
    wmark, width = wordmark(CREAM,EMBER)
    factor = 6.8
    lockup = place(wmark,factor,(2560-width*factor)/2,562)
    raster(lockup,banner)

    centered = [
        ("Big stories. Small pixels.",764,54,610,CREAM),
        ("Anime explained through pixel art",833,46,520,MIST),
    ]
    draw = ImageDraw.Draw(banner)
    for text, baseline, size, weight, color in centered:
        draw.text((1280,baseline),text,font=font(size,weight),fill=color,anchor="ms")
    banner.save(EXPORTS/"youtube-banner.png",optimize=True)

    image_uri = b64encode(ART.read_bytes()).decode()
    layer = f'<image x="0" y="0" width="2560" height="1440" preserveAspectRatio="xMidYMid slice" href="data:image/png;base64,{image_uri}"/>'
    content = [layer,vector(lockup)]
    content.extend(outline_text(text,1280,baseline,size,weight,color) for text,baseline,size,weight,color in centered)
    write_svg("youtube-banner.svg",2560,1440,"Anime in Bits YouTube banner","\n".join(content))
    return banner


def circle_avatar(size):
    avatar = Image.open(EXPORTS/"instagram-avatar.png").convert("RGB")
    avatar.thumbnail((size,size), Image.Resampling.LANCZOS)
    mask = Image.new("L",(size*3,size*3))
    ImageDraw.Draw(mask).ellipse((0,0,size*3-1,size*3-1),fill=255)
    avatar.putalpha(mask.resize((size,size),Image.Resampling.LANCZOS))
    return avatar


def previews(banner):
    dark, muted, paper, border = "#171D33", "#58647D", "#F7F3EB", "#E1DBCF"
    board = Image.new("RGB",(1440,590),paper)
    d = ImageDraw.Draw(board)
    d.text((52,42),"Anime in Bits",font=font(45,700),fill=INK)
    d.text((54,103),"Identity directions",font=font(23,520),fill=muted)
    concepts = [
        ("Ember Pixel","Stepped lettering and a compact emblem.","Pixel craft reads at avatar size."),
        ("Lore Window","A dialogue tile and editorial type.","Leans toward conversations and captions."),
        ("Afterimage","A motion streak and modern type.","Strong energy, lighter pixel character."),
    ]
    for i,(title,first,second) in enumerate(concepts):
        x = 52+i*452
        d.rounded_rectangle((x,166,x+432,545),radius=18,fill="#FFFCF6",outline=border,width=2)
        d.rounded_rectangle((x+16,182,x+416,415),radius=12,fill=INK)
        if i == 0:
            mark,w = wordmark(CREAM,EMBER)
            raster(mark,board,2.02,x+216-w*2.02/2,270)
            d.text((x+216,361),"RECOMMENDED",font=font(16,700),fill=EMBER,anchor="mm")
        elif i == 1:
            sx,sy = x+64,278
            d.line([(sx,sy-2),(sx+56,sy-2),(sx+56,sy+35),(sx+28,sy+35),
                    (sx+14,sy+47),(sx+14,sy+35),(sx,sy+35),(sx,sy-2)],fill="#88C3C9",width=5)
            for offset in (12,25,38):
                d.rectangle((sx+offset,sy+14,sx+offset+6,sy+20),fill="#88C3C9")
            d.text((x+142,294),"Anime in Bits",font=font(34,690),fill=CREAM,anchor="lm")
        else:
            for line, color in [(rect(0,0,33,6),"#8A9BFF"),(rect(9,12,35,6),"#B3BEFF"),
                                (rect(19,24,37,6),CREAM)]:
                raster([(line,color)],board,1,x+62,280)
            d.text((x+144,295),"Anime in Bits",font=font(34,690),fill=CREAM,anchor="lm")
        d.text((x+22,440),title,font=font(27,700),fill=INK)
        d.text((x+22,484),first,font=font(18,520),fill=muted)
        d.text((x+22,511),second,font=font(18,520),fill=muted)
    board.save(KIT/"directions.png",optimize=True)

    preview = Image.new("RGB",(1440,1225),paper)
    d = ImageDraw.Draw(preview)
    d.text((54,40),"Anime in Bits",font=font(47,700),fill=INK)
    d.text((56,100),"Ember Pixel",font=font(22,580),fill=muted)
    preview.paste(banner.resize((960,540),Image.Resampling.LANCZOS),(54,148))
    d.text((1048,156),"Profile crops",font=font(24,680),fill=INK)
    for i,(size,label) in enumerate([(160,"160 px"),(98,"98 px"),(32,"32 px")]):
        x,y = [(1054,211),(1246,240),(1291,405)][i]
        icon = circle_avatar(size)
        preview.paste(icon,(x,y),icon)
        d.text((x+size/2,y+size+17),label,font=font(17,500),fill=muted,anchor="mt")
    d.text((55,708),"Banner · mobile safe crop",font=font(24,690),fill=INK)
    safe = banner.crop((508,509,2052,931))
    safe.thumbnail((756,240),Image.Resampling.LANCZOS)
    preview.paste(safe,(54,750))
    d.text((846,708),"Wordmark variants",font=font(24,690),fill=INK)
    for i,(variant,background) in enumerate([("for-dark",dark),("for-light","#FFECD5")]):
        x,y = 846,750+i*111
        d.rounded_rectangle((x,y,1385,y+97),radius=12,fill=background)
        with Image.open(EXPORTS/f"wordmark-{variant}.png") as mark:
            mark.thumbnail((432,80),Image.Resampling.LANCZOS)
            preview.paste(mark,(x+(539-mark.width)//2,y+(97-mark.height)//2),mark)
    d.text((55,978),"Banner · wide desktop crop",font=font(24,690),fill=INK)
    wide = banner.crop((0,509,2560,931))
    wide.thumbnail((960,158),Image.Resampling.LANCZOS)
    preview.paste(wide,(54,1020))
    preview.save(KIT/"preview.png",optimize=True)


if __name__ == "__main__":
    EXPORTS.mkdir(exist_ok=True)
    logo_assets()
    previews(make_banner())
