from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT / "content/programming-shell-examples.js").read_text().removeprefix("window.knowledgeProgrammingExamples = ").rstrip().removesuffix(";"))

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(ROOT)))
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), headless=True, args=["--no-sandbox"])
        page = browser.new_page(viewport={"width": 393, "height": 852}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        for track in (3, 4):
            page.goto(f"http://127.0.0.1:{server.server_port}/#programming-languages-part-{track}")
            for example in (x for x in data["examples"] if x["sectionId"].startswith(f"programming-languages-chapter-{track}-")):
                box = page.locator(f'[data-programming-shell="{example["sectionId"]}"]')
                box.locator(".ks-run").click(timeout=30000)
                page.wait_for_function("(id)=>!document.querySelector('[data-programming-shell='+CSS.escape(id)+'] .ks-run').disabled", arg=example["sectionId"], timeout=120000)
                output = box.locator(".ks-output").inner_text().replace("  |  ", "|")
                assert "Program finished." in output, (example["sectionId"], output)
                assert all(line in output.splitlines() for line in example["expectedOutput"].splitlines()), (example["sectionId"], output)
                assert box.locator(".ks-output").bounding_box()["height"] <= 161
                print(example["sectionId"], "expected output passed", flush=True)
        assert not errors, errors
        browser.close()
finally:
    server.shutdown()
    server.server_close()
