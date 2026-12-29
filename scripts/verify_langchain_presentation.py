from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import os,json

ROOT=Path(__file__).resolve().parents[1]

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def styles(locator):
    return locator.evaluate("e=>{const s=getComputedStyle(e);return [s.fontFamily,s.fontSize,s.lineHeight,s.textAlign,s.color,s.backgroundColor]}")

def main():
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/"
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            for width in (393,768,1440):
                c=b.new_context(viewport={"width":width,"height":852},color_scheme="dark",reduced_motion="reduce")
                page=c.new_page();errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
                page.goto(base+"#harness")
                expect(page.locator("#harness-lesson h2").first).to_be_visible()
                if page.locator("#guide-dismiss").is_visible():page.locator("#guide-dismiss").click()
                harness_title=styles(page.locator("#harness-lesson h1").first)
                harness_body=styles(page.locator("#harness-lesson p").first)
                harness_section=styles(page.locator("#harness-lesson h2[id^=harness-chapter]").first)
                for n in range(1,29):
                    page.goto(base+f"content/courses/langchain-ecosystem/reader.html?chapter={n}&lang=en")
                    expect(page.locator("#title")).to_have_attribute("data-chapter-id",f"langchain-{n:02}")
                    page.evaluate("document.fonts.ready")
                    assert page.evaluate("document.fonts.check('16px \"DM Sans Variable\"')")
                    assert styles(page.locator("#title"))[:5]==harness_title[:5],(width,n)
                    assert styles(page.locator("#lesson p").first)[:3]==harness_body[:3],(width,n)
                    assert styles(page.locator("#labTitle"))[:5]==harness_section[:5],(width,n)
                    assert styles(page.locator("body"))[-1]=="rgb(255, 255, 255)"
                    page.wait_for_function("document.querySelector('#diagram').complete&&document.querySelector('#diagram').naturalWidth>0")
                    assert page.locator("#diagram").get_attribute("alt")
                    assert page.locator("#diagram").evaluate("e=>getComputedStyle(e).animationName")=="none"
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    if n==19:
                        if width<=820:
                            page.locator("#contents").click();rail=page.locator("#chapterLinks button").first
                        else:rail=page.locator("#desktopChapterLinks button").first
                        assert styles(rail)[1:3]==["12px","18px"]
                        if width<=820:page.locator("#close").click()
                        page.locator("#lang").select_option("hi-Latn")
                        expect(page.locator("html")).to_have_attribute("lang","hi-Latn")
                        assert styles(page.locator("#lesson p").first)[:3]==harness_body[:3]
                assert not errors,errors
                print(f"{width}px: 28/28 chapters match Harness font, body, centered headings, plain nav, light theme and accessible static diagrams",flush=True)
                if width in (393,1440):
                    manifest=json.loads((ROOT/"content/courses/langchain-ecosystem/manifest.json").read_text())
                    for chapter in manifest["chapters"]:
                        page.goto(base)
                        if page.locator("#guide-dismiss").is_visible():page.locator("#guide-dismiss").click()
                        page.locator("#search-button").click()
                        page.locator("#search-input").fill(chapter["title"]["en"])
                        page.locator(f'#results a[data-chapter-id="{chapter["id"]}"]').click()
                        expect(page.locator("#title")).to_have_attribute("data-chapter-id",chapter["id"])
                    for chapter in manifest["chapters"]:
                        if width<=820:
                            page.locator("#contents").click()
                            rail=page.locator("#chapterLinks")
                        else:rail=page.locator("#desktopChapterLinks")
                        rail.locator(f'button[data-chapter-id="{chapter["id"]}"]').click()
                        expect(page.locator("#title")).to_have_attribute("data-chapter-id",chapter["id"])
                    assert not errors,errors
                    print(f"{width}px: all 28 full-title search links and all 28 sidebar chapter buttons individually clicked and resolved",flush=True)
                c.close()
            b.close()
    finally:server.shutdown()
if __name__=="__main__":main()
