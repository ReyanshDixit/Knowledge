"use strict";
const AiLibrariesLab=(()=>{
  const rows=[
    {id:"T01",team:"billing",x:[2,40],y:9,split:"train"},
    {id:"T02",team:"technical",x:[4,75],y:16,split:"train"},
    {id:"T03",team:"billing",x:[3,null],y:12,split:"train"},
    {id:"T04",team:"technical",x:[8,110],y:24,split:"train"},
    {id:"T05",team:"billing",x:[5,80],y:18,split:"train"},
    {id:"T06",team:"technical",x:[10,140],y:33,split:"train"},
    {id:"T07",team:"billing",x:[7,95],y:22,split:"train"},
    {id:"T08",team:"technical",x:[6,130],y:25,split:"train"},
    {id:"T09",team:"billing",x:[4,65],y:15,split:"eval"},
    {id:"T10",team:"technical",x:[11,170],y:38,split:"eval"},
    {id:"T11",team:"billing",x:[9,160],y:33,split:"eval"},
    {id:"T12",team:"technical",x:[5,null],y:20,split:"eval"}
  ];
  const defaults={scenario:"regular",team:"all",missing:"mean",scale:"standard",batch:4,rate:.05,epochs:40,broadcast:"center"};
  const finite=value=>typeof value==="number"&&Number.isFinite(value);
  const mean=values=>values.length?values.reduce((sum,x)=>sum+x,0)/values.length:null;
  const shape=matrix=>`(${matrix.length}, 2)`;
  function normalize(settings={}){
    const choose=(key,allowed)=>allowed.includes(settings[key])?settings[key]:defaults[key];
    const selectNumber=(key,allowed)=>{const val=Number(settings[key]);return allowed.includes(val)?val:defaults[key];};
    const epochs=Number(settings.epochs);
    return {scenario:choose("scenario",["regular","constant","missing"]),team:choose("team",["all","billing","technical"]),missing:choose("missing",["mean","drop"]),scale:choose("scale",["standard","minmax","raw","l2"]),batch:selectNumber("batch",[1,2,4,8]),rate:selectNumber("rate",[.00001,.001,.01,.05]),epochs:Number.isFinite(epochs)?Math.max(1,Math.min(60,Math.trunc(epochs))):defaults.epochs,broadcast:choose("broadcast",["center","scalar","column","incompatible"])};
  }
  function getRows(scenario){
    return rows.map(row=>({...row,x:[row.x[0],scenario==="constant"?60:scenario==="missing"&&row.split==="train"?null:row.x[1]]}));
  }
  function prepare(input,opts){
    const filtered=input.filter(row=>opts.team==="all"||row.team===opts.team);
    const train=filtered.filter(row=>row.split==="train"),means=[0,1].map(j=>mean(train.map(row=>row.x[j]).filter(finite)));
    const counts=[0,1].map(j=>train.filter(row=>finite(row.x[j])).length);
    const prepared=[],dropped=[],filled=[];
    for(const row of filtered){
      if(row.x.every(finite))prepared.push({...row,x:row.x.slice()});
      else if(opts.missing==="drop"||row.x.some((v,j)=>!finite(v)&&means[j]===null))dropped.push(row.id);
      else{
        const x=row.x.map((v,j)=>{
          if(finite(v))return v;
          filled.push({id:row.id,feature:j,value:means[j]});
          return means[j];
        });
        prepared.push({...row,x});
      }
    }
    return {filtered,means,counts,prepared,dropped,filled,train:prepared.filter(r=>r.split==="train"),eval:prepared.filter(r=>r.split==="eval")};
  }
  function groupRows(training){
    return ["billing","technical"].map(team=>{
      const group=training.filter(row=>row.team===team);
      return {team,count:group.length,tickets:mean(group.map(row=>row.x[0])),seconds:mean(group.map(row=>row.x[1]))};
    }).filter(group=>group.count>0);
  }
  function fit(training){
    if(!training.length)return null;
    const columns=[0,1].map(j=>training.map(row=>row.x[j]));
    const avg=columns.map(mean),sd=columns.map((col,j)=>Math.sqrt(mean(col.map(x=>(x-avg[j])**2))));
    const min=columns.map(col=>Math.min(...col)),max=columns.map(col=>Math.max(...col));
    return {avg,sd,min,max,range:max.map((v,j)=>v-min[j])};
  }
  function transform(x,stats,method){
    if(!x.every(finite))return null;
    if(method==="raw")return x.slice();
    if(method==="l2"){
      const norm=Math.hypot(...x);
      return norm===0?x.map(()=>0):x.map(v=>v/norm);
    }
    if(!stats)return null;
    if(method==="standard")return x.map((v,j)=>(v-stats.avg[j])/(stats.sd[j]||1));
    return x.map((v,j)=>(v-stats.min[j])/(stats.range[j]||1));
  }
  function broadcast(matrix,stats,mode){
    if(!matrix.length)return {error:"No training matrix to broadcast.",b:[],bShape:"—",result:[],resultShape:"—"};
    if(mode==="incompatible")return {error:"Shape mismatch: trailing dimension 2 cannot broadcast with 3.",b:[1,2,3],bShape:"(3,)",result:[],resultShape:"—"};
    let b,bShape,operation,result;
    if(mode==="scalar"){b=2;bShape="()";operation="add";result=matrix.map(row=>row.map(v=>v+2));}
    else if(mode==="column"){b=matrix.map((_,i)=>[i+1]);bShape=`(${matrix.length}, 1)`;operation="add";result=matrix.map((row,i)=>row.map(v=>v+b[i][0]));}
    else {b=stats.avg.slice();bShape="(2,)";operation="subtract";result=matrix.map(row=>row.map((v,j)=>v-b[j]));}
    return {b,bShape,operation,result,resultShape:shape(result),error:null};
  }
  function makeBatches(input,size){
    if(!Number.isSafeInteger(size)||size<1)throw new RangeError("Invalid batch size");
    const result=[];
    for(let i=0;i<input.length;i+=size)result.push(input.slice(i,i+size));
    return result;
  }
  function predict(x,weights,bias){return x.reduce((total,v,i)=>total+v*weights[i],bias)}
  function mse(records,weights,bias){return mean(records.map(r=>(predict(r.x,weights,bias)-r.y)**2))}
  function gradient(batch,weights,bias){
    if(!batch.length)throw new RangeError("Empty batch");
    const grad=weights.map(()=>0);let dBias=0;
    for(const row of batch){
      const err=predict(row.x,weights,bias)-row.y;
      dBias+=2*err/batch.length;
      for(let j=0;j<grad.length;j++)grad[j]+=2*err*row.x[j]/batch.length;
    }
    return {weights:grad,bias:dBias};
  }
  function trainModel(training,evaluation,opts){
    if(!training.length)return {ready:false,reason:"No complete training rows. No model was fitted.",history:[],steps:0,batches:[],weights:null,bias:null,predictions:[],epochs:0};
    const batches=makeBatches(training,opts.batch),history=[];
    let weights=[0,0],bias=0,steps=0,epochs=0,unstable=false,discardedUpdates=0;
    history.push({epoch:0,train:mse(training,weights,bias),eval:mse(evaluation,weights,bias)});
    for(let epoch=1;epoch<=opts.epochs;epoch++){
      const previousWeights=weights.slice(),previousBias=bias,previousSteps=steps;
      let failed=false;
      for(const batch of batches){
        const grad=gradient(batch,weights,bias);
        weights=weights.map((val,j)=>val-opts.rate*grad.weights[j]);bias-=opts.rate*grad.bias;
        const trainingLoss=mse(training,weights,bias);
        if(!finite(trainingLoss)||trainingLoss>1e12||!weights.every(finite)||!finite(bias)){failed=true;break;}
        steps++;
      }
      if(failed){
        discardedUpdates=steps-previousSteps+1;
        weights=previousWeights;bias=previousBias;steps=previousSteps;unstable=true;
        break;
      }
      epochs=epoch;history.push({epoch,train:mse(training,weights,bias),eval:mse(evaluation,weights,bias)});
    }
    return {ready:true,weights,bias,batches,history,steps,epochs,unstable,discardedUpdates,startLoss:history[0].train,trainLoss:history.at(-1).train,evalLoss:history.at(-1).eval,predictions:evaluation.map(row=>{const output=predict(row.x,weights,bias);return {id:row.id,y:row.y,prediction:output,error:output-row.y};})};
  }
  function compute(settings={}){
    const opts=normalize(settings),raw=getRows(opts.scenario),data=prepare(raw,opts),stats=fit(data.train),groups=groupRows(data.train);
    const training=stats?data.train.map(row=>({...row,x:transform(row.x,stats,opts.scale)})):[];
    const evaluation=stats?data.eval.map(row=>({...row,x:transform(row.x,stats,opts.scale)})):[];
    const array=broadcast(data.train.map(row=>row.x),stats,opts.broadcast);
    return {opts,raw,data,stats,groups,training,evaluation,array,model:trainModel(training,evaluation,opts)};
  }
  return {defaults,rows,normalize,getRows,prepare,groupRows,fit,transform,broadcast,makeBatches,predict,mse,gradient,trainModel,compute};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=AiLibrariesLab;
if(typeof document!=="undefined"){
  (()=>{
    const lab=AiLibrariesLab,$=id=>document.getElementById(id),text=(id,v)=>{$(id).textContent=String(v);};
    const node=(tag,cls,value)=>{
      const el=document.createElement(tag);
      if(cls)el.className=cls;
      if(value!==undefined)el.textContent=String(value);
      return el;
    };
    const fmt=(v,digits=3)=>Number.isFinite(v)?Math.abs(v)>=100000||Math.abs(v)>0&&Math.abs(v)<.0001?v.toExponential(2):Number(v.toFixed(digits)).toString():"—";
    const metric=v=>Number.isFinite(v)?v>=100000?v.toExponential(2):v.toFixed(3):"—";
    const matrixText=m=>{
      if(!m.length)return "—";
      const preview=m.slice(0,3).map(row=>`[${row.map(v=>fmt(v)).join(", ")}]`).join("\n");
      return preview+(m.length>3?"\n…":"");
    };
    const operandText=b=>Array.isArray(b)?Array.isArray(b[0])?matrixText(b):b.length?`[${b.map(v=>fmt(v)).join(", ")}]`:"—":fmt(b);
    function tableRow(values){
      const tr=node("tr"),first=node("th",null,values[0]);first.scope="row";
      tr.append(first,...values.slice(1).map(v=>node("td",v===null?"missing":null,v===null?"∅":v)));
      return tr;
    }
    function emptyRow(count,message){const tr=node("tr"),td=node("td",null,message);td.colSpan=count;tr.append(td);return tr}
    function svgNode(name,attrs,value){
      const el=document.createElementNS("http://www.w3.org/2000/svg",name);
      for(const [key,val] of Object.entries(attrs))el.setAttribute(key,String(val));
      if(value!==undefined)el.textContent=value;
      return el;
    }
    function drawChart(history){
      const svg=$("lib-chart");
      svg.replaceChildren();
      const all=history.flatMap(point=>[point.train,point.eval]).filter(Number.isFinite);
      const x0=60,x1=350,y0=15,y1=145;
      svg.append(svgNode("line",{x1:x0,y1:y1,x2:x1,y2:y1,class:"axis"}),svgNode("line",{x1:x0,y1:y0,x2:x0,y2:y1,class:"axis"}));
      if(!all.length){svg.append(svgNode("text",{x:205,y:85,"text-anchor":"middle"},"No fitted model"));return;}
      const max=Math.max(...all,1e-9),end=Math.max(history.at(-1).epoch,1);
      const x=epoch=>x0+(x1-x0)*epoch/end,y=loss=>y1-(y1-y0)*loss/max;
      for(const fraction of [0,.5,1]){
        const yy=y(max*fraction);
        svg.append(svgNode("text",{x:x0-5,y:yy+4,"text-anchor":"end"},fmt(max*fraction,2)));
      }
      for(const field of ["train","eval"]){
        const points=history.filter(p=>Number.isFinite(p[field])).map(p=>`${x(p.epoch)},${y(p[field])}`).join(" ");
        if(points)svg.append(svgNode("polyline",{points,class:field==="train"?"train-line":"eval-line"}));
        for(const p of history.filter(p=>Number.isFinite(p[field])).filter((_,i,arr)=>i===0||i===arr.length-1))svg.append(svgNode("circle",{cx:x(p.epoch),cy:y(p[field]),r:3,fill:field==="train"?"#245d48":"#94612e"}));
      }
      svg.append(svgNode("text",{x:x0,y:160,"text-anchor":"middle"},"0"),svgNode("text",{x:x1-3,y:160,"text-anchor":"end"},String(history.at(-1).epoch)),svgNode("text",{x:205,y:172,"text-anchor":"middle"},"Epoch"),svgNode("text",{x:3,y:10},"MSE"));
    }
    function render(){
      const val=id=>$(id).value;
      const r=lab.compute({scenario:val("lib-scenario"),team:val("lib-team"),missing:val("lib-missing"),scale:val("lib-scale"),batch:val("lib-batch"),rate:val("lib-rate"),epochs:val("lib-epochs"),broadcast:val("lib-broadcast")});
      const {data,stats,training,evaluation,array,model,opts}=r;
      for(const [id,v] of [["lib-epoch-out",opts.epochs],["lib-raw-count",r.raw.length],["lib-filter-count",data.filtered.length],["lib-filled-count",data.filled.length],["lib-dropped-count",data.dropped.length]])text(id,v);
      const filtered=new Set(data.filtered.map(row=>row.id));
      const rawRows=r.raw.map(row=>{
        const tr=tableRow([row.id,row.team,row.x[0],row.x[1],row.y,row.split]);
        if(!filtered.has(row.id))tr.classList.add("filtered-row");
        return tr;
      });
      $("lib-raw-body").replaceChildren(...rawRows);
      text("lib-clean-note",`${data.train.length} training rows and ${data.eval.length} evaluation rows remain. Missing feature means measured from original training values: tickets ${fmt(data.means[0])} (n=${data.counts[0]}), reading seconds ${fmt(data.means[1])} (n=${data.counts[1]}). Greyed rows are excluded by the team filter.`);
      $("lib-group-body").replaceChildren(...(r.groups.length?r.groups.map(group=>tableRow([group.team,group.count,fmt(group.tickets),fmt(group.seconds)])):[emptyRow(4,"No training records after cleaning.")]));
      text("lib-shape-x",`(${data.train.length}, 2)`);text("lib-shape-b",array.bShape);text("lib-shape-z",array.resultShape);
      text("lib-matrix-x",matrixText(data.train.map(row=>row.x)));text("lib-matrix-b",operandText(array.b));text("lib-matrix-z",matrixText(array.result));
      const broadcastNote=$("lib-broadcast-note");
      broadcastNote.classList.toggle("warn",!!array.error);
      broadcastNote.textContent=array.error||`Broadcast ${array.operation} applied to every compatible element. The actual result has shape ${array.resultShape}.`;
      const statRows=stats?[["Mean",...stats.avg],["Population std",...stats.sd],["Minimum",...stats.min],["Maximum",...stats.max],["Range",...stats.range]].map(row=>tableRow([row[0],fmt(row[1]),fmt(row[2])])):[emptyRow(3,"No training statistics available.")];
      $("lib-stats-body").replaceChildren(...statRows);
      text("lib-before",matrixText(data.train.map(row=>row.x)));text("lib-after",matrixText(training.map(row=>row.x)));text("lib-heldout",matrixText(evaluation.map(row=>row.x)));
      const scaleNote=$("lib-scale-note");
      scaleNote.classList.toggle("warn",!stats||opts.scale==="raw");
      scaleNote.textContent=!stats?"No training rows remain. No transformation fitted and no model trained.":opts.scale==="raw"?"Raw feature scales differ; a large numeric feature can dominate gradients. Try a small learning rate or use scaling.":opts.scale==="l2"?"Rows have unit L2 norm unless zero. This can remove useful magnitude information; it is not column-wise standardization.":stats.sd.some(v=>v===0)? "At least one feature is constant in training: its zero denominator uses 1 so the transformation remains finite.":"Statistics learned from the cleaned training rows only. The same fitted transformation is applied unchanged to evaluation.";
      $("lib-batch-list").replaceChildren(...(model.batches.length?model.batches.map((batch,i)=>node("span",null,`Batch ${i+1} · (${batch.length}, 2) · ${batch.map(x=>x.id).join(", ")}`)):[node("span",null,"No train batches")]));
      for(const [id,v] of [["lib-steps",model.steps],["lib-start-loss",metric(model.startLoss)],["lib-train-loss",metric(model.trainLoss)],["lib-eval-loss",metric(model.evalLoss)]])text(id,v);
      const status=$("lib-train-status");
      status.classList.toggle("warn",!model.ready||model.unstable||!evaluation.length);
      status.textContent=!model.ready?model.reason:model.unstable?`Numerical instability detected. Reverted the incomplete epoch (${model.discardedUpdates} attempted updates) and retained ${model.epochs} completed epoch(s). Lower the learning rate or use scaling.`:`Completed ${model.epochs} epoch(s) and ${model.steps} mini-batch updates. ${evaluation.length?"Held-out evaluation did not update the model.":"No evaluation rows remain; held-out loss is unavailable."}`;
      drawChart(model.history);
      text("lib-weights",model.ready?`Fitted weights: [${model.weights.map(v=>fmt(v)).join(", ")}]; bias: ${fmt(model.bias)}.`:"No fitted parameters.");
      $("lib-eval-body").replaceChildren(...(model.predictions.length?model.predictions.map(row=>tableRow([row.id,row.y,fmt(row.prediction),fmt(row.error)])):[emptyRow(4,"No held-out predictions available.")]));
    }
    function reset(){
      for(const [key,value] of Object.entries(lab.defaults))$("lib-"+key).value=value;
      render();
    }
    for(const key of Object.keys(lab.defaults))$("lib-"+key).addEventListener("input",render);
    $("lib-reset").addEventListener("click",reset);
    reset();
  })();
}
