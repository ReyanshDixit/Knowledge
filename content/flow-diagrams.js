(function () {
  "use strict";
  const registry = Object.create(null);
  const NS = "http://www.w3.org/2000/svg";
  let serial = 0;
  const tones = new Set(["input", "process", "store", "decision", "output", "safety"]);
  const kinds = new Set(["normal", "feedback", "conditional"]);
  const safeId = /^[a-z0-9][a-z0-9_-]*$/i;
  function validate(spec) {
    if (!spec || typeof spec.title !== "string" || typeof spec.caption !== "string" ||
        !Array.isArray(spec.lanes) || !spec.lanes.length || !Array.isArray(spec.edges)) return false;
    const ids = new Set();
    for (const lane of spec.lanes) {
      if (typeof lane.label !== "string" || !Array.isArray(lane.nodes) || !lane.nodes.length) return false;
      for (const node of lane.nodes) {
        if (!safeId.test(node.id) || ids.has(node.id) || typeof node.label !== "string" ||
            (node.detail !== undefined && typeof node.detail !== "string") ||
            (node.tone !== undefined && !tones.has(node.tone))) return false;
        ids.add(node.id);
      }
    }
    return spec.edges.every(edge => ids.has(edge.from) && ids.has(edge.to) && edge.from !== edge.to &&
      (edge.label === undefined || typeof edge.label === "string") &&
      (edge.kind === undefined || kinds.has(edge.kind)));
  }
  function register(collection) {
    for (const [course, chapters] of Object.entries(collection || {})) {
      if (!safeId.test(course) || !chapters || typeof chapters !== "object") continue;
      const bucket = registry[course] || (registry[course] = Object.create(null));
      for (const [key, spec] of Object.entries(chapters)) {
        if (safeId.test(key) && validate(spec)) bucket[key] = spec;
      }
    }
  }
  function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function svgElement(tag, attrs, text) {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs || {})) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function wrap(text, maxWidth, size, bold) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.font = (bold ? "600 " : "400 ") + size + "px Arial, sans-serif";
    const measure = word => ctx ? ctx.measureText(word).width : word.length * size * .62;
    const lines = [];
    let line = "";
    for (const term of String(text || "").trim().split(/\s+/).filter(Boolean)) {
      let word = term;
      if (measure(word) > maxWidth) {
        if (line) { lines.push(line); line = ""; }
        let piece = "";
        for (const character of word) {
          if (piece && measure(piece + character) > maxWidth) { lines.push(piece); piece = ""; }
          piece += character;
        }
        word = piece;
      }
      if (line && measure(line + " " + word) > maxWidth) { lines.push(line); line = word; }
      else line += (line ? " " : "") + word;
    }
    if (line) lines.push(line);
    return lines;
  }
  function makeLayout(spec, width) {
    const margin = 12, gap = 36, padding = 11, header = 35;
    const compact = width < spec.lanes.length * 154 + 32 || spec.lanes.length < 2;
    const nodes = Object.create(null), lanes = [];
    const prepare = (node, w) => {
      const label = wrap(node.label, w - 24, 13, true);
      const detail = wrap(node.detail, w - 24, 11.5, false);
      return { node, w, h: Math.max(70, 22 + label.length * 16 + detail.length * 15 + (detail.length ? 6 : 0)), label, detail };
    };
    if (compact) {
      let y = margin;
      for (const [laneIndex, lane] of spec.lanes.entries()) {
        const x = margin, w = width - 2 * margin;
        const cols = Math.max(1, Math.min(lane.nodes.length, Math.floor((w - 2 * padding + 12) / 134)));
        const nw = (w - 2 * padding - (cols - 1) * 12) / cols;
        const rows = [];
        for (let i = 0; i < lane.nodes.length; i += cols) rows.push(lane.nodes.slice(i, i + cols).map(n => prepare(n, nw)));
        let cursor = y + header;
        for (const row of rows) {
          const rowHeight = Math.max(...row.map(n => n.h));
          const rowWidth = row.length * nw + (row.length - 1) * 12;
          row.forEach((n, i) => {
            n.laneIndex=laneIndex;
            n.x = x + (w - rowWidth) / 2 + i * (nw + 12);
            n.y = cursor + (rowHeight - n.h) / 2;
            nodes[n.node.id] = n;
          });
          cursor += rowHeight + 16;
        }
        const h = cursor - y - 16 + padding;
        lanes.push({ x, y, w, h, label: lane.label });
        y += h + gap;
      }
      return { nodes, lanes, width, height: y - gap + margin, compact };
    }
    const w = (width - margin * 2 - gap * (spec.lanes.length - 1)) / spec.lanes.length;
    const prepared = spec.lanes.map(lane => {
      const items = lane.nodes.map(n => prepare(n, w - padding * 2));
      return { lane, items, total: items.reduce((sum, n) => sum + n.h, 0) + (items.length - 1) * 16 };
    });
    const maxTotal = Math.max(...prepared.map(row => row.total));
    const h = header + maxTotal + padding;
    prepared.forEach((row, i) => {
      const x = margin + i * (w + gap);
      const y = margin;
      let cursor = y + header + (maxTotal - row.total) / 2;
      row.items.forEach(n => {
        n.laneIndex=i;
        n.x = x + padding;
        n.y = cursor;
        nodes[n.node.id] = n;
        cursor += n.h + 16;
      });
      lanes.push({ x, y, w, h, label: row.lane.label });
    });
    return { nodes, lanes, width, height: h + margin * 2 + 30, compact };
  }
  function routedPath(edge, layout, index) {
    const source=layout.nodes[edge.from], target=layout.nodes[edge.to];
    const boxes=Object.values(layout.nodes).map(n=>({x:n.x-3,y:n.y-3,w:n.w+6,h:n.h+6}));
    for(const lane of layout.lanes){
      const w=Math.min(lane.w-12,lane.label.length*5.8+6);
      boxes.push({x:lane.x+(lane.w-w)/2,y:lane.y+5,w,h:lane.label.length*5.8>lane.w-14?23:13});
    }
    const inside=(x,y)=>boxes.some(b=>x>b.x+.05&&x<b.x+b.w-.05&&y>b.y+.05&&y<b.y+b.h-.05);
    const clear=(x,y,X,Y)=>!boxes.some(b=>x===X
      ?x>b.x+.05&&x<b.x+b.w-.05&&Math.max(y,Y)>b.y+.05&&Math.min(y,Y)<b.y+b.h-.05
      :y>b.y+.05&&y<b.y+b.h-.05&&Math.max(x,X)>b.x+.05&&Math.min(x,X)<b.x+b.w-.05);
    const ports=n=>{
      const cx=n.x+n.w/2,cy=n.y+n.h/2;
      return [
        {x:n.x-5,y:cy,ax:n.x,ay:cy,dir:0},
        {x:n.x+n.w+5,y:cy,ax:n.x+n.w,ay:cy,dir:1},
        {x:cx,y:n.y-5,ax:cx,ay:n.y,dir:2},
        {x:cx,y:n.y+n.h+5,ax:cx,ay:n.y+n.h,dir:3}
      ].filter(p=>!inside(p.x,p.y));
    };
    const starts=ports(source), ends=ports(target);
    const xs=new Set([6,layout.width-6]),ys=new Set([6,layout.height-6]);
    for(const b of boxes){xs.add(b.x-1);xs.add(b.x+b.w+1);ys.add(b.y-1);ys.add(b.y+b.h+1);}
    for(const p of [...starts,...ends]){xs.add(p.x);ys.add(p.y);}
    const X=[...xs].filter(x=>x>=3&&x<=layout.width-3).sort((a,b)=>a-b);
    const Y=[...ys].filter(y=>y>=3&&y<=layout.height-3).sort((a,b)=>a-b);
    const width=X.length, pos=(x,y)=>Y.indexOf(y)*width+X.indexOf(x);
    const coords=id=>[X[id%width],Y[Math.floor(id/width)]];
    const total=width*Y.length;
    const occupied=Array.from({length:total},(_,id)=>inside(...coords(id)));
    const backward=target.laneIndex<source.laneIndex;
    let desiredStart=layout.compact?(backward?2:3):(backward?0:1);
    let desiredEnd=layout.compact?(backward?3:2):(backward?1:0);
    const sameLane=source.laneIndex===target.laneIndex;
    if(sameLane){
      if(layout.compact&&Math.abs(source.y-target.y)<40){desiredStart=target.x>source.x?1:0;desiredEnd=desiredStart===1?0:1;}
      else {desiredStart=target.y>source.y?3:2;desiredEnd=desiredStart===3?2:3;}
    }
    const directionPenalty=sameLane?30:95;
    const startsById=new Map(),endsById=new Map();
    for(const p of starts) startsById.set(pos(p.x,p.y),p);
    for(const p of ends) endsById.set(pos(p.x,p.y),p);
    const distance=new Map(), previous=new Map(), heap=[];
    function push(item){
      let i=heap.length;heap.push(item);
      while(i){const parent=(i-1)>>1;if(heap[parent][0]<=item[0])break;heap[i]=heap[parent];i=parent;}
      heap[i]=item;
    }
    function pop(){
      const first=heap[0],last=heap.pop();
      if(heap.length){let i=0;while(true){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=last[0])break;heap[i]=heap[c];i=c;}heap[i]=last;}
      return first;
    }
    const portPenalty=p=>p.dir===desiredStart?0:directionPenalty;
    for(const [id,p] of startsById){const state=id*3+(p.dir<2?0:1),cost=portPenalty(p);distance.set(state,cost);push([cost,state]);}
    let best=null,bestCost=Infinity;
    while(heap.length){
      const [cost,state]=pop();
      if(cost!==distance.get(state))continue;
      if(cost>=bestCost)break;
      const id=Math.floor(state/3),direction=state%3;
      if(endsById.has(id)){
        const port=endsById.get(id),nextCost=cost+(port.dir===desiredEnd?0:directionPenalty);
        if(nextCost<bestCost){best=state;bestCost=nextCost;}
      }
      const col=id%width,row=Math.floor(id/width);
      const [x,y]=coords(id);
      const moves=[[col-1,row,0],[col+1,row,0],[col,row-1,1],[col,row+1,1]];
      for(const [c,r,d] of moves){
        if(c<0||r<0||c>=width||r>=Y.length)continue;
        const dest=r*width+c;if(occupied[dest])continue;
        const [nx,ny]=coords(dest);
        if(!clear(x,y,nx,ny))continue;
        const step=Math.abs(nx-x)+Math.abs(ny-y)+(d!==direction?12:0);
        const next=dest*3+d,newCost=cost+step;
        if(newCost<(distance.get(next)??Infinity)){distance.set(next,newCost);previous.set(next,state);push([newCost,next]);}
      }
    }
    if(best===null)return null;
    const terminal=endsById.get(Math.floor(best/3));
    const points=[];
    let state=best;
    while(state!==undefined){points.unshift(coords(Math.floor(state/3)));if(!previous.has(state))break;state=previous.get(state);}
    const origin=startsById.get(Math.floor(state/3));
    if(!origin||!terminal)return null;
    points.unshift([origin.ax,origin.ay]);
    points.push([terminal.ax+(terminal.dir===0?-2:terminal.dir===1?2:0),terminal.ay+(terminal.dir===2?-2:terminal.dir===3?2:0)]);
    const simple=[];
    for(const point of points){
      if(simple.length>1){const a=simple[simple.length-2],b=simple[simple.length-1];if((a[0]===b[0]&&b[0]===point[0])||(a[1]===b[1]&&b[1]===point[1]))simple.pop();}
      simple.push(point);
    }
    let badge=[(simple[0][0]+simple[1][0])/2,(simple[0][1]+simple[1][1])/2],largest=0;
    for(let i=1;i<simple.length;i++){const [x,y]=simple[i-1],[nx,ny]=simple[i],length=Math.abs(nx-x)+Math.abs(ny-y);
      if(length>largest){largest=length;badge=[(x+nx)/2,(y+ny)/2];}}
    return {d:simple.map(([x,y],i)=>(i?"L ":"M ")+x+" "+y).join(" "),x:badge[0],y:badge[1]};
  }
  function pathFor(edge, layout, index) {
    const a = layout.nodes[edge.from], b = layout.nodes[edge.to];
    const acx = a.x + a.w / 2, bcx = b.x + b.w / 2;
    const acy = a.y + a.h / 2, bcy = b.y + b.h / 2;
    const left = 5 + (index % 3) * 3, bottom = layout.height - 8 - (index % 3) * 5;
    if (layout.compact) {
      if (b.laneIndex-a.laneIndex <= 1 && b.y > a.y && b.y - (a.y+a.h) >= 15) {
        const ay = a.y + a.h, by = b.y - 2, mid = (ay+by)/2;
        return { d: `M ${acx} ${ay} V ${mid} H ${bcx} V ${by}`, x: (acx+bcx)/2, y: mid-5 };
      }
      if (Math.abs(acy - bcy) < 35 && a.x !== b.x) {
        const forward = a.x < b.x, ax = forward ? a.x+a.w : a.x, bx = forward ? b.x-2 : b.x+b.w+2;
        return { d: `M ${ax} ${acy} H ${(ax+bx)/2} V ${bcy} H ${bx}`, x: (ax+bx)/2, y: (acy+bcy)/2-5 };
      }
      return { d: `M ${a.x} ${acy} H ${left} V ${bcy} H ${b.x-2}`, x: Math.max(9,left), y: (acy+bcy)/2 };
    }
    if (b.x > a.x && b.x - (a.x+a.w) >= 15 && b.laneIndex-a.laneIndex === 1) {
      const ax=a.x+a.w,bx=b.x-2,mid=(ax+bx)/2;
      return { d:`M ${ax} ${acy} H ${mid} V ${bcy} H ${bx}`, x:mid, y:(acy+bcy)/2-5 };
    }
    if (Math.abs(acx-bcx)<15 && b.y>a.y) {
      return { d:`M ${acx} ${a.y+a.h} V ${b.y-2}`, x:acx, y:(a.y+a.h+b.y)/2-4 };
    }
    const ax = a.x+a.w, bx=b.x-2, ag=ax+18, bg=bx-18;
    return { d:`M ${ax} ${acy} H ${ag} V ${bottom} H ${bg} V ${bcy} H ${bx}`, x:(ag+bg)/2, y:bottom-5 };
  }
  function render(courseId, chapterKey) {
    const bucket=registry[courseId];
    const canonical=courseId==="fine-tuning"?courseId+"-block-"+chapterKey:courseId+"-chapter-"+chapterKey;
    const short=String(chapterKey).replace(courseId+"-chapter-","").replace(courseId+"-block-","");
    const spec = bucket?.[chapterKey] || bucket?.[canonical] || bucket?.[short];
    if (!spec) return null;
    const prefix = "kfd-" + (++serial);
    const figure = element("figure", "knowledge-flow-diagram knowledge-flow lesson-figure");
    figure.dir = "ltr";
    figure.lang = "en";
    figure.setAttribute("aria-labelledby", prefix+"-caption");
    const caption = element("figcaption", "kfd-caption");
    caption.id = prefix+"-caption";
    caption.append(element("strong", "kfd-title", spec.title), element("span", "kfd-description", spec.caption));
    figure.append(caption);
    const viewport = element("div", "kfd-viewport");
    const svg = svgElement("svg", { role:"img", "aria-labelledby":prefix+"-svgtitle", "aria-describedby":prefix+"-svgdesc", focusable:"false", preserveAspectRatio:"xMidYMid meet" });
    viewport.append(svg);
    figure.append(viewport);
    const controls = element("div", "kfd-controls");
    const play = element("button", "kfd-control", "Replay flow");
    play.type = "button";
    const prev = element("button", "kfd-control kfd-step", "Previous");
    const next = element("button", "kfd-control kfd-step", "Next");
    prev.type = next.type = "button";
    const status = element("span", "kfd-status", "Explore the flow");
    status.setAttribute("aria-live", "polite");
    controls.append(play, prev, next, status);
    figure.append(controls);
    const details = element("details", "kfd-details"), list = element("ol", "kfd-text-flow");
    details.append(element("summary", "", "Read diagram as text"));
    const named = Object.create(null);
    for (const lane of spec.lanes) for (const node of lane.nodes) named[node.id] = node;
    for (const edge of spec.edges) {
      const description = named[edge.from].label + " → " + named[edge.to].label +
        (edge.label ? " (" + edge.label + ")" : "") +
        (edge.kind === "feedback" ? ". Feedback loop." : edge.kind === "conditional" ? ". Conditional path." : ".");
      list.append(element("li", "", description));
    }
    if (!spec.edges.length) for (const node of Object.values(named)) list.append(element("li", "", node.label + (node.detail ? ": " + node.detail : "")));
    details.append(list);
    figure.append(details);
    let current = -1, timer = null, width = 0, paths = [], groups = Object.create(null), observer, resizeObserver, destroyed = false;
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const marker = prefix+"-arrow";
    function draw() {
      if (destroyed) return;
      const measured = Math.floor(viewport.getBoundingClientRect().width);
      if (measured < 180 || measured === width) return;
      width = measured;
      const layout = makeLayout(spec, width);
      svg.setAttribute("viewBox", `0 0 ${layout.width} ${layout.height}`);
      svg.setAttribute("height", layout.height);
      svg.style.height = layout.height+"px";
      const defs = svgElement("defs");
      const tip = svgElement("marker", { id:marker, viewBox:"0 0 10 10", refX:9, refY:5, markerWidth:6, markerHeight:6, orient:"auto-start-reverse" });
      tip.append(svgElement("path",{d:"M 0 0 L 10 5 L 0 10 z",class:"kfd-arrowhead"}));
      defs.append(tip);
      svg.replaceChildren(svgElement("title",{id:prefix+"-svgtitle"},spec.title),
        svgElement("desc",{id:prefix+"-svgdesc"},spec.caption),defs);
      for (const lane of layout.lanes) {
        svg.append(svgElement("rect",{x:lane.x,y:lane.y,width:lane.w,height:lane.h,rx:10,class:"kfd-lane"}));
        const laneLines = wrap(lane.label,lane.w-14,10,true).slice(0,2);
        laneLines.forEach((line,i)=>svg.append(svgElement("text",{x:lane.x+lane.w/2,y:lane.y+15+i*12,"text-anchor":"middle",class:"kfd-lane-label"},line)));
      }
      const badgeBounds=[];
      paths = spec.edges.map((edge,i)=>{
        const route=routedPath(edge,layout,i)||pathFor(edge,layout,i), group=svgElement("g", {class:"kfd-edge-group"});
        const path=svgElement("path",{d:route.d,class:"kfd-edge kfd-"+(edge.kind||"normal"),"marker-end":"url(#"+marker+")"});
        group.append(path);
        if(edge.label && !Object.values(layout.nodes).some(n=>route.x+9>n.x && route.x-9<n.x+n.w && route.y+9>n.y && route.y-9<n.y+n.h) && !badgeBounds.some(([x,y])=>Math.hypot(route.x-x,route.y-y)<19) && !layout.lanes.some(l=>Math.abs(route.x-(l.x+l.w/2))<Math.min(l.w/2,l.label.length*3+10)&&route.y+9>l.y+5&&route.y-9<l.y+30)){
          badgeBounds.push([route.x,route.y]);
          const badge=svgElement("g",{class:"kfd-edge-label", "aria-hidden":"true"});
          const n=i+1, tag=svgElement("circle",{cx:route.x,cy:route.y,r:8,class:"kfd-edge-badge"});
          badge.append(tag,svgElement("text",{x:route.x,y:route.y+3.5,"text-anchor":"middle"},n));
          group.append(badge);
        }
        svg.append(group);return group;
      });
      groups=Object.create(null);
      for (const [id,n] of Object.entries(layout.nodes)) {
        const g=svgElement("g",{class:"kfd-node kfd-tone-"+(n.node.tone||"process"),"data-node":id});
        g.append(svgElement("rect",{x:n.x,y:n.y,width:n.w,height:n.h,rx:8}));
        let y=n.y+20;
        for(const line of n.label){g.append(svgElement("text",{x:n.x+n.w/2,y,"text-anchor":"middle",class:"kfd-node-label"},line)); y+=16;}
        if(n.detail.length)y+=5;
        for(const line of n.detail){g.append(svgElement("text",{x:n.x+n.w/2,y,"text-anchor":"middle",class:"kfd-node-detail"},line));y+=15;}
        svg.append(g);groups[id]=g;
      }
      highlight();
    }
    function highlight() {
      paths.forEach((p,i)=>p.classList.toggle("kfd-active",i===current));
      Object.values(groups).forEach(g=>g.classList.remove("kfd-active"));
      if (current>=0 && spec.edges[current]) {
        const e=spec.edges[current];
        groups[e.from]?.classList.add("kfd-active");
        groups[e.to]?.classList.add("kfd-active");
        status.textContent=(current+1)+"/"+spec.edges.length+" — "+named[e.from].label+" → "+named[e.to].label+(e.label?" · "+e.label:"");
      } else status.textContent="Explore "+spec.edges.length+" connections";
      prev.disabled=current<=0;
      next.disabled=current>=spec.edges.length-1;
    }
    function stop() {
      if(timer!==null)clearInterval(timer);
      timer=null;
      play.textContent=media?.matches?"Step flow":"Replay flow";
      figure.classList.remove("kfd-playing");
    }
    function step(delta) {
      stop();
      current=Math.max(0,Math.min(spec.edges.length-1,current+delta));
      highlight();
    }
    function start() {
      if (!spec.edges.length || destroyed) return;
      if(media?.matches) { step(1); return; }
      stop();
      current=0;highlight();
      play.textContent="Pause";
      figure.classList.add("kfd-playing");
      timer=setInterval(()=>{
        if (!figure.isConnected || figure.closest("[hidden]")) { stop(); return; }
        if(current>=spec.edges.length-1){stop();return;}
        current++;highlight();
      },1450);
    }
    play.addEventListener("click",()=>timer!==null?stop():start());
    prev.addEventListener("click",()=>step(-1));
    next.addEventListener("click",()=>step(1));
    if(media?.matches)play.textContent="Step flow";
    const syncMotion=()=>{if(media?.matches){stop();play.textContent="Step flow";}};
    media?.addEventListener?.("change",syncMotion);
    figure.stopAnimation=()=>{stop();};
    figure.disposeDiagram=()=>{
      destroyed=true;stop();observer?.disconnect();resizeObserver?.disconnect();
      media?.removeEventListener?.("change",syncMotion);
    };
    if(typeof ResizeObserver==="function"){
      resizeObserver=new ResizeObserver(()=>draw());
      resizeObserver.observe(viewport);
    } else if (typeof requestAnimationFrame==="function") requestAnimationFrame(draw);
    if(typeof IntersectionObserver==="function"){
      observer=new IntersectionObserver(entries=>{
        for(const entry of entries) {
          if(entry.isIntersecting){draw();}
          else if(timer!==null)stop();
        }
      }, {threshold:.1});
      observer.observe(figure);
    }
    requestAnimationFrame(draw);
    highlight();
    return figure;
  }
  window.knowledgeFlowDiagrams = { register, render, validate, getSpec:(course,key)=>registry[course]?.[key]||null };
  register(window.knowledgeFlowDiagramSpecs || {});
  const n=(id,label,detail,tone="process")=>({id,label,detail,tone});
  const l=(label,...nodes)=>({label,nodes});
  const e=(from,to,label="",kind="normal")=>({from,to,label,kind});
  const d=(title,caption,lanes,edges)=>({title,caption,lanes,edges});
  const own={};
  function add(course,key,spec){(own[course]||(own[course]={}))[key.startsWith(course+"-")?key:course+"-chapter-"+key]=spec;}
  add("rag-systems","0-0",d("RAG: build the index, then answer a query","The document branch builds the searchable index before a request. The question branch searches it at query time; only selected evidence reaches the generator.",[
    l("Sources",n("docs","Documents","Authorized snapshots","input"),n("query","User question","Authenticated request","input")),
    l("Representation",n("chunks","Chunk + embed","Passages → vectors"),n("qvec","Query embedding","Same embedding space")),
    l("Retrieval",n("index","Vector + text index","IDs, revisions, scopes","store"),n("search","Authorized search","Retrieve top candidates","safety")),
    l("Generation",n("context","Rerank + context","Selected passages"),n("llm","Language model","Question + evidence"),n("reply","Grounded answer","Citations or abstention","output"))
  ],[e("docs","chunks"),e("chunks","index","Index at ingestion"),e("query","qvec"),e("qvec","search","Search at request time"),e("index","search","Read eligible records"),e("search","context"),e("context","llm"),e("llm","reply")]));
  add("rag-systems","1-2",d("Chunk boundaries and provenance","Preserve section meaning while creating bounded retrieval units. Overlap repeats only necessary neighboring text.",[
    l("Input",n("doc","Source document","Stable ID + revision","input")),
    l("Split",n("heading","Heading boundaries","Paragraph-aware"),n("window","Bounded windows","Optional overlap")),
    l("Records",n("a","Passage A","Offsets 0–119","store"),n("b","Passage B","Offsets 100–220","store")),
    l("Index",n("embed","Embed passages","Retain source offsets"),n("manifest","Manifest","Hashes + revision","output"))
  ],[e("doc","heading"),e("heading","window"),e("window","a"),e("window","b"),e("a","embed"),e("b","embed"),e("embed","manifest")]));
  add("rag-systems","2-3",d("Approximate search versus exact verification","Approximate indexing selects promising candidates. Evaluation compares them with exact ranking over the same authorized corpus.",[
    l("Query",n("q","Query vector","Same model + metric","input")),
    l("Search",n("ann","ANN graph / IVF","Bounded exploration"),n("exact","Exact scan","All eligible vectors")),
    l("Results",n("fast","Approximate top k","Candidate IDs","store"),n("truth","Exact top k","Reference IDs","store")),
    l("Evaluation",n("recall","ANN recall@k","Intersection / k","output"))
  ],[e("q","ann"),e("q","exact"),e("ann","fast"),e("exact","truth"),e("fast","recall"),e("truth","recall")]));
  add("rag-systems","3-2",d("Hybrid ranking with reciprocal rank fusion","The lexical and dense retrievers run on eligible records. Fusion adds rank contributions instead of comparing raw incompatible scores.",[
    l("Request",n("q","Authorized query","Scope and exact terms","input")),
    l("Parallel retrievers",n("lex","BM25","Lexical candidates"),n("dense","Dense retrieval","Semantic candidates")),
    l("Fusion",n("rrf","Reciprocal rank fusion","Sum 1 / (c + rank)")),
    l("Result",n("ranked","Merged top candidates","Deduplicated IDs","output"))
  ],[e("q","lex"),e("q","dense"),e("lex","rrf","Lexical ranking"),e("dense","rrf","Dense ranking"),e("rrf","ranked")]));
  add("rag-systems","4-1",d("Evidence-linked answer validation","A citation must resolve to a supplied, still-authorized evidence ID. Membership is necessary; claim support still needs assessment.",[
    l("Evidence",n("evidence","Selected passages","Opaque source IDs","store")),
    l("Draft",n("answer","Generate answer","Claim + citation IDs")),
    l("Checks",n("allowed","ID membership","Scope, revision","safety"),n("support","Claim support","Evidence entails claim?","decision")),
    l("Outcome",n("pass","Supported answer","Resolvable citations","output"),n("fail","Abstain or revise","Missing support","safety"))
  ],[e("evidence","answer"),e("answer","allowed"),e("allowed","support"),e("support","pass","Sufficient support","conditional"),e("support","fail","Unsupported claim","conditional")]));
  add("rag-systems","4-4",d("Access control before and after retrieval","A document cannot grant permissions through its own text. Enforcement remains outside the language model.",[
    l("Identity",n("auth","Authentication","Verified principal","safety")),
    l("Search",n("scope","Allowed source scope","Tenant + document rules","safety"),n("retrieval","Filtered retrieval","Eligible candidates")),
    l("Boundary",n("context","Untrusted evidence","No control authority"),n("policy","Output + tool policy","Independent validation","safety")),
    l("Response",n("reply","Authorized result","Safe citations","output"),n("deny","Deny / abstain","Fail closed","safety"))
  ],[e("auth","scope"),e("scope","retrieval"),e("retrieval","context"),e("context","policy"),e("policy","reply","Allowed","conditional"),e("policy","deny","Rejected","conditional")]));
  add("llm-architecture","0-1",d("From characters to token IDs","The tokenizer uses a versioned vocabulary. Token IDs represent pieces of text, not a complete meaning.",[
    l("Text",n("text","UTF-8 input","Unicode characters","input")),
    l("Tokenizer",n("pieces","Subword pieces","Split according to vocabulary")),
    l("Lookup",n("vocab","Vocabulary","Piece → integer ID","store")),
    l("Model input",n("ids","Token sequence","Ordered integer IDs","output"))
  ],[e("text","pieces"),e("pieces","vocab"),e("vocab","ids")]));
  add("llm-architecture","1-0",d("Decoder-only transformer architecture","A stack of decoder blocks turns the prompt into next-token probabilities. At generation time the selected token joins the prefix.",[
    l("Input",n("ids","Token IDs","Prompt sequence","input"),n("embed","Token embeddings","Vectors + position")),
    l("Repeated block × N",n("attention","Causal self-attention","Contextual interaction"),n("mlp","Feed-forward network","Residual + normalization")),
    l("Output head",n("logits","Vocabulary logits","One score per token"),n("softmax","Decode distribution","Sample or choose")),
    l("Generation",n("token","Next token","Append to prefix","output"))
  ],[e("ids","embed"),e("embed","attention"),e("attention","mlp"),e("mlp","logits"),e("logits","softmax"),e("softmax","token"),e("token","ids","Repeat until stopping","feedback")]));
  add("llm-architecture","1-1",d("Scaled dot-product attention","Queries and keys determine the attention weights. The weighted sum of values becomes each position's contextual representation.",[
    l("Representations",n("hidden","Hidden vectors","From prior layer","input")),
    l("Projections",n("qk","Query + key","Learned linear maps"),n("v","Value projection","Learned linear map")),
    l("Attention",n("weight","Softmax(QKᵀ/√d)","Mask before softmax"),n("weighted","Weights × values","Weighted sum")),
    l("Output",n("result","Contextual vectors","Per-token output","output"))
  ],[e("hidden","qk"),e("hidden","v"),e("qk","weight"),e("weight","weighted"),e("v","weighted"),e("weighted","result")]));
  add("llm-architecture","2-3",d("Training and parameter updates","Loss backpropagates gradients. The optimizer updates trainable weights; checkpoints preserve reproducible state.",[
    l("Batch",n("input","Tokenized batch","Inputs + targets","input")),
    l("Forward",n("model","Model weights","Predict logits"),n("loss","Training loss","Compare targets","decision")),
    l("Backward",n("grad","Backpropagation","Compute gradients"),n("optimizer","Optimizer","Update trainable weights")),
    l("State",n("checkpoint","Checkpoint","Weights + training state","store"))
  ],[e("input","model"),e("model","loss"),e("loss","grad"),e("grad","optimizer"),e("optimizer","checkpoint"),e("optimizer","model","Next batch","feedback")]));
  add("llm-architecture","2-8",d("QLoRA separates frozen weights from trainable adapters","The base is quantized and frozen. Training computes gradients for the low-rank adapter parameters; only adapter weights are updated.",[
    l("Input",n("x","Hidden activation x","Input to layer","input")),
    l("Two paths",n("base","Quantized base W","Frozen parameters","store"),n("adapter","LoRA A and B","Trainable low rank")),
    l("Combine",n("sum","W x + scale B A x","Combined activations"),n("loss","Task loss","Backward to adapter","decision")),
    l("Save",n("file","Adapter checkpoint","Base ID + checksum","output"))
  ],[e("x","base"),e("x","adapter"),e("base","sum"),e("adapter","sum"),e("sum","loss"),e("loss","adapter","Gradient update","feedback"),e("adapter","file")]));
  add("llm-architecture","3-2",d("Prefill and KV-cached decoding","The first pass computes all prefix keys and values. Each later token adds its own entries and attends to the retained history.",[
    l("Prefill",n("prompt","Prompt tokens","Initial sequence","input"),n("kv","Compute prefix K/V","Populate cache","store")),
    l("Decode",n("token","New token","One incremental step"),n("attention","Attend over cache","Past K/V + new K/V")),
    l("Advance",n("append","Append new K/V","Extend cache","store"),n("next","Next-token logits","Select token")),
    l("Response",n("text","Stream token","Stop at policy limit","output"))
  ],[e("prompt","kv"),e("kv","attention"),e("token","attention"),e("attention","append"),e("append","next"),e("next","text"),e("next","token","Continue decoding","feedback")]));
  add("harness","1-2",d("An LLM harness request lifecycle","The harness owns validation, retrieval, permissions and orchestration. The model receives prepared context and produces a draft or tool request.",[
    l("Interface",n("req","Client request","Message + identity","input"),n("validate","Validate","Limits and auth","safety")),
    l("Context",n("ctx","Assemble context","History + evidence"),n("route","Model router","Choose configured backend")),
    l("Execution",n("model","Language model","Generate or request tool"),n("tool","Authorized tools","Validated action","safety")),
    l("Response",n("verify","Validate output","Schema + citations","safety"),n("out","Stream response","Trace ID","output"))
  ],[e("req","validate"),e("validate","ctx"),e("ctx","route"),e("route","model"),e("model","tool","If a tool is requested","conditional"),e("tool","model","Tool result","feedback"),e("model","verify"),e("verify","out")]));
  add("harness","2-2",d("MCP session initialization and discovery","A client establishes transport, initializes protocol capabilities and then discovers tools. Discovery does not automatically authorize execution.",[
    l("Host",n("host","AI application","MCP client","input")),
    l("Transport",n("transport","stdio / HTTP","JSON-RPC messages")),
    l("Server",n("init","Initialize","Version + capabilities"),n("ready","Initialized notification","Then tools/list")),
    l("Policy",n("schemas","Tool manifests","Review schemas","store"),n("allow","Action authorization","Separate from discovery","safety"))
  ],[e("host","transport"),e("transport","init"),e("init","ready"),e("ready","schemas"),e("schemas","allow")]));
  add("harness","2-7",d("Approval before an external side effect","A tool request is not an executed transaction. Policy and approval precede action; uncertain results require reconciliation.",[
    l("Proposal",n("request","Tool request","Arguments + request ID","input")),
    l("Gate",n("policy","Validate policy","Least privilege","safety"),n("approval","Approval required?","Explicit transaction scope","decision")),
    l("Execute",n("tool","Authorized call","Idempotency key"),n("reconcile","Unknown outcome","Check transaction status","decision")),
    l("Result",n("success","Verified result","Record actual outcome","output"),n("deny","No execution","Refused / cancelled","safety"))
  ],[e("request","policy"),e("policy","approval"),e("approval","tool","Approved or allowed","conditional"),e("approval","deny","Denied","conditional"),e("tool","success","Confirmed"),e("tool","reconcile","Timeout / uncertainty","conditional"),e("reconcile","success","Verified")]));
  add("harness","2-11",d("Bounded retries and deadline propagation","Retry only eligible transient failures while the overall deadline and attempt budget remain. Never retry an uncertain non-idempotent write blindly.",[
    l("Entry",n("request","Request","Deadline + budget","input")),
    l("Attempt",n("call","Service call","Propagate deadline"),n("failure","Classify outcome","Transient or permanent","decision")),
    l("Policy",n("retry","Backoff + jitter","Budget remaining?","decision"),n("write","Reconcile write","If outcome uncertain","safety")),
    l("Terminal",n("ok","Verified success","Return result","output"),n("error","Bounded failure","Safe error or fallback","safety"))
  ],[e("request","call"),e("call","ok","Success","conditional"),e("call","failure","Failure"),e("failure","retry","Retryable","conditional"),e("retry","call","Retry","feedback"),e("failure","write","Uncertain write","conditional"),e("write","ok","Confirmed"),e("retry","error","Budget exhausted","conditional")]));
  add("harness","3-5",d("Capacity control and backpressure","Bounded admission protects shared execution pools. Queues absorb short bursts, not unlimited demand.",[
    l("Traffic",n("clients","Incoming requests","Concurrent clients","input")),
    l("Admission",n("rate","Rate + auth limits","Per user / tenant","safety"),n("queue","Bounded queue","Deadline and priority","store")),
    l("Execution",n("workers","Worker pool","Concurrency cap"),n("model","Model gateway","Batch + token budget")),
    l("Outcome",n("output","Response stream","Successful request","output"),n("overload","Overload response","Retry guidance","safety"))
  ],[e("clients","rate"),e("rate","queue","Admitted"),e("queue","workers","Dispatch"),e("workers","model"),e("model","output"),e("queue","overload","Queue full / expired","conditional")]));
  add("ai-agents","0-7",d("An agent loop: observe, decide, act, verify","An agent persists task state and repeats bounded actions toward a goal. The verifier decides when to stop or replan.",[
    l("Goal",n("goal","User goal","Constraints + scope","input")),
    l("Decide",n("observe","Observe state","Evidence and history","store"),n("plan","Choose next action","Model or rule")),
    l("Act",n("authorize","Policy + approval","Validate before action","safety"),n("execute","Execute tool","Observe actual result")),
    l("Verify",n("verify","Check outcome","Goal achieved?","decision"),n("done","Finish","Verified result","output"))
  ],[e("goal","observe"),e("observe","plan"),e("plan","authorize"),e("authorize","execute"),e("execute","verify"),e("verify","observe","Need another bounded step","feedback"),e("verify","done","Goal met or safe stop","conditional")]));
  add("ai-agents","1-3",d("Parallel workers and result aggregation","Independent operations may run concurrently when their side effects and dependencies permit it. The aggregator validates and combines results.",[
    l("Input",n("task","Task","Independent subtasks","input")),
    l("Parallel",n("a","Worker A","Search evidence"),n("b","Worker B","Analyze alternatives")),
    l("Aggregation",n("join","Join outputs","Timeout + partial results"),n("review","Evaluate claims","Source verification","safety")),
    l("Output",n("answer","Combined result","Limitations visible","output"))
  ],[e("task","a"),e("task","b"),e("a","join"),e("b","join"),e("join","review"),e("review","answer")]));
  add("ai-agents","1-4",d("Orchestrator and specialized workers","The orchestrator delegates scoped subtasks and collects results; it remains responsible for policy and final verification.",[
    l("Task",n("goal","User request","Goal and restrictions","input"),n("leader","Orchestrator","Decompose + delegate")),
    l("Workers",n("research","Research worker","Read-only tools"),n("build","Implementation worker","Scoped workspace")),
    l("Review",n("result","Collect artifacts","Worker outputs"),n("verify","Independent verification","Tests + sources","safety")),
    l("Finish",n("reply","Final response","Verified result","output"))
  ],[e("goal","leader"),e("leader","research"),e("leader","build"),e("research","result"),e("build","result"),e("result","verify"),e("verify","reply")]));
  add("ai-agents","1-8",d("State machine and controlled transitions","An explicit task state graph makes transition guards, limits and terminal states testable.",[
    l("Start",n("ready","Ready","Validated input","input")),
    l("Work",n("plan","Planning","Create next action"),n("act","Executing","Scoped action")),
    l("Verify",n("check","Evaluate result","Goal and budget","decision")),
    l("Terminal",n("done","Succeeded","Verified output","output"),n("stop","Stopped","Failure / cancellation","safety"))
  ],[e("ready","plan"),e("plan","act"),e("act","check"),e("check","plan","Retry or replan within budget","feedback"),e("check","done","Goal satisfied","conditional"),e("check","stop","Budget or safety stop","conditional")]));
  add("ai-agents","3-3",d("Side effects and uncertain outcomes","An external write must be authorized and tracked by a stable operation ID. If the response is lost, query status rather than guessing.",[
    l("Intent",n("intent","Proposed write","Operation ID","input")),
    l("Control",n("confirm","Validate + approve","User-authorized scope","safety")),
    l("Execution",n("write","Execute once","Idempotent operation"),n("status","Reconcile status","If response uncertain","decision")),
    l("Outcome",n("commit","Verified committed","Report actual state","output"),n("fail","Unresolved / rejected","No false success","safety"))
  ],[e("intent","confirm"),e("confirm","write","Allowed"),e("confirm","fail","Rejected","conditional"),e("write","commit","Confirmed","conditional"),e("write","status","Uncertain","conditional"),e("status","commit","Confirmed","conditional"),e("status","fail","Unresolved","conditional")]));
  add("fine-tuning","fine-tuning-block-133",d("Supervised fine-tuning from demonstrations","A chat template turns a curated demonstration into tokens. Loss is evaluated only on configured target positions.",[
    l("Dataset",n("dialogue","Demonstration","System / user / assistant","input")),
    l("Preparation",n("template","Chat template","Tokenize conversation"),n("mask","Response labels","Non-target labels masked")),
    l("Training",n("model","Pretrained model","Forward prediction"),n("loss","Target token loss","Update trainable weights")),
    l("Artifacts",n("adapter","Fine-tuned weights","Or adapter checkpoint","output"))
  ],[e("dialogue","template"),e("template","mask"),e("mask","model"),e("model","loss"),e("loss","model","Optimizer update","feedback"),e("loss","adapter")]));
  add("fine-tuning","fine-tuning-block-444",d("Keep training, validation and test data distinct","Split groups before model selection. Training changes parameters, validation selects settings, and the held-out test estimates final performance.",[
    l("Dataset",n("clean","Cleaned examples","Deduplicate by group","input")),
    l("Split",n("train","Training","Fit parameters","store"),n("val","Validation","Tune settings","store"),n("test","Held-out test","Never tune on it","store")),
    l("Use",n("fit","Train model","Training examples"),n("select","Select checkpoint","Validation metrics"),n("evaluate","Final evaluation","Frozen candidate")),
    l("Gate",n("report","Report results","Compare to baseline","output"))
  ],[e("clean","train"),e("clean","val"),e("clean","test"),e("train","fit"),e("fit","select"),e("val","select"),e("select","evaluate"),e("test","evaluate"),e("evaluate","report")]));
  add("fine-tuning","fine-tuning-block-512",d("The training cycle","The optimizer updates trainable parameters after gradients accumulate. Evaluation and checkpoints are separate controlled events.",[
    l("Training data",n("batch","Batch of examples","Input IDs + labels","input")),
    l("Forward",n("model","Model prediction","Compute logits"),n("loss","Loss against targets","Finite loss check","decision")),
    l("Backward",n("grad","Compute gradients","Accumulate if configured"),n("opt","Optimizer step","Update + zero gradients")),
    l("Record",n("ckpt","Checkpoint + metrics","Version and checksums","store"))
  ],[e("batch","model"),e("model","loss"),e("loss","grad"),e("grad","opt"),e("opt","model","Next training batch","feedback"),e("opt","ckpt")]));
  add("fine-tuning","fine-tuning-block-536",d("LoRA: train a low-rank update","The frozen linear transform W and trained low-rank update B·A operate on the same activation. Their outputs are added.",[
    l("Input",n("x","Activation x","Dimension d_in","input")),
    l("Parallel",n("w","Frozen matrix W","Original model","store"),n("ab","Low-rank factors A, B","Train only these")),
    l("Combine",n("sum","W x + scale B A x","Same output shape")),
    l("Output",n("y","Layer activation y","Adapter contribution","output"))
  ],[e("x","w"),e("x","ab"),e("w","sum"),e("ab","sum"),e("sum","y")]));
  add("fine-tuning","fine-tuning-block-565",d("QLoRA: a quantized base plus trainable adapter","Quantization reduces the storage footprint of frozen base weights. Gradients train the adapters while the base remains frozen.",[
    l("Base",n("w","Pretrained base","Pinned checkpoint","input")),
    l("Prepare",n("quant","Quantized weights","Frozen","store"),n("lora","LoRA adapter","Trainable parameters")),
    l("Compute",n("forward","Forward pass","Base + adapter"),n("grad","Backpropagate","Adapter gradients")),
    l("Save",n("save","Adapter artifact","Base revision + hash","output"))
  ],[e("w","quant"),e("w","lora","Attach adapter"),e("quant","forward"),e("lora","forward"),e("forward","grad"),e("grad","lora","Update adapters","feedback"),e("lora","save")]));
  add("fine-tuning","fine-tuning-block-1028",d("Release a fine-tuned model safely","A checksum proves artifact integrity, not model quality. Evaluate the candidate under the deployment configuration before gradual rollout.",[
    l("Candidate",n("adapter","Adapter / merged weights","Pinned base + hash","input")),
    l("Validate",n("eval","Held-out evaluation","Quality + safety","decision"),n("artifact","Package artifact","Runtime compatibility","store")),
    l("Rollout",n("canary","Canary deployment","Monitor health + quality"),n("gate","Release gate","Criteria satisfied?","decision")),
    l("Result",n("promote","Promote","Record version","output"),n("rollback","Rollback / hold","Retain known-good model","safety"))
  ],[e("adapter","eval"),e("eval","artifact","Pass","conditional"),e("artifact","canary"),e("canary","gate"),e("gate","promote","Pass","conditional"),e("gate","rollback","Regression","conditional"),e("eval","rollback","Failure","conditional")]));
  register(own);
})();
