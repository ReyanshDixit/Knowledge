from argparse import ArgumentParser
import csv
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def check_rag(page):
    assert page.locator("#rag-results li").count() == 3
    assert "POL-01" in page.locator("#rag-results li").first.inner_text()
    assert page.locator("#rag-result-count").inner_text() == "3"
    assert page.locator("#rag-case-count").inner_text() == "6"
    page.get_by_role("button", name="No match").click()
    assert page.locator("#rag-result-count").inner_text() == "0"
    assert page.locator("#rag-context").inner_text() == "No evidence."
    page.get_by_role("button", name="Password").click()
    assert "POL-03" in page.locator("#rag-results li").first.inner_text()
    page.locator("#rag-results a").first.click()
    assert page.locator("#rag-source-POL-03").get_attribute("open") is not None
    page.locator("#rag-method").select_option("lexical")
    assert "Unique query-term coverage" in page.locator("#rag-ranking-method").inner_text()
    page.locator("#rag-overlap").press("End")
    page.locator("#rag-size").press("Home")
    assert page.locator("#rag-size-out").inner_text() == "8"
    assert page.locator("#rag-overlap-out").inner_text() == "7"
    page.locator("#rag-budget").press("Home")
    assert page.locator("#rag-budget-used").inner_text() == "0/0"
    assert page.locator("#rag-packed-count").inner_text() == "0"
    assert page.locator("#rag-result-count").inner_text() != "0"
    page.locator("#rag-query").fill("")
    assert "Enter an informative query" in page.locator("#rag-ranking-status").inner_text()
    page.locator("#rag-query").fill("<img onerror=alert(1) src=https://invalid.test/x>")
    assert page.locator("#rag-results img").count() == 0
    page.get_by_role("button", name="Reset").click()
    assert page.locator("#rag-size-out").inner_text() == "18"
    assert page.locator("#rag-overlap-out").inner_text() == "4"
    assert page.locator("#rag-budget-used").inner_text() == "38/45"
    assert page.locator("#rag-recall").inner_text() == "83%"

def check_data(page):
    assert page.locator("#data-raw-body tr").count() == 16
    assert page.locator("#data-ready-count").inner_text() == "11"
    assert page.locator("#data-invalid-count").inner_text() == "3"
    assert page.locator("#data-dedup-count").inner_text() == "2"
    assert page.locator("#data-impute-count").inner_text() == "2"
    assert page.locator("#data-train-mean").inner_text() == "43.30"
    assert page.locator("#data-global-mean").inner_text() == "50.06"
    assert page.locator("#data-train-count").inner_text() == "7"
    assert page.locator("#data-eval-count").inner_text() == "4"
    assert page.locator("#data-shared-orders").inner_text() == "0"
    assert page.locator("#data-shared-accounts").inner_text() == "0"
    page.locator("#data-validation").select_option("strict")
    assert int(page.locator("#data-invalid-count").inner_text()) > 3
    page.locator("#data-reset").click()
    page.locator("#data-dedup").select_option("none")
    page.locator("#data-split").select_option("row")
    assert page.locator("#data-shared-orders").inner_text() == "1"
    assert "O-109" in page.locator("#data-leak-status").inner_text()
    assert "Shared accounts" in page.locator("#data-leak-status").inner_text()
    page.locator("#data-split").select_option("time")
    assert "Time-ordered split" in page.locator("#data-leak-status").inner_text()
    page.locator("#data-reset").click()
    page.locator("#data-scenario").select_option("missing")
    assert page.locator("#data-train-mean").inner_text() == "Unavailable"
    assert page.locator("#data-train-count").inner_text() == "0"
    assert page.locator("#data-ready-count").inner_text() == "1"
    assert "no observed training mean" in page.locator("#data-audit-body").inner_text()
    page.locator("#data-scenario").select_option("invalid")
    assert page.locator("#data-ready-count").inner_text() == "0"
    assert page.locator("#data-download").is_disabled()
    page.locator("#data-reset").click()
    with page.expect_download() as download_event:
        page.locator("#data-download").click()
    download = download_event.value
    assert download.suggested_filename == "knowledge-cleaned-synthetic-orders.csv"
    with TemporaryDirectory() as temp:
        path = Path(temp) / download.suggested_filename
        download.save_as(path)
        with path.open(newline="", encoding="utf-8") as file:
            records = list(csv.DictReader(file))
    displayed = [row.locator("th,td").all_inner_texts() for row in page.locator("#data-clean-body tr").all()]
    assert [list(record.values()) for record in records] == displayed
    assert len(records) == 11
    assert {x["split"] for x in records if x["account_id"] == "A-01"} == {"train"}
    assert all(x["amount"] == "43.3" for x in records if x["amount_imputed"] == "true")

def run(chromium, screenshots):
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{server.server_port}"
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=str(chromium), args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"])
            for slug, check in [("rag-systems", check_rag), ("data-engineering", check_data)]:
                for width in [320, 393, 768, 1440]:
                    context = browser.new_context(viewport={"width": width, "height": 880}, device_scale_factor=1, accept_downloads=True)
                    page = context.new_page()
                    errors, outside = [], []
                    page.on("pageerror", lambda error: errors.append(str(error)))
                    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
                    def guard(route):
                        if not route.request.url.startswith(base + "/") and not route.request.url.startswith(("data:", "blob:")):
                            outside.append(route.request.url)
                            route.abort()
                        else:
                            route.continue_()
                    page.route("**/*", guard)
                    response = page.goto(f"{base}/content/{slug}-lab.html", wait_until="networkidle")
                    assert response.status == 200
                    page.evaluate("document.fonts.ready")
                    assert page.evaluate("document.fonts.check('16px DM Sans Variable')")
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (slug, width, page.evaluate("document.documentElement.scrollWidth"))
                    check(page)
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (slug, width)
                    assert not errors, (slug, width, errors)
                    assert not outside, (slug, width, outside)
                    if width == 393 and screenshots:
                        page.goto(f"{base}/content/{slug}-lab.html", wait_until="networkidle")
                        page.evaluate("document.fonts.ready")
                        page.evaluate("window.scrollTo(0, 0)")
                        assert page.evaluate("window.scrollY") == 0
                        screenshots.mkdir(parents=True, exist_ok=True)
                        page.screenshot(path=str(screenshots / f"{slug}-393.png"), full_page=True, animations="disabled")
                        page.screenshot(path=str(screenshots / f"{slug}-393-viewport.png"), animations="disabled")
                    context.close()
                    print(f"PASS {slug} at {width}px: interactions, local-only requests, no JS/console errors, no horizontal page overflow")
            browser.close()
    finally:
        server.shutdown()
        server.server_close()

if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--chromium", type=Path, default=Path("/tmp/chromium"))
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    run(args.chromium, args.screenshots)
