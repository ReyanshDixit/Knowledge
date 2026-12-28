"use strict";
const ProgrammingLanguagesLab=(()=>{
  const queues=["Billing","Account","Technical"];
  const defaults={sla:24,minPriority:2,language:"python"};
  const records=[
    {id:"T-01",queue:"Billing",status:"open",age:30,priority:3,include:true},
    {id:"T-02",queue:"Account",status:"open",age:12,priority:2,include:true},
    {id:"T-03",queue:"Technical",status:"closed",age:70,priority:3,include:true},
    {id:"T-04",queue:"Billing",status:"open",age:24,priority:2,include:true},
    {id:"T-05",queue:"Technical",status:"open",age:48,priority:1,include:true},
    {id:"T-06",queue:"Account",status:"open",age:55,priority:3,include:true},
    {id:"T-07",queue:"Technical",status:"open",age:6,priority:3,include:true}
  ];
  const languages={
    python:{name:"Python",note:"Use lists of records, a loop and a conditional expression to aggregate each queue.",chapter:"0-28",docs:"https://docs.python.org/3/tutorial/datastructures.html",shell:"The real Python shell runs standard-library code in the repository's isolated browser runtime. Initial runtime assets may need connectivity."},
    rust:{name:"Rust",note:"Use a fixed array of typed tuples, iterate by reference, and count eligible rows and breaches.",chapter:"1-13",docs:"https://doc.rust-lang.org/book/ch08-00-common-collections.html",shell:"Rust requires the existing optional local Docker runner on a Mac or Linux preview. A static site cannot invoke native Rust by itself."},
    go:{name:"Go",note:"Use a typed slice of Ticket structs, range loops and integer counters.",chapter:"2-28",docs:"https://go.dev/doc/effective_go",shell:"Go requires the existing optional local Docker runner on a Mac or Linux preview. A static site cannot invoke native Go by itself."},
    js:{name:"JavaScript",note:"Use arrays of objects and filter to select eligible rows and identify breaches.",chapter:"3-1",docs:"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter",shell:"The linked JavaScript/TypeScript lesson uses the real restricted TypeScript browser shell; the supplied plain JavaScript is valid TypeScript-compatible syntax. Runtime assets may need connectivity."},
    ts:{name:"TypeScript",note:"Use a typed Ticket array and filter. The type describes the records; it is not automatic runtime validation.",chapter:"3-2",docs:"https://www.typescriptlang.org/docs/handbook/2/everyday-types.html",shell:"The real TypeScript browser shell transpiles syntax and runs JavaScript in isolation; it does not perform full-project type checking. Runtime assets may need connectivity."},
    sql:{name:"SQL",note:"Use a temporary local table, LEFT JOIN, COUNT and conditional SUM; include queues with zero matches and a totals row.",chapter:"4-3",docs:"https://sqlite.org/lang_select.html",shell:"The real SQL shell uses a fresh isolated in-memory SQLite database. It reports table rows rather than console CSV. Runtime assets may need connectivity."},
    bash:{name:"Bash",note:"Use a bounded array of delimiter-separated rows, read each record and perform integer arithmetic with built-ins.",chapter:"5-2",docs:"https://www.gnu.org/software/bash/manual/bash.pdf#page=18",shell:"Bash requires the existing optional local Docker runner on a Mac or Linux preview. A static page cannot invoke the host shell. This sample uses only shell built-ins."}
  };
  function integer(value,low,high){return typeof value==="number"&&Number.isInteger(value)&&value>=low&&value<=high;}
  function validate(input,sla,minPriority){
    const issues=[],data=[],ids=new Set();
    if(!integer(sla,0,168))issues.push("SLA threshold must be an integer from 0 to 168.");
    if(!integer(minPriority,1,3))issues.push("Minimum priority must be from 1 to 3.");
    if(!Array.isArray(input)||input.length>30)return {data:[],issues:[...issues,"Use at most 30 synthetic rows."]};
    for(const row of input){
      if(row?.include===false)continue;
      if(!row||typeof row.id!=="string"||!/^T-\d{2}$/.test(row.id)||ids.has(row.id)){issues.push("Included ticket IDs must be unique T-## identifiers.");continue;}
      ids.add(row.id);
      const invalid=[];
      if(!queues.includes(row.queue))invalid.push("queue");
      if(!["open","closed"].includes(row.status))invalid.push("status");
      if(!integer(row.age,0,168))invalid.push("age (integer 0–168)");
      if(!integer(row.priority,1,3))invalid.push("priority (1–3)");
      if(invalid.length)issues.push(row.id+": invalid "+invalid.join(", ")+".");
      else data.push({id:row.id,queue:row.queue,status:row.status,age:row.age,priority:row.priority});
    }
    return {data,issues};
  }
  function report(input,sla,minPriority){
    const {data,issues}=validate(input,sla,minPriority);
    if(issues.length)return {valid:false,issues,data:[],groups:[],totals:null,output:""};
    const groups=queues.map(queue=>{
      const eligible=data.filter(row=>row.queue===queue&&row.status==="open"&&row.priority>=minPriority);
      return {queue,eligible:eligible.length,breached:eligible.filter(row=>row.age>=sla).length};
    });
    const totals={queue:"TOTAL",eligible:groups.reduce((n,row)=>n+row.eligible,0),breached:groups.reduce((n,row)=>n+row.breached,0)};
    const output=["queue,eligible,breached",...[...groups,totals].map(row=>`${row.queue},${row.eligible},${row.breached}`)].join("\n");
    return {valid:true,data,issues:[],groups,totals,output};
  }
  function source(language,input,sla,minPriority){
    const validated=validate(input,sla,minPriority);
    if(validated.issues.length||!languages[language])return "";
    const data=validated.data,json=JSON.stringify(data,null,2);
    if(language==="python")return `tickets = ${json}
queues = ["Billing", "Account", "Technical"]
sla = ${sla}
minimum_priority = ${minPriority}

print("queue,eligible,breached")
total_eligible = total_breached = 0
for queue in queues:
    eligible = [t for t in tickets
                if t["queue"] == queue
                and t["status"] == "open"
                and t["priority"] >= minimum_priority]
    breached = sum(t["age"] >= sla for t in eligible)
    print(f"{queue},{len(eligible)},{breached}")
    total_eligible += len(eligible)
    total_breached += breached
print(f"TOTAL,{total_eligible},{total_breached}")`;
    if(language==="js"||language==="ts"){
      const typed=language==="ts";
      return `${typed?'type Ticket = { id: string; queue: string; status: "open" | "closed"; age: number; priority: number };\n':''}const tickets${typed?": Ticket[]":""} = ${json};
const queues = ["Billing", "Account", "Technical"];
const sla = ${sla};
const minimumPriority = ${minPriority};

let totalEligible = 0;
let totalBreached = 0;
console.log("queue,eligible,breached");
for (const queue of queues) {
  const eligible = tickets.filter(t =>
    t.queue === queue && t.status === "open"
    && t.priority >= minimumPriority);
  const breached = eligible.filter(t => t.age >= sla).length;
  console.log(queue + "," + eligible.length + "," + breached);
  totalEligible += eligible.length;
  totalBreached += breached;
}
console.log("TOTAL," + totalEligible + "," + totalBreached);`;
    }
    if(language==="rust"){
      const tuples=data.map(r=>`        ("${r.id}", "${r.queue}", "${r.status}", ${r.age}, ${r.priority}),`).join("\n");
      return `fn main() {
    let tickets: [(&str, &str, &str, u32, u32); ${data.length}] = [
${tuples}
    ];
    let queues = ["Billing", "Account", "Technical"];
    let sla = ${sla};
    let minimum_priority = ${minPriority};
    let mut total_eligible = 0;
    let mut total_breached = 0;
    println!("queue,eligible,breached");
    for queue in queues {
        let mut eligible = 0;
        let mut breached = 0;
        for &(_, team, status, age, priority) in &tickets {
            if team == queue && status == "open"
                && priority >= minimum_priority {
                eligible += 1;
                if age >= sla {
                    breached += 1;
                }
            }
        }
        println!("{},{},{}", queue, eligible, breached);
        total_eligible += eligible;
        total_breached += breached;
    }
    println!("TOTAL,{},{}", total_eligible, total_breached);
}`;
    }
    if(language==="go"){
      const literals=data.map(r=>`        {"${r.id}", "${r.queue}", "${r.status}", ${r.age}, ${r.priority}},`).join("\n");
      return `package main

import "fmt"

type Ticket struct {
    ID, Queue, Status string
    Age, Priority int
}

func main() {
    tickets := []Ticket{
${literals}
    }
    queues := []string{"Billing", "Account", "Technical"}
    sla := ${sla}
    minimumPriority := ${minPriority}
    totalEligible, totalBreached := 0, 0
    fmt.Println("queue,eligible,breached")
    for _, queue := range queues {
        eligible, breached := 0, 0
        for _, t := range tickets {
            if t.Queue == queue && t.Status == "open" &&
                t.Priority >= minimumPriority {
                eligible++
                if t.Age >= sla {
                    breached++
                }
            }
        }
        fmt.Printf("%s,%d,%d\\n", queue, eligible, breached)
        totalEligible += eligible
        totalBreached += breached
    }
    fmt.Printf("TOTAL,%d,%d\\n", totalEligible, totalBreached)
}`;
    }
    if(language==="sql"){
      const values=data.map(r=>`('${r.id}', '${r.queue}', '${r.status}', ${r.age}, ${r.priority})`).join(",\n");
      return `CREATE TABLE tickets (
    id TEXT PRIMARY KEY,
    queue TEXT NOT NULL,
    status TEXT NOT NULL,
    age INTEGER NOT NULL,
    priority INTEGER NOT NULL
);
${values?'INSERT INTO tickets VALUES\n'+values+';\n':''}
WITH queues(ord, queue) AS (
    VALUES (1,'Billing'), (2,'Account'), (3,'Technical')
), report AS (
    SELECT q.ord, q.queue,
           COUNT(t.id) AS eligible,
           SUM(CASE WHEN t.age >= ${sla} THEN 1 ELSE 0 END) AS breached
    FROM queues q
    LEFT JOIN tickets t ON t.queue = q.queue
        AND t.status = 'open' AND t.priority >= ${minPriority}
    GROUP BY q.ord, q.queue
), combined AS (
    SELECT ord, queue, eligible, breached FROM report
    UNION ALL
    SELECT 4, 'TOTAL', SUM(eligible), SUM(breached) FROM report
)
SELECT queue, eligible, breached
FROM combined ORDER BY ord;`;
    }
    if(language==="bash"){
      const entries=data.map(r=>`  "${r.id}|${r.queue}|${r.status}|${r.age}|${r.priority}"`).join("\n");
      return `sla=${sla}
minimum_priority=${minPriority}
rows=(
${entries}
)
total_eligible=0
total_breached=0
printf 'queue,eligible,breached\\n'
for queue in Billing Account Technical; do
  eligible=0
  breached=0
  for row in "\${rows[@]}"; do
    IFS='|' read -r id team status age priority <<< "$row"
    if [[ "$team" == "$queue" && "$status" == "open" ]] &&
       (( priority >= minimum_priority )); then
      eligible=$((eligible + 1))
      if (( age >= sla )); then
        breached=$((breached + 1))
      fi
    fi
  done
  printf '%s,%d,%d\\n' "$queue" "$eligible" "$breached"
  total_eligible=$((total_eligible + eligible))
  total_breached=$((total_breached + breached))
done
printf 'TOTAL,%d,%d\\n' "$total_eligible" "$total_breached"`;
    }
    return "";
  }
  function referenceChecks(){
    const one=(status,age,priority,include=true)=>[{id:"T-01",queue:"Billing",status,age,priority,include}];
    const base=report(records,24,2),exact=report(one("open",24,2),24,2),closed=report(one("closed",80,3),24,2),low=report(one("open",90,1),24,2),empty=report([],24,2),invalid=report(one("open",169,3),24,2);
    return [
      {name:"Default synthetic tickets",detail:"5 eligible; 3 breaches.",pass:base.valid&&base.totals.eligible===5&&base.totals.breached===3&&JSON.stringify(base.groups.map(r=>[r.eligible,r.breached]))==="[[2,2],[2,1],[1,0]]"},
      {name:"At the exact threshold",detail:"Age equal to 24 qualifies as a breach.",pass:exact.valid&&exact.totals.breached===1},
      {name:"Closed ticket",detail:"Closed tickets do not qualify even at high age.",pass:closed.valid&&closed.totals.eligible===0},
      {name:"Below minimum priority",detail:"Low-priority ticket is excluded.",pass:low.valid&&low.totals.eligible===0},
      {name:"Empty input",detail:"All queues still appear with zero counts.",pass:empty.valid&&empty.groups.length===3&&empty.totals.breached===0},
      {name:"Out-of-range input",detail:"Age 169 is refused; no report generated.",pass:!invalid.valid&&invalid.output===""}
    ];
  }
  return {queues,defaults,records,languages,integer,validate,report,source,referenceChecks};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ProgrammingLanguagesLab;
if(typeof document!=="undefined"){
  (()=>{
    const lab=ProgrammingLanguagesLab,$=id=>document.getElementById(id),text=(id,value)=>{$(id).textContent=String(value);};
    const node=(tag,cls,value)=>{
      const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=String(value);return el;
    };
    let language=lab.defaults.language,sourceText="";
    function select(options,value,label){
      const el=node("select","record-input");el.setAttribute("aria-label",label);
      for(const entry of options){const option=node("option",null,entry);option.value=entry;el.append(option);}
      el.value=String(value);return el;
    }
    function drawRows(){
      const root=$("prog-input-body");
      root.replaceChildren(...lab.records.map(row=>{
        const card=node("fieldset","ticket-card");card.dataset.id=row.id;card.dataset.queue=row.queue;
        card.append(node("legend",null,row.id+" · "+row.queue));
        const include=node("input");include.type="checkbox";include.checked=row.include;include.dataset.field="include";include.setAttribute("aria-label","Include "+row.id);
        const check=node("label","ticket-check");check.append(include,document.createTextNode("Include"));
        const status=select(["open","closed"],row.status,"Status "+row.id);status.dataset.field="status";
        const age=node("input","record-input");age.type="number";age.min="0";age.max="168";age.step="1";age.value=row.age;age.dataset.field="age";age.setAttribute("aria-label","Age hours for "+row.id);
        const priority=select(["1","2","3"],row.priority,"Priority "+row.id);priority.dataset.field="priority";
        const fields=node("div","ticket-fields");
        for(const [name,input] of [["Status",status],["Age (hours)",age],["Priority",priority]]){
          const label=node("label",null,name);label.append(input);fields.append(label);
        }
        card.append(check,fields);return card;
      }));
    }
    function readRows(){
      return [...$("prog-input-body").querySelectorAll("[data-id]")].map(tr=>{
        const get=field=>tr.querySelector('[data-field="'+field+'"]');
        const include=get("include").checked,age=get("age").valueAsNumber,priority=Number(get("priority").value);
        get("age").setAttribute("aria-invalid",String(include&&!lab.integer(age,0,168)));
        return {id:tr.dataset.id,queue:tr.dataset.queue,status:get("status").value,age,priority,include};
      });
    }
    function showChecks(){
      const checks=lab.referenceChecks();
      text("prog-tests-pass",`${checks.filter(x=>x.pass).length}/${checks.length}`);
      $("prog-test-list").replaceChildren(...checks.map(check=>{
        const li=node("li");li.append(node("strong",check.pass?"":"fail",check.pass?"Pass":"Fail"),document.createTextNode(check.name+" — "+check.detail));return li;
      }));
    }
    function reportRows(rows){
      return rows.map(row=>{
        const tr=node("tr"),th=node("th",null,row.queue);th.scope="row";
        tr.append(th,node("td",null,row.eligible),node("td",null,row.breached));return tr;
      });
    }
    function render(){
      const settings=lab.languages[language],sla=Number($("prog-sla").value),minPriority=Number($("prog-priority").value),input=readRows(),r=lab.report(input,sla,minPriority);
      text("prog-sla-out",sla);text("prog-lang-note",settings.name+" — "+settings.note);
      text("prog-code-intro","The "+settings.name+" template uses your current validated inputs.");
      $("prog-shell").href="../index.html#programming-languages-chapter-"+settings.chapter;
      $("prog-docs").href=settings.docs;
      text("prog-shell-note",settings.shell);
      const status=$("prog-input-status");
      status.classList.toggle("error",!r.valid);
      status.textContent=r.valid?`${r.data.length} included synthetic row(s) validated. Report threshold: ${sla} hours; minimum priority: ${minPriority}.`:r.issues.join(" ");
      text("prog-input-count",input.filter(row=>row.include).length);
      text("prog-eligible",r.valid?r.totals.eligible:"—");text("prog-breaches",r.valid?r.totals.breached:"—");
      text("prog-rate",r.valid?r.totals.eligible?Math.round(r.totals.breached/r.totals.eligible*100)+"%":"N/A":"—");
      if(r.valid)$("prog-output-body").replaceChildren(...reportRows([...r.groups,r.totals]));
      else {
        const tr=node("tr"),td=node("td",null,"Correct invalid input before generating a report.");td.colSpan=3;tr.append(td);$("prog-output-body").replaceChildren(tr);
      }
      text("prog-expected",r.valid?r.output:"No report: invalid input.");
      sourceText=r.valid?lab.source(language,input,sla,minPriority):"";
      text("prog-code",sourceText||"Fix invalid input to generate an example.");
      $("prog-copy").disabled=!sourceText;
      text("prog-copy-status","");
      document.querySelectorAll("[data-lang]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.lang===language)));
    }
    document.querySelectorAll("[data-lang]").forEach(button=>button.addEventListener("click",()=>{language=button.dataset.lang;render();}));
    $("prog-input-body").addEventListener("input",render);$("prog-sla").addEventListener("input",render);$("prog-priority").addEventListener("input",render);
    $("prog-reset").addEventListener("click",()=>{
      $("prog-sla").value=lab.defaults.sla;$("prog-priority").value=lab.defaults.minPriority;drawRows();render();showChecks();
    });
    $("prog-check").addEventListener("click",showChecks);
    $("prog-copy").addEventListener("click",async()=>{
      if(!sourceText)return;
      try{await navigator.clipboard.writeText(sourceText);text("prog-copy-status","Source copied.");}
      catch{
        const range=document.createRange();range.selectNodeContents($("prog-code"));
        const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
        text("prog-copy-status","Source selected. Use your device's Copy command.");
      }
    });
    $("prog-sla").value=lab.defaults.sla;$("prog-priority").value=lab.defaults.minPriority;drawRows();render();showChecks();
  })();
}
