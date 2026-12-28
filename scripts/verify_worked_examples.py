from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import hashlib
import json
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
prefix = "window.knowledgeWorkedExamples = "
data = json.loads((root / "content/worked-examples.js").read_text().removeprefix(prefix).rstrip().removesuffix(";"))
catalog = json.loads((root / "content/course-catalog.js").read_text().removeprefix("window.knowledgeCourseCatalog = ").rstrip().removesuffix(";"))
ids = ["fine-tuning", "harness", "ai-agents", *(entry["id"] for entry in catalog)]
assert set(data) == set(ids)
for course, content in data.items():
    assert len(content["flow"]) == 4
    assert all(len(step) <= 38 for step in content["flow"])
    assert len(content["sections"]) >= 2
    for lesson in content["sections"]:
        assert lesson["title"].strip() and len(lesson["paragraphs"]) >= 3
        assert sum(len(p.split()) for p in lesson["paragraphs"]) >= 130
        assert lesson["example"].strip() and lesson["links"]
        assert all(name and url.startswith("https://") for name, url in lesson["links"])
markup = json.loads((root / "content/fine-tuning.js").read_text().removeprefix("window.knowledgeFineTuningMarkup = ").rstrip().removesuffix(";"))
assert hashlib.sha256(markup.encode()).hexdigest() == "a40ce7f5103dd9a8a1aa77ed7ca7de4d96af259edaecbd5f00bfde7ecc47398b"
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"), args=["--no-sandbox", "--disable-dev-shm-usage"])
        for width in (320, 393, 768, 1440):
            context = browser.new_context(viewport={"width": width, "height": 852}, reduced_motion="reduce", color_scheme="dark")
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            for course in ids:
                page.goto(base + "/#" + course + "-worked-example-1")
                panel = page.locator("#" + course + "-lesson")
                supplement = panel.locator("[data-worked-examples]")
                supplement.wait_for()
                if page.locator("#guide-dismiss").is_visible():
                    page.locator("#guide-dismiss").click()
                assert panel.get_attribute("lang") == "en"
                assert supplement.get_attribute("lang") == "en"
                assert supplement.locator("h2").count() == len(data[course]["sections"])
                assert supplement.locator("pre").count() == len(data[course]["sections"])
                assert supplement.locator("a").count() == sum(len(x["links"]) for x in data[course]["sections"])
                assert supplement.locator("h2").all_text_contents() == [x["title"] for x in data[course]["sections"]]
                assert supplement.locator("pre").all_text_contents() == [x["example"] for x in data[course]["sections"]]
                assert supplement.locator("[data-lesson-block]").count() == 0
                if course == "fine-tuning":
                    assert panel.locator("[data-lesson-block]").count() == 1307
                    assert panel.locator("[data-lesson-block]:is(h1,h2,h3)").count() == 181
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (course, width)
                spill = supplement.locator("svg").evaluate("""svg => {
                    const issues = [];
                    for(const g of svg.querySelectorAll(':scope > g')) {
                        const r = g.querySelector(':scope > rect').getBBox();
                        for(const text of g.querySelectorAll(':scope > text')) {
                            const b = text.getBBox();
                            if(b.x < r.x || b.x+b.width > r.x+r.width+.1 || b.y<r.y || b.y+b.height > r.y+r.height+.1) issues.push(text.textContent)
                        }
                    }
                    return issues
                }""")
                assert not spill, (course, width, spill)
                assert supplement.locator("svg").evaluate("s=>s.getBoundingClientRect().width<=s.parentElement.getBoundingClientRect().width")
                page.wait_for_function("(id)=>location.hash==='#'+id+'-worked-example-1'&&navState.headings.some(h=>h.id===id+'-worked-example-1')", arg=course)
                if course=="rag-systems" and width==393:
                    supplement.locator("h1").evaluate("h=>h.scrollIntoView({block:'start',behavior:'instant'})")
                    page.screenshot(path=str(root/"worked-examples-393.png"))
            assert not errors, errors
            print(f"{width}px: {len(ids)} courses, English supplements, {len(ids)} vector illustrations, original Fine-tuning blocks preserved, no horizontal overflow", flush=True)
            context.close()
        page = browser.new_page(viewport={"width": 393, "height": 852}, reduced_motion="reduce")
        page.goto(base + "/#fine-tuning")
        original = page.locator("#fine-tuning-lesson")
        original.locator("[data-worked-examples]").wait_for()
        if page.locator("#guide-dismiss").is_visible():
            page.locator("#guide-dismiss").click()
        page.locator("#language-button").click()
        page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
        page.locator("#language-search").fill("German")
        page.locator("#language-list button").first.click()
        page.wait_for_function("document.querySelector('#fine-tuning-lesson').lang==='de'")
        assert original.locator("[data-worked-examples]").count() == 0
        assert original.locator("[data-lesson-block]").count() == 1307
        page.locator("#language-button").click()
        page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
        page.locator("#language-search").fill("English")
        page.locator("#language-list button").first.click()
        page.wait_for_function("document.querySelector('#fine-tuning-lesson').lang==='en'")
        original.locator("[data-worked-examples]").wait_for()
        assert original.locator("[data-lesson-block]").count() == 1307
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        print("Language swap: non-English remains the complete original translated lesson; returning to English restores its separate supplemental examples.", flush=True)
        browser.close()
finally:
    server.shutdown()
