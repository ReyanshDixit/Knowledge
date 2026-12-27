from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import os
from functools import partial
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
            page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce',color_scheme='dark',device_scale_factor=3 if width==393 else 1)
            errs=[];bad=[]
            page.on('pageerror',lambda e:errs.append(str(e)))
            page.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 else None)
            page.goto(base+'/')
            assert page.locator('.docs-shell').is_hidden()
            for topic,expected,images in [('harness',45,4),('ai-agents',54,5),('fine-tuning',None,5)]:
                page.locator(f'#{topic}-button').click()
                panel=page.locator(f'#{topic}-lesson')
                assert panel.is_visible()
                assert page.locator('article.lesson:visible').count()==1
                assert panel.locator('.lesson-figure').count()==images
                if expected is not None:
                    assert panel.locator(f'h2[id^="{topic}-chapter-"]').count()==expected
                    assert panel.locator('.video-link svg').count()==8
                else:
                    assert panel.locator('[data-lesson-block]').count()==1307
                    assert panel.locator('[data-lesson-block]:is(h1,h2,h3,h4,h5,h6)').count()==181
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                assert panel.locator('p').first.evaluate('e => getComputedStyle(e).fontSize')=='16px'
                assert panel.locator('p').first.evaluate('e => getComputedStyle(e).lineHeight')=='25.6px'
                assert panel.locator('h2').first.evaluate('e => getComputedStyle(e).fontSize')=='20px'
                assert panel.locator('h1').first.evaluate('e => getComputedStyle(e).textAlign')=='center'
                assert panel.locator('h2').first.evaluate('e => getComputedStyle(e).textAlign')=='center'
                assert page.evaluate('getComputedStyle(document.body).backgroundColor')=='rgb(255, 255, 255)'
                assert 'light' in page.evaluate('getComputedStyle(document.documentElement).colorScheme')
                if topic=='fine-tuning':
                    heading=panel.locator('[data-lesson-block="236"]')
                    assert 'Step 1' in heading.text_content()
                    assert heading.locator('.heading-counter').count()==1
                    assert heading.locator('.heading-counter').evaluate('e=>getComputedStyle(e).clipPath')=='inset(50%)'
                figure=panel.locator('.lesson-figure').first
                figure.scroll_into_view_if_needed()
                image=figure.locator('img')
                page.wait_for_function('(el)=>el.complete&&el.naturalWidth===820',arg=image.element_handle())
                assert image.get_attribute('src').endswith('.png')
                toggle=figure.locator('.figure-toggle')
                if toggle.count():
                    toggle.click()
                    assert image.get_attribute('src').endswith('.gif')
                    page.wait_for_function('(el)=>el.complete&&el.naturalWidth===820',arg=image.element_handle())
                    toggle.click()
                    assert image.get_attribute('src').endswith('.png')
                if width==393 and topic=="harness":
                    page.screenshot(path=str(root/'reader-visual-mobile.png'))
                if width==1440 and topic=="harness":
                    page.screenshot(path=str(root/'reader-visual-desktop.png'))
                if width==393 and topic=="fine-tuning":
                    page.evaluate('window.scrollTo(0,0)')
                    page.screenshot(path=str(root/'reader-iphone16.png'))
                if width==1440 and topic=="fine-tuning":
                    page.evaluate('window.scrollTo(0,0)')
                    page.screenshot(path=str(root/'reader-desktop.png'))
                if width>820:
                    assert page.locator('#section-nav').is_visible()
                    assert page.locator('#section-links a').count()>1
                    page.locator('#section-links a').nth(1).click()
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                else:
                    assert page.locator('#mobile-contents').is_visible()
                    assert page.locator('#mobile-contents').evaluate('e=>getComputedStyle(e).borderTopWidth')=='0px'
                    assert page.locator('#mobile-contents summary').evaluate('e=>getComputedStyle(e).fontSize')=='12px'
                    page.locator('#mobile-contents summary').click()
                    assert page.locator('#mobile-links a').count()>1
                    page.locator('#mobile-links a').nth(1).click()
                    assert page.locator('#mobile-contents').get_attribute('open') is None
            page.locator('#search-button').click()
            page.locator('#search-input').fill('MCP')
            page.locator('#results a').filter(has_text='LLM Harness').first.click()
            assert page.locator('#harness-lesson').is_visible()
            page.locator('#fine-tuning-button').click()
            page.locator('#language-button').click()
            page.locator('#language-search').fill('German')
            page.locator('#language-list button').first.click()
            page.wait_for_function("document.querySelector('#fine-tuning-lesson').lang==='de'")
            assert page.locator('#fine-tuning-lesson [data-lesson-block]').count()==1307
            assert page.locator('#fine-tuning-lesson .lesson-figure').count()==5
            page.locator('#language-button').click()
            page.locator('#language-search').fill('Arabic')
            page.locator('#language-list button').first.click()
            page.wait_for_function("document.querySelector('#fine-tuning-lesson').lang==='ar'")
            assert page.locator('#fine-tuning-lesson').get_attribute('dir')=='rtl'
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert not errs,errs
            assert not bad,bad
            print(width,'px: typography, 14 diagram placements, GIF toggles, navigation, search, 1307 original/translated blocks, RTL, no overflow or errors',flush=True)
            page.close()
        browser.close()
finally:
    server.shutdown()
