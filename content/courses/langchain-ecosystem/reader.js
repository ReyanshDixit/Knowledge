(() => {
  "use strict";
  const byId=id=>document.getElementById(id);
  const q=new URLSearchParams(location.search);
  const labels={
    en:{chapters:"Chapters",search:"Search chapters",close:"Close chapters",lab:"Practical lab",quick:"Mobile quick-start",expected:"Expected output",diagram:"Diagram source and text view",text:"Text diagram",reference:"References",previous:"Previous",next:"Next",download:"Download Python script",assessment:"Quiz, lab rubric and capstone",capstone:"Download capstone",mock:"The browser shell runs the offline mock. Optional native framework/SDK modes are not supported in the browser shell; follow the command in the quick-start on native Python.",error:"The course could not be loaded. Please reopen the page."},
    "hi-Latn":{chapters:"Chapters",search:"Chapters search karo",close:"Chapters band karo",lab:"Practical lab",quick:"Mobile quick-start",expected:"Expected output",diagram:"Diagram source aur text view",text:"Text diagram",reference:"References",previous:"Previous",next:"Next",download:"Python script download karo",assessment:"Quiz, lab rubric aur capstone",capstone:"Capstone download karo",mock:"Browser shell offline mock run karta hai. Optional native framework/SDK mode browser mein supported nahi hai; native Python par quick-start command use karo.",error:"Course load nahi hua. Page dobara kholo."}
  };
  const courseId=document.documentElement.dataset.course||"langchain-ecosystem",localeKey=courseId==="langchain-ecosystem"?"knowledge.langchain.locale":"knowledge."+courseId+".locale";
  const pref=(()=>{try{return localStorage.getItem(localeKey)}catch{return null}})();
  let locale=labels[q.get("lang")]?q.get("lang"):labels[pref]?pref:"en";
  const progressKey="knowledge.reading-progress.v1";
  const readProgress=()=>{try{const value=JSON.parse(localStorage.getItem(progressKey)||"{}");return value&&typeof value==="object"&&!Array.isArray(value)?value:{}}catch{return {}}};
  const prior=readProgress()[courseId]||{};
  const explicit=q.has("chapter")||/^#chapter-\d+$/.test(location.hash);
  const chapterProgress=Object.fromEntries(Object.entries(prior.chapters||{}).filter(([k,v])=>/^(?:[1-9]|1[0-9]|2[0-8])$/.test(k)&&Number.isFinite(v)).map(([k,v])=>[k,Math.min(1,Math.max(0,v))]));
  let active=Number(q.get("chapter")||location.hash.replace("#chapter-",""))||(!explicit&&Number(prior.chapter))||1,manifest,source,pack,catalogEntry;
  let readingIntent=false,readingFrame=0;
  const fraction=()=>Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
  const writeProgress=(recordScroll=false)=>{
    if(!manifest||byId("chapter").hidden)return;
    if(recordScroll)chapterProgress[active]=Math.max(chapterProgress[active]||0,fraction());
    const data=readProgress(),percent=Math.min(100,Math.floor(Object.entries(chapterProgress).filter(([key])=>Number(key)<=manifest.chapters.length).reduce((sum,[,value])=>sum+value,0)/manifest.chapters.length*100));
    data[courseId]={percent,chapter:active,y:Math.max(0,scrollY),chapters:chapterProgress};
    try{localStorage.setItem(progressKey,JSON.stringify(data))}catch{}
  };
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
    const allowed=new Set(catalogEntry.chapters.filter(c=>[c.title,...Object.values(c.titles),...c.aliases].some(name=>name.toLocaleLowerCase().includes(s))).map(c=>c.id));
    byId("chapterLinks").replaceChildren(...chapterGroups(true,allowed));
  }
  function chapterButton(c,mobile){
    const li=node("li"),button=node("button",c.title[locale]);
    button.type="button";
    button.dataset.chapterId=c.id;
    if(c.number===active)button.setAttribute("aria-current","page");
    button.onclick=()=>{if(mobile)byId("chapterList").close();render(c.number,true)};
    li.append(button);return li;
  }
  function chapterGroups(mobile,allowed=null){
    const nodes=[];
    for(const part of catalogEntry.parts){
      const chapters=manifest.chapters.filter(c=>part.chapters.includes(c.id)&&(!allowed||allowed.has(c.id)));
      if(!chapters.length)continue;
      const group=node("li",part.titles[locale]);group.className="chapter-part";group.dataset.part=String(part.number);nodes.push(group,...chapters.map(c=>chapterButton(c,mobile)));
    }
    return nodes;
  }
  function renderRelated(){
    const entry=catalogEntry.chapters[active-1];
    const refs=active===1?catalogEntry.prerequisites:[...entry.related,...catalogEntry.prerequisites.filter(p=>!entry.related.some(r=>r.course===p.course))];
    byId("relatedTitle").textContent=locale==="en"?"Prerequisites and related reading":"Prerequisites aur related reading";
    byId("relatedLinks").replaceChildren(...refs.map(ref=>{
      const li=node("li"),a=node("a",ref.title);
      a.href="../../../index.html#"+ref.anchor;a.dataset.course=ref.course;li.append(a);return li;
    }));
  }
  function revealActive(rail){
    const selected=rail.querySelector('[aria-current]');
    if(!selected||!rail.clientHeight)return;
    const a=selected.getBoundingClientRect(),r=rail.getBoundingClientRect();
    if(a.top<r.top)rail.scrollTop+=a.top-r.top;
    else if(a.bottom>r.bottom)rail.scrollTop+=a.bottom-r.bottom;
  }
  const sectionIds=["title","chapterDiagram","labTitle","quickTitle","expectedTitle","references"];
  function syncSections(){
    const links=byId("desktopSectionLinks").querySelectorAll("a");
    if(!links.length)return;
    let selected=sectionIds[0];
    const inset=Math.max(0,document.querySelector(".knowledge-header").getBoundingClientRect().height-(innerWidth<=820?56:64));
    for(const id of sectionIds){if(byId(id).getBoundingClientRect().top>96+inset)break;selected=id}
    for(const link of links){if(link.hash==="#"+selected)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current")}
    revealActive(byId("desktopSections"));
  }
  function renderDesktop(){
    const l=labels[locale],names=[manifest.chapters[active-1].title[locale],l.text,l.lab,l.quick,l.expected,l.reference];
    byId("desktopChapterLinks").replaceChildren(...chapterGroups(false));
    byId("desktopSectionLinks").replaceChildren(...sectionIds.map((id,i)=>{
      const li=node("li"),a=node("a",names[i]);a.href="#"+id;
      a.onclick=event=>{event.preventDefault();readingIntent=true;byId(id).scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})};
      li.append(a);return li;
    }));
    byId("desktopChapters").hidden=false;byId("desktopSections").hidden=false;
    requestAnimationFrame(()=>{revealActive(byId("desktopChapterLinks"));syncSections()});
  }
  function localize(){
    const l=labels[locale];
    document.documentElement.lang=locale;
    byId("lang").value=locale;
    for(const [id,key] of Object.entries({contents:"chapters",chapterListTitle:"chapters",labTitle:"lab",quickTitle:"quick",expectedTitle:"expected",diagramSource:"diagram",diagramTextLabel:"text",references:"reference",prev:"previous",next:"next",download:"download",assessment:"assessment",capstone:"capstone",mockNotice:"mock"}))byId(id).textContent=l[key];
    if(courseId==="evaluation-engineering")byId("assessment").href=locale==="hi-Latn"?"assessment-hi-Latn.md":"assessment.md";
    byId("search").placeholder=l.search;byId("search").setAttribute("aria-label",l.search);byId("close").setAttribute("aria-label",l.close);
  }
  let renderGeneration=0;
  async function render(n,focus=false){
    if(n<1||n>manifest.chapters.length)return;
    const generation=++renderGeneration;
    if(readingIntent)writeProgress(true);
    readingIntent=false;
    if(readingFrame){cancelAnimationFrame(readingFrame);readingFrame=0}
    active=n;localize();const chapter=manifest.chapters[n-1], data=locale==="en"?source:pack;
    byId("courseTitle").textContent=data.title;
    const section=data.parts.flatMap(p=>p.sections)[n-1], lab=source.labs[n-1], localLab=data.labs[n-1];
    byId("title").dataset.chapterId=chapter.id;
    if(section.chapter_id!==chapter.id||localLab.id!==lab.id)throw Error("Course alignment mismatch");
    const prefix=section.title.match(/^\d+\.\s*/);
    if(prefix){const hidden=node("span",prefix[0]);hidden.className="sr-only";byId("title").replaceChildren(hidden,document.createTextNode(section.title.slice(prefix[0].length)))}
    else byId("title").textContent=section.title;
    document.title=chapter.title[locale]+" | "+data.title;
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
    if(courseId!=="langchain-ecosystem")byId("mockNotice").textContent=locale==="en"?"The shell runs this deterministic synthetic exercise locally. No API key or provider call is required.":"Shell ye deterministic synthetic exercise local run karta hai. API key ya provider call ki zarurat nahi hai.";
    byId("download").href=lab.path;
    byId("sources").replaceChildren(...safeSources(section.sources));
    renderRelated();
    const shell=byId("shell");shell.disposeShell?.();shell.replaceChildren();
    window.mountKnowledgeShell(shell,{language:"python",code:lab.code});
    byId("prev").disabled=n===1;byId("next").disabled=n===manifest.chapters.length;
    const params=new URLSearchParams({lang:locale,chapter:String(n)});history.replaceState(null,"","?"+params);
    try{localStorage.setItem(localeKey,locale)}catch{}
    byId("chapter").hidden=false;byId("loading").hidden=true;
    renderDesktop();
    if(focus){byId("title").focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"})}
    syncSections();writeProgress();

  }
  async function init(){
    localize();
    manifest=await loadJSON("manifest.json");
    catalogEntry=(window.knowledgeSupplementalCourseCatalog||[]).find(entry=>entry.id===courseId);
    if(!catalogEntry||catalogEntry.source_sha256!==manifest.source_sha256||catalogEntry.chapters.length!==manifest.chapters.length||catalogEntry.chapters.some((chapter,i)=>chapter.id!==manifest.chapters[i].id))throw Error("Stale course catalog");
    if(manifest.id!==courseId||manifest.chapters.length!==catalogEntry.chapter_count||!manifest.ready.includes(locale))throw Error("Invalid course");
    source=await loadJSON(manifest.source_path,manifest.source_sha256);
    pack=await loadJSON(manifest.translation_path["hi-Latn"],manifest.hashes[manifest.translation_path["hi-Latn"]]);
    if(pack.source_sha256!==manifest.source_sha256||pack.target!=="hi-Latn")throw Error("Stale language pack");
    if(!Number.isInteger(active)||active<1||active>manifest.chapters.length)active=1;
    byId("lang").onchange=()=>{locale=byId("lang").value;render(active)};
    byId("contents").onclick=()=>{byId("search").value="";renderList();byId("chapterList").showModal();byId("contents").setAttribute("aria-expanded","true");byId("chapterLinks").querySelector('[aria-current]')?.scrollIntoView({block:"nearest"})};
    byId("chapterList").addEventListener("close",()=>byId("contents").setAttribute("aria-expanded","false"));
    window.addEventListener("resize",()=>{if(innerWidth>820&&byId("chapterList").open)byId("chapterList").close();revealActive(byId("desktopChapterLinks"));syncSections()},{passive:true});
    for(const name of ["wheel","touchmove","keydown"]){window.addEventListener(name,event=>{if(!byId("chapterList").open&&(name!=="keydown"||["PageDown","PageUp","ArrowDown","ArrowUp","End","Home"," "].includes(event.key))&&!event.target.closest?.(".knowledge-shell"))readingIntent=true},{passive:true})}
    window.addEventListener("scroll",()=>{if(readingFrame)return;readingFrame=requestAnimationFrame(()=>{readingFrame=0;syncSections();if(readingIntent&&!byId("chapterList").open)writeProgress(true)})},{passive:true});
    window.addEventListener("pagehide",()=>writeProgress(readingIntent));
    byId("close").onclick=()=>byId("chapterList").close();
    byId("search").oninput=renderList;
    byId("prev").onclick=()=>render(active-1,true);byId("next").onclick=()=>render(active+1,true);
    await render(active);
    if(!explicit&&Number(prior.chapter)===active&&Number(prior.y)>0){
      requestAnimationFrame(()=>{window.scrollTo({top:Math.max(0,Number(prior.y)||0),behavior:"instant"});writeProgress()});
    }
  }
  init().catch(()=>{byId("loading").textContent=labels[locale].error});
})();
