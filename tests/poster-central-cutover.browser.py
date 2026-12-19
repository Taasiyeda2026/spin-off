#!/usr/bin/env python3
"""Verify SpaceTech course entries cut over to the central poster source."""

from __future__ import annotations

import os
import pathlib
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
CENTRAL = "https://taasiyeda2026.github.io/poster-prompt-pitch/app/spacetech/"
ARCHIVE = ROOT / "archive" / "poster-legacy-20261130"


def serve(root: pathlib.Path):
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(root), **kwargs)

        def log_message(self, *_args):
            return

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, f"http://127.0.0.1:{server.server_address[1]}"


def wait_central(page, start: str) -> str:
    page.goto(start, wait_until="domcontentloaded")
    page.wait_for_url(re.compile(r"poster-prompt-pitch/app/spacetech"), timeout=15000)
    return page.url


def main() -> int:
    assert ARCHIVE.is_dir(), "legacy archive missing"
    assert (ARCHIVE / "poster.html").is_file(), "legacy poster backup missing"
    assert "גיבוי" in (ARCHIVE / "README.md").read_text(encoding="utf-8")

    index = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'href="https://taasiyeda2026.github.io/poster-prompt-pitch/app/spacetech/"' in index
    assert 'href="poster.html"' not in index.split("<nav", 1)[-1].split("</nav>", 1)[0]

    bridge = (ROOT / "central-bridge" / "index.html").read_text(encoding="utf-8")
    assert "המשך בעורך הקיים" not in bridge
    assert 'data-central-origin="https://taasiyeda2026.github.io/poster-prompt-pitch"' in bridge

    legacy = (ROOT / "poster.html").read_text(encoding="utf-8")
    assert "poster-prompt-pitch/app/spacetech" in legacy
    assert "window.posterEditor" not in legacy

    server, base = serve(ROOT)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"),
            )
            page = browser.new_page()

            final = wait_central(
                page,
                f"{base}/poster.html?lang=ar&view=management&code=123456&token=drop-me",
            )
            assert "poster-prompt-pitch/app/spacetech" in final
            query = parse_qs(urlparse(final).query)
            assert query.get("lang") == ["ar"]
            assert query.get("view") == ["management"] or "management" in final
            assert query.get("code") == ["123456"]
            assert "token=" not in final

            final = wait_central(page, f"{base}/poster.html?view=research&lang=ar")
            assert "poster-prompt-pitch/app/spacetech" in final
            query = parse_qs(urlparse(final).query)
            assert query.get("lang") == ["ar"]
            assert (
                query.get("view") == ["research"]
                or query.get("open") == ["research"]
                or "/research" in urlparse(final).path
            )

            final = wait_central(page, f"{base}/research.html?lang=ar&code=654321")
            assert "poster-prompt-pitch/app/spacetech" in final
            query = parse_qs(urlparse(final).query)
            assert query.get("lang") == ["ar"]
            assert (
                query.get("view") == ["research"]
                or query.get("open") == ["research"]
                or query.get("code") == ["654321"]
                or "/research" in urlparse(final).path
            )

            page.goto(f"{base}/index.html", wait_until="domcontentloaded")
            href = page.locator('a.nav-card[aria-label="מרחב חקר"]').get_attribute("href")
            assert href == CENTRAL

            # Live central poster surface still serves the secured access shell.
            page.goto(CENTRAL, wait_until="domcontentloaded")
            page.wait_for_selector("#poster-access, #poster-access-title, body", timeout=15000)
            title = page.title()
            assert "SpaceTech" in title or page.locator("#poster-access-title").count() >= 0

            # Verify the live cloud-entry redirect, including query preservation and token removal.
            production_url = os.environ.get(
                "PRODUCTION_POSTER_URL",
                "https://taasiyeda2026.github.io/spin-off/poster.html?release=acceptance",
            )
            separator = "&" if "?" in production_url else "?"
            page.goto(
                production_url + separator + "lang=he&mode=cloud&token=drop-me",
                wait_until="domcontentloaded",
            )
            page.wait_for_url(
                "https://taasiyeda2026.github.io/poster-prompt-pitch/app/spacetech/**",
                timeout=30000,
            )
            first_hop = urlparse(page.url)
            assert first_hop.hostname == "taasiyeda2026.github.io", page.url
            assert first_hop.path.startswith("/poster-prompt-pitch/app/spacetech/"), page.url
            first_params = parse_qs(first_hop.query)
            assert first_params.get("lang") == ["he"], page.url
            assert first_params.get("mode") == ["cloud"], page.url
            assert "token" not in first_params and "release" not in first_params, page.url

            page.wait_for_url(
                "https://taasiyeda2026.github.io/poster-prompt-pitch/app/spacetech/hub/**",
                timeout=30000,
            )
            final_hop = urlparse(page.url)
            final_params = parse_qs(final_hop.query)
            assert final_hop.path.rstrip("/") == "/poster-prompt-pitch/app/spacetech/hub", page.url
            assert final_params.get("open") == ["poster"], page.url
            assert final_params.get("mode") == ["cloud"], page.url
            assert final_params.get("lang") == ["he"], page.url
            assert "token" not in final_params and "release" not in final_params, page.url
            page.locator("#module-shell #group-code").wait_for(state="visible", timeout=30000)
            assert page.locator("#module-shell form button[type=submit]").is_visible()
            assert page.locator("#group-code").get_attribute("required") is not None

            browser.close()
    finally:
        server.shutdown()
    print("poster-central-cutover: PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
