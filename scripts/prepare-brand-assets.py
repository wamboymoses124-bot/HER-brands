"""Copy the owner's brand files and build a transparent header logo.

The portfolio board stays out of public/. It is reference only.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "brand"
PRIVATE = ROOT / "brand-assets" / "reference"
SOURCES = [
    Path("/cursor/stores/bot/her-brands"),
    Path("/agent/uploads"),
]

FILES = {
    "her-brands-master-logo.png": "her-brands-master-logo.png",
    "glow-by-her-logo.png": "glow-by-her-logo.png",
    "glossed-by-her-product-visual.png": "glossed-by-her-hero.png",
    "her-brands-portfolio-board.png": None,
}


def find(name: str) -> Path | None:
    for folder in SOURCES:
        candidate = folder / name
        if candidate.exists():
            return candidate
        matches = sorted(folder.glob(name.replace(".png", "*"))) if folder.exists() else []
        if matches:
            return matches[0]
    return None


def knockout(image: Image.Image, threshold: float = 58, feather: float = 16) -> Image.Image:
    rgba = np.array(image.convert("RGBA")).astype(np.float32)
    background = rgba[2, 2, :3]
    distance = np.sqrt(((rgba[:, :, :3] - background) ** 2).sum(axis=2))
    alpha = np.clip((distance - (threshold - feather)) / (2 * feather), 0, 1) * 255
    rgba[:, :, 3] = np.minimum(rgba[:, :, 3], alpha)
    return Image.fromarray(rgba.astype(np.uint8), "RGBA")


def trim(image: Image.Image, pad: int = 16) -> Image.Image:
    alpha = np.array(image.split()[-1])
    ys, xs = np.where(alpha > 12)
    if len(xs) == 0:
        return image
    left = max(0, int(xs.min()) - pad)
    top = max(0, int(ys.min()) - pad)
    right = min(image.width, int(xs.max()) + pad)
    bottom = min(image.height, int(ys.max()) + pad)
    return image.crop((left, top, right, bottom))


def content_rows(alpha: np.ndarray, threshold: int = 12) -> tuple[int, int]:
    rows = np.where((alpha > threshold).any(axis=1))[0]
    if len(rows) == 0:
        return 0, alpha.shape[0]
    return int(rows.min()), int(rows.max())


def main() -> None:
    PUBLIC.mkdir(parents=True, exist_ok=True)
    PRIVATE.mkdir(parents=True, exist_ok=True)
    copied = 0
    for source_name, public_name in FILES.items():
        source = find(source_name)
        if not source:
            print(f"missing {source_name}")
            continue
        if public_name is None:
            target = PRIVATE / source_name
        else:
            target = PUBLIC / public_name
        target.write_bytes(source.read_bytes())
        print(f"copied {source} -> {target.relative_to(ROOT)}")
        copied += 1
    master = PUBLIC / "her-brands-master-logo.png"
    if not master.exists():
        raise SystemExit("Master logo was not copied")
    original = Image.open(master)
    clear = knockout(original)
    full = trim(clear, pad=28)
    full.save(PUBLIC / "her-brands-logo-full.png")
    alpha = np.array(full.split()[-1])
    filled = (alpha > 12).any(axis=1)
    regions: list[tuple[int, int]] = []
    start = None
    for y, on in enumerate(filled):
        if on and start is None:
            start = y
        elif not on and start is not None:
            if y - start > 10:
                regions.append((start, y))
            start = None
    if start is not None and len(filled) - start > 10:
        regions.append((start, len(filled)))
    # Bands are the monogram, the HER BRANDS line, then the script tagline.
    if len(regions) >= 3:
        header = trim(full.crop((0, 0, full.width, regions[-2][1])), pad=8)
        monogram = trim(full.crop((0, regions[0][0], full.width, regions[0][1])), pad=20)
    elif len(regions) >= 2:
        header = trim(full.crop((0, 0, full.width, regions[1][1])), pad=8)
        monogram = trim(full.crop((0, regions[0][0], full.width, regions[0][1])), pad=20)
    else:
        header = full
        monogram = full
    header.save(PUBLIC / "her-brands-logo-header.png")
    split_at = regions[0][1] if regions else 0
    side = max(monogram.width, monogram.height) + 80
    icon = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    icon.paste(monogram, ((side - monogram.width) // 2, (side - monogram.height) // 2), monogram)
    icon = icon.resize((512, 512), Image.Resampling.LANCZOS)
    icon.save(ROOT / "src" / "app" / "icon.png")
    icon.save(ROOT / "src" / "app" / "apple-icon.png")
    og = original.convert("RGB")
    og.thumbnail((1200, 630), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (1200, 630), tuple(original.convert("RGB").getpixel((2, 2))))
    canvas.paste(og, ((1200 - og.width) // 2, (630 - og.height) // 2))
    canvas.save(ROOT / "src" / "app" / "opengraph-image.png")
    print("full", full.size, "header", header.size, "monogram split", split_at)
    if copied < 3:
        raise SystemExit("Expected the logo files in the bot store or uploads")


if __name__ == "__main__":
    main()
