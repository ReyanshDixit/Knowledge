from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
ARTIFACTS=Path(os.environ.get("WORKSHOP_ARTIFACTS",str(ROOT.parent/"cloud-production-labs-artifacts")))

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def text(page,id,expected):
    actual=page.locator("#"+id).inner_text()
    assert expected in actual,(id,expected,actual)

def set_num(page,key,value):
    page.locator("#cloud-"+key).fill(str(value))

def audit(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),"Horizontal page overflow"
    assert page.evaluate("""()=>[...document.querySelectorAll('select,button,input')].filter(e=>e.getClientRects().length).every(e=>{let r=e.getBoundingClientRect();return r.left>=-1 && r.right<=innerWidth+1})"""),"Control overflow"
    assert page.evaluate("document.fonts.check('16px \"DM Sans Variable\"')"),"Local font did not load"
    assert page.locator("header a.workshop-home").count()==1,"Duplicated navigation"
    assert page.locator(".eyebrow,.num").count()==0,"Decorative labels present"
    assert page.locator("button:visible").first.evaluate("e=>getComputedStyle(e).borderRadius")=="28px","Unexpected button styling"

def run_cloud(page,width):
    text(page,"cloud-memory","18.039 GiB")
    text(page,"cloud-cost","$42.00")
    text(page,"cloud-hours","24")
    text(page,"cloud-concurrency","3")
    text(page,"cloud-wall","8 h")
    text(page,"cloud-verdict","Feasible")
    if width==393:
        page.screenshot(path=str(ARTIFACTS/"cloud-computing-lab-393.png"),full_page=True)
    set_num(page,"gquota",4)
    text(page,"cloud-concurrency","4");text(page,"cloud-wall","6 h");text(page,"cloud-cost","$42.00")
    set_num(page,"gquota",0)
    text(page,"cloud-concurrency","0");text(page,"cloud-verdict","no capacity under quota")
    text(page,"cloud-cost","$42.00");text(page,"cloud-wall","—")
    set_num(page,"gquota",3);set_num(page,"budget",42)
    text(page,"cloud-verdict","Feasible")
    set_num(page,"budget",41.99)
    text(page,"cloud-verdict","compute budget exceeded")
    set_num(page,"budget",50);set_num(page,"sequences",40)
    text(page,"cloud-memory","36.039 GiB")
    text(page,"cloud-verdict","memory estimate exceeds capacity")
    page.locator("#cloud-precision").select_option("0.5")
    text(page,"cloud-memory","26.26 GiB")
    text(page,"cloud-memory-fit","Shortfall")
    set_num(page,"sequences",4)
    text(page,"cloud-memory","8.26 GiB")
    text(page,"cloud-verdict","Feasible")
    page.locator("#cloud-reset").click()
    page.locator("#cloud-mode").select_option("cpu-training")
    assert page.locator("#cloud-inference").is_hidden()
    assert page.locator("#cloud-gquota-field").is_hidden()
    text(page,"cloud-memory-location","Per CPU instance")
    text(page,"cloud-memory","36.039 GiB")
    text(page,"cloud-memory-formula","no inference KV cache applied")
    text(page,"cloud-verdict","memory estimate exceeds capacity")
    set_num(page,"capacity",64)
    text(page,"cloud-verdict","Feasible");text(page,"cloud-concurrency","4");text(page,"cloud-wall","6 h")
    page.locator("#cloud-mode").select_option("gpu-training")
    assert page.locator("#cloud-training").is_visible()
    text(page,"cloud-concurrency","3")
    page.locator("#cloud-mode").select_option("cpu-inference")
    text(page,"cloud-memory","18.039 GiB")
    set_num(page,"vquota",0)
    text(page,"cloud-verdict","no capacity under quota")
    set_num(page,"vquota",32)
    set_num(page,"rate",-1)
    text(page,"cloud-validation","Invalid input")
    text(page,"cloud-memory","—")
    assert page.locator("#cloud-rate").get_attribute("aria-invalid")=="true"
    set_num(page,"rate",0.01);set_num(page,"jobs",1);set_num(page,"duration",0.25);set_num(page,"budget",0)
    text(page,"cloud-cost","$0.0025")
    text(page,"cloud-verdict","compute budget exceeded")
    set_num(page,"budget",0.01)
    text(page,"cloud-verdict","Feasible")
    set_num(page,"rate",0);set_num(page,"budget",0)
    text(page,"cloud-cost","$0.00")
    text(page,"cloud-verdict","Feasible")
    set_num(page,"requested",99)
    text(page,"cloud-concurrency","1")
    set_num(page,"vquota",3.5)
    text(page,"cloud-validation","Invalid input")
    page.locator("#cloud-reset").click()
    text(page,"cloud-cost","$42.00")
    audit(page)

def run_production(page,width):
    choose=page.locator("#prod-candidate")
    evaluate=page.locator("#prod-evaluate")
    start=page.locator("#prod-start")
    obs=page.locator("#prod-observe")
    promote=page.locator("#prod-promote")
    rollback=page.locator("#prod-rollback")
    reset=page.locator("#prod-reset")
    scenario=page.locator("#prod-scenario")
    assert start.is_disabled() and promote.is_disabled()
    for key,expected in [("unsafe","1 critical failures / 60"),("slice","Long-context answers: 60.00%"),("slow","1050 ms"),("small","Minimum evaluation coverage")]:
        choose.select_option(key);evaluate.click()
        text(page,"prod-state","GATE_BLOCKED")
        text(page,"prod-eval-gates",expected)
        assert start.is_disabled() and promote.is_disabled()
        if key=="unsafe":
            text(page,"prod-offline-comparison","98.82%")
            blocked=page.locator("#prod-eval-gates li[data-state=fail]").all_text_contents()
            assert any("Separate" in x or "Independent safety" in x for x in blocked),blocked
    choose.select_option("balanced");evaluate.click()
    text(page,"prod-state","GATE_PASS")
    page.locator("#prod-traffic").select_option("5")
    scenario.select_option("errors")
    start.click()
    text(page,"prod-candidate-traffic","5%")
    assert choose.is_disabled()
    assert promote.is_disabled()
    obs.click()
    text(page,"prod-state","ROLLBACK_REQUIRED")
    text(page,"prod-live-comparison","Aggregate success: 99.70%")
    text(page,"prod-live-gates","Candidate success: 96.00%")
    text(page,"prod-candidate-traffic","0%")
    assert promote.is_disabled() and rollback.is_enabled()
    if width==393:
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(ARTIFACTS/"ai-production-lab-393.png"),full_page=True)
    rollback.click()
    text(page,"prod-state","ROLLED_BACK")
    text(page,"prod-baseline-traffic","100%")
    for fixture,expected in [("critical","1 critical events"),("latency","1120 ms"),("insufficient","10 requests; minimum 50")]:
        reset.click();evaluate.click();start.click();scenario.select_option(fixture);obs.click()
        text(page,"prod-state","ROLLBACK_REQUIRED");text(page,"prod-live-gates",expected)
        assert promote.is_disabled()
        text(page,"prod-candidate-traffic","0%")
        rollback.click()
    reset.click();evaluate.click();start.click();obs.click()
    text(page,"prod-state","CANARY_PASS")
    text(page,"prod-live-comparison","100.00%")
    assert promote.is_enabled()
    promote.click()
    text(page,"prod-state","PROMOTED")
    text(page,"prod-candidate-traffic","100%")
    text(page,"prod-audit","Promotion")
    rollback.click()
    text(page,"prod-state","ROLLED_BACK")
    text(page,"prod-baseline-traffic","100%")
    text(page,"prod-audit","Restored retained v1-stable")
    audit(page)

def main():
    ARTIFACTS.mkdir(parents=True,exist_ok=True)
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    origin=f"http://127.0.0.1:{server.server_port}"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/tmp/chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
            for width in (320,393,768,1440):
                for name,runner in [("cloud-computing",run_cloud),("ai-production",run_production)]:
                    page=browser.new_page(viewport={"width":width,"height":852},color_scheme="light",reduced_motion="reduce")
                    errors=[];external=[];failed=[]
                    page.on("pageerror",lambda error:errors.append(str(error)))
                    page.on("console",lambda msg:errors.append(msg.text) if msg.type=="error" else None)
                    page.on("request",lambda req:external.append(req.url) if not req.url.startswith(origin+"/") else None)
                    page.on("requestfailed",lambda req:failed.append(req.url))
                    page.goto(f"{origin}/content/{name}-lab.html",wait_until="networkidle")
                    page.keyboard.press("Tab")
                    assert page.evaluate("document.activeElement.matches('a,button,input,select,summary')"),"Keyboard focus did not reach a control"
                    audit(page)
                    runner(page,width)
                    assert not errors,errors
                    assert not external,external
                    assert not failed,failed
                    page.close()
                    print(f"{name} {width}px: arithmetic/gates, edge cases, keyboard, font, clean navigation, no external requests/errors/overflow passed",flush=True)
            browser.close()
    finally:server.shutdown()

if __name__=="__main__":main()
