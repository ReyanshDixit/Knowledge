from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from functools import partial
import json
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
    courses=json.loads((root/'content/course-translations/manifest.json').read_text())['courses']
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        for id,prefix in [('harness','window.knowledgeHarness = '),('ai-agents','window.knowledgeAgents = ')]:
            if 'en' not in courses[id]['ready']:
                continue
            source=json.loads((root/'content'/f'{id}.js').read_text().removeprefix(prefix).rstrip().removesuffix(';'))
            pack=json.loads((root/'content/course-translations'/id/'en.json').read_text())
            for width,height in [(393,852),(1440,900)]:
                page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce',color_scheme='dark')
                errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
                page.goto(f'http://127.0.0.1:{server.server_port}/')
                page.locator("#start-button").click()
                page.locator(f'#topic-menu-list a[href="#{id}"]').click()
                page.wait_for_function('(id)=>document.getElementById(id+"-lesson").lang==="en"&&document.querySelector("#"+id+"-lesson h2")!==null',arg=id)
                panel=page.locator(f'#{id}-lesson')
                assert panel.locator('h1').first.text_content()==pack['title']
                for pi,part in enumerate(pack['parts']):
                    for si,section in enumerate(part['sections']):
                        heading=panel.locator(f'#{id}-chapter-{pi}-{si}')
                        assert heading.text_content()==section['title']
                        visible=heading.evaluate('(h,n)=>{let p=h.nextElementSibling,a=[];for(let i=0;i<n;i++){a.push(p.textContent);p=p.nextElementSibling}return a}',len(section['paragraphs']))
                        assert visible==section['paragraphs'],(id,pi,si)
                for i,lab in enumerate(pack['labs']):
                    heading=panel.locator(f'#{id}-{lab["id"]}')
                    actual=heading.evaluate('(h)=>({intro:h.nextElementSibling.textContent,code:h.nextElementSibling.nextElementSibling.querySelector("code").textContent,explain:[...h.nextElementSibling.nextElementSibling.nextElementSibling.querySelectorAll("li")].map(x=>x.textContent)})')
                    assert actual['intro']==lab['intro'] and actual['code']==source['labs'][i]['code'] and actual['explain']==lab['explain']
                assert panel.locator('.course-source a').count()==sum(len(sec['sources']) for part in source['parts'] for sec in part['sections'])
                assert panel.locator('.video-link').count()==len(source['videos'])
                if width==393:
                    page.locator('#guide-dismiss').click()
                    page.screenshot(path=str(root/f'{id}-english-mobile.png'))
                page.locator('#language-button').click()
                page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
                page.locator('#language-search').fill('Hinglish')
                page.locator('#language-list button').first.click()
                page.wait_for_function('(id)=>document.getElementById(id+"-lesson").lang==="hi-Latn"',arg=id)
                assert panel.locator(f'#{id}-chapter-0-0').text_content()==source['parts'][0]['sections'][0]['title']
                page.locator('#language-button').click()
                page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
                page.locator('#language-search').fill('English')
                page.locator('#language-list button').first.click()
                page.wait_for_function('(id)=>document.getElementById(id+"-lesson").lang==="en"',arg=id)
                assert page.locator('#language-dialog').is_hidden()
                assert page.evaluate('performance.getEntriesByType("navigation").length')==1
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert not errors,errors
                page.close()
                print(id,width,'px: exact translated paragraphs and labs, original code and citations, default English, in-page Hinglish/English switching, no overflow/errors.',flush=True)
        browser.close()
finally:
    server.shutdown()
