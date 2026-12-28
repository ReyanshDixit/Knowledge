(()=>{
"use strict";
const byId=id=>document.getElementById(id);
const fields=["params","precision","capacity","kv","sequences","optimizer","activation","overhead","jobs","duration","requested","vcpus","vquota","gquota","rate","budget"];
const defaults={mode:"gpu-inference",params:"7",precision:"2",capacity:"24",kv:"0.5",sequences:"4",optimizer:"16",activation:"4",overhead:"3",jobs:"12",duration:"2",requested:"4",vcpus:"8",vquota:"32",gquota:"3",rate:"1.75",budget:"50"};
const usd=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:2,maximumFractionDigits:4});
const fmt=new Intl.NumberFormat("en-US",{maximumFractionDigits:3});
const n=x=>fmt.format(x);
const gi=x=>n(x)+" GiB";
const money=x=>usd.format(x);
const set=(id,value)=>{byId(id).textContent=value};
const result=(id,message,tone="neutral")=>{const el=byId(id);el.textContent=message;el.dataset.tone=tone};
const formula=(parent,label,body)=>{const box=document.createElement("div");const strong=document.createElement("strong");strong.textContent=label;const p=document.createElement("p");p.className="formula";p.textContent=body;box.append(strong,p);parent.append(box)};
const gate=(parent,state,message)=>{const li=document.createElement("li");li.dataset.state=state;const b=document.createElement("b");b.textContent=state==="pass"?"PASS":state==="fail"?"BLOCK":"WAIT";const span=document.createElement("span");span.textContent=message;li.append(b,span);parent.append(li)};
const config=()=>{
const mode=byId("cloud-mode").value;
const gpu=mode.startsWith("gpu");
const training=mode.endsWith("training");
byId("cloud-inference").hidden=training;
byId("cloud-training").hidden=!training;
byId("cloud-gquota-field").hidden=!gpu;
byId("cloud-capacity-label").textContent=gpu?"VRAM available per GPU (GiB)":"RAM available per CPU instance (GiB)";
set("cloud-memory-location",gpu?"Per GPU, in GiB. Host RAM and runtime compatibility are separate checks.":"Per CPU instance, in GiB.");
return {gpu,training};
};
const readInputs=({gpu,training})=>{
const active=new Set(fields.filter(key=>!(training&&["kv","sequences"].includes(key))&&!(!training&&["optimizer","activation"].includes(key))&&!(!gpu&&key==="gquota")));
const values={},invalid=[];
for(const key of fields){
const el=byId("cloud-"+key);
el.disabled=!active.has(key);
if(!active.has(key)){el.removeAttribute("aria-invalid");continue}
const value=el.tagName==="SELECT"?Number(el.value):el.valueAsNumber;
const invalidField=!Number.isFinite(value)||el.value===""||!el.validity.valid;
if(invalidField){el.setAttribute("aria-invalid","true");invalid.push(el.labels?.[0]?.textContent??key)}else{el.removeAttribute("aria-invalid");values[key]=value}
}
return {values,invalid};
};
const calculate=()=>{
const mode=config();
const {values:v,invalid}=readInputs(mode);
const memoryForm=byId("cloud-memory-formula"),costForm=byId("cloud-cost-formula"),gates=byId("cloud-gates");
memoryForm.replaceChildren();costForm.replaceChildren();gates.replaceChildren();
if(invalid.length){
for(const id of ["cloud-memory","cloud-memory-capacity","cloud-cost","cloud-hours","cloud-concurrency","cloud-wall"])set(id,"—");
result("cloud-validation","Invalid input: "+invalid.join("; ")+". Check each field's limits and increments.","deny");
result("cloud-memory-fit","Correct inputs to calculate memory.","warn");result("cloud-verdict","No plan evaluated until all active inputs are valid.","deny");return;
}
result("cloud-validation","Inputs are valid. Estimates updated from your assumptions.","allow");
const weights=v.params*1e9*v.precision/1073741824;
const kv=mode.training?0:v.kv*v.sequences;
const training=mode.training?v.optimizer+v.activation:0;
const memory=weights+kv+training+v.overhead;
const fits=memory<=v.capacity+1e-9;
const margin=v.capacity-memory;
set("cloud-memory",gi(memory));set("cloud-memory-capacity",gi(v.capacity));
result("cloud-memory-fit",fits?"Memory estimate fits. Headroom: "+gi(Math.max(0,margin))+".":"Memory blocked. Shortfall: "+gi(-margin)+".",fits?"allow":"deny");
formula(memoryForm,"Stored weights",n(v.params)+" billion × "+n(v.precision)+" bytes ÷ 2³⁰ = "+gi(weights));
if(mode.training){formula(memoryForm,"Additional training state",gi(v.optimizer)+" gradients + optimizer + "+gi(v.activation)+" activations = "+gi(training)+"; no inference KV cache applied.")}
else formula(memoryForm,"Estimated KV cache",gi(v.kv)+" per sequence × "+n(v.sequences)+" sequences = "+gi(kv));
formula(memoryForm,"Estimated total",gi(weights)+" weights + "+gi(mode.training?training:kv)+(mode.training?" training state":" KV cache")+" + "+gi(v.overhead)+" overhead = "+gi(memory));
const vSlots=Math.floor(v.vquota/v.vcpus);
const concurrency=Math.min(v.requested,v.jobs,vSlots,mode.gpu?v.gquota:Infinity);
const waves=concurrency>0?Math.ceil(v.jobs/concurrency):null;
const quarterHours=Math.round(v.duration*4);
const rateCents=Math.round(v.rate*100);
const budgetCents=Math.round(v.budget*100);
const quarterCents=v.jobs*quarterHours*rateCents;
const budgetPass=quarterCents<=budgetCents*4;
const cost=quarterCents/400;
const affordable=rateCents===0?v.jobs:Math.min(v.jobs,Math.floor(budgetCents*4/(quarterHours*rateCents)));
set("cloud-cost",money(cost));set("cloud-hours",n(v.jobs*v.duration));set("cloud-concurrency",String(concurrency));set("cloud-wall",waves===null?"—":n(waves*v.duration)+" h");
const runnable=fits&&concurrency>0&&budgetPass;
result("cloud-verdict",runnable?"Feasible under these assumptions: "+concurrency+" jobs at once, "+waves+" wave(s), estimated cost "+money(cost)+".":"Plan blocked: "+[!fits?"memory estimate exceeds capacity":null,concurrency===0?"no capacity under quota":null,!budgetPass?"compute budget exceeded":null].filter(Boolean).join("; ")+". Estimates remain hypothetical.",runnable?"allow":"deny");
gate(gates,fits?"pass":"fail","Per-instance/device memory: "+gi(memory)+" required vs "+gi(v.capacity)+" available.");
gate(gates,concurrency>0?"pass":"fail","Quota: "+vSlots+" instance slot(s) from vCPU quota"+(mode.gpu?", "+v.gquota+" from GPU quota.":".")+" Effective concurrency "+concurrency+".");
gate(gates,budgetPass?"pass":"fail","Compute budget: "+money(cost)+" estimated vs "+money(v.budget)+" available. Up to "+affordable+" of "+v.jobs+" planned jobs fit the budget (ignoring other gates).");
formula(costForm,"Effective concurrency","min("+v.requested+" requested, "+v.jobs+" jobs, "+vSlots+" vCPU slots"+(mode.gpu?", "+v.gquota+" GPU slots":"")+") = "+concurrency);
formula(costForm,"Compute-only cost",n(v.jobs)+" jobs × "+n(v.duration)+" h × "+money(v.rate)+"/h = "+money(cost)+"; comparison uses the exact entered cent and quarter-hour arithmetic.");
formula(costForm,"Elapsed time and peak charge",waves===null?"No quota-limited wave can run.":waves+" waves × "+n(v.duration)+" h = "+n(waves*v.duration)+" h; peak active rate = "+money(concurrency*v.rate)+"/h (idealized).");
};
for(const key of ["mode",...fields]){const el=byId("cloud-"+key);el.addEventListener("input",calculate);el.addEventListener("change",calculate)}
byId("cloud-calculate").addEventListener("click",calculate);
byId("cloud-reset").addEventListener("click",()=>{for(const [key,value] of Object.entries(defaults))byId("cloud-"+key).value=value;calculate()});
calculate();
})();
