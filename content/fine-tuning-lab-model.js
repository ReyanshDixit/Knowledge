(function(root){
  "use strict";
  const labels=Object.freeze(["Billing","Account","Technical"]);
  const vocabulary=Object.freeze(["invoice","refund","charge","payment","credit","subscription","receipt","price","login","password","profile","locked","email","access","account","verify","bug","crash","slow","error","timeout","upload","sync","broken"]);
  const seed=2917;
  const defaults=Object.freeze({rank:2,learningRate:.35,steps:160,seed});
  const starter=[
    ["Billing","refund duplicate charge"],["Billing","incorrect invoice payment"],["Billing","subscription price increase"],["Billing","missing payment receipt"],["Billing","credit after refund"],["Billing","cancel subscription charge"],
    ["Account","reset forgotten password"],["Account","locked login access"],["Account","change profile email"],["Account","verify new account"],["Account","cannot access account"],["Account","update login email"],
    ["Technical","application crash error"],["Technical","upload timeout"],["Technical","broken sync"],["Technical","slow upload"],["Technical","report bug crash"],["Technical","sync error timeout"]
  ].map(row=>row.join(" | ")).join("\n");
  const heldOut=Object.freeze([
    ["Billing","refund a subscription"],["Billing","receipt for a charge"],["Billing","credit on the invoice"],
    ["Account","verify my email"],["Account","password access problem"],["Account","locked profile"],
    ["Technical","upload keeps crashing"],["Technical","sync runs slow"],["Technical","timeout or error"],
    ["Account","help me please"],["Billing","payment fails with error"],["Technical","login screen has a bug"]
  ].map(row=>Object.freeze({label:row[0],text:row[1]})));
  const zero=(rows,cols)=>Array.from({length:rows},()=>Array(cols).fill(0));
  const base=zero(labels.length,vocabulary.length);
  for(let i=0;i<vocabulary.length;i++){
    const group=Math.floor(i/8);
    base[group][i]=i%8<3?.7:-.25;
    base[(group+1)%3][i]=i%8<3?-.1:.45;
  }
  Object.freeze(base.map(Object.freeze));Object.freeze(base);
  const words=text=>text.toLowerCase().match(/[a-z]+/g)||[];
  const normalize=text=>words(text).join(" ");
  const features=text=>{
    const tokens=new Set(words(text));
    const values=vocabulary.map(word=>Number(tokens.has(word)));
    const norm=Math.max(1,Math.hypot(...values));
    return values.map(v=>v/norm);
  };
  function parseDataset(source){
    if(typeof source!=="string"||source.length>6500)throw Error("Dataset must contain at most 6,500 characters.");
    const lines=source.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
    if(lines.length<6||lines.length>48)throw Error("Use 6–48 synthetic examples, at least two for each label.");
    const seen=new Set(heldOut.map(row=>normalize(row.text))), counts=zero(1,labels.length)[0];
    const dataset=lines.map((line,i)=>{
      const parts=line.split("|").map(s=>s.trim()),label=parts[0],text=parts[1],index=labels.indexOf(label);
      if(parts.length!==2||index<0||!text||text.length>120||!normalize(text))throw Error("Row "+(i+1)+": use Label | ticket text (1–120 characters).");
      const key=normalize(text);
      if(seen.has(key))throw Error("Row "+(i+1)+": duplicate or reserved evaluation ticket. Use a new training example.");
      if(!features(text).some(Boolean))throw Error("Row "+(i+1)+": include at least one word from the model vocabulary.");
      seen.add(key);counts[index]++;
      return {label,text};
    });
    if(counts.some(n=>n<2))throw Error("Include at least two examples for each of Billing, Account and Technical.");
    return dataset;
  }
  function config(options){
    const {rank,learningRate,steps}=options;
    if(!Number.isInteger(rank)||rank<1||rank>2||!Number.isFinite(learningRate)||learningRate<.01||learningRate>1||!Number.isInteger(steps)||steps<20||steps>400)throw Error("Hyperparameters are outside the permitted range.");
    return {rank,learningRate,steps,seed};
  }
  const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
  function random(initial){
    let n=initial>>>0;
    return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296;};
  }
  function probabilities(x,adapter){
    const hidden=adapter?adapter.A.map(row=>dot(row,x)):[];
    const logits=base.map((row,i)=>dot(row,x)+(adapter?dot(adapter.B[i],hidden):0));
    const peak=Math.max(...logits),exp=logits.map(v=>Math.exp(v-peak)),total=exp.reduce((a,b)=>a+b,0);
    return {hidden,probabilities:exp.map(v=>v/total)};
  }
  function evaluate(dataset,adapter){
    let loss=0,correct=0;
    const predictions=dataset.map(({label,text})=>{
      const p=probabilities(features(text),adapter).probabilities;
      const i=p.indexOf(Math.max(...p)),predicted=labels[i],ok=predicted===label;
      loss-=Math.log(Math.max(p[labels.indexOf(label)],1e-15));correct+=Number(ok);
      return {text,label,predicted,confidence:p[i],correct:ok};
    });
    return {loss:loss/dataset.length,accuracy:correct/dataset.length,predictions};
  }
  function createTrainer(source,options){
    const dataset=parseDataset(source),settings=config(options),{rank,learningRate,steps}=settings;
    const rand=random(seed),A=zero(rank,vocabulary.length).map(row=>row.map(()=> (rand()-.5)*.5)),B=zero(labels.length,rank);
    const adapter={A,B};
    const encoded=dataset.map(row=>({x:features(row.text),y:labels.indexOf(row.label)}));
    let step=0;
    const history=[];
    function record(){
      const train=evaluate(dataset,adapter);
      const point={step,loss:train.loss,accuracy:train.accuracy};
      if(!Number.isFinite(point.loss)||!A.flat().every(Number.isFinite)||!B.flat().every(Number.isFinite))throw Error("Training became non-finite. Reset and lower the learning rate.");
      history.push(point);return point;
    }
    record();
    function advance(){
      if(step>=steps)return history[history.length-1];
      const dA=zero(rank,vocabulary.length),dB=zero(labels.length,rank);
      for(const {x,y} of encoded){
        const forward=probabilities(x,adapter),gradient=forward.probabilities.map((p,i)=>(p-Number(i===y))/encoded.length);
        for(let i=0;i<labels.length;i++)for(let r=0;r<rank;r++)dB[i][r]+=gradient[i]*forward.hidden[r];
        for(let r=0;r<rank;r++){
          const g=gradient.reduce((sum,v,i)=>sum+v*B[i][r],0);
          for(let j=0;j<x.length;j++)dA[r][j]+=g*x[j];
        }
      }
      for(let r=0;r<rank;r++)for(let j=0;j<vocabulary.length;j++)A[r][j]-=learningRate*dA[r][j];
      for(let i=0;i<labels.length;i++)for(let r=0;r<rank;r++)B[i][r]-=learningRate*dB[i][r];
      step++;return record();
    }
    return {advance,history,settings,dataset,adapter,get step(){return step;},result(){
      if(step!==steps)throw Error("Complete training before evaluating.");
      return {base:evaluate(heldOut,null),adapted:evaluate(heldOut,adapter)};
    },exportAdapter(){
      if(step!==steps)throw Error("Complete training before downloading.");
      return {format:"knowledge-toy-lora-v1",baseModel:"knowledge-support-linear-v1",equation:"W = W0 + B A",settings:{...settings,scale:1,optimizer:"full-batch SGD"},labels:[...labels],vocabulary:[...vocabulary],featureEncoding:"lowercase ASCII whole-word presence, L2 normalized",baseWeights:base.map(row=>[...row]),A:A.map(row=>[...row]),B:B.map(row=>[...row]),trainingRows:dataset.length,history:history.map(point=>({...point}))};
    }};
  }
  const api=Object.freeze({labels,vocabulary,base,heldOut,starter,defaults,features,parseDataset,evaluate,createTrainer});
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else root.KnowledgeFineTuningModel=api;
})(globalThis);
