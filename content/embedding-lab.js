(() => {
  const sections = {
    "llm-architecture":"llm-architecture-chapter-0-4",
    "rag-systems":"rag-systems-chapter-2-0",
    "data-engineering":"data-engineering-chapter-3-5",
    "ai-libraries":"ai-libraries-chapter-4-0"
  };
  const docs = [
    {name:"Solar panels",vector:[.85,.52],label:[-70,20]},
    {name:"Clean energy",vector:[.75,.60],label:[-87,-9]},
    {name:"City buses",vector:[.22,.92],label:[9,-5]}
  ];
  const queries = {"Solar energy":[.82,.55],"City travel":[.18,.96]};
  const similarity = (a,b) => a.reduce((sum,x,i)=>sum+x*b[i],0)/(Math.hypot(...a)*Math.hypot(...b));
  const point = v => [30+240*v[0],260-240*v[1]];
  const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node;};
  const ns="http://www.w3.org/2000/svg";
  const svgEl=(tag,attrs,text)=>{const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));if(text)node.textContent=text;return node;};
  function render(){
    const box=el("section","embedding-lab");box.lang="en";box.setAttribute("aria-label","Semantic similarity example");
    box.append(el("p","embedding-lab-title","How close are these vectors?"),
      el("p","embedding-lab-intro","Choose a query. Compare the cosine similarity of the three document vectors. This simplified 2D exercise uses synthetic numbers, not outputs from a trained embedding model."));
    const grid=el("div","embedding-lab-grid"),left=el("div"),controls=el("div","embedding-lab-controls"),results=el("div","embedding-lab-results");
    results.setAttribute("aria-live","polite");left.append(controls,results);
    const plot=svgEl("svg",{class:"embedding-lab-plot",viewBox:"0 0 300 300",role:"img","aria-label":"Two-dimensional synthetic embedding coordinates"});
    plot.append(svgEl("rect",{x:30,y:20,width:240,height:240,fill:"#fafcfb",rx:3}));
    for(let i=0;i<=6;i++){const v=30+i*40,u=20+i*40;plot.append(svgEl("path",{d:"M"+v+" 20V260 M30 "+u+"H270",stroke:"#e8eee9",fill:"none"}))}
    plot.append(svgEl("path",{d:"M30 20V260H270",fill:"none",stroke:"#9caf9f","stroke-width":1.4}),svgEl("text",{x:155,y:286,"text-anchor":"middle"},"Dimension 1"),svgEl("text",{transform:"translate(12 155) rotate(-90)","text-anchor":"middle"},"Dimension 2"));
    const points=svgEl("g",{});plot.append(points);grid.append(left,plot);box.append(grid);
    const note=el("p","embedding-lab-note","Cosine similarity = dot product divided by both vector lengths. The nearest direction ranks highest. A real retriever embeds the query and documents into compatible spaces; these scores alone do not prove that a retrieved answer is correct.");
    box.append(note);
    const buttons=[];
    function draw(name){
      const query=queries[name],ranked=[...docs].sort((a,b)=>similarity(query,b.vector)-similarity(query,a.vector));
      results.replaceChildren();
      for(const doc of ranked){
        const score=similarity(query,doc.vector),row=el("div","embedding-lab-result");
        row.append(el("span","",doc.name),el("strong","",score.toFixed(3)));
        const meter=el("div","embedding-lab-meter"),fill=el("span");fill.style.width=(score*100)+"%";meter.setAttribute("aria-hidden","true");meter.append(fill);results.append(row,meter);
      }
      const [qx,qy]=point(query),[nx,ny]=point(ranked[0].vector);
      points.replaceChildren(svgEl("path",{d:`M${qx} ${qy}L${nx} ${ny}`,stroke:"#4a9970","stroke-width":2,"stroke-dasharray":"4 3",fill:"none"}));
      for(const doc of docs){const [x,y]=point(doc.vector);points.append(svgEl("circle",{cx:x,cy:y,r:5,fill:"#8eae9a",stroke:"#fff","stroke-width":1.5}),svgEl("text",{x:x+doc.label[0],y:y+doc.label[1]},doc.name))}
      points.append(svgEl("circle",{cx:qx,cy:qy,r:7,fill:"#4578c3",stroke:"#fff","stroke-width":2}),svgEl("text",{x:qx+(name==="City travel"?-25:9),y:qy+(name==="City travel"?25:-12),"font-weight":650},"Query"));
      for(const button of buttons)button.setAttribute("aria-pressed",String(button.textContent===name));
    }
    for(const name of Object.keys(queries)){const button=el("button","",name);button.type="button";button.addEventListener("click",()=>draw(name));buttons.push(button);controls.append(button)}
    draw("Solar energy");return box;
  }
  window.appendKnowledgeEmbeddingLab=(panel,course,language)=>{
    if(language!=="en"||!sections[course])return;
    const heading=document.getElementById(sections[course]);if(!heading||!panel.contains(heading))return;
    let next=heading.nextElementSibling;
    while(next&&!/^H[12]$/.test(next.tagName))next=next.nextElementSibling;
    panel.insertBefore(render(),next);
  };
})();
