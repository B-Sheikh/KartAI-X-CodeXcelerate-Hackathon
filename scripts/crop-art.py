from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
art = root / "art"
target = root / "dist" / "assets"

def save(image, name, width, quality):
    if image.width > width:
        image = image.resize((width, round(image.height * width / image.width)), Image.Resampling.LANCZOS)
    image.save(target / (name + ".webp"), quality=quality, method=6)

with Image.open(art / "campaign.png") as campaign:
    save(campaign.convert("RGB"), "campaign", 1600, 87)

with Image.open(art / "editorial.png") as editorial:
    for index, name in enumerate(("formal", "party", "casual")):
        left = round(editorial.width * index / 3)
        right = round(editorial.width * (index + 1) / 3)
        save(editorial.crop((left, 0, right, editorial.height)).convert("RGB"), "edit-" + name, 650, 86)

for batch, file in enumerate(("catalog.png", "catalog2.png")):
    path = art / file
    if not path.exists():
        continue
    with Image.open(path) as sheet:
        for row in range(4):
            for column in range(4):
                left = round(sheet.width * column / 4)
                right = round(sheet.width * (column + 1) / 4)
                top = round(sheet.height * row / 4)
                bottom = round(sheet.height * (row + 1) / 4)
                product = sheet.crop((left, top, right, bottom)).convert("RGB")
                save(product, f"p{batch * 16 + row * 4 + column + 1:02}", 460, 88)
