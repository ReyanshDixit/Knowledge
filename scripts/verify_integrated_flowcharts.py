from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
courses={"fine-tuning":6,"harness":5,"ai-agents":5,"ai-foundations":5,"machine-learning":5,"deep-learning":5,"llm-architecture":6,"data-engineering":5,"rag-systems":6,"ai-production":5,"ai-libraries":6,"cloud-computing":6}
screens=Path(os.environ.get("KNOWLEDGE_DIAGRAM_SCREENSHOTS","/tmp/knowledge-integrated-diagrams"))
screens.mkdir(parents=True,exist_ok=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
        for width in (320,393,768,1440):
            total=0
            for course,count in courses.items():
                page=browser.new_page(viewport={"width":width,"height":852},reduced_motion="reduce",color_scheme="dark")
                errors=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(base+"/#"+course)
                panel=page.locator("#"+course+"-lesson")
                panel.locator("h2").first.wait_for()
                if page.locator("#guide-dismiss").is_visible():page.locator("#guide-dismiss").click()
                figs=panel.locator(".knowledge-flow")
                assert figs.count()==count,(course,width,figs.count(),count)
                page.wait_for_function("""id=>[...document.querySelectorAll('#'+id+'-lesson .knowledge-flow svg')].every(s=>s.querySelector('.kfd-node'))""",arg=course)
                violations=figs.evaluate_all("""figs=>{const issues=[];const intersects=(a,b)=>a.x<b.x+b.width-.5&&a.x+a.width>b.x+.5&&a.y<b.y+b.height-.5&&a.y+a.height>b.y+.5;for(const f of figs){const svg=f.querySelector('svg'),nodes=[...svg.querySelectorAll('.kfd-node')],boxes=nodes.map(g=>g.querySelector('rect').getBBox());for(let n=0;n<nodes.length;n++){const r=boxes[n];for(const t of nodes[n].querySelectorAll('text')){const b=t.getBBox();if(b.x<r.x-.5||b.x+b.width>r.x+r.width+.5||b.y<r.y-.5||b.y+b.height>r.y+r.height+.5)issues.push('text outside node: '+t.textContent)}for(let m=n+1;m<boxes.length;m++)if(intersects(r,boxes[m]))issues.push('overlapping nodes')}for(const e of svg.querySelectorAll('.kfd-edge-label'))if(boxes.some(b=>intersects(e.getBBox(),b)))issues.push('overlapping edge badge');if(svg.getBoundingClientRect().width>f.getBoundingClientRect().width+1)issues.push('diagram spill');if(f.querySelectorAll('.kfd-edge').length!==f.querySelectorAll('.kfd-text-flow li').length)issues.push('text flow mismatch')}return issues}""")
                assert not violations,(course,width,violations)
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(course,width)
                first=figs.first
                assert not first.locator("button,summary,details,.kfd-status").count()
                assert first.locator(".kfd-accessible").count()==1
                assert first.locator(".kfd-enter").count()==0
                if width==393 and course in ("rag-systems","machine-learning","llm-architecture"):
                    first.evaluate("f=>f.scrollIntoView({block:'start',behavior:'instant'})")
                    page.evaluate("scrollBy(0,-72)")
                    page.screenshot(path=str(screens/f"{course}-393.png"),animations="disabled")
                assert not errors,(course,errors)
                total+=count
                page.close()
            print(width,"px:",total,"integrated diagrams; node/text bounds, static accessible diagram, no horizontal overflow",flush=True)
        page=browser.new_page(viewport={"width":393,"height":852},reduced_motion="no-preference")
        page.goto(base+"/#rag-systems")
        flow=page.locator("#rag-systems-lesson .knowledge-flow").first
        flow.wait_for()
        if page.locator("#guide-dismiss").is_visible():page.locator("#guide-dismiss").click()
        assert not flow.locator("button,summary,details,.kfd-status").count()
        page.wait_for_function("document.querySelector('#rag-systems-lesson .knowledge-flow svg .kfd-node')")
        node=flow.locator(".kfd-node").first
        node.scroll_into_view_if_needed()
        page.wait_for_function("document.querySelector('#rag-systems-lesson .knowledge-flow .kfd-node.kfd-enter')",timeout=10000)
        assert flow.locator(".kfd-node.kfd-enter").count()>0
        assert not flow.locator("button,summary,details,.kfd-status").count()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.close()
        print("Normal motion: visible node highlight, no replay controls",flush=True)
        browser.close()
finally: server.shutdown()
