#!/usr/bin/env python3
"""Prepare the generated travel photographs for the web.

- Package cards: 4:3, 960 x 720
- Hero: 16:9, 1344 x 756
- Editorial band: 21:9 crop, 1344 x 576

Every photograph gets the same light grade so the set reads as one film stock:
saturation pulled back slightly, blacks lifted a touch, highlights rolled off,
and very fine grain. Nothing heavy — the point is to look like daylight.
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "raw-img"
OUT = ROOT / "public" / "images"
OUT.mkdir(parents=True, exist_ok=True)

PACKAGES = [
    "p-kashmir",
    "p-kerala",
    "p-ladakh",
    "p-meghalaya",
    "p-bali",
    "p-kyoto",
    "p-swiss",
    "p-cappadocia",
]


def crop_ratio(im: Image.Image, ratio: float, cx: float = 0.5, cy: float = 0.5) -> Image.Image:
    w, h = im.size
    target_w, target_h = w, int(round(w / ratio))
    if target_h > h:
        target_h = h
        target_w = int(round(h * ratio))
    left = int(round(w * cx - target_w / 2))
    top = int(round(h * cy - target_h / 2))
    left = max(0, min(w - target_w, left))
    top = max(0, min(h - target_h, top))
    return im.crop((left, top, left + target_w, top + target_h))


def grade(im: Image.Image, seed: int) -> Image.Image:
    """One shared grade: muted colour, matte blacks, soft highlights, fine grain."""
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0

    # Saturation −9% around luma
    luma = arr @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    arr = luma[..., None] + (arr - luma[..., None]) * 0.91

    # Matte curve: lift blacks a hair, roll highlights off below white
    arr = 0.014 + arr * 0.972
    arr = np.clip(arr, 0.0, 1.0)

    # Fine grain (luma only), deterministic per file
    rng = np.random.default_rng(seed)
    grain = rng.normal(0.0, 0.0075, size=arr.shape[:2]).astype(np.float32)
    arr = np.clip(arr + grain[..., None], 0.0, 1.0)

    return Image.fromarray((arr * 255.0 + 0.5).astype(np.uint8), "RGB")


def save(im: Image.Image, name: str, quality: int) -> None:
    dst = OUT / name
    im.save(dst, "WEBP", quality=quality, method=6)
    print(f"{name:28s} {im.size[0]}x{im.size[1]:<5d} {dst.stat().st_size / 1024:7.1f} KB")


def main() -> None:
    for i, name in enumerate(PACKAGES):
        im = Image.open(RAW / f"{name}.png").convert("RGB")
        im = crop_ratio(im, 4 / 3)
        im = im.resize((960, 720), Image.LANCZOS)
        save(grade(im, 100 + i), f"{name.replace('p-', 'pkg-')}.webp", 80)

    hero = Image.open(RAW / "hero-dal-lake.png").convert("RGB")
    hero = hero.resize((1344, round(1344 * hero.height / hero.width)), Image.LANCZOS)
    save(grade(hero, 7), "hero-dal-lake.webp", 80)

    band = Image.open(RAW / "band-amalfi.png").convert("RGB")
    band = crop_ratio(band, 21 / 9, cy=0.62)
    band = band.resize((1344, round(1344 * band.height / band.width)), Image.LANCZOS)
    save(grade(band, 11), "band-amalfi.webp", 78)


if __name__ == "__main__":
    main()
