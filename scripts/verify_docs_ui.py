from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from functools import partial
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        base=f'http://127.0.0.1:{server.server_port}'
        for width,height in [(393,852),(1440,900),(768,1024)]:
            context=browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce',color_scheme='dark',device_scale_factor=3 if width==393 else 1)
            page=context.new_page()
            errs=[];bad=[]
            page.on('pageerror',lambda e:errs.append(str(e)))
            page.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 else None)
            page.goto(base+'/')
            assert page.locator('.docs-shell').is_hidden()
            page.locator('#start-button').click()
            page.locator('#topic-menu-list a[href="#ai-agents"]').click()
            assert page.locator('#ai-agents-lesson').is_visible()
            page.locator('#ai-agents-lesson h2[id^="ai-agents-chapter-"]').first.wait_for()
            assert page.locator('#ai-agents-lesson h2[id^="ai-agents-chapter-"]').count()==54
            assert page.get_by_text('On this page',exact=True).count()==0
            if width<=820:
                assert page.locator('#topic-guide').is_visible()
                assert page.locator('#topic-guide').inner_text().startswith('Find lesson topics here.')
                if width==393:page.screenshot(path=str(root/'guide-iphone.png'))
                page.locator('#guide-open').click()
                assert page.locator('#topic-guide').is_hidden()
            else:
                assert page.locator('#topic-guide').is_hidden()
                page.locator('#menu-button').click()
                page.locator('#menu-topics').click()
            assert page.locator('#mobile-menu').is_visible()
            assert page.locator('#menu-topics').get_attribute('aria-selected')=='true'
            assert page.locator('#topic-menu-list a').filter(has_text='Agent loop').count()>=1
            if width==393:page.screenshot(path=str(root/'topics-iphone.png'))
            page.locator('#topic-menu-list a').get_by_text('Agent loop',exact=True).click()
            assert page.locator('#mobile-menu').is_hidden()
            page.wait_for_function("progressEnabled&&location.hash==='#ai-agents-chapter-0-7'")
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.locator('#menu-button').click()
            page.locator('#menu-courses').click()
            assert page.locator('#menu-courses').get_attribute('aria-selected')=='true'
            assert page.locator('#topic-menu-list a[aria-current="location"]').evaluate('e=>getComputedStyle(e).textDecorationLine')=='none'
            assert page.locator('#topic-menu-list a').count()==page.locator('.topics h2').count()
            if width==393:page.screenshot(path=str(root/'courses-iphone.png'))
            page.locator('#topic-menu-list a').filter(has_text='Harness').click()
            assert page.locator('#harness-lesson').is_visible()
            assert page.locator('#topic-guide').is_hidden()
            page.locator('#harness-lesson h2[id^="harness-chapter-"]').first.wait_for()
            assert page.locator('#harness-lesson h2[id^="harness-chapter-"]').count()==45
            assert page.locator('#harness-lesson .knowledge-flow').count()==5
            page.locator('#menu-button').click()
            page.locator('#menu-topics').click()
            assert page.locator('#menu-topics').get_attribute('aria-selected')=='true'
            assert page.get_by_role('link',name='Request flow',exact=True).count()>=1
            page.locator('#close-menu').click()
            page.locator('#menu-button').click()
            page.locator('#topic-menu-list a[href="#fine-tuning"]').click()
            page.wait_for_function("document.querySelector('#fine-tuning-lesson').lang==='en'&&document.querySelectorAll('#fine-tuning-lesson [data-lesson-block]').length===1307")
            panel=page.locator('#fine-tuning-lesson')
            assert panel.locator('[data-lesson-block="1"]').inner_text().startswith('Reyansh, imagine')
            assert panel.locator('[data-lesson-block]:is(h1,h2,h3,h4,h5,h6)').count()==181
            assert panel.locator('[data-lesson-block="236"] .heading-counter').count()==1
            assert panel.locator('h1').first.evaluate('e=>getComputedStyle(e).textAlign')=='center'
            assert panel.locator('p').first.evaluate('e=>getComputedStyle(e).fontSize')=='16px'
            if width==393:page.screenshot(path=str(root/'english-iphone.png'))
            page.locator('#language-button').click()
            page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
            import json
            ready=json.loads((root/'content/translations/manifest.json').read_text())['ready']
            assert page.locator('#language-list button').count()==len(ready)+1
            assert page.locator('#language-list button[aria-pressed="true"]').evaluate('e=>getComputedStyle(e).borderRadius')=='28px'
            assert page.locator('#language-dialog').evaluate('e=>getComputedStyle(e).borderRadius')=='8px'
            assert page.locator('#language-search').evaluate('e=>getComputedStyle(e).borderRadius')=='8px'
            if width==393:page.screenshot(path=str(root/'language-iphone.png'))
            page.locator('#language-search').fill('German')
            page.locator('#language-list button').first.click()
            page.wait_for_function("document.querySelector('#fine-tuning-lesson').lang==='de'")
            assert page.locator('#language-dialog').is_hidden()
            assert panel.locator('[data-lesson-block]').count()==1307
            assert page.evaluate('performance.getEntriesByType("navigation").length')==1
            page.locator('#language-button').click()
            page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
            assert page.evaluate("()=>languages.filter(l=>l.code!==\"original\"&&!readyLanguages.has(l.code)).every(l=>!availableLanguage(l.code))")
            page.locator('#language-search').fill('no-matching-language-12345')
            assert page.locator('#language-list button').count()==0
            assert 'Pending' not in page.locator('#language-list').inner_text()
            assert panel.get_attribute('lang')=='de'
            page.locator('#language-search').fill('Arabic')
            page.locator('#language-list button').first.click()
            page.wait_for_function("document.querySelector('#fine-tuning-lesson').lang==='ar'")
            assert page.locator('#language-dialog').is_hidden()
            assert panel.get_attribute('dir')=='rtl'
            assert panel.locator('[data-lesson-block]').count()==1307
            page.locator('#language-button').click()
            page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
            page.locator('#language-search').fill('English')
            page.locator('#language-list button').first.click()
            page.wait_for_function("document.querySelector('#fine-tuning-lesson').lang==='en'")
            assert page.locator('#language-dialog').is_hidden()
            figure=panel.locator('.lesson-figure:not(.knowledge-flow)').first
            figure.scroll_into_view_if_needed()
            image=figure.locator('img')
            page.wait_for_function('(el)=>el.complete&&el.naturalWidth===820',arg=image.element_handle())
            toggle=figure.locator('.figure-toggle');toggle.click()
            assert image.get_attribute('src').endswith('.gif')
            page.wait_for_function('(el)=>el.complete&&el.naturalWidth===820',arg=image.element_handle())
            toggle.click()
            assert image.get_attribute('src').endswith('.png')
            if width>820:
                assert page.locator('#section-nav').is_visible()
                assert page.locator('#section-links a').filter(has_text='Training landscape').count()==1
                assert page.locator('#current-nav').is_visible()
            else:
                assert page.locator('#section-nav').is_hidden()
                assert page.locator('#current-nav').is_hidden()
            assert page.evaluate('getComputedStyle(document.body).backgroundColor')=='rgb(255, 255, 255)'
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.reload()
            page.locator('#fine-tuning-lesson h1').first.wait_for()
            page.locator('#menu-button').click()
            page.locator('#topic-menu-list a[href="#ai-agents"]').click()
            assert page.locator('#topic-guide').is_hidden()
            assert page.get_by_text('On this page',exact=True).count()==0
            assert not errs,errs
            assert not bad,bad
            print(width,'px: guide once, topics and course tabs, English labels/default, verified languages only, 8px picker, 28px selected row, in-page swaps, RTL, figures, forced light, no overflow or errors',flush=True)
            context.close()
        browser.close()
finally:
    server.shutdown()
