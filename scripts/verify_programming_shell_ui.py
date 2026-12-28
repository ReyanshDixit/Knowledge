from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
DATA=json.loads((ROOT/'content/programming-shell-examples.js').read_text().removeprefix('window.knowledgeProgrammingExamples = ').rstrip().removesuffix(';'))
INPUT=next(x for x in DATA['examples'] if x['language']=='python' and x.get('stdin'))
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        for width in (393,1440):
            page=browser.new_page(viewport={'width':width,'height':852},reduced_motion='reduce')
            page.goto(f'http://127.0.0.1:{server.server_port}/#programming-languages')
            panel=page.locator('#programming-languages-lesson')
            panel.locator('.programming-hub').wait_for()
            if page.locator('#guide-dismiss').is_visible():page.locator('#guide-dismiss').click()
            panel.locator('[data-programming-language="0"]').click()
            slot=panel.locator('[data-programming-shell="'+INPUT['sectionId']+'"]')
            slot.scroll_into_view_if_needed()
            shell=slot.locator('.knowledge-shell')
            expect(shell).to_be_visible()
            assert shell.locator('.ks-output').inner_text()==''
            assert 30 <= shell.locator('.ks-output').bounding_box()['height'] <= 40
            assert 'Input (optional)' not in shell.inner_text()
            assert shell.locator('.ks-stdin').get_attribute('open') is not None
            for role in ('run','stop','reset'):
                assert shell.locator('.ks-'+role).evaluate('e=>getComputedStyle(e).borderRadius')=='28px'
                assert int(shell.locator('.ks-'+role).evaluate('e=>getComputedStyle(e).fontWeight'))>=700
            assert shell.locator('.ks-run').evaluate('e=>getComputedStyle(e).backgroundColor')=='rgb(199, 239, 207)'
            assert shell.locator('.ks-stop').evaluate('e=>getComputedStyle(e).backgroundColor')=='rgb(143, 36, 40)'
            editor=shell.locator('.ks-input');field=shell.locator('.ks-stdin-input')
            editor.click()
            assert editor.evaluate('e=>getComputedStyle(e).outlineStyle')=='none'
            field.click()
            assert field.evaluate('e=>getComputedStyle(e).outlineStyle')=='none'
            editor.fill('print(input())')
            field.fill('input changed')
            shell.locator('.ks-run').click()
            expect(shell.locator('.ks-output')).to_contain_text('input changed',timeout=120000)
            expect(shell.locator('.ks-output')).to_contain_text('Program finished.',timeout=120000)
            assert shell.locator('.ks-output').bounding_box()['height']<70
            shell.locator('.ks-reset').click()
            assert field.input_value()==INPUT['stdin']
            assert editor.input_value()==INPUT['code']
            assert shell.locator('.ks-output').inner_text()==''
            editor.click()
            page.keyboard.press('Tab')
            assert shell.locator('.ks-run').evaluate('e=>e===document.activeElement')
            assert shell.locator('.ks-run').evaluate('e=>getComputedStyle(e).outlineStyle')=='solid'
            assert shell.locator('.ks-run').evaluate('e=>getComputedStyle(e).outlineColor')=='rgb(225, 229, 233)'
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            print(f'{width}px: pill styles, pointer focus, keyboard focus, real stdin execution and reset passed',flush=True)
            page.close()
        browser.close()
finally:
    server.shutdown()
