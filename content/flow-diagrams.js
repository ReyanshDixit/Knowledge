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
    const margin = 22, gap = 42, padding = 12, header = 40;
    const compact = width < spec.lanes.length * 164 + 48 || spec.lanes.length < 2;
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
        const cols = Math.max(1, Math.min(lane.nodes.length, Math.floor((w - 2 * padding + 22) / 142)));
        const nw = (w - 2 * padding - (cols - 1) * 22) / cols;
        const rows = [];
        for (let i = 0; i < lane.nodes.length; i += cols) rows.push(lane.nodes.slice(i, i + cols).map(n => prepare(n, nw)));
        let cursor = y + header;
        for (const row of rows) {
          const rowHeight = Math.max(...row.map(n => n.h));
          const rowWidth = row.length * nw + (row.length - 1) * 22;
          row.forEach((n, i) => {
            n.laneIndex=laneIndex;
            n.x = x + (w - rowWidth) / 2 + i * (nw + 22);
            n.y = cursor + (rowHeight - n.h) / 2;
            nodes[n.node.id] = n;
          });
          cursor += rowHeight + 24;
        }
        const h = cursor - y - 24 + padding;
        lanes.push({ x, y, w, h, label: lane.label });
        y += h + gap;
      }
      return { nodes, lanes, width, height: y - gap + margin, compact };
    }
    const w = (width - margin * 2 - gap * (spec.lanes.length - 1)) / spec.lanes.length;
    const prepared = spec.lanes.map(lane => {
      const items = lane.nodes.map(n => prepare(n, w - padding * 2));
      return { lane, items, total: items.reduce((sum, n) => sum + n.h, 0) + (items.length - 1) * 24 };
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
        cursor += n.h + 24;
      });
      lanes.push({ x, y, w, h, label: row.lane.label });
    });
    return { nodes, lanes, width, height: h + margin * 2 + 18, compact };
  }
  function labelGeometry(lane, compact) {
    const maxWidth=compact?Math.max(48,Math.floor(lane.w*.42)):lane.w-18;
    const lines=wrap(lane.label,maxWidth,10,true).slice(0,2);
    const longest=Math.min(maxWidth,Math.max(0,...lines.map(line=>line.length*5.8)));
    const x=compact?lane.x+12:lane.x+lane.w/2;
    return {lines,x,y:lane.y+16,anchor:compact?"start":"middle",
      box:{x:compact?x-2:x-longest/2-3,y:lane.y+4,w:longest+6,h:lines.length*12+3}};
  }
  function segmentList(points) {
    return points.slice(1).map((b,i)=>({a:points[i],b,h:points[i][1]===b[1]}));
  }
  function simplify(points) {
    const result=[];
    for(const point of points){
      const b=result[result.length-1],a=result[result.length-2];
      if(b&&b[0]===point[0]&&b[1]===point[1])continue;
      if(a&&b&&((a[0]===b[0]&&b[0]===point[0]&&(b[1]-a[1])*(point[1]-b[1])>=0)||
        (a[1]===b[1]&&b[1]===point[1]&&(b[0]-a[0])*(point[0]-b[0])>=0)))result.pop();
      result.push(point);
    }
    return result;
  }
  function routeDiagram(spec,layout) {
    const prior=[],usedPorts=[];
    const boxes=Object.values(layout.nodes).map(n=>({x:n.x-4,y:n.y-4,w:n.w+8,h:n.h+8}));
    for(const lane of layout.lanes)boxes.push(labelGeometry(lane,layout.compact).box);
    const inside=(x,y)=>boxes.some(b=>x>b.x+.01&&x<b.x+b.w-.01&&y>b.y+.01&&y<b.y+b.h-.01);
    const clear=(x,y,X,Y)=>!boxes.some(b=>x===X
      ?x>b.x+.01&&x<b.x+b.w-.01&&Math.max(y,Y)>b.y+.01&&Math.min(y,Y)<b.y+b.h-.01
      :y>b.y+.01&&y<b.y+b.h-.01&&Math.max(x,X)>b.x+.01&&Math.min(x,X)<b.x+b.w-.01);
    const round=v=>Math.round(v*100)/100;
    const interval=(a,b)=>[Math.min(a,b),Math.max(a,b)];
    function conflict(x,y,X,Y){
      const horizontal=y===Y;
      const [lo,hi]=horizontal?interval(x,X):interval(y,Y);
      let penalty=0;
      for(const seg of prior){
        const [a,b]=[seg.a,seg.b];
        if(horizontal===seg.h){
          const axis=horizontal?y:x,other=seg.h?a[1]:a[0];
          const sep=Math.abs(axis-other);
          if(sep>=6)continue;
          const [s,e]=seg.h?interval(a[0],b[0]):interval(a[1],b[1]);
          const overlap=Math.min(hi,e)-Math.max(lo,s);
          if(overlap>.01)penalty+=overlap*(sep<.1?12:4);
        }else{
          const cross=horizontal?a[0]:a[1],other=horizontal?y:x;
          const [s,e]=seg.h?interval(a[0],b[0]):interval(a[1],b[1]);
          if(cross>=lo-.01&&cross<=hi+.01&&other>s+.01&&other<e-.01)penalty+=((Math.abs(cross-lo)<.01||Math.abs(cross-hi)<.01)?65:130);
        }
      }
      return penalty;
    }
    function routeOne(edge,index){
      const source=layout.nodes[edge.from],target=layout.nodes[edge.to];
      const sameLane=source.laneIndex===target.laneIndex;
      const back=target.laneIndex<source.laneIndex;
      let wantA=layout.compact?(back?2:3):(back?0:1),wantB=layout.compact?(back?3:2):(back?1:0);
      if(sameLane){
        const across=layout.compact&&Math.abs((source.y+source.h/2)-(target.y+target.h/2))<42;
        if(across){wantA=target.x>source.x?1:0;wantB=wantA===1?0:1;}
        else {wantA=target.y>source.y?3:2;wantB=wantA===3?2:3;}
      }
      const ports=(n,other)=>{
        const options=[];
        for(let side=0;side<4;side++){
          const size=side<2?n.h:n.w;
          const low=side<2?n.y:n.x,high=low+size,center=(low+high)/2;
          const otherLow=side<2?other.y:other.x,otherHigh=otherLow+(side<2?other.h:other.w),otherCenter=(otherLow+otherHigh)/2;
          const sharedLow=Math.max(low+14,otherLow+14),sharedHigh=Math.min(high-14,otherHigh-14);
          const offsets=new Set([0,-9,9,-18,18,-36,36,-48,48,otherCenter-center]);
          if(layout.compact&&side>=2){
            for(const lane of [layout.lanes[n.laneIndex],layout.lanes[other.laneIndex]]){
              const b=labelGeometry(lane,true).box;
              offsets.add(b.x+b.w+8-center);
            }
          }
          if(sharedLow<=sharedHigh)offsets.add((sharedLow+sharedHigh)/2-center);
          for(const offset of offsets){
            if(Math.abs(offset)>size/2-14)continue;
            const cx=n.x+n.w/2+(side>=2?offset:0),cy=n.y+n.h/2+(side<2?offset:0);
            const ax=round(side===0?n.x:side===1?n.x+n.w:cx),ay=round(side===2?n.y:side===3?n.y+n.h:cy);
            const dx=side===0?-1:side===1?1:0,dy=side===2?-1:side===3?1:0;
            const x=round(ax+dx*11),y=round(ay+dy*11);
            if(x>3&&x<layout.width-3&&y>3&&y<layout.height-3&&!inside(x,y)){
              options.push({x,y,ax,ay,dx,dy,side,offset,node:n.node.id});
            }
          }
        }
        return options;
      };
      const starts=ports(source,target),ends=ports(target,source);
      const xs=new Set([6,14,round(layout.width-14),round(layout.width-6)]);
      const ys=new Set([6,14,round(layout.height-14),round(layout.height-6)]);
      const add=(set,v,min,max)=>{v=round(v);if(v>=min&&v<=max)set.add(v)};
      for(const box of boxes){
        for(const delta of [2,7]){add(xs,box.x-delta,3,layout.width-3);add(xs,box.x+box.w+delta,3,layout.width-3);
          add(ys,box.y-delta,3,layout.height-3);add(ys,box.y+box.h+delta,3,layout.height-3);}
      }
      for(const p of [...starts,...ends]){xs.add(p.x);ys.add(p.y);}
      for(let i=1;i<layout.lanes.length;i++){
        const a=layout.lanes[i-1],b=layout.lanes[i];
        if(layout.compact){const mid=(a.y+a.h+b.y)/2;for(const o of [-9,0,9])add(ys,mid+o,3,layout.height-3);}
        else{const mid=(a.x+a.w+b.x)/2;for(const o of [-9,0,9])add(xs,mid+o,3,layout.width-3);}
      }
      for(const seg of prior){
        if(seg.h){for(const o of [-8,8])add(ys,seg.a[1]+o,3,layout.height-3);}
        else{for(const o of [-8,8])add(xs,seg.a[0]+o,3,layout.width-3);}
      }
      const X=[...xs].sort((a,b)=>a-b),Y=[...ys].sort((a,b)=>a-b),cols=X.length;
      const pos=(x,y)=>Y.indexOf(y)*cols+X.indexOf(x);
      const coords=id=>[X[id%cols],Y[Math.floor(id/cols)]];
      const occupied=Array.from({length:cols*Y.length},(_,id)=>inside(...coords(id)));
      const startsById=new Map(starts.map(p=>[pos(p.x,p.y),p])),endsById=new Map(ends.map(p=>[pos(p.x,p.y),p]));
      const distance=new Map(),previous=new Map(),heap=[];
      function push(item){let i=heap.length;heap.push(item);while(i){const par=(i-1)>>1;if(heap[par][0]<=item[0])break;heap[i]=heap[par];i=par;}heap[i]=item;}
      function pop(){const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(true){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=last[0])break;heap[i]=heap[c];i=c;}heap[i]=last;}return first;}
      function portCost(p,want){
        let cost=(p.side===want?0:(!sameLane&&!back&&Math.abs(source.laneIndex-target.laneIndex)===1?100:32))+Math.abs(p.offset)*.9;
        for(const q of usedPorts)if(q.node===p.node&&q.side===p.side&&Math.abs(q.offset-p.offset)<7)cost+=155;
        return cost+conflict(p.ax,p.ay,p.x,p.y)*2;
      }
      for(const [id,p] of startsById){
        const state=id*4+p.side;
        const c=portCost(p,wantA);distance.set(state,c);push([c,state]);
      }
      let best=null,bestCost=Infinity;
      const costCache=new Map();
      while(heap.length){
        const [cost,state]=pop();if(cost!==distance.get(state))continue;if(cost>=bestCost)break;
        const id=Math.floor(state/4),direction=state%4;
        if(endsById.has(id)){
          const p=endsById.get(id),inward=p.side^1;
          if(direction!==p.side){const c=cost+portCost(p,wantB)+(direction===inward?0:95);if(c<bestCost){best=state;bestCost=c;}}
        }
        const col=id%cols,row=Math.floor(id/cols),[x,y]=coords(id);
        for(const [c,r,d] of [[col-1,row,0],[col+1,row,1],[col,row-1,2],[col,row+1,3]]){
          if(c<0||r<0||c>=cols||r>=Y.length||d===(direction^1))continue;
          const dest=r*cols+c;if(occupied[dest])continue;
          const [nx,ny]=coords(dest),key=Math.min(id,dest)+":"+Math.max(id,dest);
          let segmentCost=costCache.get(key);
          if(segmentCost===undefined){
            segmentCost=clear(x,y,nx,ny)?Math.abs(nx-x)+Math.abs(ny-y)+conflict(x,y,nx,ny):Infinity;
            costCache.set(key,segmentCost);
          }
          if(!Number.isFinite(segmentCost))continue;
          const newCost=cost+segmentCost+(d===direction?0:90),next=dest*4+d;
          if(newCost<(distance.get(next)??Infinity)){distance.set(next,newCost);previous.set(next,state);push([newCost,next]);}
        }
      }
      if(best===null)throw new Error("No clear connector from "+edge.from+" to "+edge.to);
      const terminal=endsById.get(Math.floor(best/4)),points=[];
      let state=best;
      while(state!==undefined){points.unshift(coords(Math.floor(state/4)));if(!previous.has(state))break;state=previous.get(state);}
      const origin=startsById.get(Math.floor(state/4));
      usedPorts.push(origin,terminal);
      points.unshift([origin.ax,origin.ay]);points.push([round(terminal.ax+terminal.dx*2),round(terminal.ay+terminal.dy*2)]);
      const simple=simplify(points);
      const segments=segmentList(simple);
      prior.push(...segments);
      let badge=[0,0],largest=0;
      for(const seg of segments){
        const length=Math.abs(seg.a[0]-seg.b[0])+Math.abs(seg.a[1]-seg.b[1]);
        const x=(seg.a[0]+seg.b[0])/2,y=(seg.a[1]+seg.b[1])/2;
        if(length>largest&&x>=10&&y>=10&&x<=layout.width-10&&y<=layout.height-10){largest=length;badge=[x,y];}
      }
      return {d:simple.map(([x,y],i)=>(i?"L ":"M ")+x+" "+y).join(" "),x:badge[0],y:badge[1],points:simple};
    }
    const routes=[];
    const schedule=spec.edges.map((edge,index)=>{
      const a=layout.nodes[edge.from],b=layout.nodes[edge.to];
      const delta=b.laneIndex-a.laneIndex;
      const rank=edge.kind==="feedback"||delta<0?3:delta>1?2:edge.kind==="conditional"?1:0;
      return {edge,index,rank};
    }).sort((a,b)=>a.rank-b.rank||a.index-b.index);
    for(const item of schedule)routes[item.index]=routeOne(item.edge,item.index);
    return routes;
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
    const named = Object.create(null);
    for (const lane of spec.lanes) for (const node of lane.nodes) named[node.id] = node;
    const notes = element("ul", "kfd-connector-notes");
    notes.setAttribute("aria-hidden", "true");
    notes.hidden = true;
    figure.append(notes);
    const equivalent = element("div", "kfd-accessible");
    equivalent.id = prefix+"-text";
    equivalent.append(element("p", "", "Diagram components"));
    const componentList = element("ul");
    for (const lane of spec.lanes) for (const node of lane.nodes) {
      componentList.append(element("li", "", lane.label + ": " + node.label + (node.detail ? " — " + node.detail : "")));
    }
    equivalent.append(componentList, element("p", "", "Directed connections"));
    const list = element("ol", "kfd-text-flow");
    for (const edge of spec.edges) {
      const description = named[edge.from].label + " → " + named[edge.to].label +
        (edge.label ? " (" + edge.label + ")" : "") +
        (edge.kind === "feedback" ? ". Feedback loop." : edge.kind === "conditional" ? ". Conditional path." : ".");
      list.append(element("li", "", description));
    }
    equivalent.append(list);
    figure.append(equivalent);
    let width = 0, observer, resizeObserver, nodeObserver, destroyed = false;
    const seenNodes = new Set();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const levels = Object.create(null);
    for (const node of Object.values(named)) levels[node.id]=0;
    const forward=spec.edges.filter(edge=>edge.kind!=="feedback");
    for (let round=0;round<Object.keys(named).length;round++) {
      let changed=false;
      for (const edge of forward) {
        const next=Math.min(5,levels[edge.from]+1);
        if(next>levels[edge.to]){levels[edge.to]=next;changed=true;}
      }
      if(!changed)break;
    }
    function observeNodes(){
      nodeObserver?.disconnect();
      if(motion.matches||typeof IntersectionObserver!=="function")return;
      nodeObserver=new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(!entry.isIntersecting||destroyed)continue;
          const node=entry.target,id=node.dataset.node;
          if(!seenNodes.has(id)){
            seenNodes.add(id);
            node.style.setProperty("--kfd-order",levels[id]||0);
            node.classList.add("kfd-enter");
            for(const edge of svg.querySelectorAll(".kfd-edge")){
              if(edge.dataset.to===id){edge.style.setProperty("--kfd-order",levels[id]||0);edge.classList.add("kfd-enter");}
            }
          }
          nodeObserver.unobserve(node);
        }
      },{threshold:.35});
      for(const node of svg.querySelectorAll(".kfd-node"))if(!seenNodes.has(node.dataset.node))nodeObserver.observe(node);
    }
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
      const tip = svgElement("marker", { id:marker, viewBox:"0 0 10 10", refX:10, refY:5, markerWidth:8, markerHeight:8, markerUnits:"userSpaceOnUse", orient:"auto" });
      tip.append(svgElement("path",{d:"M 0 0 L 10 5 L 0 10 z",class:"kfd-arrowhead"}));
      defs.append(tip);
      svg.replaceChildren(svgElement("title",{id:prefix+"-svgtitle"},spec.title),
        svgElement("desc",{id:prefix+"-svgdesc"},spec.caption),defs);
      for (const lane of layout.lanes) {
        const label=labelGeometry(lane,layout.compact);
        label.lines.forEach((line,i)=>svg.append(svgElement("text",{x:label.x,y:label.y+i*12,"text-anchor":label.anchor,class:"kfd-lane-label"},line)));
      }
      const routes=routeDiagram(spec,layout);
      const labelBounds=Object.values(layout.nodes).map(n=>({x:n.x-3,y:n.y-3,w:n.w+6,h:n.h+6}));
      for (const lane of layout.lanes) labelBounds.push(labelGeometry(lane,layout.compact).box);
      const allSegments=routes.flatMap(route=>segmentList(route.points));
      const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
      const crosses=(seg,b)=>seg.h
        ? seg.a[1]>=b.y-2&&seg.a[1]<=b.y+b.h+2&&Math.max(seg.a[0],seg.b[0])>=b.x-2&&Math.min(seg.a[0],seg.b[0])<=b.x+b.w+2
        : seg.a[0]>=b.x-2&&seg.a[0]<=b.x+b.w+2&&Math.max(seg.a[1],seg.b[1])>=b.y-2&&Math.min(seg.a[1],seg.b[1])<=b.y+b.h+2;
      notes.replaceChildren();
      const annotations=[];
      spec.edges.forEach((edge,i)=>{
        const route=routes[i], group=svgElement("g", {class:"kfd-edge-group"});
        const currentSegments=segmentList(route.points);
        const bridges=[];
        for(const prior of routes.slice(0,i))for(const a of currentSegments)for(const b of segmentList(prior.points)){
          if(a.h===b.h)continue;
          const h=a.h?a:b,v=a.h?b:a,x=v.a[0],y=h.a[1];
          if(x<=Math.min(h.a[0],h.b[0])+4||x>=Math.max(h.a[0],h.b[0])-4||y<=Math.min(v.a[1],v.b[1])+4||y>=Math.max(v.a[1],v.b[1])-4)continue;
          bridges.push(a.h?"M "+(x-4)+" "+y+" L "+(x+4)+" "+y:"M "+x+" "+(y-4)+" L "+x+" "+(y+4));
        }
        if(bridges.length)group.append(svgElement("path",{d:bridges.join(" "),class:"kfd-crossing-gap","aria-hidden":"true"}));
        const path=svgElement("path",{d:route.d,class:"kfd-edge kfd-"+(edge.kind||"normal"),"data-from":edge.from,"data-to":edge.to,"marker-end":"url(#"+marker+")"});
        group.append(path);
        if (edge.label) {
          path.append(svgElement("title", {}, edge.label));
          const ctx = document.createElement("canvas").getContext("2d");
          if (ctx) ctx.font = "600 10px Arial, sans-serif";
          const measure=t=>ctx?ctx.measureText(t).width:t.length*6.2;
          const lines=wrap(edge.label, Math.min(110, width*.38),10,true);
          const w=Math.ceil(Math.max(...lines.map(measure)))+6, h=lines.length*12+4;
          const candidates=[];
          for (const seg of currentSegments) {
            const [x,y]=[(seg.a[0]+seg.b[0])/2,(seg.a[1]+seg.b[1])/2];
            const length=Math.abs(seg.a[0]-seg.b[0])+Math.abs(seg.a[1]-seg.b[1]);
            if(seg.h&&length>=w+8) candidates.push({x:x-w/2,y:y-h-5,w,h},{x:x-w/2,y:y+5,w,h});
            if(!seg.h&&length>=h+10) candidates.push({x:x+5,y:y-h/2,w,h},{x:x-w-5,y:y-h/2,w,h});
          }
          const box=candidates.find(b=>b.x>=5&&b.y>=5&&b.x+b.w<=layout.width-5&&b.y+b.h<=layout.height-5
            &&!labelBounds.some(r=>overlaps(b,r))&&!allSegments.some(seg=>crosses(seg,b)));
          if (box) {
            labelBounds.push(box);
            const label=svgElement("g",{class:"kfd-edge-label","aria-hidden":"true","data-edge-label":edge.label});
            lines.forEach((line,i)=>label.append(svgElement("text",{x:box.x+box.w/2,y:box.y+11+i*12,"text-anchor":"middle"},line)));
            annotations.push(label);
          } else {
            const note=element("li", "kfd-connector-note");
            note.dataset.edgeLabel=edge.label;
            note.append(element("strong", "", edge.label),element("span", "", named[edge.from].label+" → "+named[edge.to].label));
            notes.append(note);
          }
        }
        svg.append(group);
      });
      notes.hidden=!notes.childElementCount;
      svg.append(...annotations);
      for (const [id,n] of Object.entries(layout.nodes)) {
        const g=svgElement("g",{class:"kfd-node kfd-tone-"+(n.node.tone||"process"),"data-node":id});
        g.append(svgElement("rect",{x:n.x,y:n.y,width:n.w,height:n.h,rx:11}));
        let y=n.y+20;
        for(const line of n.label){g.append(svgElement("text",{x:n.x+n.w/2,y,"text-anchor":"middle",class:"kfd-node-label"},line)); y+=16;}
        if(n.detail.length)y+=5;
        for(const line of n.detail){g.append(svgElement("text",{x:n.x+n.w/2,y,"text-anchor":"middle",class:"kfd-node-detail"},line));y+=15;}
        svg.append(g);
      }
      observeNodes();
    }
    figure.stopAnimation=()=>{for(const el of svg.querySelectorAll(".kfd-enter"))el.classList.remove("kfd-enter");};
    figure.disposeDiagram=()=>{
      destroyed=true;observer?.disconnect();resizeObserver?.disconnect();nodeObserver?.disconnect();
    };
    if(typeof ResizeObserver==="function"){
      resizeObserver=new ResizeObserver(()=>draw());
      resizeObserver.observe(viewport);
    } else if (typeof requestAnimationFrame==="function") requestAnimationFrame(draw);
    if(typeof IntersectionObserver==="function"){
      observer=new IntersectionObserver(entries=>{
        for(const entry of entries) {
          if(entry.isIntersecting){draw();}
        }
      }, {threshold:.1});
      observer.observe(figure);
    }
    requestAnimationFrame(draw);
    return figure;
  }
  window.knowledgeFlowDiagrams = { register, render, validate, getSpec:(course,key)=>registry[course]?.[key]||null, staticEntries:course=>(window.knowledgeSupplementalCourseCatalog||[]).filter(entry=>!course||entry.id===course).flatMap(entry=>entry.chapters.map(chapter=>({course:entry.id,id:chapter.id,...chapter.diagram}))) };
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
