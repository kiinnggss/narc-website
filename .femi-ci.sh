#!/usr/bin/env bash
set -euo pipefail

echo "Checking required static site files..."
for f in index.html template.html styles.css script.js google-apps-script.js scripts/build-inline.py; do
  test -s "$f" || { echo "Missing or empty required file: $f" >&2; exit 1; }
done
test -f .nojekyll || { echo "Missing .nojekyll" >&2; exit 1; }

echo "Checking JavaScript syntax..."
node --check script.js
node --check google-apps-script.js

echo "Checking assets and ensuring no generated placeholder images remain..."
python3 - <<'PY'
import os, sys

required = [
    "assets/narc-emblem.jpg",
    "assets/rangers-salute.jpg",
    "assets/rangers-formation.jpg",
    "assets/rangers-officer.jpg",
]
for p in required:
    if not (os.path.isfile(p) and os.path.getsize(p) > 0):
        print(f"Missing or empty asset: {p}", file=sys.stderr)
        sys.exit(1)

forbidden = [
    "hero-parade.jpg",
    "gallery-community.jpg",
    "gallery-drill.jpg",
    "gallery-briefing.jpg",
]
present = set(os.listdir("assets"))
leftover = [f for f in forbidden if f in present]
if leftover:
    print(f"Forbidden placeholder assets still present: {leftover}", file=sys.stderr)
    sys.exit(1)

with open("index.html", "r", encoding="utf-8") as fh:
    html = fh.read()

if 'loading="lazy"' in html:
    print('index.html must not use loading="lazy"', file=sys.stderr)
    sys.exit(1)

if html.count("data:image/webp;base64,") < 4:
    print("Expected 4 unique inlined WebP images in index.html", file=sys.stderr)
    sys.exit(1)

size_bytes = os.path.getsize("index.html")
if size_bytes > 600 * 1024:
    print(f"index.html exceeds 600 KB inline budget: {size_bytes} bytes", file=sys.stderr)
    sys.exit(1)

if 'fetchpriority="high"' not in html:
    print('Expected fetchpriority="high" on hero assets in index.html', file=sys.stderr)
    sys.exit(1)

for token in ("/* INLINE_STYLES */", "/* INLINE_SCRIPT */", "{{IMG_"):
    if token in html:
        print(f"Unreplaced template token in index.html: {token}", file=sys.stderr)
        sys.exit(1)

print("Verified real assets and inlined instant-paint index.html.")
PY

echo "Checking CSS brace balance..."
python3 - <<'PY'
import sys
with open("styles.css", "r", encoding="utf-8") as fh:
    css = fh.read()
if css.count("{") != css.count("}"):
    print("Unbalanced braces in styles.css", file=sys.stderr)
    sys.exit(1)
print("styles.css brace balance OK")
PY

echo "All static site checks passed."
