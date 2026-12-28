from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import json, os

root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
screens=Path(os.environ.get("KNOWLEDGE_SCREENSHOTS","/tmp/knowledge-workshop"))
screens.mkdir(parents=True,exist_ok=True)

def layout(page):
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),page.evaluate("({scroll:document.documentElement.scrollWidth,width:innerWidth})")
    assert page.evaluate("getComputedStyle(document.body).backgroundColor")== "rgb(255, 255, 255)"
def progress(page):
    return page.evaluate("JSON.parse(localStorage.getItem('knowledge.reading-progress.v1')||'{}')")
def switch_language(page,query,code):
    page.locator("#language-button").click()
    page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
    page.locator("#language-search").fill(query)
    page.locator("#language-list button").first.click()
    page.wait_for_function(f"activeLanguage==='{code}'&&progressEnabled")
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/tmp/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
        for width,height in ((320,720),(393,852),(768,1024),(1440,900)):
            context=browser.new_context(viewport={"width":width,"height":height},reduced_motion="reduce",color_scheme="dark",accept_downloads=True)
            page=context.new_page();errors=[];external=[]
            page.on("pageerror",lambda error:errors.append(str(error)))
            page.on("request",lambda req:external.append(req.url) if not req.url.startswith((base,"data:","blob:")) else None)
            page.goto(base+"/#fine-tuning")
            link=page.get_by_role("link",name="Open the interactive fine-tuning workshop (English only)")
            link.wait_for()
            page.wait_for_function("activeLanguage==='en'&&progressEnabled")
            if page.locator("#guide-dismiss").is_visible(): page.locator("#guide-dismiss").click()
            assert page.locator("#fine-tuning-lesson [data-lesson-block]").count()==1307
            assert progress(page)=={}
            layout(page)
            if width==393:
                switch_language(page,"Hindi","hi")
                assert link.count()==0
                assert page.locator("#fine-tuning-lesson [data-lesson-block]").count()==1307
                switch_language(page,"English","en")
                assert link.count()==1
                assert progress(page)=={}
            link.click()
            page.wait_for_url("**/content/fine-tuning-lab.html")
            page.locator("#train-button").wait_for()
            page.evaluate("document.fonts.ready")
            assert page.evaluate("document.fonts.check('16px \"DM Sans Variable\"')")
            assert page.locator("html").get_attribute("lang")=="en"
            layout(page)
            assert page.get_by_role("heading",name="Train your first adapter.").count()==1
            assert page.locator("#result-placeholder").is_visible()
            assert page.locator("#results").is_hidden()
            page.locator('[data-choice="RAG"]').click()
            assert "Consider Fine-tuning" in page.locator("#choice-feedback").inner_text()
            page.locator('[data-choice="Fine-tuning"]').click()
            assert "Good choice" in page.locator("#choice-feedback").inner_text()
            page.locator("#next-scenario").click()
            assert "price list" in page.locator("#scenario-text").inner_text()
            page.locator("#clear-data").click()
            assert page.locator("#dataset").get_attribute("aria-invalid")=="true"
            page.locator("#train-button").click()
            assert page.locator("#result-placeholder").is_visible()
            page.locator("#restore-data").click()
            assert page.locator("#dataset").get_attribute("aria-invalid") is None
            assert page.locator("#dataset").get_attribute("maxlength")=="6500"
            page.locator("#steps").fill("400")
            page.locator("#train-button").click()
            page.locator("#cancel").click()
            assert "canceled" in page.locator("#run-status").inner_text()
            assert page.locator("#results").is_hidden()
            assert page.locator("#train-button").is_enabled()
            page.locator("#reset").click()
            assert page.locator("#steps").input_value()=="160"
            assert page.locator("#dataset").input_value().count("\n")==17
            page.locator("#rank").select_option("1")
            assert "27 adapter" in page.locator("#param-count").inner_text()
            page.locator("#rank").select_option("2")
            page.locator("#train-button").click()
            page.locator("#results").wait_for(state="visible",timeout=12000)
            assert page.locator("#base-accuracy").inner_text()=="50%"
            assert page.locator("#adapted-accuracy").inner_text()=="83%"
            assert page.locator("#step-value").inner_text()=="160 / 160"
            assert page.locator(".prediction").count()==12
            assert page.locator("#loss-value").inner_text()=="0.019"
            assert page.locator("#chart-line").get_attribute("points")
            layout(page)
            with page.expect_download() as download_info: page.locator("#download").click()
            download=download_info.value
            assert download.suggested_filename=="knowledge-toy-lora-adapter.json"
            adapter=json.loads(Path(download.path()).read_text())
            assert len(adapter["A"])==2 and len(adapter["A"][0])==24 and len(adapter["B"])==3
            assert adapter["settings"]["seed"]==2917 and adapter["settings"]["steps"]==160
            assert adapter["history"][-1]["loss"]<adapter["history"][0]["loss"]
            assert "refund duplicate charge" not in json.dumps(adapter)
            assert progress(page)=={}
            if width==393:
                page.locator("#train").scroll_into_view_if_needed()
                page.evaluate("window.scrollTo(0,document.querySelector('#train').offsetTop)")
                page.screenshot(path=str(screens/"fine-tuning-workshop-training-393.png"))
                page.evaluate("window.scrollTo(0,document.querySelector('#evaluate').offsetTop)")
                page.screenshot(path=str(screens/"fine-tuning-workshop-results-393.png"))
                page.evaluate("window.scrollTo(0,0)")
                page.screenshot(path=str(screens/"fine-tuning-workshop-intro-393.png"))
            page.locator("#learning-rate").fill("0.15")
            assert page.locator("#results").is_hidden()
            page.locator("#train-button").click()
            page.locator("#reset").click()
            assert page.locator("#results").is_hidden()
            assert page.locator("#learning-rate").input_value()=="0.35"
            page.get_by_role("link",name="Return to Fine-tuning").click()
            link.wait_for()
            assert progress(page)=={}
            assert not errors,errors
            assert not external,external
            print(f"{width}px: actual course entry + training, controls, reset/cancel, held-out results, adapter download, no page errors/overflow/network, progress preserved.",flush=True)
            context.close()
        browser.close()
finally:
    server.shutdown()
