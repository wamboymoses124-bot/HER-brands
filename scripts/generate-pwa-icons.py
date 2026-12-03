"""Build PWA icons from the HB monogram onto the blush background."""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src" / "app" / "icon.png"
OUT = ROOT / "public" / "icons"
BLUSH = (243, 201, 210, 255)


def canvas(size: int, pad_ratio: float) -> Image.Image:
    mark = Image.open(SOURCE).convert("RGBA")
    plate = Image.new("RGBA", (size, size), BLUSH)
    inner = max(1, int(size * (1 - pad_ratio * 2)))
    mark.thumbnail((inner, inner), Image.Resampling.LANCZOS)
    plate.paste(mark, ((size - mark.width) // 2, (size - mark.height) // 2), mark)
    return plate.convert("RGB")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for size in (72, 96, 128, 144, 152, 180, 192, 384, 512):
        canvas(size, 0.1).save(OUT / f"icon-{size}.png", optimize=True)
    for size in (192, 512):
        canvas(size, 0.22).save(OUT / f"maskable-{size}.png", optimize=True)
    canvas(180, 0.12).save(ROOT / "public" / "apple-touch-icon.png", optimize=True)
    canvas(180, 0.12).save(ROOT / "src" / "app" / "apple-icon.png", optimize=True)
    canvas(32, 0.08).save(ROOT / "src" / "app" / "icon.png", optimize=True)
    print("icons ready")


if __name__ == "__main__":
    main()
