#!/usr/bin/env python3
"""Validate lobby visual pack JSON, JS syntax, PNG headers, and unit tests."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PACK_DIRS = [
    ROOT / "packs" / "resource_pack",
    ROOT / "packs" / "behavior_pack",
]
JS_FILES = list((ROOT / "packs" / "behavior_pack" / "scripts").rglob("*.js"))
FORBIDDEN_NAMES = {"config.js"}
MUST_NOT_EXIST = [
    ROOT / "packs" / "behavior_pack" / "scripts" / "lobby" / "index.js",
    ROOT / "packs" / "resource_pack" / "textures" / "terrain_texture.json",
    ROOT / "packs" / "resource_pack" / "sounds" / "sound_definitions.json",
]


def fail(msg: str) -> None:
    print(f"FAIL: {msg}")
    sys.exit(1)


def check_absent() -> None:
    for path in MUST_NOT_EXIST:
        if path.exists():
            fail(f"expected deleted: {path.relative_to(ROOT)}")
        print(f"ABSENT {path.relative_to(ROOT)}")


def check_json() -> int:
    count = 0
    for folder in PACK_DIRS:
        for path in sorted(folder.rglob("*.json")):
            if path.name in FORBIDDEN_NAMES:
                fail(f"refusing to inspect forbidden file {path}")
            try:
                json.loads(path.read_text(encoding="utf-8"))
            except json.JSONDecodeError as exc:
                fail(f"{path.relative_to(ROOT)}: {exc}")
            tool = subprocess.run(
                ["python3", "-m", "json.tool", str(path)],
                capture_output=True,
                text=True,
            )
            if tool.returncode != 0:
                fail(f"json.tool {path.relative_to(ROOT)}: {tool.stderr.strip()}")
            count += 1
            print(f"JSON OK  {path.relative_to(ROOT)}")
    hud = (ROOT / "packs" / "resource_pack" / "ui" / "hud_screen.json").read_text(encoding="utf-8")
    if "title_text" in hud:
        fail("hud_screen.json must not override vanilla title_text yet")
    print("HUD  OK  hud_screen.json is additive only")
    bp_manifest = json.loads((ROOT / "packs" / "behavior_pack" / "manifest.json").read_text(encoding="utf-8"))
    types = {module.get("type") for module in bp_manifest.get("modules", [])}
    if "script" in types:
        fail("staging behavior pack must not declare a script module")
    print("BP   OK  staging manifest has no script module")
    return count


def check_png() -> int:
    count = 0
    for path in sorted((ROOT / "packs").rglob("*.png")):
        data = path.read_bytes()
        if data[:8] != b"\x89PNG\r\n\x1a\n":
            fail(f"not a PNG: {path.relative_to(ROOT)}")
        count += 1
        print(f"PNG  OK  {path.relative_to(ROOT)}")
    return count


def check_js() -> int:
    count = 0
    for path in JS_FILES:
        result = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True)
        if result.returncode != 0:
            fail(f"{path.relative_to(ROOT)}: {result.stderr.strip()}")
        count += 1
        print(f"JS   OK  {path.relative_to(ROOT)}")
    menus = (ROOT / "packs" / "behavior_pack" / "scripts" / "lobby" / "lobby_menus.js").read_text(encoding="utf-8")
    for needle in ("camera.clear", "playerLeave", "runInterval", "runTimeout", "clearRun"):
        if needle not in menus:
            fail(f"lobby_menus.js missing auto-clear piece: {needle}")
    print("CAM  OK  join camera auto-clear hooks present")
    return count


def check_unit() -> None:
    result = subprocess.run(
        ["node", str(ROOT / "tests" / "arabic_shaper.test.mjs")],
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        fail(result.stderr.strip() or result.stdout.strip())
    print(result.stdout.strip())


def main() -> None:
    check_absent()
    json_count = check_json()
    png_count = check_png()
    js_count = check_js()
    check_unit()
    print(f"verified json={json_count} png={png_count} js={js_count}")


if __name__ == "__main__":
    main()
