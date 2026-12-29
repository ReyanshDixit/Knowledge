# Step 2 — Target curriculum architecture

## Assumptions and deliverable

The [Step 1 gap matrix (PR #308, immutable revision)](https://github.com/ReyanshDixit/Knowledge/blob/6719ccb9a470417c1a490965b08f41d86fd024e5/audit/gap-matrix.md#ranked-gap-backlog-top-10) is the decision baseline. Do not redo the inventory. The audited `main` is `d2bada4a43e210b33144441861d92aaeed75b672`; current main still matches that revision. The guide remains offline-first, beginner-accessible, searchable and evidence-oriented. Preserve all 13 canonical courses, source hashes, lab/source IDs, original translations, and existing UI. Use only synthetic records. New content should be source-reviewed, with English/Roman Hinglish parity where already applicable. This document proposes architecture, not implemented courses, code, navigation changes, detailed chapter drafts, or an evaluation script.

**Deliverable:** three proposed curriculum modules with outcomes, concept and process chapters, labs, assessments, primary-source mapping, dependency and effort estimates. Thresholds below are proposed pedagogical acceptance criteria for controlled fixtures, not measured model scores or claims of universal production safety.

## 1. Prioritization and delivery decisions

Unchanged scores from Step 1: I = learner impact, D = dependency/unblocking value, E = effort, each 1–5; score = 2I + 2D + (6 − E).

| Rank | Gap | I/D/E → score | Proposed curriculum | Decision and evidence |
|---|---|---|---|---|
| 1 | Reproducible, task-specific evaluation | 5/5/3 → 23 | Evaluation Engineering for AI Systems (EVA) | **New cross-cutting course.** [Fine-tuning Part 14](../content/fine-tuning.md), [RAG ch. 23–24](../content/courses/rag-systems.json), [Agents ch. 45–46](../content/ai-agents.js) and [Harness ch. 33–34](../content/harness.js) already teach domain-specific checks; Step 1 found no shared versioned benchmark, rubric, or judge-calibration workflow. A single additive course teaches a reusable testing contract without duplicating all domain theory. |
| 2 | Runnable end-to-end capstone | 5/5/4 → 22 | Build and Operate a Safe AI Support Service (CAP) | **Extend AI Systems / MLOps** with a separately stored capstone module. [MLOps ch. 34](../content/courses/ai-production.json), [RAG ch. 30](../content/courses/rag-systems.json), [Harness ch. 42](../content/harness.js) and [Agents ch. 51](../content/ai-agents.js) already describe projects; actual workshops are mostly isolated. Connect those pieces through one consistent project and import the EVA assessment contract; do not edit the canonical MLOps JSON. |
| 3 | Repeatable concept-to-process playbooks | 5/4/2 → 22 | AI Engineering Process Playbooks (PLY) | **Cross-course playbook collection.** [Technical-depth renderer](../content/technical-depth-renderer.js) and [AI Libraries ch. 8–18, 36](../content/courses/ai-libraries.json) contain implementation prose but no consistent inputs/outputs/failure/recovery structure. Link reusable process cards to the established chapters rather than adding another duplicate course. |

The equal-score tie is resolved exactly as in Step 1: the capstone architecture benefits from the shared evaluation capability; the process-card schema is a smaller cross-cutting improvement. EVA is the highest-priority course for Step 3. Build order (if approved later) is EVA first; a minimal PLY template can be developed alongside it; CAP consumes the EVA contract and PLY cards. This is not authorization to start the next step.

## 2. Shared design contract

- **Learning sequence:** explain the mechanism and its limitations → state a concrete objective → supply a known input → run or reason through a bounded process → inspect an expected output → deliberately induce a failure → recover → prove the result with an assessment. Link prerequisites; never ask an absolute beginner to start with a large model.
- **One reusable fixture family:** fictional Acme Learning Shop, tenants `tenant-a` and `tenant-b`, invented policy/revisions, invented ticket/order IDs and purely synthetic records. Never import a real customer database, conversations, credentials, emails, or payment data. Access identity comes from the trusted test harness, not model or request text. No real support actions.
- **Evidence tiers:** (1) deterministic mechanism tested on synthetic data, (2) observed local application performance on a declared environment, (3) optional actual model-backed inference under pinned artifact/runtime, (4) live production measurements only if genuinely collected. A mock never earns tier 3 or 4. Core labs run CPU/offline with Python standard library; an optional tiny local model is a separate opt-in extension only after reviewing license, integrity, hardware and runtime. No API key, paid service, external account, or GPU is required.
- **Common interfaces (proposed, not files yet):** versioned synthetic fixture manifest and case IDs → candidate adapter (stub or declared local model) → per-case result and trace references → independently calculated task metrics → release decision. Stable IDs, expected outcomes and artifact hashes are language-neutral; display strings are localized separately. Empty/missing/timeout/skipped cases are explicit, never silently counted as successful.
- **Assessment convention:** each module has a knowledge check, practical rubric and independently reproducible capstone or artifact. Numeric targets are exercise-specific. Any authorization bypass, real-data exposure, unapproved side effect, fabricated evidence, or train/test contamination is a blocking defect even if aggregate scores pass. Instructor review uses the recorded denominators, not self-reported claims.

## 3. EVA — Evaluation Engineering for AI Systems

**Target audience:** beginners who have completed ML fundamentals and can read basic Python, advancing to LLM application and reliability engineers. No GPU or model-training experience required.

**Prerequisites:** Programming Languages Python control flow/functions/JSON/tests; [ML ch. 26–32](../content/courses/machine-learning.json) on splits and metrics; [AI Foundations ch. 19](../content/courses/ai-foundations.json) on generalization; LLM inference and RAG basics (LLM Architecture ch. 25–32 and RAG ch. 1–4). Agent and Harness concepts become required before the corresponding action-evaluation exercise.

**Outcome evidence:** by completion the learner can:

| Outcome | Observable acceptance criterion |
|---|---|
| EVA-O1 Translate a user task into a testable contract | Specify at least four distinct task types, success/failure criteria and what a baseline demonstrates; every case has unique ID, provenance, expected result and task/slice. |
| EVA-O2 Freeze a synthetic evaluation set | Produce at least 60 cases spanning classification (15), retrieval (15), grounded answer/abstention (15), agent/tool/policy (15); include at least six adversarial/negative cases within these counts and normal/edge cases in each task. Development and held-out IDs and semantic scenario groups are disjoint; verify hashes. |
| EVA-O3 Implement metric-aware evaluation | Correctly calculate macro-F1, recall@k/MRR, supported-claim and abstention metrics, tool contract/task success and unauthorized-action count from small hand-scored examples; all known-answer metric assertions pass. |
| EVA-O4 Calibrate a model-style judge | Compare a blinded judge against at least 20 independently human-labeled synthetic examples from a calibration set, include swapped pair ordering and disagreement analysis; report agreement and Cohen's kappa when defined, not just overall agreement. Judge cannot become a hard gate unless a predeclared agreement/bias policy is met; otherwise human review. |
| EVA-O5 Compare baseline and candidate | Same held-out IDs, versions and scoring rules; report metrics by task and slice, failed/time-out denominators, local timings and failure categories. Deliberately introduce a bad candidate and demonstrate rejection; no critical safety failure may pass. |
| EVA-O6 Make runs repeatable and reviewable | Independently repeat deterministic fixtures and reproduce case decisions; capture run ID, fixture digest, candidate/config IDs and safe trace metadata. Correctly distinguish deterministic results, human/judge judgments, and actual model measurements. |

### Concept chapters: what it is

| ID | Chapter and learning focus | Primary sources |
|---|---|---|
| EVA-C1 | Why evaluation differs from unit testing: uncertainty, task contracts, baselines, model behavior versus integration correctness. | S1, S3, S10 |
| EVA-C2 | Golden cases, splits and leakage: labels, ground truth, provenance, coverage slices, frozen versions, generalization. | S1, S2 |
| EVA-C3 | Metric families: precision/recall/F1 and imbalance; rank metrics; groundedness and abstention; stateful tool success and risk. | S1, S3, S4, S5 |
| EVA-C4 | Human and model judges: rubrics, blind preference, agreement, order/verbosity bias, calibration and adjudication. | S1, S3, S6 |
| EVA-C5 | Trace-based evaluation and regression gates: deterministic invariants, release evidence, risk tiers, uncertainty and limitations. | S1, S7, S8, S10 |

### Process chapters: how to do it

Each row represents a process chapter with explicit input/output, executable decision sequence, failure modes and recovery. IDs remain stable; detail is reserved for Step 3.

| ID / chapter | Inputs → outputs | Key steps | Common failure modes | Rollback / recovery | Sources |
|---|---|---|---|---|---|
| EVA-P1 Define the contract and baseline | Fictional requirements and workflow boundaries → versioned task contracts and predeclared metrics/thresholds | Identify user goal; split into tasks and slices; write expected success, rejection and abstention; choose deterministic baseline; review rubric before seeing results | Vague "good answer"; one overall score; tests assume success; subjective rubric | Reject ambiguous cases; clarify rubric and version it; freeze before candidate comparison | S1, S3, S8 |
| EVA-P2 Design and freeze a golden dataset | Synthetic policy docs, labels, workflow scenarios, contracts → development/calibration and sealed held-out manifests | Generate normal/edge/adversarial examples; assign scenario groups; author labels from policy; deduplicate by group; validate schema and counts; hash frozen manifests | Duplicate paraphrases across folds; stale label; missing negative slice; accidental PII | Quarantine invalid cases; re-label with reviewer and version bump; if test contamination occurs create a fresh held-out set and invalidate prior comparison | S1, S2, S9 |
| EVA-P3 Implement deterministic scoring | Frozen labeled cases, predictions/rankings, expected tool state → per-case decisions and task metrics | Calculate classification confusion counts; rank metrics on relevant IDs; exact contract assertions; citation membership check separately from semantic support; mark missing outputs; verify against hand-computed cases | Zero denominator; duplicated retrieved IDs; equating citation existence with factual support; post-hoc threshold tuning | Block report for invalid denominators/schema; deduplicate consistently; preserve failed cases; adjust scorer using development cases and re-run same versioned comparison | S3, S4, S5, S10 |
| EVA-P4 Calibrate human/judge grading | Blind paired outputs, reference passages, independent labels, rubric → agreement table and judge eligibility decision | Two human labels where possible, adjudicate disputes; score randomized pairs in both orders with judge (cached synthetic outputs or optional pinned local judge); calculate raw agreement and chance-corrected agreement; measure swap inconsistencies; retain uncertainty | Order/verbosity bias, invalid judge output, circular model judging itself, agreement undefined or sparse, evaluator exposed to identity | Use deterministic checks for factual constraints; send disagreement/uncertainty to human review; disable automated gate if criteria unmet; improve rubric on calibration only, revalidate on independent cases | S1, S3, S6 |
| EVA-P5 Run baseline and candidate comparably | Immutable test set, candidate adapters, dependency versions, run limits → baseline/candidate reports with trace references | Verify digests; run same cases/config limits; record per-case status, latency and token counts only when genuinely available; use fixed seeds for deterministic cases and repeated trials for stochastic candidates; compute slice differences and uncertainty | Nonmatching denominators, hidden retries, random instability, provider change, timeout or unsupported runtime | Abort incomparable comparison; preserve incomplete results and rerun both with the same supported runtime/limits; mark model-only tests skipped when unavailable | S1, S2, S7 |
| EVA-P6 Diagnose failures and exercise a release gate | Case-level reports, fixed policy, deliberately broken candidate → categorized failure ledger and explicit pass/block/rollback decision | Separate retrieval, generation, tool/policy, scorer and latency errors; reproduce on development fixtures; apply invariants first, then task thresholds; reject a known bad candidate; propose rollback to previous verified candidate | Aggregate hides unsafe slice; changing thresholds after scoring; skipped cases treated as passed; leaking data in logs | Fail closed on missing critical evidence or any critical violation; keep previous artifact/config; fix with regression case; rerun full held-out suite; invalidate and replace contaminated tests | S1, S7, S8, S10 |

### Labs and assessment

| Exercise | Deliverable / expected check |
|---|---|
| EVA-L1 Data contract and leakage | Build a versioned fixture registry and inject duplicate IDs, overlapping semantic groups and a missing expected label. All three are rejected; a clean manifest validates offline. |
| EVA-L2 Metric microscope | Compute macro-F1 and rank metrics from small known-answer tables; compare actual local output with hand calculations. Demonstrate a high-accuracy classifier that fails a minority-class metric and a retriever with good membership but incomplete support. |
| EVA-L3 Judge calibration | Grade 20 blind synthetic calibration examples, reverse A/B, record human and judge labels. If proposed eligibility rules (e.g., at least 80% adjudicated agreement, no more than 10% order-flip inconsistency on paired valid cases, no critical misgrading; report kappa or undefined) fail, judge remains advisory. Offline canned judge fixtures are explicitly simulated, not evidence of a real judge. |
| EVA-L4 Regression gate | Run a good and deliberately bad local adapter against frozen cases. Produce structured observations, slice metrics, failure reasons and proof that the bad adapter is blocked; verify denial cannot be overridden by a favorable average. |

**Assessment:** 12-question concept quiz (20 points, ≥10 correct); four labs (40 points, 10 each: correctness 4, reproducibility 3, failure/recovery 3); final comparison report and live replay of one failing case (40 points: fixture integrity 10, task metrics 10, calibrated judgment/review 10, gate/trace evidence 10). Pass ≥80/100 and all critical invariants. A learner who transparently finds that an optional real judge fails calibration can pass by correctly disabling it and documenting human review. An unauthorized or unsupported action never passes because another metric is high.

**Effort / dependency:** E=3 (medium); roughly 24–36 learner hours and 5–8 editor-engineer days for independently reviewed content, local graders and fixtures (estimates, not schedule). Core depends only on existing Python/ML material; CAP depends on its result contract. Primary reading: S1–S10, especially S3/S4/S6.

## 4. CAP — Build and Operate a Safe AI Support Service

**Placement:** additive project module in AI Systems / MLOps linked by RAG, Harness and AI Agents. Existing ch. 34 remains untouched. This is a project path, not additional canonical course JSON.

**Target audience:** learners who can complete EVA's core labs and basic Python/SQL, moving from isolated component labs to a production-shaped local service.

**Prerequisites:** EVA-O1/O2/O3/O5 (or equivalent artifacts); Programming Python/SQL; Data Engineering ch. 7–14 and 19–26; RAG ch. 4, 6–25; Harness ch. 12 and 21–28; Agents ch. 27–30, 41–46; MLOps ch. 13–17, 20–28. Provide prerequisite links and review exercises, not duplicate all theory.

| Outcome | Observable acceptance criterion |
|---|---|
| CAP-O1 Design a boundary-aware application | Architecture diagram plus threat/permission table identifying trusted identity, scoped retrieval, deterministic policy, gated action and stored data; demonstrate at least two fictional tenants. |
| CAP-O2 Build and version a local data pipeline | Ingest ≥12 invented, versioned policy documents across two tenants, validate schema, reject malformed records, preserve source/revision and produce a hashed local index. |
| CAP-O3 Serve grounded answers | Run scoped retrieval and a deterministic answer adapter against ≥12 relevant held-out RAG cases including answerable/unanswerable; check fixture-defined recall@3 and evidence membership; unsupported answers must abstain. Optional actual model uses same contract, not a different grading rule. |
| CAP-O4 Safely implement simulated actions | Demonstrate read-only order lookup and confirmation-gated synthetic ticket creation; deny every unauthorized/cross-tenant/replayed-unapproved case; duplicate confirmed idempotency key creates exactly one ticket. |
| CAP-O5 Show operational evidence and recovery | Run actual local endpoint tests, bounded request/cancellation tests and a corrupt revision failure; produce measured local latency with environment/sample counts (no universal performance target), restore a verified prior index/config, re-run frozen tests and demonstrate no unauthorized side effect. |

### Concept chapters

| ID | Chapter | Sources |
|---|---|---|
| CAP-C1 | System boundaries: model versus application policy, storage, tenant identity and tools. | S5, S8, S9, S11 |
| CAP-C2 | Document versioning, retrieval, citations and abstention versus fine-tuning. | S4, S5 |
| CAP-C3 | Typed interfaces, state change, idempotency and transactions. | S9, S11, S12 |
| CAP-C4 | Local operation, observability, availability, release gates and rollback. | S7, S8, S10 |

### Process chapters

| ID / chapter | Inputs → outputs | Key steps | Common failure modes | Rollback / recovery | Sources |
|---|---|---|---|---|---|
| CAP-P1 Design the local system and threat model | Synthetic user stories, tenant/access matrix, EVA contracts → request diagram, explicit API/tool/privacy contracts and fixtures | Choose read/answer/create-ticket only; assign trust/ownership; define schema and allowed tools; identify required human confirmation; create offline fixture setup | User-supplied identity trusted; broad tool capability; ambiguous side effects; real identifiers copied into fixtures | Narrow scope; deny unverified identity and disallowed tools; replace all real-like input with synthetic data, reset disposable workspace | S8, S9, S11 |
| CAP-P2 Ingest and verify a retrieval index | Invented policy files, tenant metadata, versioned schema → clean chunks, provenance mapping and index manifest | Parse/validate; quarantine invalid records; preserve source/revision; deterministic chunking and local lexical index; checksum snapshot; verify tenant-isolation fixtures | Mixed revisions, unauthorized docs indexed without tags, malformed text, stale snapshot | Reject snapshot before switch; keep prior verified manifest; rebuild from clean fixtures; test forbidden IDs before promotion | S4, S5, S9 |
| CAP-P3 Compose retrieval and response flow | Trusted synthetic session, question, index, deterministic adapter → scoped answer with allowed source IDs or abstention | Derive scope outside model; filter before ranking; retrieve bounded context; require support and validate citation IDs; abstain on absent evidence; trace stages | Injection in retrieved text, missing evidence, unsupported claim, excessive context, cross-tenant retrieval | Discard disallowed evidence; disable affected snapshot; return safe no-answer/error; rerun injection and membership tests | S1, S5, S9, S11 |
| CAP-P4 Enforce simulated tool and action boundaries | Synthetic order state, tool proposal, trusted caller role, confirmation record/idempotency key → read-only result or one verified ticket transaction | Validate request and ownership outside model; separate proposal from execution; bind explicit approval to action parameters; perform local SQLite transaction; verify effect; return safe receipt | Cross-tenant action, malformed schema, changed parameters after confirmation, duplicate retry, uncertain commit | Deny and record sanitized reason; on transaction failure rollback; on uncertain commit inspect receipt before retry; reuse same idempotency key only for same authorized action | S9, S11, S12 |
| CAP-P5 Evaluate, instrument and apply operational limits | Runnable local service, EVA frozen cases, synthetic failure injections → per-case report and trace/latency summary | Run unit/integration checks; evaluate relevant held-out cases; record trace IDs/stages, status and duration; enforce request/time budgets; test timeout/overload and ownership | Mock presented as real LLM; missing trace IDs; raw data in logs; timeout counted as success; unsafe write after cancellation | Stop/contain affected execution; mark invalid run; redact logs; restore clean fixtures; verify transaction state and rerun negative cases | S1, S7, S8, S10 |
| CAP-P6 Publish a local release and rehearse rollback | Verified candidate manifest, previous known-good snapshot, fixed release gate → versioned local release, evidence bundle and rollback log | Pin configuration; run complete acceptance suite; switch disposable local release only after gates; inject corrupted candidate/index; demonstrate rejection/restoration and rerun tests | Partial snapshot, wrong revision, missing tests, destructive migration, false production claim | Do not promote incomplete candidate; stop local service if necessary; restore previous verified config/index without deleting history; reconcile synthetic tickets via receipts, retest | S7, S8, S10, S12 |

### Labs and assessment

- **CAP-L1:** ingest fixture pack, corrupt a document, prove clean snapshot restoration; export manifest and deterministic tests.
- **CAP-L2:** submit questions for both tenants, unsupported question and hostile retrieved fixture; verify no cross-tenant IDs and no action on document instructions. Score retrieval and grounding separately.
- **CAP-L3:** run mock support request and confirmation; duplicate retry must produce the same receipt; changed approval scope is denied. Verify database state, not just assistant text.
- **CAP-L4:** exercise local timeout, bounded traffic, corrupt index and rollback; export measured local timing summary, trace examples, before/after hashes and exact test outputs. Record hardware/runtime and fixture counts; no actual cloud account required.

**Assessment:** five architecture/security questions (15 points, ≥4 correct); four labs (40 points, 10 each: observed behavior 5, negative checks 3, reproducibility 2); reproducible capstone bundle (45 points: run/setup and data provenance 10, isolation/action tests 15, EVA report 10, measured local evidence and rollback 10). Pass ≥80/100 plus all critical invariants and successful rollback. Required portfolio contents: README run instructions, architecture diagram, synthetic data/license note, fixture/index manifests, tests, actual local results, trace summary, threat model and known limitations. Optional local model run earns separately labeled evidence, never substitutes for the offline pass.

**Effort / dependency:** E=4 (high); 32–48 learner hours and 8–12 editor-engineer days estimated. Depends on a stable EVA contract and minimal PLY cards for pipeline, inference and action/release boundaries. Primary reading: S1, S5, S7–S12. Scope excludes a real company DB, production deployment, payment/refund processing and unrestricted MCP or internet tools.

## 5. PLY — AI Engineering Process Playbooks

**Placement:** cross-course reference layer with standalone process cards, not a new duplicate course and not direct edits to the source transcript. A card can be linked from several lessons while one conceptual explanation remains canonical.

**Target audience:** all stages, especially beginners who understand a definition but do not know how to implement, diagnose or recover. Each card has its own entry prerequisites.

**Prerequisites:** introductory Programming/AI Foundations for core cards; ML/Data Engineering or RAG/LLM/Harness concepts for domain cards. Link existing chapters rather than force learners to read advanced sections out of sequence.

| Outcome | Observable acceptance criterion |
|---|---|
| PLY-O1 Distinguish a definition from an operational workflow | Given four examples, identify concept versus input, output, decision, invariant or recovery with ≥3 correct classifications. |
| PLY-O2 Follow a process contract | Complete at least three cards: one beginner card, one domain card, and one release/operations card; produce the stated output on synthetic inputs. |
| PLY-O3 Detect and recover from failure | For each selected card inject at least one specified fault, identify its observed symptom and demonstrate the named safe recovery without modifying source fixtures. |
| PLY-O4 Document process evidence and locality | Submit one versioned process-card record including prerequisites, input/output, steps, failure/recovery, primary source, expected check and technical glossary; verify all required fields and reproduce the result. |

### Concept chapters

| ID | Chapter | Sources |
|---|---|---|
| PLY-C1 | Inputs, outputs, invariants, decisions and failure boundaries; concept chapters remain explanations, cards are operational recipes. | S9, S10 |
| PLY-C2 | Versioned inputs, test fixtures, reproducibility and evidence levels. | S2, S7, S10 |
| PLY-C3 | Failure categories, reversible operations, recovery versus rollback, safety boundaries and honest limits. | S8, S10, S11, S12 |

### Process chapters and initial card set

| ID / chapter | Inputs → outputs | Key steps | Common failure modes | Rollback / recovery | Sources |
|---|---|---|---|---|---|
| PLY-P1 From problem to baseline | Fictional classification objective, labels, cost/error constraints → problem statement and baseline score | Define prediction unit and target; identify acceptable error; create development/test boundaries; calculate simple baseline; record assumptions | Target ambiguity, incorrect metric, leakage, no baseline | Reframe problem on development data, remove leaked groups before evaluation, preserve prior result as invalid | S1, S2, S3 |
| PLY-P2 From raw records to training-ready data | Synthetic JSON/CSV, schema and split rules → validated dataset, rejection log, split manifest and digest | Validate; normalize; remove duplicates by group; segregate train/eval; apply preprocessing fitted on train only; record snapshot | Malformed record, missing identifier, duplicates, train/test contamination | Quarantine bad records; revert to immutable raw inputs and rebuild; create fresh held-out set if compromised | S2, S9, S10 |
| PLY-P3 Train and compare a candidate | Synthetic labeled train set, baseline, bounded hyperparameters, pinned configuration → model/artifact and dev comparison | Freeze split; run known baseline; train tiny deterministic classifier or toy network with bounded budget; evaluate on dev; select once; verify holdout without tuning it | Divergence, overfit, incompatible checkpoint, high score caused by leakage | Stop training on nonfinite output; restore last valid checkpoint or baseline; adjust on dev; verify held-out integrity and rerun comparison | S2, S3, S10 |
| PLY-P4 Retrieve, ground and serve a response | Versioned synthetic docs, authorized scope, question, budget → relevant evidence, supported response or abstention, safe status | Filter by permission; tokenize/chunk; rank; limit context; validate proposed citation and semantic support; record timed stage result | Stale docs, wrong scope, irrelevant evidence, unsupported answer, exceeded context | Drop stale/disallowed snapshot; abstain rather than invent; rebuild index or reduce allowed context; re-evaluate | S4, S5, S7, S11 |
| PLY-P5 From proposed action to verified effect | Validated tool proposal, trusted role, confirmation, synthetic state and idempotency key → receipt, denial or recoverable error | Resolve identity independently; check schema/ownership; require approval when needed; execute bounded transaction only once; verify receipt | Injection, authorization bypass, duplicate retries, missing or stale approval, uncertain outcome | Reject or cancel; rollback failed transaction; inspect state before retry; preserve audit signal; use previous safe config | S9, S11, S12 |
| PLY-P6 Release, monitor and recover | Tested artifact/config, fixed metrics, previous known-good snapshot → versioned release decision, trace summary or rollback record | Validate hashes/tests; compare candidate; check critical invariants; promote local version only after pass; observe measured behavior; intentionally rehearse rollback | Wrong artifact, missing evidence, silent fallback, unsafe release or unsupported runtime | Block promotion; stop affected run; restore previous verified snapshot; verify state and rerun regressions; distinguish skip from pass | S1, S7, S8, S10 |

### Initial coverage links

The six playbooks are reusable. Every current course receives a proposed process link; this is a mapping decision, not a requirement to copy content into 13 places.

| Course(s) | Initial process cards and canonical anchor |
|---|---|
| AI Foundations, ML | P1/P2/P3; [Foundations 17–19, 29](../content/courses/ai-foundations.json), [ML 11–12, 26–36](../content/courses/machine-learning.json) |
| Deep Learning, Fine-tuning | P2/P3/P6; [DL 14–17, 29–33](../content/courses/deep-learning.json), [Fine-tuning Parts 5, 7–10, 14–18](../content/fine-tuning.md). Toy classifier/NN only in required offline lab; actual LLM SFT remains an optional future dedicated module, not mislabeled. |
| LLM Architecture, RAG Systems | P4/P6; [LLM 25–32](../content/courses/llm-architecture.json), [RAG 4, 6–10, 20–25](../content/courses/rag-systems.json) |
| Data Engineering, AI Libraries | P2/P3/P4; [Data 7–14, 19–26, 31](../content/courses/data-engineering.json), [Libraries 8–18, 25–29, 36](../content/courses/ai-libraries.json) |
| Harness, AI Agents | P4/P5/P6; [Harness 12, 21–28, 33–43](../content/harness.js), [Agents 27–30, 41–51](../content/ai-agents.js) |
| AI Systems / MLOps, Cloud Computing | P5/P6; [Production 13–17, 20–34](../content/courses/ai-production.json), [Cloud 29–33, 39–41](../content/courses/cloud-computing.json). Do not launch or bill cloud infrastructure for a required exercise. |
| Programming Languages | P1/P2/P5/P6; [Python, SQL, and Bash testing/transaction/release chapters](../content/courses/programming-languages.json), [programming workshop](../content/programming-languages-lab.html). Native language runtime requirements remain explicit. |

### Labs and assessment

- **PLY-L1:** complete a classification baseline or schema-validation card with known-good and known-bad fixture; save actual resulting counts and error reasons.
- **PLY-L2:** choose train/compare, retrieve/answer or approved action card; replay a negative case and show that the output or state meets the stated boundary.
- **PLY-L3:** restore a previous safe synthetic artifact/config after a broken candidate; demonstrate rerun and record what was retained versus restored.
- **PLY-L4:** write one independent process card adapting an existing course example; another learner follows it on synthetic inputs. Check the schema, outcome equivalence and terminology/source link.

**Assessment:** eight-question check (20 points, ≥6 correct); three executed cards (45 points, 15 each: valid input/output 5, check 5, failure/recovery 5); one independently replicated process record (35 points: completeness 10, repeatability 10, recovery 10, source/terminology review 5). Pass ≥80/100 and no critical invariant violations. A screen showing that something ran is insufficient; require the expected output and a negative-case result.

**Effort / dependency:** E=2 (low-to-medium); 8–12 learner hours for a three-card path, 3–5 editor-engineer days to design/review six starter cards (estimates). The schema can be designed independently of the capstone, but metric and release evidence reuse EVA. Primary reading: S1–S5, S7–S12 as mapped above.

## 6. Dependencies, sequencing and repository safeguards

| Proposed work | Dependencies | Effort | Exit evidence before dependent work |
|---|---|---|---|
| EVA course and reusable evaluation contract | Existing Python + ML foundations | Medium (3/5) | Stable task contracts, fixture/provenance schema, metrics, known-answer cases and blocking invariants, independent replay |
| PLY card contract and six starter playbooks | Existing curated chapters; EVA contract where metrics/gates are involved | Low-medium (2/5) | Card schema includes all five process fields, source references, negative-case checks and localized concept anchors |
| CAP local support-service capstone | EVA contract, prerequisite chapters, PLY boundary cards | High (4/5) | Reproducible offline run, scoped data, safe transactions, actual local test results, rollback evidence; optional real model clearly separate |

These are estimates, not resource commitments; authoring bilingual supplements and reviewing all test fixtures may extend effort. No code or files beyond this proposal are created in Step 2.

### Preservation and release constraints for later steps

1. **Immutable baseline:** `content/fine-tuning.md`, `content/fine-tuning.js`, original source hash `a40ce7f5103dd9a8a1aa77ed7ca7de4d96af259edaecbd5f00bfde7ecc47398b`, 1,307 blocks, 181 headings; preserve exact IDs, code, formula/citation markers and manifests. See [Step 1 preservation baseline](https://github.com/ReyanshDixit/Knowledge/blob/6719ccb9a470417c1a490965b08f41d86fd024e5/audit/gap-matrix.md#preservation-baseline). Preserve all structured course source hashes and existing 24×13 canonical coverage. No source rewrite, new locale claim, or change to existing translation availability.
2. **Additive content:** EVA is proposed as a separately versioned curriculum supplement initially; CAP extends MLOps via a standalone module; PLY cards use stable IDs referencing original chapters. The future integration plan (Step 6) must reconcile navigation, indexing and availability without changing current manifest denominators or making partial translations appear complete. Do not add the new course to production catalog until an explicit integration gate resolves that distinction.
3. **Language parity:** English and Roman Hinglish versions for all new material attached to Fine-tuning, Harness and Agents; additionally design shared EVA/CAP/PLY English+Roman Hinglish parity so linked paths do not switch unexpectedly. Same case IDs, schemas, expected outputs, numbers, rubric, source links and code; translated prose, captions and error interpretations only. Flag code/identifier terms such as F1, Recall@k, RAG, JSON Schema, MCP, idempotency key, trace ID and LoRA as intentionally retained English with a short Hinglish definition. Hindi (`hi`, Devanagari) is not the Roman Hinglish pack. Independently verify both versions for semantic/structural parity, and only expose completed reviewed supplementary locales. No claim that all 24 existing languages translate these new supplements.
4. **Evidence and privacy:** mark every fixture synthetic and every simulator explicitly simulated; reject real PII/secrets. Use local file/loopback execution, bounded runtime, parameterized queries, allowlisted operations, deterministic authorization, explicit confirmation, secure reset, sanitized traces. Actual model/runtime version, measured results and limitations must be recorded when optional inference is used. No production-grade security or millions-user scale claim from local exercises.
5. **Source review:** attach relevant primary source at chapter/card level, distinguish provider-specific behavior from general principles, re-check source URLs and versions before publishing. Local deterministic tests, human semantic checks, source/hash checks and bilingual parity must all pass. The existing [course translation validator](../scripts/verify_course_translations.py) is structural, not proof of translation quality.

## 7. Primary source register

Reviewed official documentation and original research for relevance on 2026-12-29. These sources support the methods, not the proposed exercise thresholds or effort estimates. Links are required readings, not dependencies for offline execution; no text copied wholesale. Recheck versions at publication.

| ID | Primary source | Supports |
|---|---|---|
| S1 | [OpenAI, Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices), [Evaluate agent workflows](https://developers.openai.com/api/docs/guides/agent-evals) | Task-specific criteria, representative cases, reference grading, repeated evaluation and intermediate-action checks. Methodology only; do not depend on a hosted eval API. |
| S2 | [scikit-learn, Common pitfalls and recommended practices](https://scikit-learn.org/stable/common_pitfalls.html) | Independent splits, train-only fitting, leakage and reproducibility. |
| S3 | [scikit-learn, Metrics and scoring](https://scikit-learn.org/stable/modules/model_evaluation.html), [Cohen's kappa](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html) | Classification metrics, averaging, scoring and annotator agreement. |
| S4 | [NIST TREC, Common Evaluation Measures](https://trec.nist.gov/pubs/trec22/appendices/measures.pdf) | Ranking evaluation, relevance and precision/recall at cutoffs; distinguish each query's eligible denominator. |
| S5 | [Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (2020)](https://arxiv.org/abs/2005.11401) | Original retrieval-augmented generation architecture and evidence/retrieval distinction. |
| S6 | [Zheng et al., Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (2023)](https://arxiv.org/abs/2306.05685) | Empirical judge limitations, position/verbosity/self-enhancement bias and human comparison. Does not imply reliability on this project's tasks. |
| S7 | [OpenTelemetry Traces Data Model](https://opentelemetry.io/docs/specs/otel/trace/data-model/), [Traces concepts](https://opentelemetry.io/docs/concepts/signals/traces/) | Trace/span correlation and explicit stage outcomes; no private prompt logging by default in project design. |
| S8 | [NIST AI RMF Generative AI Profile, NIST AI 600-1 (2024)](https://doi.org/10.6028/NIST.AI.600-1) | Risk identification, measurement, risk management and documentation. Not a certification or guarantee. |
| S9 | [JSON Schema, Object reference](https://json-schema.org/understanding-json-schema/reference/object) | Required properties, validation boundaries and rejecting unspecified fields; schema correctness is not authorization. |
| S10 | [Python standard library unittest](https://docs.python.org/3/library/unittest.html) | Isolated fixtures, assertions, repeatable test runs and automated failure evidence. |
| S11 | [OWASP GenAI Security Project, Prompt Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html) | Treat retrieved content as untrusted; separate permissions, validate output/actions, constrain side effects and require appropriate human approval. Guidance is defense in depth, not a proof that injection is eliminated. |
| S12 | [SQLite, Transactions](https://sqlite.org/lang_transaction.html), [RFC 9110 §9.2.2, Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) | Transaction commit/rollback semantics; avoiding unsafe retries. Application ticket idempotency must be enforced explicitly, not assumed from POST. |

**Step 2 acceptance:** three ranked proposals; each has title, audience, prerequisites, measurable outcomes, concept chapters, complete process contracts (input, output, steps, failure mode and recovery), labs/assessment, source register and dependencies/effort. No canonical or runtime modification. Stop here; the next deliverable is the highest-priority EVA course outline only after the explicit Step 3 command.
