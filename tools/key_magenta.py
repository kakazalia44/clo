#!/usr/bin/env python3
"""Вырезает магента-фон (#FF00FF) и сохраняет прозрачный WebP.
Использование: python3 tools/key_magenta.py in.jpg out.webp [ширина]
Нужны: pillow, numpy, scipy. Вырезаются и «карманы» магенты внутри рисунка."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi

def key(src, dst, maxw=None):
    a = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = np.minimum(r, b) - g
    mag = (np.minimum(r, b) > 105) & (g < 150) & (k > 58) & (np.abs(r - b) < 115)
    mag = ndi.binary_opening(mag) | (mag & ndi.binary_dilation(ndi.binary_opening(mag, iterations=2), iterations=2))
    al = np.where(mag, np.clip((125 - k) / 48, 0, 1), 1.0)
    al = np.where(mag & (al <= .02), 0, al)
    s = np.where(mag, np.maximum(al, .02), 1.0)
    rgb = np.where(mag[..., None], np.clip((a - (1 - s[..., None]) * 255) / s[..., None], 0, 255), a)
    im = Image.fromarray(np.dstack([rgb, al * 255]).astype(np.uint8), "RGBA")
    if maxw and im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(dst, "WEBP", quality=88, method=6)

if __name__ == "__main__":
    key(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else None)
