"""Prepare generated lookbook photography and catalog color previews."""
import json
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parents[1]
art = root / "art"
assets = root / "dist" / "assets"


def save(image, target, width, quality=84):
    if image.width > width:
        image = image.resize((width, round(image.height * width / image.width)), Image.Resampling.LANCZOS)
    image.save(assets / target, quality=quality, method=3)


def crop_sheet(file, columns, rows, names, width):
    path = art / file
    if not path.exists():
        return
    with Image.open(path) as sheet:
        for index, name in enumerate(names):
            row, column = divmod(index, columns)
            edges = (
                round(sheet.width * column / columns), round(sheet.height * row / rows),
                round(sheet.width * (column + 1) / columns), round(sheet.height * (row + 1) / rows),
            )
            save(sheet.crop(edges).convert("RGB"), name, width)


def rgb(hex_color):
    return np.array([int(hex_color[i:i + 2], 16) for i in (1, 3, 5)], dtype="float32")


def recolor(image, target, base):
    pixels = np.asarray(image, dtype="float32")
    border = np.concatenate((pixels[:5].reshape(-1,3), pixels[-5:].reshape(-1,3),
                             pixels[:, :5].reshape(-1,3), pixels[:, -5:].reshape(-1,3)))
    background = np.median(border, axis=0)
    brightness = pixels @ np.array([.2126, .7152, .0722], dtype="float32")
    delta = np.linalg.norm(pixels - background, axis=2)
    light_base = np.mean(base) > 187
    threshold = 15 if light_base else 21
    membership = np.clip((delta - threshold) / 20, 0, 1)
    if np.count_nonzero(membership > .5) < 500:
        membership = np.clip((delta - 7) / 10, 0, 1)
    mask = Image.fromarray(np.uint8(membership * 255)).filter(ImageFilter.MedianFilter(3))
    alpha = np.asarray(mask, dtype="float32") / 255
    lit = brightness[alpha > .62]
    mid = np.median(lit) if lit.size else np.median(brightness)
    depth = (brightness - mid) * .82
    tint = np.clip(target[None, None, :] + depth[..., None], 0, 255)
    output = pixels * (1 - alpha[..., None]) + tint * alpha[..., None]
    return Image.fromarray(np.uint8(output))


campaign = art / "hero2.png"
if campaign.exists():
    with Image.open(campaign) as image:
        save(image.convert("RGB"), "hero-edition.webp", 1600, 86)
crop_sheet("looks2.png", 3, 1, ["look-street.webp", "look-tailor.webp", "look-night.webp"], 650)
for first, name in [(33,"catalog3.png"),(49,"catalog4.png"),(65,"catalog5.png"),(81,"catalog6.png"),(97,"catalog7.png"),(113,"catalog8.png"),(129,"catalog9.png")]:
    crop_sheet(name, 4, 4, [f"p{index:02}.webp" for index in range(first, first + 16)], 420)

js = "import {colors,products} from './dist/catalog.js'; console.log(JSON.stringify({colors,products}));"
data = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js], cwd=root))
for product in data["products"]:
    source = assets / f"p{product['styleId']:02}.webp"
    if not source.exists():
        continue
    with Image.open(source) as original:
        image = original.convert("RGB")
        image.thumbnail((355, 355))
        for shade in product["colors"][1:]:
            name = f"p{product['styleId']:02}-{shade.lower()}.webp"
            if (assets / name).exists():
                continue
            preview = recolor(image, rgb(data["colors"][shade]), rgb(data["colors"][product["color"]]))
            save(preview, name, 355, 77)
