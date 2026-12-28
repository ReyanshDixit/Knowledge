(() => {
  "use strict";
  const model=window.KnowledgeFineTuningModel;
  const $=id=>document.getElementById(id);
  const data=$("dataset"),rank=$("rank"),rate=$("learning-rate"),steps=$("steps"),train=$("train-button"),cancel=$("cancel"),download=$("download");
  const scenarios=[
    {text:"Your support model uses inconsistent ticket categories even with a well-tested prompt.",answer:"Fine-tuning",feedback:"A small labeled dataset can teach repeatable behavior. Evaluate against a prompt-only baseline first."},
    {text:"Your assistant must answer questions using a price list that changes each morning.",answer:"RAG",feedback:"Retrieve current prices from a trusted source at inference time. Fine-tuning would bake in stale information."},
    {text:"You need a one-off summary of a customer message in three bullet points.",answer:"Prompting",feedback:"Start with a clear instruction and examples. No retrieval or weight updates are needed for this simple format."}
  ];
  let scenario=0,run=0,trainer=null,active=false,completed=null;
  const choices=[...document.querySelectorAll("[data-choice]")];
  function showScenario(){
    $("scenario-text").textContent=scenarios[scenario].text;
    $("choice-feedback").textContent="Select a method to see the trade-off.";
    choices.forEach(button=>button.setAttribute("aria-pressed","false"));
  }
  choices.forEach(button=>button.addEventListener("click",()=>{
    const current=scenarios[scenario],correct=button.dataset.choice===current.answer;
    $("choice-feedback").textContent=(correct?"Good choice. ":"Consider "+current.answer+" instead. ")+current.feedback;
    choices.forEach(choice=>choice.setAttribute("aria-pressed",String(choice===button)));
  }));
  $("next-scenario").addEventListener("click",()=>{scenario=(scenario+1)%scenarios.length;showScenario()});
  $("vocabulary").textContent=model.vocabulary.join(", ");
  function counts(){
    const r=Number(rank.value);
    $("b-shape").replaceChildren(document.createTextNode("3 × "+r),document.createElement("br"),document.createTextNode("Trainable"));
    $("a-shape").replaceChildren(document.createTextNode(r+" × 24"),document.createElement("br"),document.createTextNode("Trainable"));
    $("param-count").textContent="Trainable: "+(r*27)+" adapter parameters; frozen: 72 base weights. Fixed scale = 1.";
  }
  function validate(){
    $("row-count").textContent=data.value.split(/\r?\n/).filter(line=>line.trim()).length+" rows";
    try{model.parseDataset(data.value);data.removeAttribute("aria-invalid");$("dataset-error").textContent="";return true;}
    catch(error){data.setAttribute("aria-invalid","true");$("dataset-error").textContent=error.message;return false;}
  }
  function options(){return {rank:Number(rank.value),learningRate:Number(rate.value),steps:Number(steps.value)}}
  function setBusy(busy){
    active=busy;
    for(const control of [data,rank,rate,steps,$("restore-data"),$("clear-data"),train])control.disabled=busy;
    cancel.disabled=!busy;
  }
  function clearResults(){
    completed=null;trainer=null;
    $("results").hidden=true;$("result-placeholder").hidden=false;
    $("predictions").replaceChildren();download.disabled=true;
    $("progress").value=0;$("progress").max=Number(steps.value)||160;
    for(const id of ["step-value","loss-value","accuracy-value"])$(id).textContent="—";
    $("chart-line").removeAttribute("points");$("chart-grid").replaceChildren();
    $("loss-chart").setAttribute("aria-label","No training loss measurements yet");
  }
  function changed(){
    if(active)return;
    clearResults();counts();validate();
    $("run-status").textContent="Settings or data changed. Run training to see updated results.";
  }
  data.addEventListener("input",changed);
  [rank,rate,steps].forEach(control=>control.addEventListener("input",changed));
  $("restore-data").addEventListener("click",()=>{data.value=model.starter;changed()});
  $("clear-data").addEventListener("click",()=>{data.value="";changed();data.focus()});
  function reset(){
    run++;setBusy(false);
    data.value=model.starter;rank.value=model.defaults.rank;rate.value=model.defaults.learningRate;steps.value=model.defaults.steps;
    scenario=0;showScenario();clearResults();counts();validate();
    $("run-status").textContent="Ready to train with the sample dataset.";
  }
  $("reset").addEventListener("click",reset);
  cancel.addEventListener("click",()=>{
    if(!active)return;
    run++;setBusy(false);clearResults();
    $("run-status").textContent="Training canceled. No partial adapter was retained.";
    train.focus();
  });
  const pct=value=>Math.round(value*100)+"%";
  function svgText(x,y,text){
    const node=document.createElementNS("http://www.w3.org/2000/svg","text");
    node.setAttribute("x",x);node.setAttribute("y",y);node.textContent=text;return node;
  }
  function renderHistory(t){
    const point=t.history[t.history.length-1],max=Math.max(1,...t.history.map(p=>p.loss))*1.05;
    $("step-value").textContent=point.step+" / "+t.settings.steps;
    $("loss-value").textContent=point.loss.toFixed(3);
    $("accuracy-value").textContent=pct(point.accuracy);
    $("progress").value=point.step;$("progress").max=t.settings.steps;
    $("chart-line").setAttribute("points",t.history.map(p=>(35+297*p.step/t.settings.steps).toFixed(2)+","+(136-128*p.loss/max).toFixed(2)).join(" "));
    $("chart-grid").replaceChildren(svgText(2,12,max.toFixed(2)),svgText(12,135,"0"));
    $("loss-chart").setAttribute("aria-label","Training loss from "+t.history[0].loss.toFixed(3)+" to "+point.loss.toFixed(3)+" after "+point.step+" updates.");
  }
  function el(tag,text,cls){
    const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;
  }
  function renderResults(t){
    const result=t.result();
    $("base-accuracy").textContent=pct(result.base.accuracy);
    $("adapted-accuracy").textContent=pct(result.adapted.accuracy);
    $("base-loss").textContent="Loss: "+result.base.loss.toFixed(3);
    $("adapted-loss").textContent="Loss: "+result.adapted.loss.toFixed(3);
    const delta=Math.round((result.adapted.accuracy-result.base.accuracy)*100),direction=delta>0?"improved":delta<0?"fell":"did not change";
    $("result-summary").textContent="Held-out accuracy "+direction+(delta?" by "+Math.abs(delta)+" percentage points":"")+". Review remaining errors below before changing the configuration.";
    $("predictions").replaceChildren(...result.adapted.predictions.map((p,i)=>{
      const original=result.base.predictions[i],row=el("div",undefined,"prediction");
      const ticket=el("div"),base=el("div"),adapted=el("div");
      ticket.append(el("strong",p.text),el("span","Expected: "+p.label,"small"));
      for(const [column,value,label] of [[base,original,"Base"],[adapted,p,"Adapted"]]){
        column.append(el("span",label,"small"),el("strong",value.predicted,value.correct?"correct":"incorrect"),el("span",(value.correct?"Correct":"Incorrect")+" · "+pct(value.confidence)+" confidence","small"));
      }
      if(!model.features(p.text).some(Boolean))ticket.append(el("span","No recognized words; base and adapter cannot distinguish this ticket.","small"));
      row.append(ticket,base,adapted);return row;
    }));
    completed=t.exportAdapter();
    download.disabled=false;$("results").hidden=false;$("result-placeholder").hidden=true;
  }
  const pause=()=>new Promise(resolve=>setTimeout(resolve,16));
  train.addEventListener("click",async()=>{
    if(active)return;
    if(!validate()){data.focus();return;}
    if(![rank,rate,steps].every(control=>control.reportValidity()))return;
    clearResults();
    const token=++run;
    try{
      trainer=model.createTrainer(data.value,options());
      const t=trainer;
      setBusy(true);renderHistory(t);$("run-status").textContent="Training only the A and B matrices…";
      await pause();
      const batch=Math.max(1,Math.ceil(t.settings.steps/24));
      while(t.step<t.settings.steps&&token===run){
        for(let i=0;i<batch&&t.step<t.settings.steps;i++)t.advance();
        renderHistory(t);
        await pause();
      }
      if(token!==run)return;
      renderResults(t);setBusy(false);
      $("run-status").textContent="Training complete. Compare base and adapted performance below.";
    }catch(error){
      if(token!==run)return;
      clearResults();setBusy(false);$("run-status").textContent=error.message;
    }
  });
  download.addEventListener("click",()=>{
    if(!completed)return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(completed,null,2)+"\n"],{type:"application/json"}));
    const link=el("a");link.href=url;link.download="knowledge-toy-lora-adapter.json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  reset();
})();
