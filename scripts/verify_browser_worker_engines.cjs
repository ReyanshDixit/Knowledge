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
const files={};
for(const [_,name,hash] of source.matchAll(/\['([^']+)',(?:PY\+'[^']+'|'https:[^']+'),'([a-f0-9]{64})'\]/g)){
  const bytes=fs.readFileSync(path.join(directory,name));
  if(crypto.createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('Unexpected runtime bytes: '+name);
  files[name]=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
}
class BlobSync{constructor(parts,options){this.parts=parts;this.type=options?.type;}asText(){return Buffer.concat(this.parts.map(part=>typeof part==='string'?Buffer.from(part):Buffer.from(part))).toString();}}
async function execute(language,code,expected){
  const out=[],urls=new Map();let next=0;
  class RuntimeURL extends URL{static createObjectURL(blob){const key='blob:null/'+(++next);urls.set(key,blob);return key;}static revokeObjectURL(key){urls.delete(key);}}
  const global={MessageChannel,Event,EventTarget,DOMException,postMessage:msg=>out.push(msg),URL:RuntimeURL,Blob:BlobSync,Response,Request,Headers,AbortSignal,AbortController,TextEncoder,TextDecoder,crypto:globalThis.crypto,performance,structuredClone,setTimeout,clearTimeout,setInterval,clearInterval,queueMicrotask,location:new URL('blob:null/test'),navigator:{userAgent:'Firefox'},fetch:()=>{throw Error('network blocked')},self:null};
  global.self=global;
  const context=vm.createContext(global);
  global.importScripts=url=>{const data=urls.get(url);if(!data)throw Error('Unknown import '+url);vm.runInContext(data.asText(),context,{filename:url});};
  vm.runInContext(worker+'; executeInWorker()',context);
  let timeout;
  try{await Promise.race([global.onmessage({data:{kind:'run',language,code,input:'',files}}),new Promise((_,reject)=>timeout=setTimeout(()=>reject(Error(language+' timed out')),20000))]);}
  finally{clearTimeout(timeout);}
  if(!out.some(x=>x.kind==='done'&&x.ok)||!out.filter(x=>x.kind==='output').map(x=>x.text).join('').includes(expected))throw Error(JSON.stringify({language,out}));
  console.log(language+': actual runtime output passed (VM shim, not browser E2E)');
}
(async()=>{
  await execute('javascript','console.log(2+4)','6');
  await execute('typescript','const n: number = 6; console.log(n);','6');
  await execute('sql','create table t(x INT); insert into t values(2),(4); select sum(x) as total from t;','total\n6');
  await execute('python','import json\nprint(2+4)\nprint(json.dumps({"answer": 6}))','{"answer": 6}');
  await execute('javascript','try {await fetch("https://example.com");} catch { console.log("network-rejected"); }','network-rejected');
})().catch(error=>{console.error(error);process.exitCode=1;});
