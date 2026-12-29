from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import argparse,os

ap=argparse.ArgumentParser()
ap.add_argument("site",type=Path)
a=ap.parse_args()
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(a.site.resolve())))
Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
        base=f"http://127.0.0.1:{server.server_port}/"
        for width,height in [(393,852),(1440,900)]:
            page=browser.new_page(viewport={"width":width,"height":height},java_script_enabled=False)
            response=page.goto(base+"learn/en/llm-architecture/what-is-a-large-language-model-1-1/")
            assert response.status==200
            expect(page.locator("article h1")).to_have_text("What is a large language model?")
            assert "autoregressive language model" in page.locator("article").inner_text()
            assert page.locator('head link[rel="canonical"]').get_attribute("href").endswith("what-is-a-large-language-model-1-1/")
            page.locator('nav[aria-label="Languages"] a[hreflang="ur"]').click()
            expect(page.locator("html")).to_have_attribute("lang","ur")
            expect(page.locator("html")).to_have_attribute("dir","rtl")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.goto(base+"learn/en/harness/")
            expect(page.locator("article h1")).to_have_text("LLM Harness")
            assert page.locator("article ul.toc a").count()==45
            page.goto(base+"learn/en/langchain-ecosystem/")
            expect(page.locator("article h1")).to_have_text("LangChain Ecosystem")
            assert page.locator('article ul.toc a[href^="#langchain-"]').count()==28
            assert page.locator('article ul.toc a[href*="reader.html?lang=en&chapter="]').count()==28
            page.locator('article details summary').click()
            page.locator('article ul.toc a[href="#langchain-21"]').click()
            expect(page.locator("#langchain-21")).to_contain_text("Langfuse")
            assert page.evaluate("location.hash")== "#langchain-21"
            page.goto(base+"learn/hi-Latn/langchain-ecosystem/")
            expect(page.locator("html")).to_have_attribute("lang","hi-Latn")
            assert page.locator('article ul.toc a[href*="reader.html?lang=hi-Latn&chapter="]').count()==28
            page.goto(base+"learn/en/evaluation-engineering/")
            expect(page.locator("article h1")).to_have_text("Evaluation Engineering for AI Systems")
            assert page.locator('article ul.toc a[href^="#eva-"]').count()==12
            assert page.locator('article ul.toc a[href*="reader.html?lang=en&chapter="]').count()==12
            page.locator('article details summary').click()
            page.locator('article ul.toc a[href="#eva-09"]').click()
            assert page.evaluate("location.hash")=="#eva-09"
            expect(page.locator("#eva-09")).to_contain_text("Calibrate a judge")
            page.goto(base+"learn/hi-Latn/evaluation-engineering/")
            expect(page.locator("html")).to_have_attribute("lang","hi-Latn")
            assert page.locator('article ul.toc a[href*="reader.html?lang=hi-Latn&chapter="]').count()==12
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.goto(base+"privacy/")
            privacy_notice = page.locator("article").inner_text()
            assert "The hosting provider has not yet been selected" in privacy_notice
            assert "before public launch" in privacy_notice
            assert "GitHub Pages" not in privacy_notice
            page.goto(base+"terms/")
            expect(page.locator("article h1")).to_have_text("Terms of use")
            page.close()
            page=browser.new_page(viewport={"width":width,"height":height},reduced_motion="reduce")
            errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
            page.goto(base+"learn/ur/llm-architecture/what-is-a-large-language-model-1-1/")
            page.get_by_role("link",name="Open interactive lesson").click()
            panel=page.locator("#llm-architecture-lesson")
            expect(panel).to_have_attribute("lang","ur",timeout=20000)
            expect(panel).to_have_attribute("dir","rtl")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.goto(base+"learn/en/langchain-ecosystem/")
            page.locator("article details summary").click()
            page.locator('article ul.toc a[href$="reader.html?lang=en&chapter=21"]').click()
            expect(page.locator("#title")).to_have_attribute("data-chapter-id","langchain-21")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.goto(base+"learn/en/evaluation-engineering/")
            page.locator("article details summary").click()
            page.locator('article ul.toc a[href$="reader.html?lang=en&chapter=9"]').click()
            expect(page.locator("#title")).to_have_attribute("data-chapter-id","eva-09")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            assert not errors,errors
            page.close()
            print(f"{width}px: no-JS article, language links, Harness, LangChain and EVA index/anchor/deep links, policies and overflow checks passed",flush=True)
        browser.close()
finally:
    server.shutdown()
