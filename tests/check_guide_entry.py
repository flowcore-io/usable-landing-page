"""Run after node build.js with Python Playwright and Chrome CDP on localhost:9222.
Serve only dist files to isolated browser contexts. No requests leave the browser.
"""
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

DIST = Path(__file__).resolve().parents[1] / "dist"
ORIGIN = "https://www.usable.dev"
RESULT = dict(kind="composed", title="Closing", lead="March example", topic="memory",
              setting="city", align="left", answer="Review", next="What next?",
              pieces=[dict(type="form", title="Invoice", rows=[["Reason", "March"]],
                           guide=["left", "middle", "curious", "look"], width=12,
                           tone="paper", motion="lift")])


def serve(route):
    url = urlsplit(route.request.url)
    path = DIST / url.path.lstrip("/")
    if path.is_dir():
        path = path / "index.html"
    if url.netloc == "www.usable.dev" and path.resolve().is_relative_to(DIST) and path.is_file():
        return route.fulfill(path=path)
    route.abort()


def check(ctx, lang, index):
    calls, errors = [], []
    ctx.route("**/*", serve)

    def answer(route):
        calls.append(route.request.post_data_json)
        route.fulfill(body=json.dumps({"result": RESULT}) + "\n", content_type="application/x-ndjson")

    ctx.route("**/guide/ask", answer)
    page = ctx.new_page()
    page.set_default_timeout(10000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    home = ORIGIN + ("/" if lang == "en" else f"/{lang}/")
    level = ["new", "regular", "builder"][index]
    key = "usable-page-v1-halo-" + lang

    def returned():
        page.wait_for_url(home + "#guide")
        page.locator(".hero[data-slide='1'] .guide:not([inert]) .field").wait_for()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert page.evaluate("scrollY") == 0

    def update_saved():
        page.evaluate("document.fonts.ready")
        control = page.locator(".next-question:not(.past) .save-page")
        control.scroll_into_view_if_needed()
        control.click()

    def generated():
        page.locator(".next-question:not(.past) .save-page").wait_for()
        assert urlsplit(page.url).fragment in ("", "saved") and not urlsplit(page.url).query
        assert page.evaluate("sessionStorage.getItem('usable-intro')") is None

    explore = ORIGIN + "/explore/" + home[len(ORIGIN) + 1:]
    for fragment in ("", "#saved", "#" + "a" * 32):
        page.goto(explore + fragment, wait_until="commit")
        returned()
        assert not calls
    page.goto(home)
    page.locator(".jump").click()
    page.reload()
    returned()
    page.locator(f"[data-experience={level}]").click()
    starter = page.locator(".role-examples button").nth(index)
    question = starter.get_attribute("data-ask")
    starter.click()
    generated()
    assert len(calls) == 1 and calls[0]["experience"] == level
    assert calls[0]["question"] == question and calls[0]["lang"] == lang
    page.reload(wait_until="commit")
    returned()
    assert not page.locator(".open-saved").is_visible() and len(calls) == 1

    page.locator(f"[data-experience={level}]").click()
    page.locator(".field input").fill("My private introduction")
    page.locator(".send").click()
    generated()
    assert len(calls) == 2 and calls[-1]["experience"] == level
    top_save = page.locator(".pitch .save-page")
    assert top_save.bounding_box()["y"] < page.viewport_size["height"]
    top_save.click()
    assert page.url == explore + "#saved" and top_save.is_disabled()
    saved = page.evaluate("key => localStorage.getItem(key)", key)
    assert "My private introduction" not in saved
    page.reload()
    generated()
    assert top_save.is_disabled()
    assert len(calls) == 2 and page.evaluate("selectedExperience()") == level
    page.locator("#ask textarea").fill("Tell me more")
    page.locator("#ask textarea").press("Enter")
    page.locator(".continuation .module").first.wait_for()
    assert len(calls) == 3 and calls[-1]["experience"] == level
    assert "March example" in calls[-1]["context"]
    update_saved()
    assert top_save.is_disabled()
    page.reload()
    generated()
    assert page.evaluate("entries.length") == 2 and len(calls) == 3
    page.locator("#reset").click()
    returned()
    page.locator(".open-saved").click()
    generated()
    assert page.evaluate("entries.length") == 2 and len(calls) == 3
    page.locator(".next-question:not(.past) .forget-page").click()
    assert top_save.is_enabled()
    assert page.evaluate("key => localStorage.getItem(key)", key) is None
    page.locator("#reset").click()
    returned()
    assert not page.locator(".open-saved").is_visible()
    page.locator(".jump").click()
    assert page.url == home
    # An expired saved page must never start another turn or show a stale action.
    if index == 0:
        page.evaluate("""([key, saved]) => localStorage.setItem(key,
            JSON.stringify({...JSON.parse(saved), until: Date.now() - 1}))""", [key, saved])
        page.goto(home + "#guide")
        page.reload()
        returned()
        assert not page.locator(".open-saved").is_visible()
        page.goto(ORIGIN + "/explore/" + home[len(ORIGIN) + 1:] + "#saved", wait_until="commit")
        returned()
        assert len(calls) == 3
    if index == 1:
        page.add_init_script("""Object.defineProperty(window, 'sessionStorage', {
            get(){ throw new DOMException('Disabled', 'SecurityError'); }
        });""")
        page.goto(home + "#guide")
        page.reload()
        page.locator(".field input").fill("Do not put this in the URL")
        page.locator(".send").click()
        page.locator(".storage-error").wait_for()
        assert page.url == home + "#guide"
        assert page.locator(".field input").input_value() == "Do not put this in the URL"
        assert len(calls) == 3
    if index == 2:
        page.route("**/guide/company", lambda route: route.fulfill(
            json={"choices": [{"id": "choice", "title": "Atlantic Airways"}]}))
        page.goto(home + "#guide")
        page.locator(".field input").fill("flog mekanikari hjá Atlantic Airways")
        page.locator(".send").click()
        page.locator(".match-name").wait_for()
        page.locator(".curtain-controls button").first.click()
        returned()
        assert len(calls) == 3
    if index != 1:
        # Enter via a failed first request so the fixture can start with zero
        # chapters. All subsequent traffic stays in the page's test stub.
        page.route("**/guide/ask", lambda route: route.fulfill(status=503, body=""))
        for name in ("company", "continuity"):
            page.goto(home + "#guide")
            page.locator(".role-examples button").first.click()
            page.locator(".retry-chapter").wait_for()
            script = Path(__file__).with_name(f"guide-{name}.browser.js")
            assert page.evaluate(script.read_text())["passed"]
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = (playwright.chromium.launch(channel="chrome") if "--isolated" in sys.argv
                   else playwright.chromium.connect_over_cdp("http://127.0.0.1:9222"))
        assert browser.is_connected()
        for locale in ("fo", "da", "en"):
            for i, width in enumerate((320, 390, 1366)):
                context = browser.new_context(viewport={"width": width, "height": 844},
                                              reduced_motion="reduce", service_workers="block")
                try:
                    check(context, locale, i)
                    print(locale, width, "passed", flush=True)
                finally:
                    context.close()
