"use strict";
const RagSystemsLab = (() => {
  const documents = [
    {id:"POL-01",title:"Refund policy",text:"Refund requests for unopened classroom kits must be submitted within 14 days of delivery. Refunds return to the original payment method within five business days after approval. Keep the order receipt and request a return label before shipping the kit back."},
    {id:"POL-02",title:"Shipping and delivery",text:"Standard shipping takes three to five business days. Customers can open the order dashboard to see the delivery tracking number. Delivery estimates may change if a carrier reports an exception. The tracking page shows the carrier status, not a guaranteed delivery date."},
    {id:"POL-03",title:"Account access",text:"To reset a password, open the account login page and select Forgot password. A reset link is sent to the registered email address. The link expires after 30 minutes. Support staff cannot view your password or request a verification code."},
    {id:"POL-04",title:"Order changes",text:"An order can be cancelled or its delivery address changed before packing begins. Once the package is dispatched, the order cannot be changed. The refund policy covers eligible returned items but cancellation requests use the order dashboard. Contact support if the dashboard is unavailable."},
    {id:"POL-05",title:"Learning kit warranty",text:"The classroom kit includes a 90 day warranty for manufacturing defects. Warranty claims require an order receipt and a photograph of the damaged item. A replacement kit may be shipped after inspection. Accidental damage and normal wear are not covered."},
    {id:"POL-06",title:"Membership and billing",text:"The learning membership renews monthly on the original billing date. Membership cancellation stops future automatic charges. Recent invoices are available in the billing dashboard. Account access remains available until the end of the current paid period."}
  ];
  const cases = [
    {query:"How many days for a refund?",expected:["POL-01"]},
    {query:"Reset my password",expected:["POL-03"]},
    {query:"Delivery tracking and shipping estimates",expected:["POL-02"]},
    {query:"Change the delivery address before packing",expected:["POL-04"]},
    {query:"Order receipt requirements for refunds and warranty",expected:["POL-01","POL-05"]},
    {query:"Modify my destination location",expected:["POL-04"]}
  ];
  const defaults={query:"How many days for a refund?",method:"tfidf",size:18,overlap:4,k:3,budget:45};
  const stopWords=new Set("a an and are as at be by can do for from has have how in is it its many may my not of on or our s so than that the their them then there these this to was were what when where which who will with you your".split(" "));
  function words(text){return String(text).trim().split(/\s+/).filter(Boolean)}
  function terms(text){return (String(text).toLowerCase().match(/[a-z0-9]+/g)||[]).filter(term=>!stopWords.has(term))}
  function clampInt(value,min,max,fallback){
    const number=Number(value);
    return Number.isFinite(number)?Math.max(min,Math.min(max,Math.trunc(number))):fallback;
  }
  function normalize(settings={}){
    const size=clampInt(settings.size,8,32,defaults.size);
    return {query:String(settings.query??defaults.query).slice(0,200),method:settings.method==="lexical"?"lexical":"tfidf",size,overlap:clampInt(settings.overlap,0,size-1,Math.min(defaults.overlap,size-1)),k:clampInt(settings.k,1,6,defaults.k),budget:clampInt(settings.budget,0,100,defaults.budget)};
  }
  function chunkCorpus(sourceDocs,size,overlap){
    if(!Number.isSafeInteger(size)||size<1||!Number.isSafeInteger(overlap)||overlap<0||overlap>=size)throw new RangeError("Invalid chunk window");
    return sourceDocs.flatMap((doc,docOrder)=>{
      const all=words(doc.text),chunks=[];
      for(let start=0;start<all.length;start+=size-overlap){
        const end=Math.min(start+size,all.length),text=all.slice(start,end).join(" ");
        chunks.push({id:`${doc.id}:${start+1}-${end}`,sourceId:doc.id,title:doc.title,docOrder,start:start+1,end,text,units:end-start+1,terms:terms(text)});
        if(end===all.length)break;
      }
      return chunks;
    });
  }
  function counts(tokens){
    const output=new Map();
    for(const token of tokens)output.set(token,(output.get(token)||0)+1);
    return output;
  }
  function makeIndex(chunks){
    const df=new Map();
    for(const chunk of chunks)for(const term of new Set(chunk.terms))df.set(term,(df.get(term)||0)+1);
    const idf=new Map([...df].map(([term,frequency])=>[term,Math.log((1+chunks.length)/(1+frequency))+1]));
    function vector(tokens){
      const values=new Map();
      for(const [term,count] of counts(tokens))if(idf.has(term))values.set(term,count*idf.get(term));
      const norm=Math.hypot(...values.values());
      return {values,norm};
    }
    return {idf,vector,entries:chunks.map(chunk=>({...chunk,vector:vector(chunk.terms)}))};
  }
  function cosine(a,b){
    if(a.norm===0||b.norm===0)return 0;
    let dot=0;
    for(const [term,weight] of a.values)dot+=weight*(b.values.get(term)||0);
    return Math.max(0,Math.min(1,dot/(a.norm*b.norm)));
  }
  function rank(index,query,method,k){
    const queryTerms=terms(query),distinct=[...new Set(queryTerms)],queryVector=index.vector(queryTerms);
    const ranked=index.entries.map(entry=>{
      const present=new Set(entry.terms),matches=distinct.filter(term=>present.has(term));
      const score=method==="lexical"?distinct.length?matches.length/distinct.length:0:cosine(queryVector,entry.vector);
      return {...entry,matches,score};
    }).filter(entry=>entry.score>0).sort((a,b)=>b.score-a.score||a.docOrder-b.docOrder||a.start-b.start);
    return {queryTerms:distinct,ranked,top:ranked.slice(0,k)};
  }
  function packContext(top,budget){
    const included=[],skipped=[];
    let used=0;
    for(const chunk of top){
      if(chunk.units+used<=budget){included.push(chunk);used+=chunk.units;}
      else skipped.push(chunk);
    }
    return {included,skipped,used,remaining:budget-used,text:included.map(chunk=>`[${chunk.id}] ${chunk.text}`).join("\n\n")};
  }
  function metrics(top,expected){
    const relevant=new Set(expected),found=new Set(top.map(chunk=>chunk.sourceId)),first=top.findIndex(chunk=>relevant.has(chunk.sourceId));
    const correct=[...relevant].filter(id=>found.has(id)).length;
    return {recall:relevant.size?correct/relevant.size:0,rr:first<0?0:1/(first+1),found:[...found]};
  }
  function evaluate(index,method,k){
    const results=cases.map(test=>({...test,...metrics(rank(index,test.query,method,k).top,test.expected)}));
    return {results,recall:results.reduce((total,row)=>total+row.recall,0)/results.length,mrr:results.reduce((total,row)=>total+row.rr,0)/results.length};
  }
  function compute(settings={},sourceDocs=documents){
    const options=normalize(settings),chunks=chunkCorpus(sourceDocs,options.size,options.overlap),index=makeIndex(chunks),ranking=rank(index,options.query,options.method,options.k),context=packContext(ranking.top,options.budget);
    return {options,chunks,index,ranking,context,evaluation:evaluate(index,options.method,options.k)};
  }
  return {documents,cases,defaults,words,terms,normalize,chunkCorpus,makeIndex,cosine,rank,packContext,metrics,evaluate,compute};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=RagSystemsLab;
if(typeof document!=="undefined"){
  (() => {
    const lab=RagSystemsLab,$=id=>document.getElementById(id),text=(id,value)=>{$(id).textContent=String(value);};
    const node=(tag,classes,value)=>{
      const el=document.createElement(tag);
      if(classes)el.className=classes;
      if(value!==undefined)el.textContent=value;
      return el;
    };
    const pct=value=>Math.round(value*100)+"%",decimal=value=>value.toFixed(3);
    function drawDocuments(){
      const root=$("rag-documents");
      for(const doc of lab.documents){
        const details=node("details"),summary=node("summary");
        details.id="rag-source-"+doc.id;
        summary.append(node("span","doc-id",doc.id),document.createTextNode(doc.title));
        details.append(summary,node("p",null,doc.text));root.append(details);
      }
    }
    function resultCard(chunk,rank,included){
      const card=node("li","result-card"),head=node("div","result-head");
      head.append(node("span","rank-label","#"+rank),node("span","badge",chunk.id),node("span","badge"+(included?"":" warn"),included?"In context":"Skipped: budget"),node("span","score",decimal(chunk.score)));
      const bar=node("progress");
      bar.max=1;bar.value=chunk.score;bar.setAttribute("aria-label","Similarity score "+decimal(chunk.score));
      const source=node("a",null,"Source: "+chunk.title);
      source.href="#rag-source-"+chunk.sourceId;
      source.addEventListener("click",()=>{$("rag-source-"+chunk.sourceId).open=true;});
      card.append(head,bar,node("p",null,chunk.text),node("p","hint",`Words ${chunk.start}–${chunk.end} · ${chunk.units} budget units · Matched terms: ${chunk.matches.join(", ")}`),source);
      return card;
    }
    function render(){
      const inputs={query:$("rag-query").value,method:$("rag-method").value,size:$("rag-size").value,overlap:$("rag-overlap").value,k:$("rag-top").value,budget:$("rag-budget").value};
      const result=lab.compute(inputs),{options,chunks,index,ranking,context,evaluation}=result;
      $("rag-overlap").max=options.size-1;$("rag-overlap").value=options.overlap;
      for(const [id,value] of [["rag-size-out",options.size],["rag-overlap-out",options.overlap],["rag-top-out",options.k],["rag-budget-out",options.budget],["rag-chunk-count",chunks.length],["rag-hit-count",ranking.ranked.length],["rag-result-count",ranking.top.length],["rag-vocab-count",index.idf.size]])text(id,value);
      text("rag-ranking-method",options.method==="lexical"?"Unique query-term coverage · matched distinct terms / query terms.":"TF-IDF · smoothed IDF over current chunks · actual cosine similarity.");
      const list=$("rag-results"),status=$("rag-ranking-status"),included=new Set(context.included.map(c=>c.id));
      list.replaceChildren(...ranking.top.map((chunk,i)=>resultCard(chunk,i+1,included.has(chunk.id))));
      status.classList.toggle("warn",ranking.top.length===0);
      status.textContent=!ranking.queryTerms.length?"Enter an informative query to retrieve evidence.":ranking.top.length===0?"No matching evidence: no chunk is returned and no answer is invented.":`${ranking.top.length} ranked chunk(s) · ${new Set(ranking.top.map(chunk=>chunk.sourceId)).size} distinct source(s) · query terms: ${ranking.queryTerms.join(", ")}`;
      text("rag-budget-used",`${context.used}/${options.budget}`);text("rag-budget-left",context.remaining);
      text("rag-packed-count",context.included.length);text("rag-skip-count",context.skipped.length);
      const budget=$("rag-budget-meter");
      budget.max=options.budget||1;budget.value=context.used;budget.setAttribute("aria-valuetext",`${context.used} of ${options.budget} teaching units`);
      text("rag-context-status",context.included.length?"Exact source passages below; each label identifies its original document and word range.":"No chunks fit or no matching chunks exist. This context contains no evidence.");
      text("rag-context",context.text||"No evidence.");
      text("rag-recall",pct(evaluation.recall));text("rag-mrr",decimal(evaluation.mrr));text("rag-case-count",evaluation.results.length);
      const evalBody=$("rag-eval-body");
      evalBody.replaceChildren(...evaluation.results.map(row=>{
        const card=node("li","eval-card"),title=node("h3",null,row.query),values=node("dl");
        for(const [label,value] of [["Expected",row.expected.join(", ")],["Retrieved",row.found.join(", ")||"None"],["Recall",pct(row.recall)],["RR",decimal(row.rr)]]){
          const pair=node("div");pair.append(node("dt",null,label),node("dd",null,value));values.append(pair);
        }
        card.append(title,values);return card;
      }));
    }
    function reset(){
      const values=lab.defaults;
      for(const [id,value] of [["rag-query",values.query],["rag-method",values.method],["rag-size",values.size],["rag-overlap",values.overlap],["rag-top",values.k],["rag-budget",values.budget]])$(id).value=value;
      render();
    }
    for(const id of ["rag-query","rag-method","rag-size","rag-overlap","rag-top","rag-budget"])$(id).addEventListener("input",render);
    $("rag-reset").addEventListener("click",reset);
    document.querySelectorAll("[data-rag-query]").forEach(button=>button.addEventListener("click",()=>{$("rag-query").value=button.dataset.ragQuery;render();}));
    drawDocuments();render();
  })();
}
