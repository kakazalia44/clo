from PIL import Image
import numpy as np
from pathlib import Path

sources = {
    "1796762129810.jpg": "assets/kloshoins.png",
    "1796762148474.jpg": "assets/shopkeeper.png",
    "1796762237367.jpg": "assets/shop-counter.png",
}
Path("assets").mkdir(exist_ok=True)
for source, target in sources.items():
    im = Image.open(source).convert("RGB")
    rgb = np.asarray(im, dtype=np.float32)
    # Chroma key: remove magenta and its JPEG/anti-aliased fringe.
    magenta = np.array([255.0, 0.0, 255.0], dtype=np.float32)
    distance = np.sqrt(np.sum((rgb - magenta) ** 2, axis=2))
    alpha = np.clip((distance - 8.0) / 105.0, 0.0, 1.0)
    # Unmix magenta spill at semi-transparent edge pixels.
    a = np.maximum(alpha[..., None], 0.04)
    fg = (rgb - (1.0 - a) * magenta) / a
    fg = np.clip(fg, 0, 255)
    out = np.dstack((fg, alpha * 255.0)).astype(np.uint8)
    Image.fromarray(out, "RGBA").save(target, optimize=True)
    print(f"{source} -> {target} ({im.width}x{im.height})")
# The shelving image has no magenta background; retain it unchanged as PNG.
Image.open("1796762202117.jpg").convert("RGB").save("assets/shop-background.png", optimize=True)
