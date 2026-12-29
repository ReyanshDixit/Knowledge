# LangChain Ecosystem course architecture

## Assumptions and deliverables

The audit, curriculum proposal and Evaluation Engineering outline were merged via PRs [#308](https://github.com/ReyanshDixit/Knowledge/pull/308), [#309](https://github.com/ReyanshDixit/Knowledge/pull/309) and [#310](https://github.com/ReyanshDixit/Knowledge/pull/310), and were present on main at the start of this work. This user-directed course is distinct from the evaluation chapter proposed earlier. Its 28 chapters start at absolute basics and build toward reliable production workflows. Every chapter contains original bilingual prose, explicit process, a worked synthetic example, failure/recovery, verification, primary sources, an accurate Mermaid and ASCII diagram, and a short offline lab. Source data uses the existing course's parts/sections/labs schema and a separately hashed Roman Hinglish pack. The course reader is an additive supplemental path.

## Chapter sequence and rationale

Three of the requested 31 item boundaries are combined, not omitted: callbacks and observability foundations (14); state machines/checkpoints/HITL with persistence/time travel/resumability (16); evaluation-driven development with versioned prompt management (24). They share a single process contract and lab, avoid repeating fundamentals and fit the requested 24–28 chapter range.

| Chapter | Topic | Outcome and prerequisite |
|---:|---|---|
| 1 | Why orchestration frameworks exist | Distinguish application workflow, model and framework; no prerequisite. |
| 2 | LLM API and provider abstraction | Describe message and response contract, failure and provider differences; 1. |
| 3 | Package architecture and v1 layout | Select core, main package, community, provider and legacy integrations; 2. |
| 4 | Messages, prompts and prompt templates | Create role-aware messages and validate template inputs; 2–3. |
| 5 | Chat/completion models and Runnable interface | Explain invoke, batch, stream, async behavior and stop/timeout; 4. |
| 6 | Output parsers and structured outputs | Validate schema and explain failures rather than trusting fluent text; 5. |
| 7 | LCEL fundamentals | Compose typed input/output transformations and verify each boundary; 5–6. |
| 8 | Chaining, branches, parallelism and streaming | Choose deterministic route, bounded fan-out and stream handling; 7. |
| 9 | Embeddings, vector stores and retrievers | Separate vector representation, similarity and access-scoped ranking; 2. |
| 10 | Document loaders and splitters | Produce bounded chunks with source/revision metadata and privacy; 9. |
| 11 | RAG chain end to end | Return a supported answer or abstention with provenance; 9–10. |
| 12 | Tools and function calling | Validate proposal, scope permissions and verify observed results; 6–7. |
| 13 | Memory and conversation state | Separate short-term thread state, checkpoints and long-term store; 12. |
| 14 | Callbacks, runs, traces and spans | Correlate request stages, parent IDs and metadata, detect missing span; 7, 11–13. |
| 15 | LangGraph state, nodes and edges | Execute a typed state graph and inspect conditional routing; 8, 12–13. |
| 16 | Checkpoint, interrupt, persistence and replay | Resume guarded workflows, distinguish replay/fork from reversal; 15. |
| 17 | Multi-agent patterns | Compare supervisor/router/subagent patterns and bound execution; 15–16. |
| 18 | Graph tools, sandbox and approvals | Enforce trusted scope, confirmation, idempotency and verified effects; 12, 15–16. |
| 19 | LangSmith traces, projects and datasets | Identify trace/root/child runs, select project and create synthetic eval cases; 14. |
| 20 | LangSmith evaluators and experiments | Compare fixed datasets using deterministic and calibrated judge criteria; 19. |
| 21 | Langfuse tracing, prompt management, evals and self-hosting | Describe spans, generation, prompt versions, evaluation and operational tradeoffs; 14, 20. |
| 22 | OpenTelemetry framework-agnostic observability | Correlate traces and metrics through explicit instrumentation and exporters; 14, 19–21. |
| 23 | LangSmith vs Langfuse vs alternatives | Make a capability/ownership/privacy decision from a workload, not brand preference; 19–22. |
| 24 | Evaluation-driven development and prompt versioning | Pin candidate and prompts; reject regressions under a fixed dataset; 20–23. |
| 25 | Cost, latency and token tracking | Calculate estimates and distinguish measured telemetry; 14, 22, 24. |
| 26 | Production architecture, deployment and rollback | Run bounded, observable synthetic release and rollback; 16, 18, 24–25. |
| 27 | Security and guardrails | Threat-model untrusted context, scope tools, redact telemetry and test attacks; 11–12, 18, 26. |
| 28 | Migration to LangChain v1 and current LangGraph | Migrate package/API boundaries with contract tests, pinned revisions and rollback; 3, 15–16, 24–27. |

Prerequisite courses: [Programming Languages](../content/courses/programming-languages.json) Python basics, [AI Foundations](../content/courses/ai-foundations.json), [LLM Architecture](../content/courses/llm-architecture.json), [RAG Systems](../content/courses/rag-systems.json), [AI Agents](../content/ai-agents.js), [Harness](../content/harness.js) and [AI Systems / MLOps](../content/courses/ai-production.json). For evaluation practices, see the [Evaluation Engineering outline](evaluation-engineering-outline.md). Learners do not need to complete all prerequisites first; later chapter links identify what to review.

## English and Roman Hinglish parity

All 28 chapters, lesson goals, process steps, examples, failure recovery and verification explanations are available in English and Roman Hinglish, sharing unchanged code, expected outputs, identifiers, source links and diagram assets. Labels inside technical diagrams stay in English; equivalent explanations in the corresponding paragraphs clarify them. Retain framework/package names and literals such as LangChain, LangGraph, LangSmith, Langfuse, LCEL, Runnable, RAG, embedding, vector store, retriever, StateGraph, checkpoint, interrupt, thread ID, trace, span, OpenTelemetry, evaluator, regression gate, idempotency, token, prompt version, structured output and SDK. Do not relabel Hindi (Devanagari) as Roman Hinglish. The supplement is separately versioned; other locales are not claimed completed for the new material.

## Mobile execution and production evidence

Each numbered chapter links to a self-contained Python 3.10+ script (standard library default, under 200 lines, tiny synthetic data and explicit expected output). Run on a mobile Python app or use Knowledge's existing isolated Pyodide shell in a mobile browser. Optional framework or telemetry SDK modes are independently documented and opt-in; the local default never contacts hosted inference or trace services, requires no secrets and labels mock output. Optional real exports require explicitly configured environment variables; do not run them with real data. Installation compatibility for optional dependencies varies by device.

The [course reader](../content/courses/langchain-ecosystem/reader.html) includes chapter search, local language switch, diagrams and editable shell. The [course README](../content/courses/langchain-ecosystem/README.md) contains per-platform setup and troubleshooting. The [assessment](../eval/langchain-ecosystem-assessment.md) specifies quiz/key, rubric, capstone and expected evidence; the [reference solution](../content/courses/langchain-ecosystem/labs/capstone.py) is runnable offline.

## Source and translation integrity

The original 13-course catalog and source-bound translation entries stay byte-identical at their existing scope. The new separately hashed `supplemental_courses` entry exposes the EN and Roman Hinglish course without changing the canonical 24×13 denominator. The course compiler produces a standard schema and pack from chapter files; verifier checks the exact generated artifacts, source IDs, code, expected output and manifest. Actual framework and provider examples are sourced from current first-party documentation; real SDK calls and external service behavior are never inferred from mock results. No deployment or external trace submission is part of this course build.
