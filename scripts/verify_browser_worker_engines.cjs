'use strict';
// Tests the exact worker function with actual pinned interpreter/compiler bytes.
// This Node VM harness is not a browser isolation test. Use verify_programming_shell.py for that.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const source=fs.readFileSync(path.join(__dirname,'../content/programming-shell.js'),'utf8');
const worker=source.slice(source.indexOf('  function executeInWorker(){'),source.indexOf('  function isolatedFrame('));
const directory=process.argv[2];
if(!directory)throw Error('Pass a directory containing the pinned runtime assets.');
const plannerSource=source.slice(source.indexOf('  const MAX_CODE='),source.indexOf('  function executeInWorker(){'));
function plan(language,requires){
  const context=vm.createContext({language,requires});
  return vm.runInContext(plannerSource+'; assetSpecs(language,normalizeRequires(language,requires))',context);
}
function assetsFor(language,requires){
  const files={};
  for(const [name,_url,hash] of plan(language,requires)){
    const bytes=fs.readFileSync(path.join(directory,name));
    if(crypto.createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('Unexpected runtime bytes: '+name);
    files[name]=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
  }
  return files;
}
function assertPlan(){
  const numpy=plan('python',['numpy']);const pandas=plan('python',['pandas']);const bare=plan('python',[]);
  if(numpy.length!==bare.length+1||pandas.length!==bare.length+5||bare.some(spec=>spec[0].endsWith('.whl'))||numpy.some(spec=>spec[0].startsWith('pandas-')))throw Error('Package capability graph is too broad.');
  for(const [language,requires] of [['python',['requests']],['python','numpy'],['sql',['numpy']]]){
    try{plan(language,requires);}catch(error){if(String(error).includes('Unsupported lesson package declaration'))continue;throw error;}
    throw Error('Unexpected package declaration accepted: '+JSON.stringify({language,requires}));
  }
  const lock=JSON.parse(fs.readFileSync(path.join(directory,'pyodide-lock.json'),'utf8'));
  const pending=['pandas'],visited=new Set(),specs=new Map(pandas.map(([name,_url,hash])=>[name,hash]));
  while(pending.length){const name=pending.pop();if(visited.has(name))continue;visited.add(name);const pkg=lock.packages[name];if(!pkg||specs.get(pkg.file_name)!==pkg.sha256)throw Error('Wheel differs from official lock graph: '+name);pending.push(...pkg.depends);}
  if(visited.size!==5)throw Error('Unexpected Pandas dependency graph.');
  console.log('Declared package graphs, official lock hashes, and unknown package declarations verified.');
}
class BlobSync{constructor(parts,options){this.parts=parts;this.type=options?.type;}asText(){return Buffer.concat(this.parts.map(part=>typeof part==='string'?Buffer.from(part):Buffer.from(part))).toString();}}
async function execute(language,code,expected,requires=[],shouldPass=true){
  const files=assetsFor(language,requires);
  const out=[],urls=new Map();let next=0;
  class RuntimeURL extends URL{static createObjectURL(blob){const key='blob:null/'+(++next);urls.set(key,blob);return key;}static revokeObjectURL(key){urls.delete(key);}}
  const global={MessageChannel,Event,EventTarget,DOMException,postMessage:msg=>out.push(msg),URL:RuntimeURL,Blob:BlobSync,Response,Request,Headers,AbortSignal,AbortController,TextEncoder,TextDecoder,crypto:globalThis.crypto,atob,btoa,performance,structuredClone,setTimeout,clearTimeout,setInterval,clearInterval,queueMicrotask,location:new URL('blob:null/test'),navigator:{userAgent:'Firefox'},fetch:()=>{throw Error('network blocked')},self:null};
  global.self=global;
  const context=vm.createContext(global);
  global.importScripts=url=>{const data=urls.get(url);if(!data)throw Error('Unknown import '+url);vm.runInContext(data.asText(),context,{filename:url});};
  vm.runInContext(worker+'; executeInWorker()',context);
  let timeout;
  try{await Promise.race([global.onmessage({data:{kind:'run',language,requires,code,input:'',files}}),new Promise((_,reject)=>timeout=setTimeout(()=>reject(Error(language+' timed out')),20000))]);}
  finally{clearTimeout(timeout);}
  if(!out.some(x=>x.kind==='done'&&x.ok===shouldPass)||!out.filter(x=>x.kind==='output').map(x=>x.text).join('').includes(expected))throw Error(JSON.stringify({language,out}));
  console.log(language+': actual runtime output passed (VM shim, not browser E2E)');return out;
}
(async()=>{
  assertPlan();
  await execute('javascript','console.log(2+4)','6');
  await execute('typescript','const n: number = 6; console.log(n);','6');
  await execute('sql','create table t(x INT); insert into t values(2),(4); select sum(x) as total from t;','total\n6');
  await execute('python','import json\nprint(2+4)\nprint(json.dumps({"answer": 6}))','{"answer": 6}');
  await execute('python','import numpy as np\nprint(np.array([1,2,3]).sum())','6',['numpy']);
  await execute('python','import pandas as pd\nprint(pd.DataFrame({"tokens":[2,4]}).tokens.sum())','6',['pandas']);
  await execute('python','import pandas','Unavailable import',['numpy'],false);
  await execute('python','import numpy','Unavailable import',[],false);
  await execute('python','import requests','Unavailable import',['pandas'],false);
  const bounded=await execute('javascript','console.log(\"é\".repeat(20000))','é',[],false);
  if(bounded.filter(x=>x.kind==='output').reduce((n,x)=>n+Buffer.byteLength(x.text),0)>16384||!bounded.some(x=>x.reason==='Output limit reached.'))throw Error('Multibyte output cap failed.');
  console.log('16 KiB UTF-8 worker output boundary verified.');
  await execute('javascript','try {await fetch("https://example.com");} catch { console.log("network-rejected"); }','network-rejected');
})().catch(error=>{console.error(error);process.exitCode=1;});
