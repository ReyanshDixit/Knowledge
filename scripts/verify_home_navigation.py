from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright,expect
root=Path.cwd()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  for w in (320,393,768,1440):
   page=browser.new_page(viewport={'width':w,'height':852},reduced_motion='reduce')
   errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
   page.goto(f'http://127.0.0.1:{server.server_port}/')
   expect(page.locator('#start-button')).to_be_visible()
   page.locator('#start-button').click()
   expect(page.locator('#sidebar-home')).to_be_visible()
   assert page.locator('#sidebar-home').evaluate('e=>e.nextElementSibling.id')=='sidebar-language'
   page.locator('#topic-menu-list a[href="#fine-tuning"]').click()
   expect(page.locator('#reading-home')).to_be_visible()
   if page.locator('#guide-dismiss').is_visible():page.locator('#guide-dismiss').click()
   assert page.locator('#reading-home').evaluate('e=>getComputedStyle(e).borderRadius')=='28px'
   assert page.locator('#reading-home').evaluate('e=>e.getBoundingClientRect().width')>200
   expect(page.locator('#fine-tuning-lesson')).to_be_visible()
   page.locator('#reading-home').click()
   expect(page.locator('#mobile-menu')).to_be_visible()
   assert page.locator('#menu-courses').get_attribute('aria-selected')=='true'
   assert page.locator('#topic-menu-list a').count()>=13
   expect(page.locator('#fine-tuning-lesson')).to_be_visible()
   page.locator('#topic-menu-list a[href="#harness"]').click()
   expect(page.locator('#harness-lesson')).to_be_visible()
   expect(page.locator('#reading-home')).to_be_visible()
   page.locator('#reading-home').click()
   page.locator('#sidebar-home').click()
   expect(page.locator('#start-button')).to_be_visible()
   expect(page.locator('#reading-home')).to_be_hidden()
   expect(page.locator('#mobile-menu')).to_be_hidden()
   lang=page.locator('#language-button')
   lang.hover();assert lang.evaluate('e=>getComputedStyle(e).borderRadius')=='28px'
   assert lang.evaluate('e=>getComputedStyle(e).backdropFilter')!='none'
   page.locator('#start-button').hover()
   assert lang.evaluate('e=>getComputedStyle(e).backdropFilter')=='none'
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
   assert not errs,errs
   print(w,'px: landing Home, reading topic Home, all topics, transient frosted controls, no overflow/errors',flush=True)
   page.close()
  browser.close()
finally:server.shutdown()
