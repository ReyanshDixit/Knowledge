from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import json,os
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'content/technical-depth/manifest.json').read_text())['courses']
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  for id,entry in manifest.items():
   if os.getenv('VERIFY_DEPTH_COURSES') and id not in os.getenv('VERIFY_DEPTH_COURSES').split(','):continue
   data=json.loads((root/'content/technical-depth'/f'{id}.json').read_text())
   for w in (393,1440):
    page=browser.new_page(viewport={'width':w,'height':852},reduced_motion='reduce',color_scheme='dark')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/#{id}')
    panel=page.locator(f'#{id}-lesson')
    expect(panel).to_be_visible()
    expect(panel.locator('[data-technical-depth]')).to_have_count(entry['chapters'],timeout=20000)
    if page.locator('#guide-dismiss').is_visible():page.locator('#guide-dismiss').click()
    for key,note in data.items():
     box=panel.locator(f'[data-technical-depth="{key}"]')
     assert box.count()==1 and panel.locator(f'#{key}').count()==1
     assert box.locator('p:not(.technical-depth-sources)').all_text_contents()==note['paragraphs'],(id,key)
     if note.get('example'):assert box.locator('pre code').text_content()==note['example']
     if note.get('sources'):assert box.locator('.technical-depth-sources a').count()==len(note['sources'])
    if id=='programming-languages':
     hub=panel.locator('.programming-hub');assert hub.is_visible()
     assert panel.locator('.technical-depth:visible').count()==0
     for track in range(6):
      if track>=3 and hub.locator('.programming-other-languages').get_attribute('open') is None:hub.locator('summary').click()
      hub.locator(f'[data-programming-language="{track}"]').click()
      n=sum(key.startswith(f'{id}-chapter-{track}-') for key in data)
      assert panel.locator('.technical-depth:visible').count()==n,(track,n)
      for box in panel.locator('.technical-depth:visible').all():
       assert box.evaluate('e=>e.nextElementSibling?.dataset.programmingShell')==box.get_attribute('data-technical-depth')
      assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
      panel.locator('.programming-back').click();hub.wait_for()
    if id in ('fine-tuning','harness','ai-agents'):
     page.locator('#language-button').click();page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
     page.locator('#language-search').fill('Urdu' if id!='ai-agents' else 'Hinglish')
     page.locator('#language-list button').first.click()
     page.wait_for_function('(id)=>document.getElementById(id+"-lesson").lang!=="en"',arg=id)
     assert panel.locator('[data-technical-depth]').count()==0
     page.locator('#language-button').click();page.wait_for_function("document.querySelector('#language-list').dataset.loaded==='true'")
     page.locator('#language-search').fill('English');page.locator('#language-list button').first.click()
     expect(panel.locator('[data-technical-depth]')).to_have_count(entry['chapters'],timeout=20000)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(id,w)
    assert not errors,errors
    print(id,w,'px:',entry['chapters'],'exact technical supplements; English gating, no overflow/errors where applicable',flush=True)
    page.close()
  browser.close()
finally:server.shutdown()
