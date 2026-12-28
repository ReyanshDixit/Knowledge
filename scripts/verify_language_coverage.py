from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
course_manifest=json.loads((root/"content/course-translations/manifest.json").read_text())
fine_manifest=json.loads((root/"content/translations/manifest.json").read_text())
catalog=json.loads((root/"content/course-catalog.js").read_text().removeprefix("window.knowledgeCourseCatalog = ").rstrip().removesuffix(";"))
original_english={entry["id"] for entry in catalog}
ready={id:set(entry["ready"])|({"en"} if id in original_english else set()) for id,entry in course_manifest["courses"].items()}
expected=set(fine_manifest["ready"]).intersection(*ready.values())
candidate=next((code for code in fine_manifest["ready"] if code not in expected),None)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
        page=b.new_page(viewport={"width":393,"height":852},reduced_motion="reduce")
        errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        def open_picker():
            page.locator("#language-button").click()
            page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
            return page.locator("#language-list button").all_inner_texts()
        assert len(open_picker())==len(expected)
        assert page.evaluate("()=>languages.filter(l=>availableLanguage(l.code)).map(l=>l.code)").count("en")==1
        assert set(page.evaluate("()=>languages.filter(l=>availableLanguage(l.code)).map(l=>l.code)"))==expected
        page.locator("#close-language").click()
        if candidate:
            complete=json.loads(json.dumps(course_manifest))
            for id,entry in complete["courses"].items():
                if candidate not in ready[id]:
                    entry["ready"]=sorted(set(entry["ready"])|{candidate})
            page.route("**/content/course-translations/manifest.json",lambda route:route.fulfill(json=complete))
            options=open_picker()
            assert len(options)==len(expected)+1
            assert set(page.evaluate("()=>languages.filter(l=>availableLanguage(l.code)).map(l=>l.code)"))==expected|{candidate}
            page.evaluate("(code)=>chooseLanguage(languages.find(l=>l.code===code))",candidate)
            assert page.evaluate("localStorage.getItem('knowledge.language.v1')")==candidate
            open_picker()
            assert page.locator("#language-list button[aria-pressed=true]").count()==1
        assert not errors,errors
        b.close()
        print("PASS: home shows only languages available in every current course; a complete new locale appears and saves selection.")
finally:server.shutdown()
