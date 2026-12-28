from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
data = json.loads((root / "content/programming-shell-examples.js").read_text().removeprefix("window.knowledgeProgrammingExamples = ").rstrip().removesuffix(";"))
examples = data["examples"]
by_track = {str(i):[e for e in examples if e["sectionId"].startswith(f"programming-languages-chapter-{i}-")] for i in range(6)}
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"), headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"])
        for width in (320,393,768,1440):
            page = browser.new_page(viewport={"width":width,"height":852}, reduced_motion="reduce", color_scheme="dark")
            errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
            page.goto(base+"#programming-languages")
            panel=page.locator("#programming-languages-lesson")
            hub=panel.locator(".programming-hub")
            hub.wait_for()
            if page.locator("#guide-dismiss").is_visible():page.locator("#guide-dismiss").click()
            assert hub.locator('[data-programming-language]:visible').count()==6
            assert [i.get_attribute("data-programming-language") for i in hub.locator('[data-programming-language]:visible').all()]==["1","2","0","3","4","5"]
            assert panel.locator(".knowledge-shell:visible").count()==0
            if width==393:page.screenshot(path=str(root/"Programming-Languages-iPhone.png"))
            for track in ("1","2","0","3","4","5"):
                hub.locator(f'[data-programming-language="{track}"]').click()
                page.wait_for_function("(track)=>document.querySelector('#programming-languages-lesson').dataset.programmingTrack===track",arg=track)
                assert panel.locator(f'h1[id="programming-languages-part-{track}"]').is_visible()
                assert panel.locator(".knowledge-shell:visible").count()==len(by_track[track])
                assert hub.is_hidden()
                chapter_ids=[e["sectionId"] for e in by_track[track]]
                assert page.locator('#section-links a').count()==1+len(chapter_ids)
                assert page.locator('#section-links a').evaluate_all('(links)=>links.slice(1).map(a=>a.hash.slice(1))')==chapter_ids
                assert panel.locator("h2[id]:visible").count()==len(chapter_ids)
                for example in by_track[track]:
                    box=panel.locator(f'[data-programming-shell="{example["sectionId"]}"]')
                    assert box.locator(".ks-input").input_value()==example["code"]
                    assert box.locator(".ks-title").inner_text()=="Shell"
                    assert box.locator(".ks-dots i").count()==3
                    assert box.locator(".ks-dots").evaluate("e=>getComputedStyle(e).pointerEvents")=="none"
                    assert box.locator(".knowledge-shell").evaluate("e=>getComputedStyle(e).backgroundColor")=="rgb(38, 40, 44)"
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,track)
                if int(track)<3:
                    assert panel.locator(".programming-point:visible").count()>=80
                if width==393 and track=="0":
                    first=panel.locator('[data-programming-shell="programming-languages-chapter-0-0"]')
                    first.scroll_into_view_if_needed()
                    page.screenshot(path=str(root/"Python-First-Shell-iPhone.png"))
                    if os.environ.get("VERIFY_REAL_EXECUTION")=="1":
                        run=lambda box: box.get_by_role("button",name="Run",exact=True).click()
                        ready=lambda box: expect(box.get_by_role("button",name="Run",exact=True)).to_be_enabled(timeout=120000)
                        first.locator(".ks-input").fill('print("edited python", 6*7)')
                        run(first);ready(first);expect(first.locator(".ks-output")).to_contain_text("edited python 42")
                        first.get_by_role("button",name="Reset",exact=True).click()
                        assert first.locator(".ks-input").input_value()==by_track["0"][0]["code"]
                        for package in ("numpy","pandas"):
                            ex=next(x for x in by_track["0"] if x.get("requires")==[package])
                            box=panel.locator(f'[data-programming-shell="{ex["sectionId"]}"]')
                            run(box);ready(box)
                            out=box.locator(".ks-output").inner_text()
                            assert ex["expectedOutput"].strip() in out and "Program finished" in out,(package,out)
                            print(package,"actual authored exercise executed",flush=True)
                            if package=="numpy":box.scroll_into_view_if_needed();page.screenshot(path=str(root/"Python-NumPy-Output-iPhone.png"))
                        first.locator(".ks-input").fill("import numpy\nprint('unexpected')")
                        run(first);ready(first);out=first.locator(".ks-output").inner_text()
                        assert "unexpected" not in out and "Program finished" not in out, out
                        print("undeclared NumPy rejected in standard lesson",flush=True)
                panel.locator(".programming-back").click()
                hub.wait_for()
                assert panel.locator(".knowledge-shell:visible").count()==0
                assert hub.locator("[data-programming-language]:visible").count()==6
            assert not errors, errors
            print(f"{width}px: 6 direct language choices; full chapter contents; {len(examples)} real editors; responsive, inert dots, points, no overflow",flush=True)
            page.close()
        browser.close()
finally: server.shutdown()
