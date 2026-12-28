from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from functools import partial
from playwright.sync_api import sync_playwright
import json,os
root=Path(__file__).resolve().parents[1]
catalog=json.loads((root/"content/course-catalog.js").read_text().removeprefix("window.knowledgeCourseCatalog = ").rstrip().removesuffix(";"))
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
        for entry in catalog:
            source=json.loads((root/entry["path"]).read_text())
            id=entry["id"]
            for width in (393,1440):
                page=browser.new_page(viewport={"width":width,"height":852},reduced_motion="reduce",color_scheme="dark")
                errors=[]; page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(f"http://127.0.0.1:{server.server_port}/")
                page.locator("#start-button").click()
                page.locator(f'#topic-menu-list a[href="#{id}"]').click()
                panel=page.locator(f"#{id}-lesson")
                if id == "programming-languages":
                    panel.locator('[data-programming-language="0"]').click()
                panel.locator("h2:visible").first.wait_for()
                assert panel.get_attribute("lang")=="en"
                assert panel.locator("h1").first.text_content()==source["title"]
                for pi,part in enumerate(source["parts"]):
                    for si,section in enumerate(part["sections"]):
                        heading=panel.locator(f"#{id}-chapter-{pi}-{si}")
                        assert heading.text_content()==section["title"]
                        assert heading.evaluate("(h,n)=>{let p=h.nextElementSibling,a=[];for(let i=0;i<n;i++){a.push(p.textContent);p=p.nextElementSibling}return a}",len(section["paragraphs"]))==section["paragraphs"]
                assert panel.locator("pre[data-lesson-block] code").count()==len(source["labs"])
                assert panel.locator(".video-link").count()==len(source["videos"])
                if page.locator("#guide-dismiss").is_visible():page.locator("#guide-dismiss").click()
                page.locator("#language-button").click()
                page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
                page.locator("#language-search").fill("English")
                assert page.locator("#language-list button").first.get_attribute("aria-pressed")=="true"
                page.locator("#language-search").fill("Hinglish")
                assert page.locator("#language-list button").count()==0
                page.locator("#close-language").click()
                page.locator("#search-button").click()
                chapter=entry["chapters"][-1]
                page.locator("#search-input").fill(chapter["title"])
                page.locator(f'#results a[href="#{chapter["id"]}"]').click()
                assert panel.is_visible()
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                assert not errors,errors
                page.close()
                print(id,width,"px: all chapter paragraphs, labs, English default, search and overflow passed",flush=True)
        browser.close()
finally:server.shutdown()
