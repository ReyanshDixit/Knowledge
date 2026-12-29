from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
CATALOG = json.loads((ROOT / "content/course-catalog.js").read_text().removeprefix("window.knowledgeCourseCatalog = ").rstrip().removesuffix(";"))
COURSES = ["harness", "fine-tuning", "ai-agents", *[course["id"] for course in CATALOG]]

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def audit(page, width, url):
    page.goto(url)
    page.locator("#start-button").click()
    for i, course in enumerate(COURSES):
        if i:
            page.locator("#menu-button").click()
            page.locator("#menu-courses").click()
        page.locator(f'#topic-menu-list a[href="#{course}"]').click()
        lesson = page.locator(f"#{course}-lesson")
        expect(lesson).to_be_visible()
        page.wait_for_function("progressEnabled")
        if page.locator("#guide-dismiss").is_visible():
            page.locator("#guide-dismiss").click()
        if width <= 820:
            expect(page.locator("#chapters-button")).to_be_visible()
        else:
            expect(page.locator("#chapters-button")).to_be_hidden()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), course
        if width <= 820:
            page.locator("#chapters-button").click()
            expect(page.locator("#menu-topics")).to_have_attribute("aria-selected", "true")
            links = page.locator("#topic-menu-list a")
            assert links.count() > 0, course
            assert links.first.evaluate("e=>getComputedStyle(e).borderInlineStartWidth") == "0px"
            if course == "harness":
                page.screenshot(path=f"/tmp/chapter-main-{width}-menu.png")
            page.locator("#close-menu").click()
            if course == "harness":
                page.screenshot(path=f"/tmp/chapter-main-{width}.png")
        else:
            expect(page.locator("#section-nav")).to_be_visible()
            assert page.locator("#section-links a").first.evaluate("e=>getComputedStyle(e).borderInlineStartWidth")=="0px"
            if course == "harness":
                heading = lesson.locator('h2[id^="harness-chapter-"]').nth(5)
                heading.evaluate("e=>window.scrollTo({top:scrollY+e.getBoundingClientRect().top-90,behavior:'instant'})")
                expect(page.locator("#current-links a[aria-current=location]")).to_have_attribute("href", "#" + heading.get_attribute("id"))
                page.screenshot(path=f"/tmp/chapter-main-{width}.png")
    page.locator(".brand").click()
    page.locator("#landing-language").click()
    page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.locator("#language-list button").count()==24
    page.screenshot(path=f"/tmp/chapter-language-{width}.png")
    page.locator("#close-language").click()

def langchain(page,width,url):
    reader = url+"content/courses/langchain-ecosystem/reader.html"
    page.goto(reader+"?chapter=19&lang=en")
    expect(page.locator("#title")).to_contain_text("LangSmith")
    page.wait_for_function("document.querySelector('#diagram').complete && document.querySelector('#diagram').naturalWidth>0")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.screenshot(path=f"/tmp/chapter-langchain-{width}.png")
    if width<=820:
        expect(page.locator("#desktopChapters")).to_be_hidden()
        page.locator("#contents").click()
        expect(page.locator("#chapterList")).to_be_visible()
        assert page.locator("#chapterLinks button").count()==28
        assert page.locator("#chapterLinks button").first.evaluate("e=>getComputedStyle(e).borderInlineStartWidth")=="0px"
        page.screenshot(path=f"/tmp/chapter-langchain-{width}-menu.png")
        page.locator("#search").fill("Langfuse")
        page.locator("#chapterLinks button").first.click()
    else:
        expect(page.locator("#contents")).to_be_hidden()
        expect(page.locator("#desktopChapters")).to_be_visible()
        assert page.locator("#desktopChapterLinks button").count()==28
        assert page.locator("#desktopHome").evaluate("e=>e.getBoundingClientRect().top>=64 && e.getBoundingClientRect().bottom<innerHeight")
        selected=page.locator("#desktopChapterLinks button[aria-current=page]")
        assert selected.evaluate("e=>{const r=e.closest('ul').getBoundingClientRect(),a=e.getBoundingClientRect();return a.top>=r.top-1&&a.bottom<=r.bottom+1}")
        assert page.locator("#desktopChapterLinks button[aria-current=page]").evaluate("e=>getComputedStyle(e).color")=="rgb(24, 24, 24)"
        page.locator("#desktopChapterLinks button").filter(has_text="Langfuse").first.click()
    expect(page.locator("#title")).to_contain_text("Langfuse")
    if width>1130:
        page.locator("#labTitle").evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
        expect(page.locator("#desktopSectionLinks a[aria-current=location]")).to_have_attribute("href","#labTitle")
        page.screenshot(path=f"/tmp/chapter-langchain-{width}-scroll.png")
    page.locator("#lang").select_option("hi-Latn")
    expect(page.locator("html")).to_have_attribute("lang","hi-Latn")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.locator("#lang").select_option("en")
    page.locator("#title").focus()
    page.keyboard.press("End")
    page.wait_for_function("JSON.parse(localStorage.getItem('knowledge.reading-progress.v1'))['langchain-ecosystem'].percent >= 3")
    page.goto(reader)
    expect(page.locator("#title")).to_contain_text("Langfuse")
    page.wait_for_function("scrollY>0")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.goto(url)
    if page.locator("#start-button").is_visible():
        page.locator("#start-button").click()
    else:
        page.locator("#menu-button").click()
        page.locator("#menu-courses").click()
    expect(page.locator('#supplemental-menu-list a[data-course-id="langchain-ecosystem"] .menu-course-meta')).to_have_text("3%")
    expect(page.locator('#supplemental-menu-list a[data-course-id="evaluation-engineering"] .menu-course-meta')).to_have_text("0%")

def main():
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            for width in (320,393,768,1440):
                context=browser.new_context(viewport={"width":width,"height":852},reduced_motion="reduce",color_scheme="dark")
                page=context.new_page()
                errors=[]
                page.on("pageerror",lambda error:errors.append(str(error)))
                audit(page,width,url)
                langchain(page,width,url)
                assert not errors,errors
                print(f"{width}px: {len(COURSES)} main courses, LangChain mobile/desktop chapters, active section, language controls and resume progress passed",flush=True)
                context.close()
            browser.close()
    finally:
        server.shutdown()
if __name__=="__main__":
    main()
