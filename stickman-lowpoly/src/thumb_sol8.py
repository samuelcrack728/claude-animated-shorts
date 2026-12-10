import sys, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
import numpy as np
D = sys.argv[1]
day = Image.open(f'{D}/t_0015.jpg').convert('RGB')
night = Image.open(f'{D}/t_0045.jpg').convert('RGB')
grn = Image.open(f'{D}/t_0075.jpg').convert('RGB')
BOLD = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
try: ImageFont.truetype(BOLD, 10)
except Exception: BOLD = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
INK = (24, 20, 30)

# --- chroma key the characters ---
a = np.asarray(grn).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
greenness = g - np.maximum(r, b)
alpha = np.clip(1 - (greenness - 25) / 45, 0, 1)
a[..., 1] = np.minimum(g, np.maximum(r, b) + 10)  # despill
cut = Image.fromarray(np.dstack([a, alpha * 255]).astype(np.uint8), 'RGBA')
cut = cut.crop(cut.getbbox())
# drop the soft floor shadows: alpha < 1 regions are already gone; keep thin edges

def outline(im, w, col=(255, 255, 255)):
    al = im.split()[3].filter(ImageFilter.MaxFilter(w * 2 + 1))
    o = Image.new('RGBA', im.size, col + (0,)); o.putalpha(al); o.alpha_composite(im); return o

def pad(im, p):
    n = Image.new('RGBA', (im.width + 2 * p, im.height + 2 * p), (0, 0, 0, 0)); n.paste(im, (p, p)); return n

def text(d, xy, s, size, fill, stroke=14, anchor='la', sc=INK):
    f = ImageFont.truetype(BOLD, size); d.text(xy, s, font=f, fill=fill, stroke_width=stroke, stroke_fill=sc, anchor=anchor)

def crack(w, h, x0, x1, seed):
    random.seed(seed); pts = []; n = 9
    for i in range(n + 1):
        y = h * i / n; x = x0 + (x1 - x0) * i / n + (random.uniform(-1, 1) * w * .025 if 0 < i < n else 0); pts.append((x, y))
    return pts

def pill(base, cx, cy, s, size, bg, fg=(255, 255, 255)):
    d = ImageDraw.Draw(base); f = ImageFont.truetype(BOLD, size); bb = d.textbbox((0, 0), s, font=f); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    px, py = size * .45, size * .3; box = [cx - tw / 2 - px, cy - th / 2 - py, cx + tw / 2 + px, cy + th / 2 + py]
    d.rounded_rectangle([box[0] + 6, box[1] + 8, box[2] + 6, box[3] + 8], radius=size * .5, fill=(0, 0, 0, 120))
    d.rounded_rectangle(box, radius=size * .5, fill=bg, outline=INK, width=max(4, size // 12))
    d.text((cx, cy), s, font=f, fill=fg, anchor='mm')

def sun_glow(base, x, y, r):
    gl = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(gl)
    for i in range(30, 0, -1):
        k = i / 30; d.ellipse([x - r * 3 * k, y - r * 3 * k, x + r * 3 * k, y + r * 3 * k], fill=(255, 230, 150, int(16 * (1 - k) + 2)))
    d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 248, 215, 255))
    base.alpha_composite(gl.filter(ImageFilter.GaussianBlur(r * .15)))

def grade(im, sat=1.15):
    from PIL import ImageEnhance
    return ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(sat)).enhance(1.06)

def compose(W, H, out):
    s = W / 1080 * (0.62 if W > H else 1.0)
    dw = int(1080 * s); dh = int(1920 * s)
    base = Image.new('RGBA', (W, H), (0, 0, 0, 255))
    dl = day.resize((dw, dh), Image.LANCZOS).convert('RGBA'); nl = night.resize((dw, dh), Image.LANCZOS).convert('RGBA')
    if W > H:
        base.alpha_composite(dl, (0, 0)); base.alpha_composite(dl.transpose(Image.FLIP_LEFT_RIGHT).crop((0, 0, W - dw, H)) if W > dw else Image.new('RGBA', (1, 1)), (dw, 0))
        nx = W - dw; night_full = Image.new('RGBA', (W, H)); night_full.alpha_composite(nl, (nx, 0)); night_full.alpha_composite(nl.transpose(Image.FLIP_LEFT_RIGHT).crop((dw - nx, 0, dw, H)), (0, 0))
        pts = crack(W, H, W * .50, W * .40, 3)
    else:
        base.alpha_composite(dl, (0, 0)); night_full = nl
        pts = crack(W, H, W * .62, W * .44, 3)
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(pts + [(W, H), (W, 0)], fill=255)
    night_full.putalpha(m); base.alpha_composite(night_full)
    0 and sun_glow(base, *((int(W * .2), int(H * .26), int(H * .11)) if W > H else (int(W * .24), int(H * .15), int(W * .1))))
    d = ImageDraw.Draw(base); lw = max(8, W // 130)
    d.line(pts, fill=(255, 255, 255, 255), width=lw + 8, joint='curve'); d.line(pts, fill=INK + (255,), width=lw, joint='curve')
    # characters
    ch = outline(pad(cut, 20), max(6, W // 160))
    if W > H:
        sc = H * 1.05 / ch.height; c2 = ch.resize((int(ch.width * sc), int(ch.height * sc)), Image.LANCZOS)
        cx = int(W * .5 - c2.width * .5); cy = int(H * .2)
    else:
        sc = W * .95 / ch.width; c2 = ch.resize((int(ch.width * sc), int(ch.height * sc)), Image.LANCZOS)
        cx = int(W * .5 - c2.width * .5); cy = int(H - c2.height * .86)
    sh = c2.split()[3].filter(ImageFilter.GaussianBlur(16)); shadow = Image.new('RGBA', c2.size, (0, 0, 0, 0)); shadow.putalpha(sh.point(lambda v: v * .55))
    base.alpha_composite(shadow, (cx + 12, cy + 16)); base.alpha_composite(c2, (cx, cy))
    d = ImageDraw.Draw(base)
    if W > H:
        text(d, (W * .985, H * .07), 'EL SOL', int(H * .2), (255, 214, 63), stroke=int(H * .02), anchor='ra')
        text(d, (W * .985, H * .30), 'DESAPARECIÓ', int(H * .105), (255, 255, 255), stroke=int(H * .016), anchor='ra')
        pill(base, W * .2, H * .78, '8:20', int(H * .1), (232, 69, 60))
        pill(base, W * .835, H * .80, '12:08 p. m.', int(H * .07), (20, 24, 48), (90, 255, 140))
    else:
        text(d, (W / 2, H * .30), 'EL SOL', int(W * .25), (255, 214, 63), stroke=int(W * .025), anchor='ma')
        text(d, (W / 2, H * .445), 'DESAPARECIÓ', int(W * .125), (255, 255, 255), stroke=int(W * .02), anchor='ma')
        pill(base, W * .74, H * .1, '8:20', int(W * .11), (232, 69, 60))
    grade(base.convert('RGB')).save(out, quality=95)

compose(1280, 720, sys.argv[2])
compose(1080, 1920, sys.argv[3])
