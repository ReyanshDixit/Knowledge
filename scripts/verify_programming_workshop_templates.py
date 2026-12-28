from pathlib import Path
from tempfile import TemporaryDirectory
import json
import os
import shutil
import sqlite3
import subprocess

ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/"content/programming-languages-lab.js"
fixture_script="""const lab=require(process.argv[1]); const inputs=[lab.records,[]]; console.log(JSON.stringify(inputs.map(input=>({expected:lab.report(input,24,2).output,sources:Object.fromEntries(Object.keys(lab.languages).map(lang=>[lang,lab.source(lang,input,24,2)]))}))));"""
fixtures=json.loads(subprocess.check_output(["node","-e",fixture_script,str(SOURCE)],text=True))
extensions={"python":".py","js":".js","ts":".ts","bash":".sh","go":".go","rust":".rs"}
tools={"python":"python","js":"node","ts":"node","bash":"bash","go":"go","rust":"rustc"}
verified=set()
with TemporaryDirectory(prefix="knowledge-template-tests-",dir=ROOT.parent) as temp:
    scratch=Path(temp)
    env={**os.environ,"GOPROXY":"off","GOSUMDB":"off","GOENV":"off","GOTOOLCHAIN":"local","CGO_ENABLED":"0","GOCACHE":str(scratch/"gocache"),"GOMODCACHE":str(scratch/"gomodcache"),"GOPATH":str(scratch/"gopath"),"TMPDIR":str(scratch)}
    for i,fixture in enumerate(fixtures):
        for lang,source in fixture["sources"].items():
            if lang=="sql":
                ddl,query=source.split("WITH queues",1)
                with sqlite3.connect(":memory:") as conn:
                    conn.executescript(ddl)
                    cursor=conn.execute("WITH queues"+query)
                    output=",".join(x[0] for x in cursor.description)+"\n"+"\n".join(",".join(str(x) for x in row) for row in cursor.fetchall())
            else:
                executable=shutil.which(tools[lang])
                if executable is None:
                    continue
                if lang=="go" and not subprocess.run([executable,"version"],env=env,capture_output=True,text=True,timeout=5).stdout.startswith("go version go"):
                    continue
                path=scratch/f"example-{i}{extensions[lang]}";path.write_text(source,encoding="utf-8")
                if lang=="python":command=[executable,str(path)]
                elif lang in ("js","ts"):command=[executable,str(path)]
                elif lang=="bash":command=[executable,"--noprofile","--norc",str(path)]
                elif lang=="go":command=[executable,"run",str(path)]
                else:
                    binary=scratch/f"rust-check-{i}"
                    subprocess.run([executable,str(path),"-o",str(binary)],check=True,timeout=90,cwd=scratch,env=env)
                    command=[str(binary)]
                result=subprocess.run(command,cwd=scratch,env=env,timeout=90,capture_output=True,text=True)
                assert result.returncode==0,(lang,result.stderr)
                output=result.stdout.strip()
            assert output==fixture["expected"], (lang,i,output,fixture["expected"])
            verified.add(lang)
            print(f"PASS authored {lang} template, fixture {i}")
print("Verified runtimes:", ", ".join(sorted(verified)))
print("Unavailable runtimes (source reviewed, not executed):", ", ".join(sorted(set(tools)-verified)) or "none")
