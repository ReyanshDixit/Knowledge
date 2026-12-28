from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os

root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
screens=Path(os.environ.get("KNOWLEDGE_SCREENSHOTS","/tmp/ml-dl-labs"))
screens.mkdir(parents=True,exist_ok=True)
def layout(page):
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.evaluate("getComputedStyle(document.body).backgroundColor")=="rgb(255, 255, 255)"
    assert page.evaluate("document.fonts.check('16px \"DM Sans Variable\"')")
def run(page):
    page.locator("#run").click()
    page.locator("#results").wait_for(state="visible",timeout=15000)
    assert page.locator("#chart-line").get_attribute("points")
    assert not page.locator("#cancel").is_enabled()
def screenshot(page,lab,section):
    page.evaluate(f"window.scrollTo(0,document.querySelector('#{section}').offsetTop)")
    page.screenshot(path=str(screens/f"{lab}-{section}-393.png"))
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/tmp/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
        for width,height in ((320,720),(393,852),(768,1024),(1440,900)):
            context=browser.new_context(viewport={"width":width,"height":height},reduced_motion="reduce",color_scheme="dark")
            for lab in ("machine-learning","deep-learning"):
                page=context.new_page();errors=[];network=[]
                page.on("pageerror",lambda error:errors.append(str(error)))
                page.on("request",lambda req:network.append(req.url) if not req.url.startswith((base,"data:","blob:")) else None)
                page.goto(base+f"/content/{lab}-lab.html")
                page.evaluate("document.fonts.ready")
                layout(page);assert page.locator("#results").is_hidden()
                page.locator("#run").click();page.locator("#cancel").click()
                assert "canceled" in page.locator("#status").inner_text()
                assert page.locator("#results").is_hidden()
                page.locator("#reset").click()
                if width==393:
                    page.screenshot(path=str(screens/f"{lab}-intro-393.png"))
                run(page);layout(page)
                if lab=="machine-learning":
                    assert page.locator("#test-accuracy").inner_text()=="83%"
                    assert page.locator("#train-accuracy").inner_text()=="70%"
                    assert page.locator("#precision").inner_text()=="83%"
                    assert page.locator("#recall").inner_text()=="83%"
                    assert sum(int(page.locator("#"+x).inner_text()) for x in ["tp","tn","fp","fn"])==12
                    assert page.locator("#predictions tbody tr").count()==12
                    if width==393:screenshot(page,lab,"evaluate")
                    page.locator("#threshold").fill("1")
                    assert page.locator("#precision").inner_text()=="Undefined"
                    page.locator("#threshold").fill("0")
                    assert page.locator("#recall").inner_text()=="100%"
                    page.locator("#threshold").fill("0.5")
                    assert page.locator("#test-accuracy").inner_text()=="83%"
                    page.locator("#mode").select_option("memorize")
                    assert page.locator("#results").is_hidden()
                    run(page);assert page.locator("#train-accuracy").inner_text()=="100%"
                    assert page.locator("#test-accuracy").inner_text()=="83%"
                    page.locator("#mode").select_option("leak")
                    assert "INVALID" in page.locator("#mode-help").inner_text()
                    run(page);assert page.locator("#test-accuracy").inner_text()=="100%"
                    assert "INVALID EVALUATION" in page.locator("#result-note").inner_text()
                    if width==393:page.screenshot(path=str(screens/f"{lab}-leakage-393.png"))
                else:
                    assert page.locator("#loss-value").inner_text()=="0.001"
                    assert page.locator("#test-accuracy").inner_text()=="100%"
                    assert page.locator("#train-predictions tbody tr").count()==4
                    assert page.locator("#predictions tbody tr").count()==8
                    assert float(page.locator("#grad-norm").inner_text())>0
                    assert abs(float(page.locator("#grad-update").inner_text())+.5*float(page.locator("#grad-first").inner_text()))<1e-6
                    if width==393:screenshot(page,lab,"evaluate")
                    page.locator("#hidden").select_option("1")
                    assert page.locator("#results").is_hidden()
                    run(page);assert page.locator("#test-accuracy").inner_text()=="75%"
                    if width==393:screenshot(page,lab,"fit")
                page.locator("#reset").click()
                assert page.locator("#results").is_hidden()
                layout(page);assert not errors,errors;assert not network,network
                print(f"{lab} {width}px: responsive, real metrics/controls, reset/cancel, no errors/overflow/network.",flush=True)
                page.close()
            context.close()
        browser.close()
finally:server.shutdown()
