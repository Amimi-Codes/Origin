"""Draws the builder's pixel icons: icons.png, ../../icons.js and marks.ttf.

  python3 make.py            needs Pillow, numpy, fonttools

Two sources, both free to reuse:
- Noto Color Emoji (SIL Open Font License), shrunk to 32 px with few colours and
  a dark outline. NOTO = path to NotoColorEmoji.ttf
- Dungeon Crawl Stone Soup tiles (CC0), github.com/crawl/tiles. TILES = its
  releases/Nov-2015 folder
"""
import os
import numpy as np
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from PIL import Image, ImageDraw, ImageEnhance, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
NOTO = ImageFont.truetype(os.environ.get("NOTO", "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"), 109)
TILES = os.environ.get("TILES", "/home/user/crawl/tiles/releases/Nov-2015")
SIZE, GAP, WIDE, INK = 32, 2, 16, (26, 14, 18, 255)

EMOJI = "🕸 🧰 🛡 ⚔ 👁 💢 🌲 ⚡ 💨 🐺 🐆 💪 🔥 🎶 ✨ 🎓 🃏 🎵 📚 ⚖ ☀ 💫 🕊 🌿 🦉 🐻 🐾 🌱 🌪 💚 🧠 🎯 🗡 👊 🌀 🍂 💥 🤸 🧗 🔆 🧘 🙌 🐎 🦁 🌟 🧭 🏹 🌄 🌫 🎲 🔮 🪙 📜 🌙 🤝 📖 🕯 🧍 🤜 ❄ 🧪 ☠ 💀 🌩 🔨 🌈 🚫 🪓 🔔 🥋 🗝 🎭 🎻 🌾 🏕 💰 👑 ⚓ 🪶 🎖 🥾 ⌛ ⏱ 🎒".split()
W, A, U = "item/weapon", "item/armour", "UNUSED/weapons"
TILE = {
    # emoji with a better fit in the tiles
    "🗼": f"{A}/headgear/helmet5", "🔰": f"{A}/shields/shield3", "🥊": f"{A}/glove4", "🎩": f"{A}/headgear/hat3",
    "🔇": "item/misc/misc_horn", "🔋": "item/potion/ruby", "🔁": "item/misc/misc_crystal", "🔯": "item/misc/runes/rune_gloorx_vloq",
    "🏃": f"{A}/boots3_stripe", "📈": "item/potion/golden", "☯": "item/misc/misc_orb",
    "😡": f"{A}/headgear/helmet4", "🤫": f"{A}/artefact/urand_thief",
    # weapons and armour
    "Club": f"{W}/club", "Dagger": f"{W}/dagger", "Greatclub": f"{W}/giant_club", "Handaxe": f"{W}/hand_axe1", "Javelin": f"{W}/spear2",
    "Light Hammer": f"{U}/hammer1", "Mace": f"{W}/mace_large1", "Quarterstaff": f"{W}/quarterstaff", "Sickle": f"{W}/scythe1", "Spear": f"{W}/spear1",
    "Dart": "UNUSED/weapons/dagger6", "Light Crossbow": f"{W}/ranged/hand_crossbow", "Shortbow": f"{W}/ranged/shortbow1", "Sling": f"{W}/ranged/sling1",
    "Battleaxe": f"{U}/battle_axe4", "Flail": f"{W}/flail1", "Glaive": f"{U}/bardiche4", "Greataxe": f"{U}/executioner_axe4", "Greatsword": f"{W}/greatsword1",
    "Halberd": f"{U}/halberd4", "Lance": f"{U}/spear5", "Longsword": f"{W}/long_sword1", "Maul": f"{U}/hammer2", "Morningstar": f"{W}/morningstar1",
    "Pike": f"{U}/spear4", "Rapier": f"{W}/rapier1", "Scimitar": f"{W}/scimitar1", "Shortsword": f"{W}/short_sword1", "Trident": f"{U}/spear7",
    "Warhammer": f"{U}/hammer3", "War Pick": f"{U}/war_axe4", "Whip": f"{W}/bullwhip", "Hand Crossbow": f"{W}/ranged/hand_crossbow2",
    "Heavy Crossbow": f"{W}/ranged/arbalest1", "Longbow": f"{W}/ranged/longbow1", "Unarmed Strike": f"{A}/glove1",
    "No armor": f"{A}/robe1", "Padded Armor": f"{A}/robe2", "Leather Armor": f"{A}/leather_armour1", "Studded Leather": f"{A}/artefact/urand_lear",
    "Hide Armor": f"{A}/animal_skin1", "Chain Shirt": f"{A}/ring_mail1", "Scale Mail": f"{A}/scale_mail1", "Breastplate": f"{A}/artefact/urand_dragon_king",
    "Half Plate": f"{A}/scale_mail2", "Ring Mail": f"{A}/ring_mail2", "Chain Mail": f"{A}/ring_mail3", "Splint Armor": f"{A}/artefact/urand_ignorance",
    "Plate Armor": f"{A}/plate1", "Shield": f"{A}/shields/shield1", "Gold": "item/gold/25",
}


def lute():
    im = Image.new("RGBA", (320, 320))
    d = ImageDraw.Draw(im)
    d.ellipse((10, 120, 190, 300), fill="#8a4a1e")
    d.polygon([(40, 140), (170, 270), (225, 118), (200, 92)], fill="#8a4a1e")
    d.ellipse((28, 138, 174, 284), fill="#e0a050")
    d.polygon([(58, 150), (162, 254), (212, 112), (204, 104)], fill="#e0a050")
    d.ellipse((90, 170, 142, 222), fill="#4a2210")
    d.line((110, 206, 262, 54), fill="#5a2c12", width=26)
    d.line((262, 54, 300, 96), fill="#5a2c12", width=28)
    d.line((62, 226, 92, 256), fill="#5a2c12", width=16)
    for k in (-7, 7):
        d.line((78 + k, 240 + k, 258 + k, 60 + k), fill="#fff3d0", width=5)
    for k in range(3):
        d.line((266 + k * 14, 62 + k * 14, 284 + k * 14, 44 + k * 14), fill="#f3c26b", width=9)
    return im


def anvil():
    im = Image.new("RGBA", (320, 320))
    d = ImageDraw.Draw(im)
    d.polygon([(10, 80), (110, 80), (110, 150), (70, 135), (30, 110)], fill="#8b95a5")  # the horn
    d.rectangle((100, 70, 310, 150), fill="#8b95a5")
    d.polygon([(110, 150), (270, 150), (225, 200), (225, 230), (145, 230), (145, 200)], fill="#667080")
    d.polygon([(145, 225), (225, 225), (280, 260), (280, 290), (90, 290), (90, 260)], fill="#7a8494")
    d.rectangle((90, 272, 280, 290), fill="#525b69")
    d.rectangle((100, 70, 310, 92), fill="#dfe6ee")  # light on the face
    d.rectangle((10, 80, 100, 96), fill="#c3ccd8")
    d.rectangle((110, 132, 310, 150), fill="#667080")
    return im


def campfire():
    im = Image.new("RGBA", (200, 200))
    d = ImageDraw.Draw(im)
    for a, b, wood in (((22, 176), (178, 128), "#7a431c"), ((22, 128), (178, 176), "#a5612c")):
        d.line((*a, *b), fill=wood, width=28)
        for x, y in (a, b):  # the cut ends
            d.ellipse((x - 14, y - 14, x + 14, y + 14), fill="#e6b878")
    fire = emoji("🔥")
    fire = fire.crop(fire.getbbox())
    fire = fire.resize((round(fire.width * 150 / fire.height), 150))
    im.alpha_composite(fire, (100 - fire.width // 2, 0))
    return im


def sprite(im, cols=12):
    """Any picture, as a 32 px sprite: flat colours, hard edges, dark outline."""
    im = im.crop(im.getbbox())
    k = (SIZE - 2) / max(im.size)
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    a = np.asarray(im).astype(float)
    a[..., :3] *= a[..., 3:] / 255
    s = np.asarray(Image.fromarray(a.astype("uint8"), "RGBA").resize((w, h), Image.BOX)).astype(float)
    solid = s[..., 3] > 110
    rgb = (s[..., :3] * 255 / np.maximum(s[..., 3:], 1)).clip(0, 255).astype("uint8")
    rgb = np.asarray(ImageEnhance.Contrast(Image.fromarray(rgb)).enhance(1.15))
    flat = Image.fromarray(rgb[solid].reshape(-1, 1, 3)).quantize(cols, method=Image.MEDIANCUT, dither=0).convert("RGB")
    out = np.zeros((SIZE, SIZE, 4), "uint8")
    y, x = (SIZE - h) // 2, (SIZE - w) // 2
    part = out[y : y + h, x : x + w]
    part[solid, :3] = np.asarray(flat).reshape(-1, 3)
    part[solid, 3] = 255
    on = out[..., 3] > 0
    near = np.zeros_like(on)
    near[1:] |= on[:-1]; near[:-1] |= on[1:]; near[:, 1:] |= on[:, :-1]; near[:, :-1] |= on[:, 1:]
    out[near & ~on] = INK
    return Image.fromarray(out)


def emoji(e):
    im = Image.new("RGBA", (180, 180))
    ImageDraw.Draw(im).text((20, 20), e, font=NOTO, embedded_color=True)
    assert im.getbbox(), e
    return im


def icons():
    all_ = {**{e: sprite(emoji(e)) for e in EMOJI}, "🪕": sprite(lute()), "Campfire": sprite(campfire()), "⛺": sprite(emoji("⛺")), "Anvil": sprite(anvil()), **{n: Image.open(f"{TILES}/{p}.png").convert("RGBA") for n, p in TILE.items()}}
    c = SIZE + GAP
    im = Image.new("RGBA", (WIDE * c, -(-len(all_) // WIDE) * c))
    for i, s in enumerate(all_.values()):
        im.paste(s, (i % WIDE * c + 1, i // WIDE * c + 1))
    im.quantize(255, method=Image.FASTOCTREE, dither=0).save(f"{HERE}/icons.png", optimize=True)
    with open(f"{HERE}/../../icons.js", "w", encoding="utf8") as f:
        f.write(f'''// icons.js: the pixel icons, by emoji or by name. Made by assets/icons/make.py
const ICONS = "{"|".join(all_)}".split("|");
const px = (n, c = "") => {{
  const i = ICONS.indexOf(n.replace("\\ufe0f", ""));
  return i < 0 ? "" : `<i class="px ${{c}}" style="--x:${{i % {WIDE}}};--y:${{Math.floor(i / {WIDE})}}" aria-hidden="true"></i>`;
}};
''')
    print(len(all_), im.size)


# The marks used inside text, as a tiny pixel font, so they take the text's colour
MARKS = {
    "★": "....XX....|....XX....|...XXXX...|XXXXXXXXXX|.XXXXXXXX.|..XXXXXX..|..XXXXXX..|.XXXXXXXX.|.XXX..XXX.|.X......X.",
    "✔": "..........|........XX|.......XXX|......XXX.|XX...XXX..|XXX.XXX...|.XXXXX....|..XXX.....|...X......|..........",
    "✕": "..........|.XX....XX.|.XXX..XXX.|..XXXXXX..|...XXXX...|...XXXX...|..XXXXXX..|.XXX..XXX.|.XX....XX.|..........",
    "▶": "..XX......|..XXXX....|..XXXXX...|..XXXXXX..|..XXXXXXX.|..XXXXXXX.|..XXXXXX..|..XXXXX...|..XXXX....|..XX......",
    "◀": "......XX..|....XXXX..|...XXXXX..|..XXXXXX..|.XXXXXXX..|.XXXXXXX..|..XXXXXX..|...XXXXX..|....XXXX..|......XX..",
}


def marks():
    names = {ord(k): f"m{i}" for i, k in enumerate(MARKS)}
    glyphs = {".notdef": TTGlyphPen(None).glyph()}
    for k, art in MARKS.items():
        pen = TTGlyphPen(None)
        for y, row in enumerate(art.split("|")):
            for x, v in enumerate(row):
                if v == "X":
                    a, b = x * 80 + 40, (8 - y) * 80
                    pen.moveTo((a, b)); pen.lineTo((a, b + 80)); pen.lineTo((a + 80, b + 80)); pen.lineTo((a + 80, b)); pen.closePath()
        glyphs[names[ord(k)]] = pen.glyph()
    fb = FontBuilder(1000)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap(names)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({g: (880, 0) for g in glyphs})
    fb.setupHorizontalHeader(ascent=800, descent=-200)
    fb.setupNameTable({"familyName": "Origin Marks", "styleName": "Regular"})
    fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200)
    fb.setupPost()
    fb.save(f"{HERE}/marks.ttf")


icons()
marks()


def record():
    """record.png: the music button. 24 frames of the disc turning, then the arm parked."""
    N, S = 24, 96
    hexes = lambda t: [np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)]) for h in t.split()]
    wood = hexes("#5e2f17 #7a4122 #96552d #ad6a3a #c98650 #e2a56a")
    y, x = np.mgrid[0:S, 0:S]
    base = np.zeros((S, S, 3), int)
    # wooden top: planks with grain, lit from the top left
    rng = np.random.default_rng(4)
    for px_ in range(S):
        for py in range(S):
            plank = py // 14
            g = np.sin(px_ * 0.13 + plank * 2.1 + np.sin(py * 0.9 + plank) * 1.6) + rng.normal(0, 0.22)
            t = 3 + (g > 0.75) - (g < -0.8)
            if py % 14 == 13:
                t = 1
            base[py, px_] = wood[t]
    top = 82
    base[top:] = wood[1]  # the front edge
    base[top + 1 : top + 3] = wood[3]
    base[top + 9 : 92] = wood[0]
    base[92:] = hexes("#24110a")[0]
    base[:2] = wood[5]; base[:top, :2] = wood[4]; base[:top, -2:] = wood[1]; base[top - 1] = wood[0]
    brass = hexes("#6b4414 #a8741f #dba53a #ffe08a")
    # brass corners
    for cx, cy in ((0, 0), (S - 9, 0), (0, top - 9), (S - 9, top - 9)):
        for i in range(9):
            for j in range(9):
                u, v = (i if cx == 0 else 8 - i), (j if cy == 0 else 8 - j)
                if u + v < 9:
                    base[cy + j, cx + i] = brass[2 if u + v < 7 else 1]
                if (u, v) == (3, 3):
                    base[cy + j, cx + i] = brass[0]
                if (u == 0 or v == 0) and u + v < 9:
                    base[cy + j, cx + i] = brass[3]
    steel = hexes("#2b3040 #5b6377 #8f99ad #c3cbd8 #f4f7fb")
    ink = hexes("#120e16 #1b1722 #262130 #383248 #565070 #7f7aa0")

    def dot(im, cx, cy, r, tones):
        d = np.hypot(x - cx, y - cy)
        im[d <= r] = tones[0]
        im[d <= r - 1] = tones[1]
        im[np.hypot(x - cx + r * 0.3, y - cy + r * 0.3) <= r * 0.45] = tones[2]

    # knobs and a little lamp on the right and front
    dot(base, 86, 70, 4.4, (brass[0], brass[2], brass[3]))
    dot(base, 75, 74, 2.6, (steel[0], steel[2], steel[4]))
    for k in range(22):  # speaker grille
        base[top + 4 : top + 8, 26 + k * 2] = wood[0]
    base[top + 5 : top + 7, 78:81] = hexes("#ffcf5a")[0]

    cx, cy, R = 40.5, 40.5, 36
    dx, dy = x + 0.5 - cx, y + 0.5 - cy
    r, th = np.hypot(dx, dy), np.arctan2(dy, dx)
    label = hexes("#e0433b #f07f2c #f9b233 #ffe06a #7a1f1c")

    def frame(k, playing):
        im = base.copy()
        im[(np.hypot(dx - 2, dy - 3) <= R + 3)] = im[(np.hypot(dx - 2, dy - 3) <= R + 3)] * 6 // 10  # shadow
        a = 2 * np.pi * k / N
        t2 = (th - a) % (2 * np.pi)
        ring = r <= R + 2.6
        im[ring] = steel[1]
        im[ring & (dy + dx < -8)] = steel[3]
        im[ring & (dy + dx > 20)] = steel[0]
        im[ring & (r > R + 0.8) & ((t2 * 30 / np.pi).astype(int) % 5 == 0)] = steel[4]  # strobe marks
        disc = r <= R + 0.4
        im[disc] = ink[1]
        g = r.astype(int) % 4
        im[disc & (g == 0)] = ink[2]
        for q in (17.5, 24.5, 31.5):  # gaps between songs
            im[disc & (abs(r - q) < 0.55)] = ink[0]
        # light on the grooves stays put; dust and scratches go round with the disc
        for c, w in ((-2.36, 0.30), (0.78, 0.30), (-2.36, 0.13), (0.78, 0.13)):
            m = disc & (r > 14.5) & (r < R - 1) & (abs((th - c + np.pi) % (2 * np.pi) - np.pi) < w)
            im[m] = ink[3 if w > 0.2 else 4]
            im[m & (g == 0)] = ink[4 if w > 0.2 else 5]
        for q, s, w in ((28, 0.4, 0.5), (21, 2.6, 0.45), (33, 4.4, 0.4)):
            im[disc & (abs(r - q) < 0.7) & (abs(t2 - s) < w)] = ink[4]
        im[disc & (r > R - 0.8)] = ink[3]
        # label: sunset bands, turning
        lab = r <= 13.6
        u, v = dx * np.cos(a) + dy * np.sin(a), -dx * np.sin(a) + dy * np.cos(a)
        for lo, c in ((-20, 0), (-5.5, 1), (0.5, 2), (6.5, 3)):
            im[lab & (v >= lo)] = label[c]
        im[lab & (v > -9.6) & (v < -8.2) & (abs(u) < 5)] = label[3]
        im[lab & (v > 8.4) & (v < 9.8) & (abs(u) < 4)] = label[0]
        im[lab & (r > 12.6)] = label[4]
        im[r <= 2.6] = ink[0]
        im[r <= 1.5] = steel[4]
        # tone arm: from its base, over the grooves when it plays
        pv = np.array([82.0, 14.0])
        elbow, tip = (np.array([79.0, 44.0]), np.array([64.0, 60.0])) if playing else (np.array([85.0, 40.0]), np.array([83.0, 58.0]))
        wob = np.array([0, 0.6 * np.sin(2 * a)]) if playing else 0

        def seg(p, q, w, tones, off=(0, 0)):
            p, q = p + off, q + off
            l2 = ((q - p) ** 2).sum()
            t = np.clip(((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / l2, 0, 1)
            ex, ey = x - p[0] - t * (q[0] - p[0]), y - p[1] - t * (q[1] - p[1])
            d = np.hypot(ex, ey)
            if tones is None:
                im[d <= w] = im[d <= w] * 6 // 10
                return
            im[d <= w] = tones[0]
            im[(d <= w - 0.9)] = tones[1]
            im[(d <= w - 0.6) & (ex <= -0.3)] = tones[2]

        for off, on in (((2, 3), None), ((0, 0), 1)):
            m = lambda i, j, k_: (steel[i], steel[j], steel[k_]) if on else None
            seg(pv, elbow, 2.2, m(1, 3, 4), off)
            seg(elbow, tip + wob, 2.2, m(1, 3, 4), off)
            seg(tip + wob, tip + wob + (tip - elbow) * 0.22 + (0, 1), 3.4, (ink[0], hexes("#b3261e")[0], hexes("#ff6b5a")[0]) if on else None, off)
        dot(im, 82, 13, 8.2, (brass[0], brass[1], brass[2]))
        dot(im, 82, 13, 5.2, (steel[0], steel[2], steel[4]))
        return im

    # stacked downwards: the web host shrinks any picture wider than 1600
    strip = np.concatenate([frame(k, True) for k in range(N)] + [frame(0, False)], 0).astype("uint8")
    a = np.full(strip.shape[:2], 255, "uint8")
    for f in range(N + 1):  # the corner pixels are missing, like the panels'
        for i, j in ((0, 0), (0, 1), (1, 0)):
            for yy, xx in ((i, j), (i, S - 1 - j), (S - 1 - i, j), (S - 1 - i, S - 1 - j)):
                a[f * S + yy, xx] = 0
    Image.fromarray(np.dstack([strip, a])).quantize(128, method=Image.FASTOCTREE, dither=0).save(f"{HERE}/record.png", optimize=True)


record()
