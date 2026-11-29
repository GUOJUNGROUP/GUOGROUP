"""Generate brand raster assets used by the site and social previews.

Run with the bundled Python environment:
  python scripts/generate-brand-assets.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
FONT_DIR = ROOT / "assets" / "fonts"
OUT = ROOT / "public" / "images"
OUT.mkdir(parents=True, exist_ok=True)

INK = (10, 32, 24)
INK_2 = (18, 51, 40)
PAPER = (244, 240, 229)
LIME = (217, 245, 111)
CORAL = (212, 107, 72)
MUTED = (126, 138, 131)

SERIF = str(FONT_DIR / "SourceSerif4.ttf")
SERIF_ITALIC = str(FONT_DIR / "SourceSerif4-Italic.ttf")
SANS = str(FONT_DIR / "SourceSans3.ttf")


def font(path, size, weight=600):
    fnt = ImageFont.truetype(path, size)
    try:
        if "SourceSans3" in path:
            fnt.set_variation_by_axes([weight])
        elif "SourceSerif4" in path:
            fnt.set_variation_by_axes([min(72, max(8, size)), weight])
    except Exception:
        pass
    return fnt


def text_width(draw, text, fnt):
    box = draw.textbbox((0, 0), text, font=fnt)
    return box[2] - box[0]


def draw_mark(draw, x, y, size, color=LIME, stroke=2):
    """Draw the Mingji hexagonal M mark at x/y with a square size."""
    cx, cy = x + size / 2, y + size / 2
    r = size * 0.48
    points = []
    for i in range(6):
        import math
        angle = math.radians(-90 + i * 60)
        points.append((cx + r * math.cos(angle), cy + r * math.sin(angle)))
    draw.polygon(points, outline=color, width=stroke)
    m = size * 0.34
    draw.line(
        [(cx - m, cy + m * 0.7), (cx - m, cy - m * 0.7), (cx, cy), (cx + m, cy - m * 0.7), (cx + m, cy + m * 0.7)],
        fill=PAPER,
        width=max(2, int(size * 0.055)),
        joint="curve",
    )
    dot = max(2, int(size * 0.035))
    draw.ellipse([cx - dot, cy + m * 0.7 - dot, cx + dot, cy + m * 0.7 + dot], fill=color)


def make_og():
    width, height = 1200, 630
    image = Image.new("RGB", (width, height), INK)
    draw = ImageDraw.Draw(image)

    # Grid
    for x in range(0, width, 60):
        draw.line([(x, 0), (x, height)], fill=(21, 47, 38), width=1)
    for y in range(0, height, 60):
        draw.line([(0, y), (width, y)], fill=(21, 47, 38), width=1)

    # Soft lime glow upper right
    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([760, -250, 1420, 380], fill=(217, 245, 111, 32))
    glow = glow.filter(ImageFilter.GaussianBlur(90))
    image = Image.alpha_composite(image.convert("RGBA"), glow).convert("RGB")
    draw = ImageDraw.Draw(image)

    # Brand lockup
    draw_mark(draw, 72, 54, 42, LIME, 2)
    draw.text((126, 60), "MINGJI", font=font(SANS, 23), fill=PAPER)
    draw.text((126, 87), "B I O T E C H N O L O G Y", font=font(SANS, 8), fill=(160, 174, 165))

    draw.text((72, 146), "GUANGZHOU  →  UNITED STATES   /   B2B RESEARCH SUPPLY", font=font(SANS, 12), fill=(160, 174, 165))

    draw.text((72, 196), "Research-grade", font=font(SERIF, 74, 500), fill=PAPER)
    draw.text((72, 268), "peptides, without", font=font(SERIF, 74, 500), fill=PAPER)
    draw.text((72, 340), "the black box.", font=font(SERIF_ITALIC, 80, 500), fill=LIME)

    draw.text(
        (74, 456),
        "Published USD/box pricing. Disclosed actual content. Lot-specific COA support.",
        font=font(SANS, 18),
        fill=(196, 207, 199),
    )

    # Footer stats
    draw.line([(72, 520), (660, 520)], fill=(255, 255, 255, 42), width=1)
    stats = [("63", "COMPOUNDS"), ("114", "BOX FORMATS"), ("≥99%", "HPLC SPEC")]
    x = 72
    for value, label in stats:
        draw.text((x, 538), value, font=font(SERIF, 30, 500), fill=PAPER)
        draw.text((x, 580), label, font=font(SANS, 8), fill=(150, 166, 157))
        x += 195

    # Vial illustration
    base_x, base_y = 870, 100
    draw.ellipse([base_x + 38, base_y + 410, base_x + 242, base_y + 447], fill=(0, 0, 0))
    # cap
    draw.rounded_rectangle([base_x + 80, base_y + 26, base_x + 200, base_y + 68], radius=10, fill=(203, 198, 183))
    draw.rectangle([base_x + 92, base_y + 62, base_x + 188, base_y + 88], fill=(182, 178, 163))
    # glass
    draw.rounded_rectangle([base_x + 66, base_y + 82, base_x + 214, base_y + 430], radius=40, outline=(230, 238, 229), width=2, fill=(255, 255, 255, 18))
    # powder/liquid
    draw.rounded_rectangle([base_x + 70, base_y + 262, base_x + 210, base_y + 426], radius=36, fill=(184, 209, 96))
    draw.rectangle([base_x + 70, base_y + 262, base_x + 210, base_y + 310], fill=(205, 227, 120))
    # highlight
    draw.rounded_rectangle([base_x + 78, base_y + 112, base_x + 90, base_y + 384], radius=7, fill=(255, 255, 255, 32))
    # label
    draw.rectangle([base_x + 82, base_y + 170, base_x + 198, base_y + 330], fill=(247, 241, 225))
    draw.text((base_x + 95, base_y + 184), "MINGJI BIO", font=font(SANS, 7), fill=(80, 94, 85))
    draw.text((base_x + 95, base_y + 207), "RT", font=font(SANS, 29), fill=INK)
    draw.line([(base_x + 95, base_y + 247), (base_x + 154, base_y + 247)], fill=(180, 175, 160), width=1)
    draw.text((base_x + 95, base_y + 260), "10 MG  ×  10 VIALS", font=font(SANS, 5), fill=(80, 94, 85))
    draw.text((base_x + 95, base_y + 272), "RESEARCH USE ONLY", font=font(SANS, 5), fill=(80, 94, 85))
    draw.text((base_x + 95, base_y + 292), "COA ON REQUEST", font=font(SANS, 5), fill=CORAL)

    image.save(OUT / "og-default.jpg", quality=92, optimize=True)
    print("og-default.jpg")


def make_icon(size, filename):
    scale = 4
    s = size * scale
    image = Image.new("RGB", (s, s), INK)
    draw = ImageDraw.Draw(image)
    # subtle ring
    draw.ellipse([s * 0.1, s * 0.1, s * 0.9, s * 0.9], outline=(217, 245, 111, 35), width=max(1, scale))
    draw_mark(draw, s * 0.16, s * 0.16, s * 0.68, LIME, max(2, 2 * scale))
    image = image.resize((size, size), Image.Resampling.LANCZOS)
    image.save(OUT / filename, optimize=True)
    print(filename)


def make_logo():
    size = 512
    scale = 2
    s = size * scale
    image = Image.new("RGB", (s, s), INK)
    draw = ImageDraw.Draw(image)
    draw_mark(draw, s * 0.22, s * 0.14, s * 0.56, LIME, 4 * scale)
    draw.text((s * 0.22, s * 0.73), "MINGJI", font=font(SANS, 32 * scale, 700), fill=PAPER)
    draw.text((s * 0.23, s * 0.80), "B I O T E C H N O L O G Y", font=font(SANS, 9 * scale), fill=(150, 166, 157))
    image = image.resize((size, size), Image.Resampling.LANCZOS)
    image.save(OUT / "mingji-logo.png", optimize=True)
    print("mingji-logo.png")


make_og()
make_icon(512, "icon-512.png")
make_icon(192, "icon-192.png")
make_icon(180, "apple-touch-icon.png")
make_logo()
# Apple touch icon must also live at the site root.
(OUT / "apple-touch-icon.png").replace(ROOT / "public" / "apple-touch-icon.png")
