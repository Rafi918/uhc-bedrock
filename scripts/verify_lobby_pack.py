#!/usr/bin/env python3
"""Validate lobby visual pack JSON, JS syntax, PNG headers, and Arabic unit tests."""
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
FORBIDDEN = {"config.js"}


def fail(msg: str) -> None:
    print(f"FAIL: {msg}")
    sys.exit(1)


def check_json() -> int:
    count = 0
    for folder in PACK_DIRS:
        for path in sorted(folder.rglob("*.json")):
            if path.name in FORBIDDEN:
                fail(f"refusing to inspect forbidden file {path}")
            try:
                json.loads(path.read_text(encoding="utf-8"))
            except json.JSONDecodeError as exc:
                fail(f"{path.relative_to(ROOT)}: {exc}")
            count += 1
            print(f"JSON OK  {path.relative_to(ROOT)}")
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
    json_count = check_json()
    png_count = check_png()
    js_count = check_js()
    check_unit()
    print(f"verified json={json_count} png={png_count} js={js_count}")


if __name__ == "__main__":
    main()
