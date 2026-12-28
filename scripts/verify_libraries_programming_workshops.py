from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def check_libraries(page):
    text=lambda id:page.locator("#"+id).inner_text()
    assert text("lib-raw-count")=="12"
    assert text("lib-filter-count")=="12"
    assert text("lib-filled-count")=="2"
    assert text("lib-shape-x")=="(8, 2)"
    assert text("lib-shape-b")=="(2,)"
    assert text("lib-shape-z")=="(8, 2)"
    assert text("lib-steps")=="80"
    assert float(text("lib-train-loss"))<float(text("lib-start-loss"))
    assert text("lib-eval-loss")=="1.182"
    assert page.locator("#lib-eval-body tr").count()==4
    page.locator("#lib-broadcast").select_option("incompatible")
    assert "Shape mismatch" in text("lib-broadcast-note")
    page.locator("#lib-broadcast").select_option("column")
    assert text("lib-shape-b")=="(8, 1)"
    page.locator("#lib-broadcast").select_option("scalar")
    assert text("lib-shape-b")=="()"
    page.locator("#lib-scale").select_option("raw")
    assert "Numerical instability" in text("lib-train-status")
    assert text("lib-steps")=="0"
    page.locator("#lib-scale").select_option("minmax")
    assert "Completed 40" in text("lib-train-status")
    page.locator("#lib-scenario").select_option("constant")
    assert "zero denominator" in text("lib-scale-note")
    page.locator("#lib-scenario").select_option("missing")
    assert "No complete training rows" in text("lib-train-status")
    page.locator("#lib-reset").click()
    page.locator("#lib-team").select_option("billing")
    assert text("lib-filter-count")=="6"
    assert page.locator("#lib-group-body tr").count()==1
    page.locator("#lib-missing").select_option("drop")
    assert text("lib-dropped-count")=="1"
    page.locator("#lib-batch").select_option("2")
    page.locator("#lib-epochs").press("Home")
    assert text("lib-epoch-out")=="1"
    assert text("lib-steps")=="2"
    page.locator("#lib-reset").click()
    assert text("lib-train-loss")=="2.015"
    for href in ["#programming-languages-chapter-0-35","#programming-languages-chapter-0-37","#ai-libraries-gradient","#ai-libraries-leakage"]:
        assert page.locator(f'a[href="../index.html{href}"]').count()==1

def check_programming(page):
    text=lambda id:page.locator("#"+id).inner_text()
    assert text("prog-input-count")=="7"
    assert text("prog-eligible")=="5"
    assert text("prog-breaches")=="3"
    assert text("prog-rate")=="60%"
    assert text("prog-tests-pass")=="6/6"
    assert "TOTAL,5,3" in text("prog-expected")
    ids={"python":"0-28","rust":"1-13","go":"2-28","js":"3-1","ts":"3-2","sql":"4-3","bash":"5-2"}
    for language,chapter in ids.items():
        page.locator(f'button[data-lang="{language}"]').click()
        assert page.locator(f'button[data-lang="{language}"]').get_attribute("aria-pressed")=="true"
        assert page.locator("#prog-shell").get_attribute("href")==f"../index.html#programming-languages-chapter-{chapter}"
        assert "TOTAL" in text("prog-code")
        assert text("prog-breaches")=="3"
    page.locator('[data-lang="python"]').click()
    page.get_by_role("spinbutton",name="Age hours for T-02").fill("24")
    assert text("prog-breaches")=="4"
    page.get_by_role("combobox",name="Status T-02").select_option("closed")
    assert text("prog-breaches")=="3"
    page.get_by_role("spinbutton",name="Age hours for T-01").fill("169")
    assert "invalid" in text("prog-input-status")
    assert text("prog-breaches")=="—"
    assert page.locator("#prog-copy").is_disabled()
    page.get_by_role("spinbutton",name="Age hours for T-01").fill("30")
    assert text("prog-breaches")=="3"
    for box in page.locator('#prog-input-body input[type="checkbox"]').all():
        box.uncheck()
    assert text("prog-input-count")=="0"
    assert text("prog-eligible")=="0"
    assert text("prog-breaches")=="0"
    assert "TOTAL,0,0" in text("prog-expected")
    page.locator("#prog-reset").click()
    page.locator("#prog-priority").select_option("3")
    assert text("prog-eligible")=="3"
    assert text("prog-breaches")=="2"
    page.locator("#prog-reset").click()
    page.locator("#prog-check").click()
    assert text("prog-tests-pass")=="6/6"

def verify_links(browser,base):
    page=browser.new_page(viewport={"width":1280,"height":880},reduced_motion="reduce")
    for chapter in ["0-28","1-13","2-28","3-1","3-2","4-3","5-2","0-35","0-37"]:
        anchor="programming-languages-chapter-"+chapter
        page.goto(f"{base}/index.html#{anchor}")
        heading=page.locator(f'h2[id="{anchor}"]')
        heading.wait_for(state="visible",timeout=25000)
        shell=page.locator(f'[data-programming-shell="{anchor}"] .ks-input')
        shell.wait_for(state="attached",timeout=25000)
        assert shell.input_value().strip()
        print("PASS actual existing restricted shell route:",anchor,flush=True)
    for anchor in ["ai-libraries-gradient","ai-libraries-leakage"]:
        page.goto(f"{base}/index.html#{anchor}")
        page.locator(f'h2[id="{anchor}"]').wait_for(state="visible",timeout=25000)
        assert page.locator(f'h2[id="{anchor}"] + p + pre code').inner_text().strip()
        print("PASS existing Python lab route:",anchor,flush=True)
    page.close()

def run(chromium,screenshots,check_links):
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(QuietHandler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}"
    try:
        with sync_playwright() as playwright:
            browser=playwright.chromium.launch(executable_path=str(chromium),args=["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"])
            for slug,check in [("ai-libraries",check_libraries),("programming-languages",check_programming)]:
                for width in [320,393,768,1440]:
                    context=browser.new_context(viewport={"width":width,"height":880},device_scale_factor=1)
                    page=context.new_page()
                    errors,outside=[],[]
                    page.on("pageerror",lambda err:errors.append(str(err)))
                    page.on("console",lambda msg:errors.append(msg.text) if msg.type=="error" else None)
                    def guard(route):
                        if not route.request.url.startswith(base+"/") and not route.request.url.startswith(("data:","blob:")):
                            outside.append(route.request.url)
                            route.abort()
                        else:route.continue_()
                    page.route("**/*",guard)
                    url=f"{base}/content/{slug}-lab.html"
                    response=page.goto(url,wait_until="networkidle")
                    assert response.status==200
                    page.evaluate("document.fonts.ready")
                    assert page.evaluate("document.fonts.check('16px DM Sans Variable')")
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),(slug,width)
                    check(page)
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),(slug,width)
                    assert not errors,(slug,width,errors)
                    assert not outside,(slug,width,outside)
                    assert page.locator(".eyebrow,.kicker,.header-tag").count()==0
                    assert page.locator("button").first.evaluate("(el)=>getComputedStyle(el).borderRadius")=="28px"
                    if width==393 and screenshots:
                        page.goto(url,wait_until="networkidle")
                        page.evaluate("document.fonts.ready")
                        page.evaluate("window.scrollTo(0,0)")
                        screenshots.mkdir(parents=True,exist_ok=True)
                        page.screenshot(path=str(screenshots/f"{slug}-393.png"),full_page=True,animations="disabled")
                        page.screenshot(path=str(screenshots/f"{slug}-393-viewport.png"),animations="disabled")
                    context.close()
                    print(f"PASS {slug} at {width}px: live controls, local-only requests, no errors or horizontal page overflow",flush=True)
            if check_links:verify_links(browser,base)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()

if __name__=="__main__":
    parser=ArgumentParser()
    parser.add_argument("--chromium",type=Path,default=Path("/tmp/chromium"))
    parser.add_argument("--screenshots",type=Path)
    parser.add_argument("--check-links",action="store_true")
    args=parser.parse_args()
    run(args.chromium,args.screenshots,args.check_links)
