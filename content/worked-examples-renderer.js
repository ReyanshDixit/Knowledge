(function(){
 const ns="http://www.w3.org/2000/svg";
 const colors=["#376aab","#147a79","#7955a5","#346b56"];
 function svgNode(tag,attrs={},value){
  const el=document.createElementNS(ns,tag);
  for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val);
  if(value!==undefined)el.textContent=value;
  return el;
 }
 function html(tag,value){
  const el=document.createElement(tag);if(value!==undefined)el.textContent=value;return el;
 }
 function path(d){return svgNode("path",{d,fill:"none","stroke-linecap":"round","stroke-linejoin":"round","stroke-width":"1.7"})}
 function drawIcon(name,x,y,color){
  const g=svgNode("g",{transform:"translate("+x+" "+y+")",stroke:color});
  const n=name.toLowerCase();
  if(/data|document|records|event|raw|batch|example|source|token|input/.test(n)){
   g.append(svgNode("rect",{x:-9,y:-11,width:14,height:18,rx:2,fill:"white","stroke-width":1.7}),svgNode("rect",{x:-5,y:-7,width:14,height:18,rx:2,fill:"white","stroke-width":1.7}),path("M-1-2H5M-1 2H5M-1 6H3"));
  }else if(/index|storage|cache|retrieve|lookup|database/.test(n)){
   g.append(svgNode("ellipse",{cx:0,cy:-7,rx:10,ry:4,fill:"white","stroke-width":1.7}),path("M-10-7V7C-10 12 10 12 10 7V-7M-10 0C-10 5 10 5 10 0"));
  }else if(/model|train|compute|predict|learned|logit|optimizer|gradient|embedding|state/.test(n)){
   g.append(svgNode("rect",{x:-8,y:-8,width:16,height:16,rx:3,fill:"white","stroke-width":1.7}),svgNode("circle",{cx:0,cy:0,r:3,fill:color,stroke:"none"}),path("M-4-12V-8M4-12V-8M-4 8V12M4 8V12M-12-4H-8M-12 4H-8M8-4H12M8 4H12"));
  }else if(/answer|validate|check|evaluate|evaluation|test|measure|feedback|monitor|verify|goal|stop|release/.test(n)){
   g.append(svgNode("circle",{cx:0,cy:0,r:10,fill:"white","stroke-width":1.7}),path("M-5 0L-1 4L6-4"));
  }else{
   g.append(svgNode("rect",{x:-10,y:-10,width:20,height:20,rx:4,fill:"white","stroke-width":1.7}),path("M-5-1H5M-5 4H2"),svgNode("circle",{cx:-5,cy:-5,r:1.2,fill:color,stroke:"none"}));
  }
  return g;
 }
 function splitLabel(value){
  if(value.length<=20)return [value];
  const words=value.split(" "),lines=[""];
  for(const word of words){const last=lines.length-1;if(lines[last]&&(lines[last]+" "+word).length>19)lines.push(word);else lines[last]+=(lines[last]?" ":"")+word}
  return lines.slice(0,2);
 }
 function makeDiagram(id,steps){
  const figure=html("figure");figure.className="worked-diagram";
  const svg=svgNode("svg",{viewBox:"0 0 360 216",role:"img","aria-labelledby":id+"-diagram-title"});
  svg.append(svgNode("title",{id:id+"-diagram-title"},steps.join(" → ")));
  const arrowId=id+"-worked-arrow",defs=svgNode("defs"),marker=svgNode("marker",{id:arrowId,markerWidth:7,markerHeight:7,refX:6,refY:3.5,orient:"auto",markerUnits:"strokeWidth"});
  marker.append(svgNode("path",{d:"M0 0L7 3.5L0 7Z",fill:"#66788b"}));defs.append(marker);svg.append(defs);
  const positions=[[9,8],[203,8],[203,132],[9,132]];
  for(const [x,y,w,h] of [[160,47,200,47],[277,87,277,129],[200,171,160,171]])svg.append(svgNode("path",{d:"M"+x+" "+y+"L"+w+" "+h,stroke:"#66788b","stroke-width":1.7,fill:"none","marker-end":"url(#"+arrowId+")"}));
  steps.forEach((step,i)=>{
   const [x,y]=positions[i],color=colors[i],g=svgNode("g");
   g.append(svgNode("rect",{x,y,width:148,height:76,rx:12,fill:"#ffffff",stroke:"#d8dfe8","stroke-width":1.1}),drawIcon(step,x+74,y+24,color));
   const lines=splitLabel(step);
   lines.forEach((line,j)=>g.append(svgNode("text",{x:x+74,y:y+51+j*13,"text-anchor":"middle",fill:"#1c2d42","font-size":11.7,"font-weight":"600"},line)));
   svg.append(g);
  });
  figure.append(svg);return figure;
 }
 window.appendKnowledgeWorkedExamples=function(panel,id,code){
  if(code!=="en")return;
  const content=window.knowledgeWorkedExamples?.[id];
  if(!content)return;
  const section=html("section");section.className="worked-examples";section.lang="en";section.dir="ltr";
  section.dataset.workedExamples=id;
  const title=html("h1","Worked examples");title.id=id+"-worked-examples";title.tabIndex=-1;section.setAttribute("aria-labelledby",title.id);section.append(title);
  section.append(makeDiagram(id,content.flow));
  content.sections.forEach((lesson,i)=>{
   const h=html("h2",lesson.title);h.id=id+"-worked-example-"+(i+1);h.tabIndex=-1;section.append(h);
   lesson.paragraphs.forEach(value=>section.append(html("p",value)));
   const box=html("pre"),code=html("code",lesson.example);box.append(code);section.append(box);
   const sources=html("p");sources.className="worked-sources";
   lesson.links.forEach(([name,url],j)=>{
    try{const u=new URL(url);if(u.protocol!=="https:")return;
     const link=html("a",name);link.href=u.href;link.target="_blank";link.rel="noopener noreferrer";link.className="source-link";
     if(j)sources.append(document.createTextNode(" · "));sources.append(link);
    }catch{}
   });
   section.append(sources);
  });
  panel.append(section);
 };
})();
