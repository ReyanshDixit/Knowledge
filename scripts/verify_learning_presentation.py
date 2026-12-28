from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/"
chapters={"llm-architecture":"llm-architecture-chapter-0-4","rag-systems":"rag-systems-chapter-2-0","data-engineering":"data-engineering-chapter-3-5","ai-libraries":"ai-libraries-chapter-4-0"}
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
        for width in (320,393,768,1440):
            page=browser.new_page(viewport={"width":width,"height":852},reduced_motion="reduce")
            errors=[]
            page.on("pageerror",lambda error:errors.append(str(error)))
            page.goto(base)
            for item in ("search-button","language-button","menu-button"):
                assert page.locator("#"+item+" svg").count()==1
                assert page.locator("#"+item).inner_text()==""
            assert page.locator("#menu-button svg path").get_attribute("d").count("M")==2
            assert page.locator("header .nav a").count()==1
            page.locator("#search-button").click()
            expect(page.locator("#search-dialog")).to_be_visible()
            page.locator("#search-input").fill("embeddings")
            assert page.locator("#search-dialog a").count()>0
            page.locator("#close-search").click()
            for course,chapter in chapters.items():
                page.goto(base+"#"+chapter)
                panel=page.locator("#"+course+"-lesson")
                lab=panel.locator(".embedding-lab")
                expect(lab).to_have_count(1)
                if page.locator("#guide-dismiss").is_visible():
                    page.locator("#guide-dismiss").click()
                lab.scroll_into_view_if_needed()
                lab.locator('button:has-text("City travel")').click()
                assert lab.locator(".embedding-lab-result").first.inner_text().startswith("City buses")
                assert lab.locator('button:has-text("City travel")').get_attribute("aria-pressed")=="true"
                lab.locator('button:has-text("Solar energy")').click()
                assert lab.locator(".embedding-lab-result").first.inner_text().startswith("Solar panels")
                assert lab.locator(".embedding-lab-result").first.locator("strong").inner_text()=="0.999"
                assert lab.locator(".embedding-lab-plot").evaluate("(e)=>e.getBoundingClientRect().right<=innerWidth")
                assert not panel.locator(".figure-toggle,.figure-open,.kfd-controls").count()
                assert not panel.locator(".kfd-enter").count()
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                if width==1440:
                    active=page.locator("#current-links a[aria-current=location]")
                    expect(active).to_have_count(1)
                    assert active.evaluate("e=>getComputedStyle(e).backgroundColor")=="rgba(0, 0, 0, 0)"
                    assert active.evaluate("e=>getComputedStyle(e).borderRadius")=="0px"
                    assert int(active.evaluate("e=>getComputedStyle(e).fontWeight"))>=600
                if course=="rag-systems" and width in (393,1440):
                    page.screenshot(path=str(root/f"Knowledge-learning-{width}.png"))
            assert not errors,errors
            page.close()
            print(width,"px: icon navigation, four calculated vector labs, no added flow labels, readable text-only Contents, no overflow",flush=True)
        browser.close()
finally:
    server.shutdown()
    server.server_close()
