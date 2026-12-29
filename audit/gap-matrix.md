# Step 1 — Curriculum audit and gap matrix

**Assumptions and deliverable.** Audit the tracked repository at main revision `d2bada4a43e210b33144441861d92aaeed75b672`. This is an inventory and prioritization document, not a new course, design proposal, security assessment or deployment. "Production evidence" means a reproducible measurement or artifact from a real deployed/model-backed system, not a synthetic demonstration. Preserve the canonical Fine-tuning transcript, its exact source hash and the existing translation invariants. New course content, if subsequently approved, must use synthetic fixtures, primary-source references, English/Hinglish parity where offered, and explicitly scoped technical terminology.

## Executive summary

- **Breadth is strong:** 13 courses; 534 structured chapters (12 courses), plus Fine-tuning's 181 headings in 25 parts (148 second-level headings, 8 third-level headings). The latter is a different schema, not 181 equivalent structured chapters. The repository contains 48 structured lab entries, 13 interactive workshop pages, and 126 editable programming examples. Evidence: [catalog](../content/course-catalog.js), [Harness](../content/harness.js), [Agents](../content/ai-agents.js), [Fine-tuning](../content/fine-tuning.md), [shell examples](../content/programming-shell-examples.js), [workshop links](../index.html); complete inventory below.
- **The major gap is not definitions.** Concepts, process explanations, synthetic cases and mechanisms already exist. The missing bridge is an independently testable, end-to-end learner deliverable with a repeatable evaluation suite, explicit prerequisites, expected output and failure cases. See [Agents chapters 45–51](../content/ai-agents.js), [Harness chapters 33–43](../content/harness.js), [production capstone](../content/courses/ai-production.json), and the separate [workshop link tests](../scripts/verify_workshop_links.py).
- **Translation integrity is a strength; supplementary parity is not complete.** All 24 selected locales cover the 13 original courses (312 combinations); the 194-code catalog is not 194 published locales. The English-only technical-depth renderer and workshop links are explicitly gated. Original Roman Hinglish exists for Fine-tuning, Harness and Agents; the `hi` locale is not a substitute for Hinglish. Evidence: [coverage script](../scripts/translation_coverage.py), [Fine-tuning manifest](../content/translations/manifest.json), [course manifest](../content/course-translations/manifest.json), [technical-depth renderer](../content/technical-depth-renderer.js), [index](../index.html).
- **Evidence tiers must remain visible.** Actual computations on tiny synthetic inputs, mock tool calls, and estimated capacity are valuable learning activities; they are not measurements of a deployed LLM or multi-tenant cloud service. See [Fine-tuning lab model](../content/fine-tuning-lab-model.js), [RAG workshop](../content/rag-systems-lab.js), [agent workshop](../content/ai-agents-lab.js), [production workshop](../content/ai-production-lab.js), [cloud workshop](../content/cloud-computing-lab.js).

## Rating method

**C (covered):** substantial existing material addressing the column. **P (partial):** substantial but incomplete, isolated, simulated, or not independently assessable. **M (missing):** no corresponding implementation/artifact found in the inspected tracked tree. For process, C requires a recognizable sequence or decision workflow with inputs, outputs and failure checks (not that every chapter already has a uniform playbook). For lab, C means a substantial runnable exercise or interactive workshop exists; not that every chapter has a lab. An assessment earns C only with a learner-facing scoring/rubric and reproducible completion criteria; code self-tests and instructional capstones alone are P. For production evidence, P means practical release/measurement procedure or synthetic evidence exists, but real measured target-system artifacts are absent. These are curriculum-gap ratings, not claims of source accuracy or live-system reliability. Evidence uses exact tracked paths and chapter titles/ordinals, not README counts alone.

## Course coverage matrix

Read the source path in each row together with its cited chapters and inventory. Chapter numbers below are ordinal positions in the canonical structured source; Fine-tuning uses its printed headings/steps. Each workshop is a standalone HTML entry point; scripts may be shared across courses.

| Topic and canonical evidence | Explain | Process | Lab | Assessment | Production evidence |
|---|---|---|---|---|---|
| [AI Foundations](../content/courses/ai-foundations.json) | C — ch. 1–5, 7–16, 20–24 | C — ch. 6 problem formulation, 17–19 train/evaluate, 29–30 project/release | C — 4 labs; [graph-search workshop](../content/ai-foundations-lab.html) | P — ch. 19, 29–30 and foundations-eval; no scored learner project | P — ch. 25, 30; synthetic graph/classification, no deployed evidence |
| [Machine Learning](../content/courses/machine-learning.json) | C — ch. 1–10, 13–25 | C — ch. 11–12, 26–32, 36 routing pipeline | C — 4 labs; [classification workshop](../content/machine-learning-lab.html) | P — ch. 27–32, 36; held-out metrics/threshold lab but no grading contract | P — ch. 33–36; workshop and capstone instructions, no served-model report |
| [Deep Learning](../content/courses/deep-learning.json) | C — ch. 1–13, 18–28 | C — ch. 14–17 training loop, 29–33 serve/recover | C — 4 labs; [XOR workshop](../content/deep-learning-lab.html) | P — ch. 15 exercise, gradient-check/XOR assertions; no course rubric | P — ch. 29–33; toy network training, no measured accelerator deployment |
| [LLM Architecture](../content/courses/llm-architecture.json) | C — ch. 1–24 | C — ch. 25–31 inference lifecycle, 32 and 37–38 evaluate/release | C — 4 labs; [attention workshop](../content/llm-architecture-lab.html) | P — ch. 32, 38 and causal-attention/next-token checks; no capstone runner | P — ch. 25–31, 37–38; toy token model/cache arithmetic, no pinned deployed LLM profile |
| [Data Engineering](../content/courses/data-engineering.json) | C — ch. 1–6, 15–18 | C — ch. 7–14, 19–26, 31 raw-to-curated pipeline/checksums | C — 4 labs; [data workshop](../content/data-engineering-lab.html) | P — ch. 12, 23–26, 31 plus invariant checks; no unified scored artifact | P — ch. 29–31, manifest-and-monitoring; local fixtures, no operated pipeline report |
| [RAG Systems](../content/courses/rag-systems.json) | C — ch. 1–3, 5–19 | C — ch. 4, 6–10, 20–25, 29–30 index/query/evidence | C — 4 labs; [RAG workshop](../content/rag-systems-lab.html), [embedding demo](../content/embedding-lab.js) | P — ch. 23–24, 30; retrieval metric fixture but no shared end-to-end graded benchmark | P — ch. 26–30; synthetic retrieval and extractive answer, no model-backed service report |
| [AI Systems / MLOps](../content/courses/ai-production.json) | C — ch. 1–12, 18–19 | C — ch. 13–17, 20–34 release/canary/rollback | C — 4 labs; [release simulator](../content/ai-production-lab.html) | P — ch. 20–21, 34; release gates tested on fixtures, not a graded deployed capstone | P — ch. 24–28, 34; synthetic canary, no real SLO/load/incident record |
| [AI Libraries](../content/courses/ai-libraries.json) | C — ch. 1–5, 7–30 | P — ch. 8–11, 13–18, 20–29, 31–36; library workflows described separately, integration remains a project prompt | C — 4 labs; [array/math workshop](../content/ai-libraries-lab.html) | P — ch. 9, 32, 35–36 and leakage/gradient checks; no dependency-pinned graded project | P — ch. 31–36; local numerical mechanisms, no reproducible full library-stack deployment |
| [Cloud Computing](../content/courses/cloud-computing.json) | C — ch. 1–28 | C — ch. 29–33, 39–41 local-first deploy/cleanup | C — 4 labs; [capacity planning workshop](../content/cloud-computing-lab.html) | P — ch. 28, 39–41 plus estimators/dry-run; no graded deployment/teardown evidence | P — ch. 19–22, 32–33, 41; estimates and simulated resources, not a billed/live workload |
| [Programming Languages](../content/courses/programming-languages.json) | C — six tracks, from first program/types/operators through interfaces, concurrency, SQL, Bash | C — Python/Rust/Go mini-projects, TypeScript service contracts, SQL transactions, Bash release scripts | C — 5 Python labs, 126 [editor examples](../content/programming-shell-examples.js), [programming workshop](../content/programming-languages-lab.html); see runtime caveat below | P — testing chapters and per-example checks; no common multi-language submission rubric | P — [local runner](../KnowledgeRunner.py) is real sandbox infrastructure, not evidence of an operated student AI service |
| [Harness](../content/harness.js) | C — ch. 1–11, 13–31 | C — ch. 12 request flow, 33–43 validation/release/debug flow | C — 4 listed labs; [policy/trace workshop](../content/harness-lab.html) | P — ch. 33–34, 42, 44; contract checks/interviews and ledger recipe but no scored capstone | P — ch. 30–34, 39–43; scoped synthetic traces, no measured live service |
| [AI Agents](../content/ai-agents.js) | C — ch. 1–7, 9–26 | C — ch. 8, 27–39, 40–51 workflow/action limits/release | C — 3 labs; [support ticket workshop](../content/ai-agents-lab.html) | P — ch. 45–46, 51–53 and agent-eval; no scored stateful end-to-end task suite | P — ch. 47–51; deterministic fictional ticket and approval simulation, no real provider/tool trace |
| [Fine-tuning](../content/fine-tuning.md) | C — Parts 1–4, 6–13 | C — Part 5 steps 1–14, Parts 7–8 and 14–18, 22–23 | C — 2 source preformatted blocks (not a structured lab array); [low-rank classifier workshop](../content/fine-tuning-lab.html) | P — Part 14 metrics, human/judge review, baseline and regression; workshop held-out comparison, no executable LLM eval rubric | P — Parts 16–18; hypothetical Chai Junction case and toy adapter, no LLM checkpoint evaluation/export/reload evidence |

### Cross-cutting technical topic matrix

These rows identify shared processes rather than proposing additional duplicative courses. Evidence is scoped to the cited chapter set and lab implementation.

| Topic | Explain | Process | Lab | Assessment | Production evidence |
|---|---|---|---|---|---|
| LLM evaluation / judge calibration | C — [Fine-tuning](../content/fine-tuning.md) Part 14, [LLM](../content/courses/llm-architecture.json) ch. 32 | P — [Harness](../content/harness.js) ch. 33–34 defines gates, but no shared calibrated judge/label workflow | C — [RAG](../content/courses/rag-systems.json) rag-evaluation and [Agents](../content/ai-agents.js) agent-eval | P — local fixtures; M for reusable common gold-set, judge agreement and rubric | P — [MLOps release workshop](../content/ai-production-lab.js) uses synthetic candidate slices |
| Model serving / inference | C — [LLM](../content/courses/llm-architecture.json) ch. 25–31, [MLOps](../content/courses/ai-production.json) ch. 7–18 | P — reproducible serving guidance, not linked from a pinned end-to-end runner to measured request traces | C — [LLM labs](../content/courses/llm-architecture.json) lora-and-cache; MLOps bounded-scheduler | P — synthetic latency/cost gates, no model-serving grading fixture | P — [cloud](../content/courses/cloud-computing.json) ch. 32 and [production](../content/courses/ai-production.json) ch. 25–27 |
| Agent security / authorization / MCP | C — [Harness](../content/harness.js) ch. 21–28; [Agents](../content/ai-agents.js) ch. 41–44 | C — explicit identity, approval, isolation and failure paths in both | C — [Harness](../content/harness-lab.js) and [Agents](../content/ai-agents-lab.js) | P — deterministic guards/exact fixtures; no multi-turn adversarial suite linked to a learner's service | P — simulated scoped actions, not a running MCP integration |
| Learning localization | C — [manifests](../content/course-translations/manifest.json), [Fine-tuning manifest](../content/translations/manifest.json) preserve original concepts | P — [technical-depth renderer](../content/technical-depth-renderer.js) is English-only | P — [index](../index.html) workshop links gated to en | P — [translation verifier](../scripts/verify_course_translations.py) validates structure, not semantic learning equivalence | M — no verified multilingual supplemental parity artifact in [depth manifest](../content/technical-depth/manifest.json) |

## Ranked gap backlog (top 10)

Scores are editorial prioritization, not measured learner outcomes. Impact (I) and dependency/unblocking value (D): 1–5, higher is more important. Effort (E): 1–5, higher is more work. Priority = 2I + 2D + (6 − E). Ties ordered by whether a missing shared capability unblocks later practice. The full audit does not authorize implementation.

| Rank | Gap to close | I/D/E → score | File/chapter evidence and what is not yet present |
|---:|---|---|---|
| 1 | Reproducible, task-specific evaluation toolkit | 5/5/3 → 23 | [Fine-tuning](../content/fine-tuning.md) Part 14 covers judges, human review and regressions; [RAG](../content/courses/rag-systems.json) ch. 23–24 and [Agents](../content/ai-agents.js) ch. 45–46 have distinct metrics; [CI](../.github/workflows/pages.yml) runs workshop model checks/SEO. No common versioned golden dataset, task rubric, judge calibration or reusable result schema found. Unblocks evidence-led capstones and release gates. |
| 2 | Runnable end-to-end capstone with a defined evidence portfolio | 5/5/4 → 22 | [MLOps](../content/courses/ai-production.json) ch. 34, [Harness](../content/harness.js) ch. 42, [Agents](../content/ai-agents.js) ch. 51, [RAG](../content/courses/rag-systems.json) ch. 30 already describe projects; the [workshop entry points](../index.html) and Python labs demonstrate components separately. No integrated reference application binding dataset, retrieval, inference, policy, evaluation and rollback evidence. |
| 3 | Standardized concept-to-process learning playbooks and failure exercises | 5/4/2 → 22 | [Technical depth manifest](../content/technical-depth/manifest.json) and [AI Libraries](../content/courses/ai-libraries.json) ch. 8–18, 36 contain implementation notes; [renderer](../content/technical-depth-renderer.js) accepts prose/examples/sources rather than structured inputs, outputs, steps, checks and failure recovery. Provide repeatable practice without changing canonical source. |
| 4 | Consistent learner assessment and prerequisite sequencing | 4/5/3 → 21 | [AI Foundations](../content/courses/ai-foundations.json) ch. 26–30 and [Agents](../content/ai-agents.js) ch. 53–54 advise a roadmap; [catalog](../content/course-catalog.js) defines chapters, no prerequisite/outcome rubric; [index](../index.html) stores reading progress, not mastery. |
| 5 | Serving and capacity benchmarking on a real small model | 5/4/4 → 20 | [LLM](../content/courses/llm-architecture.json) ch. 25–31, [production](../content/courses/ai-production.json) ch. 9–18, 25–27 and [cloud workshop](../content/cloud-computing-lab.js) teach optimization/estimation. No version-pinned model-backed TTFT, tokens/s, tail latency, memory, load and cancellation report. |
| 6 | Real adapter lifecycle lab with baseline, held-out evaluation and reload | 5/3/4 → 18 | [Fine-tuning](../content/fine-tuning.md) Parts 5–10, 14–18; [model](../content/fine-tuning-lab-model.js) is a real tiny classifier computation, not LLM SFT; [AI Libraries](../content/courses/ai-libraries.json) ch. 23–24 describes PEFT/TRL. Missing end-to-end tokenizer/masking/trainer/checkpoint and adapter reload evaluation on a pinned tiny model (optional environment). |
| 7 | Retrieval-to-generation evaluation and document lifecycle | 4/4/4 → 18 | [RAG](../content/courses/rag-systems.json) ch. 10–11, 18–25, 29–30 and [RAG workshop](../content/rag-systems-lab.js) give chunks, ranking, citations and fixtures; no versioned real encoder/generator comparison with update/delete, multilingual retrieval and claim-level evidence. |
| 8 | Safe model-backed agent/MCP integration and replayable tracing | 5/3/4 → 18 | [Harness](../content/harness.js) ch. 22–28, 30, 33–36 and [Agents](../content/ai-agents.js) ch. 30, 41–49, [harness workshop](../content/harness-lab.js), [agent workshop](../content/ai-agents-lab.js) cover mock scoped action. Missing reproducible local MCP server/client lifecycle, timeout/approval tests and trace replay with trusted policy enforcement. |
| 9 | Supplementary English/Hinglish parity and source traceability | 4/3/3 → 17 | [Depth renderer](../content/technical-depth-renderer.js), [depth manifest](../content/technical-depth/manifest.json), [index](../index.html) gate supplements/workshops to English; existing translated canonical content is intact. Per-supplement explicit source linkage and bilingual glossary/review still needed: the Harness and Fine-tuning records have dedicated sources, whereas 9 other depth files have no explicit source field or inline HTTPS URL; Deep Learning and ML have inline links in 9/33 and 12/36 records respectively. The canonical chapter sources still exist; this is a supplemental traceability gap, not a claim that those courses have no sources. See [depth data](../content/technical-depth/manifest.json), e.g. [RAG notes](../content/technical-depth/rag-systems.json), [ML notes](../content/technical-depth/machine-learning.json), [DL notes](../content/technical-depth/deep-learning.json). No change to existing hashes. |
| 10 | Curriculum-specific CI coverage and artifact verification | 3/4/3 → 17 | [CI](../.github/workflows/pages.yml) executes five JS mechanism suites plus SEO build; [verify_courses](../scripts/verify_courses.py), [verify_catalog_courses](../scripts/verify_catalog_courses.py), [verify_technical_depth](../scripts/verify_technical_depth.py), [verify_course_translations](../scripts/verify_course_translations.py), [verify_workshop_links](../scripts/verify_workshop_links.py) exist separately. The SEO builder imports source/translation validators (see [build_seo_site.py](../scripts/build_seo_site.py)), so translation checks are not wholly absent from CI. No explicit comprehensive learner-evaluation, supplemental parity, and all-workshop regression gate in that workflow. |

## Verification and limitations

| Check at audited revision | Observed result / evidence |
|---|---|
| `python scripts/verify_courses.py` | PASS: Harness 45 chapters/4 lab entries and Agents 54/3; original Fine-tuning markup hash and 1,307 blocks verified. The script deliberately skips executing `harness-release` (release command recipe). [script](../scripts/verify_courses.py) |
| `python scripts/verify_catalog_courses.py` and `python scripts/verify_programming_course.py` | PASS: 435 catalog chapters, 41 structured Python labs, catalog/manifest digests and 126 shell examples verified. [catalog verifier](../scripts/verify_catalog_courses.py), [shell verifier](../scripts/verify_programming_course.py) |
| `python scripts/verify_technical_depth.py` | PASS: all 13 manifest entries complete for their declared scope (691 implementation-note keys: 510 structured keys excl. 24 programming walkthroughs, 181 Fine-tuning headings). Programming 102 notes + 24 [walkthroughs](../content/programming-walkthroughs.js) = 126. [verification](../scripts/verify_technical_depth.py) |
| `python scripts/translation_packs.py verify`, `python scripts/verify_course_translations.py`, `python scripts/translation_coverage.py` | PASS: 24 Fine-tuning packs, 278 separate structured course packs, 24/24 selected locales across 13 courses. Structural validation does not certify semantic translation quality. The Fine-tuning verifier reserialized the local manifest, so the original bytes were restored; no manifest changes included. [scripts](../scripts/translation_packs.py), [course verifier](../scripts/verify_course_translations.py), [coverage](../scripts/translation_coverage.py) |
| Five Node mechanism suites in [CI](../.github/workflows/pages.yml) | PASS: fine-tuning, RAG/data, ML/DL, foundations/LLM, libraries/programming. Observed toy Fine-tuning held-out accuracy 0.50 base / 0.8333 rank-2 (not LLM quality). |
| `python scripts/verify_workshop_links.py` | NOT RUN through browser: attempted, local configured Chromium executable absent. Source inventory and mechanism tests still checked; no new responsive-browser claim. |
| Source and production scope | [Course validators](../scripts/verify_catalog_courses.py) check citations are nonempty HTTPS URLs, not that each resolves or supports every statement. This audit cites the repository itself; independent live citation review, human semantic review, full browser/device runs, real model/GPU/cloud load and privacy tests are outside Step 1. [runner documentation](../PROGRAMMING_SHELL.md) distinguishes optional runtime access and browser execution. |

## Preservation baseline

- Canonical Fine-tuning hash `a40ce7f5103dd9a8a1aa77ed7ca7de4d96af259edaecbd5f00bfde7ecc47398b`; 1,307 rendered blocks (1,124 paragraphs + 181 headings + 2 preformatted blocks). Evidence: [Fine-tuning markup](../content/fine-tuning.js), [source](../content/fine-tuning.md), [manifest](../content/translations/manifest.json), [verifier](../scripts/verify_courses.py).
- Existing structured courses are bound by catalog/manifest SHA-256 and translation verifier. Add standalone reviewed supplements rather than editing hashed canonical blocks without explicit authorization. Preserve source IDs, lab IDs, source links, code, literals, and ordering. [catalog](../content/course-catalog.js), [course manifest](../content/course-translations/manifest.json), [translation validation](../scripts/verify_course_translations.py).
- Canonical translations are distinct from extra content. English and Roman Hinglish parity must be designed specifically for Fine-tuning, Harness and Agents; flag technical English literals (e.g., API, JSON-RPC, LoRA, RAG, KV cache) in localized glossary rather than changing code/identifiers or pretending Hindi and Hinglish are interchangeable. Existing English-only supplement gating: [renderer](../content/technical-depth-renderer.js), [index](../index.html).

## Complete course inventory

The following chapter/heading inventory is generated from the audited canonical files, not estimated from README. Each structured chapter is listed in source order with the exact source title. Lab entries use exact IDs/title; each course has one additional standalone workshop. Fine-tuning uses markdown heading line references instead of inventing JSON chapter or lab IDs.

### LLM Harness

Source: [content/harness.js](../content/harness.js) — 45 chapters, 180 paragraphs, 4 lab entries. [Workshop](../content/harness-lab.html).

<details>
<summary>Part 1 — Zero se foundation (9 chapters)</summary>

- 1: 1. AI, Machine Learning aur Deep Learning
- 2: 2. Large Language Model (LLM) exactly kya hai?
- 3: 3. Tokenization — text numbers kaise banta hai?
- 4: 4. Embeddings, vectors aur semantic similarity
- 5: 5. Transformer aur attention
- 6: 6. Pretraining, post-training, fine-tuning aur inference
- 7: 7. Context window, output cap aur KV cache
- 8: 8. Sampling, temperature aur hallucination
- 9: 9. Model choice, open weights aur quantization

</details>

<details>
<summary>Part 2 — Harness ka mental model (11 chapters)</summary>

- 10: 10. Harness kya hai aur kyun chahiye?
- 11: 11. Harness versus agent, framework, runtime, gateway
- 12: 12. End-to-end request flow
- 13: 13. System prompt, policy and hierarchy
- 14: 14. Input pre-processing and request validation
- 15: 15. Context engineering in depth
- 16: 16. Structured outputs and JSON schema
- 17: 17. Model adapter, inference interface aur routing
- 18: 18. Chat history, session state and memory
- 19: 19. RAG — Retrieval-Augmented Generation
- 20: 20. Real-time web search and citation integrity

</details>

<details>
<summary>Part 3 — Tools, security aur execution boundary (14 chapters)</summary>

- 21: 21. Tool calling fundamentals
- 22: 22. MCP — Model Context Protocol
- 23: 23. JSON-RPC, transport, session lifecycle and protocol errors
- 24: 24. Permission model, authentication and authorization
- 25: 25. Prompt injection — direct, indirect and tool poisoning
- 26: 26. Secret management, PII and data minimization
- 27: 27. Sandbox and tool/retrieval isolation
- 28: 28. Human approvals, transaction safety and idempotency
- 29: 29. Output post-processing, streaming and structured UI
- 30: 30. Observability and telemetry
- 31: 31. Budgeting, rate limits and token governance
- 32: 32. Fault tolerance, deadlines and retry semantics
- 33: 33. Evaluation harness: measure before optimize
- 34: 34. Regression, red teaming and release gates

</details>

<details>
<summary>Part 4 — Build, scale and operate (11 chapters)</summary>

- 35: 35. Minimal reference implementation (without an agent framework)
- 36: 36. A concrete request walk-through: service support
- 37: 37. Retrieval-backed knowledge reader and support chatbot
- 38: 38. Coding assistant harness (developer workflow)
- 39: 39. Web, API and application architecture
- 40: 40. Concurrency, queueing, scalability and backpressure
- 41: 41. Deployment, versioning and rollback
- 42: 42. Complete hands-on capstone: local-first AI harness
- 43: 43. Harness debugging decision tree
- 44: 44. Glossary and interview checklist
- 45: 45. Learning path: from zero to a production engineering project

</details>

Labs: `harness-contract` — Lab 1 — Typed request and policy gate (Python 3, offline); `harness-context` — Lab 2 — Context budget, deterministic before inference; `harness-retrieval` — Lab 3 — Retrieval with an access boundary and source IDs; `harness-release` — Lab 4 — Deployment evidence ledger.

### AI Agents

Source: [content/ai-agents.js](../content/ai-agents.js) — 54 chapters, 216 paragraphs, 3 lab entries. [Workshop](../content/ai-agents-lab.html).

<details>
<summary>Part 1 — Artificial intelligence se agents tak (14 chapters)</summary>

- 1: 1. AI agent ka idea: assistant versus worker
- 2: 2. Artificial Intelligence, ML, DL and language models
- 3: 3. LLM input, tokens, context and next-token prediction
- 4: 4. Transformer, embeddings aur model abilities
- 5: 5. What is an API? Why tools need interfaces?
- 6: 6. Prompt engineering, context engineering and harness
- 7: 7. Agent, chatbot, copilot, workflow and autonomous system
- 8: 8. Agent loop: observe, decide, act, verify
- 9: 9. ReAct intuition and separation of internal reasoning
- 10: 10. Planning, decomposition and execution
- 11: 11. Short-term state, long-term memory and task checkpoints
- 12: 12. Tool calling and function selection
- 13: 13. Agents with retrieval and up-to-date knowledge
- 14: 14. Why agents need MCP

</details>

<details>
<summary>Part 2 — Workflow patterns aur agent architectures (12 chapters)</summary>

- 15: 15. Deterministic workflow + one LLM call
- 16: 16. Prompt chaining
- 17: 17. Routing pattern
- 18: 18. Parallelization and voting
- 19: 19. Orchestrator-workers / delegation pattern
- 20: 20. Evaluator-optimizer and self-correction
- 21: 21. Single agent versus multi-agent systems
- 22: 22. Handoffs, supervisor and agent-as-tool
- 23: 23. Agent State machines and graphs
- 24: 24. Replanning, cancellation and bounded autonomy
- 25: 25. Reasoning models, planning and tool reliability
- 26: 26. Memory retrieval, long-context agents and compaction

</details>

<details>
<summary>Part 3 — Real-world agent construction (14 chapters)</summary>

- 27: 27. Minimal agent loop with fake tools
- 28: 28. From local LLM to a tool-using agent
- 29: 29. Building an AI research agent
- 30: 30. Customer support agent: order, refund and escalation
- 31: 31. Coding agent: inspect, implement, test, commit
- 32: 32. AI automation with n8n or workflow builders
- 33: 33. document and knowledge-base agent
- 34: 34. Data analysis agent
- 35: 35. Calendar and inbox assistant
- 36: 36. Browser and computer-use agent
- 37: 37. Voice agent and multimodal interfaces
- 38: 38. Agent-driven software development and release engineering
- 39: 39. AI agent for MCP observability and cost attribution
- 40: 40. Agent product design: choose measurable task

</details>

<details>
<summary>Part 4 — Secure, evaluate and deploy agents (14 chapters)</summary>

- 41: 41. Safety model: input, policy, action, output
- 42: 42. Agent threat modeling and prompt injection
- 43: 43. Tool security, secrets and supply chain
- 44: 44. Side effects, approval and uncertain results
- 45: 45. Agent evaluation: define success before build
- 46: 46. Evaluation of real tools and external effects
- 47: 47. Observability, tracing and debugging
- 48: 48. Cost and scalability
- 49: 49. Reliable long-running agents
- 50: 50. Deployment and continuous improvement
- 51: 51. Capstone: local research-and-coding assistant
- 52: 52. Common mistakes beginners make
- 53: 53. Interview questions and practical answers
- 54: 54. Eight-week study roadmap

</details>

Labs: `agent-bounded` — Lab 1 — A working bounded agent loop with fake model; `agent-state` — Lab 2 — Confirmed state transition and idempotency simulation; `agent-eval` — Lab 3 — Frozen evaluation and exact outcomes.

### AI Foundations

Source: [content/courses/ai-foundations.json](../content/courses/ai-foundations.json) — 30 chapters, 120 paragraphs, 4 lab entries. [Workshop](../content/ai-foundations-lab.html).

<details>
<summary>Part 1 — Understand artificial intelligence from zero (6 chapters)</summary>

- 1: 1. What artificial intelligence actually is
- 2: 2. AI versus ordinary software
- 3: 3. The AI family tree
- 4: 4. A short history of approaches to intelligence
- 5: 5. What AI can and cannot know
- 6: 6. Problem formulation: from a goal to measurable output

</details>

<details>
<summary>Part 2 — Classical AI, mathematics and reasoning (7 chapters)</summary>

- 7: 7. Data representation: how computers understand inputs
- 8: 8. States, actions, goals and search spaces
- 9: 9. Breadth-first and depth-first search
- 10: 10. Heuristics, shortest paths and A* search
- 11: 11. Knowledge representation and rule-based reasoning
- 12: 12. Probability, uncertainty and Bayes' rule
- 13: 13. Optimization and constraints

</details>

<details>
<summary>Part 3 — How systems learn from data (6 chapters)</summary>

- 14: 14. What learning from examples means
- 15: 15. Supervised, unsupervised and semi-supervised learning
- 16: 16. Self-supervised learning and reinforcement learning
- 17: 17. Datasets and the training pipeline
- 18: 18. Parameters, loss, optimization and iterations
- 19: 19. Evaluation, generalization and model selection

</details>

<details>
<summary>Part 4 — Modern AI, generation and application architecture (6 chapters)</summary>

- 20: 20. Neural networks and deep learning
- 21: 21. Generative AI and large language models
- 22: 22. Tokens, context, and language generation
- 23: 23. How AI works in images, audio, and multimodal applications
- 24: 24. Model versus retrieval, prompting, fine-tuning and tools
- 25: 25. AI application architecture from browser to model

</details>

<details>
<summary>Part 5 — Become an AI engineer through practical work (5 chapters)</summary>

- 26: 26. AI engineer, data scientist, ML engineer and software engineer
- 27: 27. Programming foundations: Python, data types and functions
- 28: 28. Mathematics for practical AI
- 29: 29. Build and evaluate a real first project
- 30: 30. Reliable systems, safety, deployment, and the learning roadmap

</details>

Labs: `foundations-search` — Lab 1 — Breadth-first search on a synthetic route graph; `foundations-bayes` — Lab 2 — Bayes' rule using a synthetic email fixture; `foundations-linear` — Lab 3 — Fit a line and measure independent error; `foundations-eval` — Lab 4 — Measure classification with a confusion matrix.

### Machine Learning

Source: [content/courses/machine-learning.json](../content/courses/machine-learning.json) — 36 chapters, 144 paragraphs, 4 lab entries. [Workshop](../content/machine-learning-lab.html).

<details>
<summary>Foundations (6 chapters)</summary>

- 1: 1. What machine learning actually does
- 2: 2. Features, labels, models and parameters
- 3: 3. Supervised learning
- 4: 4. Unsupervised learning
- 5: 5. Semi-supervised and self-supervised learning
- 6: 6. Reinforcement learning and feedback

</details>

<details>
<summary>Mathematics and data (6 chapters)</summary>

- 7: 7. Vectors, matrices and representation
- 8: 8. Probability and distributions
- 9: 9. Statistics, samples and uncertainty
- 10: 10. Loss functions and gradients
- 11: 11. Data collection, annotation and provenance
- 12: 12. Cleaning, encoding and scaling

</details>

<details>
<summary>Supervised models (8 chapters)</summary>

- 13: 13. Linear regression
- 14: 14. Logistic regression and classification
- 15: 15. Nearest neighbors and distance
- 16: 16. Naive Bayes
- 17: 17. Decision trees
- 18: 18. Random forests and bagging
- 19: 19. Gradient boosting
- 20: 20. Support vector machines and kernels

</details>

<details>
<summary>Discovery and adaptation (5 chapters)</summary>

- 21: 21. K-means clustering
- 22: 22. Density-based clustering and anomalies
- 23: 23. Principal component analysis
- 24: 24. Neural networks as learned representations
- 25: 25. Transfer learning and fine-tuning

</details>

<details>
<summary>Evaluation and reliable learning (6 chapters)</summary>

- 26: 26. Train, validation and test splits
- 27: 27. Classification metrics and confusion matrices
- 28: 28. Regression and forecasting metrics
- 29: 29. Generalization, bias and variance
- 30: 30. Regularization and hyperparameter search
- 31: 31. Imbalance, calibration and abstention

</details>

<details>
<summary>Engineering machine learning systems (5 chapters)</summary>

- 32: 32. Baselines, experiments and reproducibility
- 33: 33. Training and serving architecture
- 34: 34. Distribution shift, drift and monitoring
- 35: 35. Privacy, fairness, reliability and release gates
- 36: 36. Capstone: build a complete ML product

</details>

Labs: `ml-linear` — Lab 1: Fit a line from scratch; `ml-threshold` — Lab 2: Choose a classification threshold; `ml-kmeans` — Lab 3: Discover clusters with K-means; `ml-group-split` — Lab 4: Train-only scaling and grouped validation.

### Deep Learning

Source: [content/courses/deep-learning.json](../content/courses/deep-learning.json) — 33 chapters, 132 paragraphs, 4 lab entries. [Workshop](../content/deep-learning-lab.html).

<details>
<summary>Foundations: what deep learning learns (5 chapters)</summary>

- 1: What is deep learning?
- 2: From problem to model and back
- 3: Tensors, shapes, data types, and batching
- 4: Linear algebra and matrix multiplication
- 5: Parameters, hyperparameters, and capacity

</details>

<details>
<summary>Inside a neural network: prediction and gradients (6 chapters)</summary>

- 6: The forward pass and hidden representations
- 7: Activation functions and nonlinear decisions
- 8: Loss functions and numerical stability
- 9: Derivatives, gradients, and descent
- 10: Backpropagation and the chain rule
- 11: Initialization and stable signal propagation

</details>

<details>
<summary>Training design and evaluation (6 chapters)</summary>

- 12: Mini-batch stochastic gradient descent
- 13: Momentum, Adam, and learning-rate schedules
- 14: Train, validation, test, and leakage
- 15: A training and evaluation loop
- 16: Regularization and generalization
- 17: Debugging, reproducibility, and experiment design

</details>

<details>
<summary>Architectures: match the network to the data (6 chapters)</summary>

- 18: Convolutional neural networks
- 19: Residual networks and transfer for vision
- 20: Recurrent neural networks and sequence state
- 21: LSTM and GRU memory gates
- 22: Attention, queries, keys, and values
- 23: Transformer blocks and language model architecture

</details>

<details>
<summary>Representation learning and generative systems (5 chapters)</summary>

- 24: Supervised, unsupervised, and self-supervised learning
- 25: Autoencoders and variational latent variables
- 26: Generative adversarial networks
- 27: Diffusion and iterative denoising
- 28: Pretraining, transfer, and fine-tuning

</details>

<details>
<summary>Production: resource efficiency, serving, and maintenance (5 chapters)</summary>

- 29: Accelerators, memory, and mixed precision
- 30: Distributed training and parallelism
- 31: Checkpoints, provenance, and safe recovery
- 32: Inference optimization and quantization
- 33: Serving and observing models in production

</details>

Labs: `gradient-check` — Check a gradient through a neuron; `xor-network` — Train a two-layer neural network from scratch; `convolution` — Implement a two-dimensional edge filter; `causal-attention` — Implement masked dot-product attention.

### Large Language Models: Architecture, Training and Inference

Source: [content/courses/llm-architecture.json](../content/courses/llm-architecture.json) — 38 chapters, 152 paragraphs, 4 lab entries. [Workshop](../content/llm-architecture-lab.html).

<details>
<summary>Foundations: how text becomes computation (6 chapters)</summary>

- 1: What is a large language model?
- 2: Unicode, bytes, tokens and vocabulary
- 3: Subword tokenizers: BPE and SentencePiece
- 4: Special tokens and chat templates
- 5: Embeddings and hidden representations
- 6: Logits, probabilities and loss

</details>

<details>
<summary>Inside the Transformer (9 chapters)</summary>

- 7: The full computational architecture
- 8: Queries, keys and values
- 9: Attention masks and information flow
- 10: Multi-head, multi-query and grouped-query attention
- 11: Position encoding and rotary embeddings
- 12: Feed-forward networks, normalization and residuals
- 13: Encoder-only models: contextual understanding
- 14: Encoder-decoder models: sequence-to-sequence generation
- 15: Decoder-only models: autoregressive generation

</details>

<details>
<summary>Learning and adapting language models (9 chapters)</summary>

- 16: Supervised, self-supervised and unsupervised learning
- 17: Next-token prediction and teacher forcing
- 18: Pretraining data, scaling and provenance
- 19: Optimization, gradient updates and checkpoints
- 20: Instruction tuning and response masking
- 21: Preference training, reward models and reinforcement learning
- 22: When to fine-tune, prompt or retrieve
- 23: LoRA: low-rank adaptation of a checkpoint
- 24: QLoRA: adapting a quantized base model

</details>

<details>
<summary>Inference, context and serving (7 chapters)</summary>

- 25: The inference request lifecycle
- 26: Decoding strategies: greedy, sampling and stop conditions
- 27: KV caching: avoiding repeated past projections
- 28: Prefix caching and repeated context
- 29: Context windows, attention cost and evidence placement
- 30: Quantization and deployment artifacts
- 31: Batching, throughput, scheduling and speculative decoding

</details>

<details>
<summary>Building and evaluating reliable LLM systems (7 chapters)</summary>

- 32: Evaluation: perplexity, task quality and baselines
- 33: Hallucination, uncertainty and grounded retrieval
- 34: Prompt injection and application security
- 35: Dense models, mixture-of-experts and architectural tradeoffs
- 36: Multimodal models and structured interfaces
- 37: Reproducible model deployment and release gates
- 38: Capstone: an evidence-based technical chat application

</details>

Labs: `toy-byte-bpe` — Build a byte-level BPE tokenizer; `causal-attention` — Implement causal scaled dot-product attention; `next-token-model` — Train a small next-token probability model and sample from it; `lora-and-cache` — Inspect low-rank adapter math and estimate memory.

### Data Engineering for AI

Source: [content/courses/data-engineering.json](../content/courses/data-engineering.json) — 31 chapters, 124 paragraphs, 4 lab entries. [Workshop](../content/data-engineering-lab.html).

<details>
<summary>Foundations: working with data (6 chapters)</summary>

- 1: What a data engineer does for AI
- 2: Python basics and data structures
- 3: CSV, JSON and JSON Lines
- 4: Relational databases and SQL
- 5: Joins, time and aggregation
- 6: Storage: databases, warehouses, lakes and Parquet

</details>

<details>
<summary>Reliable ingestion and transformation (8 chapters)</summary>

- 7: Collecting data and defining source contracts
- 8: Batch and streaming ingestion
- 9: APIs, pagination and idempotence
- 10: ETL, ELT and pipeline architecture
- 11: Schemas, contracts and evolution
- 12: Quality checks, quarantine and release gates
- 13: Orchestration, retries and backfills
- 14: Scaling, partitioning and processing cost

</details>

<details>
<summary>Building responsible training datasets (8 chapters)</summary>

- 15: Learning formats and dataset modalities
- 16: Licensing, consent, privacy and source records
- 17: Sampling and representativeness
- 18: Annotation workflow and label quality
- 19: Cleaning, missing values and invalid records
- 20: Deduplication, near duplicates and sensitive content
- 21: Model preprocessing without leakage
- 22: Tokenization, context length and packing

</details>

<details>
<summary>Evaluation, traceability and feature architecture (6 chapters)</summary>

- 23: Training, validation and held-out test sets
- 24: Leakage: target, time, groups and preprocessing
- 25: Provenance, lineage and checksums
- 26: Dataset cards, versions and artifact publication
- 27: Feature stores and point-in-time correctness
- 28: Retrieval datasets, embeddings and indexing

</details>

<details>
<summary>Operating data systems in production (3 chapters)</summary>

- 29: Production monitoring: quality, drift and freshness
- 30: Reliability, security and retention
- 31: Capstone: a reproducible AI dataset pipeline

</details>

Labs: `validated-csv-ingestion` — Ingest a CSV file, validate it and quarantine invalid rows; `point-in-time-sql` — Build historical features without using future information; `grouped-splitting-and-fitting` — Normalize, deduplicate and split related examples before fitting; `manifest-and-monitoring` — Verify an immutable dataset snapshot and detect distribution shifts.

### RAG & Retrieval Systems

Source: [content/courses/rag-systems.json](../content/courses/rag-systems.json) — 30 chapters, 120 paragraphs, 4 lab entries. [Workshop](../content/rag-systems-lab.html).

<details>
<summary>Foundations: from a question to evidence (5 chapters)</summary>

- 1: What retrieval-augmented generation actually does
- 2: Search, knowledge, memory and fine-tuning
- 3: Information retrieval and the relevance problem
- 4: The complete request architecture
- 5: Documents, passages and source identity

</details>

<details>
<summary>Ingestion and representation (5 chapters)</summary>

- 6: Source acquisition and provenance
- 7: Parsing, normalization and layouts
- 8: Chunking and overlap
- 9: Hierarchical and contextual chunks
- 10: Updates, deletion and indexing lifecycle

</details>

<details>
<summary>Embeddings, vector mathematics and search (5 chapters)</summary>

- 11: From text to embedding vectors
- 12: Cosine, dot product and Euclidean distance
- 13: Exact nearest neighbors and baseline cost
- 14: Approximate nearest neighbors: graph and inverted indices
- 15: Vector databases, filters and physical layout

</details>

<details>
<summary>Lexical, hybrid and reranking systems (5 chapters)</summary>

- 16: Inverted indices and lexical retrieval
- 17: BM25 ranking and length normalization
- 18: Hybrid search and reciprocal rank fusion
- 19: Bi-encoders, cross-encoders and reranking
- 20: Query rewriting, decomposition and planning

</details>

<details>
<summary>Grounded answers, evaluation and security (5 chapters)</summary>

- 21: Context assembly and evidence ordering
- 22: Citations, claim support and abstention
- 23: Retrieval metrics and regression datasets
- 24: Generation evaluation and end-to-end acceptance
- 25: Access control, prompt injection and data leakage

</details>

<details>
<summary>Production architecture and operations (5 chapters)</summary>

- 26: Deployment, concurrency and capacity
- 27: Observability, latency and cost
- 28: Multilingual retrieval and domain transfer
- 29: Model upgrades and reproducible versioning
- 30: A practical RAG capstone

</details>

Labs: `rag-ingestion` — Build a deterministic passage manifest; `rag-hybrid-search` — Build BM25, cosine and rank fusion; `rag-citation` — Ground an extractive answer and validate citation membership; `rag-evaluation` — Measure ranking quality on a fixed fixture.

### AI Systems, Deployment and MLOps

Source: [content/courses/ai-production.json](../content/courses/ai-production.json) — 34 chapters, 136 paragraphs, 4 lab entries. [Workshop](../content/ai-production-lab.html).

<details>
<summary>From a model to a real application (5 chapters)</summary>

- 1: 1. What a production AI system actually is
- 2: 2. The frontend and the backend
- 3: 3. API contracts and streaming inference
- 4: 4. Choosing local inference, a hosted model, or a hybrid
- 5: 5. Model lifecycle and responsibility

</details>

<details>
<summary>Model serving, hardware and inference (7 chapters)</summary>

- 6: 6. Training versus inference
- 7: 7. Artifact provenance, checksums and safe loading
- 8: 8. Weights, adapters and runtime compatibility
- 9: 9. CPU, GPU and memory basics
- 10: 10. Context length and the key-value cache
- 11: 11. Precision, quantization and quality trade-offs
- 12: 12. Batching and the token latency curve

</details>

<details>
<summary>Performance engineering and capacity (6 chapters)</summary>

- 13: 13. Queues, deadlines and backpressure
- 14: 14. Concurrency, workers and shared resources
- 15: 15. Caching without cross-user leakage
- 16: 16. Retries, cancellation and idempotency
- 17: 17. Capacity planning through evidence
- 18: 18. Cost, token budgets and trade-offs

</details>

<details>
<summary>Release engineering and model operations (6 chapters)</summary>

- 19: 19. Dataset, model and configuration versioning
- 20: 20. Evaluation creates an evidence-based release gate
- 21: 21. Unit, integration and end-to-end testing
- 22: 22. Continuous integration and protected merging
- 23: 23. Containers and reproducible environments
- 24: 24. Health checks, readiness and deployment strategies

</details>

<details>
<summary>Observability, incidents and continuous improvement (4 chapters)</summary>

- 25: 25. Observability with metrics, logs and traces
- 26: 26. Service level objectives and latency percentiles
- 27: 27. Incident response, mitigation and rollback
- 28: 28. Feedback, drift and safe retraining

</details>

<details>
<summary>Security, responsible AI and a real engineering project (6 chapters)</summary>

- 29: 29. Trust boundaries in retrieval-augmented generation
- 30: 30. Prompt injection is a security problem, not a wording problem
- 31: 31. Tools, MCP and action authorization
- 32: 32. Secrets, sensitive data and safe output handling
- 33: 33. Responsible AI and the limits of deployment evidence
- 34: 34. Capstone: build an evidence-based technical assistant

</details>

Labs: `artifact-integrity` — Verify a model artifact before loading; `bounded-scheduler` — Simulate admission control and cancelled work; `scoped-tool-policy` — Enforce tenant boundaries and idempotent actions; `release-gate` — Evaluate a candidate without weakening the gate.

### AI Libraries

Source: [content/courses/ai-libraries.json](../content/courses/ai-libraries.json) — 36 chapters, 144 paragraphs, 4 lab entries. [Workshop](../content/ai-libraries-lab.html).

<details>
<summary>Python and numerical foundations (6 chapters)</summary>

- 1: How to choose an AI library
- 2: Python environments and dependency isolation
- 3: NumPy arrays and broadcasting
- 4: Numerical types, indexing, and reproducibility
- 5: Data frames with pandas and Polars
- 6: Matplotlib and exploratory visualization

</details>

<details>
<summary>Classical machine learning with scikit-learn (6 chapters)</summary>

- 7: Estimators, fit, transform, and predict
- 8: Scikit-learn preprocessing and pipelines
- 9: Model selection and evaluation
- 10: Feature engineering and baseline models
- 11: Regression and classification diagnostics
- 12: Persisting classical models safely

</details>

<details>
<summary>Deep learning engineering with PyTorch (6 chapters)</summary>

- 13: PyTorch tensors and autograd
- 14: Modules, parameters, and optimizers
- 15: Datasets, DataLoaders, and batching
- 16: PyTorch training and evaluation loops
- 17: Devices, dtypes, and accelerator memory
- 18: Checkpoints and reproducible continuation

</details>

<details>
<summary>Neural frameworks and language model tooling (6 chapters)</summary>

- 19: TensorFlow, Keras, and JAX
- 20: Hugging Face Transformers and tokenizers
- 21: Language model generation and chat formatting
- 22: Datasets, transforms, and streaming
- 23: Parameter-efficient fine-tuning with PEFT
- 24: Supervised fine-tuning and preference training with TRL

</details>

<details>
<summary>Retrieval, APIs, and integration (6 chapters)</summary>

- 25: Embeddings with Sentence Transformers
- 26: Vector search with FAISS
- 27: Retrieval-augmented generation architecture
- 28: FastAPI and client SDKs
- 29: HTTP contracts, retries, and streaming responses
- 30: Local and hosted inference boundaries

</details>

<details>
<summary>Production, evaluation, and maintenance (6 chapters)</summary>

- 31: Model contracts and artifact verification
- 32: Offline model evaluation and regression suites
- 33: Monitoring, logging, and drift
- 34: Scaling, queues, and cost controls
- 35: Reproducible release and rollback
- 36: An end-to-end AI library engineering project

</details>

Labs: `broadcasting` — Center features without NumPy; `leakage` — Build a fitted preprocessing transformation; `gradient` — Check a trainable scalar model gradient; `vector-search` — Build an exact normalized vector-search index.

### Cloud Computing for AI Engineers

Source: [content/courses/cloud-computing.json](../content/courses/cloud-computing.json) — 41 chapters, 164 paragraphs, 4 lab entries. [Workshop](../content/cloud-computing-lab.html).

<details>
<summary>Cloud foundations and computing infrastructure (5 chapters)</summary>

- 1: 1. What is cloud computing?
- 2: 2. Infrastructure, platform and software services
- 3: 3. Physical servers, hypervisors and virtual machines
- 4: 4. Containers, virtual machines and images
- 5: 5. Regions, availability zones and failure domains

</details>

<details>
<summary>AI hardware and resource sizing (7 chapters)</summary>

- 6: 6. CPU and GPU: why both matter
- 7: 7. TPUs, NPUs and specialized acceleration
- 8: 8. RAM, VRAM, capacity and bandwidth
- 9: 9. CUDA, Metal and programming for parallelism
- 10: 10. Estimating model training and inference memory
- 11: 11. Batching and distributed training
- 12: 12. Storage I/O and the data pipeline

</details>

<details>
<summary>Networks, storage and an internet-facing application (5 chapters)</summary>

- 13: 13. IP addresses, ports, DNS, HTTPS and TLS
- 14: 14. Virtual networks, subnets and firewalls
- 15: 15. Block, file and object storage
- 16: 16. Persistent checkpoints, snapshots and disaster recovery
- 17: 17. Cloud application request flow and load balancing

</details>

<details>
<summary>Identity, security, quotas and cloud cost (5 chapters)</summary>

- 18: 18. Identity and access management from first principles
- 19: 19. Quotas, capacity limits and budget monitoring
- 20: 20. Account setup and protecting credentials
- 21: 21. Billing dimensions and cost estimation
- 22: 22. Interruptible computing and safe recovery

</details>

<details>
<summary>AWS, Google Cloud and Microsoft Azure (6 chapters)</summary>

- 23: 23. AWS: EC2, S3 and IAM form a basic AI stack
- 24: 24. AWS SageMaker AI and Amazon Bedrock
- 25: 25. Google Compute Engine, Cloud Storage and IAM
- 26: 26. Vertex AI and managed Google Cloud ML workflows
- 27: 27. Azure VMs, Azure Machine Learning and storage
- 28: 28. Selecting a provider with a decision matrix

</details>

<details>
<summary>Orchestration, deployment and performance (5 chapters)</summary>

- 29: 29. Kubernetes for model services and jobs
- 30: 30. Serverless and event-driven architecture
- 31: 31. Asynchronous jobs, queues and resource scheduling
- 32: 32. Scaling and model-serving capacity
- 33: 33. Operational monitoring, incident handling and rollback

</details>

<details>
<summary>Free and local learning environments (5 chapters)</summary>

- 34: 34. Choosing safe learning resources and free-tier terms
- 35: 35. Google Colab: interactive notebook experiments
- 36: 36. Kaggle notebooks and training experiments
- 37: 37. Hugging Face Spaces for educational demos
- 38: 38. Local alternatives: CPU, Apple silicon and workstations

</details>

<details>
<summary>Capstone: plan, deploy and operate a cloud AI workload safely (3 chapters)</summary>

- 39: 39. Secure cloud AI project architecture
- 40: 40. Implementation checklist: local first, then authorized cloud
- 41: 41. Release gates, rollback and environment cleanup

</details>

Labs: `cloud-memory-estimator` — Estimate raw weights and KV cache; `cloud-budget-calculator` — Calculate an illustrative experiment budget; `cloud-job-queue` — Schedule bounded fictional compute jobs; `cloud-cleanup-dryrun` — Rehearse safe resource cleanup.

### Programming Languages

Source: [content/courses/programming-languages.json](../content/courses/programming-languages.json) — 126 chapters, 531 paragraphs, 5 lab entries. [Workshop](../content/programming-languages-lab.html).

<details>
<summary>Python (38 chapters)</summary>

- 1: Run your first Python program: Hello, World!
- 2: Literals, variables and assignment
- 3: Data types, literals and type conversion
- 4: Read input and display output
- 5: Arithmetic operators: addition through powers
- 6: Comparison, logical and assignment operators
- 7: Precedence, parentheses and evaluation order
- 8: Conditions: why if, elif and else work
- 9: Truthiness and nested decisions
- 10: for loops, range and running totals
- 11: while loops, break and continue
- 12: Strings: text, indexing, slicing and methods
- 13: Lists: ordered mutable collections
- 14: Tuples and sets: immutable structure and unique values
- 15: Dictionaries: records and mappings
- 16: Functions: parameters, return values and scope
- 17: Default parameters, modules and imports
- 18: Exceptions and input validation
- 19: File handling in a disposable workspace
- 20: Classes, objects and instance state
- 21: List, dictionary and set comprehensions
- 22: Iterators and generators: stream values
- 23: Type hints, function contracts and unit tests
- 24: Debugging and reproducible error analysis
- 25: JSON and HTTP/API concepts without external requests
- 26: Small AI engineering project: validation and baseline metrics
- 27: Python from zero: run your first program
- 28: Variables, types, functions and decisions
- 29: Collections, loops and data transformations
- 30: Read structured data and handle errors
- 31: Modules, types, tests and reproducible projects
- 32: Async I/O, bounded concurrency and deadlines
- 33: Numerical foundations for AI pipelines
- 34: NumPy: arrays, shape, dtype and size
- 35: NumPy: indexing, slicing, views and vector math
- 36: NumPy: broadcasting and cosine similarity
- 37: Pandas: DataFrame, Series, CSV and filtering
- 38: Pandas: clean missing data, group and aggregate

</details>

<details>
<summary>Rust (33 chapters)</summary>

- 39: 01. Rust from zero: source, compiler and main
- 40: 02. Hello World: every symbol in println!
- 41: 03. Variables, mutability, constants and shadowing
- 42: 04. Numbers, booleans, characters and type conversions
- 43: 05. Operators, comparisons and precedence
- 44: 06. Input and output: accepting a value from the user
- 45: 07. Conditions: if, else if and else
- 46: 08. Pattern matching and decisions using match
- 47: 09. Loops: for, while, loop and ranges
- 48: 10. Functions, arguments, return values and scope
- 49: 11. Strings, UTF-8 and borrowed text slices
- 50: 12. Arrays, tuples and Vec collections
- 51: 13. Maps, sets and deterministic counting
- 52: 14. Ownership, moves, Copy and Clone
- 53: 15. References, borrowing and mutation
- 54: 16. Slices and lifetimes: references that remain valid
- 55: 17. Structs and methods: modeling related data
- 56: 18. Enums, Option and exhaustive state handling
- 57: 19. Result, recoverable errors and the question-mark operator
- 58: 20. Iterators, closures and collection pipelines
- 59: 21. Generics and traits: reusable contracts
- 60: 22. Modules, visibility, crates and Cargo
- 61: 23. Testing, debugging and explicit invariants
- 62: 24. Safe concurrency: threads and ordered results
- 63: 25. Performance and numerical vector calculations
- 64: 26. AI engineering mini-project: bounded token accounting
- 65: Rust from zero: build and run a program
- 66: Variables, arithmetic, borrowing and ownership
- 67: Structs, enums, pattern matching and explicit errors
- 68: Traits, generics and testable service boundaries
- 69: Iterators, collections and parsing data
- 70: Threads, message passing and bounded work
- 71: Production Rust: validate, test, profile and release

</details>

<details>
<summary>Go (34 chapters)</summary>

- 72: What Go is and how a program runs
- 73: Hello World: package, import, main, and printing
- 74: Variables, declaration, reassignment and constants
- 75: Core types, zero values and explicit conversion
- 76: Output formatting and standard input
- 77: Arithmetic, assignment operators and precedence
- 78: Comparisons, booleans and logical operators
- 79: If, else if and else: choose a branch
- 80: Switch: select among named cases
- 81: For loops, break, continue and range
- 82: Strings, bytes, Unicode and text processing
- 83: Arrays and slices: collect ordered values
- 84: Maps: key-value lookup and missing values
- 85: Functions, parameters, scope and return values
- 86: Multiple return values and early error checks
- 87: Pointers, addresses and value versus reference behavior
- 88: Structs and fields: describe records
- 89: Methods and receiver choices
- 90: Interfaces and dependency boundaries
- 91: Errors, defer and cleanup
- 92: Generics: reuse type-safe algorithms
- 93: Packages, modules and dependency organization
- 94: JSON encoding, decoding and input validation
- 95: Testing and deterministic validation
- 96: Goroutines, channels and synchronization
- 97: Context cancellation and bounded worker pools
- 98: Practical AI service: a local request gateway
- 99: Go from zero: packages and your first program
- 100: Types, control flow, slices and maps
- 101: Structs, JSON, functions and error returns
- 102: Interfaces, methods and dependency injection
- 103: Goroutines, channels and bounded worker pools
- 104: Contexts, HTTP deadlines and safe cancellation
- 105: Testing and releasing an AI service

</details>

<details>
<summary>JavaScript and TypeScript — AI application interfaces and services (7 chapters)</summary>

- 106: JavaScript and TypeScript: how they fit together
- 107: Values, arrays, objects and transformation functions
- 108: Validate unknown data at runtime
- 109: Promises, async functions, errors and cancellation
- 110: Generics, discriminated unions and explicit outcomes
- 111: Design a streaming chat interface as a state machine
- 112: Server-side TypeScript: contracts, testing and release

</details>

<details>
<summary>SQL — reliable data, analytics and evaluation records (7 chapters)</summary>

- 113: SQL from zero: tables, rows, columns and queries
- 114: Filters, sorting, limiting and NULL values
- 115: Relationships, foreign keys and joins
- 116: Aggregates, grouping and operational reports
- 117: Common table expressions and window functions
- 118: Transactions, constraints and parameterized queries
- 119: Indexes, query plans and leakage-free AI data

</details>

<details>
<summary>Bash — command-line automation for AI engineering (7 chapters)</summary>

- 120: Bash from zero: commands, arguments and directories
- 121: Variables, quoting, expansion and argument safety
- 122: Exit statuses, conditions, loops and explicit failures
- 123: Standard streams, pipelines and reliable filtering
- 124: Temporary files, paths and reproducible jobs
- 125: Functions, configuration and transparent orchestration
- 126: Production scripts: observable checks, bounded actions and rollback

</details>

Labs: `programming-contract` — Write a testable request contract; `programming-sql-transactions` — Store synthetic request outcomes in SQLite; `programming-async-queue` — Bound simulated model calls; `programming-evaluation-report` — Build a deterministic evaluation summary; `programming-local-artifact` — Verify a small versioned artifact safely.

Editable examples: [content/programming-shell-examples.js](../content/programming-shell-examples.js) — Python 38, Rust 33, Go 34, TypeScript/JavaScript 7, SQL 7, Bash 7. The browser runner loads pinned first-use runtime packages; native Rust/Go/Bash need the optional local Docker runner ([documentation](../PROGRAMMING_SHELL.md)).

### Fine-tuning

Source: [content/fine-tuning.md](../content/fine-tuning.md) — 25 parts, 181 headings in total; 1,307 rendered blocks. [Interactive workshop](../content/fine-tuning-lab.html) and [model](../content/fine-tuning-lab-model.js). Two code/preformatted blocks are not a separate structured lab array.

<details>
<summary>All 181 headings in canonical order (source line numbers)</summary>

- [L31](../content/fine-tuning.md#L31) (H1): Part 1 — Sabse pehle samjho ki AI actually hai kya
- [L33](../content/fine-tuning.md#L33) (H2): 1. Artificial Intelligence kya hoti hai?
- [L47](../content/fine-tuning.md#L47) (H2): 2. Machine Learning kya hoti hai?
- [L61](../content/fine-tuning.md#L61) (H2): 3. Deep Learning kya hoti hai?
- [L75](../content/fine-tuning.md#L75) (H2): 4. Large Language Model kya hota hai?
- [L89](../content/fine-tuning.md#L89) (H1): Part 2 — LLM andar se kaam kaise karta hai?
- [L93](../content/fine-tuning.md#L93) (H2): 5. AI text ko kaise padhta hai?
- [L117](../content/fine-tuning.md#L117) (H2): 6. AI words ka meaning kaise represent karta hai?
- [L133](../content/fine-tuning.md#L133) (H2): 7. AI sentence ka context kaise samajhta hai?
- [L149](../content/fine-tuning.md#L149) (H2): 8. AI jawab generate kaise karta hai?
- [L173](../content/fine-tuning.md#L173) (H2): 9. AI ne jo seekha hai, woh store kahan hota hai?
- [L197](../content/fine-tuning.md#L197) (H2): 10. Training aur normal chatting mein kya difference hai?
- [L213](../content/fine-tuning.md#L213) (H1): Part 3 — Pre-training se fine-tuning tak ka poora landscape
- [L215](../content/fine-tuning.md#L215) (H2): 11. Pre-training kya hoti hai?
- [L239](../content/fine-tuning.md#L239) (H2): 12. Instruction tuning kya hoti hai?
- [L267](../content/fine-tuning.md#L267) (H2): 13. Supervised Fine-Tuning kya hoti hai?
- [L285](../content/fine-tuning.md#L285) (H2): 14. Fine-tuning exactly kya hai?
- [L299](../content/fine-tuning.md#L299) (H2): 15. Continued Pre-training kya hoti hai?
- [L313](../content/fine-tuning.md#L313) (H2): 16. Human feedback se model kaise improve hota hai?
- [L343](../content/fine-tuning.md#L343) (H2): 17. DPO kya hota hai?
- [L361](../content/fine-tuning.md#L361) (H2): 18. Prompt engineering kya hoti hai?
- [L377](../content/fine-tuning.md#L377) (H2): 19. RAG kya hota hai?
- [L409](../content/fine-tuning.md#L409) (H2): 20. Tool calling kya hoti hai?
- [L433](../content/fine-tuning.md#L433) (H1): Part 4 — Fine-tuning kab karni chahiye aur kab avoid karni chahiye?
- [L435](../content/fine-tuning.md#L435) (H2): 21. Fine-tuning useful kab hai?
- [L447](../content/fine-tuning.md#L447) (H2): 22. Fine-tuning avoid kab karni chahiye?
- [L461](../content/fine-tuning.md#L461) (H2): 23. Hamare chatbot ke liye actual recommendation
- [L471](../content/fine-tuning.md#L471) (H1): Part 5 — Step-by-step actual fine-tuning process
- [L473](../content/fine-tuning.md#L473) (H2): Step 1 — Problem ko properly define karna
- [L493](../content/fine-tuning.md#L493) (H2): Step 2 — Success measure karne ka system banana
- [L511](../content/fine-tuning.md#L511) (H2): Step 3 — Starting model ki performance check karna
- [L531](../content/fine-tuning.md#L531) (H2): Step 4 — Sahi starting model choose karna
- [L543](../content/fine-tuning.md#L543) (H3): Base model aur instruct model mein difference
- [L551](../content/fine-tuning.md#L551) (H3): Open-weight aur hosted models
- [L563](../content/fine-tuning.md#L563) (H2): Step 5 — Training data collect karna
- [L585](../content/fine-tuning.md#L585) (H2): Step 6 — Dataset mein diversity lana
- [L615](../content/fine-tuning.md#L615) (H2): Step 7 — Kitna training data chahiye?
- [L633](../content/fine-tuning.md#L633) (H2): Step 8 — Data cleaning
- [L653](../content/fine-tuning.md#L653) (H2): Step 9 — Duplicate examples remove karna
- [L667](../content/fine-tuning.md#L667) (H2): Step 10 — Labeling karna
- [L693](../content/fine-tuning.md#L693) (H2): Step 11 — Personal information remove karna
- [L715](../content/fine-tuning.md#L715) (H2): Step 12 — Consent, copyright aur legal permissions
- [L735](../content/fine-tuning.md#L735) (H2): Step 13 — Data poisoning se bachna
- [L751](../content/fine-tuning.md#L751) (H2): Step 14 — Bias identify karna
- [L767](../content/fine-tuning.md#L767) (H1): Part 6 — Training dataset ko technically format kaise karte hain?
- [L769](../content/fine-tuning.md#L769) (H2): 24. Chat dataset ke three main roles
- [L773](../content/fine-tuning.md#L773) (H3): System message
- [L783](../content/fine-tuning.md#L783) (H3): User message
- [L791](../content/fine-tuning.md#L791) (H3): Assistant message
- [L801](../content/fine-tuning.md#L801) (H2): 25. JSON aur JSONL kya hote hain?
- [L836](../content/fine-tuning.md#L836) (H2): 26. Single-turn aur multi-turn conversations
- [L860](../content/fine-tuning.md#L860) (H2): 27. Chat template kya hota hai?
- [L872](../content/fine-tuning.md#L872) (H2): 28. Model ko conversation ka kaunsa part seekhna hai?
- [L886](../content/fine-tuning.md#L886) (H2): 29. Preference dataset ka format
- [L904](../content/fine-tuning.md#L904) (H1): Part 7 — Dataset ko train, validation aur test mein divide karna
- [L906](../content/fine-tuning.md#L906) (H2): 30. Teen separate datasets kyun chahiye?
- [L916](../content/fine-tuning.md#L916) (H2): 31. Training set
- [L926](../content/fine-tuning.md#L926) (H2): 32. Validation set
- [L936](../content/fine-tuning.md#L936) (H2): 33. Test set
- [L946](../content/fine-tuning.md#L946) (H2): 34. Data leakage kya hoti hai?
- [L968](../content/fine-tuning.md#L968) (H1): Part 8 — Actual training ke andar kya hota hai?
- [L974](../content/fine-tuning.md#L974) (H2): 35. Forward pass
- [L994](../content/fine-tuning.md#L994) (H2): 36. Loss kya hota hai?
- [L1010](../content/fine-tuning.md#L1010) (H2): 37. Gradient kya hota hai?
- [L1020](../content/fine-tuning.md#L1020) (H2): 38. Backpropagation kya hoti hai?
- [L1030](../content/fine-tuning.md#L1030) (H2): 39. Optimizer kya hota hai?
- [L1042](../content/fine-tuning.md#L1042) (H2): 40. Ek training cycle kaise complete hoti hai?
- [L1060](../content/fine-tuning.md#L1060) (H1): Part 9 — Full fine-tuning, LoRA aur QLoRA
- [L1062](../content/fine-tuning.md#L1062) (H2): 41. Full fine-tuning kya hoti hai?
- [L1078](../content/fine-tuning.md#L1078) (H2): 42. Parameter-efficient fine-tuning kya hoti hai?
- [L1090](../content/fine-tuning.md#L1090) (H2): 43. LoRA kya hota hai?
- [L1110](../content/fine-tuning.md#L1110) (H3): LoRA Rank kya hota hai?
- [L1120](../content/fine-tuning.md#L1120) (H3): LoRA Alpha kya hota hai?
- [L1126](../content/fine-tuning.md#L1126) (H3): LoRA Dropout kya hota hai?
- [L1134](../content/fine-tuning.md#L1134) (H2): 44. Quantization kya hoti hai?
- [L1148](../content/fine-tuning.md#L1148) (H2): 45. QLoRA kya hota hai?
- [L1164](../content/fine-tuning.md#L1164) (H2): 46. Tumhe kaunsa method choose karna chahiye?
- [L1174](../content/fine-tuning.md#L1174) (H1): Part 10 — Training ki important settings
- [L1180](../content/fine-tuning.md#L1180) (H2): 47. Epoch kya hota hai?
- [L1192](../content/fine-tuning.md#L1192) (H2): 48. Batch size kya hota hai?
- [L1204](../content/fine-tuning.md#L1204) (H2): 49. Gradient accumulation kya hoti hai?
- [L1222](../content/fine-tuning.md#L1222) (H2): 50. Learning rate kya hoti hai?
- [L1240](../content/fine-tuning.md#L1240) (H2): 51. Warmup aur learning-rate schedule
- [L1252](../content/fine-tuning.md#L1252) (H2): 52. Sequence length kya hoti hai?
- [L1270](../content/fine-tuning.md#L1270) (H2): 53. Checkpoint kya hota hai?
- [L1282](../content/fine-tuning.md#L1282) (H2): 54. Overfitting kya hoti hai?
- [L1298](../content/fine-tuning.md#L1298) (H2): 55. Underfitting kya hoti hai?
- [L1310](../content/fine-tuning.md#L1310) (H2): 56. Generalization kya hoti hai?
- [L1318](../content/fine-tuning.md#L1318) (H2): 57. Early stopping kya hoti hai?
- [L1336](../content/fine-tuning.md#L1336) (H1): Part 11 — GPU, hardware, memory, cost aur time
- [L1338](../content/fine-tuning.md#L1338) (H2): 58. GPU kya hota hai?
- [L1350](../content/fine-tuning.md#L1350) (H2): 59. VRAM kya hoti hai?
- [L1360](../content/fine-tuning.md#L1360) (H2): 60. Model kitni memory consume karta hai?
- [L1378](../content/fine-tuning.md#L1378) (H2): 61. Beginner-level hardware planning
- [L1394](../content/fine-tuning.md#L1394) (H2): 62. Agar memory kam pad jaaye toh kya karein?
- [L1410](../content/fine-tuning.md#L1410) (H2): 63. Training mein kitna time lagega?
- [L1430](../content/fine-tuning.md#L1430) (H2): 64. Training ki cost kitni hoti hai?
- [L1452](../content/fine-tuning.md#L1452) (H1): Part 12 — Chatbot ki personality aur behavior kaise shape hota hai?
- [L1454](../content/fine-tuning.md#L1454) (H2): 65. Tone aur persona kya hain?
- [L1472](../content/fine-tuning.md#L1472) (H2): 66. System prompt aur training data ka respective role
- [L1490](../content/fine-tuning.md#L1490) (H2): 67. Helpfulness kaise train karein?
- [L1510](../content/fine-tuning.md#L1510) (H2): 68. Refusal behavior kaise train karein?
- [L1532](../content/fine-tuning.md#L1532) (H2): 69. Safety alignment kya hoti hai?
- [L1544](../content/fine-tuning.md#L1544) (H2): 70. Hallucination kya hoti hai?
- [L1570](../content/fine-tuning.md#L1570) (H2): 71. Response formatting kaise train karein?
- [L1600](../content/fine-tuning.md#L1600) (H2): 72. Multilingual aur Hinglish behavior kaise improve karein?
- [L1622](../content/fine-tuning.md#L1622) (H2): 73. Model kitna creative ya predictable rahega?
- [L1640](../content/fine-tuning.md#L1640) (H1): Part 13 — Security ko deeply samjho
- [L1648](../content/fine-tuning.md#L1648) (H2): 74. Prompt injection kya hota hai?
- [L1664](../content/fine-tuning.md#L1664) (H2): 75. Jailbreak kya hota hai?
- [L1676](../content/fine-tuning.md#L1676) (H2): 76. Confidential data leakage kaise prevent karein?
- [L1690](../content/fine-tuning.md#L1690) (H2): 77. Authentication aur authorization
- [L1706](../content/fine-tuning.md#L1706) (H2): 78. Least privilege principle
- [L1724](../content/fine-tuning.md#L1724) (H2): 79. Model theft kya hoti hai?
- [L1740](../content/fine-tuning.md#L1740) (H2): 80. API keys aur secrets security
- [L1752](../content/fine-tuning.md#L1752) (H2): 81. Supply-chain security
- [L1770](../content/fine-tuning.md#L1770) (H2): 82. Abuse prevention aur cost protection
- [L1784](../content/fine-tuning.md#L1784) (H2): 83. Logging aur monitoring
- [L1798](../content/fine-tuning.md#L1798) (H2): 84. Red teaming kya hoti hai?
- [L1816](../content/fine-tuning.md#L1816) (H1): Part 14 — Model evaluation ka poora process
- [L1818](../content/fine-tuning.md#L1818) (H2): 85. Evaluation kya hoti hai?
- [L1828](../content/fine-tuning.md#L1828) (H2): 86. Automated evaluation
- [L1844](../content/fine-tuning.md#L1844) (H2): 87. Precision, recall aur F1 score
- [L1866](../content/fine-tuning.md#L1866) (H2): 88. Language-model evaluation metrics
- [L1880](../content/fine-tuning.md#L1880) (H2): 89. Human evaluation
- [L1898](../content/fine-tuning.md#L1898) (H2): 90. AI se doosre AI ko evaluate karwana
- [L1912](../content/fine-tuning.md#L1912) (H2): 91. Blind comparison aur A/B testing
- [L1928](../content/fine-tuning.md#L1928) (H2): 92. Regression testing
- [L1940](../content/fine-tuning.md#L1940) (H2): 93. Safety evaluation
- [L1956](../content/fine-tuning.md#L1956) (H2): 94. Ek hypothetical before-and-after evaluation
- [L1976](../content/fine-tuning.md#L1976) (H1): Part 15 — Experiments aur reproducibility
- [L1978](../content/fine-tuning.md#L1978) (H2): 95. Experiment tracking kya hoti hai?
- [L2002](../content/fine-tuning.md#L2002) (H2): 96. Reproducibility kya hoti hai?
- [L2014](../content/fine-tuning.md#L2014) (H1): Part 16 — Training complete hone ke baad deployment
- [L2016](../content/fine-tuning.md#L2016) (H2): 97. Trained model ki files mein kya milta hai?
- [L2032](../content/fine-tuning.md#L2032) (H2): 98. Deployment kya hota hai?
- [L2052](../content/fine-tuning.md#L2052) (H2): 99. Latency aur throughput
- [L2064](../content/fine-tuning.md#L2064) (H2): 100. Agar millions of users aa gaye toh?
- [L2082](../content/fine-tuning.md#L2082) (H2): 101. Safe rollout aur rollback
- [L2098](../content/fine-tuning.md#L2098) (H1): Part 17 — Deployment ke baad kya hota hai?
- [L2100](../content/fine-tuning.md#L2100) (H2): 102. Model monitoring
- [L2120](../content/fine-tuning.md#L2120) (H2): 103. Feedback loop
- [L2138](../content/fine-tuning.md#L2138) (H2): 104. Retraining kab karni chahiye?
- [L2148](../content/fine-tuning.md#L2148) (H1): Part 18 — Ek complete hypothetical fine-tuning project
- [L2152](../content/fine-tuning.md#L2152) (H2): Project — Chai Junction Assistant v1
- [L2190](../content/fine-tuning.md#L2190) (H1): Part 19 — Common beginner mistakes
- [L2192](../content/fine-tuning.md#L2192) (H2): 105. "Main poora internet download karke model train kar dunga"
- [L2198](../content/fine-tuning.md#L2198) (H2): 106. "Mera training loss 0.01 hai, model perfect hai"
- [L2204](../content/fine-tuning.md#L2204) (H2): 107. "Model ko 50 epochs train karunga toh genius ban jayega"
- [L2210](../content/fine-tuning.md#L2210) (H2): 108. "Fine-tuning karke model ko har fact yaad kara dunga"
- [L2216](../content/fine-tuning.md#L2216) (H2): 109. "Model ne bola order place ho gaya, toh ho gaya"
- [L2222](../content/fine-tuning.md#L2222) (H2): 110. "Safety prompt likh diya, ab system secure hai"
- [L2226](../content/fine-tuning.md#L2226) (H2): 111. "Bada model hamesha better hai"
- [L2232](../content/fine-tuning.md#L2232) (H1): Part 20 — Important glossary
- [L2320](../content/fine-tuning.md#L2320) (H1): Part 21 — Frequently Asked Questions
- [L2322](../content/fine-tuning.md#L2322) (H2): Kya main bina coding seekhe fine-tuning kar sakta hoon?
- [L2328](../content/fine-tuning.md#L2328) (H2): Kya mujhe advanced mathematics aani chahiye?
- [L2336](../content/fine-tuning.md#L2336) (H2): Kya main apne laptop par model train kar sakta hoon?
- [L2342](../content/fine-tuning.md#L2342) (H2): Kya 100 examples enough hain?
- [L2348](../content/fine-tuning.md#L2348) (H2): Kya fine-tuning se model ka naam aur identity change kar sakta hoon?
- [L2358](../content/fine-tuning.md#L2358) (H2): Kya fine-tuning model ko smarter bana deti hai?
- [L2366](../content/fine-tuning.md#L2366) (H2): Kya main ChatGPT jaise doosre AI ke responses se dataset bana sakta hoon?
- [L2374](../content/fine-tuning.md#L2374) (H2): Kya fine-tuning ke baad system prompt ki zaroorat rahegi?
- [L2380](../content/fine-tuning.md#L2380) (H2): Kya fine-tuning aur RAG ek saath use kar sakte hain?
- [L2388](../content/fine-tuning.md#L2388) (H2): Kya model meri har conversation se seekhta rahega?
- [L2394](../content/fine-tuning.md#L2394) (H2): Kya fine-tuning ke baad purana knowledge delete ho sakta hai?
- [L2400](../content/fine-tuning.md#L2400) (H2): Kya fine-tuned model 100% safe ho sakta hai?
- [L2406](../content/fine-tuning.md#L2406) (H1): Part 22 — Dos and Don'ts checklist
- [L2408](../content/fine-tuning.md#L2408) (H2): Ye zaroor karna
- [L2430](../content/fine-tuning.md#L2430) (H2): Ye bilkul avoid karna
- [L2450](../content/fine-tuning.md#L2450) (H1): Part 23 — Tumhare first 7 days ka practical roadmap
- [L2456](../content/fine-tuning.md#L2456) (H2): Day 1 — AI aur LLM ki foundation samjho
- [L2468](../content/fine-tuning.md#L2468) (H2): Day 2 — Prompt engineering aur baseline testing
- [L2480](../content/fine-tuning.md#L2480) (H2): Day 3 — Dataset creation
- [L2492](../content/fine-tuning.md#L2492) (H2): Day 4 — Data cleaning aur formatting
- [L2510](../content/fine-tuning.md#L2510) (H2): Day 5 — First small fine-tuning experiment
- [L2526](../content/fine-tuning.md#L2526) (H2): Day 6 — Evaluation aur error analysis
- [L2538](../content/fine-tuning.md#L2538) (H2): Day 7 — Improvement aur controlled demo
- [L2556](../content/fine-tuning.md#L2556) (H1): Part 24 — Mere hisaab se tumhe kaun si technologies seekhni chahiye?
- [L2584](../content/fine-tuning.md#L2584) (H1): Part 25 — Finally, poora mental model ek baar connect karte hain
- [L2626](../content/fine-tuning.md#L2626) (H2): Meri final advice

</details>
