(()=>{
"use strict";
const model=window.KnowledgeMLDLModel,$=id=>document.getElementById(id),ml=document.body.dataset.lab==="ml";
const defaults=ml?model.mlDefaults:model.dlDefaults;
const mode=$("mode"),hidden=$("hidden"),rate=$("rate"),steps=$("steps"),threshold=$("threshold"),runButton=$("run"),cancel=$("cancel");
const inputs=[mode,hidden,rate,steps].filter(Boolean);
let generation=0,active=false,completed=null;
const pct=value=>value===null?"Undefined":Math.round(100*value)+"%";
function el(tag,text,cls){
 const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;
}
function table(columns,rows){
 const outer=el("table",undefined,"lab-table"),head=el("thead"),heading=el("tr"),body=el("tbody");
 columns.forEach(label=>{const th=el("th",label);th.scope="col";heading.append(th);});
 head.append(heading);for(const values of rows){
  const tr=el("tr");values.forEach(value=>{
   if(Array.isArray(value))tr.append(el("td",value[0],value[1]));
   else tr.append(el("td",String(value)));
  });body.append(tr);
 }
 outer.append(head,body);return outer;
}
function controls(){
 if(ml){
  const text={hours:"Use only hours as a legitimate feature, leaving out practice information.",study:"Both features are known before the final outcome. Neither uses the label.",memorize:"An intentionally overfit feature: one-hot record IDs let the model memorize individual training labels. New IDs have no learned weight.",leak:"INVALID experiment: the final outcome itself is included as a feature, revealing the answer. Any resulting held-out score is meaningless for real prediction."}[mode.value];
  $("mode-help").textContent=text;$("mode-help").classList.toggle("lab-invalid",mode.value==="leak");
 }else{
  $("hidden-shape").textContent=hidden.value;
  $("parameter-count").textContent="Trainable parameters: "+(4*Number(hidden.value)+1)+". Fixed initialization seed: "+defaults.seed+".";
 }
}
function setBusy(value){
 active=value;inputs.forEach(input=>input.disabled=value);runButton.disabled=value;cancel.disabled=!value;
 if(threshold)threshold.disabled=value||!completed;
}
function clear(){
 completed=null;$("results").hidden=true;$("results-empty").hidden=false;
 $("predictions").replaceChildren();
 if($("train-predictions"))$("train-predictions").replaceChildren();
 $("weights").replaceChildren();$("progress").value=0;$("progress").max=Number(steps.value)||defaults.steps;
 ["step-value","loss-value","acc-value"].forEach(id=>$(id).textContent="—");
 $("chart-line").removeAttribute("points");$("chart-grid").replaceChildren();$("loss-chart").setAttribute("aria-label","No training loss measurements yet");
 if(threshold)threshold.disabled=true;
}
function reset(){
 generation++;setBusy(false);
 if(mode)mode.value=defaults.mode;if(hidden)hidden.value=defaults.hidden;rate.value=defaults.rate;steps.value=defaults.steps;
 if(threshold){threshold.value=defaults.threshold;$("threshold-value").textContent=Number(threshold.value).toFixed(2);}
 clear();controls();$("status").textContent=ml?"Ready to fit the sample dataset.":"Ready to train the XOR network.";
}
function changed(){
 if(active)return;
 clear();controls();$("status").textContent="Settings changed. Start a new run to see results.";
}
inputs.forEach(input=>input.addEventListener("input",changed));
$("reset").addEventListener("click",reset);
cancel.addEventListener("click",()=>{
 if(!active)return;
 generation++;setBusy(false);clear();$("status").textContent="Run canceled. No partial model retained.";runButton.focus();
});
function svgText(x,y,text){
 const node=document.createElementNS("http://www.w3.org/2000/svg","text");
 node.setAttribute("x",x);node.setAttribute("y",y);node.textContent=text;return node;
}
function renderHistory(t){
 const point=t.history.at(-1),max=Math.max(.7,...t.history.map(p=>p.loss))*1.05;
 $("step-value").textContent=point.step+" / "+t.steps;$("loss-value").textContent=point.loss.toFixed(3);$("acc-value").textContent=pct(point.accuracy);
 $("progress").value=point.step;$("progress").max=t.steps;
 const stride=Math.max(1,Math.floor(t.history.length/300));
 const samples=t.history.filter((_,i)=>i%stride===0||i===t.history.length-1);
 $("chart-line").setAttribute("points",samples.map(p=>(35+297*p.step/t.steps).toFixed(2)+","+(136-128*p.loss/max).toFixed(2)).join(" "));
 $("chart-grid").replaceChildren(svgText(1,12,max.toFixed(2)),svgText(12,135,"0"));
 $("loss-chart").setAttribute("aria-label","Loss from "+t.history[0].loss.toFixed(3)+" to "+point.loss.toFixed(3)+" after "+point.step+" updates.");
}
function commonResults(result){
 $("train-accuracy").textContent=pct(result.train.accuracy);$("test-accuracy").textContent=pct(result.test.accuracy);
 $("train-loss").textContent="Loss: "+result.train.loss.toFixed(3);$("test-loss").textContent="Loss: "+result.test.loss.toFixed(3);
}
function mlResults(t){
 const result=t.evaluate(Number(threshold.value));commonResults(result);
 $("precision").textContent=pct(result.test.precision);$("recall").textContent=pct(result.test.recall);
 for(const key of ["tp","tn","fp","fn"])$(key).textContent=result.test[key];
 const note=$("result-note");note.classList.toggle("lab-invalid",result.invalid);
 note.textContent=result.invalid?"INVALID EVALUATION: the answer is supplied as a feature. A high score is leakage, not predictive ability. Remove it before comparing real models.":t.mode==="memorize"?"Record IDs give a model the capacity to memorize individual training examples. Compare the training score and held-out score with the legitimate feature set; a larger training score is not evidence of better generalization.":"Only information available before the outcome was used. Try the memorized-ID or leakage configuration to compare failure modes, then vary the threshold.";
 $("predictions").replaceChildren(table(["ID","Hours","Practice","Actual","Pass probability","Prediction"],result.test.predictions.map(row=>[row.id,row.hours,row.practice,row.y,pct(row.probability),[String(row.predicted),row.predicted===row.y?"correct":"incorrect"]])));
 const names=["Bias","Hours"];if(t.mode!=="hours")names.push("Practice");
 if(t.mode==="memorize")names.push(...model.mlTrain.map(row=>"ID "+row.id));if(t.mode==="leak")names.push("Leaked outcome");
 $("weights").replaceChildren(table(["Feature","Weight"],t.weights.map((value,i)=>[names[i],value.toFixed(4)])));
}
function dlResults(t){
 const result=t.evaluate();commonResults(result);
 $("result-note").textContent=result.test.accuracy===1?"All eight nearby held-out XOR points were correct at the 0.5 threshold. Try just one hidden unit or fewer steps to see why capacity and optimization matter.":"The network did not classify every held-out point correctly. A single tanh hidden unit followed by sigmoid creates a monotonic decision boundary, so it cannot represent all XOR corners. Try two or four units and more steps.";
 const g=t.inspect(),norm=Math.hypot(...g.W.flat(),...g.b,...g.v,g.c);
 $("grad-first").textContent=g.W[0][0].toExponential(3);$("grad-out").textContent=g.v[0].toExponential(3);$("grad-norm").textContent=norm.toExponential(3);$("grad-update").textContent=(-Number(rate.value)*g.W[0][0]).toExponential(3);
 const preds=rows=>table(["x₁","x₂","Actual","P(1)","Prediction"],rows.map(row=>[row.x1,row.x2,row.y,pct(row.probability),[String(row.predicted),row.predicted===row.y?"correct":"incorrect"]]));
 $("train-predictions").replaceChildren(preds(result.train.predictions));$("predictions").replaceChildren(preds(result.test.predictions));
 $("weights").textContent=JSON.stringify(t.net,(key,value)=>typeof value==="number"?Number(value.toFixed(5)):value,2);
}
function renderResults(t){
 completed=t;if(ml)mlResults(t);else dlResults(t);
 $("results").hidden=false;$("results-empty").hidden=true;
}
if(ml){
 $("train-data").append(table(["ID","Hours","Practice","Outcome"],model.mlTrain.map(row=>[row.id,row.hours,row.practice,row.y])));
 threshold.addEventListener("input",()=>{$("threshold-value").textContent=Number(threshold.value).toFixed(2);if(completed&&!active)mlResults(completed);});
}
runButton.addEventListener("click",async()=>{
 if(active||!inputs.every(control=>control.reportValidity()))return;
 const token=++generation;clear();
 try{
  const options={rate:Number(rate.value),steps:Number(steps.value),...(ml?{mode:mode.value}:{hidden:Number(hidden.value)})};
  const trainer=ml?model.createML(options):model.createDL(options);
  setBusy(true);renderHistory(trainer);$("status").textContent=ml?"Fitting only on training rows…":"Updating both network layers…";
  const batch=Math.max(1,Math.ceil(trainer.steps/24));
  while(trainer.step<trainer.steps&&token===generation){
   await new Promise(resolve=>setTimeout(resolve,16));
   if(token!==generation)return;
   for(let i=0;i<batch&&trainer.step<trainer.steps;i++)trainer.advance();
   renderHistory(trainer);
  }
  if(token!==generation)return;
  renderResults(trainer);setBusy(false);$("status").textContent="Run complete. Inspect held-out results below.";
 }catch(error){
  if(token!==generation)return;
  clear();setBusy(false);$("status").textContent=error.message;
 }
});
reset();
})();
