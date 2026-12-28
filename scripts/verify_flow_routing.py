from pathlib import Path
import json, os, re, statistics
from playwright.sync_api import sync_playwright
repo=Path(__file__).resolve().parents[1]
base=repo/"content"
source=base/"flow-diagrams.js"
external=base/"flow-diagram-specs.js"
css=base/"flow-diagrams.css"
valid={
"rag-systems":["0-0","1-2","2-3","3-2","4-1","4-4"],
"llm-architecture":["0-1","1-0","1-1","2-3","2-8","3-2"],
"harness":["1-2","2-2","2-7","2-11","3-5"],
"ai-agents":["0-7","1-3","1-4","1-8","3-3"],
"fine-tuning":["133","444","512","536","565","1028"]}
extra=json.loads(external.read_text().removeprefix("window.knowledgeFlowDiagramSpecs = ").rstrip().removesuffix(";"))
expected=sum(map(len,valid.values()))+sum(map(len,extra.values()))
article_css="\n".join(re.findall(r"<style[^>]*>(.*?)</style>",(repo/"index.html").read_text(),re.S)) if (repo/"index.html").is_file() else ""
check=r"""() => {
  const failures=[],stats={diagrams:0,edges:0,straight:0,bends:[],crossings:0,sharedTrackPx:0,reverseSegments:0,sharedPairs:[]};
  const eps=.12;
  const between=(x,a,b)=>x>Math.min(a,b)+eps&&x<Math.max(a,b)-eps;
  const intersects=(a,b)=>a.x<b.x+b.width-eps&&a.x+a.width>b.x+eps&&a.y<b.y+b.height-eps&&a.y+a.height>b.y+eps;
  const inside=(seg,r)=>seg.h?between(seg.a[1],r.y,r.y+r.height)&&Math.max(seg.a[0],seg.b[0])>r.x+eps&&Math.min(seg.a[0],seg.b[0])<r.x+r.width-eps:between(seg.a[0],r.x,r.x+r.width)&&Math.max(seg.a[1],seg.b[1])>r.y+eps&&Math.min(seg.a[1],seg.b[1])<r.y+r.height-eps;
  for(const f of document.querySelectorAll('.knowledge-flow')){
    stats.diagrams++;
    const svg=f.querySelector('svg'),vb=svg.viewBox.baseVal;
    const nodes=[...svg.querySelectorAll('.kfd-node')],boxes=new Map(nodes.map(g=>[g.dataset.node,g.querySelector('rect').getBBox()]));
    const labels=[...svg.querySelectorAll('.kfd-lane-label')].map(x=>x.getBBox());
    const pathSegments=[],tips=[];
    for(const g of nodes){
      const r=boxes.get(g.dataset.node);
      for(const l of g.querySelectorAll('text')){
        const b=l.getBBox();
        if(b.x<r.x-eps||b.x+b.width>r.x+r.width+eps||b.y<r.y-eps||b.y+b.height>r.y+r.height+eps) failures.push(f.dataset.test+': text out '+l.textContent);
      }
    }
    const all=[...boxes.values()];
    for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)if(intersects(all[i],all[j]))failures.push(f.dataset.test+': node overlap');
    const edgeLabels=[...svg.querySelectorAll('.kfd-edge-label')].map(g=>g.getBBox());
    for(let i=0;i<edgeLabels.length;i++){
      const r=edgeLabels[i];
      if([...all,...labels].some(b=>intersects(r,b)))failures.push(f.dataset.test+': technical label overlaps node or lane label');
      if(edgeLabels.slice(i+1).some(b=>intersects(r,b)))failures.push(f.dataset.test+': technical labels overlap');
      if(r.x<0||r.y<0||r.x+r.width>vb.width||r.y+r.height>vb.height)failures.push(f.dataset.test+': technical label outside viewbox');
    }
    for(const path of svg.querySelectorAll('.kfd-edge')){
      stats.edges++;
      const pts=[...path.getAttribute('d').matchAll(/[ML]\s+(-?[\d.]+)\s+(-?[\d.]+)/g)].map(m=>[+m[1],+m[2]]);
      const key=f.dataset.test+':'+path.dataset.from+'→'+path.dataset.to;
      if(pts.length<2)failures.push(key+' missing route');
      const segments=pts.slice(1).map((b,i)=>({a:pts[i],b,h:Math.abs(pts[i][1]-b[1])<eps,edge:key}));
      stats.bends.push(pts.length-2);if(pts.length===2)stats.straight++;
      for(let i=0;i<segments.length;i++){
        const s=segments[i];
        if(!s.h&&Math.abs(s.a[0]-s.b[0])>=eps)failures.push(key+' diagonal');
        if(Math.hypot(s.a[0]-s.b[0],s.a[1]-s.b[1])<eps)failures.push(key+' zero segment');
        if(i&&s.h===segments[i-1].h){stats.reverseSegments++;failures.push(key+' straight reversal or unmerged');}
        for(const [id,r] of boxes)if(inside(s,r))failures.push(key+' crosses node '+id);
        for(const r of labels)if(inside(s,r))failures.push(key+' crosses lane label');
        for(const r of edgeLabels)if(inside(s,r))failures.push(key+' crosses technical edge label');
        if([s.a,s.b].some(([x,y])=>x<0||y<0||x>vb.width||y>vb.height))failures.push(key+' outside viewbox');
      }
      const last=segments.at(-1),target=boxes.get(path.dataset.to),[x,y]=last.b;
      const d=Math.min(Math.abs(x-target.x),Math.abs(x-(target.x+target.width)),Math.abs(y-target.y),Math.abs(y-(target.y+target.height)));
      const dx=x-last.a[0],dy=y-last.a[1];
      const validApproach=(last.h&&between(y,target.y,target.y+target.height)&&((dx>0&&Math.abs(x-target.x+2)<eps)||(dx<0&&Math.abs(x-target.x-target.width-2)<eps)))||
        (!last.h&&between(x,target.x,target.x+target.width)&&((dy>0&&Math.abs(y-target.y+2)<eps)||(dy<0&&Math.abs(y-target.y-target.height-2)<eps)));
      if(tips.some(t=>t.target===path.dataset.to&&Math.hypot(t.x-x,t.y-y)<7.9))failures.push(key+" overlapping arrow tips");tips.push({target:path.dataset.to,x,y});
      if(!validApproach||!path.getAttribute('marker-end')||Math.hypot(dx,dy)<7.8)failures.push(key+' unclear final arrow '+JSON.stringify(last));
      for(const s of segments)for(const p of pathSegments){
        if(s.h!==p.h){const h=s.h?s:p,v=s.h?p:s;if(between(v.a[0],h.a[0],h.b[0])&&between(h.a[1],v.a[1],v.b[1]))stats.crossings++;}
        else if((s.h?Math.abs(s.a[1]-p.a[1]):Math.abs(s.a[0]-p.a[0]))<eps){
          const ax=s.h?0:1;
          const overlap=Math.max(0,Math.min(Math.max(s.a[ax],s.b[ax]),Math.max(p.a[ax],p.b[ax]))-Math.max(Math.min(s.a[ax],s.b[ax]),Math.min(p.a[ax],p.b[ax])));stats.sharedTrackPx+=overlap;if(overlap>.01)stats.sharedPairs.push([s.edge,p.edge,overlap,s,p]);
        }
      }
      pathSegments.push(...segments);
    }
    if(svg.getBoundingClientRect().width>f.getBoundingClientRect().width+1)failures.push(f.dataset.test+': horizontal overflow');
    if(f.querySelectorAll('.kfd-edge').length!==f.querySelectorAll('.kfd-text-flow li').length)failures.push(f.dataset.test+': text flow mismatch');
    if(f.querySelector('button, summary, details, .kfd-status, .kfd-controls'))failures.push(f.dataset.test+': obsolete controls');
    const alt=f.querySelector('.kfd-accessible');
    if(!alt||alt.hidden||getComputedStyle(alt).display==='none'||alt.getBoundingClientRect().width>2||alt.getBoundingClientRect().height>2)failures.push(f.dataset.test+': inaccessible or visible text equivalent');
    const actual=[...f.querySelectorAll('[data-edge-label]')].map(n=>n.dataset.edgeLabel).sort();
    const expected=[...svg.querySelectorAll('.kfd-edge > title')].map(n=>n.textContent).sort();
    if(JSON.stringify(actual)!==JSON.stringify(expected))failures.push(f.dataset.test+': missing visible technical edge labels');
  }
  return {failures,stats};
}"""
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
    for width in map(int,os.environ.get("WIDTHS","320,393,768,1440").split(",")):
        page=browser.new_page(viewport={"width":width,"height":1000},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        page.set_content("<meta name='viewport' content='width=device-width, initial-scale=1'><main><article class='lesson' id='test'></article></main>")
        if article_css:page.add_style_tag(content=article_css)
        page.add_style_tag(path=str(css));page.add_script_tag(path=str(external));page.add_script_tag(path=str(source))
        page.evaluate("""valid=>{
          for(const [course,chapters] of Object.entries(window.knowledgeFlowDiagramSpecs||{}))valid[course]=Object.keys(chapters);
          for(const [course,keys] of Object.entries(valid))for(const key of keys){
            const f=knowledgeFlowDiagrams.render(course,key);if(!f)throw Error(course+':'+key);
            f.dataset.test=course+':'+key;document.getElementById('test').append(f);
          }
        }""",valid)
        page.wait_for_function("(n)=>document.querySelectorAll('.knowledge-flow').length===n&&[...document.querySelectorAll('svg')].every(x=>x.querySelector('.kfd-node'))",arg=expected,timeout=120000)
        result=page.evaluate(check)
        s=result["stats"]; b=s.pop("bends")
        print(width, s, "mean bends",round(statistics.mean(b),2),"max",max(b),"failures",len(result["failures"]),"page errors",len(errors),flush=True)
        if result["failures"]: print("\n".join(result["failures"][:45]),flush=True)
        if errors:print(errors[:10],flush=True)
        for course in ["rag-systems","deep-learning","machine-learning","ai-agents"]:
            loc=page.locator(f".knowledge-flow[data-test^='{course}:']").first
            if os.environ.get("FLOW_SCREENSHOTS") and width in (393,1440):loc.screenshot(path=f"/tmp/flow-{course}-{width}.png")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors
        assert not result["failures"],result["failures"][:10]
        assert s["sharedTrackPx"]<.01,s["sharedPairs"][:5]
        page.close()
    page=browser.new_page(viewport={"width":850,"height":900},reduced_motion="no-preference")
    page.set_content("<main id='test'></main>")
    page.add_style_tag(path=str(css));page.add_script_tag(path=str(source))
    page.evaluate("document.getElementById('test').append(knowledgeFlowDiagrams.render('rag-systems','0-0'))")
    page.wait_for_function("document.querySelector('.kfd-node')")
    assert not page.locator(".knowledge-flow button,.knowledge-flow summary").count()
    page.locator(".knowledge-flow .kfd-node").first.scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('.knowledge-flow .kfd-node.kfd-enter')")
    assert page.locator(".knowledge-flow .kfd-enter").count()>0
    page.locator(".knowledge-flow").evaluate("f=>f.stopAnimation()")
    assert not page.locator(".knowledge-flow .kfd-enter").count()
    page.locator(".knowledge-flow").evaluate("f=>f.disposeDiagram()")
    browser.close()
    print("Normal motion: visible highlight, no replay controls, dispose PASS")
