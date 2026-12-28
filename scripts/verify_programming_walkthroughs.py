from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  for width in (393,1440):
   page=browser.new_page(viewport={'width':width,'height':852},reduced_motion='reduce')
   page.goto(f'http://127.0.0.1:{server.server_port}/#programming-languages')
   panel=page.locator('#programming-languages-lesson')
   hub=panel.locator('.programming-hub');hub.wait_for()
   if page.locator('#guide-dismiss').is_visible():page.locator('#guide-dismiss').click()
   assert panel.locator('.programming-walkthrough').count()==24
   for track in (0,1,2):
    hub.locator(f'[data-programming-language="{track}"]').click()
    expect(panel.locator(f'#programming-languages-part-{track}')).to_be_visible()
    boxes=panel.locator('.programming-walkthrough:visible')
    assert boxes.count()>0
    for box in boxes.all():
     key=box.get_attribute('data-walkthrough')
     assert box.locator('ol li').count()==4
     assert box.locator('.programming-walkthrough-practice').inner_text().startswith('Try it:')
     assert box.evaluate('e=>e.nextElementSibling?.dataset.programmingShell')==key
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    panel.locator('.programming-back').click();hub.wait_for()
   print(width,'px: 24 walkthroughs; four explanations per chapter and practical exercise before original shell; no horizontal overflow',flush=True)
   page.close()
  browser.close()
finally:server.shutdown()
