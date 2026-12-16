#!/usr/bin/env python3
"""Draw the Minecraft Hub app icon, adaptive icon, shortcut icons and splash logo.

Everything is drawn in code (no external images) with Pillow:
isometric grass block, dark background, neon magenta/cyan edges.
Run:  PYTHONPATH=~/pylib python3 android/tools/make_icons.py
"""
import math
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "res")

FONT_CANDIDATES = [
    os.environ.get("MCHUB_FONT", ""),
    os.path.expanduser("~/tools/fonts/PressStart2P-Regular.ttf"),
    "/usr/share/fonts/truetype/pressstart2p/PressStart2P-Regular.ttf",
]

NEON_M = (255, 61, 216, 255)
NEON_C = (41, 240, 255, 255)
BG_HEX = (6, 9, 19)


def clamp(v):
    return max(0, min(255, int(v)))


def make_bg(n, glow=True):
    """Dark navy background with a magenta glow top-left and cyan glow bottom-right."""
    base = 256
    im = Image.new("RGB", (base, base), BG_HEX)
    px = im.load()
    for y in range(base):
        for x in range(base):
            t = y / (base - 1)
            r = 13 * (1 - t) + 5 * t
            g = 10 * (1 - t) + 7 * t
            b = 38 * (1 - t) + 16 * t
            if glow:
                d1 = ((x - 36) ** 2 + (y - 34) ** 2) ** 0.5 / base
                d2 = ((x - (base - 28)) ** 2 + (y - (base - 30)) ** 2) ** 0.5 / base
                g1 = max(0.0, 1 - d1 / 0.60) ** 2
                g2 = max(0.0, 1 - d2 / 0.60) ** 2
                r += 150 * g1 * 0.62
                g += 22 * g1 * 0.62 + 160 * g2 * 0.42
                b += 135 * g1 * 0.62 + 180 * g2 * 0.42
            px[x, y] = (clamp(r), clamp(g), clamp(b))
    return im.resize((n, n), Image.BICUBIC).convert("RGBA")


def bil(q, u, v):
    p00, p10, p11, p01 = q
    x = (1 - v) * ((1 - u) * p00[0] + u * p10[0]) + v * ((1 - u) * p01[0] + u * p11[0])
    y = (1 - v) * ((1 - u) * p00[1] + u * p10[1]) + v * ((1 - u) * p01[1] + u * p11[1])
    return (x, y)


def draw_cube(layer, cx, cy, s, glow=True, outline=True):
    """Isometric grass block with pixel patch texture and neon edges."""
    d = ImageDraw.Draw(layer, "RGBA")
    w = s * 0.866
    T = (cx, cy - s)
    R = (cx + w, cy - s * 0.5)
    C = (cx, cy)
    BR = (cx + w, cy + s * 0.5)
    B = (cx, cy + s)
    BL = (cx - w, cy + s * 0.5)
    L = (cx - w, cy - s * 0.5)
    top = [T, R, C, L]
    left = [L, C, B, BL]
    right = [C, R, BR, B]
    rnd = random.Random(42)
    G = 6

    def patch(face, i, j, color):
        u0, u1 = i / G, (i + 1) / G
        v0, v1 = j / G, (j + 1) / G
        pts = [bil(face, u0, v0), bil(face, u1, v0), bil(face, u1, v1), bil(face, u0, v1)]
        d.polygon(pts, fill=color)

    greens = [(98, 205, 72), (120, 225, 88), (82, 186, 60), (140, 236, 102), (70, 165, 52)]
    for j in range(G):
        for i in range(G):
            patch(top, i, j, greens[rnd.randrange(len(greens))] + (255,))
    for i, j, col in [(1, 1, (176, 246, 130)), (3, 2, (160, 240, 120)),
                      (4, 4, (170, 244, 128)), (1, 4, (60, 150, 48)), (4, 1, (60, 150, 48))]:
        patch(top, i, j, col + (255,))

    left_g = [(66, 168, 52), (84, 188, 64), (56, 150, 44)]
    dirt_l = [(126, 84, 50), (108, 70, 40), (146, 102, 62), (94, 60, 34)]
    for j in range(G):
        for i in range(G):
            if j < 1:
                col = left_g[i % len(left_g)]
            elif j == 1:
                col = left_g[(i + 1) % len(left_g)]
            else:
                col = dirt_l[rnd.randrange(len(dirt_l))]
            patch(left, i, j, col + (255,))

    right_g = [(50, 132, 42), (62, 148, 50), (42, 116, 36)]
    dirt_r = [(98, 62, 36), (82, 50, 28), (114, 76, 44), (72, 44, 24)]
    for j in range(G):
        for i in range(G):
            if j < 1:
                col = right_g[i % len(right_g)]
            elif j == 1:
                col = right_g[(i + 1) % len(right_g)]
            else:
                col = dirt_r[rnd.randrange(len(dirt_r))]
            patch(right, i, j, col + (255,))

    if not outline:
        return
    lw = max(2, int(s * 0.055))
    if glow:
        gl = Image.new("RGBA", layer.size, (0, 0, 0, 0))
        gd = ImageDraw.Draw(gl)
        for a, b, col in [(T, L, (255, 61, 216, 210)), (L, BL, (255, 61, 216, 210)),
                          (BL, B, (255, 61, 216, 210)), (T, R, (41, 240, 255, 210)),
                          (R, BR, (41, 240, 255, 210)), (BR, B, (41, 240, 255, 210))]:
            gd.line([a, b], fill=col, width=lw * 3)
        gl = gl.filter(ImageFilter.GaussianBlur(max(2, s * 0.09)))
        layer.alpha_composite(gl)
        d = ImageDraw.Draw(layer, "RGBA")
    d.line([T, L], fill=NEON_M, width=lw)
    d.line([L, BL], fill=NEON_M, width=lw)
    d.line([BL, B], fill=NEON_M, width=lw)
    d.line([T, R], fill=NEON_C, width=lw)
    d.line([R, BR], fill=NEON_C, width=lw)
    d.line([BR, B], fill=NEON_C, width=lw)
    d.line([L, C], fill=(200, 90, 230, 235), width=lw)
    d.line([R, C], fill=(90, 200, 255, 235), width=lw)
    d.line([C, B], fill=(170, 230, 255, 235), width=lw)


def rounded_mask(n, radius, circle=False):
    m = Image.new("L", (n, n), 0)
    d = ImageDraw.Draw(m)
    if circle:
        d.ellipse([0, 0, n - 1, n - 1], fill=255)
    else:
        d.rounded_rectangle([0, 0, n - 1, n - 1], radius=radius, fill=255)
    return m


def render_icon(n, kind):
    hi = min(2048, max(256, n * 4))
    out = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    if kind in ("legacy", "round", "background"):
        out.alpha_composite(make_bg(hi, glow=True))
    if kind == "foreground":
        s = 0.245 * hi
        cy = 0.50 * hi
    elif kind == "legacy" or kind == "round":
        s = 0.27 * hi
        cy = 0.49 * hi
    elif kind == "background":
        s = 0
    else:
        s = 0.27 * hi
        cy = 0.49 * hi
    if s > 0:
        cube = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
        draw_cube(cube, hi / 2.0, cy, s)
        out.alpha_composite(cube)
    if kind == "legacy":
        mask = rounded_mask(hi, int(hi * 0.22))
        out.putalpha(mask)
    elif kind == "round":
        mask = rounded_mask(hi, 0, circle=True)
        out.putalpha(mask)
    return out.resize((n, n), Image.LANCZOS)


def draw_text_logo(hi, font_path):
    im = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    cube = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    draw_cube(cube, hi / 2.0, hi * 0.36, hi * 0.185)
    im.alpha_composite(cube)
    if not font_path:
        return im
    d = ImageDraw.Draw(im, "RGBA")
    f1 = ImageFont.truetype(font_path, int(hi * 0.050))
    f2 = ImageFont.truetype(font_path, int(hi * 0.095))
    f3 = ImageFont.truetype(font_path, int(hi * 0.021))
    off = max(2, int(hi * 0.0035))

    def glow_text(text, font, y):
        for dx, dy, col in [(-off * 3, 0, (255, 61, 216, 150)), (off * 3, 0, (41, 240, 255, 150))]:
            d.text((hi / 2.0 + dx, y + dy), text, font=font, fill=col, anchor="mm")
        d.text((hi / 2.0, y), text, font=font, fill=(246, 250, 255, 255), anchor="mm")

    glow_text("MINECRAFT", f1, hi * 0.675)
    glow_text("HUB", f2, hi * 0.80)
    d.text((hi / 2.0, hi * 0.925), "PIVO228519", font=f3, fill=(150, 170, 210, 235), anchor="mm")
    return im


def render_splash(hi, font_path):
    im = draw_text_logo(hi, font_path)
    # small neon underline under the title
    d = ImageDraw.Draw(im, "RGBA")
    y = hi * 0.875
    d.rounded_rectangle([hi * 0.30, y, hi * 0.70, y + hi * 0.006], radius=hi * 0.003, fill=NEON_C)
    return im.resize((640, 640), Image.LANCZOS)


def render_shortcut(n, kind):
    hi = n * 4
    bg = make_bg(hi, glow=True)
    layer = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer, "RGBA")
    cx = cy = hi / 2.0
    if kind == "tools":
        # gear
        R = hi * 0.26
        col = NEON_C
        for k in range(8):
            ang = k * math.pi / 4
            ca, sa = math.cos(ang), math.sin(ang)
            hw, hh, rr = hi * 0.045, hi * 0.075, R
            px, py = cx + ca * rr, cy + sa * rr
            pts = []
            for dx, dy in [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)]:
                pts.append((px + dx * ca - dy * sa, py + dx * sa + dy * ca))
            d.polygon(pts, fill=col)
        d.ellipse([cx - R * 0.82, cy - R * 0.82, cx + R * 0.82, cy + R * 0.82], fill=col)
        d.ellipse([cx - R * 0.38, cy - R * 0.38, cx + R * 0.38, cy + R * 0.38], fill=(13, 10, 38, 255))
    elif kind == "mods":
        cube = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
        draw_cube(cube, cx, cy, hi * 0.19)
        layer.alpha_composite(cube)
    else:
        # pencil
        def pt(u, v):
            # u along pencil axis (-1..1) rotated 45 deg, v across
            a = -math.pi / 4
            x = u * math.cos(a) - v * math.sin(a)
            y = u * math.sin(a) + v * math.cos(a)
            return (cx + x, cy + y)
        Lh, Wh = hi * 0.27, hi * 0.075
        body = [pt(-Lh, -Wh), pt(Lh * 0.62, -Wh), pt(Lh * 0.62, Wh), pt(-Lh, Wh)]
        d.polygon(body, fill=(126, 216, 87, 255))
        d.line([pt(-Lh * 0.25, -Wh), pt(-Lh * 0.25, Wh)], fill=(60, 150, 48, 255), width=max(2, int(hi * 0.012)))
        tip = [pt(Lh * 0.62, -Wh), pt(Lh, 0), pt(Lh * 0.62, Wh)]
        d.polygon(tip, fill=(255, 226, 150, 255))
        d.polygon([pt(Lh * 0.84, -Wh * 0.28), pt(Lh, 0), pt(Lh * 0.84, Wh * 0.28)], fill=(40, 32, 62, 255))
        eraser = [pt(-Lh * 1.08, -Wh), pt(-Lh, -Wh), pt(-Lh, Wh), pt(-Lh * 1.08, Wh)]
        d.polygon(eraser, fill=NEON_M)
    out = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    out.alpha_composite(bg)
    out.alpha_composite(layer)
    out.putalpha(rounded_mask(hi, int(hi * 0.24)))
    return out.resize((n, n), Image.LANCZOS)


DENSITIES = {"mdpi": 1.0, "hdpi": 1.5, "xhdpi": 2.0, "xxhdpi": 3.0, "xxxhdpi": 4.0}


def save(img, folder, name):
    os.makedirs(folder, exist_ok=True)
    img.save(os.path.join(folder, name), "PNG", optimize=True)


def main():
    font_path = ""
    for c in FONT_CANDIDATES:
        if c and os.path.isfile(c):
            font_path = c
            break
    for dname, k in DENSITIES.items():
        folder = os.path.join(RES, "mipmap-" + dname)
        save(render_icon(int(round(48 * k)), "legacy"), folder, "ic_launcher.png")
        save(render_icon(int(round(48 * k)), "round"), folder, "ic_launcher_round.png")
        save(render_icon(int(round(108 * k)), "foreground"), folder, "ic_launcher_foreground.png")
        save(render_icon(int(round(108 * k)), "background"), folder, "ic_launcher_background.png")
        for sc in ("tools", "mods", "workshop"):
            save(render_shortcut(int(round(48 * k)), sc), folder, "ic_shortcut_" + sc + ".png")
    save(render_splash(1280, font_path), os.path.join(RES, "drawable-nodpi"), "splash_logo.png")
    print("icons written to", RES, "font:", font_path or "none")


if __name__ == "__main__":
    main()
