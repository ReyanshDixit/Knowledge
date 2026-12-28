from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
screens = Path(os.environ.get("KNOWLEDGE_SCREENSHOTS", "/tmp/knowledge-reading-ui"))
screens.mkdir(parents=True, exist_ok=True)
ready = json.loads((root / "content/translations/manifest.json").read_text())["ready"]
catalog = json.loads((root / "content/course-catalog.js").read_text().removeprefix("window.knowledgeCourseCatalog = ").rstrip().removesuffix(";"))
course_count = 3 + len(catalog)
course_manifest = json.loads((root/"content/course-translations/manifest.json").read_text())["courses"]
course_languages = {i:set(entry["ready"])|({"en"} if i not in {"harness","ai-agents"} else {"original"}) for i,entry in course_manifest.items()}
ui_locales=json.loads((root/"content/ui-locales.js").read_text().removeprefix("window.knowledgeUILocales = ").rstrip().removesuffix(";"))
home_languages = (set(ready).union(*course_languages.values())-{"original"})&({"en"}|set(ui_locales))

def layout(page):
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.evaluate("getComputedStyle(document.body).backgroundColor")== "rgb(255, 255, 255)"
    assert page.locator(".topics").is_hidden()

def open_course(page, course):
    page.locator("#menu-button").click()
    page.locator(f'#topic-menu-list a[href="#{course}"]').click()
    page.locator(f"#{course}-lesson h2").first.wait_for()
    page.wait_for_function("progressEnabled")
    layout(page)

def progress(page):
    return page.evaluate("JSON.parse(localStorage.getItem('knowledge.reading-progress.v1')||'{}')")

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"), headless=True, args=["--no-sandbox","--disable-dev-shm-usage"])
        for width,height in ((320,720),(393,852),(768,1024),(1440,900)):
            ctx = browser.new_context(viewport={"width":width,"height":height}, reduced_motion="reduce", color_scheme="dark")
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(base)
            page.locator("#landing").wait_for()
            assert page.locator("#docs-shell").is_hidden()
            assert page.locator("#start-button").evaluate("e=>getComputedStyle(e).borderRadius")=="28px"
            assert page.locator(".nav").evaluate("e=>e.getBoundingClientRect().width") == width
            layout(page)
            page.screenshot(path=str(screens/f"landing-{width}.png"))
            page.locator("#start-button").click()
            assert page.locator("#mobile-menu").is_visible()
            assert page.locator("#mobile-menu").evaluate("e=>e.getBoundingClientRect().left")==0
            assert page.locator("#topic-menu-list a").count()==course_count
            assert page.locator("#topic-menu-list progress").count()==course_count
            page.screenshot(path=str(screens/f"sidebar-{width}.png"))
            page.locator("#menu-search").fill("machine")
            assert page.locator("#topic-menu-list a").count()==1
            page.locator("#clear-menu-search").click()
            assert page.locator("#topic-menu-list a").count()==course_count
            page.locator("#sidebar-language").click()
            page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
            assert page.locator("#language-list button").count()==len(home_languages)
            assert page.locator("#language-list button").first.locator(".language-label").inner_text()=="English"
            page.locator("#close-language").click()
            open_course(page,"machine-learning")
            if page.locator("#guide-dismiss").is_visible():
                page.locator("#guide-dismiss").click()
            assert progress(page)=={}, progress(page)
            page.mouse.move(width/2,height/2)
            page.mouse.wheel(0,1600)
            page.wait_for_function("JSON.parse(localStorage.getItem('knowledge.reading-progress.v1')||'{}')['machine-learning']?.y>500")
            read = progress(page)["machine-learning"]
            assert read["percent"]>0
            page.locator("#menu-button").click()
            assert page.locator('#topic-menu-list a[href="#machine-learning"] progress').get_attribute("value")==str(read["percent"])
            assert page.locator('#topic-menu-list a[href="#deep-learning"] progress').get_attribute("value")=="0"
            page.locator('#topic-menu-list a[href="#deep-learning"]').click()
            page.wait_for_function("progressEnabled&&activeTopic==='deep-learning'")
            assert progress(page)["machine-learning"]==read
            assert "deep-learning" not in progress(page)
            page.mouse.move(width/2,height/2)
            page.mouse.wheel(0,650)
            page.wait_for_function("JSON.parse(localStorage.getItem('knowledge.reading-progress.v1')||'{}')['deep-learning']?.y>100")
            deep_read=progress(page)["deep-learning"]
            open_course(page,"machine-learning")
            assert abs(page.evaluate("scrollY")-read["y"])<8,(page.evaluate("scrollY"),read)
            assert progress(page)["deep-learning"]==deep_read
            page.reload()
            page.wait_for_function("progressEnabled&&activeTopic==='machine-learning'")
            assert abs(page.evaluate("scrollY")-read["y"])<8
            assert progress(page)["machine-learning"]==read
            page.locator("#language-button").click()
            page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
            assert page.locator("#language-list button").count()==len(course_languages["machine-learning"])
            assert page.locator("#language-list button").first.evaluate("e=>getComputedStyle(e).borderRadius")=="28px"
            assert page.evaluate("()=>languages.filter(l=>!coursePackAvailable(\"machine-learning\",l.code)).every(l=>!availableLanguage(l.code))")
            page.locator("#language-search").fill("no-matching-language-12345")
            assert page.locator("#language-list button").count()==0
            page.locator("#clear-language-search").click()
            assert page.locator("#language-list button").count()==len(course_languages["machine-learning"])
            page.locator("#close-language").click()
            open_course(page,"harness")
            page.locator("#language-button").click()
            page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
            assert page.locator("#language-list button").count()==len(course_languages["harness"])
            page.locator("#close-language").click()
            open_course(page,"fine-tuning")
            page.locator("#language-button").click()
            page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
            assert page.locator("#language-list button").count()==len(ready)+1
            assert page.locator("#language-list button[aria-disabled='true']").count()==0
            page.screenshot(path=str(screens/f"languages-{width}.png"))
            page.locator("#close-language").click()
            page.locator("#menu-button").click()
            page.locator("#menu-topics").click()
            assert page.locator("#topic-menu-list a").count()>100
            page.locator("#topic-menu-list a").nth(5).click()
            page.wait_for_function("progressEnabled&&location.hash.startsWith('#fine-tuning-block-')")
            layout(page)
            page.screenshot(path=str(screens/f"reading-{width}.png"))
            page.locator(".brand").click()
            assert page.locator("#landing").is_visible()
            assert page.evaluate("JSON.parse(localStorage.getItem('knowledge.reading-progress.v1'))['machine-learning'].percent") == read["percent"]
            page.reload()
            assert page.locator("#landing").is_visible()
            assert not errors, errors
            print(width,"px: landing, sidebar, search, scoped progress, independent courses, reload resume, verified language choices, chapter anchors, light theme, no overflow/errors passed",flush=True)
            ctx.close()
        browser.close()
finally:
    server.shutdown()
