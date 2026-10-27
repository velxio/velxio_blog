"""Cover images for blog posts in the Velxio style (1200 x 600, the 2:1 shape of the
post cards, so nothing is cropped in the listings).

Left: the Velxio chip logo, an eyebrow, the title, a subtitle, the brand gradient bar and a
short description. Right: a photo that fades into the background. Colours come from
velxio-prod/branding/tokens.css and og-image.svg.

    pip install pillow
    python scripts/covers/make_cover.py scripts/covers/covers.json [only-this-out-name]

Fonts: Inter (https://github.com/rsms/inter, OFL), the open font closest to Apple's SF used
on velxio.dev. Set INTER_DIR to the folder with InterDisplay-Bold.ttf, Inter-Regular.ttf,
Inter-Medium.ttf and InterDisplay-Medium.ttf.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1200, 600
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
INTER = os.environ.get('INTER_DIR', 'E:/Hardware/fonts/extras/ttf')

BG_A = (13, 13, 15)        # #0d0d0f
BG_B = (10, 21, 32)        # #0a1520
GRID = (30, 30, 42)        # #1e1e2a
TEXT = (245, 245, 247)     # #f5f5f7
MUTED = (134, 134, 139)    # #86868b
EYEBROW = (88, 166, 255)   # #58a6ff, the link blue
LOGO = (0, 122, 204)       # #007acc
LOGO_DARK = (0, 95, 163)   # #005fa3
GRAD_A = (0, 122, 204)     # #007acc
GRAD_B = (0, 200, 150)     # #00c896

TEXT_X = 64
TEXT_W = 540   # the title; subtitles and descriptions use less, see make()
PHOTO_X = 500              # the photo starts here and fades in over FADE px
FADE = 260


def font(name, size):
    return ImageFont.truetype(os.path.join(INTER, name), size)


def background():
    bg = Image.new('RGB', (W, H))
    px = bg.load()
    for y in range(H):
        for x in range(W):
            t = (x / W + y / H) / 2
            px[x, y] = tuple(int(BG_A[i] + (BG_B[i] - BG_A[i]) * t) for i in range(3))
    d = ImageDraw.Draw(bg)
    for x in range(100, W, 100):
        d.line([(x, 0), (x, H)], fill=GRID, width=1)
    for y in range(100, H, 100):
        d.line([(0, y), (W, y)], fill=GRID, width=1)
    # the soft blue glow of the brand OG image, behind the photo
    glow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(glow).ellipse((620, 60, 1180, 560), fill=40)
    glow = glow.filter(ImageFilter.GaussianBlur(90))
    blue = Image.new('RGB', (W, H), LOGO)
    return Image.composite(blue, bg, glow)


def chip_logo(d, x, y, s):
    """The favicon chip, drawn at scale s (1 = 32 px)."""
    r = lambda a, b, w, h, c, rad: d.rounded_rectangle(
        (x + a * s, y + b * s, x + (a + w) * s, y + (b + h) * s), radius=rad * s, fill=c)
    r(8, 8, 16, 16, LOGO, 2)
    r(11, 11, 10, 10, LOGO_DARK, 1)
    for p in (12, 17):
        r(p, 3, 3, 5, LOGO, 1)
        r(p, 24, 3, 5, LOGO, 1)
        r(3, p, 5, 3, LOGO, 1)
        r(24, p, 5, 3, LOGO, 1)


def wrap(d, text, f, width):
    """Wraps to at most `width` px, then narrows the width while the line count stays the
    same, so the lines come out of similar length (no single word left on the last one)."""
    lines = greedy(d, text, f, width)
    lo, hi = 50, width
    while hi - lo > 4:
        mid = (lo + hi) // 2
        if len(greedy(d, text, f, mid)) == len(lines):
            hi = mid
        else:
            lo = mid
    return greedy(d, text, f, hi)


def greedy(d, text, f, width):
    lines, line = [], ''
    for word in text.split():
        test = (line + ' ' + word).strip()
        if d.textlength(test, font=f) <= width or not line:
            line = test
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def photo_layer(spec, bg):
    src = Image.open(os.path.join(ROOT, spec['photo'])).convert('RGB')
    if 'crop' in spec:
        src = src.crop(tuple(spec['crop']))
    pw, ph = W - PHOTO_X, H
    scale = max(pw / src.width, ph / src.height)
    src = src.resize((round(src.width * scale), round(src.height * scale)), Image.LANCZOS)
    fx = spec.get('focus_x', 0.5)
    left = int((src.width - pw) * fx)
    top = int((src.height - ph) * spec.get('focus_y', 0.5))
    src = src.crop((left, top, left + pw, top + ph))
    # fade in from the left, and a little at the top and bottom
    mask = Image.new('L', (pw, ph), 255)
    m = mask.load()
    for x in range(pw):
        a = min(1.0, x / FADE)
        a = a * a * (3 - 2 * a)
        for y in range(ph):
            e = min(1.0, y / 60, (ph - 1 - y) / 60)
            m[x, y] = int(255 * a * (0.55 + 0.45 * e))
    out = bg.copy()
    out.paste(src, (PHOTO_X, 0), mask)
    return out


def gradient_bar(img, x, y, w, h):
    bar = Image.new('RGB', (w, h))
    bd = ImageDraw.Draw(bar)
    for i in range(w):
        t = i / max(1, w - 1)
        bd.line([(i, 0), (i, h)], fill=tuple(int(GRAD_A[k] + (GRAD_B[k] - GRAD_A[k]) * t) for k in range(3)))
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), radius=h // 2, fill=255)
    img.paste(bar, (x, y), mask)


def make(spec):
    img = photo_layer(spec, background())
    d = ImageDraw.Draw(img)

    # the logo, top left
    chip_logo(d, TEXT_X - 6, 40, 1.15)
    d.text((TEXT_X + 34, 44), 'Velxio', font=font('InterDisplay-SemiBold.ttf', 24), fill=TEXT)

    # the text block, vertically centred. The listing card shows this image about
    # 352 px wide, under a third of its size, so every line has to survive that:
    # the eyebrow and the subtitle are drawn large, and the description is NOT
    # drawn at all (at 20 px it came out at 6 px on the card, unreadable, and the
    # card prints the post's description as text right beside the picture).
    f_eye = font('Inter-SemiBold.ttf', 30)
    f_title = font('InterDisplay-Bold.ttf', spec.get('title_size', 80))
    f_sub = font('InterDisplay-Medium.ttf', 42)
    f_desc = font('Inter-Regular.ttf', 20)
    title = wrap(d, spec['title'], f_title, TEXT_W)
    sub = wrap(d, spec.get('subtitle', ''), f_sub, TEXT_W) if spec.get('subtitle') else []
    desc = []  # see above: spec['description'] stays in covers.json as a note only
    t_lh, s_lh, d_lh = int(f_title.size * 1.06), int(f_sub.size * 1.25), int(f_desc.size * 1.5)
    block = 48 + len(title) * t_lh + 12 + len(sub) * s_lh + (34 + 4 + 28 if desc else 0) + len(desc) * d_lh
    y = max(110, (H - block) // 2 + 20)

    d.text((TEXT_X, y), spec['eyebrow'].upper(), font=f_eye, fill=EYEBROW)
    y += 48
    for line in title:
        d.text((TEXT_X - 2, y), line, font=f_title, fill=TEXT)
        y += t_lh
    y += 12
    for line in sub:
        d.text((TEXT_X, y), line, font=f_sub, fill=(214, 214, 220))
        y += s_lh
    if desc:
        y += 26
        gradient_bar(img, TEXT_X, y, 72, 4)
        y += 28
        for line in desc:
            d.text((TEXT_X, y), line, font=f_desc, fill=MUTED)
            y += d_lh

    out = os.path.join(ROOT, spec['out'])
    img.save(out, 'WEBP', quality=86, method=6)
    print('wrote', spec['out'], os.path.getsize(out) // 1024, 'KB')


def main():
    specs = json.load(open(sys.argv[1], encoding='utf-8'))
    only = sys.argv[2] if len(sys.argv) > 2 else None
    for spec in specs:
        if only and only not in spec['out']:
            continue
        make(spec)


if __name__ == '__main__':
    main()
