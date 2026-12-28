(function(root){
"use strict";
const sigmoid=x=>x>=0?1/(1+Math.exp(-x)):Math.exp(x)/(1+Math.exp(x));
const bce=(p,y)=>-y*Math.log(Math.max(p,1e-15))-(1-y)*Math.log(Math.max(1-p,1e-15));
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const vec=n=>Array(n).fill(0);
const freezeRows=rows=>Object.freeze(rows.map(row=>Object.freeze(row)));
const mlTrain=freezeRows([
[1,1,0],[2,2,0],[2,4,0],[3,2,0],[3,5,1],[4,3,0],[4,6,1],[5,2,0],[5,4,1],[6,3,1],[6,5,1],[7,2,0],[7,5,1],[8,4,1],[1,6,0],[8,1,1],[2,6,1],[6,6,0],[3,3,1],[5,5,0]
].map(([hours,practice,y],id)=>({id:"T"+(id+1),hours,practice,y})));
const mlTest=freezeRows([
[1,3,0],[2,5,0],[3,4,0],[4,5,1],[5,1,0],[5,6,1],[6,2,0],[6,4,1],[7,3,1],[8,5,1],[4,2,1],[7,6,0]
].map(([hours,practice,y],id)=>({id:"E"+(id+1),hours,practice,y})));
const modes=Object.freeze(["hours","study","memorize","leak"]);
const mlDefaults=Object.freeze({mode:"study",rate:.4,steps:300,threshold:.5});
function bounded(value,min,max,integer=false){
 if(!Number.isFinite(value)||value<min||value>max||(integer&&!Number.isInteger(value)))throw Error("A setting is outside its permitted range.");
 return value;
}
function features(row,mode){
 const x=[1,(row.hours-4.5)/4];
 if(mode!=="hours")x.push((row.practice-3.5)/3);
 if(mode==="memorize")x.push(...mlTrain.map(r=>r.id===row.id?3:0));
 if(mode==="leak")x.push(3*(2*row.y-1));
 return x;
}
function metrics(rows,predict,threshold){
 bounded(threshold,0,1);
 let tp=0,tn=0,fp=0,fn=0,loss=0;
 const predictions=rows.map(row=>{
  const probability=predict(row),predicted=Number(probability>=threshold);
  if(row.y&&predicted)tp++;else if(!row.y&&!predicted)tn++;else if(predicted)fp++;else fn++;
  loss+=bce(probability,row.y);
  return {...row,probability,predicted};
 });
 return {tp,tn,fp,fn,loss:loss/rows.length,accuracy:(tp+tn)/rows.length,precision:tp+fp?tp/(tp+fp):null,recall:tp+fn?tp/(tp+fn):null,predictions};
}
function createML(options){
 const {mode,rate,steps}=options;
 if(!modes.includes(mode))throw Error("Choose a valid feature set.");
 bounded(rate,.01,1);bounded(steps,20,600,true);
 const weights=vec(features(mlTrain[0],mode).length),history=[];
 const encode=mlTrain.map(row=>({x:features(row,mode),y:row.y}));
 const predict=row=>sigmoid(dot(weights,features(row,mode)));
 let step=0;
 function record(){
  const train=metrics(mlTrain,predict,.5);
  if(!Number.isFinite(train.loss)||!weights.every(Number.isFinite))throw Error("Training became non-finite.");
  const point={step,loss:train.loss,accuracy:train.accuracy};
  history.push(point);return point;
 }
 record();
 return {weights,history,get step(){return step;},steps,mode,advance(){
  if(step>=steps)return history.at(-1);
  const gradient=vec(weights.length);
  for(const {x,y} of encode){
   const g=(sigmoid(dot(weights,x))-y)/encode.length;
   for(let i=0;i<x.length;i++)gradient[i]+=g*x[i];
  }
  gradient.forEach((g,i)=>weights[i]-=rate*g);step++;return record();
 },evaluate(threshold=.5){
  if(step!==steps)throw Error("Finish fitting before evaluation.");
  return {train:metrics(mlTrain,predict,threshold),test:metrics(mlTest,predict,threshold),invalid:mode==="leak"};
 }};
}
const xorTrain=freezeRows([[-1,-1,0],[-1,1,1],[1,-1,1],[1,1,0]].map(([x1,x2,y])=>({x1,x2,y})));
const xorTest=freezeRows([[-.8,-1,0],[-1,-.7,0],[-.75,.8,1],[-.9,1,1],[.8,-.7,1],[1,-.95,1],[.75,.85,0],[1,.7,0]].map(([x1,x2,y])=>({x1,x2,y})));
const dlDefaults=Object.freeze({hidden:4,rate:.5,steps:1600,seed:420});
function random(seed){
 let n=seed>>>0;
 return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296;};
}
function initNet(hidden,seed=dlDefaults.seed){
 const rnd=random(seed),weight=()=>2*rnd()-1;
 return {W:Array.from({length:hidden},()=>[weight(),weight()]),b:vec(hidden),v:Array.from({length:hidden},weight),c:0};
}
function forward(net,row){
 const h=net.W.map((w,i)=>Math.tanh(w[0]*row.x1+w[1]*row.x2+net.b[i]));
 return {h,p:sigmoid(dot(net.v,h)+net.c)};
}
function gradient(net,rows){
 const g={W:net.W.map(()=>[0,0]),b:vec(net.b.length),v:vec(net.v.length),c:0};
 for(const row of rows){
  const {h,p}=forward(net,row),delta=(p-row.y)/rows.length;
  g.c+=delta;
  for(let j=0;j<h.length;j++){
   g.v[j]+=delta*h[j];
   const d=delta*net.v[j]*(1-h[j]*h[j]);
   g.b[j]+=d;
   g.W[j][0]+=d*row.x1;g.W[j][1]+=d*row.x2;
  }
 }
 return g;
}
function createDL(options){
 const {hidden,rate,steps}=options;
 bounded(hidden,1,8,true);bounded(rate,.01,1);bounded(steps,20,3000,true);
 const net=initNet(hidden),history=[];let step=0,lastGradient=null;
 const predict=row=>forward(net,row).p;
 function record(){
  const train=metrics(xorTrain,predict,.5),values=[...net.W.flat(),...net.b,...net.v,net.c];
  if(!Number.isFinite(train.loss)||!values.every(Number.isFinite))throw Error("Training became non-finite.");
  const point={step,loss:train.loss,accuracy:train.accuracy};
  history.push(point);return point;
 }
 record();
 return {net,history,steps,get step(){return step;},get lastGradient(){return lastGradient;},advance(){
  if(step>=steps)return history.at(-1);
  const g=gradient(net,xorTrain);lastGradient=g;
  for(let j=0;j<hidden;j++){
   net.W[j][0]-=rate*g.W[j][0];net.W[j][1]-=rate*g.W[j][1];net.b[j]-=rate*g.b[j];net.v[j]-=rate*g.v[j];
  }
  net.c-=rate*g.c;step++;return record();
 },inspect(){
  return gradient(net,xorTrain);
 },evaluate(){
  if(step!==steps)throw Error("Complete training first.");
  return {train:metrics(xorTrain,predict,.5),test:metrics(xorTest,predict,.5)};
 }};
}
const api=Object.freeze({mlDefaults,dlDefaults,mlTrain,mlTest,xorTrain,xorTest,features,metrics,createML,createDL,initNet,forward,gradient,bce});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.KnowledgeMLDLModel=api;
})(globalThis);
