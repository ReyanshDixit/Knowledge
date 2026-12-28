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
screens=Path(os.environ.get("KNOWLEDGE_SCREENSHOTS","/tmp/foundation-llm-labs"))
screens.mkdir(parents=True,exist_ok=True)
def layout(page):
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),page.evaluate("({width:innerWidth,scroll:document.documentElement.scrollWidth})")
    assert page.evaluate("getComputedStyle(document.body).backgroundColor")=="rgb(255, 255, 255)"
    assert page.evaluate("document.fonts.check('16px \"DM Sans Variable\"')")
def snap(page,lab,section):
    page.evaluate(f"window.scrollTo(0,document.querySelector('#{section}').offsetTop)")
    page.screenshot(path=str(screens/f"{lab}-{section}-393.png"))
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/tmp/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
        for width,height in ((320,720),(393,852),(768,1024),(1440,900)):
            context=browser.new_context(viewport={"width":width,"height":height},reduced_motion="reduce",color_scheme="dark")
            for lab in ("ai-foundations","llm-architecture"):
                page=context.new_page();errors=[];network=[]
                page.on("pageerror",lambda error:errors.append(str(error)))
                page.on("request",lambda req:network.append(req.url) if not req.url.startswith((base,"data:","blob:")) else None)
                page.goto(base+f"/content/{lab}-lab.html")
                page.evaluate("document.fonts.ready");layout(page)
                if width==393:page.screenshot(path=str(screens/f"{lab}-intro-393.png"))
                if lab=="ai-foundations":
                    assert page.locator("#results").is_hidden();assert page.locator("#heuristic").is_disabled()
                    page.locator("#run").click();assert page.locator("#cost").inner_text()=="12";assert page.locator("#hops").inner_text()=="2"
                    assert page.locator(".graph-svg-path").count()==2;assert page.locator("#trace-table tbody tr").count()==5
                    page.locator("#algorithm").select_option("ucs");assert page.locator("#results").is_hidden()
                    page.locator("#run").click();assert page.locator("#cost").inner_text()=="7";assert page.locator("#expanded").inner_text()=="6"
                    page.locator("#algorithm").select_option("astar");page.locator("#heuristic").select_option("admissible")
                    page.locator("#run").click();assert page.locator("#cost").inner_text()=="7";assert page.locator("#expanded").inner_text()=="4"
                    assert page.locator(".graph-svg-path").count()==3
                    if width==393:snap(page,lab,"graph")
                    page.locator("#heuristic").select_option("biased");page.locator("#run").click()
                    assert page.locator("#cost").inner_text()=="12";assert "overestimate" in page.locator("#result-note").inner_text()
                    assert page.locator("#comparison tbody tr").count()==3
                    if width==393:snap(page,lab,"evaluate")
                    page.locator("#heuristic").select_option("admissible");page.locator("#scenario").select_option("closure");page.locator("#run").click()
                    assert page.locator("#cost").inner_text()=="11"
                    page.locator("#scenario").select_option("blocked");page.locator("#run").click();assert page.locator("#path").inner_text()=="No route found"
                    page.locator("#reset").click();assert page.locator("#results").is_hidden();assert page.locator("#graph-edges line").count()==7
                else:
                    assert page.locator("#tokens .token").count()==5
                    assert page.locator("#projection-table tbody tr").count()==5
                    assert page.locator("#prob-sum").inner_text()=="1.000"
                    assert page.locator("#attention-output").inner_text()=="[0.710, 0.072]"
                    assert page.locator("#score-table tbody tr").count()==5
                    assert page.locator(".masked-row").count()==3
                    if width==393:snap(page,lab,"attention")
                    page.locator("#causal").uncheck();assert page.locator(".masked-row").count()==0
                    assert page.locator("#attention-output").inner_text()!="[0.710, 0.072]"
                    page.locator("#causal").check()
                    page.locator("#q-weight").fill("0")
                    assert page.locator("#prob-bars .prob-row strong").all_text_contents()[:2]==["50.0%","50.0%"]
                    page.locator("#q-weight").fill("1")
                    page.locator("#v-weight").fill("2")
                    assert page.locator("#attention-output").inner_text()=="[1.420, 0.145]"
                    page.locator("#temperature").fill("2");assert page.locator("#prob-sum").inner_text()=="1.000"
                    page.locator("#query").select_option("0")
                    assert page.locator(".masked-row").count()==4
                    page.locator("#text").fill("unknown!")
                    assert page.locator("#tokens .unknown").count()==1
                    assert page.locator("#tokens .token").count()==2
                    page.locator("#clear").click();assert page.locator("#results").is_hidden()
                    assert page.locator("#text").get_attribute("aria-invalid")=="true"
                    page.locator("#sample").click();assert page.locator("#results").is_visible()
                    page.locator("#temperature").fill("3");assert page.locator("#results").is_hidden()
                    page.locator("#reset").click();assert page.locator("#attention-output").inner_text()=="[0.710, 0.072]"
                    if width==393:
                        snap(page,lab,"project")
                        page.evaluate("window.scrollTo(0,document.querySelector('#prob-bars').offsetTop-70)")
                        page.screenshot(path=str(screens/f"{lab}-probabilities-393.png"))
                layout(page);assert not errors,errors;assert not network,network
                print(f"{lab} {width}px: algorithm/controls/reset, local calculations, no overflow/errors/network.",flush=True)
                page.close()
            context.close()
        browser.close()
finally:server.shutdown()
