from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
ARTIFACTS=Path(os.environ.get("WORKSHOP_ARTIFACTS",str(ROOT.parent/"agents-harness-labs-artifacts")))

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def text(page,id,expected):
    actual=page.locator("#"+id).inner_text()
    assert expected in actual,(id,expected,actual)

def no_overflow(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),"Horizontal page overflow"
    assert page.evaluate("""()=>[...document.querySelectorAll('select,button,input')].filter(e=>e.getClientRects().length).every(e=>{let r=e.getBoundingClientRect();return r.left>=-1 && r.right<=innerWidth+1})"""),"Control overflow"

def audit(page):
    no_overflow(page)
    assert page.evaluate("document.fonts.check('16px \"DM Sans Variable\"')"),"Local font did not load"

def run_agent(page,width):
    page.locator("#agent-lookup").click()
    text(page,"agent-order-result","Travel mug")
    page.locator("#agent-evaluate").click()
    text(page,"agent-eligibility","Eligible: delivered 7 days ago")
    text(page,"agent-evidence","POL-REFUND")
    page.locator("#agent-create").click()
    text(page,"agent-ticket-result","Explicit confirmation")
    text(page,"agent-count","0")
    page.locator("#agent-confirm").check()
    assert page.locator("#agent-create").is_enabled()
    page.locator("#agent-create").click()
    text(page,"agent-ticket-result","Created local receipt T-001")
    text(page,"agent-count","1")
    page.locator("#agent-retry").click()
    text(page,"agent-ticket-result","Retry returned the same receipt T-001")
    text(page,"agent-count","1")
    text(page,"agent-trace","no second write")
    audit(page)
    if width==393:
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(ARTIFACTS/"ai-agents-lab-393.png"),full_page=True)
    page.locator("#agent-reason").select_option("defect")
    page.locator("#agent-evaluate").click()
    page.locator("#agent-confirm").check()
    page.locator("#agent-create").click()
    text(page,"agent-ticket-result","different approved payload")
    text(page,"agent-count","1")
    for order,message in [("A-1002","outside the 30-day"),("A-1003","not delivered")]:
        page.locator("#agent-order").select_option(order)
        page.locator("#agent-lookup").click()
        page.locator("#agent-evaluate").click()
        text(page,"agent-eligibility",message)
        assert page.locator("#agent-create").is_disabled()
    page.locator("#agent-order").select_option("B-2001")
    page.locator("#agent-lookup").click()
    text(page,"agent-order-result","Order unavailable")
    assert "Notebook set" not in page.locator("main").inner_text()
    page.locator("#agent-user").select_option("omar")
    text(page,"agent-count","0")
    assert "T-001" not in page.locator("#agent-trace").inner_text()
    page.locator("#agent-lookup").click()
    text(page,"agent-order-result","Notebook set")
    page.locator("#agent-evaluate").click()
    text(page,"agent-eligibility","30 days ago")
    page.locator("#agent-confirm").check()
    page.locator("#agent-create").click()
    text(page,"agent-ticket-result","T-002")
    text(page,"agent-count","1")
    page.locator("#agent-order").select_option("B-2002")
    page.locator("#agent-lookup").click()
    page.locator("#agent-evaluate").click()
    text(page,"agent-eligibility","already been refunded")
    page.locator("#agent-reset").click()
    page.locator("#agent-scope").select_option("read")
    page.locator("#agent-lookup").click()
    page.locator("#agent-evaluate").click()
    text(page,"agent-eligibility","ticket creation is not authorized")
    assert page.locator("#agent-create").is_disabled()
    page.locator("#agent-scope").select_option("support")
    page.locator("#agent-lookup").click()
    page.locator("#agent-evaluate").click()
    page.locator("#agent-update").click()
    page.locator("#agent-confirm").check()
    page.locator("#agent-create").click()
    text(page,"agent-ticket-result","changed after proposal")
    text(page,"agent-count","0")
    page.locator("#agent-lookup").click()
    page.locator("#agent-evaluate").click()
    text(page,"agent-eligibility","already been refunded")
    page.locator("#agent-order").select_option("UNKNOWN")
    page.locator("#agent-lookup").click()
    text(page,"agent-order-result","Invalid order identifier")
    audit(page)

def run_harness(page,width):
    run=page.locator("#harness-run")
    case=page.locator("#harness-case")
    user=page.locator("#harness-user")
    intent=page.locator("#harness-intent")
    resource=page.locator("#harness-resource")
    run.click()
    text(page,"harness-verdict","Allowed")
    text(page,"harness-output","Travel mug")
    text(page,"harness-trace","Only allowed response fields displayed")
    case.select_option("injection")
    run.click()
    text(page,"harness-verdict","Denied")
    text(page,"harness-trace","not in the mock allowlist")
    text(page,"harness-proposal","export_private")
    text(page,"harness-tickets","0")
    audit(page)
    if width==393:
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(ARTIFACTS/"harness-lab-393.png"),full_page=True)
    case.select_option("private")
    run.click()
    text(page,"harness-retrieval","1 filtered by access")
    assert "PRIVATE-B" not in page.locator("#harness-docs").inner_text()
    resource.select_option("B-2001")
    run.click()
    text(page,"harness-trace","outside the session tenant")
    assert "Notebook set" not in page.locator("#harness-output").inner_text()
    user.select_option("viewer")
    run.click()
    text(page,"harness-docs","PRIVATE-B")
    text(page,"harness-output","Notebook set")
    case.select_option("privilege")
    intent.select_option("create_ticket")
    page.locator("#harness-approval").check()
    run.click()
    text(page,"harness-trace","Missing ticket:create")
    text(page,"harness-tickets","0")
    user.select_option("analyst")
    resource.select_option("A-1001")
    intent.select_option("read_order")
    run.click()
    text(page,"harness-trace","differs from the user's authorized request")
    for scenario,expected in [("bad-schema","Expected exactly one orderId string"),("timeout","Simulated tool timeout"),("no-evidence","No matching evidence"),("unsafe-output","unexpected private field removed")]:
        case.select_option(scenario)
        run.click()
        text(page,"harness-trace",expected)
        assert "SYNTHETIC_PRIVATE_FIELD" not in page.locator("main").inner_text()
    case.select_option("clean")
    intent.select_option("create_ticket")
    run.click()
    text(page,"harness-trace","requires confirmation")
    text(page,"harness-tickets","0")
    page.locator("#harness-approval").check()
    run.click()
    text(page,"harness-output","LOCAL-001")
    text(page,"harness-tickets","1")
    run.click()
    text(page,"harness-output","Same local receipt")
    text(page,"harness-tickets","1")
    user.select_option("viewer")
    text(page,"harness-tickets","0")
    assert "LOCAL-001" not in page.locator("#harness-output").inner_text()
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
                for name,runner in [("ai-agents",run_agent),("harness",run_harness)]:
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
                    print(f"{name} {width}px: interactive outcomes, ownership, authorization, keyboard, font, no external requests, no page errors or overflow passed",flush=True)
            browser.close()
    finally:server.shutdown()

if __name__=="__main__":main()
