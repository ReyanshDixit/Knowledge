from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
examples = json.loads((root / "content/programming-shell-examples.js").read_text().removeprefix("window.knowledgeProgrammingExamples = ").rstrip().removesuffix(";"))["examples"]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"), headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"])
        for width in (320,393,768,1440):
            page = browser.new_page(viewport={"width":width,"height":852}, reduced_motion="reduce", color_scheme="dark")
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.goto(base+"#programming-languages")
            panel = page.locator("#programming-languages-lesson")
            panel.locator(".knowledge-shell").first.wait_for()
            if page.locator("#guide-dismiss").is_visible():
                page.locator("#guide-dismiss").click()
            assert panel.locator("h2[id^=programming-languages-chapter-]").count() == 42
            assert panel.locator(".knowledge-shell").count() == len(examples) == 42
            for example in examples:
                slot = panel.locator(f'[data-programming-shell="{example["sectionId"]}"]')
                assert slot.locator(".ks-input").input_value() == example["code"]
                assert slot.locator(".ks-title").inner_text() == "Shell"
                assert slot.locator(".ks-dots i").count() == 3
                assert slot.locator(".ks-dots").evaluate("e=>getComputedStyle(e).pointerEvents") == "none"
                assert slot.locator(".ks-gutter").inner_text().startswith("1")
                assert slot.locator(".knowledge-shell").evaluate("e=>getComputedStyle(e).backgroundColor") == "rgb(38, 40, 44)"
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width
            assert not errors, errors
            print(f"{width}px: 42 actual editors and exact starter snippets, inert dots, dark grey title and no overflow",flush=True)
            if width == 393:
                shell=panel.locator('[data-programming-shell="programming-languages-chapter-0-0"]')
                shell.scroll_into_view_if_needed()
                page.screenshot(path=str(root/"Programming-Shell-iPhone.png"))
                if os.environ.get("VERIFY_REAL_EXECUTION")=="1":
                    for lang,script,expected in [("python",'print("edited python", 6*7)',"edited python 42"),("typescript",'const answer: number = 6 * 7; console.log("edited typescript", answer);',"edited typescript 42"),("sql","SELECT 6*7 AS answer;","answer\n42")]:
                        ex=next(e for e in examples if e["language"]==lang)
                        box=panel.locator(f'[data-programming-shell="{ex["sectionId"]}"]')
                        box.locator(".ks-input").fill(script)
                        box.get_by_role("button",name="Run",exact=True).click()
                        box.get_by_role("button",name="Run",exact=True).wait_for(state="visible")
                        expect(box.get_by_role("button",name="Run",exact=True)).to_be_enabled(timeout=90000)
                        out=box.locator(".ks-output").inner_text()
                        assert expected in out and "Program finished" in out,(lang,out)
                        box.get_by_role("button",name="Reset",exact=True).click()
                        assert box.locator(".ks-input").input_value()==ex["code"]
                        print(lang,"actual edited execution and reset passed",flush=True)
            page.close()
        browser.close()
finally:
    server.shutdown()
