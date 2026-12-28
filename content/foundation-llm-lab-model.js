(function(root){
"use strict";
const nodes=Object.freeze(["S","A","B","C","D","G"]);
const edges=Object.freeze([["S","A",2],["A","G",10],["S","B",3],["B","C",2],["C","G",2],["S","D",4],["D","G",7]].map(Object.freeze));
const heuristics=Object.freeze({zero:Object.freeze({S:0,A:0,B:0,C:0,D:0,G:0}),admissible:Object.freeze({S:7,A:10,B:4,C:2,D:7,G:0}),biased:Object.freeze({S:7,A:0,B:50,C:50,D:50,G:0})});
const scenarios=Object.freeze(["normal","closure","blocked"]);
function getEdges(scenario){
 if(!scenarios.includes(scenario))throw Error("Unknown road scenario.");
 return edges.filter(([a,b])=>scenario==="normal"||(scenario==="closure"?!(a==="C"&&b==="G"):b!=="G"));
}
function graphSearch({algorithm,heuristic="zero",scenario="normal",start="S",goal="G"}){
 if(!["bfs","ucs","astar"].includes(algorithm)||!Object.hasOwn(heuristics,heuristic)||!nodes.includes(start)||!nodes.includes(goal))throw Error("Invalid search configuration.");
 if(!scenarios.includes(scenario))throw Error("Invalid road scenario.");
 const h=algorithm==="astar"&&goal==="G"?heuristics[heuristic]:heuristics.zero;
 const graph=getEdges(scenario),frontier=[],best=new Map([[start,0]]),seen=new Set([start]),expansions=[],trace=[];
 let order=0;
 frontier.push({node:start,cost:0,path:[start],priority:algorithm==="astar"?h[start]:0,order:order++});
 while(frontier.length){
  if(algorithm!=="bfs")frontier.sort((a,b)=>a.priority-b.priority||a.order-b.order);
  const next=frontier.shift();
  if(algorithm!=="bfs"&&next.cost!==best.get(next.node))continue;
  expansions.push(next.node);
  trace.push({node:next.node,cost:next.cost,h:h[next.node],priority:next.priority,frontier:frontier.map(item=>item.node)});
  if(next.node===goal)return {path:next.path,cost:next.cost,hops:next.path.length-1,expansions,trace};
  for(const [a,b,weight] of graph){
   if(a!==next.node)continue;
   const candidate=next.cost+weight;
   if(algorithm==="bfs"){if(seen.has(b))continue;seen.add(b);}
   else{if(best.has(b)&&candidate>=best.get(b))continue;best.set(b,candidate);}
   const path=[...next.path,b],priority=algorithm==="bfs"?path.length-1:candidate+(algorithm==="astar"?h[b]:0);
   frontier.push({node:b,cost:candidate,path,priority,order:order++});
  }
 }
 return {path:[],cost:null,hops:null,expansions,trace};
}
const words=Object.freeze(["[UNK]","the","cat","dog","sat","on","mat","chased","mouse","runs",".",",","!","?"]);
const vectors=Object.freeze([[0,0],[.2,.2],[1,0],[.9,.15],[0,1],[-.3,.2],[.1,.8],[.4,-.9],[.8,-.2],[-.2,.9],[0,.1],[.05,.05],[.1,-.1],[-.1,.1]].map(Object.freeze));
const defaults=Object.freeze({text:"the cat sat on mat",position:1,qWeight:1,kWeight:1,vWeight:1,temperature:1,causal:true});
function tokenize(text){
 if(typeof text!=="string"||text.length>120)throw Error("Use at most 120 characters.");
 const raw=text.toLowerCase().match(/[\p{L}\p{N}]+|[^\s]/gu)||[];
 if(raw.length<1||raw.length>6)throw Error("Enter between 1 and 6 toy tokens.");
 return raw.map((token,position)=>{
  const n=words.indexOf(token),id=n<0?0:n;
  return {position,token,id,known:n>=0,vector:[...vectors[id]]};
 });
}
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
function attention(options){
 const {text,position,qWeight,kWeight,vWeight,temperature,causal}=options;
 const tokens=tokenize(text);
 if(!Number.isInteger(position)||position<0||position>=tokens.length||typeof causal!=="boolean"||[qWeight,kWeight,vWeight].some(x=>!Number.isFinite(x)||x<0||x>3)||!Number.isFinite(temperature)||temperature<.25||temperature>2)throw Error("Attention controls are outside their permitted ranges.");
 const rows=tokens.map(t=>({...t,Q:[t.vector[0]*qWeight,t.vector[1]*qWeight],K:[t.vector[0]*kWeight,t.vector[1]*kWeight],V:[t.vector[0]*vWeight,t.vector[1]*vWeight]}));
 const query=rows[position].Q;
 for(const row of rows){
  row.raw=dot(query,row.K);
  row.score=row.raw/(Math.sqrt(2)*temperature);
  row.masked=causal&&row.position>position;
 }
 const allowed=rows.filter(row=>!row.masked),m=Math.max(...allowed.map(row=>row.score));
 const denominator=allowed.reduce((sum,row)=>sum+Math.exp(row.score-m),0);
 const output=[0,0];
 for(const row of rows){
  row.prob=row.masked?0:Math.exp(row.score-m)/denominator;
  row.contribution=row.V.map(v=>v*row.prob);
  output[0]+=row.contribution[0];output[1]+=row.contribution[1];
 }
 return {rows,query,output,probabilitySum:rows.reduce((sum,row)=>sum+row.prob,0),queryToken:rows[position].token};
}
const api=Object.freeze({nodes,edges,heuristics,getEdges,graphSearch,words,vectors,defaults,tokenize,attention});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.KnowledgeFoundationLLM=api;
})(globalThis);
