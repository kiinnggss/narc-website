#!/usr/bin/env python3
"""
Builds a single-request, instant-paint index.html by inlining styles.css,
script.js, and WebP-compressed versions of the real assets in assets/.
"""

import base64
import io
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")


def to_webp_data_uri(filename, max_size=None, quality=80, square_crop=False):
    path = os.path.join(ASSETS, filename)
    with Image.open(path) as im:
        im = im.convert("RGB")
        if square_crop:
            w, h = im.size
            side = min(w, h)
            left = (w - side) // 2
            top = (h - side) // 2
            im = im.crop((left, top, left + side, top + side))
        if max_size:
            im.thumbnail(max_size, Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format="WEBP", quality=quality, method=6)
        raw = buf.getvalue()
    encoded = base64.b64encode(raw).decode("ascii")
    print(f"Inlined {filename}: {im.size[0]}x{im.size[1]} WebP ({len(raw)} bytes)")
    return "data:image/webp;base64," + encoded


def main():
    with open(os.path.join(ROOT, "template.html"), "r", encoding="utf-8") as fh:
        html = fh.read()
    with open(os.path.join(ROOT, "styles.css"), "r", encoding="utf-8") as fh:
        css = fh.read()
    with open(os.path.join(ROOT, "script.js"), "r", encoding="utf-8") as fh:
        js = fh.read()

    replacements = {
        "/* INLINE_STYLES */": css,
        "/* INLINE_SCRIPT */": js,
        "{{IMG_EMBLEM}}": to_webp_data_uri("narc-emblem.jpg", (360, 360), quality=82, square_crop=True),
        "{{IMG_SALUTE}}": to_webp_data_uri("rangers-salute.jpg", (1080, 607), quality=78),
        "{{IMG_FORMATION}}": to_webp_data_uri("rangers-formation.jpg", (1000, 750), quality=78),
        "{{IMG_OFFICER}}": to_webp_data_uri("rangers-officer.jpg", (760, 1014), quality=78),
    }

    for token, value in replacements.items():
        if token not in html:
            raise RuntimeError(f"Missing placeholder {token} in template.html")
        html = html.replace(token, value)

    out_path = os.path.join(ROOT, "index.html")
    with open(out_path, "w", encoding="utf-8") as fh:
        fh.write(html)
    print(f"Wrote {out_path} ({os.path.getsize(out_path)} bytes)")


if __name__ == "__main__":
    main()
