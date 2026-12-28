const assert=require("node:assert/strict"),m=require("../content/foundation-llm-lab-model.js");
const near=(a,b)=>assert(Math.abs(a-b)<1e-12,`${a} ≠ ${b}`);
const search=(algorithm,heuristic="zero",scenario="normal")=>m.graphSearch({algorithm,heuristic,scenario});
const bfs=search("bfs"),ucs=search("ucs"),astar=search("astar","admissible"),biased=search("astar","biased");
assert.deepEqual(bfs.path,["S","A","G"]);assert.equal(bfs.cost,12);assert.equal(bfs.hops,2);
assert.deepEqual(ucs.path,["S","B","C","G"]);assert.equal(ucs.cost,7);assert.equal(ucs.hops,3);
assert.deepEqual(ucs,search("astar","zero"));
assert.equal(astar.cost,7);assert(astar.expansions.length<ucs.expansions.length);
assert.equal(biased.cost,12);assert(biased.cost>ucs.cost);
assert.deepEqual(astar,search("astar","admissible"));
for(const algorithm of ["bfs","ucs","astar"])for(const scenario of ["normal","closure","blocked"]){
 const result=search(algorithm,"admissible",scenario),edges=m.getEdges(scenario);
 if(scenario==="blocked"){assert.equal(result.cost,null);assert.deepEqual(result.path,[]);assert(!result.expansions.includes("G"));}
 else{assert.equal(result.path[0],"S");assert.equal(result.path.at(-1),"G");assert.equal(result.cost,result.path.slice(1).reduce((sum,node,i)=>sum+edges.find(([a,b])=>a===result.path[i]&&b===node)[2],0));}
 assert.deepEqual(result.trace.map(row=>row.node),result.expansions);
}
assert.equal(search("ucs","zero","closure").cost,11);assert.equal(search("astar","admissible","closure").cost,11);
const self=m.graphSearch({algorithm:"astar",start:"S",goal:"S"});assert.equal(self.cost,0);assert.equal(self.hops,0);
for(const option of [{algorithm:"bad"},{heuristic:"bad"},{scenario:"bad"},{start:"bad"},{goal:"bad"}])assert.throws(()=>m.graphSearch({algorithm:"bfs",...option}));
for(const [a,b,cost] of m.edges)assert(m.heuristics.admissible[a]<=cost+m.heuristics.admissible[b]);
assert.deepEqual(m.tokenize("THE cat!").map(t=>t.id),[1,2,12]);
assert.deepEqual(m.tokenize("café dog").map(t=>t.id),[0,3]);
assert.throws(()=>m.tokenize(""));assert.throws(()=>m.tokenize("x ".repeat(7)));assert.throws(()=>m.tokenize("x".repeat(121)));
const base=m.attention(m.defaults),unmasked=m.attention({...m.defaults,causal:false});
near(base.rows[1].prob,Math.exp(1/Math.sqrt(2))/(Math.exp(.2/Math.sqrt(2))+Math.exp(1/Math.sqrt(2))));
near(base.rows[0].prob,.3622329853874055);near(base.output[0],.7102136116900757);near(base.output[1],.0724465970774811);
assert.deepEqual(base.rows.slice(2).map(r=>r.prob),[0,0,0]);assert(unmasked.rows.slice(2).every(r=>r.prob>0));assert.notDeepEqual(unmasked.output,base.output);
near(base.probabilitySum,1);near(unmasked.probabilitySum,1);
const zero=m.attention({...m.defaults,qWeight:0});near(zero.rows[0].prob,.5);near(zero.rows[1].prob,.5);
const value=m.attention({...m.defaults,vWeight:2});assert.deepEqual(value.rows.map(r=>r.prob),base.rows.map(r=>r.prob));near(value.output[0],base.output[0]*2);
const hotter=m.attention({...m.defaults,temperature:2});assert(hotter.rows[1].prob<base.rows[1].prob);
const one=m.attention({...m.defaults,text:"cat",position:0});near(one.rows[0].prob,1);assert.deepEqual(one.output,[1,0]);
const unknown=m.attention({...m.defaults,text:"unknown",position:0});assert.deepEqual(unknown.output,[0,0]);
for(const temperature of [.25,2])for(const weight of [0,3])for(const causal of [false,true])for(let position=0;position<5;position++){
 const result=m.attention({...m.defaults,position,qWeight:weight,kWeight:weight,vWeight:weight,temperature,causal});
 near(result.probabilitySum,1);assert(result.output.every(Number.isFinite));assert(result.rows.every(r=>r.prob>=0&&r.prob<=1));
 if(causal)assert(result.rows.slice(position+1).every(r=>r.prob===0));
}
for(const invalid of [{position:-1},{position:5},{qWeight:-1},{kWeight:4},{vWeight:Infinity},{temperature:.24},{temperature:2.01},{causal:"true"}])assert.throws(()=>m.attention({...m.defaults,...invalid}));
console.log("PASS: actual BFS/UCS/A*, known optimal and biased costs, expansion/edge verification, closures/unreachable/zero-length paths, consistent heuristic, deterministic token IDs, independent dot-product/softmax/value calculation, causal mask, temperature/weight effects, finite limits, input validation.");
console.log(JSON.stringify({bfs:[bfs.cost,bfs.expansions.length],ucs:[ucs.cost,ucs.expansions.length],astar:[astar.cost,astar.expansions.length],biased:[biased.cost,biased.expansions.length],maskedOutput:base.output,unmaskedOutput:unmasked.output}));
