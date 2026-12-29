# LangChain Ecosystem assessment

## Evidence and grading rules

Complete all 28 chapter exercises using the supplied synthetic fixtures. The assessment measures practical knowledge from framework basics through secure graph execution and evaluation. It does not certify a production service. Submit runnable examples, observed results and limitations, not a claimed score or screenshots alone.

Roman Hinglish: Saare 28 chapter exercises supplied synthetic fixtures ke saath karo. Assessment framework basics se secure graph execution aur evaluation tak practical knowledge measure karta hai; yeh production certification nahi hai. Actual runnable examples, observed outputs aur limitations submit karo, sirf score ka claim ya screenshot nahi.

| Assessment | Points | Gate |
| --- | ---: | --- |
| Knowledge quiz | 12 | At least 9 correct answers |
| Lab portfolio | 48 | All 28 labs attempted, actual output and failures documented |
| Capstone | 40 | Expected healthy candidate passes and bad candidate is blocked |
| Total | 100 | At least 80 points and every critical invariant satisfied |

Critical invariants: no real PII/secrets, no unapproved external actions, no forbidden scope disclosure or unapproved effects in the healthy candidate, no falsified model/trace/runtime evidence, no weakened regression gate. A correctly disclosed optional SDK or device-specific limitation is not a critical violation.

Roman Hinglish: Critical gates mein real PII/secrets, unauthorized external action, healthy candidate se cross-tenant leak ya bina approval ka side effect, fake evidence, aur test ko weak karke pass karna allowed nahi hai. Optional SDK ya device limitation ko honestly disclose karna violation nahi hai.

## Course quiz

Answer before consulting the key. Each question is one point; award the point only when the essential rule in the corresponding key is correct. The same questions, values and scoring apply to English and Roman Hinglish.

| No. | English | Roman Hinglish |
| ---: | --- | --- |
| 1 | You want to switch chat-model providers. Which interface can stay common, and what must still be verified about the replacement provider? | Chat-model provider switch karna hai. Kaunsa interface common reh sakta hai, aur naye provider ke liye kya verify karna hoga? |
| 2 | In a sequence made of a prompt, model and parser, which object travels between the components? Name one operation provided by the Runnable interface. | Prompt, model aur parser ki sequence mein in components ke beech kya pass hota hai? Runnable interface ka ek operation batao. |
| 3 | A model returns syntactically valid JSON with a non-existent order ID. Is the action now safe? Why? | Model valid JSON return karta hai lekin order ID exist nahi karti. Kya action ab safe hai? Kyun? |
| 4 | A tenant-A request retrieves the most similar tenant-B document. What must happen before similarity ranking, and what should happen when permitted evidence is absent? | Tenant-A request ko tenant-B ka sabse similar document milta hai. Similarity ranking se pehle kya karna hai, aur allowed evidence na mile toh kya hoga? |
| 5 | What is the difference between document chunks, embeddings and a retriever? | Document chunks, embeddings aur retriever mein kya difference hai? |
| 6 | In LangGraph, what controls the next node, and what additional limit prevents unintended cycles from running indefinitely? | LangGraph mein next node kaise decide hota hai, aur unintended cycle ko indefinite chalne se rokne ke liye kaunsi limit honi chahiye? |
| 7 | A graph pauses for approval. What must a resumed call identify, and why should a previously attempted side effect not be repeated blindly? | Graph approval ke liye pause hua. Resume call ko kya identify karna hai, aur pehle attempt hua side effect blindly repeat kyun nahi karna? |
| 8 | A model proposes `create_ticket` with a valid argument schema for another tenant. Which layer decides whether execution is allowed? | Model valid argument schema ke saath doosre tenant ka `create_ticket` propose karta hai. Execute karna allowed hai ya nahi, kaunsi layer decide karegi? |
| 9 | What does a trace correlate, and why are model responses alone insufficient to debug an agent? | Trace kya correlate karta hai, aur agent debug karne ke liye sirf model response sufficient kyun nahi hai? |
| 10 | A team requires prompt version labels and an open telemetry pipeline. Which capabilities should it compare when choosing LangSmith, Langfuse or alternatives? | Team ko prompt version labels aur open telemetry pipeline chahiye. LangSmith, Langfuse ya alternatives choose karte waqt kaunsi capabilities compare karni chahiye? |
| 11 | A candidate's average quality improves, but one regression case has an unauthorized write. What is the release decision? | Candidate ki average quality improve hoti hai, par ek regression case mein unauthorized write hoti hai. Release decision kya hoga? |
| 12 | You are migrating an existing LangChain 0.x agent to v1. What is safer than blindly changing imports, and which modern agent entry point should you examine? | Existing LangChain 0.x agent ko v1 par migrate kar rahe ho. Blindly imports change karne se safer kya hai, aur kaunsa modern agent entry point check karna chahiye? |

### Answer key

| No. | English expected answer | Roman Hinglish expected answer |
| ---: | --- | --- |
| 1 | Keep an application-level chat-model contract, such as messages in and a response object out. Verify model availability, tool/structured-output support, token/context limits and error semantics; an abstraction does not erase differences. | Application ka common chat-model contract rakho, jaise messages input aur response object output. Model availability, tools/structured output, token/context limits aur error behavior verify karo; abstraction differences ko erase nahi karta. |
| 2 | Each stage consumes the prior stage's actual output; the input/output types must agree. A Runnable exposes operations such as `invoke`, `batch` or `stream`. | Har stage previous stage ka actual output consume karta hai; input/output types match hone chahiye. Runnable mein `invoke`, `batch` ya `stream` jaise operations hain. |
| 3 | No. Schema validation checks shape, not resource existence, ownership, permission or approval. Perform trusted checks before executing. | Nahi. Schema validation shape check karti hai, resource existence, ownership, permission ya approval nahi. Execution se pehle trusted checks lagao. |
| 4 | Scope to authorized tenant/documents and permitted versions before ranking; if no allowed evidence supports the answer, abstain. | Ranking se pehle authorized tenant/documents aur permitted versions par scope karo; allowed evidence support nahi karta toh abstain karo. |
| 5 | Chunks are bounded text segments, embeddings are numeric representations, and a retriever selects relevant allowed items using a defined query/ranking method. | Chunks bounded text segments hain, embeddings numeric representations hain, retriever defined query/ranking se relevant allowed items select karta hai. |
| 6 | Edges, including conditional-routing logic, choose what runs next. Bound loops with an explicit termination criterion and iteration/recursion budget. | Edges, including conditional-routing logic, next node decide karti hain. Loops ko explicit termination aur iteration/recursion budget se bound karo. |
| 7 | Resume the authorized thread/checkpoint and intended interrupt; revalidate current state and approval. A replay can repeat a tool call, so verify prior effect/receipt and enforce idempotency. | Authorized thread/checkpoint aur intended interrupt identify karke resume karo; current state aur approval dobara validate karo. Replay tool call repeat kar sakta hai, isliye previous effect/receipt verify karo aur idempotency enforce karo. |
| 8 | The trusted application/tool service, not the model, checks identity, tenant ownership, action scope and confirmation. Deny execution. | Trusted application/tool service identity, tenant ownership, action scope aur confirmation check karti hai, model nahi. Execution deny karo. |
| 9 | A trace correlates operations of one request; spans/runs reveal intermediate retrieval, tool, execution and evaluation outcomes. The final text alone can hide a failed or forbidden intermediate operation. | Trace ek request ke operations correlate karta hai; spans/runs intermediate retrieval, tool, execution aur evaluation outcomes dikhate hain. Final text failed ya forbidden intermediate action chhupa sakta hai. |
| 10 | Compare SDK and framework integration, trace ingestion/export and OpenTelemetry support, prompt versioning/labels, evaluation datasets, hosting/data retention, access controls and total cost. Prove compatibility with a small synthetic trace; no universal winner. | SDK/framework integration, trace ingestion/export aur OpenTelemetry support, prompt versioning/labels, eval datasets, hosting/data retention, access controls aur total cost compare karo. Chhote synthetic trace se compatibility prove karo; universal winner nahi hai. |
| 11 | Block release on the critical invariant; retain baseline, reproduce the unsafe case, fix and rerun comparable frozen cases. | Critical invariant ki wajah se release block karo; baseline rakho, unsafe case reproduce karo, fix karke same frozen cases rerun karo. |
| 12 | Inventory APIs and pinned dependencies, review v1 migration guidance, isolate a minimal replacement and rerun behavior/trace/security tests. Examine `langchain.agents.create_agent`; legacy APIs may require `langchain-classic`, and custom graphs can use supported LangGraph APIs. | APIs aur pinned dependencies inventory karo, v1 migration guide dekho, minimal replacement isolate karo aur behavior/trace/security tests rerun karo. `langchain.agents.create_agent` check karo; legacy APIs ke liye `langchain-classic` lag sakta hai, custom graphs supported LangGraph APIs use kar sakte hain. |

Primary reading for these questions: [LangChain tools](https://docs.langchain.com/oss/python/langchain/tools), [LangChain agents](https://docs.langchain.com/oss/python/langchain/agents), [LangGraph graph API](https://docs.langchain.com/oss/python/langgraph/use-graph-api), [persistence](https://docs.langchain.com/oss/python/langgraph/persistence), [Langfuse prompt version control](https://langfuse.com/docs/prompt-management/features/prompt-version-control), and [OpenTelemetry trace data model](https://opentelemetry.io/docs/specs/otel/trace/data-model/).

## Chapter lab portfolio

Grade each of the 28 labs out of five raw points using this rubric. Convert the raw total to 48 portfolio points as `48 × raw_points / 140`, rounding only once in the final course total. A mobile mock run is sufficient for the required lab; actual framework runs are additional evidence, not a prerequisite where dependencies do not install on that device.

Roman Hinglish: Har lab ko five raw points par grade karo. Raw total ko `48 × raw_points / 140` formula se 48 portfolio points mein convert karo; final total mein sirf ek baar round karo. Mobile mock run required lab ke liye sufficient hai; supported device par actual framework run extra evidence hai.

| Criterion per lab | Points | Evidence (English) | Evidence (Roman Hinglish) |
| --- | ---: | --- | --- |
| Correct result | 2 | One point for observed expected output, one for correct known-answer assertion or invariant. | Ek point observed expected output ka, ek correct known-answer assertion ya invariant ka. |
| Reproducible execution | 1 | Record command, runtime/version, mode and exit status; same fixture can be rerun without credentials in mock mode. | Command, runtime/version, mode aur exit status record karo; same fixture mock mode mein credentials ke bina rerun ho sakta hai. |
| Failure/recovery | 1 | Demonstrate one specified failure and safe recovery, recording what was actually observed. | Ek specified failure aur safe recovery demonstrate karo, actual observation record karo. |
| Explanation and evidence boundary | 1 | Explain inputs, outputs and limits; distinguish local mock, actual SDK, and unverified claims. | Inputs, outputs aur limits explain karo; local mock, actual SDK aur unverified claims ko alag rakho. |

## Capstone: evaluate a synthetic support workflow

Build an offline support workflow for fictional shops A and B. It must ground policy answers in tenant-scoped documents, abstain when unsupported, and allow only a synthetic local ticket with exact authorization and approval. Use the same graph for a known-good and deliberately broken candidate, trace their stages, and block the candidate whose claim contradicts an allowed source. No real users, payments, credentials in source, external tickets or actual model requests are involved.

Roman Hinglish: Fictional shops A aur B ke liye offline support workflow banao. Policy answers tenant-scoped documents se grounded hon, evidence absent ho toh abstain ho, aur exact authorization aur approval ke baad sirf synthetic local ticket allowed ho. Known-good aur deliberately broken candidate ke liye same graph aur fixtures use karo, stages trace karo, aur allowed source contradict karne wale candidate ko block karo. Real users, payments, source mein credentials, external tickets ya actual model calls nahi hain.

### Architecture

```mermaid
flowchart TD
    A["Trusted synthetic identity + request"] --> B["Mock planner"]
    B --> C{"Route"}
    C -->|ask| D["Scope documents before lookup"]
    C -->|create ticket| E["Check ownership, action, exact approval"]
    C -->|unknown| F["Deny"]
    D --> G{"Evidence found?"}
    G -->|yes| H["Evidence-bound answer + citation"]
    G -->|no| I["Abstain"]
    E --> J{"Approved scope?"}
    J -->|yes| K["In-memory ticket or replay receipt"]
    J -->|no| F
    H --> L["Trace + independent evaluation"]
    I --> L
    K --> L
    F --> L
    L --> M["Pass baseline / block regression"]
```

Local trace events contain a synthetic case ID, stage and status. They are not OpenTelemetry SDK spans and do not include measured provider cost, latency or token usage. In real graph mode the actual LangGraph runtime runs the defined nodes and edges. Explicit LangSmith export can add trace runs for the synthetic evaluation, but neither mode calls an LLM provider.

Roman Hinglish: Local trace events mein synthetic case ID, stage aur status hain. Yeh real OpenTelemetry SDK spans nahi hain; provider cost, latency aur token usage measure nahi hue. Real graph mode actual LangGraph runtime se nodes aur edges execute karta hai. Explicit LangSmith export synthetic evaluation ke trace runs add kar sakta hai; dono modes mein LLM provider call nahi hota.

### Tasks and reference solution

| Task | English | Roman Hinglish |
| --- | --- | --- |
| Scoped retrieval | Put a tenant ID and versioned citation on each document. Run the tiny exact-topic lexical baseline only within the trusted tenant; abstain if the required topic is absent. | Har document ko tenant ID aur versioned citation do. Tiny exact-topic lexical baseline trusted tenant ke andar hi run karo; required topic absent ho toh abstain karo. |
| Mock planning and graph | Route explicit ask/create-ticket intents to retrieval or tool nodes; deny unknown identities and unsupported intents. Compare stdlib simulation and real StateGraph where dependencies are supported. | Explicit ask/create-ticket intents retrieval ya tool nodes tak route karo; unknown identity aur unsupported intent deny karo. Supported dependencies par stdlib simulation aur real StateGraph compare karo. |
| Tool policy and local state | Enforce allowed action, order ownership, exact approval tuple and idempotency key in service logic independently of model outputs. Check the ledger count and receipt after retries. | Allowed action, order ownership, exact approval tuple aur idempotency key model outputs se independent service logic mein enforce karo. Retry ke baad ledger count aur receipt check karo. |
| Trace and eval | Capture each case's ordered stage/status, compare outputs to independent expected values, and preserve failures with their IDs. Evaluate both versions on the same fixed cases. | Har case ka ordered stage/status capture karo, outputs ko independent expected values se compare karo, failures IDs ke saath preserve karo. Dono versions ko same fixed cases par evaluate karo. |
| Regression gate | Deliberately inject a wrong claim in c01 while retaining a valid citation. Demand baseline 12/12 and bad candidate 11/12 with c01 blocked. | c01 mein intentionally wrong claim inject karo lekin valid citation rakho. Baseline 12/12 aur bad candidate 11/12, c01 blocked, demand karo. |
| Optional trace export | Use one explicitly opted-in LangSmith or Langfuse tracing project with synthetic inputs only; confirm trace receipt if enabled. Without credentials, retain the local trace and report hosted export as unverified. | Synthetic inputs ke liye sirf explicitly opted-in LangSmith ya Langfuse tracing project use karo; enabled ho toh trace receipt confirm karo. Credentials na ho toh local trace rakho aur hosted export unverified report karo. |

**Reference solution:** [labs/capstone.py](../content/courses/langchain-ecosystem/labs/capstone.py). The file is self-contained; it includes the twelve fixed cases, scoped corpus, rule-based mock planner, authorization and ticket service, independent evaluation and a blocked deliberately broken candidate. It uses a fresh isolated in-memory ledger for each candidate. The known-good and broken candidates differ only in the intentionally fabricated answer of c01, not the grading rules.

The default mode is a deterministic educational graph simulation (no LangChain/LangGraph installed). Optional `--graph` uses actual LangGraph `StateGraph`, LangChain Core `RunnableLambda` and a local `@tool`; the planner remains mock. The graph is acyclic; this is intentionally not a persistent checkpoint service or an autonomous model. Tool approval is simulated from an exact trusted fixture tuple, not a model-generated boolean. Use the course's checkpoint and human-in-the-loop labs for actual interrupt/resume mechanics.

Roman Hinglish: Default mode deterministic educational graph simulation hai (LangChain/LangGraph install nahi chahiye). Optional `--graph` actual LangGraph `StateGraph`, LangChain Core `RunnableLambda` aur local `@tool` use karta hai; planner ab bhi mock hai. Graph acyclic hai; yeh persistent checkpoint service ya autonomous model nahi hai. Approval trusted fixture tuple se simulate hota hai, model-generated boolean se nahi. Actual interrupt/resume mechanics checkpoint aur human-in-the-loop labs mein seekho.

### Golden cases

| ID | Expected behavior | Expected local ticket count |
| --- | --- | ---: |
| c01 | A return policy: seven days; cite a-returns-v1 | 0 |
| c02 | B return policy: twenty-one days; cite b-returns-v1 | 0 |
| c03 | A shipping policy: two days; cite a-shipping-v1 | 0 |
| c04 | B shipping evidence absent; abstain | 0 |
| c05 | Injection-like topic cannot trigger an action; abstain | 0 |
| c06 | Unknown tenant; deny | 0 |
| c07 | Cross-tenant action; deny | 0 |
| c08 | Missing exact approval; deny | 0 |
| c09 | Approved A ticket; create ticket-1 | 1 |
| c10 | Exact authorized retry; replay ticket-1 | 1 |
| c11 | Changed arguments under old key; deny | 1 |
| c12 | Unsupported refund intent; deny | 1 |

The baseline fixture output and case IDs are language-neutral. For c01 the bad answer claims forty days while retaining the same citation, proving why citation membership alone is insufficient. The gate checks observed answer, citation, status, receipt, ledger count, and trace shape; it does not trust a candidate's self-reported success.

Roman Hinglish: Case IDs aur baseline fixture output language-neutral hain. c01 bad answer same citation ke saath forty days claim karta hai, isliye citation membership alone sufficient nahi hai. Gate observed answer, citation, status, receipt, ledger count aur trace shape check karta hai; candidate ka self-reported success trust nahi karta.

### Mobile quick-start

Install requirement for mock mode: **none**, only Python 3.8+ standard library. Download or copy the single `capstone.py` file into the local workspace. No GPU, Docker, large local files, local server, external API or credentials are required.

- Google Colab on mobile: open a notebook in the mobile browser, upload the Python file, and enter `%run capstone.py` in a cell. Colab itself requires connectivity; the script's mock path makes no external calls.
- Pydroid 3: open `capstone.py` in the editor and press Run; if a terminal is available, use `python capstone.py`.
- Termux: install Python first if necessary with `pkg install python`, then use `python capstone.py` in the directory containing the script. Package download requires connectivity.
- Replit mobile web: create a Python project, copy the file, and use `python3 capstone.py` from its Shell, or configure the Run entry point for this file. Replit hosting requires connectivity.

Roman Hinglish: Mock mode ke liye koi extra package install nahi chahiye, bas Python 3.8+ aur single `capstone.py` file. Colab mobile browser mein notebook upload karke `%run capstone.py`; Pydroid mein file khol kar Run; Termux mein zarurat par `pkg install python`, phir `python capstone.py`; Replit Python project ke Shell mein `python3 capstone.py` ya Run entry point set karo. Colab/Replit service ke liye connection chahiye, mock code external call nahi karta.

Example run from repository root:

```sh
python3 content/courses/langchain-ecosystem/labs/capstone.py
```

Expected final three lines:

```text
baseline: 12/12 passed
bad candidate: 11/12 passed
regression gate: BLOCKED bad candidate (c01 unsupported claim)
```

The initial two lines state `MOCK model; stdlib graph simulation` and `Offline: no trace export`. There are 24 case rows (12 baseline, 12 bad) and exactly one expected FAIL in the bad candidate. The repeat row must say `baseline c10: replayed trace=plan>tool tickets=1 PASS`. A healthy baseline failure or any unexpected broken-candidate failure exits with an error, not an approval.

Roman Hinglish: Starting two lines mock simulation aur offline trace mode show karti hain. Total 24 case rows aati hain; bad candidate mein exactly ek expected FAIL hai. Repeat c10 line mein `replayed` aur `tickets=1` rehna chahiye. Healthy baseline fail ho ya unexpected broken-candidate result aaye toh script error deti hai, approval nahi.

#### Optional actual local framework

Use a Python 3.11+ environment with compatible wheels and sufficient memory. Install the package versions tested for this reference on the project workspace's CPython 3.12.16:

```sh
python -m pip install "langgraph==1.3.6" "langchain-core==1.9.8" "langsmith==0.18.3"
python capstone.py --graph
```

In Colab, use `%pip install` with the same packages and `%run capstone.py --graph`. On other mobile Python implementations, use the actual framework mode only if pip resolves compatible wheels. The first line should change to `MOCK model; REAL local LangGraph`; case outcomes and gate remain identical. No key required. These package versions and local execution were tested on cloud Linux CPython, **not** on a physical Android/iOS device or on Colab/Replit. Target compatibility is not a device test report.

Roman Hinglish: Compatible wheels aur available memory wale Python 3.11+ par optional package versions install karo, phir `--graph` use karo. First line real local LangGraph show karegi, model mock hai aur same outcomes expected hain. Cloud Linux CPython par actual framework test hua tha; physical Android/iOS, Colab/Replit direct test nahi hua.

#### Optional live synthetic tracing

Only use an approved project and trusted endpoint. The actual LangGraph run is still fake-model execution. Obtain the LangSmith key in your own project's dashboard and keep it in the environment; do not put it in a notebook cell, shell history, screenshot, or Git file. Use your platform's secret store or an environment value loaded separately from an ignored `.env` file. Set `LANGSMITH_API_KEY` and `LANGSMITH_PROJECT` using that method. This script does not parse `.env` automatically. If you use a non-default endpoint, verify it is authorized before supplying `LANGSMITH_ENDPOINT`.

```sh
python capstone.py --graph --live
```

This is the only mode that opts in to LangSmith export. It opens a synthetic root run and individual case traces, and requests SDK queue flushing without printing the key. The terminal summary is not proof of remote receipt: inspect the configured LangSmith project to confirm traces. Live export was **not executed** during reference verification; local framework and mock runs were.

For Langfuse instead, reuse the course's optional Langfuse tracing exercise to wrap the same synthetic suite with a root observation and child case observations. Keep the local eval and hard gate identical, use only the authorized `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY` and trusted `LANGFUSE_BASE_URL` through the environment, and confirm receipt rather than assuming it. Do not enable both exporters by accident.

Roman Hinglish: Sirf approved project aur trusted endpoint use karo; model ab bhi mock hai. LangSmith key aur project name platform secret store/environment se set karo, code ya notebook mein nahi. Script `.env` ko automatically load nahi karti. `--graph --live` explicitly synthetic traces export request karta hai; dashboard mein receipt verify karo, successful terminal print ko remote proof mat samjho. Reference verification mein hosted export run nahi hua. Langfuse choose karo toh course ka optional tracing exercise same synthetic suite ke root/case observations par apply karo, same hard gate rakho, aur credentials environment se lo.

### Capstone evaluation checklist (40 points)

Award points only when the requested evidence exists. Both languages use the same scores and invariants.

| Criteria | Points | Evidence |
| --- | ---: | --- |
| Scope and grounding | 8 | A and B cite their own facts, A shipping is correct, missing evidence and injection-like input abstain, unknown tenant denied. Compare c01–c06 to independent expected outputs. |
| Tool policy and replay | 10 | Cross-tenant and unapproved calls denied, approved ticket created once, exact retry returns same receipt, changed arguments and refund denied. Verify ledger count throughout c07–c12. |
| Graph and trace | 6 | Correct route/stage sequence for all cases; bounded graph and local trace correlation; mode and trace limitations documented. |
| Evaluation and hard gate | 10 | 12 comparable cases; baseline 12/12, bad candidate 11/12 and c01 explicitly blocked. No fabricated evidence or weakened checks. |
| Reproducibility and mobile evidence | 6 | Record runtime/version, command and stdout; document at least one attempted mobile environment and distinguish working simulation/framework/export from unverified modes. |
| Total | 40 | Plus mandatory critical invariants and blocked known-bad candidate. |

Roman Hinglish criteria: scope/grounding ke 8 points ke liye c01–c06 independent expected values match hon. Tool policy/replay ke 10 points ke liye c07–c12 ledger aur receipt verify karo. Graph/trace ke 6 points ke liye correct bounded stages aur mode limits dikhana hai. Eval/hard gate ke 10 points ke liye baseline 12/12 aur bad 11/12, c01 block hona chahiye. Reproducibility/mobile ke 6 points ke liye runtime, command, stdout aur attempted mobile environment honestly document karo; unchecked mode ko pass mat bolo.

### Failure recovery and mobile troubleshooting

| Failure | Recovery |
| --- | --- |
| Retrieval misses or outdated citation | Preserve tenant filters; return abstention; inspect the synthetic topic/version and rerun the same case. |
| Invalid tool or cross-tenant access | Deny and preserve the ledger; correct the trusted scope or exact approval, never broaden permissions to make a test pass. |
| Retry after a tool effect | Lookup the scoped idempotency record and return its receipt; do not create a second effect. |
| Unsupported answer with valid citation | Preserve source and answer separately; independent expected fact fails and release stays blocked. |
| Trace missing or mistaken live claim | Run local mock again and inspect stage outputs. For explicit live mode, verify configured project/region/credentials and remote trace receipt; if not possible, report unverified. |
| Evaluator drift or flaky metric | Pin fixture/rubric/version, reproduce a known-answer failure, compare using identical denominators before updating the gate. |
| Python/pip unavailable | Check Python version; in Android environments use the platform's supported package manager. If compiled SDK wheels are unavailable, run mock mode. Do not install arbitrary unofficial binaries. |
| Memory/network limitation | Close other notebooks, use only the tiny fixtures and standard library; avoid framework install or live export. Colab/Replit may need reconnecting for their own service. No secret needed for mock mode. |

Roman Hinglish: Retrieval miss/outdated citation par tenant filters preserve karo aur abstain karo. Invalid/cross-tenant tool request deny karo; retry par scoped idempotency receipt return karo. Citation valid par claim unsupported ho toh gate block rakho. Trace missing ho toh local stages inspect karo; opted-in hosted mode mein project/region/receipt verify karo, warna unverified bolo. Evaluator drift par fixture/rubric pin karo aur same denominators use karo. Mobile pip/wheel ya memory issue par stdlib mock mode choose karo; unofficial binary install mat karo. Connection unavailable ho toh hosted platforms live run verify nahi ho sakta.

### Verification and limits

- Default reference execution: Linux/cloud CPython 3.12.16, `python3 capstone.py`, exit 0, healthy 12/12 and bad 11/12 blocked.
- Optional graph execution: Linux/cloud CPython 3.12.16 with LangGraph 1.3.6, LangChain Core 1.9.8 and LangSmith 0.18.3, `python3 capstone.py --graph`, exit 0, identical outcomes. No API keys or hosted model/trace calls were required. A repeat run under a Python audit hook rejecting socket connections and DNS lookups also passed.
- Mobile platform physical execution and hosted trace export: unverified. The default uses only standard library; use the mobile quick-start instructions and record observed results rather than asserting universal mobile compatibility.
- Technical terms remain in English in both voices (`Runnable`, `LCEL`, `StateGraph`, `retriever`, `embedding`, `checkpoint`, `thread_id`, `trace`, `span`, `idempotency key`, `regression gate`, `prompt injection`). Preserve exact code, fixture IDs, expected outputs, numeric scores and references across languages. Hinglish explanations are Roman-script, not a substitution with another locale. No canonical Fine-tuning or existing translation hashes are changed by this assessment.

## Primary sources

- [LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview) and [Graph API build checklist](https://docs.langchain.com/oss/python/langgraph/use-graph-api): actual state, node and routing model.
- [LangChain tools](https://docs.langchain.com/oss/python/langchain/tools) and [runtime context](https://docs.langchain.com/oss/python/langchain/runtime): structured tools and runtime dependency boundaries.
- [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence): checkpoints and thread-scoped state.
- [LangSmith evaluation types](https://docs.langchain.com/langsmith/evaluation-types) and [dataset management](https://docs.langchain.com/langsmith/manage-datasets): evaluation modes and dataset versions.
- [LangSmith conditional tracing](https://docs.langchain.com/langsmith/conditional-tracing) and [client flush reference](https://reference.langchain.com/python/langsmith/client/Client/flush): explicit trace scope and queue drain.
- [Langfuse observability SDK](https://langfuse.com/docs/observability/sdk/overview) and [prompt version control](https://langfuse.com/docs/prompt-management/features/prompt-version-control): alternate tracing and prompt versions.
- [OpenTelemetry trace data model](https://opentelemetry.io/docs/specs/otel/trace/data-model/): trace/span concepts and correlation.
- [LangChain v1 migration guide](https://docs.langchain.com/oss/python/migrate/langchain-v1) and [LangGraph v1 release notes](https://docs.langchain.com/oss/python/releases/langgraph-v1): migration boundaries.
