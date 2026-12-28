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
                def execute(lang,source,expected):
                    page.evaluate('example=>window.mountKnowledgeShell(document.querySelector("#slot"),example)',{'language':lang,'code':source})
                    assert page.locator('.ks-title').inner_text()=='Shell'
                    assert page.locator('.ks-dots i').count()==3
                    assert page.locator('.ks-input').input_value()==source
                    page.get_by_role('button',name='Run',exact=True).click()
                    page.wait_for_function('document.querySelector(".ks-run").disabled===false',timeout=80000)
                    output=page.locator('.ks-output').inner_text()
                    assert expected in output,(lang,output)
                    assert 'Program finished' in output,(lang,output)
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),lang
                    print(f'{lang}: real worker output verified',flush=True)
                execute('javascript','console.log(2 + 4);','6')
                execute('typescript','const n: number = 6; console.log(n);','6')
                execute('sql','CREATE TABLE t(x INTEGER); INSERT INTO t VALUES (2),(4); SELECT SUM(x) AS total FROM t;','total\n6')
                execute('python','import json\nprint(2+4)\nprint(json.dumps({"answer": 6}))','{"answer": 6}')
                execute('javascript','try { await fetch("https://example.com/"); console.log("ERROR-network-allowed"); } catch { console.log("network-rejected"); }','network-rejected')
                assert 'ERROR-network-allowed' not in page.locator('.ks-output').inner_text()
                page.evaluate('example=>window.mountKnowledgeShell(document.querySelector("#slot"),example)', {"language":"javascript","code":"await new Promise(r=>setTimeout(r,6000)); console.log('late')"})
                page.get_by_role('button',name='Run',exact=True).click()
                page.get_by_role('button',name='Stop',exact=True).click()
                assert page.get_by_role('button',name='Run',exact=True).is_enabled()
                assert 'Execution stopped' in page.locator('.ks-output').inner_text()
                page.locator('.ks-input').fill('console.log("edited")')
                page.get_by_role('button',name='Run',exact=True).click()
                page.wait_for_function('document.querySelector(".ks-run").disabled===false',timeout=10000)
                assert 'edited' in page.locator('.ks-output').inner_text()
                page.get_by_role('button',name='Reset',exact=True).click()
                assert page.locator('.ks-input').input_value()=="await new Promise(r=>setTimeout(r,6000)); console.log('late')"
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
