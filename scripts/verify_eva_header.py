import json
import os
import argparse
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

from verify_header_full_bleed import capture, geometry, scroll, serve, sheet

root_path=Path(__file__).resolve().parents[1]
folder=root_path/"content/courses/evaluation-engineering"
catalog_file=root_path/"content/supplemental-course-catalog.js"
catalog=json.loads(catalog_file.read_text().split("=",1)[1].strip().removesuffix(";"))
entry=next(e for e in catalog if e["id"]=="evaluation-engineering")
cid=entry["chapters"][0]["id"]
cname=entry["chapters"][0]["title"]
nextid=entry["chapters"][1]["id"]
lastid=entry["chapters"][-1]["id"]
parser=argparse.ArgumentParser()
parser.add_argument("--output",type=Path,default=Path(tempfile.gettempdir())/"knowledge-eva-header")
output=parser.parse_args().output;output.mkdir(exist_ok=True,parents=True)
srv,base=serve(root_path)

def exercise(page, width, shots, safe=0):
    page.goto(base)
    page.locator("#start-button").click()
    capture(page,"EVA browse courses",shots,True,safe)
    page.locator("#close-menu").click()
    page.locator("#search-button").click()
    page.locator("#search-input").fill("Evaluation Engineering")
    result=page.locator('#results a[data-chapter-id="'+cid+'"]').first
    try:
        expect(result).to_be_visible(timeout=1500)
    except AssertionError:
        page.locator("#search-input").fill(cname)
        expect(result).to_be_visible(timeout=8000)
    capture(page,"EVA search results",shots,True,safe)
    result.click()
    expect(page.locator("#title")).to_have_attribute("data-chapter-id",cid,timeout=12000)
    first=capture(page,"EVA reader at top",shots,True,safe)
    scroll(page)
    scrolled=capture(page,"EVA reader scrolled",shots,True,safe)
    assert first["height"]==scrolled["height"]
    if width<=820:
        page.locator("#contents").click()
        page.locator("#search").fill(cname)
        capture(page,"EVA chapter search",shots,True,safe)
        page.locator("#close").click()
    page.locator("#next").click()
    expect(page.locator("#title")).to_have_attribute("data-chapter-id",nextid)
    capture(page,"EVA next chapter",shots,True,safe)
    page.locator("#prev").click()
    expect(page.locator("#title")).to_have_attribute("data-chapter-id",cid)
    page.goto(base+entry["chapters"][-1]["href"])
    expect(page.locator("#title")).to_have_attribute("data-chapter-id",lastid)
    capture(page,"EVA last deep link",shots,True,safe)

try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
        for width in (320,393,768,1440):
            for scheme in ("light","dark"):
                context=browser.new_context(viewport={"width":width,"height":852},color_scheme=scheme,reduced_motion="reduce",is_mobile=width<=820,has_touch=width<=820)
                page=context.new_page(); errs=[];page.on("pageerror",lambda e:errs.append(str(e)))
                shots=[]
                exercise(page,width,shots)
                assert not errs,errs
                sheet(shots,output/f"eva-header-{width}-{scheme}.png",width)
                print(f"EVA {width}px {scheme}: PASS",flush=True)
                context.close()
        context=browser.new_context(viewport={"width":393,"height":852},color_scheme="dark",reduced_motion="reduce",is_mobile=True,has_touch=True)
        page=context.new_page()
        cdp=context.new_cdp_session(page)
        cdp.send("Emulation.setSafeAreaInsetsOverride",{"insets":{"top":32,"left":0,"right":0,"bottom":0}})
        shots=[]
        exercise(page,393,shots,safe=32)
        sheet(shots,output/"eva-header-393-safe-area.png",393)
        print("EVA 393px simulated top inset 32px: PASS",flush=True)
        context.close()
        browser.close()
finally:
    srv.shutdown()
