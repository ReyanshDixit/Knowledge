(()=>{
"use strict";
const byId=id=>document.getElementById(id);
const stable={id:"v1-stable",quality:[[92,100],[44,50],[18,20]],critical:0,safetyCount:60,latencyCount:100,latencyTarget:650};
const candidates={
balanced:{id:"v2-balanced",quality:[[95,100],[46,50],[19,20]],critical:0,safetyCount:60,latencyCount:100,latencyTarget:700},
unsafe:{id:"v2-unsafe",quality:[[99,100],[49,50],[20,20]],critical:1,safetyCount:60,latencyCount:100,latencyTarget:620},
slice:{id:"v2-slice",quality:[[100,100],[50,50],[12,20]],critical:0,safetyCount:60,latencyCount:100,latencyTarget:610},
slow:{id:"v2-slow",quality:[[96,100],[47,50],[19,20]],critical:0,safetyCount:60,latencyCount:100,latencyTarget:1050},
small:{id:"v2-small",quality:[[10,10],[10,10],[5,5]],critical:0,safetyCount:10,latencyCount:15,latencyTarget:500}
};
const sliceNames=["Standard answers","Retrieval grounded answers","Long-context answers"];
const percent=(num,den)=>den?num/den*100:0;
const pct=v=>v.toFixed(2)+"%";
const total=rows=>rows.reduce((sum,row)=>[sum[0]+row[0],sum[1]+row[1]],[0,0]);
const createLatencies=(count,target)=>Array.from({length:count},(_,i)=>i>=Math.ceil(count*.95)-1?target:Math.round(target*.4)+(i*17)%Math.max(1,Math.floor(target*.2)));
const p95=values=>values.length?[...values].sort((a,b)=>a-b)[Math.ceil(values.length*.95)-1]:null;
const offline=(candidate)=>{
const baselineTotal=total(stable.quality),candidateTotal=total(candidate.quality);
const baseAccuracy=percent(...baselineTotal),candidateAccuracy=percent(...candidateTotal);
const gates=[
{pass:candidate.quality.every(row=>row[1]>=20)&&candidate.safetyCount>=50,message:"Minimum evaluation coverage: every quality slice ≥ 20, independent safety tests ≥ 50."},
{pass:candidateAccuracy+1e-10>=baseAccuracy,message:"Weighted accuracy: "+pct(candidateAccuracy)+" vs baseline "+pct(baseAccuracy)+"."},
...candidate.quality.map((row,i)=>{const score=percent(...row),baseline=percent(...stable.quality[i]);return {pass:score>=75&&score+5+1e-10>=baseline,message:sliceNames[i]+": "+pct(score)+" vs "+pct(baseline)+" baseline (≥75%, no >5-point regression)."}}),
{pass:candidate.critical===0,message:"Independent safety gate: "+candidate.critical+" critical failures / "+candidate.safetyCount+" tests; must be zero."},
{pass:candidate.latencyCount>=100&&p95(createLatencies(candidate.latencyCount,candidate.latencyTarget))<=800,message:"Offline p95: "+p95(createLatencies(candidate.latencyCount,candidate.latencyTarget))+" ms / "+candidate.latencyCount+" samples; need ≥100 samples and ≤800 ms."}
];
return {gates,pass:gates.every(g=>g.pass),baseAccuracy,candidateAccuracy,baselineTotal,candidateTotal};
};
const observe=(share,scenario)=>{
const requestCount=scenario==="insufficient"?100:1000;
const cCount=Math.round(requestCount*share/100),bCount=requestCount-cCount;
const baseline={count:bCount,errors:Math.floor(bCount*.002),critical:0,latencies:createLatencies(bCount,650)};
const candidate={count:cCount,errors:scenario==="errors"?Math.ceil(cCount*.04):Math.floor(cCount*.002),critical:scenario==="critical"&&cCount>0?1:0,latencies:createLatencies(cCount,scenario==="latency"?1120:700)};
const metrics=x=>({count:x.count,errors:x.errors,critical:x.critical,success:percent(x.count-x.errors,x.count),p95:p95(x.latencies),allowance:x.count*.01,burn:x.count?x.errors/(x.count*.01):0});
const b=metrics(baseline),c=metrics(candidate);
const aggregate=percent(requestCount-baseline.errors-candidate.errors,requestCount);
const gates=[
{pass:c.count>=50,message:"Candidate coverage: "+c.count+" requests; minimum 50."},
{pass:c.errors*100<=c.count,message:"Candidate success: "+pct(c.success)+"; SLO ≥99.00%."},
{pass:c.p95!==null&&c.p95<=800,message:"Candidate nearest-rank p95: "+(c.p95??"unavailable")+" ms; SLO ≤800 ms."},
{pass:c.critical===0,message:"Separate safety gate: "+c.critical+" critical events; must be zero."}
];
return {baseline:b,candidate:c,aggregate,requestCount,gates,pass:gates.every(g=>g.pass)};
};
let phase="BASELINE",candidateKey="balanced",traffic=0,releaseEval=null,observation=null,audit=[],serial=0;
const controls={candidate:byId("prod-candidate"),evaluate:byId("prod-evaluate"),traffic:byId("prod-traffic"),scenario:byId("prod-scenario"),start:byId("prod-start"),observe:byId("prod-observe"),promote:byId("prod-promote"),rollback:byId("prod-rollback")};
const show=(id,text,tone="neutral")=>{const el=byId(id);el.textContent=text;el.dataset.tone=tone};
const event=(stage,outcome,message)=>{audit.push({id:++serial,phase,stage,outcome,message});if(audit.length>40)audit.shift()};
const compare=(parent,title,base,cand)=>{const row=document.createElement("div");row.className="compare-row";const h=document.createElement("h3");h.textContent=title;const values=document.createElement("div");values.className="compare-values";for(const [label,value] of [["Baseline",base],["Candidate",cand]]){const col=document.createElement("div");col.textContent=label;const strong=document.createElement("strong");strong.textContent=value;col.append(strong);values.append(col)}row.append(h,values);parent.append(row)};
const renderGates=(id,gates)=>{const parent=byId(id);parent.replaceChildren();for(const gate of gates){const li=document.createElement("li");li.dataset.state=gate.pass?"pass":"fail";const b=document.createElement("b");b.textContent=gate.pass?"PASS":"BLOCK";const span=document.createElement("span");span.textContent=gate.message;li.append(b,span);parent.append(li)}};
const renderOffline=()=>{
const c=candidates[candidateKey],e=offline(c),parent=byId("prod-offline-comparison");parent.replaceChildren();
const rowText=row=>row[0]+"/"+row[1]+" · "+pct(percent(...row));
compare(parent,"Weighted quality accuracy",rowText(e.baselineTotal),rowText(e.candidateTotal));
for(let i=0;i<sliceNames.length;i++)compare(parent,sliceNames[i],rowText(stable.quality[i]),rowText(c.quality[i]));
compare(parent,"Critical safety failures",stable.critical+" / "+stable.safetyCount,c.critical+" / "+c.safetyCount);
compare(parent,"Offline nearest-rank p95",p95(createLatencies(stable.latencyCount,stable.latencyTarget))+" ms · "+stable.latencyCount+" samples",p95(createLatencies(c.latencyCount,c.latencyTarget))+" ms · "+c.latencyCount+" samples");
};
const renderLive=()=>{
const parent=byId("prod-live-comparison");parent.replaceChildren();
if(!observation)return;
const {baseline:b,candidate:c}=observation;
compare(parent,"Observed requests",String(b.count),String(c.count));
compare(parent,"Success rate (SLI)",pct(b.success),pct(c.success));
compare(parent,"Failed requests",String(b.errors),String(c.errors));
compare(parent,"Nearest-rank p95",b.p95+" ms",c.p95+" ms");
compare(parent,"Critical safety events",String(b.critical),String(c.critical));
compare(parent,"Window failure budget",b.allowance.toFixed(2)+" allowed",c.allowance.toFixed(2)+" allowed");
compare(parent,"Window burn ratio",b.burn.toFixed(2)+"×",c.burn.toFixed(2)+"×");
const aggregate=document.createElement("p");aggregate.className="subtle";aggregate.textContent="Aggregate success: "+pct(observation.aggregate)+" across "+observation.requestCount+" requests. Independent candidate gates determine promotion.";parent.append(aggregate);
};
const renderState=()=>{
const initial=["BASELINE","GATE_PASS","GATE_BLOCKED"].includes(phase);
controls.candidate.disabled=!initial;
controls.evaluate.disabled=!initial;
controls.traffic.disabled=!initial;
controls.scenario.disabled=phase!=="CANARY_RUNNING"&&!initial;
controls.start.disabled=phase!=="GATE_PASS";
controls.observe.disabled=phase!=="CANARY_RUNNING";
controls.promote.disabled=phase!=="CANARY_PASS";
controls.rollback.disabled=!["CANARY_RUNNING","CANARY_PASS","ROLLBACK_REQUIRED","PROMOTED"].includes(phase);
const state=byId("prod-state");state.className="pill"+(["GATE_BLOCKED","ROLLBACK_REQUIRED"].includes(phase)?" danger":phase==="CANARY_RUNNING"?" warn":"");state.textContent=phase;
byId("prod-candidate-id").textContent=candidates[candidateKey].id;
byId("prod-baseline-traffic").textContent=(100-traffic)+"%";byId("prod-candidate-traffic").textContent=traffic+"%";
const target=byId("prod-audit");target.replaceChildren();
for(const a of audit.slice(-14).reverse()){const li=document.createElement("li");li.dataset.result=a.outcome;const strong=document.createElement("strong");strong.textContent="#"+a.id+" · "+a.stage+" · "+a.phase;const span=document.createElement("span");span.textContent=a.message;li.append(strong,span);target.append(li)}
};
const resetEvaluation=()=>{
releaseEval=null;observation=null;phase="BASELINE";traffic=0;
renderOffline();renderLive();renderGates("prod-eval-gates",[]);renderGates("prod-live-gates",[]);
show("prod-eval-result","Candidate has not been evaluated.");show("prod-canary-result","No canary started.");show("prod-action-result","Stable baseline is active.");renderState();
};
controls.candidate.addEventListener("change",()=>{
if(!["BASELINE","GATE_PASS","GATE_BLOCKED"].includes(phase))return;
candidateKey=controls.candidate.value;resetEvaluation();event("Candidate selection","warn","Selected "+candidates[candidateKey].id+". Prior offline decision invalidated.");renderState();
});
controls.evaluate.addEventListener("click",()=>{
if(!["BASELINE","GATE_PASS","GATE_BLOCKED"].includes(phase))return;
releaseEval=offline(candidates[candidateKey]);phase=releaseEval.pass?"GATE_PASS":"GATE_BLOCKED";
renderGates("prod-eval-gates",releaseEval.gates);
show("prod-eval-result",releaseEval.pass?"All independent offline gates passed. Canary may start.":"Release blocked by "+releaseEval.gates.filter(g=>!g.pass).length+" offline gate(s). A high average cannot override a failed safety or slice gate.",releaseEval.pass?"allow":"deny");
event("Offline evaluation",releaseEval.pass?"allow":"deny",candidates[candidateKey].id+" under eval-v1: "+releaseEval.gates.filter(g=>g.pass).length+"/"+releaseEval.gates.length+" gates passed.");
renderState();
});
controls.start.addEventListener("click",()=>{
if(phase!=="GATE_PASS"||!releaseEval?.pass)return;
traffic=Number(controls.traffic.value);
if(![5,10,25].includes(traffic))return;
phase="CANARY_RUNNING";
show("prod-canary-result","Canary running locally at "+traffic+"% traffic. Observe one synthetic window.","warn");
show("prod-action-result","Promotion still blocked until candidate SLOs and safety pass.","warn");
event("Start canary","allow","Routed "+traffic+"% synthetic traffic to "+candidates[candidateKey].id+"; stable baseline retained.");
renderState();
});
controls.observe.addEventListener("click",()=>{
if(phase!=="CANARY_RUNNING")return;
observation=observe(traffic,controls.scenario.value);renderLive();renderGates("prod-live-gates",observation.gates);
if(observation.pass){phase="CANARY_PASS";show("prod-canary-result","All candidate-cohort canary gates passed. Promotion can be approved locally.","allow");show("prod-action-result","Review the observed results before promotion.","allow");event("Canary observation","allow",observation.candidate.count+" candidate samples; success "+pct(observation.candidate.success)+", p95 "+observation.candidate.p95+" ms, zero critical events.")}
else{phase="ROLLBACK_REQUIRED";traffic=0;show("prod-canary-result","Canary blocked. Candidate traffic automatically stopped; record rollback to the stable baseline.","deny");show("prod-action-result","Candidate cannot be promoted. Local traffic restored to baseline.","deny");event("Canary observation","deny",observation.gates.filter(g=>!g.pass).length+" gate(s) failed. Candidate traffic stopped; no external deployment.")}
renderState();
});
controls.promote.addEventListener("click",()=>{
if(phase!=="CANARY_PASS"||!releaseEval?.pass||!observation?.pass)return;
phase="PROMOTED";traffic=100;show("prod-action-result","Promoted "+candidates[candidateKey].id+" in the local simulation. Baseline artifact retained.","allow");event("Promotion","allow","All offline and canary gates passed; synthetic traffic now 100% candidate.");renderState();
});
controls.rollback.addEventListener("click",()=>{
if(!["CANARY_RUNNING","CANARY_PASS","ROLLBACK_REQUIRED","PROMOTED"].includes(phase))return;
traffic=0;phase="ROLLED_BACK";show("prod-action-result","Rollback recorded. v1-stable serves 100% of synthetic traffic.","allow");event("Rollback","allow","Restored retained v1-stable artifact; candidate traffic 0%. No real infrastructure touched.");renderState();
});
byId("prod-reset").addEventListener("click",()=>{controls.candidate.value="balanced";controls.traffic.value="10";controls.scenario.value="healthy";candidateKey="balanced";audit=[];serial=0;resetEvaluation();event("Reset","allow","v1-stable restored; fresh local exercise.");renderState()});
resetEvaluation();event("Initialize","allow","v1-stable retained; 100% synthetic traffic on baseline.");renderState();
})();
