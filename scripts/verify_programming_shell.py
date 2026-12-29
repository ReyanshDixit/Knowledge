"""Actual browser execution test for Knowledge's isolated code shells.

Set CHROMIUM_PATH to an installed Chromium/Chrome/Brave executable. The test
loads pinned public compiler/runtime assets; no program text is sent to a server.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
import os
import shutil
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]


def main():
    with TemporaryDirectory() as temp:
        fixture=Path(temp)
        (fixture/'content').mkdir()
        for filename in ('programming-shell.js','programming-shell.css'):
            shutil.copyfile(ROOT/'content'/filename,fixture/'content'/filename)
        (fixture/'index.html').write_text('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="content/programming-shell.css"><main id="slot"></main><script src="content/programming-shell.js"></script>')
        class QuietHandler(SimpleHTTPRequestHandler):
            def log_message(self,*args):
                pass
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(fixture)))
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as pw:
                executable=os.environ.get('CHROMIUM_PATH')
                browser=pw.chromium.launch(executable_path=executable,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
                page=browser.new_page(viewport={'width':393,'height':852})
                errors=[]
                page.on('pageerror',lambda error:errors.append(str(error)))
                page.goto(f'http://127.0.0.1:{server.server_port}/')
                def execute(lang,source,expected,requires=None,success=True):
                    page.evaluate('example=>window.mountKnowledgeShell(document.querySelector("#slot"),example)',{'language':lang,'code':source,'requires':requires or []})
                    assert page.locator('.ks-title').inner_text()=='Shell'
                    assert page.locator('.ks-dots i').count()==3
                    assert page.locator('.ks-input').input_value()==source
                    page.get_by_role('button',name='Run',exact=True).click()
                    page.wait_for_function('document.querySelector(".ks-run").disabled===false',timeout=205000)
                    output=page.locator('.ks-output').inner_text()
                    assert expected in output,(lang,output)
                    assert ('Program finished' in output)==success,(lang,output)
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),lang
                    print(f'{lang}: real worker output verified',flush=True)
                execute('javascript','console.log(2 + 4);','6')
                execute('typescript','const n: number = 6; console.log(n);','6')
                execute('sql','CREATE TABLE t(x INTEGER); INSERT INTO t VALUES (2),(4); SELECT SUM(x) AS total FROM t;','total\n6')
                execute('python','import json\nprint(2+4)\nprint(json.dumps({"answer": 6}))','{"answer": 6}')
                execute('python','import numpy as np\nprint(np.__version__)\nprint(np.array([1,2,3]).sum())','2.0.2\n6',['numpy'])
                execute('python','import pandas as pd\nprint(pd.__version__)\nprint(pd.DataFrame({"tokens":[2,4]}).tokens.sum())','2.2.3\n6',['pandas'])
                execute('python','import pandas','Unavailable import',['numpy'],False)
                execute('python','import numpy','Unavailable import',[],False)
                execute('python','import requests','Unavailable import',['pandas'],False)
                python_isolation='from pathlib import Path\nfrom js import fetch\nprint(Path("/Users").exists())\ntry:\n    await fetch("https://example.com/")\nexcept Exception:\n    print("network-rejected")'
                execute('python',python_isolation,'False\nnetwork-rejected')
                page.evaluate('void window.mountKnowledgeShell(document.querySelector("#slot"),{language:"python",code:"print(1)",requires:["requests"]})')
                assert 'Unsupported lesson package declaration' in page.locator('.ks-output').inner_text()
                page.get_by_role('button',name='Run',exact=True).click(timeout=5000)
                assert page.locator('.knowledge-shell iframe').count()==0
                page.evaluate('void window.mountKnowledgeShell(document.querySelector("#slot"),{language:"python",code:"print(1)"})')
                assert page.locator('.ks-input').get_attribute('maxlength')=='8192'
                assert page.locator('.ks-stdin-input').get_attribute('maxlength')=='4096'
                page.evaluate('document.querySelector(".ks-input").value="é".repeat(4500)')
                page.get_by_role('button',name='Run',exact=True).click(timeout=5000)
                assert '8 KiB code, 4 KiB input' in page.locator('.ks-output').inner_text()
                assert page.locator('.knowledge-shell iframe').count()==0
                page.evaluate('document.querySelector(".ks-input").value="print(1)";document.querySelector(".ks-stdin-input").value="é".repeat(3000)')
                page.get_by_role('button',name='Run',exact=True).click(timeout=5000)
                assert '8 KiB code, 4 KiB input' in page.locator('.ks-output').inner_text()
                assert page.locator('.knowledge-shell iframe').count()==0
                execute('javascript','console.log("é".repeat(20000))','Output limit reached.',[],False)
                assert len(page.locator('.ks-output').inner_text().encode('utf-8'))<=16384
                execute('javascript','try { await fetch("https://example.com/"); console.log("ERROR-network-allowed"); } catch { console.log("network-rejected"); }','network-rejected')
                assert 'ERROR-network-allowed' not in page.locator('.ks-output').inner_text()
                slow_code="console.log('started'); await new Promise(r=>setTimeout(r,12000)); console.log('late')"
                page.evaluate('example=>window.mountKnowledgeShell(document.querySelector("#slot"),example)', {"language":"javascript","code":slow_code})
                page.get_by_role('button',name='Run',exact=True).click(timeout=5000)
                page.wait_for_function('document.querySelector(".ks-output").textContent.includes("started")&&!document.querySelector(".ks-stop").disabled',timeout=10000)
                page.get_by_role('button',name='Stop',exact=True).click(timeout=3000)
                assert page.get_by_role('button',name='Run',exact=True).is_enabled()
                assert 'Execution stopped' in page.locator('.ks-output').inner_text()
                page.locator('.ks-input').fill('console.log("edited")')
                page.get_by_role('button',name='Run',exact=True).click()
                page.wait_for_function('document.querySelector(".ks-run").disabled===false',timeout=10000)
                assert 'edited' in page.locator('.ks-output').inner_text()
                page.get_by_role('button',name='Reset',exact=True).click()
                assert page.locator('.ks-input').input_value()==slow_code
                page.set_viewport_size({'width':1440,'height':900})
                execute('javascript','console.log("desktop")','desktop')
                assert not errors,errors
                print('Mobile/desktop layout, editable code, reset, stop, and network rejection verified.',flush=True)
                browser.close()
        finally:
            server.shutdown()
            server.server_close()

if __name__=='__main__':
    main()
