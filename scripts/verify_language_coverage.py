from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
course_manifest=json.loads((root/"content/course-translations/manifest.json").read_text())['courses']
fine_manifest=json.loads((root/"content/translations/manifest.json").read_text())
locale_data=json.loads((root/"content/ui-locales.js").read_text().removeprefix("window.knowledgeUILocales = ").rstrip().removesuffix(";"))
catalog=json.loads((root/"content/course-catalog.js").read_text().removeprefix("window.knowledgeCourseCatalog = ").rstrip().removesuffix(";"))
original_english={entry["id"] for entry in catalog}
ready={id:set(entry["ready"])|({"en"} if id in original_english else set()) for id,entry in course_manifest.items()}
expected=(set(fine_manifest["ready"]).union(*ready.values()))&({"en"}|set(locale_data))
assert len(locale_data)==23 and all(len(x)==43 for x in locale_data.values())
assert len(expected)==24
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
  for w in (320,393,768,1440):
   page=b.new_page(viewport={"width":w,"height":852},reduced_motion="reduce")
   errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
   page.goto(url)
   def open_picker(landing=True):
    page.locator("#landing-language" if landing else "#language-button").click()
    page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
   def select(code,landing=True):
    open_picker(landing)
    page.locator(f'#language-list button[data-locale-code="{code}"]').click()
    expect(page.locator("#language-dialog")).to_be_hidden()
   open_picker()
   assert set(page.locator("#language-list button").evaluate_all("a=>a.map(x=>x.dataset.localeCode)"))==expected
   for code in expected:
    n=int(code in fine_manifest["ready"])+sum(code in val for val in ready.values())
    row=page.locator(f'#language-list button[data-locale-code="{code}"]')
    assert row.locator(".language-coverage").inner_text()==page.evaluate("([code,n])=>knowledgeUI.text(code,'coverage',{ready:n,total:13})",[code,n])
   page.locator("#close-language").click()
   for code in (sorted(expected) if w==393 else ["fr","ur","zh-CN","en"]):
    select(code)
    assert page.evaluate("localStorage.getItem('knowledge.language.v1')")==code
    assert page.locator("#landing-title").inner_text()==page.evaluate("code=>knowledgeUI.text(code,'landingTitle')",code)
    assert page.locator("#start-button").inner_text()==page.evaluate("code=>knowledgeUI.text(code,'start')",code)
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
   select("fr")
   page.reload()
   assert page.locator("#landing-title").inner_text()==locale_data["fr"]["landingTitle"]
   page.locator("#start-button").click()
   assert page.locator("#sidebar-home").inner_text()==locale_data["fr"]["home"]
   assert page.locator("#sidebar-language").inner_text()==locale_data["fr"]["language"]
   assert page.locator('#topic-menu-list a[href="#fine-tuning"] .menu-course-title').inner_text()==locale_data["fr"]["fine-tuning"]
   page.locator('#topic-menu-list a[href="#fine-tuning"]').click()
   page.wait_for_function('document.querySelector("#fine-tuning-lesson").lang==="fr"')
   assert page.locator("#lesson-language-notice").is_hidden()
   if page.locator("#guide-dismiss").is_visible():page.locator("#guide-dismiss").click()
   page.locator("#menu-button").click();page.locator('#topic-menu-list a[href="#harness"]').click()
   harness_has_french="fr" in ready["harness"]
   expect(page.locator("#harness-lesson")).to_have_attribute("lang","fr" if harness_has_french else "en",timeout=20000)
   if harness_has_french:
    expect(page.locator("#lesson-language-notice")).to_be_hidden()
   else:
    expect(page.locator("#lesson-language-notice")).to_be_visible()
    assert page.locator("#lesson-language-notice").inner_text()==locale_data["fr"]["fallback"].replace("{language}","English")
   assert page.evaluate("localStorage.getItem('knowledge.language.v1')")=="fr"
   open_picker(False)
   assert page.locator('#language-list button[data-locale-code="fr"]').count()==int(harness_has_french)
   page.locator("#close-language").click()
   page.locator(".brand").click()
   select("ur")
   page.locator("#start-button").click();page.locator('#topic-menu-list a[href="#harness"]').click()
   page.wait_for_function('document.querySelector("#harness-lesson").lang==="ur"')
   assert page.locator("#lesson-language-notice").is_hidden()
   assert page.locator("#harness-lesson").get_attribute("dir")=="rtl"
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
   page.locator(".brand").click();select("en")
   assert page.locator("#landing-title").inner_text()=="Learn AI from the ground up."
   assert not errors,errors
   print(w,"px: 24 landing locales/coverage, saved locale, French Fine-tuning, French Harness coverage or explicit English fallback, Urdu Harness, UI controls, no overflow/errors",flush=True)
   page.close()
  b.close()
finally:server.shutdown()
