#!/usr/bin/env python3
"""Generate placeholder pixel-art PNGs for the UHC lobby resource pack.

These are original 16x16 / 32x32 / 256x256 assets (nearest-neighbor scaled)
so the pack can load without missing-texture checkers. Muse can replace any
file in place; keep the same path and roughly the same silhouette.
"""
from __future__ import annotations

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "packs" / "resource_pack"

# Palette
OBS = (18, 16, 22, 255)
OBS2 = (32, 28, 38, 255)
GOLD = (212, 168, 74, 255)
GOLD2 = (244, 214, 122, 255)
GOLD3 = (156, 112, 42, 255)
EMBER = (196, 64, 48, 255)
EMER = (46, 168, 112, 255)
CREAM = (244, 232, 208, 255)
LANTERN = (255, 186, 74, 255)
CLEAR = (0, 0, 0, 0)
INK = (12, 10, 14, 255)


def write_png(path: Path, pixels: list[list[tuple[int, int, int, int]]]) -> None:
    height = len(pixels)
    width = len(pixels[0])
    raw = bytearray()
    for row in pixels:
        raw.append(0)
        for r, g, b, a in row:
            raw.extend((r, g, b, a))

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(png)


def blank(w: int, h: int, fill=CLEAR):
    return [[fill for _ in range(w)] for _ in range(h)]


def scale(pixels, factor: int):
    out = []
    for row in pixels:
        scaled_row = []
        for px in row:
            scaled_row.extend([px] * factor)
        for _ in range(factor):
            out.append(list(scaled_row))
    return out


def paint(grid: list[str], palette: dict[str, tuple[int, int, int, int]]):
    return [[palette[ch] for ch in row] for row in grid]


def pack_icon():
    # 32x32 crescent + lantern on obsidian, scaled to 256.
    g = [
        "................................",
        "................................",
        "..........##############........",
        "........##..............##......",
        ".......#..................#.....",
        "......#....................#....",
        ".....#......................#...",
        ".....#........GGGG..........#...",
        "....#.......GGG.............#...",
        "....#......GGG..............#...",
        "....#......GG...............#...",
        "....#......GG...............#...",
        "....#......GGG..............#...",
        "....#.......GGG.............#...",
        ".....#........GGGG..........#...",
        ".....#......................#...",
        "......#....................#....",
        ".......#..................#.....",
        "........##..............##......",
        "..........##############........",
        "................................",
        "..............LLLL..............",
        ".............L....L.............",
        ".............L.YY.L.............",
        ".............L.YY.L.............",
        ".............L....L.............",
        "..............LLLL..............",
        "...............LL...............",
        "................................",
        "................................",
        "................................",
        "................................",
    ]
    pal = {
        ".": OBS,
        "#": GOLD3,
        "G": GOLD2,
        "L": GOLD,
        "Y": LANTERN,
    }
    return scale(paint(g, pal), 8)


def compass():
    g = [
        "................",
        ".....######.....",
        "...##......##...",
        "..#....GG....#..",
        ".#....G..G....#.",
        ".#...G....G...#.",
        "#....G.RR.G....#",
        "#...G..RR..G...#",
        "#...G..RR..G...#",
        "#....G.RR.G....#",
        ".#...G....G...#.",
        ".#....G..G....#.",
        "..#....GG....#..",
        "...##......##...",
        ".....######.....",
        "................",
    ]
    pal = {".": CLEAR, "#": GOLD3, "G": GOLD, "R": EMBER}
    return scale(paint(g, pal), 2)


def banner():
    g = [
        "................",
        "..############..",
        "..#..........#..",
        "..#.GGGGGGGG.#..",
        "..#.G......G.#..",
        "..#.G.EEEE.G.#..",
        "..#.G.E..E.G.#..",
        "..#.G.EEEE.G.#..",
        "..#.G......G.#..",
        "..#.GGGGGGGG.#..",
        "..#..........#..",
        "..############..",
        "......#..#......",
        "......#..#......",
        "......#..#......",
        "................",
    ]
    pal = {".": CLEAR, "#": GOLD3, "G": GOLD, "E": EMBER}
    return scale(paint(g, pal), 2)


def star():
    g = [
        "................",
        ".......##.......",
        "......#GG#......",
        "......#GG#......",
        "..#####GG#####..",
        ".#GGGGGGGGGGGG#.",
        "..##GGGGGGGG##..",
        "....#GGGGGG#....",
        "...#GG#..#GG#...",
        "..#GG#....#GG#..",
        ".#G#........#G#.",
        ".##..........##.",
        "................",
        "................",
        "................",
        "................",
    ]
    pal = {".": CLEAR, "#": GOLD3, "G": GOLD2}
    return scale(paint(g, pal), 2)


def scroll():
    g = [
        "................",
        "...##########...",
        "..#CCCCCCCCCC#..",
        "..#C........C#..",
        "..#C.GGGGGG.C#..",
        "..#C........C#..",
        "..#C.GGGGGG.C#..",
        "..#C........C#..",
        "..#C.GGGG...C#..",
        "..#C........C#..",
        "..#CCCCCCCCCC#..",
        "...##########...",
        "................",
        "................",
        "................",
        "................",
    ]
    pal = {".": CLEAR, "#": GOLD3, "C": CREAM, "G": GOLD}
    return scale(paint(g, pal), 2)


def panel():
    # 16x16 nine-slice friendly dark panel with gold edge.
    px = blank(16, 16, OBS2)
    for i in range(16):
        px[0][i] = GOLD3
        px[15][i] = GOLD3
        px[i][0] = GOLD3
        px[i][15] = GOLD3
    for i in range(1, 15):
        px[1][i] = OBS
        px[14][i] = OBS
        px[i][1] = OBS
        px[i][14] = OBS
    return px


def crescent_icon():
    g = [
        "................",
        "......####......",
        "....##GGGG#.....",
        "...#GGG.........",
        "..#GG...........",
        "..#GG...........",
        ".#GG............",
        ".#GG............",
        ".#GG............",
        "..#GG...........",
        "..#GG...........",
        "...#GGG.........",
        "....##GGGG#.....",
        "......####......",
        "................",
        "................",
    ]
    pal = {".": CLEAR, "#": GOLD3, "G": GOLD2}
    return paint(g, pal)


def glyph_sheet():
    """256x256 glyph_E0 sheet. E0xx icons occupy 16x16 cells."""
    sheet = blank(256, 256, CLEAR)
    icons = {
        (0, 0): crescent_icon(),  # E000 crescent
        (1, 0): scale_icon_from_item(compass()),
        (2, 0): scale_icon_from_item(banner()),
        (3, 0): scale_icon_from_item(star()),
        (4, 0): scale_icon_from_item(scroll()),
        (5, 0): heart_icon(EMER),
        (6, 0): heart_icon(EMBER),
        (7, 0): border_icon(),
    }
    for (cx, cy), icon in icons.items():
        for y in range(16):
            for x in range(16):
                sheet[cy * 16 + y][cx * 16 + x] = icon[y][x]
    return sheet


def scale_icon_from_item(item32):
    # Downsample 32x32 nearest to 16x16.
    return [[item32[y * 2][x * 2] for x in range(16)] for y in range(16)]


def heart_icon(color):
    g = [
        "................",
        "................",
        "...##....##.....",
        "..#CC#..#CC#....",
        ".#CCCC##CCCC#...",
        ".#CCCCCCCCCC#...",
        ".#CCCCCCCCCC#...",
        "..#CCCCCCCC#....",
        "...#CCCCCC#.....",
        "....#CCCC#......",
        ".....#CC#.......",
        "......##........",
        "................",
        "................",
        "................",
        "................",
    ]
    pal = {".": CLEAR, "#": INK, "C": color}
    return paint(g, pal)


def border_icon():
    g = [
        "................",
        "..############..",
        "..#..........#..",
        "..#..........#..",
        "..#...####...#..",
        "..#...#..#...#..",
        "..#...#..#...#..",
        "..#...####...#..",
        "..#..........#..",
        "..#..........#..",
        "..############..",
        "................",
        "................",
        "................",
        "................",
        "................",
    ]
    pal = {".": CLEAR, "#": GOLD}
    return paint(g, pal)


def main() -> None:
    write_png(ROOT / "pack_icon.png", pack_icon())
    write_png(ROOT / "textures" / "items" / "uhc_menu_compass.png", compass())
    write_png(ROOT / "textures" / "items" / "uhc_team_banner.png", banner())
    write_png(ROOT / "textures" / "items" / "uhc_cosmetic_star.png", star())
    write_png(ROOT / "textures" / "items" / "uhc_rules_scroll.png", scroll())
    write_png(ROOT / "textures" / "ui" / "uhc_panel.png", panel())
    write_png(ROOT / "textures" / "ui" / "uhc_crescent.png", crescent_icon())
    write_png(ROOT / "font" / "glyph_E0.png", glyph_sheet())
    print(f"wrote placeholder textures under {ROOT}")


if __name__ == "__main__":
    main()
