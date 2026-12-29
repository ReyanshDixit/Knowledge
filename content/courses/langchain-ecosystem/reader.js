(() => {
  "use strict";
  const byId=id=>document.getElementById(id);
  const q=new URLSearchParams(location.search);
  const labels={
    en:{chapters:"Chapters",search:"Search chapters",close:"Close chapters",lab:"Practical lab",quick:"Mobile quick-start",expected:"Expected output",diagram:"Diagram source and text view",text:"Text diagram",reference:"References",previous:"Previous",next:"Next",download:"Download Python script",assessment:"Quiz, lab rubric and capstone",capstone:"Download capstone",mock:"The browser shell runs the offline mock. Optional native framework/SDK modes are not supported in the browser shell; follow the command in the quick-start on native Python.",error:"The course could not be loaded. Please reopen the page."},
    "hi-Latn":{chapters:"Chapters",search:"Chapters search karo",close:"Chapters band karo",lab:"Practical lab",quick:"Mobile quick-start",expected:"Expected output",diagram:"Diagram source aur text view",text:"Text diagram",reference:"References",previous:"Previous",next:"Next",download:"Python script download karo",assessment:"Quiz, lab rubric aur capstone",capstone:"Capstone download karo",mock:"Browser shell offline mock run karta hai. Optional native framework/SDK mode browser mein supported nahi hai; native Python par quick-start command use karo.",error:"Course load nahi hua. Page dobara kholo."}
  };
  const pref=(()=>{try{return localStorage.getItem("knowledge.langchain.locale")}catch{return null}})();
  let locale=labels[q.get("lang")]?q.get("lang"):labels[pref]?pref:"en";
  let active=Number(q.get("chapter")||location.hash.replace("#chapter-",""))||1,manifest,source,pack;
  const node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
  const safeSources=items=>items.map(([label,url])=>{const u=new URL(url);if(u.protocol!=="https:")throw Error("Invalid source");const li=node("li"),a=node("a",label);a.href=u.href;a.rel="noopener noreferrer";li.append(a);return li});
  async function loadJSON(path,hash){
    const response=await fetch(path,{cache:"no-store"});if(!response.ok)throw Error("Course unavailable");
    const raw=await response.arrayBuffer();
    if(hash&&crypto.subtle){
      const actual=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",raw)),b=>b.toString(16).padStart(2,"0")).join("");
      if(actual!==hash)throw Error("Course checksum mismatch");
    }
    return JSON.parse(new TextDecoder().decode(raw));
  }
  function renderList(){
    const s=byId("search").value.trim().toLocaleLowerCase();
    const list=manifest.chapters.filter(c=>(c.title.en+" "+c.title["hi-Latn"]).toLocaleLowerCase().includes(s));
    byId("chapterLinks").replaceChildren(...list.map(c=>{const li=node("li"),button=node("button",c.number+". "+c.title[locale]);if(c.number===active)button.setAttribute("aria-current","page");button.onclick=()=>{byId("chapterList").close();render(c.number,true)};li.append(button);return li}));
  }
  function localize(){
    const l=labels[locale];
    document.documentElement.lang=locale;
    byId("lang").value=locale;
    for(const [id,key] of Object.entries({contents:"chapters",chapterListTitle:"chapters",labTitle:"lab",quickTitle:"quick",expectedTitle:"expected",diagramSource:"diagram",diagramTextLabel:"text",references:"reference",prev:"previous",next:"next",download:"download",assessment:"assessment",capstone:"capstone",mockNotice:"mock"}))byId(id).textContent=l[key];
    byId("search").placeholder=l.search;byId("search").setAttribute("aria-label",l.search);byId("close").setAttribute("aria-label",l.close);
  }
  let renderGeneration=0;
  async function render(n,focus=false){
    if(n<1||n>manifest.chapters.length)return;
    const generation=++renderGeneration;
    active=n;localize();const chapter=manifest.chapters[n-1], data=locale==="en"?source:pack;
    const section=data.parts.flatMap(p=>p.sections)[n-1], lab=source.labs[n-1], localLab=data.labs[n-1];
    if(section.chapter_id!==chapter.id||localLab.id!==lab.id)throw Error("Course alignment mismatch");
    byId("title").textContent=section.title;
    document.title=chapter.title[locale]+" | LangChain Ecosystem";
    byId("lesson").replaceChildren(...section.paragraphs.map(p=>node("p",p)));
    byId("diagramImageLink").href=chapter.diagram;byId("diagram").src=chapter.diagram;byId("diagram").alt=chapter.title[locale]+" — "+labels[locale].diagram;
    byId("diagramSource").href=chapter.diagram_source;
    byId("diagramText").textContent="";
    const textPath=chapter.diagram_source.replace(/\.md$/,".txt");
    fetch(textPath).then(r=>r.ok?r.text():"").then(text=>{if(generation===renderGeneration)byId("diagramText").textContent=text}).catch(()=>{});
    byId("goal").textContent=localLab.explain[0];byId("install").textContent=locale==="en"?"Install Python 3.10+; no pip packages required for the default mock. In Colab open the file or use %run; in Pydroid open the file and Run; Termux: pkg install python; Replit: choose Python and import the file.":"Python 3.10+ install karo; default mock ke liye pip package nahi chahiye. Colab mein file open ya %run; Pydroid mein file open aur Run; Termux: pkg install python; Replit mein Python choose karke file import karo.";
    byId("command").textContent="python "+lab.path+"\nColab: %run "+lab.path;
    byId("expected").textContent=lab.expected;
    byId("optional").textContent=lab.optional_command?localLab.explain.at(-1):"";
    byId("download").href=lab.path;
    byId("sources").replaceChildren(...safeSources(section.sources));
    const shell=byId("shell");shell.disposeShell?.();shell.replaceChildren();
    window.mountKnowledgeShell(shell,{language:"python",code:lab.code});
    byId("prev").disabled=n===1;byId("next").disabled=n===manifest.chapters.length;
    const params=new URLSearchParams({lang:locale,chapter:String(n)});history.replaceState(null,"","?"+params);
    try{localStorage.setItem("knowledge.langchain.locale",locale)}catch{}
    byId("chapter").hidden=false;byId("loading").hidden=true;
    if(focus){byId("title").focus({preventScroll:true});window.scrollTo({top:0,behavior:"auto"})}
  }
  async function init(){
    localize();
    manifest=await loadJSON("manifest.json");
    if(manifest.id!=="langchain-ecosystem"||manifest.chapters.length!==28||!manifest.ready.includes(locale))throw Error("Invalid course");
    source=await loadJSON(manifest.source_path,manifest.source_sha256);
    pack=await loadJSON(manifest.translation_path["hi-Latn"],manifest.hashes[manifest.translation_path["hi-Latn"]]);
    if(pack.source_sha256!==manifest.source_sha256||pack.target!=="hi-Latn")throw Error("Stale language pack");
    if(active<1||active>manifest.chapters.length)active=1;
    byId("lang").onchange=()=>{locale=byId("lang").value;render(active)};
    byId("contents").onclick=()=>{byId("search").value="";renderList();byId("chapterList").showModal()};
    byId("close").onclick=()=>byId("chapterList").close();
    byId("search").oninput=renderList;
    byId("prev").onclick=()=>render(active-1,true);byId("next").onclick=()=>render(active+1,true);
    await render(active);
  }
  init().catch(()=>{byId("loading").textContent=labels[locale].error});
})();
