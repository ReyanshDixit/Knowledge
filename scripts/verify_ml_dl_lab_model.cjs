const assert=require("node:assert/strict"),m=require("../content/ml-dl-lab-model.js");
const train=t=>{while(t.step<t.steps)t.advance();assert(t.history.every(p=>Number.isFinite(p.loss)&&p.loss>=0));return t};
const rows=JSON.stringify([m.mlTrain,m.mlTest,m.xorTrain,m.xorTest]);
assert(m.mlTrain.every(a=>!m.mlTest.some(b=>a.id===b.id)));
assert(m.xorTrain.every(a=>!m.xorTest.some(b=>a.x1===b.x1&&a.x2===b.x2)));
assert.throws(()=>m.createML(m.mlDefaults).evaluate());
assert.throws(()=>m.createDL(m.dlDefaults).evaluate());
const ml=train(m.createML(m.mlDefaults)),ml2=train(m.createML(m.mlDefaults));
assert.deepEqual(ml.weights,ml2.weights);assert.deepEqual(ml.history,ml2.history);assert(ml.history.at(-1).loss<ml.history[0].loss);
assert(ml.weights.some(v=>v!==0));
const r=ml.evaluate(.5),w=JSON.stringify(ml.weights);
assert.equal(r.test.accuracy,10/12);assert.equal(r.test.tp+r.test.fp+r.test.tn+r.test.fn,12);
assert.equal(r.test.precision,r.test.tp/(r.test.tp+r.test.fp));assert.equal(r.test.recall,r.test.tp/(r.test.tp+r.test.fn));
assert.equal(ml.evaluate(1).test.precision,null);assert.equal(ml.evaluate(0).test.recall,1);assert.equal(JSON.stringify(ml.weights),w);
assert.deepEqual(m.features({...m.mlTest[0],y:1-m.mlTest[0].y},"study"),m.features(m.mlTest[0],"study"));
assert(m.features(m.mlTest[0],"memorize").slice(3).every(v=>v===0));
const memory=train(m.createML({...m.mlDefaults,mode:"memorize"})).evaluate();
assert.equal(memory.train.accuracy,1);assert.equal(memory.test.accuracy,r.test.accuracy);
const leak=train(m.createML({...m.mlDefaults,mode:"leak"})).evaluate();assert(leak.invalid);assert.equal(leak.test.accuracy,1);
assert.notEqual(train(m.createML({...m.mlDefaults,mode:"hours"})).evaluate().test.accuracy,r.test.accuracy);
assert.notEqual(train(m.createML({...m.mlDefaults,rate:.01})).history.at(-1).loss,ml.history.at(-1).loss);
for(const mode of ["hours","study","memorize","leak"])for(const rate of [.01,1])for(const steps of [20,600])train(m.createML({mode,rate,steps}));
for(const invalid of [{mode:"x"},{rate:0},{rate:Infinity},{steps:19},{steps:601},{steps:20.5}])assert.throws(()=>m.createML({...m.mlDefaults,...invalid}));
assert.throws(()=>ml.evaluate(-.1));
const net=m.initNet(4),g=m.gradient(net,m.xorTrain),eps=1e-5;
const loss=()=>m.xorTrain.reduce((sum,row)=>sum+m.bce(m.forward(net,row).p,row.y),0)/m.xorTrain.length;
function check(read,write,grad){
 const initial=read();write(initial+eps);const upper=loss();write(initial-eps);const lower=loss();write(initial);
 assert(Math.abs((upper-lower)/(2*eps)-grad)<1e-7);
}
for(let j=0;j<4;j++){
 for(let i=0;i<2;i++)check(()=>net.W[j][i],v=>net.W[j][i]=v,g.W[j][i]);
 check(()=>net.b[j],v=>net.b[j]=v,g.b[j]);check(()=>net.v[j],v=>net.v[j]=v,g.v[j]);
}
check(()=>net.c,v=>net.c=v,g.c);
const initial=JSON.stringify(net),dl=train(m.createDL(m.dlDefaults)),dl2=train(m.createDL(m.dlDefaults));
assert.notEqual(JSON.stringify(dl.net),initial);assert.deepEqual(dl.net,dl2.net);assert.deepEqual(dl.history,dl2.history);
assert(dl.history.at(-1).loss<.01);assert.equal(dl.evaluate().test.accuracy,1);
const tiny=train(m.createDL({...m.dlDefaults,hidden:1}));assert(tiny.evaluate().train.accuracy<1);
assert.notEqual(train(m.createDL({...m.dlDefaults,rate:.01})).history.at(-1).loss,dl.history.at(-1).loss);
for(const hidden of [1,8])for(const rate of [.01,1])for(const steps of [20,3000])train(m.createDL({hidden,rate,steps}));
for(const invalid of [{hidden:0},{hidden:9},{hidden:2.5},{rate:0},{rate:Infinity},{steps:19},{steps:3001},{steps:20.5}])assert.throws(()=>m.createDL({...m.dlDefaults,...invalid}));
assert.equal(JSON.stringify([m.mlTrain,m.mlTest,m.xorTrain,m.xorTest]),rows);
console.log("PASS: genuine training, deterministic weights/history, exact held-out separation, finite limits, input validation, feature/threshold/rate/capacity effects, overfit/leakage, precision/recall and numerical gradient check for every network parameter.");
console.log(JSON.stringify({ml:r.test.accuracy,mlMemorizedTrain:memory.train.accuracy,mlMemorizedTest:memory.test.accuracy,mlLeakedInvalid:leak.test.accuracy,dlInitialLoss:dl.history[0].loss,dlFinalLoss:dl.history.at(-1).loss,dlTest:dl.evaluate().test.accuracy,dlOneUnit:tiny.evaluate().test.accuracy}));
