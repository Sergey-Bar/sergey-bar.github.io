"""
Renders public/og.png (1200x630) for link previews, on the site's theme: a
near-black ground with the LinkedIn-blue glow low on the right, the portrait
in a blue ring, the name, the role and the headline. Run after changing the
portrait or the copy:

    python scripts/og-image.py

It reads the copy from src/content/site.ts and src/content/hero.ts so the
preview cannot say something the page does not.
"""

import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
W, H = 1200, 630

PAPER = (5, 6, 8)
INK = (255, 255, 255)
MUTED = (163, 172, 184)
BLUE = (10, 102, 194)
SKY = (45, 140, 255)
LINE = (54, 61, 72)


def read_const(path: Path, key: str) -> str:
    text = path.read_text(encoding="utf-8")
    match = re.search(rf'{key}:\s*"([^"]+)"', text)
    if not match:
        raise SystemExit(f"{key} not found in {path}")
    return match.group(1)


def metric(label: str) -> str:
    text = (ROOT / "src/content/metrics.ts").read_text(encoding="utf-8")
    match = re.search(rf'value:\s*"([^"]+)",\s*label:\s*"{label}"', text)
    if not match:
        raise SystemExit(f"metric {label!r} not found in metrics.ts")
    return match.group(1)


def downloads() -> str:
    text = (ROOT / "src/content/npm-stats.ts").read_text(encoding="utf-8")
    match = re.search(r'"downloadsAllTime":\s*(\d+)', text)
    if not match:
        raise SystemExit("downloadsAllTime not found in npm-stats.ts")
    # Rounded down, so the preview never claims more than the page shows.
    return f"{int(match.group(1)) // 1000}K+"


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    fonts = Path("C:/Windows/Fonts")
    for name in (["segoeuib.ttf", "arialbd.ttf"] if bold else ["segoeui.ttf", "arial.ttf"]):
        if (fonts / name).exists():
            return ImageFont.truetype(str(fonts / name), size)
    return ImageFont.load_default(size)


def radial(size: int, colour: tuple[int, int, int], alpha: int) -> Image.Image:
    """A soft disc: the glow the page paints with a radial gradient. PIL's
    gradient reaches 255 at the corners, so it is rescaled to fade out at the
    inscribed circle and the disc has no visible edge."""
    grad = Image.radial_gradient("L").resize((size, size))
    mask = grad.point(lambda v: int(alpha * max(0.0, 1 - (v * 1.4142) / 255) ** 1.8))
    layer = Image.new("RGBA", (size, size), colour + (0,))
    layer.putalpha(mask)
    return layer


def main() -> None:
    name = read_const(ROOT / "src/content/site.ts", "name")
    role = read_const(ROOT / "src/content/site.ts", "role")
    headline = read_const(ROOT / "src/content/hero.ts", "headline")
    proof = [
        (f"{metric('years in software QA')}+", "years in software QA"),
        (f"{metric('major releases')} releases", "zero critical defects"),
        (downloads(), "npm downloads, Mjolnir"),
    ]
    domain = read_const(ROOT / "src/content/site.ts", "domain").replace("https://", "")

    img = Image.new("RGBA", (W, H), PAPER + (255,))

    glow = radial(1100, (29, 95, 217), 170)
    img.alpha_composite(glow, (W - 620, H - 560))
    glow2 = radial(700, BLUE, 70)
    img.alpha_composite(glow2, (W - 520, -420))

    # Portrait in a blue ring, right of centre like the intro screen.
    size = 300
    cx, cy = 930, 300
    ring = Image.new("RGBA", (size + 16, size + 16), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse((0, 0, size + 15, size + 15), fill=SKY + (255,))
    img.alpha_composite(ring, (cx - size // 2 - 8, cy - size // 2 - 8))
    # portrait.webp is already cropped to the face.
    photo = Image.open(ROOT / "public/portrait.webp").convert("RGB").resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    img.paste(photo, (cx - size // 2, cy - size // 2), mask)

    draw = ImageDraw.Draw(img)

    # Copy. No greeting chip and no repeated role line: at link-preview size
    # only the title and a few numbers register, so the space goes to proof.
    x = 80
    eyebrow = font(20, bold=True)
    draw.text((x, 92), "TEST AUTOMATION  ·  CI/CD  ·  AI", font=eyebrow, fill=SKY)

    title_font = font(84, bold=True)
    first = name.split(" ")[0]
    draw.text((x - 4, 128), "I'm ", font=title_font, fill=INK)
    draw.text((x - 4 + draw.textlength("I'm ", font=title_font), 128), f"{first},", font=title_font, fill=SKY)
    role_size = 84
    while draw.textlength("Senior QA Engineer", font=font(role_size, bold=True)) > 600:
        role_size -= 2
    draw.text((x - 4, 232), "Senior QA Engineer", font=font(role_size, bold=True), fill=INK)

    draw.text((x, 340), "Test Automation & AI", font=font(30, bold=True), fill=INK)
    draw.text((x, 382), headline, font=font(26), fill=MUTED)

    # Proof row: three figures read from the site's own content.
    big, label = font(36, bold=True), font(18)
    col = x
    for value, caption in proof:
        draw.text((col, 444), value, font=big, fill=INK)
        draw.text((col, 492), caption, font=label, fill=MUTED)
        col += 200

    draw.line((x, 534, x + 600, 534), fill=LINE, width=2)
    small = font(22)
    draw.text((x, 548), "Playwright · Python · TypeScript · Defense & Security", font=small, fill=MUTED)
    draw.text((x, 580), domain, font=small, fill=SKY)

    out = ROOT / "public/og.png"
    img.convert("RGB").save(out, optimize=True)
    print(f"wrote {out} ({out.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
