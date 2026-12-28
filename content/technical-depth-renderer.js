(() => {
 const cache=new Map();
 let manifestPromise;
 async function json(path){
  const response=await fetch(path,{credentials:"same-origin",cache:"no-cache"});
  if(!response.ok)throw new Error("Optional technical notes unavailable");
  return response.json();
 }
 window.loadKnowledgeTechnicalDepth=async function(id,language){
  if(language!=="en"||!/^[a-z][a-z-]*$/.test(id))return;
  if(cache.has(id))return cache.get(id);
  try{
   manifestPromise||=json("content/technical-depth/manifest.json").catch(()=>({courses:{}}));
   const entry=(await manifestPromise).courses?.[id];
   if(!entry)return;
   const data=await json("content/technical-depth/"+id+".json");
   const entries=Object.entries(data);
   if(entries.length!==entry.chapters||entries.some(([key,value])=>!key.startsWith(id+"-")||!Array.isArray(value.paragraphs)||!value.paragraphs.length||value.paragraphs.some(p=>typeof p!=="string"||!p.trim())))throw new Error("Incomplete technical notes");
   cache.set(id,data);
  }catch{}
 };
 const element=(tag,value)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;return e};
 function safeLink(label,url){
  try{const u=new URL(url);if(u.protocol!=="https:")return element("span",label);const a=element("a",label);a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.className="source-link";return a}catch{return element("span",label)}
 }
 function prose(value){
  const p=element("p");
  let at=0;
  for(const m of value.matchAll(/https:\/\/[^\s<>]+/g)){
   const url=m[0].replace(/[.,;)\]]+$/,"");
   p.append(document.createTextNode(value.slice(at,m.index)),safeLink(url,url));
   at=m.index+url.length;
  }
  p.append(document.createTextNode(value.slice(at)));return p;
 }
 window.appendKnowledgeTechnicalDepth=function(panel,id,language){
  if(language!=="en")return;
  const data=cache.get(id);if(!data)return;
  for(const heading of panel.querySelectorAll("h1[id],h2[id],h3[id]")){
   const note=data[heading.id];if(!note||panel.querySelector('[data-technical-depth="'+heading.id+'"]'))continue;
   const block=element("section");block.className="technical-depth";block.dataset.technicalDepth=heading.id;block.lang="en";block.dir="ltr";
   const h=element("h3","Technical implementation");h.className="technical-depth-heading";block.append(h);
   note.paragraphs.forEach(value=>block.append(prose(value)));
   if(typeof note.example==="string"&&note.example.trim()){const pre=element("pre");pre.append(element("code",note.example));block.append(pre);}
   if(Array.isArray(note.sources)&&note.sources.length){const p=element("p");p.className="technical-depth-sources";note.sources.forEach(([label,url],i)=>{if(i)p.append(document.createTextNode(" · "));p.append(safeLink(label,url));});block.append(p);}
   let next=heading.nextElementSibling;
   while(next&&!/^H[1-3]$/.test(next.tagName)&&!next.classList.contains("knowledge-programming-shell-slot"))next=next.nextElementSibling;
   heading.parentNode.insertBefore(block,next);
  }
 };
})();
