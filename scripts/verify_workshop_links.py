from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import os
root=Path(__file__).resolve().parents[1]
courses=("ai-agents","harness","rag-systems","data-engineering","machine-learning","deep-learning","ai-foundations","llm-architecture","cloud-computing","ai-production","ai-libraries","programming-languages")
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/tmp/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
        for width in (320,393,768,1440):
            for course in courses:
                page=browser.new_page(viewport={"width":width,"height":852},reduced_motion="reduce")
                errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(base+f"/#{course}")
                panel=page.locator(f"#{course}-lesson")
                expect(panel).to_have_attribute("lang","en",timeout=20000)
                link=panel.locator(f'a[href="content/{course}-lab.html"]')
                expect(link).to_be_visible()
                if page.locator("#guide-dismiss").is_visible(): page.locator("#guide-dismiss").click()
                blocks=panel.locator("[data-lesson-block]").count()
                if width==393:
                    page.locator("#language-button").click()
                    page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
                    page.locator('#language-search').fill('Urdu')
                    page.locator('#language-list button[data-locale-code="ur"]').click()
                    expect(panel).to_have_attribute("lang","ur")
                    expect(link).to_have_count(0)
                    page.locator("#language-button").click()
                    page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
                    page.locator('#language-search').fill('English')
                    page.locator('#language-list button[data-locale-code="en"]').click()
                    expect(panel).to_have_attribute("lang","en")
                    expect(link).to_have_count(1)
                    assert blocks==panel.locator("[data-lesson-block]").count()
                link.click()
                page.wait_for_url(base+f"/content/{course}-lab.html")
                assert page.locator("h1").first.is_visible()
                assert page.locator(".workshop-home").count()==1
                assert not page.locator("header").inner_text().strip()
                assert page.locator(".number,.num,.eyebrow,.kicker").count()==0
                assert page.locator("button").first.evaluate("e=>getComputedStyle(e).borderRadius")=="28px"

                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,course)
                page.go_back()
                expect(panel).to_have_attribute("lang","en")
                expect(link).to_be_visible()
                assert not errors,errors
                page.close()
            print(f"{width}px: all course-to-workshop links, English return and scoped language behavior passed",flush=True)
        browser.close()
finally:
    server.shutdown()
