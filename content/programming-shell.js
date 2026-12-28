(() => {
  'use strict';
  const MAX_CODE=8192, MAX_OUTPUT=16384, MAX_INPUT=4096;
  const BROWSER_LANGUAGES=new Set(['python','typescript','javascript','sql']);
  const LOCAL_LANGUAGES=new Set(['python','typescript','javascript','sql','rust','go','bash']);
  const LOCAL_URL='http://127.0.0.1:8787/run';
  const PY='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
  const runtimeAssets={
    python:[['pyodide.js',PY+'pyodide.js','b4cb23a53aba19c221659b9fb40a2f18281d685691dc06647fb0afd0681baf98'],['pyodide.asm.js',PY+'pyodide.asm.js','6b4c90de5b7172873f04f21884d0e9d2274e305fe32116558fe3e4fbe3618d51'],['pyodide.asm.wasm',PY+'pyodide.asm.wasm','a50dd1843f805a0b7c45b61037ee0d7b26dfe85efe0e18ef95a34ad24e401f5f'],['python_stdlib.zip',PY+'python_stdlib.zip','16611534726e5d8ac2bd8f926410b2dcb8d6f49aa24913463533b457a2115c16'],['pyodide-lock.json',PY+'pyodide-lock.json','9c45b916001a750f4102fc287494f3eab215909c7535c626a20db80fd6333e2c']],
    typescript:[['typescript.js','https://cdn.jsdelivr.net/npm/typescript@5.8.3/lib/typescript.js','dd17428736a07e1db1a138d8a14295ddb2699ba780ee15038acdd2c6da5373a0']],
    sql:[['sql-wasm.js','https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js','694ca5b36aa3e6e71f417819d7df390b65343665fcfa5c69015ca33d93d291b3'],['sql-wasm.wasm','https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.wasm','0734155c83e493983d1f2ff5b09a4fab6e35a32e9449c7e4e545756439f62d73']]
  };
  // Exact wheel graph from the hash-pinned Pyodide v0.27.7 lockfile. No package name from edited code becomes a network URL.
  const pythonWheels={
    numpy:['numpy-2.0.2-cp312-cp312-pyodide_2024_0_wasm32.whl',PY+'numpy-2.0.2-cp312-cp312-pyodide_2024_0_wasm32.whl','ebb61241d962b98b21597d7ce43b67668a6d5bab3acec4fbe958657320d7cd08'],
    pandas:['pandas-2.2.3-cp312-cp312-pyodide_2024_0_wasm32.whl',PY+'pandas-2.2.3-cp312-cp312-pyodide_2024_0_wasm32.whl','5502f0f94f93a482b851d0b8ca43be692c1b8d20215a168313656847ff74d63a'],
    dateutil:['python_dateutil-2.9.0.post0-py2.py3-none-any.whl',PY+'python_dateutil-2.9.0.post0-py2.py3-none-any.whl','02811ea3714f6697d639c07dc5ec63f5774dc7a688e4e1cbbe9beb2f33c3e6c9'],
    six:['six-1.16.0-py2.py3-none-any.whl',PY+'six-1.16.0-py2.py3-none-any.whl','f61235bc3a15086f0369585e5071ae9ba0bd244a111d12b37f683862e6850c0a'],
    pytz:['pytz-2024.1-py2.py3-none-any.whl',PY+'pytz-2024.1-py2.py3-none-any.whl','fcfc168155da8d19057b17bee735fef71dc3a39f1dccd83514e16ecc6abaddc4']
  };
  const verifiedAssets=new Map();
  function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
  const byteLength=value=>new TextEncoder().encode(value).byteLength;
  function fitOutput(value,limit){const text=String(value);const sample=text.slice(0,limit+1);const bytes=new TextEncoder().encode(sample);return bytes.length<=limit&&sample.length===text.length?sample:new TextDecoder().decode(bytes.subarray(0,limit),{stream:true});}
  function normalizeRequires(language,declared){
    if(declared===undefined)return Object.freeze([]);
    if(!Array.isArray(declared)||declared.length>2||declared.some(name=>name!=='numpy'&&name!=='pandas')||(language!=='python'&&declared.length))throw Error('Unsupported lesson package declaration. Only Python lessons may declare NumPy or Pandas. No package was loaded.');
    return Object.freeze([...new Set(declared)].sort());
  }
  function assetSpecs(language,requires){
    const specs=[...(runtimeAssets[language]||[])];
    if(language==='python'){
      if(requires.includes('numpy')||requires.includes('pandas'))specs.push(pythonWheels.numpy);
      if(requires.includes('pandas'))specs.push(pythonWheels.pandas,pythonWheels.dateutil,pythonWheels.six,pythonWheels.pytz);
    }
    return specs;
  }
  async function assets(language,requires,signal){
    const specs=assetSpecs(language,requires);
    if(!specs.length)return {};
    if(!globalThis.crypto?.subtle)throw Error('Runtime integrity checks require HTTPS or localhost.');
    // Cache immutable asset bytes, never the complete package set or an interpreter. Every run receives only its lesson's approved graph.
    const result=Object.create(null);
    await Promise.all(specs.map(async ([name,url,hash])=>{
      const key=name+':'+hash;
      if(verifiedAssets.has(key)){result[name]=verifiedAssets.get(key);return;}
      const response=await fetch(url,{signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error(`Could not download the pinned runtime asset ${name} (${response.status}).`);
      const bytes=await response.arrayBuffer();
      if(bytes.byteLength>16*1024*1024)throw Error('Unexpected runtime asset size.');
      const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
      if(digest!==hash)throw Error(`Runtime integrity check failed for ${name}.`);
      verifiedAssets.set(key,bytes);result[name]=bytes;
    }));
    return result;
  }
  function executeInWorker(){
    const output=globalThis.postMessage.bind(globalThis);
    const nativeImport=globalThis.importScripts.bind(globalThis);
    const maxOutput=16384;
    let total=0, stopped=false;
    function emit(value,stream='stdout'){
      if(stopped)return;
      const text=String(value);const room=maxOutput-total;
      if(room<=0){stopped=true;throw Error('Output limit reached.');}
      const sample=text.slice(0,room+1),bytes=new TextEncoder().encode(sample);
      const truncated=bytes.byteLength>room||sample.length!==text.length;
      const chunk=truncated?new TextDecoder().decode(bytes.subarray(0,room),{stream:true}):sample;
      total+=new TextEncoder().encode(chunk).byteLength;output({kind:'output',stream,text:chunk});
      if(truncated||total>=maxOutput){stopped=true;throw Error('Output limit reached.');}
    }
    function format(value){if(typeof value==='string')return value;if(value===undefined)return 'undefined';if(typeof value==='bigint')return String(value)+'n';if(value&&typeof value.message==='string'&&typeof value.name==='string')return `${value.name}: ${value.message}`;try{const json=JSON.stringify(value);return json===undefined?String(value):json;}catch{return String(value);}}
    globalThis.console=Object.freeze({log:(...v)=>emit(v.map(format).join(' ')+'\n'),info:(...v)=>emit(v.map(format).join(' ')+'\n'),warn:(...v)=>emit(v.map(format).join(' ')+'\n','stderr'),error:(...v)=>emit(v.map(format).join(' ')+'\n','stderr'),debug:(...v)=>emit(v.map(format).join(' ')+'\n')});
    globalThis.onmessage=async event=>{
      if(event.data?.kind!=='run')return;
      const {language,requires=[],code,input,files}=event.data;
      globalThis.onmessage=null;
      try{
        if(!Array.isArray(requires)||requires.length>2||requires.some(name=>name!=='numpy'&&name!=='pandas')||(language!=='python'&&requires.length))throw Error('Unsupported lesson package declaration.');
        const prefix='https://knowledge-runtime.invalid/';
        const names=Object.keys(files);
        const fileName=value=>{const url=typeof value==='string'?value:value.url??String(value);if(!url.startsWith(prefix))throw Error('Network is disabled inside the runner.');const name=url.slice(prefix.length);if(!names.includes(name))throw Error('This package is not installed in the offline browser runtime: '+name);return name;};
        const mime=name=>name.endsWith('.wasm')?'application/wasm':name.endsWith('.js')?'text/javascript':name.endsWith('.json')?'application/json':'application/octet-stream';
        globalThis.fetch=async value=>{const name=fileName(value);return new Response(files[name],{status:200,headers:{'Content-Type':mime(name)}});};
        globalThis.importScripts=(...paths)=>{for(const path of paths){const name=fileName(path);if(!name.endsWith('.js'))throw Error('Not a runtime script.');const url=URL.createObjectURL(new Blob([files[name]],{type:'text/javascript'}));try{nativeImport(url);}finally{URL.revokeObjectURL(url);}}};
        const lines=input.length?input.split(/\r?\n/):[];if(input.endsWith('\n'))lines.pop();let inputIndex=0;
        if(language==='python'){
          importScripts(prefix+'pyodide.js');
          const py=await loadPyodide({indexURL:prefix,stdin:()=>inputIndex<lines.length?lines[inputIndex++]:null,stdout:s=>emit(s+'\n'),stderr:s=>emit(s+'\n','stderr'),env:{HOME:'/home/pyodide'}});
          if(requires.length){
            const packageErrors=[];
            try{
              await py.loadPackage(requires,{messageCallback:()=>{},errorCallback:s=>packageErrors.push(String(s))});
              if(packageErrors.length||requires.some(name=>!Object.prototype.hasOwnProperty.call(py.loadedPackages,name)))throw Error(packageErrors.join(' ').slice(0,1024)||'One or more declared packages did not load.');
            }catch(error){throw Error('The declared lesson libraries could not be loaded from the verified offline assets. '+(error?.message??String(error)));}
          }
          output({kind:'started'});
          try{await py.runPythonAsync(code);}
          catch(error){
            const message=error?.message??String(error);
            if(message.includes('ModuleNotFoundError'))throw Error(message.split(/\nThe module .* is included in the Pyodide distribution/)[0]+'\nUnavailable import: this lesson allows the Python standard library'+(requires.length?' and declared '+requires.join(', '):'')+'. Arbitrary package installation and external services are disabled.');
            throw error;
          }
        }else if(language==='sql'){
          importScripts(prefix+'sql-wasm.js');
          const SQL=await initSqlJs({wasmBinary:files['sql-wasm.wasm']});
          const db=new SQL.Database();output({kind:'started'});
          try{for(const statement of db.iterateStatements(code)){
            let headings=false,rows=0;
            while(statement.step()){
              if(!headings){emit(statement.getColumnNames().join('  |  ')+'\n');headings=true;}
              emit(statement.get().map(v=>v===null?'NULL':format(v)).join('  |  ')+'\n');rows++;
              if(rows>=200){emit('… row limit reached\n');break;}
            }
            if(!headings)emit('Statement completed.\n');
          }}finally{db.close();}
        }else{
          let source=code;
          if(language==='typescript'){
            importScripts(prefix+'typescript.js');
            const result=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None},reportDiagnostics:true});
            const errs=(result.diagnostics||[]).filter(d=>d.category===ts.DiagnosticCategory.Error);
            if(errs.length)throw Error(errs.map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')).join('\n'));
            source=result.outputText;
          }
          const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
          output({kind:'started'});
          await new AsyncFunction('input',source)(()=>inputIndex<lines.length?lines[inputIndex++]:null);
        }
        output({kind:'done',ok:true});
      }catch(error){try{emit((error?.message??String(error))+'\n','stderr');}catch{}output({kind:'done',ok:false,reason:stopped?'Output limit reached.':'Program error.'});}
    };
  }
  function isolatedFrame(workerSource){
    const csp="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:; worker-src blob:; child-src blob:; connect-src 'none'; img-src 'none'; style-src 'none'; base-uri 'none'; form-action 'none'";
    const script=`(()=>{let worker=null,port=null;const source=${JSON.stringify(workerSource).replace(/</g,'\\u003c')};window.addEventListener('message',function receive(event){if(event.source!==parent||port||event.data?.kind!=='knowledge-shell-init'||event.ports.length!==1)return;port=event.ports[0];window.removeEventListener('message',receive);port.onmessage=e=>{if(e.data?.kind!=='run'||worker)return;try{const blob=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));worker=new Worker(blob);URL.revokeObjectURL(blob);worker.onmessage=m=>port.postMessage(m.data);worker.onerror=err=>port.postMessage({kind:'done',ok:false,reason:err.message||'Browser runtime error.'});worker.postMessage(e.data,Object.values(e.data.files));}catch(err){port.postMessage({kind:'done',ok:false,reason:err.message||'Could not create the isolated worker.'});}};port.postMessage({kind:'ready'});});window.addEventListener('pagehide',()=>worker?.terminate());})();`;
    const frame=node('iframe');frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';frame.setAttribute('aria-hidden','true');frame.style.display='none';frame.srcdoc='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><script>'+script+'<\/script>';
    return frame;
  }
  const keywordPatterns={python:'and|as|assert|async|await|break|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|True|try|while|with|yield',rust:'as|async|await|break|const|continue|crate|else|enum|extern|false|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|true|type|unsafe|use|where|while',go:'break|case|chan|const|continue|default|defer|else|fallthrough|false|for|func|go|goto|if|import|interface|map|nil|package|range|return|select|struct|switch|true|type|var',typescript:'abstract|as|async|await|break|case|class|const|continue|declare|default|delete|do|else|enum|export|extends|false|for|from|function|if|implements|import|in|interface|keyof|let|namespace|new|null|of|private|protected|public|readonly|return|static|switch|throw|true|try|type|typeof|undefined|var|void|while',sql:'SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|CREATE|TABLE|INTO|VALUES|JOIN|ON|AS|GROUP|BY|ORDER|HAVING|LIMIT|DROP|ALTER|DISTINCT|NULL|AND|OR|NOT|WITH|UNION|LEFT|RIGHT|PRIMARY|KEY|DEFAULT|COUNT|AVG|SUM|MIN|MAX',bash:'if|then|else|elif|fi|for|while|until|do|done|case|esac|function|local|export|set|unset|readonly|in|return|exit|echo|printf|source'};
  function highlight(pre,code,language){
    pre.replaceChildren();const keys=keywordPatterns[language==='javascript'?'typescript':language]||'';
    const comment=language==='python'||language==='bash'?'#[^\\n]*':language==='sql'?'--[^\\n]*':'//[^\\n]*';
    const re=new RegExp(`(${comment}|/\\*[\\s\\S]*?\\*/)|("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\x60(?:\\\\.|[^\x60\\\\])*\x60)|(\\b(?:${keys})\\b)|(\\b\\d+(?:\\.\\d+)?\\b)`,language==='sql'?'gi':'g');
    let last=0;for(const match of code.matchAll(re)){pre.append(document.createTextNode(code.slice(last,match.index)));pre.append(node('span','ks-token-'+(match[1]?'comment':match[2]?'string':match[3]?'keyword':'number'),match[0]));last=match.index+match[0].length;}pre.append(document.createTextNode(code.slice(last)+'\n'));
  }
  function mount(container,example){
    if(!container||typeof example?.code!=='string'||!LOCAL_LANGUAGES.has(example.language))throw Error('Invalid Knowledge shell example.');
    container.disposeShell?.();
    const language=example.language,starterCode=example.code,starterInput=typeof example.stdin==='string'?example.stdin:'';
    let requires=Object.freeze([]),declarationError='';
    try{requires=normalizeRequires(language,example.requires);}catch(error){declarationError=error.message;}
    const shell=node('section','knowledge-shell');shell.setAttribute('aria-label',`${language} code shell`);
    const header=node('div','ks-header');const dots=node('span','ks-dots');dots.setAttribute('aria-hidden','true');for(let i=0;i<3;i++)dots.append(node('i'));header.append(dots,node('span','ks-title','Shell'));
    const editor=node('div','ks-editor');const gutter=node('pre','ks-gutter');gutter.setAttribute('aria-hidden','true');const area=node('div','ks-editor-area');const colored=node('pre','ks-highlight');colored.setAttribute('aria-hidden','true');const field=node('textarea','ks-input');field.value=starterCode;field.setAttribute('aria-label',`Edit ${language} code`);field.spellcheck=false;field.autocomplete='off';field.autocapitalize='off';field.wrap='off';field.maxLength=MAX_CODE;area.append(colored,field);editor.append(gutter,area);
    const actions=node('div','ks-actions');const run=node('button','ks-run','Run');const stop=node('button','ks-stop','Stop');const reset=node('button','ks-reset','Reset');for(const b of [run,stop,reset])b.type='button';stop.disabled=true;actions.append(run,stop,reset);
    const output=node('pre','ks-output');output.setAttribute('role','log');output.setAttribute('aria-label','Program output');output.setAttribute('aria-live','polite');output.textContent=declarationError||'';
    const inputDetails=node('details','ks-stdin');const inputSummary=node('summary','ks-stdin-toggle');inputSummary.setAttribute('aria-label','Program input');inputSummary.title='Program input';inputSummary.append(node('span','ks-stdin-icon','⌨'));inputSummary.firstChild.setAttribute('aria-hidden','true');inputDetails.open=Boolean(starterInput);const stdin=node('textarea','ks-stdin-input');stdin.setAttribute('aria-label','Program input');stdin.placeholder='Program input';stdin.maxLength=MAX_INPUT;stdin.rows=2;stdin.value=starterInput;inputDetails.append(inputSummary,stdin);
    shell.append(header,editor,actions,inputDetails,output);container.replaceChildren(shell);
    for(const control of [field,run,stop,reset,inputSummary,stdin]){control.addEventListener('pointerdown',()=>{control.dataset.pointerFocus='true';});control.addEventListener('blur',()=>{delete control.dataset.pointerFocus;});control.addEventListener('keydown',event=>{if(event.key==='Tab'){delete control.dataset.pointerFocus;}});}
    let current=null,disposed=false;
    function refresh(){editor.style.height=Math.min(320,Math.max(132,field.value.split("\n").length*21+30))+"px";highlight(colored,field.value,language);gutter.textContent=field.value.split('\n').map((_,i)=>i+1).join('\n')+'\n';colored.scrollTop=field.scrollTop;colored.scrollLeft=field.scrollLeft;gutter.scrollTop=field.scrollTop;}
    field.addEventListener('input',refresh);field.addEventListener('scroll',()=>{colored.scrollTop=field.scrollTop;colored.scrollLeft=field.scrollLeft;gutter.scrollTop=field.scrollTop;});field.addEventListener('keydown',event=>{if(event.key===']'&&event.ctrlKey&&!event.shiftKey){event.preventDefault();field.setRangeText('  ',field.selectionStart,field.selectionEnd,'end');refresh();}});refresh();
    function setBusy(busy){run.disabled=busy;stop.disabled=!busy;reset.disabled=busy;shell.setAttribute('aria-busy',String(busy));}
    function append(text){const limit=MAX_OUTPUT-byteLength(output.textContent);if(limit<=0)return true;const chunk=fitOutput(text,limit);output.append(document.createTextNode(chunk));output.scrollTop=output.scrollHeight;return chunk.length!==String(text).length||byteLength(output.textContent)>=MAX_OUTPUT;}
    function finish(job,message){if(current!==job)return;current=null;clearTimeout(job.timer);job.controller.abort();job.port?.close();job.frame?.remove();setBusy(false);if(message){const note=(output.textContent&&!output.textContent.endsWith('\n')?'\n':'')+String(message).slice(0,1024)+'\n';if(byteLength(output.textContent)+byteLength(note)>MAX_OUTPUT)output.textContent=fitOutput(output.textContent,MAX_OUTPUT-byteLength(note));append(note);}}
    function cancel(message){if(current)finish(current,message);}
    async function runCode(){
      if(disposed||current)return;
      if(declarationError){output.textContent=declarationError;return;}
      if(new TextEncoder().encode(field.value).byteLength>MAX_CODE||new TextEncoder().encode(stdin.value).byteLength>MAX_INPUT){output.textContent='Code or input exceeds the lesson limits (8 KiB code, 4 KiB input). No code was run.';return;}
      const code=field.value,input=stdin.value;const job={controller:new AbortController(),frame:null,port:null,timer:null,ready:false,started:false};current=job;setBusy(true);output.textContent='';
      try{
        if(BROWSER_LANGUAGES.has(language)){
          append(requires.length?'Loading verified lesson runtime and '+requires.join(', ')+'…\n':'Loading verified local runtime…\n');job.timer=setTimeout(()=>finish(job,'Verified runtime download timed out. No code was run.'),120000);
          const files=await assets(language,requires,job.controller.signal);if(current!==job)return;
          const channel=new MessageChannel();job.port=channel.port1;const frame=isolatedFrame('('+executeInWorker.toString()+')()');job.frame=frame;
          frame.addEventListener('load',()=>{if(current===job)frame.contentWindow.postMessage({kind:'knowledge-shell-init'},'*',[channel.port2]);},{once:true});
          channel.port1.onmessage=event=>{if(current!==job)return;const msg=event.data;if(msg?.kind==='ready'&&!job.ready){
            job.ready=true;output.textContent=requires.length?'Preparing '+requires.join(', ')+' in the isolated lesson runtime…\n':'Preparing isolated runtime…\n';clearTimeout(job.timer);job.timer=setTimeout(()=>finish(job,'Runtime initialization timed out. No code was run.'),60000);
            const copy=Object.fromEntries(Object.entries(files).map(([name,bytes])=>[name,bytes.slice(0)]));channel.port1.postMessage({kind:'run',language,requires,code,input,files:copy},Object.values(copy));
          }else if(msg?.kind==='started'&&job.ready&&!job.started){job.started=true;output.textContent='';clearTimeout(job.timer);job.timer=setTimeout(()=>finish(job,'Execution timed out.'),20000);}else if(msg?.kind==='output'){if(append(msg.text))finish(job,'Output limit reached.');}else if(msg?.kind==='done'){finish(job,msg.ok?(output.textContent?'Program finished.':'Program finished (no output).'):(msg.reason||'Program failed.'));}};
          shell.append(frame);
        }else{
          append('Connecting to the optional local sandbox…\n');job.timer=setTimeout(()=>finish(job,'Local sandbox timed out.'),45000);
          let response;try{response=await fetch(LOCAL_URL,{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({language,code,input}),signal:job.controller.signal});}catch(error){if(current!==job)return;throw Error('Local sandbox unavailable. Install Docker and start KnowledgeRunner.py on this Mac; static pages cannot compile or run this language. No code was run.');}
          const result=await response.json();if(current!==job)return;output.textContent='';append(result.stdout||'');append(result.stderr||'');finish(job,result.message||`Exit code ${result.exitCode??'unknown'}.`);
        }
      }catch(error){if(current===job)finish(job,error.message||String(error));}
    }
    run.addEventListener('click',runCode);stop.addEventListener('click',()=>cancel('Execution stopped.'));
    reset.addEventListener('click',()=>{field.value=starterCode;stdin.value=starterInput;inputDetails.open=Boolean(starterInput);refresh();output.textContent=declarationError||'';});
    function dispose(){disposed=true;cancel('');observer.disconnect();visibilityObserver?.disconnect();window.removeEventListener('pagehide',dispose);if(container.disposeShell===dispose){delete container.disposeShell;delete container.stopShell;}}
    const observer=new MutationObserver(()=>{if(!shell.isConnected)dispose();});observer.observe(document.documentElement,{subtree:true,childList:true});
    const visibilityObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const entry of entries)if(!entry.isIntersecting&&!shell.getClientRects().length)cancel('Execution stopped because the shell was hidden.');}):null;visibilityObserver?.observe(shell);
    window.addEventListener('pagehide',dispose,{once:true});container.disposeShell=dispose;container.stopShell=()=>cancel('Execution stopped.');return dispose;
  }
  window.mountKnowledgeShell=mount;
})();
