from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1] / "src" / "extension" / "public" / "icons"
WEB_BRAND = Path(__file__).resolve().parents[1] / "public" / "brand"
SOURCE_MARK = Path(__file__).resolve().parent / "linksentry-mark-source.png"
# The page shows the mark at 28 px and the popup at 31 px, so this stays sharp at 3x and 4x.
MARK_SIZE = 128
BACKGROUND = (34, 211, 238, 255)
MARK = (3, 19, 26, 255)


def load_mark() -> Image.Image:
    mark = Image.open(SOURCE_MARK).convert("RGBA")
    alpha = mark.getchannel("A")
    bounds = alpha.getbbox()
    if bounds is None:
        raise ValueError("LinkSentry logo has no visible pixels")
    return mark.crop(bounds)


def draw_icon(size: int) -> Image.Image:
    scale = 8
    canvas_size = size * scale
    image = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    radius = max(2, round(size * 0.22)) * scale
    draw.rounded_rectangle((0, 0, canvas_size - 1, canvas_size - 1), radius=radius, fill=BACKGROUND)

    mark = load_mark()
    mark_size = round(canvas_size * 0.76)
    mark.thumbnail((mark_size, mark_size), Image.Resampling.LANCZOS)
    alpha = mark.getchannel("A")
    coloured_mark = Image.new("RGBA", mark.size, MARK)
    coloured_mark.putalpha(alpha)
    offset = ((canvas_size - mark.width) // 2, (canvas_size - mark.height) // 2)
    image.alpha_composite(coloured_mark, offset)

    return image.resize((size, size), Image.Resampling.LANCZOS)


def save_mark(path: Path, colour: int) -> None:
    alpha = Image.open(SOURCE_MARK).getchannel("A").resize((MARK_SIZE, MARK_SIZE), Image.Resampling.LANCZOS)
    mark = Image.new("LA", alpha.size, colour)
    mark.putalpha(alpha)
    mark.save(path, optimize=True)


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    save_mark(ROOT / "logo-mark.png", 0)
    save_mark(WEB_BRAND / "linksentry-mark.png", 0)
    save_mark(WEB_BRAND / "linksentry-mark-white.png", 255)
    for size in (16, 32, 48, 128):
        draw_icon(size).save(ROOT / f"icon-{size}.png", optimize=True)


if __name__ == "__main__":
    main()
