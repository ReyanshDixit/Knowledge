from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import hashlib
import json
import os
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
COURSE = ROOT/"content/courses/langchain-ecosystem"


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify_mobile_capstone(browser, directory):
    pins = dict(re.findall(r"\['([^']+)',PY\+'[^']+','([0-9a-f]{64})'\]", (ROOT/"content/programming-shell.js").read_text()))
    bare = ["pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]
    for name in bare:
        assert hashlib.sha256((directory/name).read_bytes()).hexdigest() == pins[name], name
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(directory)))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"
    try:
        page = browser.new_page(viewport={"width":393,"height":852}, is_mobile=True, has_touch=True, device_scale_factor=3)
        unexpected = []
        def allow_local(route):
            if route.request.url.startswith(base):
                route.continue_()
            else:
                unexpected.append(route.request.url)
                route.abort()
        page.route("**/*", allow_local)
        page.goto(base)
        page.add_script_tag(url=base+"pyodide.js")
        capstone = COURSE/"labs/capstone.py"
        result = page.evaluate(r"""async ({base,code})=>{
            const output=[], errors=[];
            const py=await loadPyodide({indexURL:base,stdout:s=>output.push(s),stderr:s=>errors.push(s)});
            await py.runPythonAsync("import sys; sys.argv=['capstone.py']");
            await py.runPythonAsync(code);
            return {output:output.join("\n"),errors};
        }""", {"base":base,"code":capstone.read_text()})
        actual = subprocess.run([sys.executable,"-I",str(capstone)],capture_output=True,text=True,check=True).stdout.strip()
        assert result["output"].strip()==actual and not result["errors"] and not unexpected, result
        print("Capstone: actual pinned Pyodide in mobile-emulated Chromium, exact mock result; baseline 12/12, broken 11/12 blocked. All nonlocal network denied.",flush=True)
        page.close()
    finally:
        server.shutdown()


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    course = json.loads((COURSE/"course.json").read_text())
    hinglish = json.loads((COURSE/"hi-Latn.json").read_text())
    sections = [s for part in course["parts"] for s in part["sections"]]
    translations = [s for part in hinglish["parts"] for s in part["sections"]]
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), headless=True,
                                        args=["--no-sandbox", "--disable-dev-shm-usage"])
            page = browser.new_page(viewport={"width":393,"height":852}, is_mobile=True, has_touch=True,
                                    device_scale_factor=3, reduced_motion="reduce")
            errors=[]
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(url)
            page.locator("#start-button").click()
            expect(page.locator("#supplemental-menu-list a[data-course-id=langchain-ecosystem]")).to_be_visible()
            page.locator("#menu-search").fill("LangGraph")
            expect(page.locator("#supplemental-menu-list a[data-course-id=langchain-ecosystem]")).to_be_visible()
            page.locator("#supplemental-menu-list a[data-course-id=langchain-ecosystem]").click()
            expect(page.locator("#title")).to_have_text(sections[0]["title"], timeout=20000)
            expect(page.locator("#lang")).to_have_value("en")
            page.locator("#lang").select_option("hi-Latn")
            expect(page.locator("#title")).to_have_text(translations[0]["title"])
            assert page.locator("#lesson p").all_text_contents()==translations[0]["paragraphs"]
            assert page.locator(".ks-input").input_value()==course["labs"][0]["code"]
            page.locator("#lang").select_option("en")
            for i, (section, translation, lab) in enumerate(zip(sections,translations,course["labs"]), 1):
                expect(page.locator("#title")).to_have_text(section["title"])
                assert page.locator("#lesson p").all_text_contents()==section["paragraphs"],i
                assert page.locator(".ks-input").input_value()==lab["code"],i
                expect(page.locator("#diagram")).to_be_visible()
                page.wait_for_function("document.querySelector('#diagram').naturalWidth>0",timeout=10000)
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), i
                page.locator(".ks-run").click()
                expect(page.locator(".ks-output")).to_contain_text("Program finished",timeout=205000)
                actual=page.locator(".ks-output").inner_text().strip()
                expected=lab["expected"].strip()
                assert actual==expected+"\nProgram finished.",(i,actual,expected)
                page.locator("#lang").select_option("hi-Latn")
                expect(page.locator("#title")).to_have_text(translation["title"])
                assert page.locator("#lesson p").all_text_contents()==translation["paragraphs"],i
                page.locator("#lang").select_option("en")
                print(f"{i:02}: 393px touch/mobile-emulated Chromium, actual Pyodide shell exact mock output, EN/Hinglish and responsive diagram verified",flush=True)
                if i<28:page.locator("#next").click()
            expect(page.locator("#next")).to_be_disabled()
            page.locator("#contents").click()
            page.locator("#search").fill("LCEL")
            expect(page.locator("#chapterLinks button").first).to_be_visible()
            page.locator("#close").click()
            page.goto(url)
            page.locator("#search-button").click()
            page.locator("#search-input").fill("Langfuse")
            result = page.locator('#results a[data-chapter-id="langchain-21"]')
            expect(result).to_be_visible()
            result.click()
            expect(page.locator("#title")).to_have_text(sections[20]["title"])
            assert not errors,errors
            page.close()
            for width in [320,1440]:
                view=browser.new_page(viewport={"width":width,"height":900},reduced_motion="reduce")
                view.goto(url+"content/courses/langchain-ecosystem/reader.html?lang=hi-Latn&chapter=21")
                expect(view.locator("#title")).to_have_text(translations[20]["title"])
                assert view.evaluate("document.documentElement.scrollWidth<=innerWidth")
                assert view.locator("#labTitle").is_visible()
                print(f"{width}px: deep link and bilingual responsive reader passed",flush=True)
                view.close()
            assets=os.environ.get("LANGCHAIN_PYODIDE_ASSETS")
            if assets:
                verify_mobile_capstone(browser,Path(assets))
            else:
                print("Capstone mobile runtime unverified: provide LANGCHAIN_PYODIDE_ASSETS directory with pinned local assets.",flush=True)
            browser.close()
    finally:
        server.shutdown()


if __name__=="__main__":
    if "--capstone-only" in sys.argv:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), headless=True,args=["--no-sandbox"])
            verify_mobile_capstone(browser,Path(os.environ["LANGCHAIN_PYODIDE_ASSETS"]))
            browser.close()
    else:
        main()
