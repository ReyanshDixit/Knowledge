(()=>{
"use strict";
const m=window.KnowledgeFoundationLLM,$=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;};
function table(columns,rows){
 const outer=el("table",undefined,"lab-table"),head=el("thead"),header=el("tr"),body=el("tbody");
 columns.forEach(label=>{const th=el("th",label);th.scope="col";header.append(th);});head.append(header);
 for(const values of rows){const tr=el("tr");for(const value of values)tr.append(el("td",String(value)));body.append(tr);}
 outer.append(head,body);return outer;
}
if(document.body.dataset.lab==="graph"){
 const algo=$("algorithm"),heuristic=$("heuristic"),scenario=$("scenario");
 const pos={S:[29,110],A:[153,30],B:[104,110],C:[226,110],D:[153,190],G:[311,110]};
 const svg=(tag,attrs,text)=>{const node=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));if(text!==undefined)node.textContent=text;return node;};
 function draw(path=[],expanded=[]){
  const selectedEdges=new Set(path.slice(1).map((node,i)=>path[i]+node));
  $("graph-edges").replaceChildren(...m.getEdges(scenario.value).flatMap(([a,b,cost])=>{
   const [x1,y1]=pos[a],[x2,y2]=pos[b],dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,active=selectedEdges.has(a+b);
   return [svg("line",{x1:x1+ux*16,y1:y1+uy*16,x2:x2-ux*18,y2:y2-uy*18,class:active?"graph-svg-line graph-svg-path":"graph-svg-line","marker-end":active?"url(#path-arrow)":"url(#arrow)"}),svg("text",{x:(x1+x2)/2-uy*11,y:(y1+y2)/2+ux*11,class:"graph-svg-label"},cost)];
  }));
  $("graph-nodes").replaceChildren(...m.nodes.flatMap(node=>{
   const [x,y]=pos[node],selected=path.includes(node),visited=expanded.includes(node);
   return [svg("circle",{cx:x,cy:y,r:15,class:"graph-svg-node"+(selected?" graph-svg-selected":visited?" graph-svg-visited":"")}),svg("text",{x,y,class:"graph-svg-text"+(selected?" selected":"")},node)];
  }));
  $("route-graph").setAttribute("aria-label","Directed graph: "+m.getEdges(scenario.value).map(([a,b,cost])=>a+" to "+b+" cost "+cost).join("; ")+(path.length?". Returned path "+path.join(", "):""));
  $("edge-list").replaceChildren(table(["From","To","Cost"],m.getEdges(scenario.value)));
 }
 function update(){
  heuristic.disabled=algo.value!=="astar";
  const descriptions={bfs:"BFS uses a first-in, first-out queue and expands by number of hops. It ignores weights when choosing the next node.",ucs:"Uniform-cost search chooses the smallest accumulated cost g(n). With non-negative edge costs it finds a cheapest path.",astar:"A* chooses the smallest estimated total cost g(n) + h(n). "+({zero:"A zero heuristic reduces it to uniform-cost search.",admissible:"The selected estimates never overstate the remaining cost.",biased:"These deliberately inflated estimates may return a non-optimal path."}[heuristic.value])};
  $("algorithm-help").textContent=descriptions[algo.value];
  $("algorithm-help").classList.toggle("lab-invalid",algo.value==="astar"&&heuristic.value==="biased");
  $("heuristic-table").replaceChildren(table(["Node","Zero","Admissible","Overestimate"],m.nodes.map(node=>[node,m.heuristics.zero[node],m.heuristics.admissible[node],m.heuristics.biased[node]])));
  $("results").hidden=true;$("results-empty").hidden=false;
  $("status").textContent="Ready to run the selected search.";draw();
 }
 [algo,heuristic,scenario].forEach(input=>input.addEventListener("change",update));
 $("reset").addEventListener("click",()=>{algo.value="bfs";heuristic.value="admissible";scenario.value="normal";update();});
 $("run").addEventListener("click",()=>{
  const options={algorithm:algo.value,heuristic:heuristic.value,scenario:scenario.value},r=m.graphSearch(options);
  const all=["bfs","ucs","astar"].map(algorithm=>[algorithm,m.graphSearch({...options,algorithm})]),cheapest=all[1][1];
  $("path").textContent=r.path.length?r.path.join(" → "):"No route found";
  $("cost").textContent=r.cost??"—";$("hops").textContent=r.hops??"—";$("expanded").textContent=r.expansions.length;
  const note=$("result-note"),suboptimal=r.cost!==null&&r.cost>cheapest.cost;
  note.classList.toggle("lab-invalid",suboptimal);
  note.textContent=r.cost===null?"The frontier became empty before reaching G. The algorithm correctly reports that the goal is unreachable.":suboptimal?"The returned route costs "+r.cost+", but uniform-cost search finds cost "+cheapest.cost+". "+(algo.value==="bfs"?"Fewer hops is not the same as lower total cost.":"An overestimate led A* to pop the goal before considering a cheaper route."):"The returned cost "+r.cost+" matches the cheapest path for this scenario. Compare expansion counts to see how the heuristic changes work.";
  $("expansion-order").textContent=r.expansions.join(" → ");
  $("trace-table").replaceChildren(table(["Step","Node","g(n)","h(n)","Priority"],r.trace.map((row,i)=>[i+1,row.node,row.cost,row.h,row.priority])));
  const names={bfs:"BFS",ucs:"Uniform-cost",astar:"A*"};
  $("comparison").replaceChildren(table(["Method","Cost","Hops","Expanded"],all.map(([key,result])=>[names[key],result.cost??"No path",result.hops??"—",result.expansions.length])));
  draw(r.path,r.expansions);$("results").hidden=false;$("results-empty").hidden=true;
  $("status").textContent=r.path.length?"Search complete: cost "+r.cost+", "+r.expansions.length+" expanded nodes.":"Search complete: no route.";
 });
 update();
}else{
 const text=$("text"),query=$("query"),q=$("q-weight"),k=$("k-weight"),v=$("v-weight"),temperature=$("temperature"),causal=$("causal");
 const controls=[q,k,v,temperature];
 const vector=values=>"["+values.map(x=>x.toFixed(3)).join(", ")+"]";
 $("vocab-table").replaceChildren(table(["Token ID","Word","Toy vector"],m.words.map((word,id)=>[id,word,vector(m.vectors[id])])));
 function removeResults(message){
  $("results").hidden=true;["projection-table","score-table","prob-bars"].forEach(id=>$(id).replaceChildren());
  $("attention-status").textContent=message;
 }
 function render(){
  try{
   const tokens=m.tokenize(text.value);text.removeAttribute("aria-invalid");$("token-error").textContent="";
   const index=Math.min(Number(query.value)||0,tokens.length-1);
   query.replaceChildren(...tokens.map(token=>{const option=el("option",(token.position+1)+": "+token.token);option.value=token.position;return option;}));query.value=String(index);
   $("tokens").replaceChildren(...tokens.map(token=>{
    const node=el("div",undefined,"token"+(token.known?"":" unknown"));
    node.append(el("strong",token.token),el("small","ID "+token.id+(token.known?"":" · [UNK]")));return node;
   }));
  }catch(error){
   text.setAttribute("aria-invalid","true");$("token-error").textContent=error.message;
   query.replaceChildren();$("tokens").replaceChildren();removeResults("Enter valid text to compute attention.");return;
  }
  try{
   if(controls.some(input=>!input.validity.valid))throw Error("Use weights from 0 to 3 and a temperature from 0.25 to 2.");
   const result=m.attention({text:text.value,position:Number(query.value),qWeight:Number(q.value),kWeight:Number(k.value),vWeight:Number(v.value),temperature:Number(temperature.value),causal:causal.checked});
   $("projection-table").replaceChildren(table(["Token","Q","K","V"],result.rows.map(row=>[(row.position+1)+": "+row.token,vector(row.Q),vector(row.K),vector(row.V)])));
   $("prob-sum").textContent=result.probabilitySum.toFixed(3);$("attention-output").textContent=vector(result.output);
   $("query-vector").textContent="Selected query: "+result.queryToken+" · Q = "+vector(result.query);
   $("score-table").replaceChildren(table(["Key token","Q·K","Scaled score","Probability","Weighted V"],result.rows.map(row=>[(row.position+1)+": "+row.token,row.raw.toFixed(3),row.masked?"Masked (−∞)":row.score.toFixed(3),row.prob.toFixed(3),vector(row.contribution)])));
   $("prob-bars").replaceChildren(...result.rows.map(row=>{
    const item=el("div",undefined,"prob-row"+(row.masked?" masked-row":""));
    const meter=el("div",undefined,"prob-meter"),fill=el("span");
    meter.setAttribute("aria-hidden","true");fill.style.width=(100*row.prob)+"%";meter.append(fill);
    item.append(el("span",(row.position+1)+": "+row.token+(row.masked?" (future token masked)":"")),el("strong",(100*row.prob).toFixed(1)+"%"),meter);return item;
   }));
   $("result-note").textContent=causal.checked?"Future positions have exactly zero probability because the mask is applied before softmax. Unmasked weights sum to one. The output is a weighted mixture of V vectors, not a generated token.":"Mask is disabled: every key may contribute, including future positions. Probability weights still sum to one. This operation alone does not generate text.";
   $("attention-status").textContent="Computed attention for position "+(Number(query.value)+1)+": "+result.queryToken+". Probability sum "+result.probabilitySum.toFixed(3)+".";
   $("results").hidden=false;
  }catch(error){removeResults(error.message);}
 }
 function reset(){
  text.value=m.defaults.text;q.value=m.defaults.qWeight;k.value=m.defaults.kWeight;v.value=m.defaults.vWeight;temperature.value=m.defaults.temperature;causal.checked=m.defaults.causal;
  query.replaceChildren(...m.tokenize(text.value).map(token=>{const option=el("option",token.token);option.value=token.position;return option;}));query.value=String(m.defaults.position);render();
 }
 [text,...controls].forEach(input=>input.addEventListener("input",render));
 [query,causal].forEach(input=>input.addEventListener("change",render));
 $("sample").addEventListener("click",()=>{text.value=m.defaults.text;render();});
 $("clear").addEventListener("click",()=>{text.value="";render();text.focus();});
 $("reset").addEventListener("click",reset);
 reset();
}
})();
