from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
from verify_supplemental_integration import load_js, ROOT, PREFIX, CATALOG_PATH
import os

ENTRY = load_js(ROOT / CATALOG_PATH, PREFIX)[0]
ALIASES = {"LangChain": 1, "LangSmith": 19, "Langfuse": 21, "LangGraph": 15, "LCEL": 7,
           "Runnable": 5, "OpenTelemetry": 22, "LLM observability": 22,
           "prompt management": 24, "evaluation-driven development": 24}

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def current(page,n):
    expect(page.locator("#title")).to_have_attribute("data-chapter-id",f"langchain-{n:02}")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), n

def audit(page,width,base):
    reader=base+ENTRY["reader"]
    page.goto(base)
    assert page.evaluate("knowledgeFlowDiagrams.staticEntries('langchain-ecosystem').length") == 28
    page.locator("#start-button").click()
    expect(page.locator("#supplemental-menu-list a[data-course-id=langchain-ecosystem]")).to_be_visible()
    page.locator("#menu-search").fill("LLM observability")
    expect(page.locator("#supplemental-menu-list a[data-course-id=langchain-ecosystem]")).to_be_visible()
    page.locator("#close-menu").click()
    for alias,n in ALIASES.items():
        page.goto(base)
        page.locator("#search-button").click()
        page.locator("#search-input").fill(alias)
        link=page.locator(f'#results a[data-chapter-id="langchain-{n:02}"]')
        expect(link).to_be_visible()
        expect(link).to_have_attribute("href",ENTRY["chapters"][n-1]["href"])
        if alias=="LLM observability" and width==393:
            page.screenshot(path="/tmp/langchain-integration-search.png")
        link.click()
        current(page,n)
    page.goto(reader+"?chapter=1&lang=en")
    current(page,1)
    assert page.locator("#prev").is_disabled()
    if width<=820:
        page.locator("#contents").click()
        expect(page.locator("#chapterList")).to_be_visible()
        rail=page.locator("#chapterLinks")
    else:
        expect(page.locator("#contents")).to_be_hidden()
        rail=page.locator("#desktopChapterLinks")
    assert rail.locator(".chapter-part").count()==5
    assert rail.locator("button").evaluate_all("nodes=>nodes.map(n=>n.dataset.chapterId)")==[c["id"] for c in ENTRY["chapters"]]
    if width==393:
        page.screenshot(path="/tmp/langchain-integration-parts-mobile.png")
    if width>820:
        page.screenshot(path="/tmp/langchain-integration-parts-desktop.png")
    if width<=820:
        page.locator("#search").fill("Runnable")
        expect(rail.locator('[data-chapter-id="langchain-05"]')).to_be_visible()
        page.locator("#close").click()
    for n in range(1,29):
        current(page,n)
        image=page.locator("#diagram")
        expect(image).to_be_visible()
        page.wait_for_function("document.querySelector('#diagram').complete&&document.querySelector('#diagram').naturalWidth>0")
        assert image.get_attribute("alt")
        expect(page.locator("#diagramText")).not_to_have_text("")
        assert page.locator("#diagramTextLabel").is_visible()
        assert page.locator("#sources li").count()>0
        if n<28: page.locator("#next").click()
    assert page.locator("#next").is_disabled()
    for n in range(27,0,-1):
        page.locator("#prev").click()
        current(page,n)
    assert page.locator("#prev").is_disabled()
    page.locator("#lang").select_option("hi-Latn")
    expect(page.locator("html")).to_have_attribute("lang","hi-Latn")
    if width<=820: page.locator("#contents").click()
    assert rail.locator(".chapter-part").first.inner_text()==ENTRY["parts"][0]["titles"]["hi-Latn"]
    if width<=820: page.locator("#close").click()
    page.locator("#lang").select_option("en")
    page.locator("#relatedTitle").click()
    expect(page.locator("#relatedLinks li")).to_have_count(5)
    for ref in ENTRY["prerequisites"]:
        page.goto(reader+"?chapter=1&lang=en")
        current(page,1)
        page.locator("#relatedTitle").click()
        link=page.locator(f'#relatedLinks a[data-course="{ref["course"]}"]')
        expect(link).to_have_attribute("href","../../../index.html#"+ref["anchor"])
        link.click()
        target=page.locator("#"+ref["anchor"])
        expect(target).to_be_visible(timeout=30000)
        page.wait_for_function("progressEnabled")
        assert page.evaluate("location.hash") == "#"+ref["anchor"]
    print(f"{width}px: discovery, 10 aliases, 5 ordered parts, 28 diagrams, all 54 next/prev transitions, bilingual navigation, 5 prerequisite anchors passed",flush=True)

def main():
    srv=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT)))
    Thread(target=srv.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{srv.server_port}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            for width in (393,1440):
                context=browser.new_context(viewport={"width":width,"height":852},reduced_motion="reduce",color_scheme="dark",is_mobile=width==393,has_touch=width==393)
                page=context.new_page()
                errors=[]
                page.on("pageerror",lambda error:errors.append(str(error)))
                audit(page,width,base)
                assert not errors,errors
                context.close()
            browser.close()
    finally:
        srv.shutdown()
if __name__=="__main__":
    main()
