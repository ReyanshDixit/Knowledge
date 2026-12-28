"use strict";
const DataEngineeringLab=(()=>{
  const sample=[
    {order_id:"O-101",account_id:"A-01",day:1,amount:20,units:2,target:"on_time"},
    {order_id:"O-102",account_id:"A-02",day:2,amount:"35.50",units:"3",target:"late"},
    {order_id:"O-103",account_id:"A-03",day:3,amount:null,units:1,target:"on_time"},
    {order_id:"O-104",account_id:"A-04",day:4,amount:42,units:2,target:"late"},
    {order_id:"O-105",account_id:"A-01",day:5,amount:"not a number",units:2,target:"late"},
    {order_id:"O-106",account_id:"A-05",day:6,amount:18,units:1,target:"on_time"},
    {order_id:"O-107",account_id:"A-02",day:7,amount:22,units:"two",target:"late"},
    {order_id:"O-108",account_id:"A-06",day:8,amount:61,units:4,target:"late"},
    {order_id:"O-109",account_id:"A-01",day:9,amount:24,units:2,target:"on_time"},
    {order_id:"O-110",account_id:"A-04",day:10,amount:null,units:1,target:"on_time"},
    {order_id:"O-104",account_id:"A-04",day:4,amount:46,units:2,target:"late"},
    {order_id:"O-111",account_id:"A-06",day:11,amount:"80",units:4,target:"late"},
    {order_id:"O-112",account_id:"A-05",day:12,amount:-5,units:1,target:"on_time"},
    {order_id:"O-113",account_id:"A-02",day:13,amount:95,units:5,target:"late"},
    {order_id:"O-114",account_id:"A-07",day:13,amount:75,units:3,target:"late"},
    {order_id:"O-109",account_id:"A-01",day:9,amount:24,units:2,target:"on_time"}
  ];
  const missingOnly=[
    {order_id:"O-201",account_id:"A-01",day:1,amount:null,units:1,target:"on_time"},
    {order_id:"O-202",account_id:"A-02",day:2,amount:"",units:2,target:"late"},
    {order_id:"O-203",account_id:"A-03",day:3,amount:null,units:3,target:"late"},
    {order_id:"O-204",account_id:"A-04",day:4,amount:99,units:1,target:"on_time"}
  ];
  const invalidOnly=[
    {order_id:"O-301",account_id:"A-01",day:1,amount:"oops",units:1,target:"late"},
    {order_id:"O-302",account_id:"A-02",day:32,amount:21,units:2,target:"late"},
    {order_id:"O-303",account_id:"A-03",day:3,amount:18,units:-2,target:"on_time"},
    {order_id:"INVALID",account_id:"A-04",day:4,amount:25,units:1,target:"on_time"}
  ];
  const scenarios={orders:sample,missing:missingOnly,invalid:invalidOnly};
  const defaults={scenario:"orders",validation:"coerce",dedup:"first",missing:"mean",split:"group",percent:70};
  const headers=["source_row","order_id","account_id","day","amount","units","target","split","amount_imputed"];
  function normalize(settings={}){
    const choose=(value,valid,fallback)=>valid.includes(value)?value:fallback;
    return {scenario:choose(settings.scenario,["orders","missing","invalid"],defaults.scenario),validation:choose(settings.validation,["coerce","strict"],defaults.validation),dedup:choose(settings.dedup,["first","last","none"],defaults.dedup),missing:choose(settings.missing,["mean","drop"],defaults.missing),split:choose(settings.split,["group","row","time"],defaults.split),percent:choose(Number(settings.percent),[50,60,70,80],defaults.percent)};
  }
  function isMissing(value){return value===null||value===undefined||typeof value==="string"&&value.trim()===""}
  function parseNumeric(value,mode){
    if(typeof value==="number"&&Number.isFinite(value))return value;
    if(mode==="coerce"&&typeof value==="string"&&/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value.trim())){
      const number=Number(value);
      if(Number.isFinite(number))return number;
    }
    return null;
  }
  function validate(row,index,options){
    const reasons=[],changed=[];
    const id=typeof row.order_id==="string"&&/^O-\d{3}$/.test(row.order_id)?row.order_id:null;
    const account=typeof row.account_id==="string"&&/^A-\d{2}$/.test(row.account_id)?row.account_id:null;
    const day=parseNumeric(row.day,options.validation),units=parseNumeric(row.units,options.validation);
    const amountMissing=isMissing(row.amount),amount=amountMissing?null:parseNumeric(row.amount,options.validation);
    if(!id)reasons.push("order_id must match O-###");
    if(!account)reasons.push("account_id must match A-##");
    if(day===null||!Number.isInteger(day)||day<1||day>31)reasons.push("day: integer 1–31 required");
    if(units===null||!Number.isInteger(units)||units<1||units>100)reasons.push("units: integer 1–100 required");
    if(amountMissing&&options.missing==="drop")reasons.push("amount missing: drop policy");
    else if(!amountMissing&&(amount===null||amount<0||amount>100000))reasons.push("amount must be a finite number 0–100000");
    if(!["on_time","late"].includes(row.target))reasons.push("target must be on_time or late");
    if(reasons.length)return {valid:false,source_row:index+1,reasons};
    for(const [field,value] of [["day",day],["units",units],["amount",amount]])if(value!==null&&typeof row[field]==="string")changed.push(field);
    return {valid:true,source_row:index+1,row:{source_row:index+1,order_id:id,account_id:account,day,amount,units,target:row.target,amount_imputed:false},changed};
  }
  function deduplicate(rows,policy){
    if(policy==="none")return {kept:rows.slice(),removed:[]};
    const selected=new Map();
    for(const row of rows)if(policy==="last"||!selected.has(row.order_id))selected.set(row.order_id,row);
    return {kept:rows.filter(row=>selected.get(row.order_id)===row),removed:rows.filter(row=>selected.get(row.order_id)!==row).map(row=>({row,kept:selected.get(row.order_id)}))};
  }
  function splitRows(rows,mode,percent){
    const keys=mode==="group"?[...new Set(rows.map(row=>row.account_id))].sort():mode==="time"?[...new Set(rows.map(row=>row.day))].sort((a,b)=>a-b):rows.map(row=>row.source_row);
    const count=keys.length<=1?keys.length:Math.min(keys.length-1,Math.max(1,Math.floor(keys.length*percent/100)));
    const training=new Set(keys.slice(0,count));
    return rows.map(row=>({...row,split:training.has(mode==="group"?row.account_id:mode==="time"?row.day:row.source_row)?"train":"eval"}));
  }
  function mean(rows){
    const observed=rows.filter(row=>row.amount!==null);
    return observed.length?observed.reduce((sum,row)=>sum+row.amount,0)/observed.length:null;
  }
  function overlap(train,evalRows,field){
    const ids=new Set(train.map(row=>row[field]));
    return [...new Set(evalRows.map(row=>row[field]).filter(value=>ids.has(value)))].sort();
  }
  function compute(settings={},inputRows){
    const options=normalize(settings),raw=inputRows??scenarios[options.scenario];
    const validation=raw.map((row,index)=>validate(row,index,options));
    const rejected=validation.filter(item=>!item.valid),valid=validation.filter(item=>item.valid).map(item=>item.row);
    const duplicates=deduplicate(valid,options.dedup),partition=splitRows(duplicates.kept,options.split,options.percent);
    const trainObserved=partition.filter(row=>row.split==="train"&&row.amount!==null);
    const trainMean=mean(trainObserved),allMean=mean(partition);
    const imputed=[],unresolved=[],clean=[];
    for(const row of partition){
      if(row.amount!==null)clean.push(row);
      else if(options.missing==="mean"&&trainMean!==null){
        const amount=Math.round(trainMean*100)/100;
        const replacement={...row,amount,amount_imputed:true};
        clean.push(replacement);imputed.push(replacement);
      }else unresolved.push(row);
    }
    const train=clean.filter(row=>row.split==="train"),evalRows=clean.filter(row=>row.split==="eval");
    const sharedOrders=overlap(train,evalRows,"order_id"),sharedAccounts=overlap(train,evalRows,"account_id");
    const audit=[
      ...rejected.map(result=>({row:result.source_row,action:"Dropped",reason:result.reasons.join("; ")})),
      ...validation.filter(result=>result.valid&&result.changed.length).filter(result=>duplicates.kept.some(row=>row.source_row===result.source_row)).map(result=>({row:result.source_row,action:"Parsed",reason:"Converted numeric strings: "+result.changed.join(", ")})),
      ...duplicates.removed.map(({row,kept})=>({row:row.source_row,action:"Duplicate removed",reason:`${row.order_id}: kept source row ${kept.source_row}`})),
      ...imputed.map(row=>({row:row.source_row,action:"Imputed",reason:`Missing amount → ${row.amount.toFixed(2)}; training-only mean`})),
      ...unresolved.map(row=>({row:row.source_row,action:"Dropped",reason:"Missing amount with no observed training mean"}))
    ].sort((a,b)=>a.row-b.row||a.action.localeCompare(b.action));
    return {options,raw,valid,rejected,duplicates,partition,trainMean,allMean,trainObserved,imputed,unresolved,clean,train,evalRows,sharedOrders,sharedAccounts,audit};
  }
  function csv(rows){
    const format=value=>typeof value==="number"||typeof value==="boolean"?String(value):'"'+String(value??"").replaceAll('"','""')+'"';
    return [headers.join(","),...rows.map(row=>headers.map(field=>format(row[field])).join(","))].join("\r\n")+"\r\n";
  }
  return {sample,missingOnly,invalidOnly,defaults,normalize,isMissing,parseNumeric,validate,deduplicate,splitRows,mean,overlap,compute,csv};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=DataEngineeringLab;
if(typeof document!=="undefined"){
  (()=>{
    const lab=DataEngineeringLab,$=id=>document.getElementById(id),text=(id,value)=>{$(id).textContent=String(value);};
    const node=(tag,classes,value)=>{
      const el=document.createElement(tag);
      if(classes)el.className=classes;
      if(value!==undefined)el.textContent=String(value);
      return el;
    };
    let current;
    const display=(field,value)=>lab.isMissing(value)?"∅":typeof value==="string"&&["day","amount","units"].includes(field)?JSON.stringify(value):String(value);
    function rawCells(row){
      return ["order_id","account_id","day","amount","units","target"].map(field=>{
        const value=row[field],cell=node("td",null,display(field,value));
        if(lab.isMissing(value))cell.classList.add("missing");
        else if(["day","amount","units"].includes(field)){
          const number=lab.parseNumeric(value,"coerce");
          const invalid=number===null||field==="amount"&&(number<0||number>100000)||field==="day"&&(!Number.isInteger(number)||number<1||number>31)||field==="units"&&(!Number.isInteger(number)||number<1||number>100);
          if(invalid)cell.classList.add("invalid");
          else if(typeof value==="string")cell.classList.add("changed");
        }else if(field==="order_id"&&!/^O-\d{3}$/.test(value)||field==="account_id"&&!/^A-\d{2}$/.test(value)||field==="target"&&!["on_time","late"].includes(value))cell.classList.add("invalid");
        return cell;
      });
    }
    function rawRows(result){
      const orderCounts=new Map();
      for(const row of result.raw)orderCounts.set(row.order_id,(orderCounts.get(row.order_id)||0)+1);
      return result.raw.map((row,index)=>{
        const tr=node("tr"),th=node("th",null,index+1);th.scope="row";
        const cells=rawCells(row),issues=[];
        if(cells.some(cell=>cell.classList.contains("invalid")))issues.push("Invalid value");
        if(cells.some(cell=>cell.classList.contains("missing")))issues.push("Missing amount");
        if(cells.some(cell=>cell.classList.contains("changed")))issues.push("Numeric string");
        if(orderCounts.get(row.order_id)>1)issues.push("Duplicate ID");
        tr.append(th,...cells,node("td",null,issues.join(" · ")||"—"));return tr;
      });
    }
    function auditRows(audit){
      if(!audit.length){const row=node("tr"),cell=node("td",null,"No transformations or removals.");cell.colSpan=3;row.append(cell);return [row];}
      return audit.map(item=>{
        const tr=node("tr"),th=node("th",null,item.row);th.scope="row";
        tr.append(th,node("td",null,item.action),node("td",null,item.reason));return tr;
      });
    }
    function cleanRows(rows){
      if(!rows.length){const row=node("tr"),cell=node("td",null,"No usable rows. Download is disabled.");cell.colSpan=9;row.append(cell);return [row];}
      return rows.map(row=>{
        const tr=node("tr"),th=node("th",null,row.source_row);th.scope="row";
        tr.append(th,...["order_id","account_id","day","amount","units","target","split","amount_imputed"].map(field=>node("td",field==="amount"&&row.amount_imputed?"changed":field==="split"?(row.split==="train"?"changed":""):"",field==="amount"?String(row.amount):String(row[field]))));return tr;
      });
    }
    function render(){
      current=lab.compute({scenario:$("data-scenario").value,validation:$("data-validation").value,dedup:$("data-dedup").value,missing:$("data-missing").value,split:$("data-split").value,percent:$("data-percent").value});
      const r=current,dropped=r.rejected.length+r.unresolved.length,ratio=r.raw.length?Math.round(r.clean.length/r.raw.length*100):0;
      for(const [id,value] of [["data-percent-out",r.options.percent],["data-raw-count",r.raw.length+" rows"],["data-ready-count",r.clean.length],["data-ready-rate",ratio+"% retained"],["data-invalid-count",dropped],["data-dedup-count",r.duplicates.removed.length],["data-impute-count",r.imputed.length],["data-train-count",r.train.length],["data-eval-count",r.evalRows.length],["data-shared-orders",r.sharedOrders.length],["data-shared-accounts",r.sharedAccounts.length],["data-train-mean",r.options.missing==="drop"?"Not used":r.trainMean===null?"Unavailable":r.trainMean.toFixed(2)],["data-global-mean",r.allMean===null?"Unavailable":r.allMean.toFixed(2)]])text(id,value);
      $("data-raw-body").replaceChildren(...rawRows(r));$("data-audit-body").replaceChildren(...auditRows(r.audit));$("data-clean-body").replaceChildren(...cleanRows(r.clean));
      const quality=$("data-quality-status");
      quality.classList.toggle("warn",!r.clean.length||r.unresolved.length>0);
      quality.textContent=`${r.raw.length} input → ${r.valid.length} validated → ${r.duplicates.kept.length} after deduplication → ${r.clean.length} ready. ${r.unresolved.length?`${r.unresolved.length} missing amount row(s) could not be imputed because training values were unavailable.`:"No invalid or unresolved amount values remain."}`;
      const leakage=$("data-leak-status"),warnings=[];
      if(!r.train.length||!r.evalRows.length)warnings.push("The cleaned dataset has an empty training or evaluation split. Do not use it to estimate model quality.");
      if(r.sharedOrders.length)warnings.push("Duplicate orders cross the split: "+r.sharedOrders.join(", ")+". This is direct leakage.");
      if(r.sharedAccounts.length)warnings.push("Shared accounts: "+r.sharedAccounts.join(", ")+". A model may learn account-specific information and inflate evaluation results for unseen accounts.");
      if(r.options.split==="time"&&r.train.length&&r.evalRows.length)warnings.push("Time-ordered split protects future day blocks but cannot by itself prevent repeat-order or shared-account overlap.");
      leakage.classList.toggle("error",r.sharedOrders.length>0);leakage.classList.toggle("warn",!r.sharedOrders.length&&warnings.length>0);
      leakage.textContent=warnings.join(" ")||"No shared order or account IDs and both splits are populated. Other leakage checks are still necessary for real data.";
      text("data-split-notes",r.options.split==="group"?"Accounts are sorted and assigned as whole groups; no account can appear in both sets.":r.options.split==="time"?"Distinct days are sorted; all rows from the same day stay in one split.":"Rows retain original source order. Repeat orders and accounts can appear in different splits.");
      text("data-impute-basis",r.options.missing==="drop"?"Missing amounts are dropped rather than filled.":`Computed from ${r.trainObserved.length} observed training amount(s), before any imputation; applied to both splits and rounded to cents.`);
      $("data-download").disabled=!r.clean.length;
      text("data-export-status",r.clean.length?"Download is generated locally. No data leaves the browser.":"No usable rows; download disabled.");
    }
    function reset(){
      const d=lab.defaults;
      for(const [id,value] of [["data-scenario",d.scenario],["data-validation",d.validation],["data-dedup",d.dedup],["data-missing",d.missing],["data-split",d.split],["data-percent",d.percent]])$(id).value=value;
      render();
    }
    for(const id of ["data-scenario","data-validation","data-dedup","data-missing","data-split","data-percent"])$(id).addEventListener("input",render);
    $("data-reset").addEventListener("click",reset);
    $("data-download").addEventListener("click",()=>{
      if(!current.clean.length)return;
      const url=URL.createObjectURL(new Blob([lab.csv(current.clean)],{type:"text/csv;charset=utf-8"}));
      const link=node("a");link.href=url;link.download="knowledge-cleaned-synthetic-orders.csv";link.hidden=true;
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
      text("data-export-status",`Downloaded ${current.clean.length} cleaned synthetic rows locally.`);
    });
    render();
  })();
}
