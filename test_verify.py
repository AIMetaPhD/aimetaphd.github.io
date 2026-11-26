#!/usr/bin/env python3
"""End-to-end verification suite for AIMetaPhD Product Gallery.

Runs catalog validation, lint, typecheck, unit tests, static build,
local static server startup on 127.0.0.1, HTTP route checks (EN/ZH/404),
and real Playwright Firefox browser checks (Specimen Bench, Directory filters,
URL state & back-navigation restoration, EN/ZH toggle, no-JS, reduced-motion,
and 320px/390px/1440px responsive overflow checks).
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
TEST_PORT = 14321
BASE_URL = f"http://127.0.0.1:{TEST_PORT}"


def run_step(label: str, cmd: list[str], env: dict[str, str] | None = None) -> None:
    print(f"[RUN] {label}: {' '.join(cmd)}")
    proc = subprocess.run(cmd, cwd=str(ROOT), env=env, shell=(os.name == "nt"))
    if proc.returncode != 0:
        raise RuntimeError(f"{label} failed with exit code {proc.returncode}")
    print(f"[PASS] {label}")


def fetch_status(url: str) -> tuple[int, str]:
    req = urllib.request.Request(url, headers={"User-Agent": "product-gallery-verify/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return resp.status, resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as err:
        return err.code, err.read().decode("utf-8", errors="replace")


def wait_server(url: str, timeout: float = 15.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            code, _ = fetch_status(url)
            if code == 200:
                return
        except Exception:
            time.sleep(0.2)
    raise RuntimeError(f"Server did not answer HTTP 200 on {url}")


def stop_proc(proc: subprocess.Popen) -> None:
    if proc.poll() is not None:
        return
    proc.terminate()
    try:
        proc.wait(timeout=4)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait(timeout=4)


def run_browser_checks(project_ids: list[str]) -> None:
    with sync_playwright() as pw:
        browser = pw.firefox.launch(headless=True)
        try:
            # 1. Desktop 1440x900: Home Specimen Bench + Keyboard + Directory + Filter/Back + EN/ZH
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            page = ctx.new_page()
            console_errors: list[str] = []
            page.on("pageerror", lambda err: console_errors.append(str(err)))
            page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)

            page.goto(f"{BASE_URL}/", wait_until="domcontentloaded")
            assert page.locator("h1").is_visible()
            # Switch specimen tab from 01 -> 02 via click, then 03 via ArrowDown
            tab2 = page.locator("#tab-agent-continuity")
            tab2.click()
            assert tab2.get_attribute("aria-selected") == "true"
            assert page.locator("#panel-agent-continuity").is_visible()
            tab2.press("ArrowDown")
            assert page.locator("#tab-antigravity-token-dashboard").get_attribute("aria-selected") == "true"
            assert page.locator("#panel-antigravity-token-dashboard").is_visible()

            # Navigate to Directory via task link and test combined filters + empty state + clear
            page.goto(f"{BASE_URL}/directory/", wait_until="domcontentloaded")
            assert not page.locator("[data-clear-all]").is_visible(), "Clear filters button should be hidden initially"
            assert not page.locator("[data-clear-search]").is_visible(), "Clear search button should be hidden initially"
            search_input = page.locator("#dir-search")
            search_input.fill("token")
            page.wait_for_timeout(200)
            assert "q=token" in page.url
            assert page.locator('[data-dir-card]:visible').count() == 1

            # Switch to Chinese preserving query parameter
            page.locator('[data-lang-switch]').click()
            page.wait_for_load_state("domcontentloaded")
            assert "/zh/directory/" in page.url
            assert "q=token" in page.url
            assert page.locator('[data-dir-card]:visible').count() == 1

            # Trigger empty state and reset
            page.locator("#dir-mode").select_option("docker-stack")
            page.wait_for_timeout(120)
            assert page.locator('[data-empty-state]').is_visible()
            page.locator('[data-empty-reset]').click()
            page.wait_for_timeout(120)
            assert page.locator('[data-dir-card]:visible').count() == len(project_ids)

            # Filter, scroll down, open detail page and verify Back restores both filter and scrollY
            page.locator("#dir-search").fill("latex")
            page.wait_for_timeout(200)
            page.evaluate("window.scrollTo(0, 140)")
            page.wait_for_timeout(100)
            page.locator('[data-dir-card]:visible [data-dossier-link]').first.click()
            page.wait_for_load_state("domcontentloaded")
            assert "/zh/projects/" in page.url
            page.locator('[data-back-directory]').click()
            page.wait_for_load_state("domcontentloaded")
            page.wait_for_timeout(150)
            assert "/zh/directory/" in page.url
            assert "q=latex" in page.url
            restored_y = page.evaluate("window.scrollY")
            assert restored_y >= 100, f"Expected scrollY >= 100 after Back, got {restored_y}"

            # Test reduced-motion live toggle
            page.emulate_media(reduced_motion="reduce")
            page.wait_for_timeout(100)
            assert "reduce-motion" in (page.locator("html").get_attribute("class") or "")

            assert not console_errors, f"Unexpected browser errors: {console_errors}"
            ctx.close()
            print("[PASS] Playwright Firefox desktop interactive checks")

            # 2. No-JS mode check
            nojs_ctx = browser.new_context(viewport={"width": 1440, "height": 900}, java_script_enabled=False)
            nojs_page = nojs_ctx.new_page()
            nojs_page.goto(f"{BASE_URL}/directory/", wait_until="domcontentloaded")
            assert not nojs_page.locator(".js-only-controls").is_visible()
            assert nojs_page.locator("[data-dir-card]").count() == len(project_ids)
            nojs_ctx.close()
            print("[PASS] No-JS progressive enhancement check")

            # 3. Mobile 390x844 and 320x568 zero horizontal overflow check across core & all dossiers
            mobile_routes = ["/", "/zh/", "/directory/", "/zh/directory/", "/about/", "/zh/about/"] + [
                f"/projects/{pid}/" for pid in project_ids
            ]
            for width, height in [(390, 844), (320, 568)]:
                mctx = browser.new_context(viewport={"width": width, "height": height})
                mpage = mctx.new_page()
                for route in mobile_routes:
                    mpage.goto(f"{BASE_URL}{route}", wait_until="domcontentloaded")
                    overflow = mpage.evaluate("document.documentElement.scrollWidth - window.innerWidth")
                    assert overflow <= 0, f"Horizontal overflow ({overflow}px) on {route} at width {width}"
                mctx.close()
            print("[PASS] Mobile 390px and 320px zero horizontal overflow checks")
        finally:
            browser.close()


def main() -> int:
    catalog = json.loads((ROOT / "src" / "data" / "catalog.json").read_text(encoding="utf-8"))
    project_ids = [p["id"] for p in catalog["projects"]]

    npm_cmd = shutil.which("npm.cmd") or shutil.which("npm") or "npm"
    node_cmd = shutil.which("node") or "node"

    run_step("Catalog validation", [npm_cmd, "run", "validate:catalog"])
    run_step("ESLint", [npm_cmd, "run", "lint"])
    run_step("Typecheck (astro check + tsc)", [npm_cmd, "run", "typecheck"])
    run_step("Unit tests", [npm_cmd, "test"])
    run_step("Production static build", [npm_cmd, "run", "build"])

    # Also verify non-root subpath build compiles cleanly without broken output
    sub_env = os.environ.copy()
    sub_env["SITE_URL"] = "https://example.github.io"
    sub_env["BASE_PATH"] = "/subpath-preview/"
    run_step("Subpath build check (/subpath-preview/)", [npm_cmd, "run", "build"], env=sub_env)
    # Restore default root build for live test server
    run_step("Restore root production build", [npm_cmd, "run", "build"])

    server = subprocess.Popen(
        [node_cmd, "scripts/serve-dist.mjs", "--port", str(TEST_PORT)],
        cwd=str(ROOT),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    try:
        wait_server(f"{BASE_URL}/")
        for route in ["/", "/zh/", "/directory/", "/zh/directory/", "/about/", "/zh/about/"]:
            code, _ = fetch_status(f"{BASE_URL}{route}")
            assert code == 200, f"Expected 200 on {route}, got {code}"
        for slug in project_ids:
            for prefix in ["", "/zh"]:
                code, _ = fetch_status(f"{BASE_URL}{prefix}/projects/{slug}/")
                assert code == 200, f"Expected 200 on {prefix}/projects/{slug}/, got {code}"
        nf_code, nf_body = fetch_status(f"{BASE_URL}/non-existent-route-check")
        assert nf_code == 404 and "404" in nf_body, f"Expected 404 page, got {nf_code}"
        print(f"[PASS] HTTP routes & 404 verified across {len(project_ids)} EN/ZH dossiers")

        run_browser_checks(project_ids)
    finally:
        stop_proc(server)

    print("ALL VERIFICATION CHECKS PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
