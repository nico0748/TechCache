#!/usr/bin/env python3
"""Generate placeholder square PNG icons for TechCache.

Produces flat-color rounded-square icons with a "T" glyph rendered as a
simple bitmap. No external dependencies — uses only stdlib (zlib, struct).
Regenerate by running `python3 scripts/generate-placeholder-icons.py`.
"""

from __future__ import annotations

import os
import struct
import sys
import zlib

SIZES = [16, 32, 48, 128]
BG = (9, 105, 218, 255)        # #0969da (accent)
FG = (255, 255, 255, 255)
TRANSPARENT = (0, 0, 0, 0)
ICON_DIR = os.path.join(os.path.dirname(__file__), "..", "icons")


def write_png(path: str, pixels: list[list[tuple[int, int, int, int]]]) -> None:
    height = len(pixels)
    width = len(pixels[0])
    raw = bytearray()
    for row in pixels:
        raw.append(0)  # filter type: None
        for r, g, b, a in row:
            raw.extend((r, g, b, a))

    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    signature = b"\x89PNG\r\n\x1a\n"
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), 9)
    png = signature + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    with open(path, "wb") as fp:
        fp.write(png)


def rounded_square(size: int, radius: int) -> list[list[tuple[int, int, int, int]]]:
    pixels = [[TRANSPARENT] * size for _ in range(size)]
    for y in range(size):
        for x in range(size):
            inside = True
            corners = [
                (radius, radius),
                (size - 1 - radius, radius),
                (radius, size - 1 - radius),
                (size - 1 - radius, size - 1 - radius),
            ]
            cx_in = radius <= x <= size - 1 - radius
            cy_in = radius <= y <= size - 1 - radius
            if not (cx_in or cy_in):
                inside = False
                for cx, cy in corners:
                    if (x - cx) ** 2 + (y - cy) ** 2 <= radius**2:
                        inside = True
                        break
            if inside:
                pixels[y][x] = BG
    return pixels


def draw_T(pixels: list[list[tuple[int, int, int, int]]], size: int) -> None:
    # Crossbar
    bar_top = int(size * 0.28)
    bar_bottom = bar_top + max(2, size // 10)
    bar_left = int(size * 0.22)
    bar_right = int(size * 0.78)
    # Stem
    stem_left = int(size * 0.44)
    stem_right = int(size * 0.56)
    stem_top = bar_top
    stem_bottom = int(size * 0.78)
    for y in range(size):
        for x in range(size):
            in_bar = bar_top <= y < bar_bottom and bar_left <= x < bar_right
            in_stem = stem_top <= y < stem_bottom and stem_left <= x < stem_right
            if in_bar or in_stem:
                pixels[y][x] = FG


def main() -> int:
    os.makedirs(ICON_DIR, exist_ok=True)
    for size in SIZES:
        radius = max(2, size // 6)
        pixels = rounded_square(size, radius)
        draw_T(pixels, size)
        out = os.path.join(ICON_DIR, f"icon-{size}.png")
        write_png(out, pixels)
        print(f"wrote {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
