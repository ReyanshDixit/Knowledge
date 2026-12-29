from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import json
import os

ROOT=Path(__file__).resolve().parents[1]
COURSE=ROOT/"content/courses/evaluation-engineering"
ID="evaluation-engineering"
ALIASES=["task contracts","golden dataset","data leakage","macro-F1","recall@k","groundedness","agent evaluation","human grading","judge calibration","baseline comparison","trace diagnostics","release gate"]

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def current(page,n):
    expect(page.locator("#title")).to_have_attribute("data-chapter-id",f"eva-{n:02}")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")

def audit(page,base,width,course,pack):
    reader=base+"content/courses/evaluation-engineering/reader.html"
    page.goto(base)
    assert page.evaluate("knowledgeFlowDiagrams.staticEntries('evaluation-engineering').length")==12
    page.locator("#start-button").click()
    expect(page.locator(f"#supplemental-menu-list a[data-course-id={ID}]")).to_be_visible()
    page.locator("#close-menu").click()
    for n,alias in enumerate(ALIASES,1):
        page.goto(base)
        page.locator("#search-button").click()
        page.locator("#search-input").fill(alias)
        page.locator(f'#results a[data-chapter-id="eva-{n:02}"]').click()
        current(page,n)
    page.goto(reader+"?chapter=1&lang=en")
    current(page,1)
    sections=[s for p in course["parts"] for s in p["sections"]]
    translations=[s for p in pack["parts"] for s in p["sections"]]
    mobile=width<=820
    if mobile:
        page.locator("#contents").click()
        rail=page.locator("#chapterLinks")
    else:
        rail=page.locator("#desktopChapterLinks")
    assert rail.locator(".chapter-part").count()==3
    assert rail.locator("button").count()==12
    if mobile:page.locator("#close").click()
    assert page.locator("#prev").is_disabled()
    for n,section in enumerate(sections,1):
        current(page,n)
        assert page.locator("#lesson p").all_text_contents()==section["paragraphs"]
        page.wait_for_function("document.querySelector('#diagram').naturalWidth>0")
        expect(page.locator("#diagramText")).not_to_have_text("")
        assert page.locator("#sources li").count()>0
        page.locator("#lang").select_option("hi-Latn")
        expect(page.locator("#title")).to_have_text(translations[n-1]["title"])
        assert page.locator("#lesson p").all_text_contents()==translations[n-1]["paragraphs"]
        page.locator("#lang").select_option("en")
        lab=course["labs"][n-1]
        assert page.locator(".ks-input").input_value()==lab["code"]
        if width==393 and n in (1,4,9):
            page.locator(".ks-run").click()
            expect(page.locator(".ks-output")).to_contain_text("Program finished",timeout=205000)
            assert page.locator(".ks-output").inner_text().strip()==lab["expected"].strip()+"\nProgram finished."
        if n<12:page.locator("#next").click()
    assert page.locator("#next").is_disabled()
    for n in range(11,0,-1):
        page.locator("#prev").click()
        current(page,n)
    page.evaluate("scrollTo(0,0)")
    assert page.locator("header").evaluate("el=>{const r=el.getBoundingClientRect();return r.top===0 && r.left===0 && r.width===innerWidth && getComputedStyle(el).backgroundColor==='rgb(255, 255, 255)'}")
    page.evaluate("scrollTo(0,500)")
    assert page.locator("header").evaluate("el=>el.getBoundingClientRect().top===0")
    print(f"{width}px: 12 aliases, 12 chapters, 22 adjacent transitions, EN/Hinglish, diagrams, no overflow and sticky white header; "+("3 actual browser labs" if width==393 else "navigation"),flush=True)

def main():
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/"
    course=json.loads((COURSE/"course.json").read_text())
    pack=json.loads((COURSE/"hi-Latn.json").read_text())
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
            for width in (393,1440):
                page=browser.new_page(viewport={"width":width,"height":852},color_scheme="dark",reduced_motion="reduce",is_mobile=width==393,has_touch=width==393)
                errors=[]
                page.on("pageerror",lambda error:errors.append(str(error)))
                audit(page,base,width,course,pack)
                assert not errors,errors
                page.close()
            browser.close()
    finally:
        server.shutdown()

if __name__=="__main__":
    main()
