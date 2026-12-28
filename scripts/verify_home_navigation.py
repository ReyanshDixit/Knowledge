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
def style(locator,name):return locator.evaluate('(e,n)=>getComputedStyle(e)[n]',name)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  for w in (320,393,768,1440):
   page=browser.new_page(viewport={'width':w,'height':852},reduced_motion='no-preference')
   errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
   page.goto(f'http://127.0.0.1:{server.server_port}/')
   expect(page.locator('#start-button')).to_be_visible()
   page.locator('#start-button').click()
   home=page.locator('#sidebar-home');lang=page.locator('#sidebar-language')
   expect(home).to_be_visible()
   assert home.evaluate('e=>e.nextElementSibling.id')=='sidebar-language'
   for item in (home,lang,page.locator('#topic-menu-list a[href="#harness"]')):
    item.hover()
    assert style(item,'borderRadius')=='28px'
    assert style(item,'backdropFilter')!='none'
   assert style(home,'backdropFilter')=='none'
   if w==393:
    home.hover();page.wait_for_timeout(160);page.screenshot(path=str(root/'Sidebar-Frost-iPhone.png'))
   page.locator('#topic-menu-list a[href="#harness"]').click()
   expect(page.locator('#harness-lesson')).to_be_visible()
   expect(page.locator('#harness-videos')).to_be_attached()
   if page.locator('#guide-dismiss').is_visible():page.locator('#guide-dismiss').click()
   read=page.locator('#reading-home')
   assert read.evaluate('e=>e.parentElement.id')=='section-nav'
   assert read.evaluate('e=>e.nextElementSibling.textContent')=='Contents'
   assert page.locator('#docs-reader #reading-home').count()==0
   if w>820:
    expect(read).to_be_visible();assert style(read,'borderRadius')=='28px'
    base=style(read,'backgroundColor');assert style(read,'backdropFilter')!='none'
    read.hover();page.wait_for_function('(base)=>getComputedStyle(document.querySelector("#reading-home")).backgroundColor!==base',arg=base)
    assert read.evaluate('e=>e.getBoundingClientRect().width')<=210
    page.screenshot(path=str(root/'Contents-Home-Desktop.png'))
    read.click();expect(page.locator('#mobile-menu')).to_be_visible()
    assert page.locator('#menu-courses').get_attribute('aria-selected')=='true'
    page.locator('#close-menu').click()
   else:
    expect(read).to_be_hidden()
   target=page.locator('#harness-videos')
   if w<=820:
    page.locator('#menu-button').click();page.locator('#menu-topics').click()
    link=page.locator('#topic-menu-list a[href="#harness-videos"]')
   else:link=page.locator('#section-links a[href="#harness-videos"]')
   expect(link).to_be_visible()
   page.evaluate('''()=>{window.__samples=[];let count=0;const record=()=>{window.__samples.push(scrollY);if(++count<180)requestAnimationFrame(record)};requestAnimationFrame(record)}''')
   link.click()
   page.wait_for_function('''()=>{let h=document.querySelector("#harness-videos"),limit=document.documentElement.scrollHeight-innerHeight,offset=parseFloat(getComputedStyle(h).scrollMarginTop)||0;let y=Math.min(limit,scrollY+h.getBoundingClientRect().top-offset);return Math.abs(y-scrollY)<3}''',timeout=12000)
   vals=page.evaluate('window.__samples')
   unique=len(set(round(x) for x in vals))
   assert unique>=5,(w,unique,vals[:20])
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
   assert not errs,errs
   print(w,'px: sidebar 28px frost, compact Contents Home, smooth chapter scroll with',unique,'distinct positions; no overflow/errors',flush=True)
   page.close()
  page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
  page.goto(f'http://127.0.0.1:{server.server_port}/#harness')
  expect(page.locator('#harness-videos')).to_be_attached()
  page.evaluate('''()=>{window.__samples=[];let count=0;function record(){window.__samples.push(scrollY);if(++count<90)requestAnimationFrame(record)}requestAnimationFrame(record)}''')
  page.locator('#section-links a[href="#harness-videos"]').click()
  page.wait_for_function('Math.abs(scrollY-Math.min(document.documentElement.scrollHeight-innerHeight,scrollY+document.querySelector("#harness-videos").getBoundingClientRect().top-88))<3')
  assert len(set(round(x) for x in page.evaluate('window.__samples')))<=3
  print('Reduced motion: direct jump verified',flush=True)
  page.close()
  touch=browser.new_page(viewport={'width':393,'height':852},has_touch=True,is_mobile=True,reduced_motion='reduce')
  touch.goto(f'http://127.0.0.1:{server.server_port}/')
  touch.locator('#start-button').tap()
  expect(touch.locator('#sidebar-home')).to_be_visible()
  assert style(touch.locator('#sidebar-home'),'borderRadius')=='28px'
  touch.locator('#sidebar-home').tap()
  expect(touch.locator('#start-button')).to_be_visible()
  touch.locator('#start-button').tap()
  touch.locator('#topic-menu-list a[href="#harness"]').tap()
  expect(touch.locator('#harness-videos')).to_be_attached()
  if touch.locator('#guide-dismiss').is_visible():touch.locator('#guide-dismiss').tap()
  touch.locator('#menu-button').tap()
  selected=touch.locator('#topic-menu-list a[href="#harness"]')
  expect(selected).to_have_attribute('aria-current','location')
  assert style(selected,'borderRadius')=='28px' and style(selected,'backdropFilter')!='none'
  touch.close()
  print('Touch: Home navigation and selected topic frost verified',flush=True)
  page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='no-preference')
  page.goto(f'http://127.0.0.1:{server.server_port}/#harness')
  expect(page.locator('#harness-videos')).to_be_attached()
  page.locator('#section-links a[href="#harness-videos"]').click()
  page.wait_for_function('scrollY>400')
  page.mouse.wheel(0,-100)
  page.wait_for_function('location.hash==="#harness"')
  page.wait_for_timeout(950)
  assert page.locator('#harness-videos').evaluate('e=>e.getBoundingClientRect().top>200')
  print('User interruption: animation cancels and actual reading position saved',flush=True)
  browser.close()
finally:server.shutdown()
