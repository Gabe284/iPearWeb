#!/usr/bin/env python3
"""Validate local href/src targets for the published iPearWeb pages."""
from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys

ROOT = Path(__file__).resolve().parents[1]
PAGES = (
    ROOT / "index.html",
    ROOT / "device.html",
    ROOT / "install" / "index.html",
)

class ReferenceParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.references: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = dict(attrs)
        for name in ("href", "src"):
            value = attr_map.get(name)
            if value:
                self.references.append(value.strip())

def main() -> int:
    failures: list[str] = []
    for page in PAGES:
        if not page.is_file():
            failures.append(f"Missing page: {page.relative_to(ROOT)}")
            continue
        parser = ReferenceParser()
        parser.feed(page.read_text(encoding="utf-8"))
        for reference in parser.references:
            parts = urlsplit(reference)
            if parts.scheme or parts.netloc or not parts.path:
                continue
            target_path = (page.parent / unquote(parts.path)).resolve()
            if target_path.is_dir():
                target_path = target_path / "index.html"
            if not target_path.is_file():
                failures.append(
                    f"{page.relative_to(ROOT)} -> {reference} "
                    f"(missing {target_path.relative_to(ROOT) if target_path.is_relative_to(ROOT) else target_path})"
                )
    if failures:
        print("Site reference validation failed:")
        for failure in failures:
            print(f" - {failure}")
        return 1
    print(f"Validated local links and assets in {len(PAGES)} HTML pages.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
